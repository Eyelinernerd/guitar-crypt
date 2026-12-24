const CACHE='guitar-crypt-v12';
const FILES=['./','./index.html','./style.css','./adhd-focus.css','./adhd-focus.js','./app.js','./app/seed.js','./song-lessons.js','./extra-lessons-1.js','./extra-lessons-2.js','./extra-lessons-3.js','./extra-lessons-4.js','./extra-lessons-5.js','./extra-lessons-6.js','./extra-lessons-7.js','./extra-lessons-8.js','./extra-lessons-9.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('guitar-crypt-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==location.origin)return;
 event.respondWith((async()=>{
  const cached=await caches.match(event.request);
  if(cached)return cached;
  try{
   const response=await fetch(event.request);
   if(response.ok&&url.pathname.startsWith(new URL('./',location.href).pathname)){
    const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));
   }
   return response;
  }catch(error){
   if(event.request.mode==='navigate')return (await caches.match('./index.html'))||Response.error();
   return Response.error();
  }
 })());
});
