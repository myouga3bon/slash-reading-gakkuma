// ガックマ Flick Reading：一度開いたら、次からはスマホに保存した版ですぐ開く（裏で新しい版を取りに行き、次に開いたときに切りかわる）
const C='gakkuma-v1';
const CORE=['./','index.html','manifest.webmanifest','icons/gk192.png','icons/gk512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url); if(u.origin!==location.origin) return;
  if(u.pathname.endsWith('.mp3')){   // BGM：一度ダウンロードしたら保存して使う
    e.respondWith(caches.open(C).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{ if(res.ok) c.put(r,res.clone()); return res; })))); return; }
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{   // 保存した版をすぐ返し、裏で新しい版に入れかえる
    const net=fetch(r).then(res=>{ if(res.ok) c.put(r,res.clone()); return res; }).catch(()=>hit);
    return hit||net; })));
});
