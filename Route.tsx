import {useEffect,useRef,useState} from 'react'
import {Navigation,Square} from 'lucide-react'
import {useLocale} from './i18n'

type Point=[number,number,number] // lat, lon, starts segment
export type Track={points:Point[],meters:number,seconds:number,gap:boolean}
const rad=Math.PI/180
function distance(a:Point,b:Point){
 const h=Math.sin((b[0]-a[0])*rad/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin((b[1]-a[1])*rad/2)**2
 return 12742000*Math.asin(Math.min(1,Math.sqrt(h)))
}
function project([lat,lon]:Point){
 const y=Math.asinh(Math.tan(Math.max(-85,Math.min(85,lat))*rad))
 return [(lon+180)/360,(1-y/Math.PI)/2]
}
export function lengthLabel(track:Track){
 return track.meters<1000?Math.round(track.meters)+' m':(track.meters/1000).toFixed(2)+' km'
}
export function RouteMap({track}:{track:Track}){
 const {t}=useLocale()
 const [failed,fail]=useState(false)
 const points=track.points.filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180)
 if(points.length<2)return null
 const coords=points.map(project)
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
 const l=Math.min(...xs),r=Math.max(...xs),u=Math.min(...ys),b=Math.max(...ys)
 const z=Math.max(1,Math.min(18,Math.floor(Math.log2(Math.min(260/(r-l),174/(b-u))/256))))
 const size=256*2**z,x0=(l+r)*size/2-160,y0=(u+b)*size/2-118
 const path=coords.map(([x,y])=>[x*size-x0,y*size-y0])
 const line=path.map(([x,y],i)=>(!i||points[i][2]?'M':'L')+x+' '+y).join(' ')
 const tiles=[]
 for(let x=Math.floor(x0/256);x*256<x0+320;x++)for(let y=Math.floor(y0/256);y*256<y0+254;y++){
 if(y<0||y>=2**z)continue
 tiles.push(<image key={x+':'+y} x={x*256-x0} y={y*256-y0} height="256" width="256" onError={()=>fail(true)} href={`https://tile.openstreetmap.org/${z}/${(x+2**z)%2**z}/${y}.png`}/>)
 }
 return <div className="routeView">
 <svg viewBox="0 0 320 254" role="img" aria-label={t('routeMap')}>
 {tiles}
 <path d={line} fill="none" stroke="white" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/>
 <path d={line} fill="none" stroke="#08634f" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"/>
 {path.map(([x,y],i)=>!i||i===path.length-1||points[i][2]?<circle key={i} cx={x} cy={y} r={i===0?9:6} stroke="white" strokeWidth="2" fill={i===path.length-1?'#cd4b29':'#08634f'}/>:null)}
 </svg>
 <a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
 <strong>≈ {lengthLabel(track)}{track.seconds>0?' · '+(track.meters*3.6/track.seconds).toFixed(1)+' km/h':''}</strong>
 {track.gap&&<p>{t('gpsGap')}</p>}
 {failed&&<p>{t('noTiles')}</p>}
 </div>
}

