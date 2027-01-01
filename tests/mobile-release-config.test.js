'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

test('iOS release boots from a valid HTTPS origin shared with Android',()=>{
 const config=read('mobile/ios/project.yml');
 const raw=config.match(/^\s*AqartkomURL:\s*(\S+)/m)?.[1];
 assert.ok(raw,'iOS app URL must be configured');
 const url=new URL(raw);
 assert.equal(url.protocol,'https:');
 assert.ok(url.hostname && !url.hostname.endsWith('.invalid'),'iOS cannot ship with placeholder URL');
 assert.ok(url.pathname==='/' && !url.search && !url.hash,'iOS app origin must have no path, query or fragment');
 const android=read('mobile/android-native/app/build.gradle.kts');
 assert.ok(android.includes(raw),'iOS and Android must use the same release API origin');
 assert.match(read('mobile/ios/Sources/AqartkomApp.swift'),/AqartkomURL/);
});
