import {createContext,useContext} from 'react'
import {Award,ChevronRight,Crown,Heart,Leaf,LockKeyhole,Star} from 'lucide-react'
import {useLocale} from './i18n'
import type {Data} from './main'
import type {PupStyle} from './Pup'

function stamp(ms:number){
 const d=new Date(ms)
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
export function score(walks:Data['walks'],pair:string,now:number,skills:Data["skills"]=[]){
 const days=[...new Set(walks.map(w=>stamp(w.end)))].sort((a,b)=>b-a)
 let streak=0,best=0,run=0
 days.forEach((v,i)=>{
 run=i&&days[i-1]===v+1?run+1:1
 best=Math.max(run,best)
 if(stamp(now)-days[0]<=1&&days[0]-v===i)streak++
 })
 const xp=walks.length*10+20*skills.filter(s=>s.level===2).length
 const items=[
 {hat:4,name:'sunBow',icon:Star,goal:1,value:walks.length,rule:'firstTrip'},
 {hat:5,name:'leafWreath',icon:Leaf,goal:7,value:best,rule:'sevenRow'},
 {hat:6,name:'heartBow',icon:Heart,goal:10,value:walks.filter(w=>w.who===pair).length,rule:'togetherTen'},
 {hat:7,name:'goldCrown',icon:Crown,goal:30,value:walks.length,rule:'thirtyWalks'}]
 return {xp,level:1+Math.floor(xp/100),streak,items}
}
export const Rewards=createContext(score([],'',0))
export function Level({open}:{open?:()=>void}){
 const {t}=useLocale(),{xp,level,items}=useContext(Rewards)
 const body=<><span className="levelIcon"><Award size={26}/></span>
 <span className="levelBody"><span><b>{t('dogLevel')} {level}</b><small>{xp%100} / 100 XP</small></span>
 <span className="xpTrack"><span style={{width:xp%100+'%'}}/></span>
 <small>{xp} XP · {t('earnedItems')} · {items.filter(a=>a.value>=a.goal).length} / {items.length}</small></span></>
 return open?<button className="level" onClick={open}>{body}<ChevronRight size={19}/></button>:<div className="level">{body}</div>
}
export function Collection({look,change}:{look?:PupStyle,change?:(p:PupStyle)=>void}){
 const {t}=useLocale(),{items}=useContext(Rewards)
 return <div className="collection">{items.map(({icon:Icon,hat,goal,value,name,rule})=>{
 const unlocked=value>=goal
 return <button key={name} disabled={!unlocked||!change} aria-pressed={look?.hat===hat} onClick={()=>look&&change?.({...look,hat:look.hat===hat?0:hat})}>
 <Icon size={19}/><span>{t(name)}<small>{t(rule)}</small></span>
 {unlocked?look?.hat===hat?'✓':change?t('wear'):t('earned'):<><LockKeyhole size={13}/>{value}/{goal}</>}
 </button>
 })}</div>
}
