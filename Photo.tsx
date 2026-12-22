import {Studio} from './Studio'
import {breeds,identify,traits} from './breed'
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
export function Photo({wardrobe,livePose,saveError,current,save,shared,busy,pup,daisy}:{wardrobe:boolean,livePose:number,saveError:string,pup?:PupStyle,daisy:boolean,current?:string,save:(photo?:string,style?:PupStyle)=>Promise<void>,shared:boolean,busy:boolean}){
 const {t,i}=useLocale()
 function named(b:string){return i===1?ukBreeds[breeds.indexOf(b)]||b:b}
 function applyBreed(base:PupStyle,breed:string){
 if(!breed)return {...base,breed:''}
 const {fluffy,drop}=traits(breed)
 return {...base,breed,fluffy,drop}
 }
 const [look,change]=useState<PupStyle|undefined>(wardrobe?pup??(daisy?spitz:{...spitz,coat:'#c97d42',ears:'#77452f',drop:true,fluffy:false}):undefined)
 const [draft,keep]=useState<PupStyle|undefined>(pup)
 async function draw(src:string){
 load(true);warn('')
 try{const picked=await sampleDog(src)
 const breed=await identify(src,source).catch(()=>'')
 const base=daisy&&picked.coat===spitz.coat&&!breed?spitz:picked
 change({...applyBreed(base,breed),autoPose:draft?.autoPose,pose:draft?.pose,hat:draft?.hat,outfit:draft?.outfit,glasses:draft?.glasses,accent:draft?.accent});preview(src)}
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
 preview('');change(undefined);keep(undefined);scale(1);left(.5);top(.5);URL.revokeObjectURL(objectUrl.current);objectUrl.current=url;set(img)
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
 {!source&&pup&&<div className="scene"><Park livePose={livePose} pup={pup}/></div>}
 {!source&&<button className="primary" disabled={loading||busy} onClick={()=>{
 if(!draft&&current?.startsWith('data:image/png'))void draw(current)
 else change(draft??(daisy?spitz:{...spitz,coat:'#c97d42',ears:'#77452f',drop:true,fluffy:false}))
 }}>{t(loading?'processing':pup?'studio':'makeAvatar')}</button>}
 {current&&!source&&current.startsWith('data:image/jpeg')&&<button onClick={async()=>{const img=new Image();img.src=current;await img.decode();set(img);mode(true)}}>{t('detectDog')}</button>}
 <input hidden ref={input} type="file" accept="image/*" onChange={e=>{void pick(e.target.files?.[0]);e.target.value=''}}/>
  {look&&<Studio wardrobe={wardrobe} livePose={livePose} error={saveError||error} look={look} change={change} back={()=>{keep(look);change(undefined)}} save={()=>save(result||current,look)} busy={busy||loading}>
 <label className="breed">{t('breedGuess')}<select value={look.breed||''} disabled={loading} onChange={e=>change(applyBreed(look,e.target.value))}>
 <option value="">{t('mixedDog')}</option>
 {[...breeds].sort((a,b)=>named(a).localeCompare(named(b))).map(b=><option key={b} value={b}>{named(b)}</option>)}</select></label>
 {!source&&current?.startsWith('data:image/png')&&<button disabled={loading} onClick={()=>draw(current)}>{t(loading?'processing':'detectDog')}</button>}
 </Studio>}
 {source?<><div className="choices">{[false,true].map(v=><button key={String(v)} disabled={loading} aria-pressed={park===v} onClick={()=>{mode(v);warn('')}}>{t(v?'makeAvatar':'portrait')}</button>)}</div>
 {park?<>{result?<><div className="scene"><Park livePose={livePose} photo={result} pup={draft}/></div><button className="primary" onClick={()=>draft?change(draft):draw(result)}>{t('studio')}</button></>:<>
 <p>{t(loading?'processing':'tapDog')}</p>
 <button className="pickDog" disabled={loading} aria-label={t('tapDog')} onClick={e=>{
 const box=e.currentTarget.getBoundingClientRect()
 void selectDog(e.detail?clamp((e.clientX-box.left)/box.width):.5,e.detail?clamp((e.clientY-box.top)/box.height):.5)
 }}><img src={source.src} alt={t('photo')}/></button></>}
 {result&&<button onClick={()=>{keep(undefined);preview('')}}>{t('again')}</button>}
 </>:<><canvas width="480" height="480" ref={canvas} aria-label={t('photo')}
 onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,l:x,t:y}}}
 onLostPointerCapture={()=>drag.current=undefined}
 onPointerMove={e=>{const d=drag.current;if(!d)return
 const ratio=side/e.currentTarget.clientWidth
 if(w>side)left(clamp(d.l-(e.clientX-d.x)*ratio/(w-side)))
 if(h>side)top(clamp(d.t-(e.clientY-d.y)*ratio/(h-side)))}}/>
 <label>{t('zoom')}<input type="range" min="1" max="3" step=".01" value={zoom} onChange={e=>scale(+e.target.value)}/></label>
 {([[w,x,left,'horizontal'],[h,y,top,'vertical']] as const).map(([size,v,fn,key])=>size>side+.01&&<label key={key}>{t(key)}<input type="range" min="0" max="1" step=".01" value={v} onChange={e=>fn(+e.target.value)}/></label>)}
 <button className="primary" disabled={busy||loading} onClick={commit}><Check size={18}/>{t('savePhoto')}</button></>}</>:pup?null:current?.startsWith('data:image/png')?<div className="scene"><Park livePose={livePose} photo={current}/></div>:current?<img src={current} alt={t('photo')}/>:<Camera size={50}/>}
 {error&&<p role="alert">{t(error)}</p>}
 <button className="pickSource" disabled={busy||loading} onClick={()=>input.current?.click()}><ImagePlus size={19}/>{t(loading?'loadingPhoto':source||current?'replacePhoto':'pickPhoto')}</button>
 {!source&&!look&&current&&pup&&<button disabled={busy} onClick={()=>save(current)}>{t('showOriginal')}</button>}
 {!source&&(current||pup)&&<button className="danger" disabled={busy} onClick={()=>ask(true)}><Trash2 size={16}/>{t('removePhoto')}</button>}
 </div>
}
const ukBreeds='Чихуахуа|Японський хін|Мальтійська болонка|Пекінес|Ши-тцу|Бленгейм-спанієль|Папільйон|Той-тер’єр|Родезійський риджбек|Афганський хорт|Басет-гаунд|Бігль|Бладгаунд|Блакитний кунгаунд|Чорно-підпалий кунгаунд|Кунгаунд Вокера|Англійський фоксгаунд|Червоний кунгаунд|Російський хорт|Ірландський вовкодав|Левретка|Віпет|Івісський хорт|Норвезький елкгаунд|Отергаунд|Салюкі|Діргаунд|Веймаранер|Стаффордширський бультер’єр|Американський стаффордширський тер’єр|Бедлінгтон-тер’єр|Бордер-тер’єр|Керрі-блю-тер’єр|Ірландський тер’єр|Норфолк-тер’єр|Норвіч-тер’єр|Йоркширський тер’єр|Жорсткошерстий фокстер’єр|Лейкленд-тер’єр|Сілігем-тер’єр|Ердельтер’єр|Керн-тер’єр|Австралійський тер’єр|Денді-динмонт-тер’єр|Бостон-тер’єр|Цвергшнауцер|Ризеншнауцер|Мітельшнауцер|Скотч-тер’єр|Тибетський тер’єр|Шовковистий тер’єр|Пшеничний тер’єр|Вест-хайленд-вайт-тер’єр|Лхаса апсо|Прямошерстий ретривер|Кучерявошерстий ретривер|Золотистий ретривер|Лабрадор-ретривер|Чесапік-бей-ретривер|Курцхаар|Угорська вижла|Англійський сетер|Ірландський сетер|Шотландський сетер|Бретонський спанієль|Кламбер-спанієль|Англійський спрингер-спанієль|Вельш-спрингер-спанієль|Кокер-спанієль|Сусекс-спанієль|Ірландський водяний спанієль|Кувас|Шиперке|Грюнендаль|Малінуа|Бріар|Келпі|Комондор|Бобтейл|Шелті|Колі|Бордер-колі|Фландрський був’є|Ротвейлер|Німецька вівчарка|Доберман|Цвергпінчер|Великий швейцарський зенненхунд|Бернський зенненхунд|Аппенцеллер|Ентлебухер|Боксер|Бульмастиф|Тибетський мастиф|Французький бульдог|Німецький дог|Сенбернар|Ескімоський собака|Маламут|Сибірський хаскі|Далматин|Аффенпінчер|Басенджі|Мопс|Леонбергер|Ньюфаундленд|Піренейський гірський собака|Самоїд|Померанський шпіц|Чау-чау|Кеесхонд|Брабантський грифон|Коргі пемброк|Коргі кардиган|Той-пудель|Мініатюрний пудель|Стандартний пудель|Мексиканський голий собака'.split('|')
