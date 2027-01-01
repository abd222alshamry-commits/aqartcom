'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../server/server.js'),'utf8');
const start=source.indexOf('async function ensureAdminFromEnv(){');
const end=source.indexOf('\nasync function ensureSchema()',start);
assert.ok(start>=0&&end>start,'owner bootstrap is present');
const make=new Function('pool','normalizeEmail','bcrypt','process','console',source.slice(start,end)+';return ensureAdminFromEnv;');
async function bootstrap(existing,password='a sufficiently long password'){
 const queries=[],logs=[],pool={async query(sql,params){
  queries.push({sql,params});
  if(sql.startsWith('SELECT'))return {rows:existing?[existing]:[]};
  if(sql.startsWith('INSERT'))return {rows:[]};
  throw Error('Unexpected owner bootstrap query: '+sql);
 }};
 const run=make(pool,v=>String(v||'').trim().toLowerCase(),{hash:async()=>'$2b$testhash'},{env:{ADMIN_EMAIL:'owner@example.test',ADMIN_PASSWORD:password,ADMIN_NAME:'Owner'}},{log:(...x)=>logs.push(x.join(' ')),warn:(...x)=>logs.push(x.join(' ')),error:(...x)=>logs.push(x.join(' '))});
 await run();return {queries,logs};
}
test('owner bootstrap cannot promote an unverified ordinary account with the configured email',async()=>{
 const {queries,logs}=await bootstrap({id:42,role:'user',admin_permissions:null});
 assert.deepEqual(queries.map(x=>x.sql.split(' ')[0]),['SELECT']);
 assert.match(logs.join(' '),/blocked/);
});
test('owner bootstrap cannot promote a limited admin to full owner',async()=>{
 const {queries}=await bootstrap({id:18,role:'admin',admin_permissions:['hotels.read']});
 assert.deepEqual(queries.map(x=>x.sql.split(' ')[0]),['SELECT']);
});
test('existing full owner is recognized without silently changing account activation',async()=>{
 const {queries,logs}=await bootstrap({id:7,role:'admin',admin_permissions:null});
 assert.deepEqual(queries.map(x=>x.sql.split(' ')[0]),['SELECT']);
 assert.match(logs.join(' '),/existing full-admin account/);
});
test('new owner account is provisioned only when bootstrap password exists',async()=>{
 const without=await bootstrap(null,'');assert.deepEqual(without.queries.map(x=>x.sql.split(' ')[0]),['SELECT']);
 const withPassword=await bootstrap(null,'a sufficiently long password');
 assert.deepEqual(withPassword.queries.map(x=>x.sql.split(' ')[0]),['SELECT','INSERT']);
 assert.equal(withPassword.queries[1].params[0],'Owner');
 assert.equal(withPassword.queries[1].params[1],'owner@example.test');
});
