// تكنو خريج - خريج اليوم v1
// ملف مستقل: لا يعدل أي كود موجود. للتعطيل احذف سطر استدعائه من index.html
(function(){
  'use strict';
  if(window.__tkGradDay) return; window.__tkGradDay = true;
  var dayKey = new Date().toISOString().slice(0,10);
  var dayNum = Math.floor(Date.now()/86400000);
  var state = {users:[], greetings:0, sent:false, open:false};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function disp(u){var n=String(u.name||'').trim(); return (!n||n.indexOf('@')>-1)?'خريج تكنو':n;}
  function cur(){ try{return JSON.parse(localStorage.getItem('tk_cur')||'null');}catch(e){return null;} }
  function db(){ try{return window.firebase && firebase.firestore ? firebase.firestore() : null;}catch(e){return null;} }
  function pick(){
    var list = state.users.filter(function(u){return u && u.name && u.email && String(u.name).indexOf('@')<0 && String(u.name)!==String(u.email);})
      .slice().sort(function(a,b){return String(a.email).localeCompare(String(b.email));});
    if(!list.length) return null;
    return list[dayNum % list.length];
  }
  function style(){
    if(document.getElementById('tk-gd-style')) return;
    var st=document.createElement('style'); st.id='tk-gd-style';
    st.textContent=[
    '.tk-gd-bar{margin:0 12px 12px;padding:10px 14px;border-radius:16px;background:linear-gradient(135deg,#241a05,#14100a);border:1px solid rgba(245,158,11,.55);color:#fff;font-family:Tajawal,sans-serif;display:flex;align-items:center;gap:10px;cursor:pointer}',
    '.tk-gd-bar .ava{width:40px;height:40px;flex:0 0 40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;color:#111;background:linear-gradient(135deg,#f59e0b,#fde68a);overflow:hidden}',
    '.tk-gd-bar .ava img{width:100%;height:100%;object-fit:cover}',
    '.tk-gd-bar .tx{flex:1;text-align:right}.tk-gd-bar .t1{font-size:11px;color:#fbbf24;font-weight:900}.tk-gd-bar .t2{font-size:15px;font-weight:900}',
    '.tk-gd{margin:0 12px 12px;padding:16px;border-radius:22px;background:linear-gradient(160deg,#1c1608,#12100a);border:1px solid rgba(245,158,11,.55);box-shadow:0 0 30px rgba(245,158,11,.18);color:#fff;font-family:Tajawal,sans-serif;text-align:center}',
    '.tk-gd .crown{font-size:30px;line-height:1}',
    '.tk-gd h3{margin:4px 0 10px;font-size:15px;color:#fbbf24;font-weight:900}',
    '.tk-gd .ava{width:84px;height:84px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;color:#111;background:linear-gradient(135deg,#f59e0b,#fde68a);box-shadow:0 0 26px rgba(245,158,11,.6);overflow:hidden;border:3px solid #f59e0b}',
    '.tk-gd .ava img{width:100%;height:100%;object-fit:cover}',
    '.tk-gd .nm{font-size:21px;font-weight:900;margin-top:9px}',
    '.tk-gd .sub{font-size:12px;color:#cbd5e1;margin-top:3px}',
    '.tk-gd button{margin-top:13px;width:100%;border:0;cursor:pointer;padding:13px;border-radius:14px;font-family:inherit;font-weight:900;font-size:15px;color:#111;background:linear-gradient(135deg,#f59e0b,#fbbf24)}',
    '.tk-gd button:disabled{opacity:.65;cursor:default}',
    '.tk-gd .cnt{font-size:11.5px;color:#9aa4b2;margin-top:8px}'
    ].join('');
    document.head.appendChild(st);
  }
  function html(){
    var g = pick(); if(!g) return '';
    var c = cur()||{};
    var isMe = String(g.email)===String(c.email);
    var bits=[g.city,g.gradYear?('دفعة '+g.gradYear):'',g.major||g.field||g.job||''].filter(Boolean).join(' · ');
    var btn = isMe ? '<button disabled>🎉 انت خريج اليوم</button>'
      : '<button data-tk-salam '+(state.sent?'disabled':'')+'>'+(state.sent?'✓ وصل سلامك':'ابعتله سلام 👋')+'</button>';
    if(!state.open) return '<div class="ava">'+(g.pic?'<img src="'+esc(g.pic)+'" alt="">':'👑')+'</div><div class="tx"><div class="t1">👑 خريج اليوم</div><div class="t2">'+esc(disp(g))+'</div></div><div>‹</div>';
    return '<div class="crown">👑</div><h3>خريج اليوم</h3>'
      +'<div class="ava">'+(g.pic?'<img src="'+esc(g.pic)+'" alt="">':'👑')+'</div>'
      +'<div class="nm">'+esc(disp(g))+'</div>'
      +(bits?'<div class="sub">'+esc(bits)+'</div>':'')
      +btn
      +'<div class="cnt">'+(state.greetings?('وصله '+state.greetings+' سلام النهاردة · '):'')+'كل يوم خريج جديد</div>';
  }
  function render(){ var el=document.getElementById('tk-grad-day'); if(el && pick()){ el.className=state.open?'tk-gd':'tk-gd-bar'; el.innerHTML=html(); } }
  function findHost(){
    if(localStorage.getItem('tk_log')!=='1' || !cur()) return null;
    var app=document.getElementById('app'); if(!app) return null;
    if(app.querySelector('.chat-messages') || app.querySelector('input[type="password"]')) return null;
    var sc=app.querySelectorAll('.scroll, .flex-1.overflow-y-auto, .overflow-y-auto'), best=null,bh=0;
    for(var i=0;i<sc.length;i++){ var r=sc[i].getBoundingClientRect();
      if(r.width<200||r.height<200||!sc[i].textContent||sc[i].textContent.length<40) continue;
      if(sc[i].textContent.indexOf('منصة تكنو خريج')>-1||sc[i].textContent.indexOf('دعوة دفعتك')>-1) return sc[i];
      if(r.height>bh){bh=r.height;best=sc[i];} }
    return best;
  }
  function ensure(){
    style();
    var host=findHost(), el=document.getElementById('tk-grad-day');
    if(!host || !pick()){ if(el) el.remove(); return; }
    if(!el){ el=document.createElement('section'); el.id='tk-grad-day'; el.className='tk-gd-bar'; el.innerHTML=html(); }
    var live=document.getElementById('tk-live-home');
    if(!live || live.parentElement!==host){ if(el.parentElement) el.remove(); return; }
    if(el.previousElementSibling!==live) live.after(el);
  }
  document.addEventListener('click',function(e){
    var bar=e.target.closest && e.target.closest('#tk-grad-day');
    if(bar && !e.target.closest('[data-tk-salam]')){ state.open=!state.open; render(); return; }
    var b=e.target.closest && e.target.closest('[data-tk-salam]');
    if(!b || state.sent) return;
    var c=cur(), g=pick(); if(!c||!g) return;
    state.sent=true; state.greetings++; render();
    localStorage.setItem('tk_salam_'+dayKey,'1');
    var d=db(); if(!d) return;
    var id=dayKey+'_'+String(c.email).replace(/[^a-z0-9@._-]/gi,'_')+'_'+String(g.email).replace(/[^a-z0-9@._-]/gi,'_');
    d.collection('live_greetings').doc(id).set({day:dayKey,fromEmail:c.email||'',fromName:c.name||'',toEmail:g.email||'',toName:g.name||'',createdAt:Date.now()}).catch(function(){});
    d.collection('notifications').add({toEmail:g.email||'',fromEmail:c.email||'',fromName:c.name||'',type:'salam',text:(c.name||'خريج')+' بعتلك سلام 👋 وانت خريج اليوم 👑',read:false,createdAt:Date.now()}).catch(function(){});
  });
  function subscribe(){
    var d=db(); if(!d){ setTimeout(subscribe,1500); return; }
    state.sent = localStorage.getItem('tk_salam_'+dayKey)==='1';
    d.collection('users').onSnapshot(function(s){ state.users=s.docs.map(function(x){return x.data();}); ensure(); render(); },function(){});
    d.collection('live_greetings').where('day','==',dayKey).onSnapshot(function(s){
      var g=pick(), n=0, c=cur();
      s.forEach(function(x){ var v=x.data(); if(g && v.toEmail===g.email) n++; if(c && v.fromEmail===c.email) state.sent=true; });
      state.greetings=n; render();
    },function(){});
  }
  function start(){ ensure(); subscribe();
    var app=document.getElementById('app');
    if(app) new MutationObserver(ensure).observe(app,{childList:true,subtree:true});
    setInterval(ensure,1500); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
