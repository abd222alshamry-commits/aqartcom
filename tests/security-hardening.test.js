'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createRequire} = require('node:module');
const {
  parseCookieHeader, escapeHtml, commissionRate, canAccessBooking, safeBooking
} = require('../server/request-safety');
const {createApiRateLimiter} = require('../server/api-rate-limit');

const serverRequire = createRequire(path.join(__dirname,'../server/server.js'));

test('malformed cookie encoding cannot crash authentication and duplicate cookies do not override the first one', () => {
  assert.equal(parseCookieHeader('aqartkom_session=%ZZ; other=ok').aqartkom_session,undefined);
  assert.deepEqual({...parseCookieHeader('aqartkom_session=legit; aqartkom_session=forged; other=hello%20world')},
    {aqartkom_session:'legit',other:'hello world'});
  assert.deepEqual({...parseCookieHeader('invalid; =bad; foo=bar')},{foo:'bar'});
});

test('HTML used by user notification emails must escape attacker-controlled titles, body and links', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(escapeHtml("&'"),'&amp;&#39;');
  assert.equal(escapeHtml(null),'');
  const source=fs.readFileSync(path.join(__dirname,'../server/server.js'),'utf8');
  const html=source.slice(source.indexOf('async function sendEmailNotification('),source.indexOf('async function sendPushNotification('));
  assert.match(html,/escapeHtml\(title\)/);
  assert.match(html,/escapeHtml\(body\)/);
  assert.match(html,/escapeHtml\(base\+'/);
});

test('platform commission never silently becomes zero for invalid input', () => {
  for (const bad of [undefined,null,'',false,true,'NaN','Infinity','-1','1e4',101,'100.001',{},'7.1234','  ','100abc'])
    assert.equal(commissionRate(bad),null,`should reject ${String(bad)}`);
  for (const [input,expected] of [[0,0],['0',0],['7.25',7.25],[7,7],[100,100],['3.125',3.125]])
    assert.equal(commissionRate(input),expected);
});

test('booking visibility requires the same account or unrestricted site owner', () => {
  const owner={id:7,role:'user'}, stranger={id:8,role:'user'},fullAdmin={id:4,role:'admin',admin_permissions:null};
  const limitedAdmin={id:9,role:'admin',admin_permissions:['hotels.read']};
  assert.equal(canAccessBooking(owner,7),true);
  assert.equal(canAccessBooking(stranger,7),false);
  assert.equal(canAccessBooking(fullAdmin,7),true);
  assert.equal(canAccessBooking(limitedAdmin,7),false);
  assert.equal(canAccessBooking(null,7),false);
  assert.equal(canAccessBooking(stranger,null),false);
  const data=safeBooking({id:3,booking_code:'AQH-12345',guest_name:'Me',guest_phone:'123',payment_access_token:'SECRET',user_id:7,request_hash:'HIDDEN',commission_amount:400});
  assert.equal(data.guest_name,'Me');
  for(const secret of ['payment_access_token','user_id','request_hash','commission_amount']) assert.equal(Object.hasOwn(data,secret),false);
});

test('per-IP rate limiter uses a bounded map, limits a burst and expires old IPs', () => {
  let clock=0;
  const limiter=createApiRateLimiter({limit:2,windowMs:1000,maxBuckets:2,pruneEvery:2,now:()=>clock});
  const call=ip=>{let status=200,called=false;limiter({ip},{status(n){status=n;return this},json(){return this}},()=>{called=true});return {status,called}};
  assert.equal(call('a').status,200);
  assert.equal(call('a').status,200);
  assert.equal(call('a').status,429);
  assert.equal(call('b').status,200);
  assert.equal(limiter.bucketCount(),2);
  assert.equal(call('c').status,429);
  assert.equal(limiter.bucketCount(),2);
  clock=1000;
  assert.equal(call('c').status,200);
  assert.ok(limiter.bucketCount()<=2);
});

function fakeResponse(){return {
  statusCode:200,headers:{},payload:null,
  status(n){this.statusCode=n;return this},
  set(k,v){this.headers[k]=v;return this},
  json(value){this.payload=value;return this}
};}

test('legacy booking GET/cancel deny anonymous and unrelated users, and never expose internal fields',async()=>{
  const source=fs.readFileSync(path.join(__dirname,'../server/server.js'),'utf8');
  const body=source.slice(source.indexOf('async function authorizedBooking('),source.indexOf("app.get('/api/office/hotels/:id/finance'"));
  assert.ok(body.startsWith('async function authorizedBooking'));
  const routes={};
  const app={get:(url,fn)=>routes['GET '+url]=fn,post:(url,fn)=>routes['POST '+url]=fn};
  let cancelCalls=0;
  const db={query:async(sql,params)=>({rows:sql.includes('SELECT user_id')?[{user_id:7}]:[{
    id:1,booking_code:'AQH-7',guest_name:'Ali',guest_phone:'123',user_id:7,
    payment_access_token:'secret',hotel_name:'Hotel',room_name:'A'
  }]})};
  const bookingApproval={cancelGuest:async()=>{cancelCalls++;return {data:{booking_code:'AQH-7',user_id:7,guest_name:'Ali',payment_access_token:'secret'}}}};
  new Function('require','app','pool','getCurrentUser','bookingApproval',body)(
    serverRequire,app,db,async req=>req.user,bookingApproval);
  async function call(method,user){const res=fakeResponse();await routes[method+' /api/hotel-bookings/:code'+(method==='POST'?'/cancel':'')]({params:{code:'AQH-7'},user,body:{reason:'test'}},res);return res;}
  assert.equal((await call('GET',null)).statusCode,401);
  assert.equal((await call('GET',{id:8,role:'user'})).statusCode,404);
  const valid=await call('GET',{id:7,role:'user'});
  assert.equal(valid.statusCode,200);
  assert.equal(valid.payload.data.payment_access_token,undefined);
  assert.equal(valid.payload.data.user_id,undefined);
  assert.equal((await call('POST',{id:8,role:'user'})).statusCode,404);
  assert.equal(cancelCalls,0);
  const cancelled=await call('POST',{id:7,role:'user'});
  assert.equal(cancelled.statusCode,200);
  assert.equal(cancelled.payload.data.payment_access_token,undefined);
  assert.equal(cancelCalls,1);
});

test('stay cancellation restricts registered bookings; guest bookings keep current flow pending token migration',async()=>{
  const service=require('../server/stay-experience');
  const routes={};
  const app={get:(url,fn)=>{if(typeof url==='string')routes['GET '+url]=fn},post:(url,fn)=>routes['POST '+url]=fn};
  let bookingUser=7,cancelCalls=0;
  const pool={query:async(sql)=>({rows: sql.includes('SELECT user_id FROM hotel_bookings')?[{user_id:bookingUser}]:[]})};
  service.register(app,{pool,getCurrentUser:async req=>req.user,syncHotel:async()=>{},stay:()=>({}),receipt:(row)=>({booking_code:row.booking_code,status:row.status}),bookingApproval:{cancelGuest:async()=>{cancelCalls++;return {data:{booking_code:'AQH-SECURITY',status:'cancelled',approval_status:'pending',payment_status:'pending'}}}}});
  async function invoke(user){const res=fakeResponse();await routes['POST /api/stays/booking/:code/cancel']({params:{code:'AQH-SECURITY'},user,body:{}},res);return res;}
  assert.equal((await invoke(null)).statusCode,404);
  assert.equal((await invoke({id:8,role:'user'})).statusCode,404);
  assert.equal(cancelCalls,0);
  assert.equal((await invoke({id:7,role:'user'})).statusCode,200);
  assert.equal(cancelCalls,1);
  bookingUser=null;
  assert.equal((await invoke(null)).statusCode,200);
});
