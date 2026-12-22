import {useState,useEffect,useRef} from 'react'
import {Bell,BellRing,X} from 'lucide-react'
import {client} from './Cloud'
import {useLocale} from './i18n'

const zone=Intl.DateTimeFormat().resolvedOptions().timeZone
const defaults=['08:00','19:00','13:00','22:00','06:00','10:00','16:00','21:00']
import type {Schedule} from './activity'
export function Reminders({onPlan,offer}:{offer:()=>void,onPlan:(plan?:Schedule)=>void}){
 const {i,t}=useLocale()
 const dialog=useRef<HTMLDialogElement>(null)
 const [times,set]=useState(defaults.slice(0,2)),[enabled,toggle]=useState(false),[saved,status]=useState(false)
 const [key,update]=useState(''),[worker,ready]=useState<ServiceWorkerRegistration>(),[busy,lock]=useState(false),[error,warn]=useState('')
 const [notice,message]=useState('')
 const supported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window
 async function load(open:boolean){
 const {data,error}=await client!.rpc('walk_plan')
 if(error||!data?.publicKey){warn('planError');return}
 onPlan(data.plan??undefined)
 update(data.publicKey)
 set(data.plan?.times??defaults.slice(0,2))
 toggle(!!data.plan?.enabled);status(!!data.plan?.enabled)
 if(dialog.current?.isConnected&&!open&&(!data.plan&&!sessionStorage.getItem('planLater')&&!document.querySelector('dialog[open]')))dialog.current?.showModal()
 else if(!open&&dialog.current?.isConnected)offer()
 }
 useEffect(()=>{
 if(supported)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(ready).catch(()=>warn('deviceHelp'))
 void load(false)
 },[])
 function close(){sessionStorage.setItem('planLater','1');dialog.current?.close();offer()}
 async function save(){
 if(busy||!key)return
 if(new Set(times).size!==times.length||times.includes('')){warn('differentTimes');return}
 lock(true);warn('')
 try{
 let sub:PushSubscription|null=null
 if(enabled){
 if(!worker){warn('deviceHelp');return}
 const raw=atob(key.replace(/-/g,'+').replace(/_/g,'/'))
 sub=await worker.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(raw,c=>c.charCodeAt(0))})
 }
 const {error}=await client!.rpc('walk_plan',{plan:{times,zone,lang:i,sub:sub?.toJSON()??null}})
 if(error)throw error
 onPlan({times,zone})
 if(!enabled&&worker)await worker.pushManager.getSubscription().then(s=>s?.unsubscribe()).catch(()=>{})
 status(enabled);message(enabled?'planOn':'planOff');close()
 }catch(e){warn(e instanceof DOMException?'deviceHelp':'planError')}finally{lock(false)}
 }
 return <div className="remind">
 <button onClick={()=>{warn('');message('');update('');dialog.current?.showModal();void load(true)}}>{saved?<BellRing size={17}/>:<Bell size={17}/>}{t(notice||'reminders')}</button>
 <dialog ref={dialog} aria-labelledby="remTitle" onCancel={e=>{e.preventDefault();if(!busy)close()}}>
 <div className="row"><h2 id="remTitle">{t('reminders')}</h2><button disabled={busy} aria-label={t('Close')} onClick={close}><X/></button></div>
 <fieldset disabled={busy||!key}>
 <label>{t('howMany')}<select value={times.length} onChange={e=>{
 const n=Number(e.target.value)
 set([...times,...defaults.filter(v=>!times.includes(v))].slice(0,n).sort())
 }}>{defaults.map((_,j)=><option key={j}>{j+1}</option>)}</select></label>
 <p>{t('walkWhen')}</p>
 <div className="clockGrid">{times.map((v,j)=><div key={j}><span aria-hidden="true">{v||"––:––"}</span><input aria-label={t('walkWhen')+' '+(j+1)} type="time" required value={v} onChange={e=>set(times.map((a,k)=>k===j?e.target.value:a))}/></div>)}</div>
 <label className="notify"><input type="checkbox" checked={enabled} onChange={e=>toggle(e.target.checked)}/>{t('notify')}</label>
 <p>{t('personalSchedule')} {enabled&&t('smartNote')}</p>
 {enabled&&(!supported||!worker)&&<p>{t('deviceHelp')}</p>}
 <button className="primary" disabled={enabled&&!worker} onClick={save}>{t(enabled?'enablePlan':'savePlan')}</button>
 </fieldset>
 {error&&<p role="alert">{t(error)}</p>}
 <button disabled={busy} onClick={close}>{t('later')}</button>
 </dialog></div>
}
