export type PupStyle={coat:string,ears:string,bib:string,fluffy:boolean,drop:boolean,blaze:boolean}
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
 return {coat,ears,bib:brightness(chest)>brightness(coat)+125?chest:coat,drop:im.width>im.height,fluffy:im.width<=im.height,blaze:false}
}
export function Pup({style:s}:{style:PupStyle}){
 const c=tint(s.coat,0),ear=tint(s.ears,0),bib=tint(s.bib,0),dark=tint(c,-.32),light=tint(c,.105)
 return <g transform="translate(310 282)">
 <ellipse rx="102" ry="10" fill="#a96233" opacity=".23"/>
 <path fill={dark} d="M-44-9Q-112-1-118-51L-110-47Q-124-85-91-100Q-64-112-57-88Q-81-91-77-67L-71-75Q-73-52-42-58Z"/>
 <path fill={c} d="M-112-56Q-118-96-78-96Q-104-86-97-66L-91-72Q-86-42-52-36L-57-20Q-97-20-112-56"/>
 <path fill={dark} d="M-53-83Q-92-36-61-8Q-80 2-45 1H47Q78 2 63-10Q88-42 53-83Z"/>
 <path fill={c} d={s.fluffy?'M-49-132Q-89-106-78-73L-72-81Q-75-51-43-30L-45-40Q0-9 43-37L40-28Q75-48 72-79L78-70Q89-112 45-136Z':'M-43-133Q-78-29 0-26Q78-29 43-133Z'}/>
 {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
 <path fill={c} d="M12-53L14-7Q6 4 38 1Q47-2 38-12L42-54Z"/>
 <path fill={light} d="M14-7Q25-17 38-10Q48 3 32 1H18Q9 0 14-7"/>
 </g>)}
 <path fill={bib} d={s.fluffy?'M-11-103Q-6-87-19-66L-11-70L-12-52L-5-58L1-41L8-60L14-53L12-71L19-67Q10-81 12-103Z':'M-19-104Q-18-64 0-50Q20-68 19-104Z'}/>
 <g transform="translate(0 -157) rotate(-6)">
 {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
 <path fill={ear} d={s.drop?'M31-49Q92-52 90 23Q85 56 56 41L31-8Z':'M19-42Q59-91 67-77Q80-39 59-7Z'}/>
 {!s.drop&&<path fill="#b67a71" d="M35-43Q60-71 60-65L60-23Z"/>}
 </g>)}
 <path fill={c} d={s.fluffy?'M-69-7Q-66-53-21-57L-28-61Q-7-66 9-60L4-66Q61-63 70-7L77-14Q84 15 69 29L78 27Q65 51 36 55L41 60Q0 74-39 60L-34 55Q-66 52-78 25L-68 29Q-86 10-76-16Z':'M-61-4C-60-78 60-78 61-4Q69 61 0 61Q-69 61-61-4'}/>
 {s.blaze&&<path fill={bib} d="M-11-51Q-5-16-21 20H21Q5-17 11-51Q0-55-11-51"/>}
 {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
 <path d="M20-20Q27-25 34-20" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round"/>
 <circle cx="27" cy="-2" r="10" fill="#14121b" stroke="#996b4d" strokeWidth="2"/>
 <circle cx="24" cy="-5" r="3.6" fill="#fffaf0"/>
 <circle cx="31" cy="2" r="1.4" fill="#fffaf0"/>
 </g>)}
 <path fill={s.blaze?bib:light} d="M-32 24Q-35 10-16 7Q0-2 16 7Q35 10 32 24Q28 48 0 49Q-28 48-32 24"/>
 <path fill="#1b1721" d="M-25 22Q-10 31 0 22Q10 31 25 22Q19 46 0 46Q-19 46-25 22"/>
 <path fill="#ff8877" d="M-11 35Q0 29 11 35V45C10 59-10 59-11 45Z"/>
 <path stroke="#ce5951" strokeWidth="2" d="M0 33v9"/>
 <path fill="#14141a" d="M-12 11C-14 2 14 2 12 11Q0 30-12 11"/>
 <path stroke="#78747c" strokeWidth="3" strokeLinecap="round" d="M-6 9l5-1"/>
 </g></g>
}
