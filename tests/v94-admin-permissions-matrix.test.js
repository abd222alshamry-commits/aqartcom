'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {allowed,full,normalize}=require('../server/admin-permissions');
const {hostPath}=require('../server/host-portal');
const request=(path,method='GET')=>({path,method});
test('owner can manage all admin and hotel endpoints',()=>{
 const owner={role:'admin',admin_permissions:null};
 assert.equal(full(owner),true);
 for(const [path,method] of [['/api/admin/team','POST'],['/api/admin/users','GET'],['/api/office/hotels','POST'],['/api/office/hotel-bookings/7','PATCH'],['/api/office/hotel-rooms/7','DELETE']]){
  assert.equal(allowed(owner,request(path,method)),true,path);
 }
});
test('hotel read-only moderator cannot modify rooms, bookings or finance',()=>{
 const moderator={role:'admin',admin_permissions:['hotels.read']};
 for(const path of ['/api/office/hotels','/api/office/hotels/7/rooms','/api/office/hotel-bookings/7','/api/office/hotel-rooms/7']){
  assert.equal(allowed(moderator,request(path)),true,path);
  assert.equal(allowed(moderator,request(path,'PATCH')),false,path);
 }
 for(const path of ['/api/admin/team','/api/admin/users','/api/office/hotels/7/payments','/api/office/hotel-payments/7']){
  assert.equal(allowed(moderator,request(path)),false,path);
 }
});
test('unprivileged users and invalid permissions cannot acquire admin rights',()=>{
 for(const role of ['user','agent','hotel_manager']){
  assert.equal(allowed({role,admin_permissions:null},request('/api/admin/team')),false);
  assert.equal(allowed({role,admin_permissions:['hotels.write']},request('/api/office/hotels','POST')),false);
 }
 assert.throws(()=>normalize(['admin']));
 assert.deepEqual(normalize(['hotels.write']),['hotels.read','hotels.write']);
});
test('host path allowlist does not include unrelated office or admin routes',()=>{
 for(const path of ['/api/office/hotels','/api/office/hotels/7/rooms','/api/office/hotel-bookings/7']){
  assert.equal(hostPath(request(path)),true,path);
 }
 for(const path of ['/api/admin/team','/api/admin/users','/api/office/members','/api/office/properties']){
  assert.equal(hostPath(request(path)),false,path);
 }
});
