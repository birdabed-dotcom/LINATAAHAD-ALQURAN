// الشبكة أولا، والنسخة المحفوظة عند انقطاعها
const C='linataahad-v1';
const F=['./','aalmaghribi_c.woff2','quran.json','kw.txt','mtx.json','manifest.json','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('linataahad-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range')||/\.(mp3|mp4)$/.test(u.pathname))return;
  e.respondWith((async()=>{
    const c=await caches.open(C),nav=e.request.mode==='navigate';
    const page=/\/(index\.html)?$/.test(u.pathname),key=nav&&page?'./':e.request;
    const old=await c.match(key,{ignoreSearch:true});
    const net=fetch(e.request,nav?{cache:'no-cache'}:{}).then(async r=>{if(r.ok&&r.type==='basic')await c.put(key,r.clone());return !r.ok&&old?old:r});
    if(!old)return net;
    net.catch(()=>{});
    // شبكة بطيئة جدا: نعرض المحفوظ بعد 5 ثوان ويكتمل التحديث في الخلفية
    return Promise.race([net.catch(()=>old),new Promise(k=>setTimeout(()=>k(old),5000))]);
  })());
});
