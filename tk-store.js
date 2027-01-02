// تكنو خريج - المتجر الافتراضي v1
// ملف مستقل: لا يعدل أي كود موجود. للتعطيل احذف سطر استدعائه من index.html
(function(){
'use strict';
if(window.__tkStore) return; window.__tkStore=true;

var ITEMS=[
 {id:'frame_gold',cat:'frame',name:'إطار دهبي',price:300,icon:'🟡',css:'0 0 0 3px #f59e0b,0 0 18px #f59e0b'},
 {id:'frame_fire',cat:'frame',name:'إطار ناري',price:500,icon:'🔥',css:'0 0 0 3px #ef4444,0 0 20px #f97316'},
 {id:'frame_neon',cat:'frame',name:'إطار نيون',price:400,icon:'💜',css:'0 0 0 3px #a855f7,0 0 20px #22d3ee'},
 {id:'frame_grad',cat:'frame',name:'إطار التخرج',price:250,icon:'🎓',css:'0 0 0 3px #22c55e,0 0 16px #22c55e'},
 {id:'badge_star',cat:'badge',name:'نجم المنصة',price:200,icon:'⭐',val:'⭐'},
 {id:'badge_king',cat:'badge',name:'الأسطورة',price:1000,icon:'👑',val:'👑'},
 {id:'badge_fire',cat:'badge',name:'الأكثر تفاعلًا',price:350,icon:'🔥',val:'🔥'},
 {id:'badge_diamond',cat:'badge',name:'العضو الماسي',price:800,icon:'💎',val:'💎'},
 {id:'color_gold',cat:'color',name:'اسم دهبي',price:150,icon:'🟡',val:'#fbbf24'},
 {id:'color_red',cat:'color',name:'اسم ناري',price:150,icon:'🔴',val:'#f87171'},
 {id:'color_purple',cat:'color',name:'اسم بنفسجي',price:150,icon:'🟣',val:'#c084fc'},
 {id:'color_green',cat:'color',name:'اسم نيون',price:150,icon:'🟢',val:'#4ade80'},
 {id:'title_gold',cat:'title',name:'الخريج الذهبي',price:200,icon:'🏅',val:'الخريج الذهبي'},
 {id:'title_creator',cat:'title',name:'صانع المحتوى',price:250,icon:'🎬',val:'صانع المحتوى'},
 {id:'title_king',cat:'title',name:'ملك التفاعل',price:300,icon:'⚡',val:'ملك التفاعل'},
 {id:'title_legend',cat:'title',name:'أسطورة الدفعة',price:600,icon:'🌟',val:'أسطورة الدفعة'}
];
var CATS={frame:'🖼️ إطارات الصورة الشخصية',badge:'🏅 شارات جنب الاسم',color:'🎨 ألوان الاسم',title:'👑 ألقاب تحت الاسم'};
var me=null,myRef=null,usersByName={};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function cur(){try{return JSON.parse(localStorage.getItem('tk_cur')||'null');}catch(e){return null;}}
function db(){try{return window.firebase&&firebase.firestore?firebase.firestore():null;}catch(e){return null;}}
function item(id){return ITEMS.find(function(i){return i.id===id;});}
function owned(){return (me&&me.tkOwned)||[];}
function equipped(cat){return me&&me.tkEquip?me.tkEquip[cat]:null;}

function style(){
 if(document.getElementById('tk-store-style'))return;
 var st=document.createElement('style');st.id='tk-store-style';
 st.textContent=[
 '#tk-store-fab{position:fixed;bottom:86px;left:14px;z-index:99990;width:54px;height:54px;border-radius:50%;border:2px solid #f59e0b;background:linear-gradient(135deg,#1c1608,#111827);font-size:24px;cursor:pointer;box-shadow:0 6px 22px rgba(245,158,11,.45)}',
 '#tk-store-card{margin:0 12px 12px;padding:14px;border-radius:20px;background:linear-gradient(135deg,#241a05,#111827);border:1px solid rgba(245,158,11,.55);color:#fff;font-family:Tajawal,sans-serif;display:flex;align-items:center;gap:11px;cursor:pointer}',
 '#tk-store-modal{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.88);overflow-y:auto;padding:16px 12px 40px;direction:rtl;font-family:Tajawal,sans-serif;color:#fff}',
 '.tks-box{max-width:520px;margin:0 auto}',
 '.tks-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}',
 '.tks-bal{background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#111;font-weight:900;border-radius:99px;padding:7px 14px;font-size:14px}',
 '.tks-profile{background:linear-gradient(160deg,#131c2b,#0d1420);border:1px solid rgba(245,158,11,.4);border-radius:20px;padding:18px;text-align:center;margin-bottom:16px}',
 '.tks-ava{width:84px;height:84px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:900;color:#111;background:linear-gradient(135deg,#f59e0b,#fde68a);overflow:hidden}',
 '.tks-ava img{width:100%;height:100%;object-fit:cover}',
 '.tks-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px}',
 '.tks-item{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:13px;text-align:center}',
 '.tks-item .ic{font-size:30px}.tks-item .nm{font-weight:900;font-size:14px;margin:5px 0 2px}.tks-item .pr{color:#fbbf24;font-size:12px;font-weight:900;margin-bottom:9px}',
 '.tks-item button{width:100%;border:0;cursor:pointer;padding:10px;border-radius:11px;font-family:inherit;font-weight:900;font-size:13px;color:#111;background:linear-gradient(135deg,#f59e0b,#fbbf24)}',
 '.tks-item button.eq{background:#22c55e;color:#fff}.tks-item button.own{background:rgba(255,255,255,.14);color:#fff}',
 '.tks-cat{font-size:16px;font-weight:900;margin:4px 2px 10px}'
 ].join('');
 document.head.appendChild(st);
}

function profileHTML(){
 var c=cur()||{},u=me||c;
 var fr=item(equipped('frame')),bd=item(equipped('badge')),cl=item(equipped('color')),tt=item(equipped('title'));
 var pic=u.pic||c.pic||'';
 return '<div class="tks-ava" style="'+(fr?'box-shadow:'+fr.css:'')+'">'+(pic?'<img src="'+esc(pic)+'">':'🎓')+'</div>'
 +'<div style="font-size:20px;font-weight:900;margin-top:9px;'+(cl?'color:'+cl.val:'')+'">'+esc(u.name||c.name||'خريج')+(bd?' '+bd.val:'')+'</div>'
 +(tt?'<div style="color:#fbbf24;font-size:12.5px;font-weight:900;margin-top:3px">'+esc(tt.val)+'</div>':'');
}

function renderStore(){
 var m=document.getElementById('tk-store-modal');if(!m)return;
 var pts=(me&&Number(me.points))||0;
 var html='<div class="tks-box"><div class="tks-head"><div style="font-size:20px;font-weight:900">🛍️ متجر تكنو خريج</div>'
 +'<button id="tks-close" style="border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;border-radius:11px;padding:8px 14px;font-family:inherit;font-weight:900;cursor:pointer">اقفل ✕</button></div>'
 +'<div style="margin-bottom:12px"><span class="tks-bal">⭐ رصيدك: '+pts+' نقطة</span></div>'
 +'<div class="tks-profile" id="tks-profile">'+profileHTML()+'</div><div id="tks-msg" style="text-align:center;font-weight:900;color:#f87171;min-height:20px;margin-bottom:8px"></div>';
 Object.keys(CATS).forEach(function(cat){
  html+='<div class="tks-cat">'+CATS[cat]+'</div><div class="tks-grid">';
  ITEMS.filter(function(i){return i.cat===cat;}).forEach(function(i){
   var isOwn=owned().indexOf(i.id)>-1,isEq=equipped(cat)===i.id;
   var label=isEq?'مفعّل دلوقتي ✓':(isOwn?'فعّلها':'اشتري بـ '+i.price+' ⭐');
   html+='<div class="tks-item"><div class="ic">'+i.icon+'</div><div class="nm" style="'+(cat==='color'?'color:'+i.val:'')+'">'+esc(i.name)+'</div>'
   +'<div class="pr">'+i.price+' نقطة</div><button data-tks-buy="'+i.id+'" class="'+(isEq?'eq':isOwn?'own':'')+'">'+label+'</button></div>';
  });
  html+='</div>';
 });
 html+='<div style="background:rgba(59,130,246,.1);border:1px solid rgba(59,130,246,.4);border-radius:16px;padding:14px;font-size:13px;line-height:2">'
 +'<b>إزاي تكسب نقاط؟</b><br>📝 نشر منشور · 💬 تعليق · ❓ إجابة سؤال اليوم · 🔥 مشاركة تحدي #أنا_خريج_تكنو</div></div>';
 m.innerHTML=html;m.scrollTop=keepScroll;
 m.querySelector('#tks-close').onclick=function(){m.remove();};
 m.querySelectorAll('[data-tks-buy]').forEach(function(b){b.onclick=function(){buy(b.getAttribute('data-tks-buy'));};});
}

function buy(id){
 var i=item(id);if(!i||!me)return;
 var msg=document.getElementById('tks-msg');
 var isOwn=owned().indexOf(id)>-1;
 var pts=Number(me.points)||0;
 if(!isOwn&&pts<i.price){if(msg)msg.textContent='نقاطك مش كافية 😅 تفاعل أكتر عشان تكسب';return;}
 if(!isOwn){me.points=pts-i.price;me.tkOwned=owned().concat([id]);}
 me.tkEquip=me.tkEquip||{};me.tkEquip[i.cat]=id;
 renderStore();decorate();
 if(myRef){myRef.update({points:me.points,tkOwned:me.tkOwned,tkEquip:me.tkEquip}).catch(function(){});}
}

function openStore(){
 style();
 var old=document.getElementById('tk-store-modal');if(old)old.remove();
 var m=document.createElement('div');m.id='tk-store-modal';document.body.appendChild(m);
 renderStore();
}

function ensure(){
 if(localStorage.getItem('tk_log')!=='1'||!cur())return;
 style();
 if(!document.getElementById('tk-store-fab')){
  var fab=document.createElement('button');fab.id='tk-store-fab';fab.textContent='🛍️';fab.title='متجر تكنو خريج';
  fab.onclick=openStore;document.body.appendChild(fab);
 }
 var ch=document.getElementById('tk-challenge');
 if(ch&&!document.getElementById('tk-store-card')){
  var card=document.createElement('section');card.id='tk-store-card';
  card.innerHTML='<div style="font-size:28px">🛍️</div><div style="flex:1"><div style="font-weight:900;font-size:16px">متجر تكنو خريج</div>'
  +'<div style="font-size:11.5px;color:#cbd5e1">إطارات وشارات وألقاب بنقاط تفاعلك ⭐</div></div><div>‹</div>';
  card.onclick=openStore;ch.after(card);
 }
 decorate();
}

// تزيين البروفايلات والمنشورات: إطار حوالين الصورة وشارة ولون جنب الاسم
var lastDecorate=0;
function decorate(force){
 var now=Date.now();
 if(!force&&now-lastDecorate<3000)return;
 lastDecorate=now;
 var app=document.getElementById('app');if(!app)return;
 var any=false;
 for(var n in usersByName){if(usersByName[n].tkEquip){any=true;break;}}
 if(!any)return;
 app.querySelectorAll('*').forEach(function(el){
  if(el.children.length)return;
  var txt=(el.textContent||'').trim();
  var name=el.dataset.tksName||txt;
  var u=usersByName[name];
  if(!u||!u.tkEquip)return;
  var fr=item(u.tkEquip.frame),bd=item(u.tkEquip.badge),cl=item(u.tkEquip.color);
  if(!fr&&!bd&&!cl)return;
  var sig=(u.tkEquip.frame||'')+'|'+(u.tkEquip.badge||'')+'|'+(u.tkEquip.color||'');
  if(el.dataset.tksSig===sig)return;
  el.dataset.tksName=name;el.dataset.tksSig=sig;
  el.style.color=cl?cl.val:'';
  el.textContent=name+(bd?' '+bd.val:'');
  if(fr){
   var box=el.parentElement;
   for(var k=0;k<5&&box;k++){
    var imgs=box.querySelectorAll('img'),done=false;
    for(var j=0;j<imgs.length;j++){
     var r=imgs[j].getBoundingClientRect();
     if(r.width>0&&r.width<=150&&Math.abs(r.width-r.height)<24){
      imgs[j].style.boxShadow=fr.css;done=true;break;
     }
    }
    if(done)break;
    box=box.parentElement;
   }
  }
 });
}

function subscribe(){
 var d=db(),c=cur();
 if(!d||!c||!c.email){setTimeout(subscribe,1500);return;}
 d.collection('users').onSnapshot(function(s){
  usersByName={};
  s.docs.forEach(function(doc){
   var u=doc.data();
   if(u.name)usersByName[String(u.name).trim()]=u;
   if(String(u.email)===String(c.email)){me=u;myRef=doc.ref;}
  });
  ensure();
  var sig=me?JSON.stringify([me.points,me.tkOwned,me.tkEquip]):'';
  if(document.getElementById('tk-store-modal')&&sig!==subscribe._sig){subscribe._sig=sig;renderStore();}
 },function(){});
}
function start(){ensure();subscribe();setInterval(ensure,2000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
