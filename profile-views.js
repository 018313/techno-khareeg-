// تكنو خريج - مين شاف بروفايلك 👀
// ملف مستقل: لا يعدل أي كود موجود. للتعطيل احذف سطر استدعائه من index.html
(function(){
  'use strict';
  if(window.__tkProfileViews) return; window.__tkProfileViews=true;
  function cur(){try{return JSON.parse(localStorage.getItem('tk_cur')||'null');}catch(e){return null;}}
  function db(){try{return window.firebase&&firebase.firestore?firebase.firestore():null;}catch(e){return null;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function clean(s){return String(s||'').replace(/[^a-z0-9@._-]/gi,'_');}
  function ago(t){var d=Date.now()-(Number(t)||0);if(d<60000)return 'دلوقتي';if(d<3600000)return 'من '+Math.floor(d/60000)+' دقيقة';if(d<86400000)return 'من '+Math.floor(d/3600000)+' ساعة';return 'من '+Math.floor(d/86400000)+' يوم';}
  var users=[], myViews=[], pending=null, recorded={};
  var dayKey=new Date().toISOString().slice(0,10);

  function me(){var c=cur()||{};return users.find(function(u){return String(u.email)===String(c.email);})||c;}
  function byName(n){n=String(n||'').trim();return users.find(function(u){return String(u.name||'').trim()===n;});}

  function record(viewed){
    var c=cur(); if(!c||!c.email||!viewed||!viewed.email) return;
    if(String(viewed.email)===String(c.email)) return;
    var key=dayKey+'_'+viewed.email;
    if(recorded[key]||localStorage.getItem('tk_pv2_'+key)==='1') return;
    recorded[key]=1; localStorage.setItem('tk_pv2_'+key,'1');
    var d=db(); if(!d) return;
    var myName=(me()&&me().name)||c.name||'خريج';
    var id=dayKey+'_'+clean(c.email)+'_'+clean(viewed.email);
    d.collection('profile_views').doc(id).set({day:dayKey,viewerEmail:c.email,viewerName:myName,viewedEmail:viewed.email,viewedName:viewed.name||'',createdAt:Date.now()}).catch(function(){});
    d.collection('notifications').doc('pv_'+id).set({toEmail:viewed.email,fromEmail:c.email,fromName:myName,type:'profile_view',text:myName+' شاف بروفايلك 👀 دلوقتي',read:false,createdAt:Date.now()},{merge:true}).catch(function(){});
  }

  // لما تدوس على اسم خريج، نفتكر هو مين
  document.addEventListener('click',function(e){
    var el=e.target;
    for(var i=0;i<5&&el;i++,el=el.parentElement){
      var t=String(el.textContent||'').trim();
      if(t.length>60) continue;
      var u=byName(t);
      if(u){ pending=u; setTimeout(checkProfile,700); setTimeout(checkProfile,1600); return; }
    }
  },true);

  function checkProfile(){
    if(!pending) return;
    var app=document.getElementById('app'); if(!app) return;
    var t=app.textContent||'';
    var looksProfile = t.indexOf(pending.name)>-1 &&
      (t.indexOf('إرسال رسالة')>-1||t.indexOf('ابعت رسالة')>-1||t.indexOf('رسالة')>-1||t.indexOf('الملف الشخصي')>-1||t.indexOf('نقاط')>-1) &&
      t.indexOf('أهلاً بيك يا')<0;
    if(looksProfile){ record(pending); pending=null; }
  }

  function style(){
    if(document.getElementById('tk-pv-style'))return;
    var s=document.createElement('style');s.id='tk-pv-style';
    s.textContent='.tk-pv{margin:0 12px 12px;padding:14px 16px;border-radius:20px;background:linear-gradient(160deg,#131c2b,#0d1420);border:1px solid rgba(59,130,246,.45);color:#fff;font-family:Tajawal,sans-serif}'
      +'.tk-pv h3{margin:0 0 3px;font-size:15px;font-weight:900}.tk-pv p{margin:0 0 10px;font-size:11px;color:#9aa4b2}'
      +'.tk-pv .v{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.04);border-radius:12px;padding:8px 10px;margin-top:6px;font-size:12.5px}'
      +'.tk-pv .ava{width:34px;height:34px;flex:0 0 34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;color:#111;background:linear-gradient(135deg,#3b82f6,#93c5fd);overflow:hidden}'
      +'.tk-pv .ava img{width:100%;height:100%;object-fit:cover}.tk-pv .tm{margin-inline-start:auto;font-size:10.5px;color:#9aa4b2}';
    document.head.appendChild(s);
  }
  function html(){
    var list=myViews.slice().sort(function(a,b){return (b.createdAt||0)-(a.createdAt||0);}).slice(0,5);
    var head='<h3>👀 مين شاف بروفايلك؟</h3><p>'+(myViews.length?('شافك '+myViews.length+' خريج لحد دلوقتي'):'لسه محدش شاف بروفايلك، انشر منشور وخليهم يشوفوك')+'</p>';
    return head+list.map(function(v){
      var u=users.find(function(x){return String(x.email)===String(v.viewerEmail);})||{};
      return '<div class="v"><div class="ava">'+(u.pic?'<img src="'+esc(u.pic)+'">':esc(String(v.viewerName||'خ').trim().charAt(0)))+'</div><b>'+esc(v.viewerName||'خريج')+'</b><span class="tm">'+ago(v.createdAt)+'</span></div>';
    }).join('');
  }
  function ensure(){
    style();
    var anchor=document.getElementById('tk-grad-day')||document.getElementById('tk-live-home');
    var el=document.getElementById('tk-profile-views');
    if(!anchor||localStorage.getItem('tk_log')!=='1'){ if(el)el.remove(); return; }
    if(!el){ el=document.createElement('section'); el.id='tk-profile-views'; el.className='tk-pv'; }
    var h=html();
    if(el.__tkHtml!==h){ el.__tkHtml=h; el.innerHTML=h; }
    if(el.previousElementSibling!==anchor) anchor.after(el);
  }
  function subscribe(){
    var d=db(); if(!d){ setTimeout(subscribe,1500); return; }
    d.collection('users').onSnapshot(function(s){ users=s.docs.map(function(x){return x.data();}); ensure(); },function(){});
    var c=cur();
    if(c&&c.email) d.collection('profile_views').where('viewedEmail','==',c.email).onSnapshot(function(s){
      myViews=s.docs.map(function(x){return x.data();}); ensure();
    },function(){});
    var app=document.getElementById('app');
    if(app) new MutationObserver(function(){ ensure(); checkProfile(); }).observe(app,{childList:true,subtree:true});
    setInterval(ensure,2000);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',subscribe); else subscribe();
})();
