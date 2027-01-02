// تكنو خريج - تحدي #أنا_خريج_تكنو
// ملف مستقل: لا يعدل أي كود موجود. للتعطيل احذف سطر استدعائه من index.html
(function(){
  'use strict';
  if(window.__tkChallenge) return; window.__tkChallenge=true;
  function cur(){try{return JSON.parse(localStorage.getItem('tk_cur')||'null');}catch(e){return null;}}
  function db(){try{return window.firebase&&firebase.firestore?firebase.firestore():null;}catch(e){return null;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function clean(s){return String(s||'').replace(/[^a-z0-9@._-]/gi,'_');}
  var topName='', topCount=0, myCount=0, loaded=false;

  function recordInvite(){
    try{
      var ref=new URLSearchParams(location.search).get('ref');
      var me=cur(); if(!ref||!me||!me.email) return;
      ref=decodeURIComponent(ref).trim().toLowerCase();
      if(ref===String(me.email).toLowerCase()) return;
      var key='tk_invited_by'; if(localStorage.getItem(key)) return;
      var d=db(); if(!d){setTimeout(recordInvite,2000);return;}
      d.collection('invites').doc(clean(ref)+'_'+clean(me.email)).set({
        toEmail:ref, fromEmail:me.email, fromName:me.name||'', createdAt:Date.now()
      },{merge:true}).then(function(){localStorage.setItem(key,ref);}).catch(function(){});
    }catch(e){}
  }

  function loadCounts(){
    var d=db(); if(!d){setTimeout(loadCounts,2000);return;}
    d.collection('invites').onSnapshot(function(s){
      var counts={}, me=cur();
      s.forEach(function(doc){var v=doc.data(); if(v.toEmail) counts[v.toEmail]=(counts[v.toEmail]||0)+1;});
      myCount=(me&&me.email)?(counts[String(me.email).toLowerCase()]||counts[me.email]||0):0;
      var best='',bestN=0;
      Object.keys(counts).forEach(function(k){if(counts[k]>bestN){bestN=counts[k];best=k;}});
      topCount=bestN;
      if(best){
        d.collection('users').where('email','==',best).limit(1).get().then(function(us){
          topName=us.empty?best:(us.docs[0].data().name||best); loaded=true; ensure(true);
        }).catch(function(){topName=best;loaded=true;ensure(true);});
      }else{topName='';loaded=true;ensure(true);}
    },function(){loaded=true;});
  }

  function cardHTML(){
    var amb=topName?('🏅 سفير الأسبوع: <b>'+esc(topName)+'</b> دعا '+topCount+' خريج'):'🏅 لقب سفير الأسبوع لسه فاضي، ممكن يبقى بتاعك';
    return '<div style="font-size:26px">🏆</div>'
      +'<div style="font-size:17px;font-weight:900">تحدي #أنا_خريج_تكنو</div>'
      +'<div style="font-size:11.5px;color:#fde68a;margin-top:3px">احكي قصتك، وادعو صحابك، واكسب لقب سفير تكنو خريج</div>'
      +'<div style="font-size:11.5px;color:#e5e7eb;margin-top:8px;background:rgba(255,255,255,.07);border-radius:10px;padding:7px 10px">'+amb+(myCount?' · انت دعوت '+myCount:'')+'</div>';
  }

  function ensure(refresh){
    var anchor=document.getElementById('tk-future')||document.getElementById('tk-grad-day');
    if(!anchor) return;
    var el=document.getElementById('tk-challenge');
    if(!el){
      el=document.createElement('section'); el.id='tk-challenge';
      el.style.cssText='margin:0 12px 12px;padding:15px;border-radius:20px;background:linear-gradient(135deg,#451a03,#92400e);border:1px solid rgba(245,158,11,.65);color:#fff;font-family:Tajawal,sans-serif;text-align:center;cursor:pointer;box-shadow:0 0 24px rgba(245,158,11,.3)';
      el.onclick=open;
      anchor.after(el);
      el.innerHTML=cardHTML();
    }else if(refresh){
      el.innerHTML=cardHTML();
      if(el.previousElementSibling!==anchor) anchor.after(el);
    }
  }

  function storyText(c){
    var name=c.name||'خريج', city=c.city||'مصر';
    var gy=c.gradYear||c.graduationYear||c.graduation_year||c.year||'';
    var spec=c.specialization||c.major||c.department||c.spec||'';
    return 'أنا '+name+' 🎓 خريج'+(spec?' '+spec:'')+(gy?' دفعة '+gy:'')+' من '+city+'.\n'
      +'انضميت لمنصة تكنو خريج اللي أسسها أحمد خالد مصطفى عشان تجمعنا كلنا كخريجين في مكان واحد، نساعد بعض ونكبر مع بعض.\n'
      +'لو انت خريج، مكانك معانا 👇\n#أنا_خريج_تكنو #تكنو_خريج';
  }
  function inviteLink(c){
    var base=location.origin+location.pathname;
    return base+'?ref='+encodeURIComponent(String(c.email||'').toLowerCase());
  }

  function open(){
    var c=cur()||{};
    var story=storyText(c), link=inviteLink(c);
    var old=document.getElementById('tk-challenge-modal'); if(old) old.remove();
    var m=document.createElement('div'); m.id='tk-challenge-modal';
    m.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:Tajawal,sans-serif';
    m.innerHTML='<div style="max-width:420px;width:100%;max-height:90vh;overflow:auto;background:linear-gradient(160deg,#1c1005,#111827);border:1px solid rgba(245,158,11,.7);border-radius:24px;padding:22px;color:#fff;text-align:center">'
      +'<div style="font-size:44px">🏆</div>'
      +'<div style="font-size:13px;color:#fcd34d;font-weight:900">تحدي #أنا_خريج_تكنو</div>'
      +'<div style="font-size:19px;font-weight:900;margin:8px 0">قصتك جاهزة يا '+esc(c.name||'خريج')+'</div>'
      +'<p style="font-size:13.5px;line-height:1.9;color:#e5e7eb;background:rgba(255,255,255,.05);border-radius:14px;padding:12px;white-space:pre-line;text-align:right">'+esc(story)+'</p>'
      +'<div style="font-size:12px;color:#fde68a;margin:10px 0">انت دعوت <b>'+myCount+'</b> خريج لحد دلوقتي'+(topName?' · السفير الحالي: '+esc(topName)+' ('+topCount+')':'')+'</div>'
      +'<button id="tk-ch-share" style="width:100%;border:0;cursor:pointer;padding:13px;border-radius:14px;font-family:inherit;font-weight:900;font-size:15px;color:#111;background:linear-gradient(135deg,#f59e0b,#fbbf24)">شارك قصتك بره 🚀</button>'
      +'<button id="tk-ch-copy-story" style="width:100%;margin-top:8px;border:1px solid rgba(245,158,11,.6);cursor:pointer;padding:11px;border-radius:14px;font-family:inherit;font-weight:900;color:#fcd34d;background:transparent">انسخ القصة وانشرها في المنصة 📝</button>'
      +'<button id="tk-ch-copy-link" style="width:100%;margin-top:8px;border:1px solid rgba(255,255,255,.25);cursor:pointer;padding:11px;border-radius:14px;font-family:inherit;font-weight:900;color:#fff;background:transparent">انسخ رابط دعوتك 🔗</button>'
      +'<button id="tk-ch-close" style="width:100%;margin-top:8px;border:0;cursor:pointer;padding:11px;border-radius:14px;font-family:inherit;font-weight:900;color:#9aa4b2;background:transparent">اقفل</button></div>';
    document.body.appendChild(m);
    m.querySelector('#tk-ch-close').onclick=function(){m.remove();};
    m.onclick=function(e){if(e.target===m)m.remove();};
    m.querySelector('#tk-ch-share').onclick=function(){
      var txt=story+'\n'+link;
      if(navigator.share){navigator.share({title:'#أنا_خريج_تكنو',text:txt}).catch(function(){});}
      else if(navigator.clipboard){navigator.clipboard.writeText(txt);this.textContent='اتنسخ ✅ الصقه في أي حتة';}
    };
    m.querySelector('#tk-ch-copy-story').onclick=function(){
      if(navigator.clipboard){navigator.clipboard.writeText(story+'\n'+link);this.textContent='اتنسخ ✅ الصقه في منشور جديد';}
    };
    m.querySelector('#tk-ch-copy-link').onclick=function(){
      if(navigator.clipboard){navigator.clipboard.writeText(link);this.textContent='اتنسخ ✅ ابعته لصحابك';}
    };
  }

  function start(){recordInvite();loadCounts();ensure();setInterval(ensure,1500);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
