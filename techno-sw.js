/* Techno Khareeg Service Worker - upload beside index.html */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let data={title:'تكنو خريج',body:'وصلك رسالة جديدة',url:'./'};
  try{data={...data,...e.data.json()}}catch(_){if(e.data)data.body=e.data.text()}
  e.waitUntil(self.registration.showNotification(data.title,{body:data.body,dir:'rtl',lang:'ar',tag:data.tag||'techno-message',renotify:true,data:{url:data.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus' in c)return c.focus()}
    return clients.openWindow(url);
  }));
});
