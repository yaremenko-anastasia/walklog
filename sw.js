self.addEventListener('push',event=>{
 let i=0
 try{i=event.data.json().lang}catch{}
 const messages=['Time for a walk!','Час на прогулянку!','Đến giờ đi dạo rồi!','该散步啦！','お散歩の時間です！']
 event.waitUntil(self.registration.showNotification('WalkLog 🐾',{body:messages[i]||messages[0],icon:'./icon-192.png',tag:'walk-time'}))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil((async()=>{
 const url=self.registration.scope
 const found=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(url))
 return found?found.focus():self.clients.openWindow(url)
 })())
})
