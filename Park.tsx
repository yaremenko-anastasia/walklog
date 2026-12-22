import {useId} from 'react'
import {Pup,type PupStyle} from './Pup'
export function Park({photo,pup,livePose,sky}:{sky?:{phase:string,rain:boolean,snow:boolean,cloudy:boolean},livePose?:number,photo?:string,pup?:PupStyle}){
 const id=useId(),night=sky?.phase==='night',low=sky?.phase==='dawn'||sky?.phase==='dusk'
 const wet=sky?.rain,cloudy=sky?.cloudy
 const dog=pup&&pup.autoPose!==false&&livePose!==undefined?{...pup,pose:livePose}:pup
 return <svg className="park" viewBox="0 0 600 330" aria-hidden="true">
{sky&&<>
 <defs><linearGradient id={id} x2="0" y2="1">
 <stop stopColor={night?'#203353':cloudy?'#a5bfcb':low?'#efab98':'#d8ede9'}/>
 <stop offset=".62" stopColor={night?'#586696':cloudy?'#d3e6eb':low?'#ffdf9a':'#eaf2d9'}/>
 </linearGradient></defs>
 <rect width="600" height="330" fill={`url(#${id})`}/>
 {night&&<g fill="#fff3c8">
 {!cloudy&&Array.from({length:26},(_,i)=><circle key={i} cx={20+i*137%558} cy={12+i*79%143} r={i%3+1}/>)}
 <path d="M428 27A51 51 0 1 0 481 99A54 54 0 0 1 428 27"/>
 </g>}
 </>}
 {!night&&<circle cx={sky?.phase==='dawn'?206:421} cy={low?165:119} r={low?68:80} fill={low?'#ff875c':'#ffcb76'} opacity={cloudy?.38:1}/>}
 {cloudy&&<path fill={night?'#617691':'#eef5f6'} d="M10 55Q22 24 65 32Q100-18 139 28Q179 19 195 55ZM305 98Q328 70 361 78Q397 20 451 63Q505 47 523 98Z"/>}
<path opacity={night?.23:.9} fill="#fff9ef" d="M115 86q4-16 26-14c6-32 48-33 57-7q30-6 35 21zm318-25q5-14 25-13c4-28 42-26 47-3q24-1 27 16z"/>
<path fill="#a8ccb4" d="M0 245Q125 119 260 185T600 120V330H0"/>
<path fill="#6ba893" d="M0 257Q170 310 337 211T600 184V330H0"/>
{[[546,254,1.1],[485,240,.62],[128,259,.72],[57,283,.48]].map(([x,y,k])=><g key={x} transform={`translate(${x} ${y}) scale(${k})`}><path fill="#347965" d="M0-167C-23-167-21-127-35-99Q-65-25 0-29Q59-32 34-95C21-122 24-167 0-167"/><path d="M0 0v-123m0 74 18-26M0-76l-16-19" stroke="#174c43" strokeWidth="4" fill="none" strokeLinecap="round"/></g>)}
<path fill="#40836c" d="M0 273Q138 214 334 250T600 211V330H0"/>
<path fill="#ffdfab" d="M0 312Q116 250 330 261Q508 275 600 250V288Q465 311 302 296T0 355"/>
{night&&<rect width="600" height="330" fill="#13244f" opacity=".31"/>}
 {wet&&<g fill="#b1cdd0" opacity=".85"><ellipse cx="151" cy="298" rx="43" ry="6"/><ellipse cx="469" cy="273" rx="50" ry="6"/></g>}
 {dog?<Pup style={wet?{...dog,outfit:4,accent:'#ffbe37'}:dog}/>:photo?.startsWith('data:image/png')?<g>
<ellipse cx="311" cy="282" rx="88" ry="10" fill="#894b24" opacity=".24"/>
<image x="163" y="40" width="296" height="245" preserveAspectRatio="xMidYMax meet" href={photo}/>
<path d="M209 289l-6-15 12 10 4-14 3 17m177 0 5-14 3 11 12-9-8 15" fill="#40836c"/>
</g>:photo?<g>
<defs><clipPath id="dog-portrait"><circle cx="311" cy="157" r="116"/></clipPath></defs>
<circle cx="311" cy="157" r="123" fill="#fffdf6"/>
<image x="195" y="41" width="232" height="232" href={photo} clipPath="url(#dog-portrait)"/>
</g>:<><ellipse cx="311" cy="282" rx="114" ry="8" fill="#dca376" opacity=".5"/>
<g strokeLinecap="round">
<path stroke="#bc612f" strokeWidth="21" fill="none" d="M260 213l10 36-30 22m94-64 24 62h10"/>
<path d="M237 207Q175 199 197 145Q201 180 247 173" fill="none" stroke="#de803a" strokeWidth="22"/>
<path d="M196 155Q195 149 198 143" stroke="#fff2d3" strokeWidth="23"/>
<path fill="#ea9041" d="M217 204Q222 167 274 172L318 171L348 132L379 152L365 204Q355 243 287 232L257 228L224 274L203 271L226 229Z"/>
<path fill="#ffefd1" d="M366 206Q352 235 311 233Q339 214 327 174L368 155Z"/>
<path d="M317 217L305 266L321 271" fill="none" stroke="#ea9041" strokeWidth="24"/>
<path d="M312 271h12m-120 0h13" stroke="#fff2d3" strokeWidth="18"/>
<path fill="#f68356" d="M325 149L248 122L266 146L244 151L324 165Z"/>
<path fill="#db4f33" d="M317 145L370 166L355 208L309 171Z"/>
<path fill="#f3a04a" d="M310 138Q304 83 348 79Q395 68 405 118L440 119Q446 175 370 169Q317 166 310 138"/>
<path fill="#fff2d3" d="M372 160Q367 114 412 118L441 119Q445 171 386 170Z"/>
<path fill="#643e2b" d="M345 87Q320 65 294 99Q247 157 302 155Q332 156 345 87"/>
<circle cx="382" cy="110" r="6" fill="#252e29"/><circle cx="384" cy="108" r="1.7" fill="white"/>
<path fill="#253832" d="M426 117Q446 109 446 121Q441 135 433 130Z"/>
<path fill="#ef795f" d="M400 151L405 174Q421 190 424 169L419 149"/>
<path d="M389 140Q398 165 431 143" fill="none" stroke="#382f25" strokeWidth="4"/>
<path d="M97 308l-7-10m13 10 6-16m435 19 6-15m-15 13-10-14" stroke="#204f43" strokeWidth="5"/>
</g></>}
 {(wet||sky?.snow)&&<g opacity=".77">{Array.from({length:52},(_,i)=>{
 const x=12+i*113%579,y=i*73%290
 if(x>195&&x<435&&y>45)return null
 return wet?<path key={i} stroke="#e2f6ff" strokeWidth="3" strokeLinecap="round" d={`M${x} ${y}l-5 11`}/>:<circle key={i} r="4" cx={x} cy={y} fill="white"/>
 })}</g>}</svg>}