export function useRecorder(id?:string){
 const {t}=useLocale()
 const [notice,say]=useState(''),[watching,record]=useState(false),[consent,ask]=useState(false)
 const [track,set]=useState<Track>()
 const watch=useRef<number|undefined>(undefined),generation=useRef(0)
 const current=useRef<Track|undefined>(undefined)
 function stop(){
 generation.current++
 if(watch.current!==undefined)navigator.geolocation.clearWatch(watch.current)
 watch.current=undefined
 record(false);say('')
 }
 function discard(){stop();set(undefined);current.current=undefined;ask(false)}
 useEffect(()=>{
 discard()
 return ()=>{generation.current++;if(watch.current!==undefined)navigator.geolocation.clearWatch(watch.current)}
 },[id])
 function start(){
 if(!id||watch.current!==undefined)return
 if(!navigator.geolocation){say('gpsDenied');return}
 const token=++generation.current
 let lastTime=0,lastSeen=0
 record(true);ask(false);say('gpsWait')
 watch.current=navigator.geolocation.watchPosition(pos=>{
 if(token!==generation.current)return
 const {latitude,longitude,accuracy}=pos.coords
 if(accuracy>45||Date.now()-pos.timestamp>30000){say('gpsWeak');return}
 const p:Point=[+latitude.toFixed(5),+longitude.toFixed(5),0]
 const prev=current.current??{points:[],meters:0,seconds:0,gap:false}
 const last=prev.points.at(-1)
 const dt=(pos.timestamp-lastTime)/1000
 const gap=!!last&&(!lastSeen||pos.timestamp-lastSeen>75000)
 let meters=0
 if(last&&!gap){
 if(dt<=0)return
 meters=distance(last,p)
 if(meters/dt>12){say('gpsWeak');return}
 lastSeen=pos.timestamp
 if(meters<Math.max(7,accuracy*.6)){say('gpsOn');return}
 }
 if(gap)p[2]=1
 lastSeen=lastTime=pos.timestamp
 const next={points:[...prev.points,p],meters:prev.meters+meters,seconds:prev.seconds+(last&&!gap?dt:0),gap:prev.gap||gap}
 current.current=next;set(next);say('gpsOn')
 if(next.points.length>=3000){stop();say('gpsMax')}
 },e=>{
 if(token!==generation.current)return
 if(e.code===1){stop();say('gpsDenied')}else say('gpsWeak')
 },{enableHighAccuracy:true,maximumAge:0,timeout:20000})
 }
 useEffect(()=>{
 if(!watching)return
 let held:WakeLockSentinel|undefined,live=true
 async function keepScreen(){
 if(document.visibilityState!=='visible'||!navigator.wakeLock)return
 try{const lock=await navigator.wakeLock.request('screen')
 if(!live)void lock.release();else held=lock}catch{}
 }
 void keepScreen()
 document.addEventListener('visibilitychange',keepScreen)
 return()=>{live=false;document.removeEventListener('visibilitychange',keepScreen);void held?.release()}
 },[watching])
 const usable=track&&track.meters>0?track:undefined
 const control=id&&<div className="gpsBar">
 {notice&&<p role="status">{t(notice)}</p>}
 {track&&<strong>GPS · {lengthLabel(track)}</strong>}
 {consent?<><p>{t('gpsInfo')}</p><button onClick={start}>{t('gpsAllow')}</button><button onClick={()=>ask(false)}>{t('Cancel')}</button></>:
 watching?<button onClick={stop}><Square size={14}/>{t('gpsStop')}</button>:
 <button disabled={(track?.points.length||0)>=3000} onClick={()=>ask(true)}><Navigation size={16}/>{t(track?'gpsResume':'gpsStart')}</button>}
 {track&&!watching&&!consent&&<button onClick={discard}>{t('gpsClear')}</button>}
 {watching&&<small>{t('gpsScreen')}</small>}
 </div>
 return {control,track:usable,stop,discard,watching,started:!!track||watching}
}

export const routeKey=(id:string)=>'walklog-route:'+id
export function readRoute(id:string):Track|undefined{
 try{return JSON.parse(localStorage.getItem(routeKey(id))||'null')||undefined}catch{return undefined}
}
export async function parseGPX(file:File):Promise<Track>{
 if(file.size>6000000)throw Error()
 const xml=await file.text()
 if(/<!DOCTYPE/i.test(xml))throw Error()
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 if(doc.documentElement.localName!=='gpx'||doc.querySelector('parsererror'))throw Error()
 const points:Point[]=[]
 let meters=0,seconds=0,last=0,complete=true
 for(const segment of Array.from(doc.getElementsByTagNameNS('*','trkseg'))){
 let first=true
 for(const node of Array.from(segment.getElementsByTagNameNS('*','trkpt'))){
 const lat=Number(node.getAttribute('lat')??'NaN'),lon=Number(node.getAttribute('lon')??'NaN')
 if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180)||points.length>=30000)throw Error()
 const pos:Point=[+lat.toFixed(5),+lon.toFixed(5),first&&points.length?1:0]
 const time=Date.parse(node.getElementsByTagNameNS('*','time')[0]?.textContent||'')
 if(!first){
 const delta=(time-last)/1000
 if(delta>180)pos[2]=1
 else{
 meters+=distance(points[points.length-1],pos)
 if(delta>0)seconds+=delta;else complete=false
 }
 }
 points.push(pos);first=false;last=time
 }
 }
 if(!meters)throw Error()
 return {points,meters,seconds:complete?seconds:0,gap:points.some(p=>!!p[2])}
}
