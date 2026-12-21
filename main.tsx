import {Cloud,client,type Link} from './Cloud'
import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {UsersRound,PawPrint,ArrowRight,Square,ChevronDown,ChevronRight,Plus,Footprints,Clock3,Settings2,X,Check,Trash2,ChartNoAxesColumn} from 'lucide-react'
import {Park} from './Park'
import './style.css'
type Walk={id:string,start:number,end:number,who:string,note:string}
export type Data={dog:string,people:string[],walks:Walk[],active?:Walk}
const key='walklog-v1-',min=60000
const day=(t:number,i=0)=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return +d}
const time=(t:number)=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
const date=(t:number)=>new Date(t).toLocaleDateString('en-GB',{month:'short',day:'numeric'})
const pad=(x:number)=>String(x).padStart(2,'0')
const input=(t:number)=>new Date(t-new Date(t).getTimezoneOffset()*min).toISOString().slice(0,16)
const duration=(ms:number)=>ms<min?'<1 min':Math.floor(ms/min)+' min'
const timer=(s:number)=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(pad).join(':')
const uid=()=>crypto.randomUUID()
function seed(demo:boolean):Data{
 const now=Date.now(),people=['Anna','Max']
 return {dog:'Bonnie',people,walks:demo?[1,6,15,24,29,47,53,71,79,94,113,120,141].map((h,i)=>{
 const end=now-h*60*min
 return {id:uid(),end,start:end-[32,21,45,24,17][i%5]*min,who:i===1?people.join(' & '):people[(i+1)%2],note:['Met a new friend at the park.','Took the quiet route by the river.',''][i]||''}
 }):[]}
}
function load(mode:string):Data{
 const v=localStorage.getItem(key+mode)
 if(v)return JSON.parse(v)
 const d=seed(mode==='demo');localStorage.setItem(key+mode,JSON.stringify(d));return d
}
function App({link}:{link?:Link}){
 const [mode,setMode]=useState(()=>localStorage.getItem(key+'mode')||'demo')
 const [data,set]=useState(()=>link?.doc.body??load(mode)),[index,choose]=useState(link?.doc.slot??0),[now,tick]=useState(Date.now)
 const [panel,open]=useState(''),[draft,edit]=useState<Walk>(),[error,warn]=useState(''),[filter,select]=useState<number>()
 useEffect(()=>{if(link&&link.doc.body!==data){set(link.doc.body);open('');warn('Shared log updated on the other device.')}},[link?.doc.body])
 const {people,dog,active,walks}=data,pair=people.join(' & '),options=[...people,pair],who=options[index],demo=mode==='demo'
 function avatar(name:string){
  return name===pair?<b className="pair" aria-hidden="true"><UsersRound size={20}/></b>:<b aria-hidden="true" className={name===people[0]?'mint':''}>{name[0]}</b>
 }
 const sorted=[...walks].sort((a,b)=>b.end-a.end),last=sorted[0]
 const days=Array.from({length:7},(_,i)=>day(now,i-6))
 const label=(t:number)=>day(t)===day(now)?'Today':day(t)===day(now,-1)?'Yesterday':date(t)
 const list=sorted.filter(w=>filter===undefined? w.end>=days[0]:day(w.end)===filter)
 const sums=days.map(d=>walks.reduce((a,w)=>a+(day(w.end)===d?w.end-w.start:0),0))
 const week=sums.reduce((a,b)=>a+b,0)
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),1000)
 const refresh=(e:StorageEvent)=>{if(!link&&e.key===key+mode){set(load(mode));open('');warn('This log was updated in another tab.')}}
 window.addEventListener('storage',refresh);return()=>{clearInterval(t);window.removeEventListener('storage',refresh)}},[mode])
 useEffect(()=>{if(panel){const d=document.querySelector('dialog')!;d.showModal();return()=>d.close()}},[panel])
 function show(s:string){warn('');open(s)}
 async function save(d:Data){
 if(link){
 if(link.blocked||data!==link.doc.body){warn('Wait for sync and try again.');return}
 if(await link.write(d)){set(d);show('');select(undefined);tick(Date.now())}
 else warn('Save not confirmed. Close this window and check the shared log.')
 return}
 try{const v=load(mode);if(JSON.stringify(v)!==JSON.stringify(data)){set(v);open('');warn('The log changed. Please try again.');return}
 localStorage.setItem(key+mode,JSON.stringify(d));set(d);select(undefined);show('');tick(Date.now())}catch{warn('Could not save. Please check browser storage.')}}
 function change(){
 try{const m=demo?'personal':'demo',next=load(m);localStorage.setItem(key+'mode',m);setMode(m);set(next);choose(0);select(undefined);show(demo&&!next.walks.length&&!next.active?'settings':'')}catch{warn('Browser storage unavailable.')}}
 function start(){const start=Date.now();save({...data,active:{id:uid(),who,start,end:0,note:''}})}
 function form(w?:Walk){const end=Date.now();edit(w?{...w,end:w.end||end}:{id:uid(),start:end-20*min,end,who,note:''});show(w?(w.end?'edit':'finish'):'add')}
 function submit(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault();const fields=new FormData(e.currentTarget),get=(k:string)=>String(fields.get(k)||'').trim()
 if(panel==='settings'){
 const names=[get('a'),get('b')]
 if(!get('dog')||!names[0]||!names[1]||names[0].toLowerCase()===names[1].toLowerCase())return warn('Enter a dog name and two distinct walker names.')
 const rename=(w:Walk)=>({...w,who:w.who===pair?names.join(' & '):names[people.indexOf(w.who)]||w.who})
 return save({...data,dog:get('dog'),people:names,walks:walks.map(rename),active:active&&rename(active)})}
 if(!draft)return
 const parse=(k:string,t:number)=>get(k)===input(t)?t:+new Date(get(k))
 const start=parse('start',draft.start),end=parse('end',draft.end)
 if(!(start<end&&end<=Date.now()))return warn('Choose a start before the end and no future times.')
 const rest=walks.filter(w=>w.id!==draft.id)
 if(rest.some(w=>start<w.end&&end>w.start)||(active&&panel!=='finish'&&end>active.start))return warn('These times overlap another walk.')
 save({...data,active:panel==='finish'?undefined:active,walks:[{...draft,start,end,note:get('note'),who:get('who')},...rest]})
 }
 const titles:Record<string,string>={settings:'Your household',switch:'Who’s walking?',finish:'How was the walk?',edit:'Edit walk',add:'Log a past walk',cancel:'Cancel this walk?',delete:'Delete this walk?'}
 const alert=error&&<p role="alert">{error}</p>
 return <main>
 <header><div className="logo"><PawPrint fill="currentColor"/>WalkLog</div><div className="tools"><button className="person" aria-label={`Choose walkers: ${who}`} title={who} onClick={()=>show('switch')}>{avatar(who)}<span>{who}</span><ChevronDown size={16}/></button><button aria-label="Household settings" onClick={()=>show('settings')}><Settings2 size={20}/></button></div></header>
 {link?<div className="mode"><span>Shared · Updates every 5 seconds</span></div>:<><div className="mode"><span>{demo?'Demo · Sample walks':'My walks'} · This browser only</span><button onClick={change}>{demo?'Use my own log':'View demo'} <ArrowRight size={15}/></button></div>
 {client&&<button onClick={()=>{localStorage.setItem('walklog-cloud','yes');location.reload()}}>Open shared log</button>}</>}
 {!panel&&alert}
 <section className="hero"><Park/><div className="copy">
 <div className="tag"><i/>{active?'Out for a walk':'At home'}</div>
 <h1>{active?dog+' is out':dog+'’s walks'}</h1>
 {active?<><strong className="timer">{timer(Math.max(0,Math.floor((now-active.start)/1000)))}</strong><p>With {active.who} since {day(active.start)!==day(now)&&date(active.start)+' '}{time(active.start)}</p></>:last?<p>Last walk with <strong>{last.who}</strong><br/>{label(last.end)} at {time(last.end)} · {duration(last.end-last.start)}</p>:<p>No walks yet. Ready to go?</p>}
 <div className="actions">{active?<><button className="primary" onClick={()=>form(active)}><Square size={15} fill="currentColor"/>Finish walk</button><button onClick={()=>show('cancel')}>Cancel</button></>:<button className="primary" onClick={start}><Footprints size={21}/>Start walk<ArrowRight size={19}/></button>}</div>
 </div></section>
 <div className="grid"><section className="history"><div className="row"><h2>{filter===undefined?'Recent walks':label(filter)}</h2><button onClick={()=>form()}><Plus size={18}/>Log walk</button></div>
 {filter!==undefined&&<button onClick={()=>select(undefined)}>Show all seven days <X size={14}/></button>}
 {!list.length&&<div className="empty"><Footprints/><p>No walks logged {filter===undefined?'in the last seven days':'on this day'}.</p></div>}
 {list.map(w=><button className="entry" key={w.id} onClick={()=>form(w)}>{avatar(w.who)}<span><strong>{w.who} · {label(w.end)}</strong><small>{day(w.start)!==day(w.end)&&date(w.start)+' '}{time(w.start)} – {time(w.end)}</small>{w.note&&<em>{w.note}</em>}</span><span className="length">{duration(w.end-w.start)}</span><ChevronRight size={17}/></button>)}</section>
 <aside><h2><ChartNoAxesColumn size={22}/>Last 7 days</h2><div className="stats"><div><strong>{walks.filter(w=>w.end>=days[0]).length}</strong>Walks</div><div><strong>{Math.floor(week/3600000)}h {Math.floor(week/min)%60}m</strong>Time outside</div></div>
 <div className="bars">{days.map((d,i)=><button key={d} aria-label={date(d)+', '+Math.floor(sums[i]/min)+' minutes'} aria-pressed={filter===d} onClick={()=>select(filter===d?undefined:d)}><small>{Math.floor(sums[i]/min)}</small><span style={{height:4+80*sums[i]/Math.max(...sums,1)}}/>{new Date(d).toLocaleDateString('en',{weekday:'short'})}</button>)}</div>
 <p>Minutes per day · Tap a day to filter</p></aside></div>
 {panel&&<dialog aria-labelledby="title" onCancel={()=>show('')}><div className="row"><h2 id="title">{titles[panel]}</h2><button aria-label="Close" onClick={()=>show('')}><X/></button></div>
 {panel==='switch'?options.map((p,i)=><button key={p} className="entry" onClick={()=>{choose(i);show('')}}>{avatar(p)}<span>{p}{i===2&&<small>Walk together · Counts as one walk</small>}</span>{i===index&&<Check/>}</button>):panel==='cancel'||panel==='delete'?<><p>{panel==='cancel'?'The current timer will stop without saving.':'This entry will be removed from the log.'}</p><button className="danger" onClick={()=>save(panel==='cancel'?{...data,active:undefined}:{...data,walks:walks.filter(w=>w.id!==draft?.id)})}>{panel==='cancel'?'Discard walk':'Delete permanently'}</button></>:<form onSubmit={submit}>
 {panel==='settings'?<><p>Names apply to all walks in this log. Both profiles share this browser.</p>{[dog,...people].map((v,i)=><label key={i}>{['Dog’s name','First walker','Second walker'][i]}<input name={['dog','a','b'][i]} defaultValue={v} maxLength={20} required/></label>)}</>:draft&&<>
 <label>Who’s walking?<select name="who" defaultValue={draft.who}>{options.map(p=><option key={p}>{p}</option>)}</select></label>
 <label>Started<input name="start" type="datetime-local" defaultValue={input(draft.start)} required/></label>
 <label>Ended<input name="end" type="datetime-local" defaultValue={input(draft.end)} required/></label>
 <label>Note (optional)<textarea name="note" placeholder="Anything to remember?" defaultValue={draft.note} maxLength={240}/></label></>}
 <button className="primary"><Check size={18}/>{panel==='settings'?'Save names':'Save walk'}</button>
 {panel==='edit'&&<button type="button" className="danger" onClick={()=>show('delete')}><Trash2 size={17}/>Delete walk</button>}</form>}{alert}</dialog>}
 </main>}
import {Component} from 'react'
class Guard extends Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<main><h1>Storage unavailable</h1>Allow browser storage and reload WalkLog.</main>:client&&(localStorage.getItem('walklog-cloud')==='yes'||(location.protocol==='https:'&&localStorage.getItem('walklog-cloud')!=='no'))?<Cloud render={link=><App link={link}/>}/>:<App/>}
}
createRoot(document.getElementById('root')!).render(<Guard/>)
