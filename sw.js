const root=new URL(self.registration.scope)
const prefix='pip-'+encodeURIComponent(root.pathname)+':'
const cacheName=prefix+'88f8c85b5ed6b7'
const files=["/","bundle/5c37206e163b43.js","bundle/9329139e1e31c3.bin","bundle/b27709e6dcffb5.css","fonts/fredoka.woff2","audio/island.mp3","credits.html","manifest.webmanifest","art/fox-hi.webp","apple-touch-icon.png","icon192.png","fonts/OFL.txt"].map(file=>root.pathname+(file==='/'?'':file))
const allowed=new Set(files)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const bucket=await caches.open(cacheName)
 let next=0
 async function load(){
  while(next<files.length){
   const path=files[next++]
   const immutable=path.startsWith(root.pathname+'bundle/')
   const response=await fetch(path,{cache:immutable?'force-cache':'no-cache'})
   if(!response.ok||response.redirected||(path!==root.pathname&&path!==root.pathname+'credits.html'&&response.headers.get('content-type')?.includes('text/html')))throw Error(path)
   if(path===root.pathname){
    const page=await response.clone().text()
    if(files.filter(name=>name.startsWith(root.pathname+'bundle/')).some(name=>!page.includes(name.slice(root.pathname.length))))throw Error('Page not yet updated')
   }
   await bucket.put(path,response)
  }
 }
 await Promise.all(Array.from({length:2},load))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const k of await caches.keys())if((k.startsWith(prefix)||(root.pathname==='/'&&/^pip-[a-f0-9]{14}$/.test(k)))&&k!==cacheName)await caches.delete(k)
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET')return
 const path=['index.html','play.html'].some(page=>u.pathname===root.pathname+page)?root.pathname:u.pathname
 if(!allowed.has(path))return
 e.respondWith(caches.open(cacheName).then(c=>c.match(path)).then(hit=>hit||fetch(e.request)))
})
