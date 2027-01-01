'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const express=require('express');
const stay=require('../server/stay-experience');
const documents=require('../server/hotel-booking-document');

test('booking code does not disclose registered booking details or HTML/PDF to another account',async t=>{
 const owner={id:7,role:'user',admin_permissions:null};
 const outsider={id:8,role:'user',admin_permissions:null};
 const limitedAdmin={id:9,role:'admin',admin_permissions:['hotels.read']};
 const superAdmin={id:10,role:'admin',admin_permissions:null};
 let booking={
  booking_code:'AQH-A1B2C3D4E5F6',id:15,hotel_id:1,room_id:2,
  hotel_name:'Test Hotel',room_name:'Test Suite',hotel_city:'Damascus',
  guest_name:'Private Guest Name',user_id:owner.id,
  check_in:'2099-01-02',check_out:'2099-01-04',nights:2,rooms_count:1,adults:1,
  total:200,currency:'USD',status:'pending',approval_status:'pending',
  payment_method:'pay_at_hotel',payment_status:'pending'
 };
 const users={owner,outsider,limitedAdmin,superAdmin};
 const getCurrentUser=async req=>users[req.get('x-test-user')]||null;
 const pool={query:async(sql,params)=>({
  rows:/FROM hotel_bookings b JOIN hotels h/.test(sql)&&
    (sql.includes('b.booking_code=$1')?params?.[0]===booking.booking_code:true)?[booking]:[]
 })};
 const app=express();app.use(express.json());
 stay.register(app,{pool,getCurrentUser,syncHotel:async()=>{},stay:()=>({}),receipt:b=>({booking_code:b.booking_code,status:b.status,guest_name:b.guest_name}),bookingApproval:null});
 documents.register(app,{pool,getCurrentUser,requireOfficeMember:(_req,_res,next)=>next(),ownedHotel:async()=>true,renderPdf:async()=>Buffer.from('%PDF-example')});
 const server=app.listen(0,'127.0.0.1');
 await new Promise(resolve=>server.once('listening',resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 const call=(path,actor)=>fetch(base+path,{headers:actor?{'x-test-user':actor}:{}});
 for(const route of ['/api/stays/booking/'+booking.booking_code,
                    '/api/stays/booking/'+booking.booking_code+'/document',
                    '/api/stays/booking/'+booking.booking_code+'/document.pdf']){
  for(const actor of [null,'outsider','limitedAdmin'])assert.equal((await call(route,actor)).status,404,actor+' '+route);
  for(const actor of ['owner','superAdmin'])assert.equal((await call(route,actor)).status,200,actor+' '+route);
 }
 const good=await call('/api/stays/booking/'+booking.booking_code,'owner');
 assert.equal(good.headers.get('cache-control'),'private, no-store');
 assert.equal((await good.json()).data.guest_name,'Private Guest Name');

 // Legacy anonymous bookings still work until a verified email/token-based recovery path exists.
 booking={...booking,user_id:null};
 for(const route of ['/api/stays/booking/'+booking.booking_code,
                     '/api/stays/booking/'+booking.booking_code+'/document.pdf']){
  assert.equal((await call(route,null)).status,200,route);
 }
});
