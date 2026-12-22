import {useEffect,useRef,useState,type ReactNode} from 'react'
import {ChevronLeft,Check,PawPrint,Smile,Palette,Shirt,Glasses,Dog} from 'lucide-react'
import {useLocale} from './i18n'
import {Park} from './Park'
import {Pup,type PupStyle} from './Pup'

export function Studio({error,look,change,back,save,busy,children}:{error:string,look:PupStyle,change:(v:PupStyle)=>void,back:()=>void,save:()=>void,busy:boolean,children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 const {t}=useLocale()
 const [tab,set]=useState(0)
 useEffect(()=>{const d=ref.current!;d.showModal();return()=>d.close()},[])
 function choices(key:'eyes'|'muzzle'|'outfit'|'glasses'|'hat',items:string[]){
 return <div className="picks"><strong>{t(key)}</strong>{items.map((item,j)=><button key={item} aria-pressed={(look[key]||0)===j} onClick={()=>change({...look,[key]:j})}>{t(item)}</button>)}</div>
 }
 return <dialog className="studio" ref={ref} aria-labelledby="studioTitle" onCancel={e=>{e.preventDefault();e.stopPropagation();if(!busy)back()}}>
 <div className="row"><button disabled={busy} aria-label={t('goBack')} onClick={back}><ChevronLeft/></button><h2 id="studioTitle">{t('studio')}</h2></div>
 <div className="scene"><Park pup={look}/></div>
 <div className="studioTabs">{[PawPrint,Smile,Palette,Shirt,Glasses,Dog].map((Icon,j)=><button key={j} aria-pressed={tab===j} onClick={()=>set(j)}><Icon size={20}/>{t(['dogType','faceTab','coat','outfit','extrasTab','poseTab'][j])}</button>)}</div>
 <fieldset className="parts" disabled={busy}>
 {tab===0&&children}
 {tab===1&&<>{choices('eyes',['brownEye','blueEye','bigEye','happyEye'])}{choices('muzzle',['autoBreed','regular','shortFace','longFace'])}</>}
 {tab===2&&<>
 <div className="furColors">{(['coat','ears','bib'] as const).map(k=><label key={k}>{t(k)}<input type="color" value={look[k]} onChange={e=>change({...look,[k]:e.target.value})}/></label>)}</div>
 <div className="furOptions">{(['fluffy','drop','blaze'] as const).map(k=><button key={k} aria-pressed={look[k]} onClick={()=>change({...look,[k]:!look[k]})}>{t(k)}</button>)}</div></>}
 {tab===3&&choices('outfit',['noItem','bandana','jumper','bowTie'])}
 {tab===4&&<>{choices('glasses',['noItem','roundLens','sunLens'])}{choices('hat',['noItem','capDog','beanie','flowerDog'])}</>}
 {tab===5&&<div className="poseGrid">{['poseSit','poseStand','poseDown','poseRun'].map((key,pose)=><button key={key} aria-pressed={(look.pose??0)===pose} onClick={()=>change({...look,pose})}>
 <svg viewBox="124 0 372 310" aria-hidden="true"><Pup style={{...look,pose}}/></svg>{t(key)}</button>)}</div>}
 {tab>=3&&tab<=4&&<label>{t('accentColor')}<input type="color" value={look.accent||'#e65b45'} onChange={e=>change({...look,accent:e.target.value})}/></label>}
 </fieldset>
 {error&&<p role="alert">{t(error)}</p>}
 <button className="primary" disabled={busy} onClick={save}><Check size={19}/>{t('saveArt')}</button>
 </dialog>
}
