import {Pup,type PupStyle} from './Pup'
export function Park({photo,pup,livePose}:{livePose?:number,photo?:string,pup?:PupStyle}){return <svg className="park" viewBox="0 0 600 330" aria-hidden="true">
<circle cx="390" cy="129" r="83" fill="#ffcb76"/>
<path fill="#fff9ef" d="M115 86q4-16 26-14c6-32 48-33 57-7q30-6 35 21zm318-25q5-14 25-13c4-28 42-26 47-3q24-1 27 16z"/>
<path fill="#a8ccb4" d="M0 245Q125 119 260 185T600 120V330H0"/>
<path fill="#6ba893" d="M0 257Q170 310 337 211T600 184V330H0"/>
{[[546,254,1.1],[485,240,.62],[128,259,.72],[57,283,.48]].map(([x,y,k])=><g key={x} transform={`translate(${x} ${y}) scale(${k})`}><path fill="#347965" d="M0-167C-23-167-21-127-35-99Q-65-25 0-29Q59-32 34-95C21-122 24-167 0-167"/><path d="M0 0v-123m0 74 18-26M0-76l-16-19" stroke="#174c43" strokeWidth="4" fill="none" strokeLinecap="round"/></g>)}
<path fill="#40836c" d="M0 273Q138 214 334 250T600 211V330H0"/>
<path fill="#ffdfab" d="M0 312Q116 250 330 261Q508 275 600 250V288Q465 311 302 296T0 355"/>
{pup?<Pup style={pup.autoPose===false||livePose===undefined?pup:{...pup,pose:livePose}}/>:photo?.startsWith('data:image/png')?<g>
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
</g></>}</svg>}
