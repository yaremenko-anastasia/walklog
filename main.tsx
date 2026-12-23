import {thresholds,suggestions} from './Commands'
import {Commands,type Skill} from './Commands'
import {GraduationCap} from 'lucide-react'
import {House,History,Trophy,UserRound,Sun,Moon,Monitor,CloudSun} from 'lucide-react'
import {Rewards,Level,score} from './Rewards'
import {readRoute,routeKey,RouteMap,lengthLabel,parseGPX,type Track} from './Route'
import {MapPinned} from 'lucide-react'
import {Progress} from './Progress'
import {usePark} from './Weather'
import {spitz,type PupStyle} from './Pup'
import {activityPose,type Schedule} from './activity'
import {useMemo,useLayoutEffect} from 'react'
import {Reminders} from "./Reminders"
import {Photo,validPhoto} from './Photo'
import {Language,useLocale} from './i18n'
import {Cloud,client,type Link} from './Cloud'
import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Camera,UsersRound,PawPrint,ArrowRight,Square,ChevronDown,ChevronRight,Plus,Footprints,Clock3,Settings2,X,Check,Trash2,ChartNoAxesColumn} from 'lucide-react'
import {Park} from './Park'
import './style.css'
type Walk={id:string,start:number,end:number,who:string,note:string}
export type Data={skills?:Skill[],pup?:PupStyle|null,photo?:string,aliases?:Record<string,string[]>,dog:string,people:string[],walks:Walk[],active?:Walk}
const key='walklog-v1-',min=60000
const day=(t:number,i=0)=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return +d}
const time=(t:number)=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})

