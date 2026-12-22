import {useLocale} from './i18n'
import {useState,useEffect,useRef} from 'react'
import {createClient} from '@supabase/supabase-js'
import {url,publishableKey} from './cloud-config'
import type {Data} from './main'
import {UsersRound} from 'lucide-react'
export const client=url&&publishableKey?createClient(url,publishableKey,{auth:{flowType:'pkce'}}):null
export type Remote={rev:number,body:Data,slot:number,paired:boolean}
export type Link={doc:Remote,write:(data:Data)=>Promise<boolean>,blocked:boolean}
export function Cloud({render}:{render:(link:Link)=>React.ReactNode}){
 const {t}=useLocale()
 const [email,user]=useState(''),[doc,set]=useState<Remote>(),[code,invite]=useState(''),[msg,say]=useState(''),[busy,block]=useState(false),[offline,down]=useState(false),[ready,load]=useState(false)
 const pending=useRef(false),latest=useRef<Remote|undefined>(undefined)
 const [menu,toggle]=useState(false)
 const leave=<button onClick={()=>{localStorage.setItem('walklog-cloud','no');location.reload()}}>{t('Back to local log')}</button>
 async function request(action:string,payload?:Data,invitation?:string){
 if(!client)return false; if(pending.current){if(action!=='read')say('Sync in progress. Please try again.');return false}
 pending.current=true
 if(action!=='read'){block(true);say('')}
 try{
 const {data:r,error}=await client.rpc('walklog_sync',{action,version:latest.current?.rev??null,payload:payload??null,invitation:invitation??null}).abortSignal(AbortSignal.timeout(12000))
 if(error)throw error
 down(false);if(action==='read')say(old=>old.startsWith('Sync interrupted')?'':old)
 if(r.conflict){say('Another walker updated this log. Your change was not saved. Refresh and try again.');return false}
 if(r.unpaired){latest.current=undefined;set(undefined);invite('');load(true);return false}
 if(r.code){invite(r.code);return true}
 if(r.paired||action==='revoke')invite('')
 if(r.body||latest.current?.paired!==r.paired){
 const next={...r,body:r.body??latest.current?.body}
 latest.current=next;set(next)}
 load(true)
 return true
 }catch{
 if(action==='read'||action==='save'){down(true);say('Sync interrupted. Check the log before trying again.')}
 else say(action==='join'?'Could not join. Check your connection or ask for a fresh code.':'Could not update the household. Please retry.')
 return false
 }finally{pending.current=false;block(false)}
 }
 useEffect(()=>{if(!client)return
 const {data}=client.auth.onAuthStateChange((_,session)=>{user(session?.user.email||'');if(!session){set(undefined);latest.current=undefined;load(false);invite('')}})
 return()=>data.subscription.unsubscribe()},[])
 useEffect(()=>{if(!email)return
 const read=()=>{if(document.visibilityState==='visible')void request('read')}
 read();const id=setInterval(read,5000);window.addEventListener('online',read);document.addEventListener('visibilitychange',read)
 return()=>{clearInterval(id);window.removeEventListener('online',read);document.removeEventListener('visibilitychange',read)}},[email])
 async function google(){
 if(!client)return
 if(location.protocol!=='https:' && location.hostname!=='localhost'){
 location.assign('https://yaremenko-anastasia.github.io/walklog/')
 return
 }
 block(true);say('')
 try{
 const {error}=await client.auth.signInWithOAuth({provider:'google',options:{
 redirectTo:'https://yaremenko-anastasia.github.io/walklog/',
 queryParams:{prompt:'select_account'}
 }})
 if(error)throw error
 }catch{say('Could not start Google sign-in. Please try again.');block(false)}
 }
 async function auth(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault();if(!client)return
 const f=new FormData(e.currentTarget),params={email:String(f.get('email')).trim(),password:String(f.get('password'))}
 block(true);say('')
 try{const signup=(e.nativeEvent as SubmitEvent).submitter?.id==='register'
 const {error,data}=signup?await client.auth.signUp({...params,options:{emailRedirectTo:location.origin+location.pathname}}):await client.auth.signInWithPassword(params)
 if(error)say('Check your email and password or try Google.');else if(!data.session)say('Check your email to confirm, then sign in on this phone.')
 }catch{say('Connection unavailable. Try again.')}finally{block(false)}}
 const tools=<div className="cloudtools">{leave}{email&&<button disabled={busy} onClick={async()=>{
 try{const reg=await navigator.serviceWorker?.getRegistration();const sub=await reg?.pushManager?.getSubscription();await sub?.unsubscribe()}catch{}
 await client?.auth.signOut({scope:'local'})
 }}>{t('Sign out')}</button>}</div>
 const notice=msg&&<p role="alert">{t(msg)} <button onClick={()=>location.reload()}>{t('Refresh')}</button></p>
 if(!doc)return <main className="connect"><aside><h2><UsersRound/> WalkLog · {t('Shared log')}</h2>
 {!client?<p>{t('Cloud setup is pending. Local walks stay on this device.')}</p>:!email?<><p>{t('Use your own Google account on each phone. Your local walks stay separate.')}</p>
 <button className="google-login" onClick={google} disabled={busy}>{t('Continue with Google')}</button>
 <details><summary>{t('Sign in with email')}</summary><form onSubmit={auth}><label>{t('Email')}<input type="email" name="email" autoComplete="email" required/></label><label>{t('Password')}<input type="password" autoComplete="current-password" name="password" required minLength={8}/></label><button disabled={busy} className="primary">{t('Sign in')}</button><button disabled={busy} id="register">{t('Create account')}</button></form></details></>:!ready?<p>{t('Connecting…')}</p>:<>
 <p>{t('Start an empty shared log or use the other walker’s one-time code.')}</p>
 <button disabled={busy} className="primary" onClick={()=>request('create')}>{t('Create shared log')}</button>
 <form onSubmit={e=>{e.preventDefault();request('join',undefined,String(new FormData(e.currentTarget).get('code')).trim())}}><label>{t('Invitation code')}<input name="code" autoCapitalize="none" required/></label><button disabled={busy}>{t('Join shared log')}</button></form></>}
 {notice}{tools}</aside></main>
 return <><div className="cloudbar" data-alert={offline||!!msg||menu}><button onClick={()=>toggle(!menu)} aria-expanded={menu}><UsersRound size={18}/>{offline?t('Sync paused'):busy?t('Saving…'):doc.paired?t('Shared log · 2 walkers'):t('Invite second walker')} ▾</button>
 {menu&&<aside><strong>{email}</strong>
 {doc.slot===0&&!doc.paired&&<><p>{t('Share this code privately. It works once, for 15 minutes. Both walkers can view and edit all shared walks.')}</p>
 <button disabled={busy} onClick={()=>request('invite')}>{code?t('Replace code'):t('Generate code')}</button>
 {code&&<label>{t('Invitation code')}<input readOnly value={code} onFocus={e=>e.target.select()}/><button onClick={async()=>{try{await navigator.clipboard.writeText(code);say('Code copied.')}catch{say('Select the code to copy it.')}}}>{t('Copy code')}</button></label>}</>}
 {doc.slot===0&&(doc.paired||code)&&<button disabled={busy} className="danger" onClick={()=>{if(confirm(t('Remove the other walker and cancel all invitations?')))request('revoke')}}>{t('Revoke access')}</button>}
 {tools}</aside>}{notice}</div>
 {render({doc,write:data=>request('save',data),blocked:offline||busy})}</>
}
