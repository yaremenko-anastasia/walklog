import {TrainingAwards} from './Commands'
import {Level,Rewards,Collection} from './Rewards'
import {useState,useContext} from 'react'
import {ChevronLeft,ChevronRight,Trophy,Flame,Footprints,Heart} from 'lucide-react'
import {useLocale} from './i18n'
import type {Data} from './main'
export function Progress({prizes,studio,data,now,display}:{prizes:boolean,studio:()=>void,data:Data,now:number,display:(name:string)=>string}){
 const [offset,set]=useState(0),{t,lang}=useLocale()
 const d=new Date(now),year=d.getFullYear(),month=d.getMonth()+offset
 const start=new Date(year,month,1),end=new Date(year,month+1,1)
 const walks=data.walks.filter(w=>w.end>=+start&&w.end<+end)
 const {streak,items}=useContext(Rewards)
 if(prizes)return <div className="prizes"><Level/><p>{t('xpRule')}</p><Collection/><button className="primary" onClick={studio}>{t('openWardrobe')}</button><TrainingAwards skills={data.skills}/></div>
 const minutes=walks.map(w=>Math.floor((w.end-w.start)/60000))
 const total=Math.floor(walks.reduce((n,w)=>n+w.end-w.start,0)/60000)
 const pair=data.people.join(' & ')
 const badges=[
 {icon:Footprints,key:'firstTrip',value:data.walks.length,goal:1},
 {icon:Flame,key:'sevenRow',value:items[1].value,goal:7},
 {icon:Heart,key:'togetherTen',value:data.walks.filter(w=>w.who===pair).length,goal:10},
 {icon:Trophy,key:'hundredTrip',value:data.walks.length,goal:100}]
 return <div className="progress">
 <div className="row"><button aria-label={t('prevMonth')} onClick={()=>set(offset-1)}><ChevronLeft/></button>
 <strong>{start.toLocaleDateString(lang,{month:'long',year:'numeric'})}</strong>
 <button aria-label={t('nextMonth')} disabled={!offset} onClick={()=>set(offset+1)}><ChevronRight/></button></div>
 <div className="monthStats">{[[walks.length,'Walks'],[total,'Time outside'],[walks.length?Math.round(total/walks.length):0,'averageTrip'],[Math.max(0,...minutes),'longestTrip']].map(([v,k])=><div key={k}><b>{v} {k!=='Walks'&&t('min')}</b>{t(String(k))}</div>)}</div>
 {[...data.people,pair].map(n=><div className="splitWalk" key={n}>{display(n)}<b>{walks.filter(w=>w.who===n).length}</b></div>)}
 <h3>{t('allAwards')}</h3>
 <p>{t('dailyChain')} · {streak}</p>
 {badges.map(({icon:Icon,key,value,goal})=><div className="award" key={key} data-done={value>=goal}>
 <Icon size={21}/><span>{t(key)}</span><b>{value>=goal?'✓':value+' / '+goal}</b></div>)}
 </div>
}