const pad=(x:number)=>String(x).padStart(2,'0')
const input=(t:number)=>new Date(t-new Date(t).getTimezoneOffset()*min).toISOString().slice(0,16)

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
 const {i:locale,lang,t,join}=useLocale()
 const date=(v:number)=>new Date(v).toLocaleDateString(lang,{month:'short',day:'numeric',year:new Date(v).getFullYear()===new Date().getFullYear()?undefined:'numeric'})
 const duration=(ms:number)=>(ms<min?'<1':Math.floor(ms/min))+' '+t('min')
 const [mode,setMode]=useState(()=>localStorage.getItem(key+'mode')||'demo')
 const [data,set]=useState(()=>link?.doc.body??load(mode)),[index,choose]=useState(link?.doc.slot??0),[now,tick]=useState(Date.now)
 const [page,go]=useState(0)
 const [limit,more]=useState(30)
 const [theme,paint]=useState(localStorage.getItem('wl-theme')||'system')
 useEffect(()=>{
 const query=matchMedia('(prefers-color-scheme: dark)')
 function apply(){
 const dark=theme==='dark'||(theme==='system'&&query.matches)
 document.documentElement.dataset.theme=dark?'dark':'light'
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#10241f':'#f5f7f1')
 }
 apply();query.addEventListener('change',apply)
 return()=>query.removeEventListener('change',apply)
 },[theme])
 function navigate(i:number,d?:number){
 go(i);select(d);more(30);window.scrollTo(0,0)
 }
 const tabs=['navHome','navHistory','navStats','navRewards','navProfile','navCommands']
 const [gain,earned]=useState('')
 useEffect(()=>{if(!gain)return;const id=setTimeout(()=>earned(''),4200);return()=>clearTimeout(id)},[gain])
 const [panel,open]=useState(''),[draft,edit]=useState<Walk>(),[error,warn]=useState(''),[filter,select]=useState<number>()
 useEffect(()=>{if(link&&link.doc.body!==data){const changed=JSON.stringify(data)!==JSON.stringify(link.doc.body);set(link.doc.body);if(changed){open('');if(panel)warn('Shared log updated on the other device.')}}},[link?.doc.body])
 const {people,dog,active,walks}=data,pair=people.join(' & '),options=[...people,pair],who=options[index],demo=mode==='demo'
 const [map,view]=useState<Track>()
 const [revision,refreshMaps]=useState(0)
 const maps=useMemo(()=>new Map(walks.map(w=>[w.id,readRoute(w.id)] as const).filter(([,r])=>r)),[walks,revision])
 const today=day(now)
 const rewards=useMemo(()=>score(walks,pair,today,data.skills),[walks,pair,today,data.skills])
 const examples:Record<string,string[]>={Anna:['Anna','Анна','Anna','安娜','アンナ'],Max:['Max','Макс','Max','马克斯','マックス'],Bonnie:['Bonnie','Бонні','Bonnie','邦妮','ボニー']}
 const display=(n:string):string=>n===pair?people.map(display).join(join):data.aliases?.[n]?.[locale]??(!link&&demo?examples[n]?.[locale]:undefined)??n
 function avatar(name:string){
  return name===pair?<b className="pair" aria-hidden="true"><UsersRound size={20}/></b>:<b aria-hidden="true" className={name===people[0]?'mint':''}>{display(name)[0]}</b>
 }
 const sorted=[...walks].sort((a,b)=>b.end-a.end),last=sorted[0]
 const days=Array.from({length:7},(_,i)=>day(now,i-6))
 const label=(v:number)=>day(v)===day(now)?t('Today'):day(v)===day(now,-1)?t('Yesterday'):date(v)
 const list=sorted.filter(w=>filter===undefined||day(w.end)===filter)
 const sums=days.map(d=>walks.reduce((a,w)=>a+(day(w.end)===d?w.end-w.start:0),0))
 const week=sums.reduce((a,b)=>a+b,0)
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),1000)
 const refresh=(e:StorageEvent)=>{if(!link&&e.key===key+mode){set(load(mode));open('');warn('This log was updated in another tab.')}}
 window.addEventListener('storage',refresh);return()=>{clearInterval(t);window.removeEventListener('storage',refresh)}},[mode])
 useLayoutEffect(()=>{if(panel){const d=document.querySelector<HTMLDialogElement>('main > dialog')!;d.showModal();return()=>d.close()}},[panel])
 function show(s:string){warn('');open(s)}
 async function save(d:Data){
 function after(){
 const mastered=d.skills?.filter(s=>s.level===2)??[]
 const newSkill=mastered.find(s=>!data.skills?.some(v=>v.id===s.id&&v.level===2))
 if(newSkill)earned('+20 XP · '+(newSkill.label||suggestions[Number(newSkill.id.slice(1))]?.[locale])+(thresholds.includes(mastered.length)?' · 🏅 × '+mastered.length:''))
 if(d.walks.length>data.walks.length){
 const next=score(d.walks,pair,today,d.skills)
 const prize=next.items.find((item,j)=>item.value>=item.goal&&rewards.items[j].value<item.goal)
 earned('+10 XP'+(next.level>rewards.level?' · '+t('dogLevel')+' '+next.level:'')+(prize?' · '+t(prize.name):''))
 }
 if(panel==='delete'&&draft)localStorage.removeItem(routeKey(draft.id))
 if((panel==='finish'||panel==='edit')&&draft){
 try{
 if(map)localStorage.setItem(routeKey(draft.id),JSON.stringify(map))
 else localStorage.removeItem(routeKey(draft.id))
 }catch{warn('gpsStorage')}
 }
 refreshMaps(n=>n+1)
 }
 if(link){
 if(new TextEncoder().encode(JSON.stringify(d)).length>455000&&d.photo&&d.photo!==data.photo){warn('photoFull');return}
 if(link.blocked||data!==link.doc.body){warn('Wait for sync and try again.');return}
 if(await link.write(d)){set(d);show('');select(undefined);tick(Date.now());after()}
 else warn('Save not confirmed. Close this window and check the shared log.')
 return}
 try{const v=load(mode);if(JSON.stringify(v)!==JSON.stringify(data)){set(v);open('');warn('The log changed. Please try again.');return}
 localStorage.setItem(key+mode,JSON.stringify(d));set(d);select(undefined);show('');tick(Date.now());after()}catch{warn('Could not save. Please check browser storage.')}}
 function change(){
 try{const m=demo?'personal':'demo',next=load(m);localStorage.setItem(key+'mode',m);setMode(m);set(next);choose(0);select(undefined);show(demo&&!next.walks.length&&!next.active?'settings':'')}catch{warn('Browser storage unavailable.')}}
 function start(){const start=Date.now();save({...data,active:{id:uid(),who,start,end:0,note:''}})}
 function form(w?:Walk){
 view(w?.end?maps.get(w.id):undefined)
 const end=Date.now();edit(w?{...w,end:w.end||end}:{id:uid(),start:end-20*min,end,who,note:''});show(w?(w.end?'edit':'finish'):'add')}
 function submit(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault();const fields=new FormData(e.currentTarget),get=(k:string)=>String(fields.get(k)||'').trim()
 if(panel==='settings'){
 const preserve=(k:string,v:string)=>get(k)===display(v)?v:get(k)
 const newDog=preserve('dog',dog),names=[preserve('a',people[0]),preserve('b',people[1])]
 if(!get('dog')||!names[0]||!names[1]||get('a').toLowerCase()===get('b').toLowerCase()||names[0].toLowerCase()===names[1].toLowerCase())return warn('Enter a dog name and two distinct walker names.')
 const rename=(w:Walk)=>({...w,who:w.who===pair?names.join(' & '):names[people.indexOf(w.who)]||w.who})
 return save({...data,dog:newDog,people:names,walks:walks.map(rename),active:active&&rename(active)})}
 if(!draft)return
 const parse=(k:string,t:number)=>get(k)===input(t)?t:+new Date(get(k))
 const start=parse('start',draft.start),end=parse('end',draft.end)
 if(!(start<end&&end<=Date.now()))return warn('Choose a start before the end and no future times.')
 const rest=walks.filter(w=>w.id!==draft.id)
 if(rest.some(w=>start<w.end&&end>w.start)||(active&&panel!=='finish'&&end>active.start))return warn('These times overlap another walk.')
 save({...data,active:panel==='finish'?undefined:active,walks:[{...draft,start,end,note:get('note'),who:get('who')},...rest]})
 }
 const [plan,setPlan]=useState<Schedule>()
 const minute=Math.floor(now/60000)
 const due=useMemo(()=>activityPose(minute*60000,false,undefined,plan),[minute,plan])
 const livePose=activityPose(now,!!active,last?.end)||due
 const sky=usePark(now)
 const portrait=validPhoto(data.photo)
 const daisy=[dog,...(data.aliases?.[dog]??[])].some(v=>/^(daisy|дейзі|デイジー|黛西)$/i.test(v.trim()))
 const originalPup=data.pup===undefined&&daisy&&!portrait?.startsWith('data:image/jpeg')?spitz:data.pup??undefined
 const pup=originalPup&&rewards.items.some(item=>item.hat===originalPup.hat&&item.value<item.goal)?{...originalPup,hat:0}:originalPup
 const titles:Record<string,string>={wardrobe:'dogPrizes',rewards:'dogPrizes',routes:'allRoutes',progress:'monthView',weather:'parkSky',photo:'photo',settings:'Your household',switch:'Who’s walking?',finish:'How was the walk?',edit:'Edit walk',add:'Log a past walk',cancel:'Cancel this walk?',delete:'Delete this walk?'}
 const alert=error&&<p role="alert">{t(error)}</p>
 return <Rewards.Provider value={rewards}><main className="app" data-page={page}>
 <header><div className="logo"><PawPrint fill="currentColor"/>WalkLog</div><div className="tools"><button className="person" aria-label={t('Who’s walking?')+' '+display(who)} title={display(who)} onClick={()=>show('switch')}>{avatar(who)}<span>{display(who)}</span><ChevronDown size={16}/></button><button aria-label={t('Household settings')} onClick={()=>navigate(4)}><Settings2 size={20}/></button></div></header>
 {page!==0&&<h1 className="pageTitle">{t(tabs[page])}</h1>}
 {active&&page!==0&&<button className="liveStrip" onClick={()=>navigate(0)}><Footprints size={18}/>{t('Out for a walk')} · {timer(Math.max(0,Math.floor((now-active.start)/1000)))}<ChevronRight size={17}/></button>}
 {page===4&&<section className="prefs">
 <button onClick={()=>show('photo')}><Camera size={20}/>{t('studio')}<ChevronRight size={17}/></button>
 <button onClick={()=>show('settings')}><UsersRound size={20}/>{t('Your household')}<ChevronRight size={17}/></button>
 <button onClick={()=>show('weather')}><CloudSun size={20}/>{t('parkSky')}<ChevronRight size={17}/></button>
 <h2>{t('themeName')}</h2>
 <div className="themes">{[Monitor,Sun,Moon].map((Icon,i)=>{
 const id=['system','light','dark'][i]
 return <button key={id} aria-pressed={theme===id} onClick={()=>{localStorage.setItem('wl-theme',id);paint(id)}}><Icon size={17}/>{t('theme'+i)}</button>})}</div>
 </section>}
 {link?<><div className="mode"><span>{t('Shared · Updates every 5 seconds')}</span></div><Reminders onPlan={setPlan}/></>:<><div className="mode"><span>{demo?t('Demo · Sample walks'):t('My walks')} · {t("This browser only")}</span><button onClick={change}>{demo?t('Use my own log'):t('View demo')} <ArrowRight size={15}/></button></div>
 {page===4&&client&&<button onClick={()=>{localStorage.setItem('walklog-cloud','yes');location.reload()}}>{t('Open shared log')}</button>}</>}
 {!panel&&alert}
 {gain&&<div role="status" className="xpGain">{gain.includes(t('dogLevel'))&&Array.from({length:12},(_,i)=><i key={i} style={{left:(i*9-1)+'%',animationDelay:(i%4)*.08+'s'}}/>)}<Trophy size={18}/>{gain}</div>}
 {page===0&&<><section className="hero" data-sky={sky.phase}><Park sky={sky} livePose={livePose} pup={pup} photo={portrait}/><button className="photoButton" aria-label={t(pup?'studio':portrait?'editPhoto':'addPhoto')+' · '+display(dog)} onClick={()=>show('photo')}><Camera size={18}/>{t(pup?'studio':portrait?'editPhoto':'addPhoto')}</button><div className="copy">
 <div className="tag"><i/>{active?t('Out for a walk'):t('At home')}</div>
 <h1>{t(active?'# is out':'#’s walks').replace('#',()=>display(dog))}</h1>
 {active?<><strong className="timer">{timer(Math.max(0,Math.floor((now-active.start)/1000)))}</strong><p>{display(active.who)} · {day(active.start)!==day(now)&&date(active.start)+' '}{time(active.start)}</p></>:last?<p>{t('Last walk')} · <strong>{display(last.who)}</strong><br/>{label(last.end)} · {time(last.end)} · {duration(last.end-last.start)}</p>:<p>{t('No walks yet. Ready to go?')}</p>}
 <div className="actions">{active?<><button className="primary" onClick={()=>form(active)}><Square size={15} fill="currentColor"/>{t('Finish walk')}</button><button onClick={()=>show('cancel')}>{t('Cancel')}</button></>:<button className="primary" onClick={start}><Footprints size={21}/>{t('Start walk')}<ArrowRight size={19}/></button>}</div>
 </div></section>

 <div className="daily">
 <button onClick={()=>navigate(1,today)}><Footprints size={18}/><strong>{walks.filter(w=>day(w.end)===today).length}</strong>{t('Today')}</button>
 <button onClick={()=>navigate(2)}><Clock3 size={18}/><strong>{duration(sums[6])}</strong>{t('Time outside')}</button>
 <button onClick={()=>navigate(3)}><Trophy size={18}/><strong>{rewards.streak}</strong>{t('streakDays')}</button>
 </div>
 <Level open={()=>navigate(3)}/>
 <div className="mapTools">{sky.control(()=>show('weather'))}{maps.size>0&&<button onClick={()=>show('routes')}><MapPinned size={17}/>{t('allRoutes')} · {maps.size}</button>}</div>
 </>}
 {page===1&&<section className="history pane"><div className="row"><h2>{filter===undefined?t('allWalks'):label(filter)}</h2><button onClick={()=>form()}><Plus size={18}/>{t('Log walk')}</button></div>
 {filter!==undefined&&<button onClick={()=>select(undefined)}>{t('allWalks')} <X size={14}/></button>}
 {!list.length&&<div className="empty"><Footprints/><p>{t(filter===undefined?'emptyLog':'No walks this day')}</p></div>}
 {list.slice(0,limit).map(w=><button className="entry" key={w.id} onClick={()=>form(w)}>{avatar(w.who)}<span><strong>{display(w.who)} · {label(w.end)}</strong><small>{day(w.start)!==day(w.end)&&date(w.start)+' '}{time(w.start)} – {time(w.end)}</small>{maps.has(w.id)&&<small>GPS · {lengthLabel(maps.get(w.id)!)}</small>}{w.note&&<em>{!link&&demo&&['Met a new friend at the park.','Took the quiet route by the river.'].includes(w.note)?t(w.note):w.note}</em>}</span><span className="length">{duration(w.end-w.start)}</span><ChevronRight size={17}/></button>)}
 {limit<list.length&&<button className="monthLink" onClick={()=>more(limit+30)}>{t('moreList')}</button>}
 </section>}
 {page===2&&<div className="analysisGrid"><aside><h2><ChartNoAxesColumn size={22}/>{t('Last 7 days')}</h2><div className="stats"><div><strong>{walks.filter(w=>w.end>=days[0]).length}</strong>{t('Walks')}</div><div><strong>{Math.floor(week/3600000)} {t('h')} {Math.floor(week/min)%60} {t('min')}</strong>{t('Time outside')}</div></div>
 <div className="bars">{days.map((d,i)=><button key={d} aria-label={date(d)+', '+Math.floor(sums[i]/min)+ ' '+t('min')} aria-pressed={filter===d} onClick={()=>navigate(1,d)}><small>{Math.floor(sums[i]/min)}</small><span style={{height:4+80*sums[i]/Math.max(...sums,1)}}/>{new Date(d).toLocaleDateString(lang,{weekday:'short'})}</button>)}</div>
 <p>{t('Minutes per day · Tap a day to filter')}</p></aside><section className="pane"><Progress prizes={false} studio={()=>show('wardrobe')} data={data} now={now} display={display}/></section></div>}
 {page===3&&<section className="pane prizePage"><Progress prizes studio={()=>show('wardrobe')} data={data} now={now} display={display}/></section>}
 {page===5&&<Commands dog={display(dog)} value={data.skills} blocked={!!link?.blocked} save={skills=>save({...data,skills})}/>}
 <nav className="dock" aria-label="WalkLog">{[House,History,ChartNoAxesColumn,Trophy,UserRound,GraduationCap].map((Icon,i)=><button style={{order:i===4?6:i}} key={i} aria-current={page===i?'page':undefined} onClick={()=>navigate(i)}><Icon size={22} strokeWidth={page===i?2.5:1.8}/>{t(tabs[i])}</button>)}</nav>
  {panel&&<dialog aria-labelledby="title" onCancel={()=>show('')}><div className="row"><h2 id="title">{t(titles[panel])}</h2><button aria-label={t('Close')} onClick={()=>show('')}><X/></button></div>
 {panel==='routes'?<div className="gpsChoice">
 <p>{t('gpsLocal')}</p>
 {sorted.filter(w=>maps.has(w.id)).map(w=><button className="entry" key={w.id} onClick={()=>form(w)}><MapPinned size={18}/><span>{date(w.end)} · {time(w.start)}<small>{display(w.who)}</small></span>{lengthLabel(maps.get(w.id)!)}</button>)}
 </div>:panel==='rewards'||panel==='progress'?<Progress prizes={panel==='rewards'} studio={()=>show('wardrobe')} data={data} now={now} display={display}/>:panel==='weather'?sky.settings(()=>show('')):panel==='photo'||panel==='wardrobe'?<Photo wardrobe={panel==='wardrobe'} livePose={livePose} saveError={error} pup={pup} daisy={daisy} current={portrait} shared={!!link} busy={!!link?.blocked} save={(photo,style)=>save({...data,photo,pup:style??null})}/>:panel==='switch'?options.map((p,i)=><button key={p} className="entry" onClick={()=>{choose(i);show('')}}>{avatar(p)}<span>{display(p)}{i===2&&<small>{t('Walk together · Counts as one walk')}</small>}</span>{i===index&&<Check/>}</button>):panel==='cancel'||panel==='delete'?<><p>{panel==='cancel'?t('The current timer will stop without saving.'):t('This entry will be removed from the log.')}</p><button className="danger" onClick={()=>save(panel==='cancel'?{...data,active:undefined}:{...data,walks:walks.filter(w=>w.id!==draft?.id)})}>{panel==='cancel'?t('Discard walk'):t('Delete permanently')}</button></>:<form onSubmit={submit}>
 {panel==='settings'?<><p>{t('Names apply to all walks in this log. Both profiles share this browser.')}</p>{[dog,...people].map((v,i)=><label key={i}>{t(['Dog’s name','First walker','Second walker'][i])}<input name={['dog','a','b'][i]} defaultValue={display(v)} maxLength={20} required/></label>)}</>:draft&&<>
 {map?<><RouteMap track={map}/><button className="routeBtn" type="button" onClick={()=>{if(confirm(t('gpsConfirm')))view(undefined)}}>{t('gpsDelete')}</button></>:<>
 {panel==='edit'&&<label className="gpxInput">{t('importGPS')}<input type="file" accept=".gpx,application/gpx+xml" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;e.target.value='';try{view(await parseGPX(f));warn('')}catch{warn('badGPS')}}}/></label>}</>}
 <label>{t('Who’s walking?')}<select name="who" defaultValue={draft.who}>{options.map(p=><option key={p} value={p}>{display(p)}</option>)}</select></label>
 <label>{t('Started')}<input name="start" type="datetime-local" defaultValue={input(draft.start)} required/></label>
 <label>{t('Ended')}<input name="end" type="datetime-local" defaultValue={input(draft.end)} required/></label>
 <label>{t('Note (optional)')}<textarea name="note" placeholder={t('Anything to remember?')} defaultValue={draft.note} maxLength={240}/></label></>}
 <button className="primary"><Check size={18}/>{panel==='settings'?t('Save names'):t('Save walk')}</button>
 {panel==='edit'&&<button type="button" className="danger" onClick={()=>show('delete')}><Trash2 size={17}/>{t('Delete walk')}</button>}</form>}{alert}</dialog>}
 </main></Rewards.Provider>}
import {Component} from 'react'
class Guard extends Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<main>WalkLog · Browser storage unavailable.</main>:<Language>{client&&(localStorage.getItem('walklog-cloud')==='yes'||(location.protocol==='https:'&&localStorage.getItem('walklog-cloud')!=='no'))?<Cloud render={link=><App link={link}/>}/>:<App/>}</Language>}
}
createRoot(document.getElementById('root')!).render(<Guard/>)
