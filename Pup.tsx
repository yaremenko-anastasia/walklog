import {traits} from './breed'
export type PupStyle={autoPose?:boolean,pose?:number,breed?:string,eyes?:number,muzzle?:number,outfit?:number,hat?:number,glasses?:number,accent?:string,coat:string,ears:string,bib:string,fluffy:boolean,drop:boolean,blaze:boolean}
export const spitz:PupStyle={coat:'#302e38',ears:'#25242e',bib:'#eeddd0',fluffy:true,drop:false,blaze:false}
const hex=(n:number)=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0')
function tint(c:string,n:number){
 const rgb=/^#[0-9a-f]{6}$/i.test(c)?c:spitz.coat
 return '#'+[1,3,5].map(i=>hex(parseInt(rgb.slice(i,i+2),16)*(n<0?1+n:1-n)+255*Math.max(n,0))).join('')
}
export async function sampleDog(src:string):Promise<PupStyle>{
 const im=new Image();im.src=src;await im.decode()
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d')!;ctx.drawImage(im,0,0,96,96)
 const p=ctx.getImageData(0,0,96,96).data
 function tone(region:(x:number,y:number)=>boolean,q=.5){
 const colors:number[][]=[]
 for(let i=0;i<p.length;i+=4)if(p[i+3]>210&&region(i/4%96,Math.floor(i/384)))colors.push([p[i],p[i+1],p[i+2]])
 const sum=(a:number[])=>a[0]+a[1]+a[2]
 colors.sort((a,b)=>sum(a)-sum(b))
 const v=colors[Math.floor(colors.length*q)]
 if(!v)return ''
 if(sum(v)<115)return spitz.coat
 return '#'+v.map(x=>hex(x*.94+8)).join('')
 }
 const coat=tone(()=>true)||spitz.coat
 const ears=tone((x,y)=>y<30&&(x<34||x>62),.35)||coat
 const chest=tone((x,y)=>y>47&&y<79&&x>33&&x<63,.9)
 const brightness=(v:string)=>[1,3,5].reduce((a,i)=>a+parseInt(v.slice(i,i+2),16),0)
 const stripe=tone((x,y)=>y>14&&y<36&&x>43&&x<53)
 const blaze=brightness(stripe)>brightness(coat)+170
 return {coat,ears,bib:blaze?stripe:brightness(chest)>brightness(coat)+125?chest:coat,drop:im.width>im.height,fluffy:im.width<=im.height,blaze}
}
export function Pup({style:s}:{style:PupStyle}){
 const {big,flat:short,long:narrow,curly}=traits(typeof s.breed==='string'?s.breed:'')
 const flat=s.muzzle?s.muzzle===2:short,long=s.muzzle?s.muzzle===3:narrow
 const accent=tint(s.accent||'#e65b45',0),trim=tint(accent,-.23)
 const c=tint(s.coat,0),ear=tint(s.ears,0),bib=tint(s.bib,0),dark=tint(c,-.32),light=tint(c,.105)
 const down=s.pose===2,run=s.pose===3,side=s.pose===1||down||run
 return <g data-pup="" transform="translate(310 282)">
 <ellipse rx={side?136:102} ry={run?7:10} fill="#a96233" opacity={run?.15:.23}/>
 {side?<g><g className="wag">
 <path d={down?'M-79-26Q-142-7-162-48Q-162-21-134-13Q-110-3-70-11Z':run?'M-73-103Q-123-91-179-128Q-161-99-138-94L-148-94Q-119-74-75-76Z':'M-81-89Q-153-98-147-151Q-165-114-137-89L-148-95Q-128-65-80-65Z'} fill={dark}/>
 {s.fluffy&&<path fill={c} d={down?'M-84-39Q-137-18-163-52Q-170-18-105-16Z':run?'M-71-114Q-123-99-179-130Q-168-108-140-103L-153-102Q-124-85-89-91Z':'M-80-98Q-139-110-114-137Q-111-144-99-140Q-126-174-149-143Q-166-101-104-80Z'}/>}
 </g><g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="24" stroke={dark}>
 <path d={down?'M56-34L94-13H145':run?'M46-93L66-46L104-64':'M52-80L75-13H85'}/>
 <path d={down?'M-84-31L-52-14H-21':run?'M-62-91L-77-47L-111-42':'M-64-70L-46-44L-55-13H-42'}/>
 </g>
 <path fill={c} d={down?'M-108-12C-144-55-85-80-32-74Q20-72 45-105L91-62Q106-8 48-6L-91-5Z':'M-104-64Q-129-115-71-119Q16-112 44-149L88-95Q85-42 18-52Q-54-76-91-49Z'}/>
 <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round" strokeWidth="29">
 <path d={down?'M-89-39Q-95-16-64-15H-43':run?'M-79-86L-103-55L-157-30':'M-85-82L-75-55L-98-16'}/>
 <path d={down?'M23-42L40-16H105':run?'M27-87L85-56L150-31':'M28-81L24-16'}/>
 </g>
 <g fill={light}>
 <ellipse cx={down?-38:run?-154:-91} cy={run?-29:-11} rx="18" ry="12"/>
 <ellipse cx={down?109:run?155:30} cy={run?-29:-11} rx="18" ry="12"/>
 </g>
 {s.fluffy&&<path fill={c} d={down?'M12-63L60-17L71-22L76-14L95-52L100-47L94-79Z':'M0-110L38-46L42-54L65-40L78-64L83-56L91-91Z'}/>}
 <path fill={bib} d={down?'M44-62Q72-58 85-63L64-26Z':'M44-104L86-99L64-53Z'}/>
 {(s.outfit===2||s.outfit===4)&&<g transform={down?'translate(0 42) scale(1 .94)':undefined}>
 <path fill={accent} d="M-72-121Q17-112 45-143L89-91Q79-44 31-46L8-48Q-36-67-67-57Z"/>
 {s.outfit===4?<path d="M-50-90L20-78" stroke="#fff3cb" strokeWidth="9"/>:<path d="M-41-119L-44-58M-15-120L-18-55M12-127L10-49" stroke="#ffefd0" strokeWidth="10"/>}
 </g>}
 </g>:<>
 <ellipse rx="102" ry="10" fill="#a96233" opacity=".23"/>
 <g className="wag">{s.fluffy?<><path fill={dark} d="M-44-9Q-112-1-118-51L-110-47Q-124-85-91-100Q-64-112-57-88Q-81-91-77-67L-71-75Q-73-52-42-58Z"/>
 <path fill={c} d="M-112-56Q-118-96-78-96Q-104-86-97-66L-91-72Q-86-42-52-36L-57-20Q-97-20-112-56"/>
 </>:<path stroke={dark} strokeWidth="16" strokeLinecap="round" fill="none" d="M-39-12Q-102-2-108-58"/>}
 </g><path fill={dark} d="M-53-83Q-92-36-61-8Q-80 2-45 1H47Q78 2 63-10Q88-42 53-83Z"/>
 <path fill={c} d={s.fluffy?'M-49-132Q-89-106-78-73L-72-81Q-75-51-43-30L-45-40Q0-9 43-37L40-28Q75-48 72-79L78-70Q89-112 45-136Z':'M-43-133Q-78-29 0-26Q78-29 43-133Z'}/>
 {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
 <path fill={c} d="M12-53L14-7Q6 4 38 1Q47-2 38-12L42-54Z"/>
 <path fill={light} d="M14-7Q25-17 38-10Q48 3 32 1H18Q9 0 14-7"/>
 </g>)}
 <path fill={bib} d={s.fluffy?'M-11-103Q-6-87-19-66L-11-70L-12-52L-5-58L1-41L8-60L14-53L12-71L19-67Q10-81 12-103Z':'M-19-104Q-18-64 0-50Q20-68 19-104Z'}/>
 </>}
 <g transform={down?'translate(48 39) scale(.85 .82)':run?'translate(70 5) rotate(9 0 -100) scale(.9 .96)':side?'translate(56 0) scale(.9 1)':undefined}>
 {s.outfit===1&&<g><path fill={trim} d="M40-99L88-109L75-93L88-81L47-84Z"/><path fill={accent} d="M-57-105Q0-77 57-105Q44-75 4-48Q-36-65-57-105"/><path d="M-24-76L3-59L28-78" stroke="#fff4dd" strokeWidth="4" fill="none"/></g>}
 {!side&&(s.outfit===2||s.outfit===4)&&<g><path fill={accent} d="M-49-111Q-82-96-70-42L-44-46L-42-26Q0-17 42-26L44-46L70-42Q82-96 49-111Z"/>{s.outfit===4?<path stroke="#fff3cb" strokeWidth="9" d="M-62-68Q0-47 62-68"/>:<path d="M-66-61Q0-45 66-61M-45-40Q0-31 45-40" fill="none" stroke="#ffefd0" strokeWidth="7"/>}</g>}
 {s.outfit===3&&<g transform="translate(0 -82)"><path fill={accent} d="M0 0Q-42-33-37 0Q-42 33 0 0Q42 33 37 0Q42-33 0 0"/><circle r="10" fill={trim}/></g>}
 <g transform={`translate(0 -157) rotate(${run?-12:down?6:-6}) scale(${flat?1.12:long?.88:1} ${long?1.07:1})`}>
 {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
 <g transform={big?"translate(-5 6) scale(1.18 1.15)":undefined}><path fill={ear} d={s.drop?'M31-49Q92-52 90 23Q85 56 56 41L31-8Z':'M19-42Q59-91 67-77Q80-39 59-7Z'}/>
 {!s.drop&&<path fill="#b67a71" d="M35-43Q60-71 60-65L60-23Z"/>}</g>
 </g>)}
 <path fill={c} d={s.fluffy?'M-69-7Q-66-53-21-57L-28-61Q-7-66 9-60L4-66Q61-63 70-7L77-14Q84 15 69 29L78 27Q65 51 36 55L41 60Q0 74-39 60L-34 55Q-66 52-78 25L-68 29Q-86 10-76-16Z':'M-61-4C-60-78 60-78 61-4Q69 61 0 61Q-69 61-61-4'}/>
 {curly&&[-2,-1,0,1,2].map(k=><circle key={k} cx={k*24} cy={-55+k*k*5} r="21" fill={c}/>)}
 {s.breed==='dalmatian'&&<g fill={ear===c?'#343039':ear}><ellipse cx="-29" cy="-7" rx="22" ry="26"/><circle cx="37" cy="-31" r="12"/><circle cx="43" cy="24" r="9"/></g>}
 {s.blaze&&<path fill={bib} d="M-11-51Q-5-16-21 20H21Q5-17 11-51Q0-55-11-51"/>}
 {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
 <path d="M20-20Q27-25 34-20" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round"/>
 {s.eyes===3?<path d="M16 0Q27-14 38 0" fill="none" stroke="#120f17" strokeWidth="6" strokeLinecap="round"/>:<>
 <g className="blink"><circle cx="27" cy="-2" r={s.eyes===2?13:10} fill="#14121b" stroke={s.eyes===1?"#74bddc":"#996b4d"} strokeWidth={s.eyes===1?4:2}/>
 <circle cx="24" cy="-5" r="3.6" fill="#fffaf0"/>
 <circle cx="31" cy="2" r="1.4" fill="#fffaf0"/></g></>}
 </g>)}
 <g transform={flat?'translate(0 -9) scale(1.23 .89)':long?'translate(0 3) scale(.85 1.1)':undefined}>
 <path fill={flat?dark:s.blaze?bib:light} d="M-32 24Q-35 10-16 7Q0-2 16 7Q35 10 32 24Q28 48 0 49Q-28 48-32 24"/>
 <path fill="#1b1721" d="M-25 22Q-10 31 0 22Q10 31 25 22Q19 46 0 46Q-19 46-25 22"/>
 <path fill="#ff8877" d="M-11 35Q0 29 11 35V45C10 59-10 59-11 45Z"/>
 <path stroke="#ce5951" strokeWidth="2" d="M0 33v9"/>
 <path fill="#14141a" d="M-12 11C-14 2 14 2 12 11Q0 30-12 11"/>
 <path stroke="#78747c" strokeWidth="3" strokeLinecap="round" d="M-6 9l5-1"/>
 </g>
 {!!s.glasses&&<g stroke={s.glasses===2?'#262335':accent} strokeWidth="5" fill={s.glasses===2?'#2e324a':'none'}>
 <path d="M-9-5Q0-10 9-5M-47-6L-65-14M47-6L65-14" fill="none"/>
 {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
 {s.glasses===2?<><rect x="8" y="-17" width="42" height="32" rx="11"/><path d="M16 3L28-10M26 4L38-9" stroke="#727994" strokeWidth="3"/></>:<circle cx="28" cy="-3" r="19"/>}
 </g>)}</g>}
 {(s.hat===4||s.hat===6)&&<g transform="translate(40 -50) rotate(24)">
 <path fill={s.hat===4?'#ffc14c':'#e45674'} d="M0 0Q-34-34-34-5Q-37 26 0 4Q38 26 34-6Q34-34 0 0"/>
 <path fill="#fff4cd" d={s.hat===4?'M0-13L4-4L14-3L7 4L9 14L0 9L-9 14L-7 4L-14-3L-4-4Z':'M0 12C-28-6-7-17 0-8C7-17 28-6 0 12'}/></g>}
 {s.hat===5&&<g>{[-1,1].map(k=><g key={k} transform={`scale(${k} 1)`}>
 {[0,1,2,3].map(n=><ellipse key={n} transform={`translate(${9+n*15} ${-48-n*n*2}) rotate(${55-n*12})`} rx="8" ry="17" fill={n%2?'#4baf83':'#8ad099'}/>)}
 <circle cx="9" cy="-45" r="6" fill="#ff8666"/></g>)}</g>}
 {s.hat===7&&<g transform="rotate(9) translate(0 -50)">
 <path fill="#ffbc36" d="M-45 0L-55-48L-24-28L0-61L24-28L55-48L45 0Z"/>
 <path d="M-44-5H44" stroke="#ffe694" strokeWidth="11" strokeLinecap="round"/>
 <path d="M0-40L10-26L0-13L-10-26Z" fill="#008771"/>
 {[-1,0,1].map(k=><circle key={k} cx={k*55} cy={k?-48:-61} r="6" fill="#ffdc63"/>)}</g>}
 {s.hat===1&&<g transform="rotate(8)"><path fill={accent} d="M-49-49Q-45-94 0-94Q45-94 49-49Z"/><path fill={trim} d="M-45-52Q11-59 62-43Q51-32 6-39Z"/><circle cy="-70" r="10" fill="#ffedc4"/></g>}
 {s.hat===2&&<g><path fill={accent} d="M-52-50Q-48-102 0-102Q48-102 52-50Z"/><rect x="-57" y="-62" width="114" height="19" fill={trim} rx="9"/><circle cy="-104" r="14" fill="#fff3cf"/></g>}
 {s.hat===3&&<g transform="translate(43 -48)">{[0,60,120,180,240,300].map(a=><ellipse key={a} transform={`rotate(${a})`} cy="-14" rx="9" ry="13" fill="#fffaec"/>)}<circle r="11" fill="#ffbb39"/></g>}
 </g></g></g>
}
