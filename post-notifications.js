// تكنو خريج - إشعارات التعليق والإعجاب (زي فيسبوك)
// ملف مستقل: لا يعدل أي كود موجود. للتعطيل احذف سطر استدعائه من index.html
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
    d.collection('posts').onSnapshot(function(s){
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
