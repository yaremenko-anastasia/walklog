import {spitz,sampleDog,type PupStyle} from './Pup'
import {cutout} from './cutout'
import {Park} from './Park'
import {useEffect,useRef,useState} from 'react'
import {Camera,Check,Trash2,ImagePlus} from 'lucide-react'
import {useLocale} from './i18n'

const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const limit=100000
export function validPhoto(v?:string){
 return typeof v==='string' && v.length<=limit && (/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(v)||/^data:image\/png;base64,iVBORw0KGgo[a-zA-Z0-9+/]+=*$/.test(v))?v:undefined
}
export function Photo({current,save,shared,busy,pup,daisy}:{pup?:PupStyle,daisy:boolean,current?:string,save:(photo?:string,style?:PupStyle)=>Promise<void>,shared:boolean,busy:boolean}){
 const {t}=useLocale()
 const [look,change]=useState<PupStyle|undefined>(pup)
 async function draw(src:string){
 load(true);warn('')
 try{const picked=await sampleDog(src);change(daisy&&picked.coat===spitz.coat?spitz:picked);preview(src)}
 catch{warn('format')}finally{load(false)}
 }
 const [park,mode]=useState(false),[result,preview]=useState('')
 async function selectDog(x:number,y:number){
 if(!source||loading)return
 load(true);warn('');preview('')
 try{await draw(await cutout(source,x,y))}catch{warn('maskError')}finally{load(false)}
 }
 const input=useRef<HTMLInputElement>(null),canvas=useRef<HTMLCanvasElement>(null)
 const [source,set]=useState<HTMLImageElement>(),[loading,load]=useState(false),[error,warn]=useState(''),[remove,ask]=useState(false)
 const [zoom,scale]=useState(1),[x,left]=useState(.5),[y,top]=useState(.5)
 const objectUrl=useRef('')
 useEffect(()=>()=>URL.revokeObjectURL(objectUrl.current),[])
 const drag=useRef<{x:number,y:number,l:number,t:number}|undefined>(undefined)
 const w=source?.naturalWidth||1,h=source?.naturalHeight||1,side=Math.min(w,h)/zoom
 useEffect(()=>{
 const c=canvas.current,ctx=c?.getContext('2d')
 if(!c||!ctx||!source)return
 ctx.fillStyle='#e0eee5';ctx.fillRect(0,0,c.width,c.height)
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(source,x*(w-side),y*(h-side),side,side,0,0,c.width,c.height)
 },[source,x,y,zoom,park])
 async function pick(file?:File){
 if(!file)return
 warn('')
 if(file.size>20*1024*1024||!/^image\/(jpeg|png|webp|avif|heic|heif)$/i.test(file.type)){warn('format');return}
 const url=URL.createObjectURL(file)
 load(true)
 try{
 const img=new Image();img.src=url;await img.decode()
 if(!img.naturalWidth||!img.naturalHeight)throw Error()
 preview('');change(undefined);scale(1);left(.5);top(.5);URL.revokeObjectURL(objectUrl.current);objectUrl.current=url;set(img)
 }catch{URL.revokeObjectURL(url);warn('format')}finally{load(false)}
 }
 async function commit(){
 const c=canvas.current
 if(!c)return
 for(const quality of [.88,.76,.61,.48,.32,.2]){
 const jpeg=c.toDataURL('image/jpeg',quality)
 if(validPhoto(jpeg)){await save(jpeg);return}
 }
 warn('format')
 }
 if(remove)return <div className="photoEdit"><p>{t('removePrompt')}</p><button className="danger" disabled={busy} onClick={()=>save()}>{t('removePhoto')}</button><button onClick={()=>ask(false)}>{t('Cancel')}</button></div>
 return <div className="photoEdit">
 <p>{t(shared?'photoShared':'photoLocal')}</p>
 {!source&&!look&&current?.startsWith('data:image/png')&&<button disabled={loading} onClick={()=>draw(current)}>{t('drawDog')}</button>}
 {!source&&!look&&daisy&&<button onClick={()=>change(spitz)}>{t('spitz')}</button>}
 {current&&!source&&!look&&current.startsWith('data:image/jpeg')&&<button onClick={async()=>{const img=new Image();img.src=current;await img.decode();set(img);mode(true)}}>{t('inPark')}</button>}
 <input hidden ref={input} type="file" accept="image/*" onChange={e=>{void pick(e.target.files?.[0]);e.target.value=''}}/>
 {look?<><div className="scene"><Park pup={look}/></div>
 <div className="furColors">{(['coat','ears','bib'] as const).map(k=><label key={k}>{t(k)}<input type="color" value={look[k]} onChange={e=>change({...look,[k]:e.target.value})}/></label>)}</div>
 <div className="furOptions">{(['fluffy','drop','blaze'] as const).map(k=><button key={k} aria-pressed={look[k]} onClick={()=>change({...look,[k]:!look[k]})}>{t(k)}</button>)}</div>
 <button className="primary" disabled={busy||loading} onClick={()=>save(result||current,look)}>{t('saveArt')}</button>
 {source?<button onClick={()=>{change(undefined);preview('')}}>{t('again')}</button>:current&&<button disabled={busy} onClick={()=>change(undefined)}>{t('showOriginal')}</button>}
 </>:source?<><div className="choices">{[false,true].map(v=><button key={String(v)} disabled={loading} aria-pressed={park===v} onClick={()=>{mode(v);warn('')}}>{t(v?'inPark':'portrait')}</button>)}</div>
 {park?<>{result?<div className="scene"><Park photo={result}/></div>:<>
 <p>{t(loading?'processing':'tapDog')}</p>
 <button className="pickDog" disabled={loading} aria-label={t('tapDog')} onClick={e=>{
 const box=e.currentTarget.getBoundingClientRect()
 void selectDog(e.detail?clamp((e.clientX-box.left)/box.width):.5,e.detail?clamp((e.clientY-box.top)/box.height):.5)
 }}><img src={source.src} alt={t('photo')}/></button></>}
 {result&&<button onClick={()=>preview('')}>{t('again')}</button>}
 <button className="primary" disabled={!result||busy||loading} onClick={()=>save(result)}>{t('savePhoto')}</button></>:<><canvas width="480" height="480" ref={canvas} aria-label={t('photo')}
 onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,l:x,t:y}}}
 onLostPointerCapture={()=>drag.current=undefined}
 onPointerMove={e=>{const d=drag.current;if(!d)return
 const ratio=side/e.currentTarget.clientWidth
 if(w>side)left(clamp(d.l-(e.clientX-d.x)*ratio/(w-side)))
 if(h>side)top(clamp(d.t-(e.clientY-d.y)*ratio/(h-side)))}}/>
 <label>{t('zoom')}<input type="range" min="1" max="3" step=".01" value={zoom} onChange={e=>scale(+e.target.value)}/></label>
 {([[w,x,left,'horizontal'],[h,y,top,'vertical']] as const).map(([size,v,fn,key])=>size>side+.01&&<label key={key}>{t(key)}<input type="range" min="0" max="1" step=".01" value={v} onChange={e=>fn(+e.target.value)}/></label>)}
 <button className="primary" disabled={busy||loading} onClick={commit}><Check size={18}/>{t('savePhoto')}</button></>}</>:current?.startsWith('data:image/png')?<div className="scene"><Park photo={current}/></div>:current?<img src={current} alt={t('photo')}/>:<Camera size={50}/>}
 {error&&<p role="alert">{t(error)}</p>}
 <button className={source||current?'':'primary'} disabled={busy||loading} onClick={()=>input.current?.click()}><ImagePlus size={19}/>{t(loading?'loadingPhoto':source||current?'replacePhoto':'pickPhoto')}</button>
 {!source&&!look&&current&&pup&&<button className="primary" disabled={busy} onClick={()=>save(current)}>{t('savePhoto')}</button>}
 {!source&&current&&<button className="danger" disabled={busy} onClick={()=>ask(true)}><Trash2 size={16}/>{t('removePhoto')}</button>}
 </div>
}
