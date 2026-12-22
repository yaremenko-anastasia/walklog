import postgres from 'npm:postgres@3.4.7'
import push from 'npm:web-push@3.6.7'
const sql=postgres(Deno.env.get('SUPABASE_DB_URL')!,{prepare:false,max:1,idle_timeout:5})
Deno.serve(async req=>{
 const token=req.headers.get('x-walk-token')
 if(!token||req.method!=='POST')return new Response(null,{status:403})
 const [row]=await sql`select keys from walklog_private.sender where token=${token}`
 if(!row)return new Response(null,{status:403})
 if(!row.keys){
 const keys=push.generateVAPIDKeys()
 await sql`update walklog_private.sender set keys=${sql.json(keys)} where keys is null`
 return new Response('initialized')
 }
 if(req.headers.get('x-self-test')==='1'){
 const device=push.generateVAPIDKeys()
 const request=push.generateRequestDetails({endpoint:'https://web.push.apple.com/test',keys:{p256dh:device.publicKey,auth:btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))))}},'{}',{TTL:900,vapidDetails:{...row.keys,subject:'https://yaremenko-anastasia.github.io/walklog/'}})
 return new Response(null,{status:request.body?.length&&request.headers.Authorization?204:422})
 }
 const rows=await sql`update walklog_private.reminders set sent=date_trunc('minute',now() at time zone zone)
 where sub is not null and to_char(now() at time zone zone,'HH24:MI')=any(times)
 and sent is distinct from date_trunc('minute',now() at time zone zone) 
 and exists (
 select 1 from walklog_private.members m join walklog_private.logs l on l.id=m.household
 where m.account=reminders.account
 and jsonb_typeof(l.body->'active') is distinct from 'object'
 and not exists(select 1 from jsonb_array_elements(l.body->'walks') w
 where case when w->>'end' ~ '^[0-9]{1,15}$' then (w->>'end')::bigint end
 between extract(epoch from now())*1000-3599999 and extract(epoch from now())*1000)
 )
 returning account,sub,lang`
 await Promise.all(rows.map(async r=>{
 try{
 const d=push.generateRequestDetails(r.sub,JSON.stringify({lang:r.lang}),{TTL:900,vapidDetails:{...row.keys,subject:'https://yaremenko-anastasia.github.io/walklog/'}})
 const resp=await fetch(d.endpoint,{method:'POST',redirect:'error',headers:d.headers,body:new Uint8Array(d.body)})
 await resp.body?.cancel()
 if([404,410].includes(resp.status))await sql`update walklog_private.reminders set sub=null where account=${r.account} and sub=${sql.json(r.sub)}`
 if(!resp.ok)console.error('Push status',resp.status)
 }catch{console.error('Delivery failed')}
 }))
 return new Response('ok')
})
