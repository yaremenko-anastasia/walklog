import {useState} from 'react'
import {BookOpen,Plus,Trash2} from 'lucide-react'
import {useLocale} from './i18n'
export type Skill={id:string,label?:string,level:number}
export const suggestions=[
 ['Sit','Сидіти','Ngồi','坐下','おすわり'],
 ['Down','Лежати','Nằm','趴下','ふせ'],
 ['Come','До мене','Lại đây','过来','おいで'],
 ['Stay','Чекати','Đợi','等待','待て'],
 ['Heel','Поруч','Đi bên cạnh','随行','ついて'],
 ['Leave it','Не можна','Không được','别碰','だめ'],
 ['Drop it','Віддай','Nhả ra','松口','離して'],
 ['Paw','Дай лапу','Bắt tay','握手','お手'],
 ['Place','Місце','Về chỗ','回窝','ハウス'],
 ['Fetch','Апорт','Nhặt về','捡回来','持ってきて'],
 ['Spin','Крутись','Xoay vòng','转圈','回って'],
 ['Stand','Стояти','Đứng','站立','立って']]
export function Commands({value=[],save,dog,blocked}:{value?:Skill[],save:(skills:Skill[])=>Promise<void>,dog:string,blocked:boolean}){
 const {i}=useLocale()
 const [text,type]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const levels=[['To learn','Можна вивчити','Có thể học','待学习','これから'],['Learning','Вчимо','Đang học','学习中','練習中'],['Knows','Вже знає','Đã biết','已掌握','習得済み']].map(a=>a[i])
 const all=[...suggestions.map((row,n)=>({id:'s'+n,label:row[i],level:value.find(x=>x.id==='s'+n)?.level??0})),...value.filter(x=>x.label)]
 const done=all.filter(x=>x.level===2).length
 const title=['New command','Нова команда','Lệnh mới','新口令','新しい合図'][i]
 async function update(next:Skill[]){setBusy(true);try{await save(next)}finally{setBusy(false)}}
 return <section className="pane training">
 <div className="trainer"><BookOpen/><strong>{dog} · {levels[2]}</strong><b>{done} / {all.length}</b></div>
 <progress max={all.length} value={done}/>
 <form onSubmit={async e=>{
 e.preventDefault()
 const label=text.trim().replace(/\s+/g,' ')
 if(!label||busy||blocked)return
 const norm=(x:string)=>x.normalize('NFKC').toLowerCase()
 if(all.some(x=>norm(x.label||'')===norm(label))){setError(['Already listed','Така команда вже є','Đã có lệnh này','已有该口令','登録済みです'][i]);return}
 await update([...value,{id:crypto.randomUUID(),label,level:0}])
 type('')
 }}>
 <input required maxLength={48} value={text} onChange={e=>{type(e.target.value);setError('')}} placeholder={title} aria-label={title}/>
 <button disabled={!text.trim()||busy||blocked} aria-label={title}><Plus/></button></form>
 {error&&<p role="alert">{error}</p>}
 {[1,0,2].map(level=><div key={level} className="cmdGroup"><h2>{levels[level]} · {all.filter(x=>x.level===level).length}</h2>
 {all.filter(x=>x.level===level).map(x=><div className="cmdRow" key={x.id}>
 <strong>{x.label}</strong>
 <select aria-label={x.label} value={level} disabled={busy||blocked} onChange={e=>{
 const next=value.filter(v=>v.id!==x.id),n=Number(e.target.value)
 update([...next,x.id.startsWith('s')?{id:x.id,level:n}:{...x,level:n}])
 }}>{levels.map((l,n)=><option key={n} value={n}>{l}</option>)}</select>
 {value.some(v=>v.id===x.id&&v.label)&&<button disabled={busy||blocked} aria-label={['Remove','Видалити','Xóa','删除','削除'][i]+' '+x.label} onClick={()=>{if(confirm(['Remove','Видалити','Xóa','删除','削除'][i]+' «'+x.label+'»?'))update(value.filter(v=>v.id!==x.id))}}><Trash2 size={16}/></button>}
 </div>)}</div>)}
 </section>
}

export const thresholds=[1,3,5,10,15,20]
export function TrainingAwards({skills=[]}:{skills?:Skill[]}){
 const {i}=useLocale()
 const known=skills.filter(s=>s.level===2)
 const names=['🌱','🥉','🥈','🥇','🏆','👑']
 return <section className="skillAwards">
 <h3>{['Training awards','Нагороди за команди','Huy hiệu huấn luyện','训练勋章','トレーニングのごほうび'][i]}</h3>
 <p>{['Each mastered command','За кожну вивчену команду','Mỗi lệnh đã học','每掌握一个口令','合図を覚えるごとに'][i]} · +20 XP</p>
 <div>{thresholds.map((n,j)=><span key={n} className={known.length>=n?'won':''}><b>{known.length>=n?names[j]:'🔒'}</b>{Math.min(known.length,n)} / {n}</span>)}</div>
 <ul>{[...suggestions.map((a,j)=>({id:'s'+j,label:a[i]})),...skills.filter(s=>s.label)].map((s,j)=>{
 const won=known.some(x=>x.id===s.id)
 return <li key={s.id} className={won?'won':''}>{won?['🪑','🛏️','🧲','⏳','👣','🛑','🎁','🐾','🏠','🎾','🌀','🗽'][j]||'⭐':'○'} {s.label}{won?' ✓':''}</li>
 })}</ul></section>
}
