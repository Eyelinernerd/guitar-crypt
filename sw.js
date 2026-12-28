const CACHE='guitar-crypt-v15';
const FILES=['./','./index.html','./style.css','./adhd-focus.css','./adhd-focus.js','./app/seed.js','./app/catalog-rows-01.js','./app/catalog-rows-02.js','./app/catalog-rows-03.js','./app/catalog-rows-04.js','./app/catalog-rows-05.js','./app/catalog-rows-06.js','./app/catalog-rows-07.js','./app/catalog-rows-08.js','./app/catalog-rows-09.js','./app/catalog-rows-10.js','./app/catalog-rows-11.js','./app/catalog-rows-12.js','./app/catalog-rows-13.js','./app/catalog-rows-14.js','./app/catalog-rows-15.js','./app/catalog-rows-16.js','./app/catalog-rows-17.js','./app/catalog-update-2026-12-24.js','./app/catalog-migration.js','./app/run-core.js','./app/core-01.js','./app/core-02.js','./app/core-03.js','./app/core-04.js','./app/core-05.js','./app/core-06.js','./app/core-07.js','./app/core-08.js','./app/core-09.js','./song-lessons.js','./beginner-lessons-1.js','./beginner-lessons-2.js','./beginner-lessons-3.js','./beginner-lessons-4.js','./beginner-lessons-5.js','./beginner-lessons-6.js','./beginner-lessons-7.js','./beginner-lessons-8.js','./beginner-lessons-9.js','./beginner-lessons-10.js','./beginner-lessons-11.js','./beginner-lessons-12.js','./beginner-lessons-13.js','./beginner-lessons-14.js','./beginner-lessons-15.js','./beginner-lessons-16.js','./beginner-lessons-17.js','./beginner-lessons-18.js','./beginner-lessons-19.js','./beginner-lessons-20.js','./beginner-lessons-21.js','./extra-lessons-1.js','./extra-lessons-2.js','./extra-lessons-3.js','./extra-lessons-4.js','./extra-lessons-5.js','./extra-lessons-6.js','./extra-lessons-7.js','./extra-lessons-8.js','./extra-lessons-9.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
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
