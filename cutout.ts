// Keep the external model runtime in a sandbox without access to the journal.
export async function cutout(source:HTMLImageElement,x:number,y:number){
 const c=document.createElement('canvas'),ctx=c.getContext('2d')!
 const scale=Math.min(1,900/Math.max(source.width,source.height))
 const w=c.width=Math.round(source.width*scale),h=c.height=Math.round(source.height*scale)
 ctx.drawImage(source,0,0,w,h)
 const frame=document.createElement('iframe')
 frame.sandbox.add('allow-scripts');frame.hidden=true
 const alpha=await new Promise<Uint8Array>((resolve,reject)=>{
 const timer=setTimeout(()=>finish(),60000)
 function finish(a?:Uint8Array){
 clearTimeout(timer);window.removeEventListener('message',receive);frame.remove()
 if(a?.length===w*h)resolve(a);else reject(Error('mask'))
 }
 function receive(e:MessageEvent){
 if(e.source!==frame.contentWindow)return
 if(e.data==='ready')frame.contentWindow!.postMessage({pixels:ctx.getImageData(0,0,w,h),x,y},'*')
 else finish(e.data)
 }
 window.addEventListener('message',receive)
 frame.srcdoc=`<script>
 onmessage=async({data:{pixels,x,y}})=>{
 try{
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
 const {InteractiveSegmenter,FilesetResolver}=await import(base+'/vision_bundle.mjs')
 const engine=await InteractiveSegmenter.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{
 baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/interactive_segmenter/magic_touch/float32/1/magic_touch.tflite'},outputCategoryMask:true,outputConfidenceMasks:false})
 const canvas=document.createElement('canvas')
 canvas.width=pixels.width;canvas.height=pixels.height;canvas.getContext('2d').putImageData(pixels,0,0)
 const result=engine.segment(canvas,{keypoint:{x,y}})
 const mask=result.categoryMask.getAsUint8Array().slice()
 result.close();engine.close();parent.postMessage(mask,'*')
 }catch(e){console.warn(String(e));parent.postMessage(null,'*')}
 }
 parent.postMessage('ready','*')
 <\/script>`
 document.body.append(frame)
 })
 const img=ctx.getImageData(0,0,w,h)
 let l=w,r=0,t=h,b=0,count=0
 for(let i=0;i<alpha.length;i++){
 if(alpha[i]!==0){img.data[i*4+3]=0;continue}
 const u=i%w,v=Math.floor(i/w)
 l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);count++
 }
 if(count<w*h*.01||count>w*h*.98)throw Error()
 ctx.putImageData(img,0,0)
 const out=document.createElement('canvas')
 for(const size of [400,300,240,190,150,120]){
 const k=size/Math.max(r-l+1,b-t+1)
 out.width=Math.max(1,Math.round((r-l+1)*k));out.height=Math.max(1,Math.round((b-t+1)*k))
 const g=out.getContext('2d')!;g.imageSmoothingQuality='high'
 g.drawImage(c,l,t,r-l+1,b-t+1,0,0,out.width,out.height)
 const png=out.toDataURL('image/png')
 if(png.length<=100000)return png
 }
 throw Error()
}
