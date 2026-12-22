export type Schedule={times:string[],zone:string}
export function activityPose(now:number,walking:boolean,lastEnd:number|undefined,plan?:Schedule){
 if(walking)return 3
 if(lastEnd!==undefined&&lastEnd<=now&&now-lastEnd<60*60000)return 2
 if(!plan?.times.length)return 0
 let clock:string
 try{
 clock=new Intl.DateTimeFormat('en-GB',{timeZone:plan.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now)
 }catch{return 0}
 const minutes=(time:string)=>Number(time.slice(0,2))*60+Number(time.slice(3))
 const m=minutes(clock)
 return plan.times.some(time=>(m-minutes(time)+1440)%1440<30)?1:0
}
