import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
await db.exec(`create role anon;create role authenticated;
create schema auth;create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$ select current_setting('mock.id')::uuid $$;
insert into auth.users values(gen_random_uuid()),(gen_random_uuid()),(gen_random_uuid());`)
await db.exec(readFileSync('cloud.sql','utf8'))
const ids=(await db.query('select id from auth.users')).rows
async function call(i,action,version=null,payload=null,invite=null){
 await db.exec("set role authenticated;set mock.id='"+ids[i].id+"'")
 return (await db.query('select public.walklog_sync($1,$2,$3,$4) as r',[action,version,payload&&JSON.stringify(payload),invite])).rows[0].r
}
let a=await call(0,'create'),invite=()=>call(0,'invite'),join=(i,c)=>call(i,'join',null,null,c)
let old=(await invite()).code,code=(await invite()).code
await assert.rejects(join(1,old));assert.equal((await join(1,code)).slot,1)
await assert.rejects(join(2,code));await assert.rejects(call(1,'invite'))
let w={id:'a',who:'Anna & Max',start:123,end:0,note:''}
let d=await call(0,'save',1,{...a.body,active:w})
assert.equal((await call(1,'save',1,a.body)).conflict,true)
assert.deepEqual((await call(1,'read')).body.active,w)
await call(1,'save',d.rev,{...a.body,walks:[{...w,end:456,note:'Hi'}]})
assert.equal((await call(0,'read')).body.walks[0].note,'Hi')
assert.ok((await call(2,'read')).unpaired)
await assert.rejects(db.query('select * from walklog_private.logs'))
await call(0,'revoke');assert.ok((await call(1,'read')).unpaired)
code=(await invite()).code
await db.exec("reset role;update walklog_private.logs set expires=now()-interval '1 minute'")
await assert.rejects(join(2,code))
console.log('PASS: pairing, expiry, single use, conflict, shared timer, notes, isolation, revocation')
await db.close()
