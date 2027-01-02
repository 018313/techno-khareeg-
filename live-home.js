// تكنو خريج - الواجهة الحية v1
// ملف مستقل: لا يعدل أي كود موجود. للتعطيل احذف سطر استدعائه من index.html
(function(){
  'use strict';
  if(window.__tkLiveHome) return; window.__tkLiveHome = true;

  var QUESTIONS = [
    {q:'مين فينا لقى شغل بعد التخرج؟', a:'اشتغلت 💼', b:'لسه بدور 🔍'},
    {q:'أصعب حاجة بعد التخرج؟', a:'ألاقي شغل', b:'أعمل CV كويس'},
    {q:'بتشتغل في مجالك؟', a:'أيوه في مجالي', b:'لا، مجال تاني'},
    {q:'ايه أهم مهارة للخريج دلوقتي؟', a:'الذكاء الاصطناعي', b:'الإنجليزي'},
    {q:'تفضل الشغل ازاي؟', a:'من البيت 🏠', b:'من المكتب 🏢'},
    {q:'مين فينا عمل مشروع تخرج بنفسه؟', a:'عملته بنفسي 💪', b:'كان معايا فريق'},
    {q:'أول مرتب تتوقعه كام؟', a:'أقل من 8000', b:'أكتر من 8000'}
  ];
  var dayKey = new Date().toISOString().slice(0,10);
  var qIndex = Math.floor(Date.now()/86400000) % QUESTIONS.length;
  var Q = QUESTIONS[qIndex];
  var state = {users:[], posts:[], comments:[], votes:{a:0,b:0}, myVote:null, loaded:false};

  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function cur(){ try{return JSON.parse(localStorage.getItem('tk_cur')||'null');}catch(e){return null;} }
  function db(){ try{return window.firebase && firebase.firestore ? firebase.firestore() : null;}catch(e){return null;} }
  function ts(t){ if(typeof t==='string'){ var p=Date.parse(t); return isNaN(p)?0:p; } if(t&&t.seconds) return t.seconds*1000; t=Number(t)||0; return t && t<1000000000000 ? t*1000 : t; }
  function ago(t){ if(!t) return ''; var d=Date.now()-ts(t); if(d<60000) return 'دلوقتي'; if(d<3600000) return 'من '+Math.floor(d/60000)+' دقيقة'; if(d<86400000) return 'من '+Math.floor(d/3600000)+' ساعة'; return 'من '+Math.floor(d/86400000)+' يوم'; }

  function injectStyle(){
    if(document.getElementById('tk-live-style')) return;
    var st=document.createElement('style'); st.id='tk-live-style';
    st.textContent = [
      '.tk-live{margin:12px;padding:16px;border-radius:22px;background:linear-gradient(160deg,#131c2b,#0d1420);border:1px solid rgba(245,158,11,.35);box-shadow:0 0 28px rgba(245,158,11,.12);color:#fff;font-family:Tajawal,sans-serif}',
      '.tk-live .row{display:flex;align-items:center;gap:12px}',
      '.tk-ava{width:56px;height:56px;border-radius:50%;flex:0 0 56px;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:900;color:#111;background:linear-gradient(135deg,#f59e0b,#fbbf24);box-shadow:0 0 18px rgba(245,158,11,.55);overflow:hidden}',
      '.tk-ava img{width:100%;height:100%;object-fit:cover}',
      '.tk-name{font-size:19px;font-weight:900;line-height:1.25}',
      '.tk-sub{font-size:11px;color:#9aa4b2;margin-top:2px}',
      '.tk-badge{display:inline-block;background:linear-gradient(135deg,#f59e0b,#d97706);color:#111;font-size:10px;font-weight:900;padding:2px 9px;border-radius:99px;margin-inline-start:6px;vertical-align:middle}',
      '.tk-stats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:14px}',
      '.tk-stat{background:rgba(255,255,255,.05);border:1px solid rgba(42,52,65,.8);border-radius:14px;padding:9px 4px;text-align:center}',
      '.tk-stat b{font-size:17px;display:block}',
      '.tk-stat span{font-size:10px;color:#9aa4b2}',
      '.tk-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#ef4444;margin-inline-end:5px;animation:tkpulse 1.2s infinite}',
      '@keyframes tkpulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.8)}}',
      '.tk-act{margin-top:12px;display:grid;gap:6px}',
      '.tk-act div{font-size:11.5px;color:#cbd5e1;background:rgba(255,255,255,.04);border-radius:10px;padding:7px 10px;animation:tkin .45s ease}',
      '@keyframes tkin{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}',
      '.tk-poll{margin-top:14px;background:rgba(59,130,246,.08);border:1px solid rgba(59,130,246,.35);border-radius:16px;padding:13px}',
      '.tk-poll h3{margin:0 0 4px;font-size:16px;font-weight:900}',
      '.tk-poll p{margin:0 0 10px;font-size:10.5px;color:#9aa4b2}',
      '.tk-vote{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '.tk-vote button{border:0;cursor:pointer;padding:12px 6px;border-radius:13px;font-family:inherit;font-weight:900;font-size:13px;color:#fff;background:linear-gradient(135deg,#2563eb,#7c3aed)}',
      '.tk-vote button:last-child{background:linear-gradient(135deg,#d97706,#f59e0b);color:#111}',
      '.tk-bar{height:30px;border-radius:10px;background:rgba(255,255,255,.07);overflow:hidden;position:relative;margin-bottom:7px}',
      '.tk-bar i{position:absolute;inset:0;width:0;background:linear-gradient(90deg,#2563eb,#7c3aed);transition:width .8s ease}',
      '.tk-bar.gold i{background:linear-gradient(90deg,#d97706,#fbbf24)}',
      '.tk-bar span{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 11px;font-size:12px;font-weight:900;text-shadow:0 1px 3px rgba(0,0,0,.6)}'
    ].join('');
    document.head.appendChild(st);
  }

  function html(){
    var c = cur() || {};
    var me = state.users.find(function(u){return String(u.email)===String(c.email);}) || c;
    var sorted = state.users.slice().sort(function(x,y){return (y.points||0)-(x.points||0);});
    var rank = sorted.findIndex(function(u){return String(u.email)===String(c.email);}) + 1;
    var online = state.users.filter(function(u){ var la=ts(u.lastActive||u.lastSeen||u.updatedAt); return la && (Date.now()-la < 3*60000) && (Date.now()-la > -60000); }).length;
    if(state.users.length && online<1) online=1;
    var raw=[];
    state.posts.forEach(function(p){ raw.push({t:ts(p.createdAt),who:p.author||'خريج',txt:'📝 <b>'+esc(p.author||'خريج')+'</b> نشر منشور جديد · '+ago(p.createdAt)}); });
    state.comments.forEach(function(x){ raw.push({t:ts(x.createdAt),who:x.author||'خريج',txt:'💬 <b>'+esc(x.author||'خريج')+'</b> علق على منشور · '+ago(x.createdAt)}); });
    state.users.forEach(function(u){ if(u.createdAt) raw.push({t:ts(u.createdAt),who:u.name||'خريج',txt:'🎓 <b>'+esc(u.name)+'</b> انضم للمنصة'+(u.city?' من '+esc(u.city):'')+' · '+ago(u.createdAt)}); });
    raw.sort(function(x,y){return y.t-x.t;});
    var seen={}, acts=[];
    raw.forEach(function(a){ a.who=String(a.who||'').trim(); });
    [false,true].forEach(function(mine){
      raw.forEach(function(a){
        var isMine = me && a.who===String(me.name||'').trim();
        if(isMine!==mine || acts.length>=4 || seen[a.who]) return;
        seen[a.who]=1; acts.push(a.txt);
      });
    });
    var totalVotes = state.votes.a + state.votes.b;
    var pa = totalVotes ? Math.round(state.votes.a/totalVotes*100) : 50;
    var poll = state.myVote
      ? '<div class="tk-bar"><i style="width:'+pa+'%"></i><span><em>'+esc(Q.a)+(state.myVote==='a'?' ✓':'')+'</em><em>'+pa+'%</em></span></div>'
        + '<div class="tk-bar gold"><i style="width:'+(100-pa)+'%"></i><span><em>'+esc(Q.b)+(state.myVote==='b'?' ✓':'')+'</em><em>'+(100-pa)+'%</em></span></div>'
        + '<p style="margin:4px 0 0">صوّت '+totalVotes+' خريج · النتيجة بتتحدث لحظياً</p>'
      : '<div class="tk-vote"><button data-tk-vote="a">'+esc(Q.a)+'</button><button data-tk-vote="b">'+esc(Q.b)+'</button></div>'
        + '<p style="margin:8px 0 0">صوّت عشان تشوف النتيجة · صوّت لحد دلوقتي '+totalVotes+'</p>';
    return '<div class="row"><div class="tk-ava">'+(me.pic?'<img src="'+esc(me.pic)+'" alt="">':esc((me.name||'خ').trim().charAt(0)))+'</div>'
      + '<div><div class="tk-name">أهلاً بيك يا '+esc(me.name||'خريج')+(me.role==='admin'?'<span class="tk-badge">👑 المؤسس</span>':'')+'</div>'
      + '<div class="tk-sub">'+(rank>0?'ترتيبك <b style="color:#fbbf24">#'+rank+'</b> في المنصة · ':'')+'نقاطك '+(me.points||0)+(me.city?' · '+esc(me.city):'')+'</div></div></div>'
      + '<div class="tk-stats"><div class="tk-stat"><b>'+state.users.length+'</b><span>خريج مسجل</span></div>'
      + '<div class="tk-stat"><b><span class="tk-dot"></span>'+online+'</b><span>متصل دلوقتي</span></div>'
      + '<div class="tk-stat"><b>'+state.posts.length+'</b><span>منشور</span></div></div>'
      + (acts.length?'<div class="tk-act">'+acts.map(function(a){return '<div>'+a+'</div>';}).join('')+'</div>':'')
      + '<div class="tk-poll"><h3>📊 سؤال اليوم: '+esc(Q.q)+'</h3><p>كل يوم سؤال جديد</p>'+poll+'</div>';
  }

  function renderCard(){
    var el = document.getElementById('tk-live-home');
    if(el) el.innerHTML = html();
  }

  function findHost(){
    if(localStorage.getItem('tk_log')!=='1' || !cur()) return null;
    var app = document.getElementById('app'); if(!app) return null;
    if(app.querySelector('.chat-messages')) return null;
    if(app.querySelector('input[type="password"]')) return null;
    var scrollers = app.querySelectorAll('.scroll, .flex-1.overflow-y-auto, .overflow-y-auto');
    var best=null, bestH=0;
    for(var i=0;i<scrollers.length;i++){
      var s = scrollers[i];
      var r = s.getBoundingClientRect();
      if(r.width<200 || r.height<200) continue;
      if(!s.textContent || s.textContent.length < 40) continue;
      // الرئيسية هي اللي فيها ترحيب المنصة
      if(s.textContent.indexOf('منصة تكنو خريج')>-1 || s.textContent.indexOf('دعوة دفعتك')>-1) return s;
      if(r.height>bestH){ bestH=r.height; best=s; }
    }
    return best;
  }

  function fixNav(host){
    try{
      host.style.flex='1 1 auto'; host.style.minHeight='0';
      var app=document.getElementById('app'); if(!app) return;
      for(var i=0;i<app.children.length;i++){
        var ch=app.children[i];
        if(ch===host) { ch.style.order='1'; continue; }
        var t=ch.textContent||'';
        if(t.indexOf('الرئيسية')>-1 && t.indexOf('الخريجين')>-1){
          ch.style.order='99'; ch.style.flexShrink='0'; ch.style.marginTop='auto';
          ch.style.position='relative'; ch.style.zIndex='50';
        }
      }
    }catch(e){}
  }
  function ensureCard(){
    injectStyle();
    var host = findHost();
    var el = document.getElementById('tk-live-home');
    if(!host){ if(el) el.remove(); return; }
    if(!el){
      el = document.createElement('section');
      el.id = 'tk-live-home'; el.className = 'tk-live';
      el.innerHTML = html();
    }
    // يتحط بعد كارت الترحيب، عمره ما يتحط أول عنصر عشان ميزحمش الأزرار
    var anchor=null;
    for(var i=0;i<host.children.length;i++){
      var t=host.children[i].textContent||'';
      if(host.children[i].id==='tk-live-home'||host.children[i].id==='tk-grad-day'||host.children[i].id==='tk-future') continue;
      if(t.indexOf('منصة تكنو خريج')>-1 || t.indexOf('دعوة دفعتك')>-1){ anchor=host.children[i]; break; }
    }
    if(!anchor){ if(el.parentElement) el.remove(); return; }
    if(el.previousElementSibling!==anchor) anchor.after(el);
  }

  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-tk-vote]');
    if(!b || state.myVote) return;
    var choice = b.getAttribute('data-tk-vote');
    var c = cur(); if(!c) return;
    state.myVote = choice; state.votes[choice]++;
    localStorage.setItem('tk_poll_'+dayKey, choice);
    renderCard();
    var d = db();
    if(d){
      var id = dayKey + '_' + String(c.email||c.id).replace(/[^a-z0-9@._-]/gi,'_');
      d.collection('live_poll_votes').doc(id).set({day:dayKey, choice:choice, email:c.email||'', name:c.name||'', createdAt:Date.now()}).catch(function(){});
    }
  });

  function heartbeat(){ var d=db(), c=cur(); if(!d||!c||!c.email) return;
    d.collection('users').where('email','==',c.email).limit(1).get().then(function(s){ s.forEach(function(x){ x.ref.update({lastActive:Date.now()}).catch(function(){}); }); }).catch(function(){}); }
  function subscribe(){
    var d = db(); if(!d){ setTimeout(subscribe, 1500); return; }
    heartbeat(); setInterval(heartbeat,60000);
    state.myVote = localStorage.getItem('tk_poll_'+dayKey) || null;
    d.collection('users').onSnapshot(function(snap){ state.users = snap.docs.map(function(x){return x.data();}); renderCard(); }, function(){});
    d.collection('posts').orderBy('createdAt','desc').limit(20).onSnapshot(function(snap){ state.posts = snap.docs.map(function(x){return x.data();}); renderCard(); }, function(){});
    d.collection('post_comments').orderBy('createdAt','desc').limit(10).onSnapshot(function(snap){ state.comments = snap.docs.map(function(x){return x.data();}); renderCard(); }, function(){});
    d.collection('live_poll_votes').where('day','==',dayKey).onSnapshot(function(snap){
      var v={a:0,b:0}; var c=cur();
      snap.forEach(function(x){ var dta=x.data(); if(dta.choice==='a'||dta.choice==='b') v[dta.choice]++; if(c && dta.email===c.email) state.myVote=dta.choice; });
      state.votes=v; renderCard();
    }, function(){});
  }

  function start(){
    ensureCard(); subscribe();
    setInterval(ensureCard, 2500);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// ===== خريج اليوم (مدمج) =====
(function(){
  'use strict';
  if(window.__tkGradDay) return; window.__tkGradDay=true;
  var dayKey=new Date().toISOString().slice(0,10), dayNum=Math.floor(Date.now()/86400000);
  var st={users:[],greetings:0,sent:false,open:false};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function cur(){try{return JSON.parse(localStorage.getItem('tk_cur')||'null');}catch(e){return null;}}
  function db(){try{return window.firebase&&firebase.firestore?firebase.firestore():null;}catch(e){return null;}}
  function pick(){var l=st.users.filter(function(u){return u&&u.name&&u.email&&String(u.name).indexOf('@')<0&&String(u.name)!==String(u.email);}).slice().sort(function(a,b){return String(a.email).localeCompare(String(b.email));});return l.length?l[dayNum%l.length]:null;}
  function style(){if(document.getElementById('tk-gd-style'))return;var s=document.createElement('style');s.id='tk-gd-style';
    s.textContent='.tk-gd-bar{margin:0 12px 12px;padding:10px 14px;border-radius:16px;background:linear-gradient(135deg,#241a05,#14100a);border:1px solid rgba(245,158,11,.55);color:#fff;font-family:Tajawal,sans-serif;display:flex;align-items:center;gap:10px;cursor:pointer}'
    +'.tk-gd-bar .ava{width:40px;height:40px;flex:0 0 40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;color:#111;background:linear-gradient(135deg,#f59e0b,#fde68a);overflow:hidden}'
    +'.tk-gd-bar .ava img{width:100%;height:100%;object-fit:cover}'
    +'.tk-gd-bar .tx{flex:1;text-align:right}.tk-gd-bar .t1{font-size:11px;color:#fbbf24;font-weight:900}.tk-gd-bar .t2{font-size:15px;font-weight:900}'
    +'.tk-gd{margin:0 12px 12px;padding:16px;border-radius:22px;background:linear-gradient(160deg,#1c1608,#12100a);border:1px solid rgba(245,158,11,.55);color:#fff;font-family:Tajawal,sans-serif;text-align:center;cursor:pointer}'
    +'.tk-gd .crown{font-size:30px}.tk-gd h3{margin:4px 0 10px;font-size:15px;color:#fbbf24}'
    +'.tk-gd .ava{width:84px;height:84px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;color:#111;background:linear-gradient(135deg,#f59e0b,#fde68a);overflow:hidden;border:3px solid #f59e0b}'
    +'.tk-gd .ava img{width:100%;height:100%;object-fit:cover}'
    +'.tk-gd .nm{font-size:21px;font-weight:900;margin-top:9px}.tk-gd .sub{font-size:12px;color:#cbd5e1;margin-top:3px}'
    +'.tk-gd button{margin-top:13px;width:100%;border:0;cursor:pointer;padding:13px;border-radius:14px;font-family:inherit;font-weight:900;font-size:15px;color:#111;background:linear-gradient(135deg,#f59e0b,#fbbf24)}'
    +'.tk-gd button:disabled{opacity:.65}.tk-gd .cnt{font-size:11.5px;color:#9aa4b2;margin-top:8px}';
    document.head.appendChild(s);}
  function html(){var g=pick();if(!g)return'';var c=cur()||{},isMe=String(g.email)===String(c.email);
    var bits=[g.city,g.gradYear?('دفعة '+g.gradYear):'',g.major||g.field||g.job||''].filter(Boolean).join(' · ');
    if(!st.open)return '<div class="ava">'+(g.pic?'<img src="'+esc(g.pic)+'">':'👑')+'</div><div class="tx"><div class="t1">👑 خريج اليوم</div><div class="t2">'+esc(g.name)+'</div></div><div>‹</div>';
    var btn=isMe?'<button disabled>🎉 انت خريج اليوم</button>':'<button data-tk-salam '+(st.sent?'disabled':'')+'>'+(st.sent?'✓ وصل سلامك':'ابعتله سلام 👋')+'</button>';
    return '<div class="crown">👑</div><h3>خريج اليوم</h3><div class="ava">'+(g.pic?'<img src="'+esc(g.pic)+'">':esc(String(g.name).trim().charAt(0)))+'</div><div class="nm">'+esc(g.name)+'</div>'+(bits?'<div class="sub">'+esc(bits)+'</div>':'')+btn+'<div class="cnt">'+(st.greetings?('وصله '+st.greetings+' سلام النهاردة · '):'')+'كل يوم خريج جديد</div>';}
  function render(){var el=document.getElementById('tk-grad-day');if(el&&pick()){el.className=st.open?'tk-gd':'tk-gd-bar';el.innerHTML=html();}}
  function ensure(){style();var live=document.getElementById('tk-live-home'),el=document.getElementById('tk-grad-day');
    if(!live||!pick()){if(el)el.remove();return;}
    if(!el){el=document.createElement('section');el.id='tk-grad-day';el.className='tk-gd-bar';el.innerHTML=html();}
    if(el.previousElementSibling!==live)live.after(el);}
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-tk-salam]');
    if(b&&!st.sent){var c=cur(),g=pick();if(!c||!g)return;st.sent=true;st.greetings++;render();
      localStorage.setItem('tk_salam_'+dayKey,'1');var d=db();if(!d)return;
      var id=dayKey+'_'+String(c.email).replace(/[^a-z0-9@._-]/gi,'_')+'_'+String(g.email).replace(/[^a-z0-9@._-]/gi,'_');
      d.collection('live_greetings').doc(id).set({day:dayKey,fromEmail:c.email||'',fromName:c.name||'',toEmail:g.email||'',toName:g.name||'',createdAt:Date.now()}).catch(function(){});
      d.collection('notifications').add({toEmail:g.email||'',fromEmail:c.email||'',fromName:c.name||'',type:'salam',text:(c.name||'خريج')+' بعتلك سلام 👋 وانت خريج اليوم 👑',read:false,createdAt:Date.now()}).catch(function(){});
      return;}
    if(e.target.closest&&e.target.closest('#tk-grad-day')){st.open=!st.open;render();}});
  function subscribe(){var d=db();if(!d){setTimeout(subscribe,1500);return;}
    st.sent=localStorage.getItem('tk_salam_'+dayKey)==='1';
    d.collection('users').onSnapshot(function(s){st.users=s.docs.map(function(x){return x.data();});ensure();render();},function(){});
    d.collection('live_greetings').where('day','==',dayKey).onSnapshot(function(s){var g=pick(),n=0,c=cur();
      s.forEach(function(x){var v=x.data();if(g&&v.toEmail===g.email)n++;if(c&&v.fromEmail===c.email)st.sent=true;});
      st.greetings=n;render();},function(){});}
  function start(){ensure();subscribe();setInterval(ensure,2500);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

// ===== إشعارات التعليق والإعجاب (زي فيسبوك) =====
(function(){
  'use strict';
  if(window.__tkPostNotif) return; window.__tkPostNotif=true;
  function cur(){try{return JSON.parse(localStorage.getItem('tk_cur')||'null');}catch(e){return null;}}
  function db(){try{return window.firebase&&firebase.firestore?firebase.firestore():null;}catch(e){return null;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function clean(s){return String(s||'').replace(/[^a-z0-9@._-]/gi,'_');}
  var users=[], posts={}, firstComments=true, firstPosts=true, firstMine=true;
  function emailOf(x){
    if(!x) return '';
    var e=x.email||x.authorEmail||x.userEmail||x.ownerEmail||x.createdByEmail||'';
    if(e) return e;
    var nm=String(x.author||x.name||x.userName||x.authorName||'').trim();
    if(nm){ var u=users.find(function(u){return String(u.name||'').trim()===nm;}); if(u) return u.email||''; }
    return '';
  }
  function nameOf(x){ return (x&&(x.author||x.name||x.userName||x.authorName))||'خريج'; }
  function send(id,toEmail,from,type,text){
    var d=db(); if(!d||!toEmail) return;
    if(from && String(from.email||'')===String(toEmail)) return;
    d.collection('notifications').doc(id).set({toEmail:toEmail,fromEmail:(from&&from.email)||'',fromName:nameOf(from),type:type,text:text,read:false,createdAt:Date.now()},{merge:true}).catch(function(){});
  }
  function toast(text){
    var old=document.getElementById('tk-toast'); if(old) old.remove();
    var el=document.createElement('div'); el.id='tk-toast';
    el.style.cssText='position:fixed;top:14px;left:12px;right:12px;z-index:99999;background:linear-gradient(135deg,#1c1608,#12100a);border:1px solid rgba(245,158,11,.7);color:#fff;border-radius:16px;padding:13px 15px;font-family:Tajawal,sans-serif;font-size:14px;font-weight:800;box-shadow:0 10px 30px rgba(0,0,0,.5);direction:rtl';
    el.innerHTML='🔔 '+esc(text);
    document.body.appendChild(el);
    setTimeout(function(){ if(el.parentElement) el.remove(); },6000);
    el.onclick=function(){ el.remove(); };
  }
  function likesList(p){
    var l=p&&(p.likes||p.likedBy||p.reactions);
    if(Array.isArray(l)) return l.map(function(x){return typeof x==='string'?x:(x&&(x.email||x.name))||'';}).filter(Boolean);
    if(l&&typeof l==='object') return Object.keys(l);
    return null;
  }
  function subscribe(){
    var d=db(); if(!d){ setTimeout(subscribe,1500); return; }
    d.collection('users').onSnapshot(function(s){ users=s.docs.map(function(x){return x.data();}); },function(){});
    d.collection('posts').orderBy('createdAt','desc').limit(20).onSnapshot(function(s){
      s.docChanges().forEach(function(ch){
        var p=ch.doc.data(), id=ch.doc.id, old=posts[id];
        var now=likesList(p), before=old?likesList(old):null;
        if(!firstPosts && ch.type==='modified' && now && before){
          now.forEach(function(who){
            if(before.indexOf(who)>-1) return;
            var liker=users.find(function(u){return u.email===who||u.name===who;})||{email:(who.indexOf('@')>-1?who:''),name:who};
            send('like_'+clean(id)+'_'+clean(who), emailOf(p), liker, 'like', nameOf(liker)+' عمل إعجاب ❤️ على منشورك');
          });
        }
        posts[id]=p;
      });
      firstPosts=false;
    },function(){});
    d.collection('post_comments').orderBy('createdAt','desc').limit(30).onSnapshot(function(s){
      if(firstComments){ firstComments=false; return; }
      s.docChanges().forEach(function(ch){
        if(ch.type!=='added') return;
        var c=ch.doc.data();
        var post=posts[c.postId||c.post_id||c.pid]||null;
        var to=post?emailOf(post):(c.postAuthorEmail||c.toEmail||'');
        var from={email:emailOf(c),name:nameOf(c)};
        send('comment_'+clean(ch.doc.id), to, from, 'comment', nameOf(c)+' علّق 💬 على منشورك'+((c.text||c.content)?(': "'+String(c.text||c.content).slice(0,60)+'"'):''));
      });
    },function(){});
    var me=cur();
    if(me&&me.email){
      d.collection('notifications').where('toEmail','==',me.email).onSnapshot(function(s){
        if(firstMine){ firstMine=false; return; }
        s.docChanges().forEach(function(ch){
          if(ch.type!=='added') return;
          var n=ch.doc.data(); if(!n.text) return;
          toast(n.text);
          try{ if(window.Notification&&Notification.permission==='granted') new Notification('تكنو خريج 🎓',{body:n.text}); }catch(e){}
        });
      },function(){});
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',subscribe); else subscribe();
})();

// ===== مراية المستقبل =====
(function(){
  'use strict';
  if(window.__tkFuture) return; window.__tkFuture=true;
  function cur(){try{return JSON.parse(localStorage.getItem('tk_cur')||'null');}catch(e){return null;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hash(str){var h=0;str=String(str||'');for(var i=0;i<str.length;i++){h=((h<<5)-h+str.charCodeAt(i))|0;}return Math.abs(h);}
  var MSGS=[
    'بعد 5 سنين من النهاردة، مش هتبقى نفس الخريج اللي بدأ من الصفر. هتبني اسمك في مجالك، وتبقى الشخص اللي الخريجين الجداد في {city} بييجوا يسألوه: <b>بدأت ازاي؟</b><br>السر مكانش الحظ، السر إنك بدأت النهاردة وكملت.',
    'سنة {yr} هتبص وراك وتضحك. هتفتكر الأيام اللي كنت تايه فيها ومش عارف تبدأ منين، وهتلاقي نفسك وصلت لمكان كنت شايفه بعيد. الخريجين الجداد في {city} هيشاوروا عليك ويقولوا: <b>هو ده اللي كمل وماوقفش.</b>',
    'بعد 5 سنين، اسمك هيتقال في {city} كمثال للخريج اللي عمل نفسه بنفسه. مش عشان الطريق كان سهل، عشان كل مرة وقعت فيها قمت وكملت. <b>والبداية كانت النهاردة.</b>',
    'في {yr} هتكون شغال في مكان يليق بتعبك، وهتفتكر إن أول خطوة كانت أصعب خطوة. الناس هتسألك عن السر، وإجابتك هتبقى بسيطة: <b>بدأت بدري، وماستنيتش الظروف تبقى مثالية.</b>',
    'بعد 5 سنين من النهاردة، هتبقى انت اللي بيساعد الخريجين الجداد في {city} وبيطمنهم. هتقولهم اللي كان نفسك تسمعه وانت مكانهم: <b>التوهان ده طبيعي، بس ماتقفش مكانك.</b>',
    'سنة {yr} مش هتكون مجرد خريج بيدور على فرصة، هتكون صاحب خبرة واسم معروف في مجالك. كل مهارة اتعلمتها وكل محاولة فشلت كانت بتبنيك. <b>وكله بدأ من قرار واحد النهاردة.</b>',
    'بعد 5 سنين، هتقابل نفسك القديمة في خيالك وتقولها: شفتي؟ كنا فاكرينها مستحيلة. هتكون وصلت، وبقيت فخر لأهلك ولنفسك قبل أي حد. <b>السر إنك ماستسلمتش.</b>',
    'في {yr} هتكون القصة اللي الخريجين في {city} بيحكوها لبعض عشان يتشجعوا. مش قصة حظ، قصة واحد بدأ بإمكانيات بسيطة وفضل يطور نفسه لحد ما الفرص بقت هي اللي بتدور عليه. <b>وانت عارف بدأت امتى؟ النهاردة.</b>',
    'بعد 5 سنين من النهاردة، شغلك هيتكلم عنك قبل ما تتكلم. هتبقى واثق، ثابت، وعارف قيمتك. وهتفتكر إن النسخة اللي وصلت دي اتبنت في الأيام اللي محدش كان شايف تعبك فيها. <b>كمل، انت على الطريق.</b>',
    'سنة {yr} هتحقق حلم كان شكله كبير عليك النهاردة. هتشتغل، هتكبر، وهتفتح باب لغيرك كمان. الخريجين الجداد في {city} هيسألوك: <b>عملتها ازاي؟</b> وهتبتسم، عشان الإجابة بدأت من هنا.'
  ];
  function hash(str){var h=0;str=String(str||'');for(var i=0;i<str.length;i++){h=((h<<5)-h+str.charCodeAt(i))|0;}return Math.abs(h);}
  var MSGS=[
    'بعد 5 سنين من النهاردة، مش هتبقى نفس الخريج اللي بدأ من الصفر. هتبني اسمك في مجالك، وتبقى الشخص اللي الخريجين الجداد في {city} بييجوا يسألوه: <b>بدأت ازاي؟</b><br>السر مكانش الحظ، السر إنك بدأت النهاردة وكملت.',
    'سنة {yr} هتبص وراك وتضحك. هتفتكر الأيام اللي كنت تايه فيها ومش عارف تبدأ منين، وهتلاقي نفسك وصلت لمكان كنت شايفه بعيد. الخريجين الجداد في {city} هيشاوروا عليك ويقولوا: <b>هو ده اللي كمل وماوقفش.</b>',
    'بعد 5 سنين، اسمك هيتقال في {city} كمثال للخريج اللي عمل نفسه بنفسه. مش عشان الطريق كان سهل، عشان كل مرة وقعت فيها قمت وكملت. <b>والبداية كانت النهاردة.</b>',
    'في {yr} هتكون شغال في مكان يليق بتعبك، وهتفتكر إن أول خطوة كانت أصعب خطوة. الناس هتسألك عن السر، وإجابتك هتبقى بسيطة: <b>بدأت بدري، وماستنيتش الظروف تبقى مثالية.</b>',
    'بعد 5 سنين من النهاردة، هتبقى انت اللي بيساعد الخريجين الجداد في {city} وبيطمنهم. هتقولهم اللي كان نفسك تسمعه وانت مكانهم: <b>التوهان ده طبيعي، بس ماتقفش مكانك.</b>',
    'سنة {yr} مش هتكون مجرد خريج بيدور على فرصة، هتكون صاحب خبرة واسم معروف في مجالك. كل مهارة اتعلمتها وكل محاولة فشلت كانت بتبنيك. <b>وكله بدأ من قرار واحد النهاردة.</b>',
    'بعد 5 سنين، هتقابل نفسك القديمة في خيالك وتقولها: شفتي؟ كنا فاكرينها مستحيلة. هتكون وصلت، وبقيت فخر لأهلك ولنفسك قبل أي حد. <b>السر إنك ماستسلمتش.</b>',
    'في {yr} هتكون القصة اللي الخريجين في {city} بيحكوها لبعض عشان يتشجعوا. مش قصة حظ، قصة واحد بدأ بإمكانيات بسيطة وفضل يطور نفسه لحد ما الفرص بقت هي اللي بتدور عليه. <b>وانت عارف بدأت امتى؟ النهاردة.</b>',
    'بعد 5 سنين من النهاردة، شغلك هيتكلم عنك قبل ما تتكلم. هتبقى واثق، ثابت، وعارف قيمتك. وهتفتكر إن النسخة اللي وصلت دي اتبنت في الأيام اللي محدش كان شايف تعبك فيها. <b>كمل، انت على الطريق.</b>',
    'سنة {yr} هتحقق حلم كان شكله كبير عليك النهاردة. هتشتغل، هتكبر، وهتفتح باب لغيرك كمان. الخريجين الجداد في {city} هيسألوك: <b>عملتها ازاي؟</b> وهتبتسم، عشان الإجابة بدأت من هنا.'
  ];
  function ensure(){
    var gd=document.getElementById('tk-grad-day'); if(!gd) return;
    var el=document.getElementById('tk-future');
    if(!el){
      el=document.createElement('section'); el.id='tk-future';
      el.style.cssText='margin:0 12px 12px;padding:15px;border-radius:20px;background:linear-gradient(135deg,#2e1065,#4c1d95);border:1px solid rgba(167,139,250,.6);color:#fff;font-family:Tajawal,sans-serif;text-align:center;cursor:pointer;box-shadow:0 0 24px rgba(124,58,237,.35)';
      el.innerHTML='<div style="font-size:26px">🔮</div><div style="font-size:17px;font-weight:900">شوف مستقبلك بعد 5 سنين</div><div style="font-size:11.5px;color:#ddd6fe;margin-top:3px">دوس هنا واكتشف صورتك سنة '+(new Date().getFullYear()+5)+'</div>';
      el.onclick=open;
    }
    if(el.previousElementSibling!==gd) gd.after(el);
  }
  function open(){
    var c=cur()||{}, name=c.name||'خريج', city=c.city||'مصر', yr=new Date().getFullYear()+5;
    var spec=c.specialization||c.major||c.department||c.spec||'';
    var gy=c.gradYear||c.graduationYear||c.graduation_year||c.year||'';
    var MSGS=[
    'بعد 5 سنين من النهاردة، مش هتبقى نفس الخريج اللي بدأ من الصفر. هتبني اسمك في مجالك، وتبقى الشخص اللي الخريجين الجداد في {city} بييجوا يسألوه: <b>بدأت ازاي؟</b><br>السر مكانش الحظ، السر إنك بدأت النهاردة وكملت.',
    'سنة {yr} هتبص وراك وتضحك. هتفتكر الأيام اللي كنت تايه فيها ومش عارف تبدأ منين، وهتلاقي نفسك وصلت لمكان كنت شايفه بعيد. الخريجين الجداد في {city} هيشاوروا عليك ويقولوا: <b>هو ده اللي كمل وماوقفش.</b>',
    'بعد 5 سنين، اسمك هيتقال في {city} كمثال للخريج اللي عمل نفسه بنفسه. مش عشان الطريق كان سهل، عشان كل مرة وقعت فيها قمت وكملت. <b>والبداية كانت النهاردة.</b>',
    'في {yr} هتكون شغال في مكان يليق بتعبك، وهتفتكر إن أول خطوة كانت أصعب خطوة. الناس هتسألك عن السر، وإجابتك هتبقى بسيطة: <b>بدأت بدري، وماستنيتش الظروف تبقى مثالية.</b>',
    'بعد 5 سنين من النهاردة، هتبقى انت اللي بيساعد الخريجين الجداد في {city} وبيطمنهم. هتقولهم اللي كان نفسك تسمعه وانت مكانهم: <b>التوهان ده طبيعي، بس ماتقفش مكانك.</b>',
    'سنة {yr} مش هتكون مجرد خريج بيدور على فرصة، هتكون صاحب خبرة واسم معروف في مجالك. كل مهارة اتعلمتها وكل محاولة فشلت كانت بتبنيك. <b>وكله بدأ من قرار واحد النهاردة.</b>',
    'بعد 5 سنين، هتقابل نفسك القديمة في خيالك وتقولها: شفتي؟ كنا فاكرينها مستحيلة. هتكون وصلت، وبقيت فخر لأهلك ولنفسك قبل أي حد. <b>السر إنك ماستسلمتش.</b>',
    'في {yr} هتكون القصة اللي الخريجين في {city} بيحكوها لبعض عشان يتشجعوا. مش قصة حظ، قصة واحد بدأ بإمكانيات بسيطة وفضل يطور نفسه لحد ما الفرص بقت هي اللي بتدور عليه. <b>وانت عارف بدأت امتى؟ النهاردة.</b>',
    'بعد 5 سنين من النهاردة، شغلك هيتكلم عنك قبل ما تتكلم. هتبقى واثق، ثابت، وعارف قيمتك. وهتفتكر إن النسخة اللي وصلت دي اتبنت في الأيام اللي محدش كان شايف تعبك فيها. <b>كمل، انت على الطريق.</b>',
    'سنة {yr} هتحقق حلم كان شكله كبير عليك النهاردة. هتشتغل، هتكبر، وهتفتح باب لغيرك كمان. الخريجين الجداد في {city} هيسألوك: <b>عملتها ازاي؟</b> وهتبتسم، عشان الإجابة بدأت من هنا.'];
    var seed=String(c.email||'')+'|'+name, h=0; for(var i=0;i<seed.length;i++){h=((h<<5)-h+seed.charCodeAt(i))|0;}
    var body=MSGS[Math.abs(h)%MSGS.length].replace(/\{city\}/g,esc(city)).replace(/\{yr\}/g,yr);
    var sub='مراية المستقبل · سنة '+yr+(spec?' · '+esc(spec):'')+(gy?' · دفعة '+esc(gy):'');
    var plain=body.replace(/<br>/g,'\n').replace(/<[^>]+>/g,'');
    var old=document.getElementById('tk-future-modal'); if(old) old.remove();
    var m=document.createElement('div'); m.id='tk-future-modal';
    m.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:Tajawal,sans-serif';
    var text='🔮 أنا '+name+'، ودي صورتي سنة '+yr+'\n'+plain+'\n#تكنو_خريج #مستقبلي_بعد_5_سنين';
    m.innerHTML='<div style="max-width:420px;width:100%;background:linear-gradient(160deg,#1e1b4b,#111827);border:1px solid rgba(167,139,250,.7);border-radius:24px;padding:22px;color:#fff;text-align:center">'
      +'<div style="font-size:44px">🔮</div>'
      +'<div style="font-size:13px;color:#c4b5fd;font-weight:900">'+sub+'</div>'
      +'<div style="font-size:21px;font-weight:900;margin:8px 0">'+esc(name)+'</div>'
      +'<p style="font-size:14.5px;line-height:1.9;color:#e5e7eb">'+body+'</p>'
      +'<button id="tk-future-share" style="width:100%;border:0;cursor:pointer;padding:13px;border-radius:14px;font-family:inherit;font-weight:900;font-size:15px;color:#fff;background:linear-gradient(135deg,#7c3aed,#2563eb)">شارك مستقبلك 🚀</button>'
      +'<button id="tk-future-close" style="width:100%;margin-top:8px;border:1px solid rgba(255,255,255,.25);cursor:pointer;padding:11px;border-radius:14px;font-family:inherit;font-weight:900;color:#fff;background:transparent">اقفل</button></div>';
    document.body.appendChild(m);
    m.querySelector('#tk-future-close').onclick=function(){m.remove();};
    m.onclick=function(e){if(e.target===m)m.remove();};
    m.querySelector('#tk-future-share').onclick=function(){
      if(navigator.share){navigator.share({title:'مستقبلي بعد 5 سنين',text:text,url:location.href}).catch(function(){});}
      else if(navigator.clipboard){navigator.clipboard.writeText(text+'\n'+location.href);this.textContent='اتنسخ ✅ الصقه في منشور';}
    };
  }
  setInterval(ensure,1000); ensure();
})();
