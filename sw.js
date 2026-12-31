const root=new URL(self.registration.scope)
const prefix='pip-'+encodeURIComponent(root.pathname)+':'
const cacheName=prefix+'94271f1c6cdd1e'
const files=["/","bundle/8d7e2d6d38d661.bin","bundle/b51ccad6d26fe5.bin","bundle/fe05ac6023c836.bin","bundle/6adea0395754f0.bin","bundle/d39a674a81c929.bin","bundle/a49e18c661f4f8.bin","bundle/3e5777f1d70aca.bin","bundle/f35fb9b0d3deda.bin","bundle/3ef18cf6ee04f4.bin","bundle/bd0d0bb02da9bf.bin","bundle/eb6146184ef0b4.bin","bundle/aee60733148d36.bin","bundle/d29052a2dff0f2.bin","bundle/2c6ed0c1ffa62c.bin","bundle/802bc20db251d5.bin","bundle/0979915d231e93.bin","bundle/369e145dab7bc9.js","bundle/96acd0706338c6.css","fonts/fredoka.woff2","audio/island.mp3","credits.html","manifest.webmanifest","apple-touch-icon.png","icon192.png","fonts/OFL.txt"].map(file=>root.pathname+(file==='/'?'':file))
const allowed=new Set(files)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const bucket=await caches.open(cacheName)
 let next=0
 async function load(){
  while(next<files.length){
   const path=files[next++]
   const immutable=path.startsWith(root.pathname+'bundle/')||path.endsWith('/audio/island.mp3')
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
 const path=['index.html','play.html','start.html','go.html'].some(page=>u.pathname===root.pathname+page)?root.pathname:u.pathname
 if(!allowed.has(path))return
 e.respondWith(caches.open(cacheName).then(c=>c.match(path)).then(hit=>hit||fetch(e.request)))
})
