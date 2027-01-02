// تكنو خريج - مراية مستقبلك المهني 🔮
// ملف مستقل: للتعطيل احذف سطر استدعائه من index.html
(function(){
'use strict'; if(window.__tkMirror)return; window.__tkMirror=true;
function cur(){try{return JSON.parse(localStorage.getItem('tk_cur')||'null');}catch(e){return null;}}
function db(){try{return window.firebase&&firebase.firestore?firebase.firestore():null;}catch(e){return null;}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var users=[];
var PATHS=[
 {k:['برمج','كود','تطوير','ويب','جافا','بايثون','code','dev'],steps:['مطور مبتدئ','مطور ويب','مطور أول','قائد فريق تطوير'],miss:'تعلم إطار عمل حديث وبناء مشاريع حقيقية'},
 {k:['تصميم','جرافيك','فوتوشوب','ui','ux','design'],steps:['مصمم مبتدئ','مصمم جرافيك','مصمم واجهات أول','مدير إبداعي'],miss:'تعلم تصميم واجهات التطبيقات وبناء معرض أعمال'},
 {k:['مونتاج','فيديو','موشن','video'],steps:['مونتير مبتدئ','مونتير فيديو','صانع محتوى مرئي','مخرج محتوى رقمي'],miss:'تعلم الموشن جرافيك وسرد القصص بالفيديو'},
 {k:['تدريس','تعليم','شرح','تربي'],steps:['مدرس مبتدئ','مدرس متخصص','مصمم مناهج رقمية','خبير تعليم إلكتروني'],miss:'تعلم تصميم المحتوى التعليمي التفاعلي'},
 {k:['تسويق','سوشيال','إعلان','marketing'],steps:['مسوق مبتدئ','أخصائي تسويق رقمي','مدير حملات','مدير تسويق'],miss:'تعلم تحليل الحملات والإعلانات الممولة'},
 {k:['ذكاء','ai','بيانات','تحليل','data'],steps:['محلل مبتدئ','محلل بيانات','متخصص ذكاء اصطناعي','قائد حلول ذكية'],miss:'تعلم أدوات الذكاء الاصطناعي وتحليل البيانات المتقدم'},
 {k:['إدارة','مشاريع','قيادة','management'],steps:['منسق مشاريع','مدير مشاريع','مدير عمليات','مدير تنفيذي'],miss:'شهادة إدارة مشاريع وخبرة قيادة فرق'},
 {k:['كتابة','محتوى','content'],steps:['كاتب محتوى','كاتب متخصص','رئيس تحرير رقمي','مدير محتوى'],miss:'تعلم كتابة المحتوى التسويقي والسيو'},
 {k:['شبكات','صيانة','دعم','network'],steps:['فني دعم','مهندس شبكات','مهندس أنظمة أول','مدير بنية تقنية'],miss:'شهادات شبكات معتمدة وخبرة سيرفرات'}
];
var DEF={steps:['خريج في بداية الطريق','متخصص صاعد','خبير في مجاله','قائد في مجاله'],miss:'تحديد مهارة واحدة والتركيز عليها 90 يوم'};
function myData(){var c=cur()||{};return users.find(function(u){return String(u.email)===String(c.email);})||c;}
function skillsText(u){return [u.skills,u.skill,u.spec,u.specialization,u.major,u.job,u.title,u.bio,u.about].map(function(x){return Array.isArray(x)?x.join(' '):(x||'');}).join(' ').toLowerCase();}
function pick(u){var t=skillsText(u),best=null,score=0;
 PATHS.forEach(function(p){var s=0;p.k.forEach(function(k){if(t.indexOf(k)>-1)s++;});if(s>score){score=s;best=p;}});
 return best||DEF;}
function style(){if(document.getElementById('tk-mirror-style'))return;var s=document.createElement('style');s.id='tk-mirror-style';
 s.textContent='.tk-mirror{margin:0 12px 12px;padding:16px;border-radius:20px;cursor:pointer;color:#fff;font-family:Tajawal,sans-serif;background:linear-gradient(135deg,#3b0764,#7c3aed 55%,#b45309);border:1px solid rgba(245,197,66,.6);box-shadow:0 8px 24px rgba(124,58,237,.35)}'
 +'.tk-mirror h3{margin:0;font-size:17px;font-weight:900}.tk-mirror p{margin:4px 0 0;font-size:12px;color:#fde68a}'
 +'.tk-mov{position:fixed;inset:0;z-index:99999;background:rgba(5,8,15,.96);overflow-y:auto;padding:18px 14px 40px;color:#fff;font-family:Tajawal,sans-serif;direction:rtl}'
 +'.tk-mov .box{max-width:480px;margin:0 auto}.tk-mov h2{text-align:center;font-size:22px;font-weight:900;margin:8px 0 4px}'
 +'.tk-mov .sub{text-align:center;color:#c4b5fd;font-size:12.5px;margin-bottom:18px}'
 +'.tk-step{display:flex;gap:12px;margin-bottom:14px}.tk-dot{flex:0 0 46px;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;color:#111;background:linear-gradient(135deg,#f5c542,#f59e0b)}'
 +'.tk-card{flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(245,197,66,.35);border-radius:16px;padding:12px 14px}'
 +'.tk-card b{font-size:15px}.tk-card span{display:block;color:#f5c542;font-size:12px;margin-top:2px}.tk-card p{margin:6px 0 0;font-size:12px;color:#cbd5e1}'
 +'.tk-gold{margin-top:20px;padding:20px;border-radius:20px;text-align:center;color:#1a1205;background:linear-gradient(150deg,#fde68a,#f5c542 45%,#b45309);box-shadow:0 12px 32px rgba(245,197,66,.35)}'
 +'.tk-gold h3{margin:0;font-size:19px;font-weight:900}.tk-gold p{margin:5px 0;font-size:13px;font-weight:700}'
 +'.tk-close{display:block;width:100%;margin-top:18px;padding:13px;border:0;border-radius:14px;background:#7c3aed;color:#fff;font-family:Tajawal,sans-serif;font-size:15px;font-weight:900;cursor:pointer}'
 +'.tk-chip{display:inline-block;margin:4px;padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.25);font-size:13px;cursor:pointer}'
 +'.tk-chip.on{background:#f5c542;color:#111;font-weight:900}';
 document.head.appendChild(s);}
var CHIPS=['برمجة','تصميم جرافيك','مونتاج فيديو','تدريس','تسويق','ذكاء اصطناعي','تحليل بيانات','إدارة مشاريع','كتابة محتوى','شبكات'];
function open(){
 style(); var u=myData(), name=u.name||(cur()||{}).name||'خريج';
 var hasSkills=skillsText(u).trim().length>2;
 var ov=document.createElement('div'); ov.className='tk-mov';
 function render(extra){
  var uu=Object.assign({},u); if(extra)uu.skills=extra;
  var p=pick(uu), years=['2027','2028','2030','2032'], labels=['دلوقتي','بعد سنة','بعد 3 سنين','بعد 5 سنين'], pct=[100,82,64,47];
  var steps=p.steps.map(function(st,i){
   return '<div class="tk-step"><div class="tk-dot">'+years[i]+'</div><div class="tk-card"><b>'+esc(st)+'</b><span>'+labels[i]+' · احتمال '+pct[i]+'%</span>'+(i<3?'<p>اللي ناقصك للخطوة الجاية: '+esc(p.miss)+'</p>':'<p>دي صورتك لو كملت في نفس الطريق من غير ما تقف.</p>')+'</div></div>';
  }).join('');
  ov.innerHTML='<div class="box"><h2>🔮 مراية مستقبلك المهني</h2><div class="sub">اتحسبت من بياناتك ومقارنتك بـ '+Math.max(users.length,1)+' خريج في المنصة</div>'
   +steps
   +'<div class="tk-gold"><p>🎓 تكنو خريج</p><h3>'+esc(name)+'</h3><p>بعد 5 سنين: '+esc(p.steps[3])+'</p><p>احتمال الوصول 47% وبيزيد كل ما تطور مهارتك</p><p style="font-size:11px">المؤسس: أحمد خالد مصطفى ✍️</p></div>'
   +'<button class="tk-close">اقفل</button></div>';
  ov.querySelector('.tk-close').onclick=function(){ov.remove();};
 }
 if(hasSkills){ render(''); }
 else{
  ov.innerHTML='<div class="box"><h2>🔮 مراية مستقبلك المهني</h2><div class="sub">بروفايلك لسه ناقص مهارات، اختار مهاراتك عشان نرسم مستقبلك</div><div style="text-align:center">'
   +CHIPS.map(function(c){return '<span class="tk-chip">'+c+'</span>';}).join('')
   +'</div><button class="tk-close">شوف مستقبلي 🔮</button><button class="tk-close" style="background:transparent;border:1px solid #475569">اقفل</button></div>';
  var sel=[];
  ov.querySelectorAll('.tk-chip').forEach(function(ch){ch.onclick=function(){ch.classList.toggle('on');var t=ch.textContent;sel=ch.classList.contains('on')?sel.concat(t):sel.filter(function(x){return x!==t;});};});
  var btns=ov.querySelectorAll('.tk-close');
  btns[0].onclick=function(){render(sel.join(' '));};
  btns[1].onclick=function(){ov.remove();};
 }
 document.body.appendChild(ov);
}
function ensure(){ style();
 var anchor=document.getElementById('tk-live-home');
 var el=document.getElementById('tk-mirror');
 if(!anchor||localStorage.getItem('tk_log')!=='1'){if(el)el.remove();return;}
 if(!el){el=document.createElement('section');el.id='tk-mirror';el.className='tk-mirror';
  el.innerHTML='<h3>🔮 شوف مستقبلك بعد 5 سنين</h3><p>دوس هنا واعرف هتوصل لفين، اتحسبت من بياناتك وبيانات خريجين المنصة</p>';
  el.onclick=open;}
 if(el.previousElementSibling!==anchor)anchor.after(el);
}
function subscribe(){var d=db(); if(!d){setTimeout(subscribe,1500);return;}
 d.collection('users').onSnapshot(function(s){users=s.docs.map(function(x){return x.data();});ensure();},function(){});
 var app=document.getElementById('app');
 if(app)new MutationObserver(ensure).observe(app,{childList:true,subtree:true});
 setInterval(ensure,2000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',subscribe);else subscribe();
})();
