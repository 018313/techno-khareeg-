/* Techno Khareeg Notifications - standalone.
   When a message arrives in existing chat code:
   window.TechnoNotifications.newMessage({conversationId:chatId,sender:senderName,text:messageText})
   When user opens a chat:
   window.TechnoNotifications.openConversation(chatId)
*/
(function(){
  const KEY='techno_unread_v1';
  let activeConversation=null, unread={};
  try{unread=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(unread))}catch(e){}};
  const total=()=>Object.values(unread).reduce((a,b)=>a+(+b||0),0);
  function ensureStyle(){
    if(document.getElementById('techno-notif-style'))return;
    const s=document.createElement('style');s.id='techno-notif-style';
    s.textContent='.techno-badge{position:absolute;top:2px;inset-inline-end:8px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#e53935;color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;z-index:9999}.techno-toast{position:fixed;top:14px;left:12px;right:12px;z-index:100000;background:#1d232b;color:#fff;border:1px solid rgba(255,183,0,.55);border-radius:16px;padding:12px 14px;direction:rtl;box-shadow:0 10px 30px rgba(0,0,0,.45);transform:translateY(-140%);transition:.3s}.techno-toast.show{transform:none}.techno-toast b{color:#ffb700}#techno-enable-notif{position:fixed;bottom:86px;inset-inline-start:12px;z-index:99999;border:0;border-radius:999px;padding:10px 14px;background:#ffb700;color:#111;font-weight:800;direction:rtl}';
    document.head.appendChild(s);
  }
  function chatButton(){
    return [...document.querySelectorAll('button,a,div,span')].find(e=>e.children.length<=3&&(e.textContent||'').trim().includes('الشات'))||null;
  }
  function renderBadge(){
    ensureStyle();
    document.querySelectorAll('.techno-badge').forEach(e=>e.remove());
    const n=total();if(!n)return;
    const btn=chatButton();if(!btn)return;
    if(getComputedStyle(btn).position==='static')btn.style.position='relative';
    const b=document.createElement('span');b.className='techno-badge';b.textContent=n>99?'99+':n;btn.appendChild(b);
  }
  function toast(sender,text){
    ensureStyle();let t=document.querySelector('.techno-toast');
    if(!t){t=document.createElement('div');t.className='techno-toast';document.body.appendChild(t)}
    t.innerHTML='<b></b><div></div>';
    t.querySelector('b').textContent='💬 '+(sender||'رسالة جديدة');
    t.querySelector('div').textContent=text||'وصلك رسالة جديدة';
    requestAnimationFrame(()=>t.classList.add('show'));
    setTimeout(()=>t.classList.remove('show'),4500);
    if(navigator.vibrate)navigator.vibrate(120);
  }
  async function showSystemNotification(title,body){
    if(!('Notification' in window)||Notification.permission!=='granted')return;
    try{const reg=await navigator.serviceWorker.ready;await reg.showNotification(title,{body,dir:'rtl',lang:'ar',tag:'techno-message',renotify:true})}catch(e){}
  }
  function newMessage(msg={}){
    const cid=String(msg.conversationId||msg.chatId||'general');
    if(activeConversation!==cid){unread[cid]=(unread[cid]||0)+1;save();renderBadge();toast(msg.sender,msg.text);if(document.hidden)showSystemNotification(msg.sender||'تكنو خريج',msg.text||'وصلك رسالة جديدة')}
  }
  function openConversation(cid){activeConversation=String(cid||'general');delete unread[activeConversation];save();renderBadge()}
  function closeConversation(){activeConversation=null;renderBadge()}
  function urlBase64ToUint8Array(v){const p='='.repeat((4-v.length%4)%4);const b=(v+p).replace(/-/g,'+').replace(/_/g,'/');const r=atob(b);return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))}
  async function enablePush(){
    if(!('serviceWorker' in navigator)||!('Notification' in window)){alert('افتح المنصة من Chrome عشان الإشعارات تشتغل');return}
    if(await Notification.requestPermission()!=='granted'){alert('لازم توافق على الإشعارات');return}
    const reg=await navigator.serviceWorker.register('./techno-sw.js');await navigator.serviceWorker.ready;
    const cfg=window.TECHNO_PUSH_CONFIG||{};
    if(cfg.vapidPublicKey&&'PushManager' in window){
      const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(cfg.vapidPublicKey)});
      localStorage.setItem('techno_push_subscription',JSON.stringify(sub));
      if(cfg.saveSubscriptionEndpoint)await fetch(cfg.saveSubscriptionEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(sub)});
    }
    document.getElementById('techno-enable-notif')?.remove();
    showSystemNotification('تكنو خريج','تم تفعيل الإشعارات ✅');
  }
  function addEnableButton(){
    ensureStyle();
    if(!('Notification' in window)||Notification.permission==='granted'||document.getElementById('techno-enable-notif'))return;
    const b=document.createElement('button');b.id='techno-enable-notif';b.textContent='🔔 فعّل الإشعارات';b.onclick=enablePush;document.body.appendChild(b);
  }
  window.addEventListener('techno:new-message',e=>newMessage(e.detail||{}));
  document.addEventListener('DOMContentLoaded',()=>{renderBadge();addEnableButton()});
  if('serviceWorker' in navigator&&'Notification' in window&&Notification.permission==='granted')navigator.serviceWorker.register('./techno-sw.js').catch(()=>{});
  window.TechnoNotifications={newMessage,openConversation,closeConversation,enablePush,renderBadge,getUnread:total};
})();
