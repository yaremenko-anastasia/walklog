import {useEffect,useState} from 'react'
import {useLocale} from './i18n'
import {CloudSun} from 'lucide-react'

type City={name:string,latitude:number,longitude:number,country:string,admin1?:string}
type Forecast={offset:number,temp:number,code:number,sunrise:string,sunset:string,time:number,place:string}
const key='walklog-city'
function stored<T>(key:string):T|undefined{try{return JSON.parse(localStorage.getItem(key)||'null')??undefined}catch{return undefined}}
export function usePark(now:number){
 const [city,pick]=useState(()=>stored<City>(key))
 const [data,set]=useState(()=>stored<Forecast>(key+'-sky'))
 const [failed,fail]=useState(false)
 const place=city?city.latitude+','+city.longitude:''
 const {t,lang}=useLocale()
 const slot=Math.floor(now/1800000)
 useEffect(()=>{
 fail(false)
 if(!city||data?.place===place&&Math.floor(data.time/1800000)===slot)return
 const ctrl=new AbortController()
 const url='https://api.open-meteo.com/v1/forecast?latitude='+city.latitude+'&longitude='+city.longitude+'&current=temperature_2m,weather_code&daily=sunrise,sunset&timezone=auto&forecast_days=1'
 fetch(url,{signal:ctrl.signal,referrerPolicy:'no-referrer'}).then(r=>r.json()).then(d=>{
 if(ctrl.signal.aborted)return
 const f={place,offset:d.utc_offset_seconds,time:Date.now(),temp:Math.round(d.current.temperature_2m),code:d.current.weather_code,sunrise:d.daily.sunrise[0],sunset:d.daily.sunset[0]}
 set(f);localStorage.setItem(key+'-sky',JSON.stringify(f))
 }).catch(()=>{if(!ctrl.signal.aborted)fail(true)})
 return()=>ctrl.abort()
 },[city,slot])
 const f=!failed&&data?.place===place&&now-data.time<3600000?data:undefined
 const code=f?.code??0
 const date=new Date(now)
 const minute=f&&Number.isFinite(f.offset)?Math.floor((now/1000+f.offset)/60)%1440:date.getHours()*60+date.getMinutes()
 function at(s:string|undefined,fallback:number){return s?Number(s.slice(11,13))*60+Number(s.slice(14,16)):fallback}
 const rise=at(f?.sunrise,360),sunset=at(f?.sunset,1080)
 const phase=minute<rise-35||minute>=sunset+45?'night':minute<rise+75?'dawn':minute>=sunset-65?'dusk':'day'
 const rain=code>=51&&code<70||code>=80&&code<=82||code>=95
 const snow=code>=71&&code<=77||code===85||code===86
 const [results,list]=useState<City[]>([]),[msg,say]=useState('')
 function choose(c?:City){
 if(c)localStorage.setItem(key,JSON.stringify(c));else{localStorage.removeItem(key);localStorage.removeItem(key+'-sky');set(undefined)}
 pick(c);list([]);say('')
 }
 const credit=<a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
 function settings(close:()=>void){return <div className="city">
 <p>{t('cityTip')} {credit}</p>
 <form onSubmit={async e=>{
 e.preventDefault()
 const name=String(new FormData(e.currentTarget).get('city')).trim()
 if(name.length<2)return
 say('…');list([])
 try{
 const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=5&language='+lang.slice(0,2)+'&name='+encodeURIComponent(name),{referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error()
 const d=await r.json()
 list(d.results||[]);say(d.results?.length?'':'noCity')
 }catch{say('noSky')}
 }}>
 <input name="city" required minLength={2} aria-label={t('cityName')} placeholder="Da Nang" defaultValue={city?.name}/>
 <button className="primary" disabled={msg==='…'}>{t('findCity')}</button></form>
 {msg&&<p role="status">{t(msg)}</p>}
 {results.map(c=><button key={c.latitude+','+c.longitude} onClick={()=>{choose(c);close()}}>{[c.name,c.admin1,c.country].filter(Boolean).join(', ')}</button>)}
 {city&&<button onClick={()=>{choose();close()}}>{t('skyOff')}</button>}
 </div>}
 const control=(open:()=>void)=><div className="weather"><button onClick={open}><CloudSun size={17}/>{city?city.name+' · '+(f?f.temp+' °C':failed?t('noSky'):'…'):t('parkSky')}</button>{city&&credit}</div>
 return {phase,rain,snow,cloudy:code>=3,settings,control}
}
