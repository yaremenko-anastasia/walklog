export const breeds=["Chihuahua", "Japanese spaniel", "Maltese dog", "Pekinese", "Shih-Tzu", "Blenheim spaniel", "papillon", "toy terrier", "Rhodesian ridgeback", "Afghan hound", "basset", "beagle", "bloodhound", "bluetick", "black-and-tan coonhound", "Walker hound", "English foxhound", "redbone", "borzoi", "Irish wolfhound", "Italian greyhound", "whippet", "Ibizan hound", "Norwegian elkhound", "otterhound", "Saluki", "Scottish deerhound", "Weimaraner", "Staffordshire bullterrier", "American Staffordshire terrier", "Bedlington terrier", "Border terrier", "Kerry blue terrier", "Irish terrier", "Norfolk terrier", "Norwich terrier", "Yorkshire terrier", "wire-haired fox terrier", "Lakeland terrier", "Sealyham terrier", "Airedale", "cairn", "Australian terrier", "Dandie Dinmont", "Boston bull", "miniature schnauzer", "giant schnauzer", "standard schnauzer", "Scotch terrier", "Tibetan terrier", "silky terrier", "soft-coated wheaten terrier", "West Highland white terrier", "Lhasa", "flat-coated retriever", "curly-coated retriever", "golden retriever", "Labrador retriever", "Chesapeake Bay retriever", "German short-haired pointer", "vizsla", "English setter", "Irish setter", "Gordon setter", "Brittany spaniel", "clumber", "English springer", "Welsh springer spaniel", "cocker spaniel", "Sussex spaniel", "Irish water spaniel", "kuvasz", "schipperke", "groenendael", "malinois", "briard", "kelpie", "komondor", "Old English sheepdog", "Shetland sheepdog", "collie", "Border collie", "Bouvier des Flandres", "Rottweiler", "German shepherd", "Doberman", "miniature pinscher", "Greater Swiss Mountain dog", "Bernese mountain dog", "Appenzeller", "EntleBucher", "boxer", "bull mastiff", "Tibetan mastiff", "French bulldog", "Great Dane", "Saint Bernard", "Eskimo dog", "malamute", "Siberian husky", "dalmatian", "affenpinscher", "basenji", "pug", "Leonberg", "Newfoundland", "Great Pyrenees", "Samoyed", "Pomeranian", "chow", "keeshond", "Brabancon griffon", "Pembroke", "Cardigan", "toy poodle", "miniature poodle", "standard poodle", "Mexican hairless"]
export function traits(name:string){
 const curly=/poodle|curly-coated|water spaniel|Bedlington|Kerry blue/i.test(name)
 const flat=/pug|bulldog|Pekinese|Boston bull|boxer|mastiff|Shih-Tzu|griffon|Japanese spaniel/i.test(name)
 const long=/hound|borzoi|whippet|Saluki|collie|Doberman|shepherd|poodle|pinscher|malinois|setter|retriever|beagle|tervueren|Dane/i.test(name)
 const big=/Chihuahua|papillon|bulldog|Pembroke|Cardigan|Ibizan|Boston bull/i.test(name)
 const drop=/spaniel|hound|retriever|basset|beagle|poodle|setter|springer|pointer|vizsla|Bernese|Bernard|boxer|mastiff|Rottweiler|clumber|Newfoundland|Dane|Maltese|Saluki|borzoi|whippet|Shih|Weimaraner|Lhasa|dalmatian|redbone|Leonberg|bluetick|ridgeback|komondor|kuvasz|sheepdog|briard|Pyrenees|Pekinese|pug|EntleBucher|Appenzeller|Swiss Mountain/i.test(name)&&!/^Ibizan/i.test(name)
 const fluffy=curly||/Pomeranian|Samoyed|chow|keeshond|collie|sheepdog|Newfoundland|Pyrenees|Shih|Maltese|Pekinese|Lhasa|Tibetan|Eskimo|Leonberg|papillon|komondor|Yorkshire|malamute|husky|sheltie|Bernese|golden|Afghan|cocker/i.test(name)
 return {curly,flat,long,big,drop,fluffy}
}
export async function identify(src:string,original?:HTMLImageElement):Promise<string>{
 const im=new Image();im.src=src;await im.decode()
 const c=document.createElement('canvas');c.width=c.height=224
 const g=c.getContext('2d')!,scale=218/Math.max(im.width,im.height)
 g.fillStyle='#c7c7bb';g.fillRect(0,0,224,224)
 g.drawImage(im,112-im.width*scale/2,112-im.height*scale/2,im.width*scale,im.height*scale)
 const inputs=[g.getImageData(0,0,224,224)]
 if(original){
 const k=224/Math.min(original.width,original.height)
 g.drawImage(original,112-original.width*k/2,112-original.height*k/2,original.width*k,original.height*k)
 inputs.push(g.getImageData(0,0,224,224))
 }
 const frame=document.createElement('iframe')
 frame.sandbox.add('allow-scripts');frame.hidden=true
 return new Promise(resolve=>{
 const timer=setTimeout(()=>finish(''),18000)
 function finish(b:string){clearTimeout(timer);window.removeEventListener('message',receive);frame.remove();resolve(b)}
 function receive(e:MessageEvent){
 if(e.source!==frame.contentWindow)return
 if(e.data==='ready')frame.contentWindow!.postMessage(inputs,'*')
 else{
 const [[a,b]=[],[other,next]=[]]=Array.isArray(e.data)?e.data:[]
 if(breeds.includes(a?.categoryName)&&a.categoryName===other?.categoryName&&a.score+other.score>.26)return finish(a.categoryName)
 if(other?.score>.45&&other.score>1.5*(next?.score||0)&&breeds.includes(other.categoryName)&&(!breeds.includes(a?.categoryName)||a.score<.15))return finish(other.categoryName)
 finish(a?.score>=.22&&a.score>1.3*(b?.score||0)&&breeds.includes(a.categoryName)?a.categoryName:'')
 }
 }
 window.addEventListener('message',receive)
 frame.srcdoc=`<script>
 onmessage=async({data})=>{
 try{
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
 const {ImageClassifier,FilesetResolver}=await import(base+'/vision_bundle.mjs')
 const engine=await ImageClassifier.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/image_classifier/efficientnet_lite0/int8/1/efficientnet_lite0.tflite'},maxResults:2})
 const c=document.createElement('canvas');c.width=c.height=224;const result=data.map(pixels=>{
 c.getContext('2d').putImageData(pixels,0,0)
 return engine.classify(c).classifications[0].categories
 })
 engine.close();parent.postMessage(result,'*')
 }catch{parent.postMessage([],'*')}
 }
 parent.postMessage('ready','*')
 <\/script>`
 document.body.append(frame)
 })
}
