const root=new URL(self.registration.scope)
const prefix='pip-'+encodeURIComponent(root.pathname)+':'
const cacheName=prefix+'84de38a31de5fb'
const files=["/apple-touch-icon.png","/art/apple.webp","/art/balloon.webp","/art/banana.webp","/art/basket.webp","/art/beach.webp","/art/bear-jump.webp","/art/bear-sleep.webp","/art/bear.webp","/art/blue-ball.webp","/art/blue-fish.webp","/art/blue-flower.webp","/art/boat.webp","/art/branch.webp","/art/bucket.webp","/art/bush.webp","/art/can.webp","/art/carrot.webp","/art/fox-eat.webp","/art/fox-hi.webp","/art/fox-jump.webp","/art/fox-oh.webp","/art/fox-sleep.webp","/art/fox.webp","/art/garden.webp","/art/gold.webp","/art/isle0.webp","/art/isle1.webp","/art/isle2.webp","/art/isle3.webp","/art/journal.webp","/art/lantern.webp","/art/lock.webp","/art/logo.webp","/art/moon.webp","/art/night.webp","/art/orchard.webp","/art/pearl.webp","/art/rabbit-jump.webp","/art/rabbit-sleep.webp","/art/rabbit.webp","/art/red-ball.webp","/art/red-fish.webp","/art/red-flower.webp","/art/reef.webp","/art/sea.webp","/art/shell.webp","/art/sprout.webp","/art/star.webp","/art/strawberry.webp","/art/yellow-ball.webp","/art/yellow-fish.webp","/art/yellow-flower.webp","/audio/island.mp3","/course.js","/credits.html","/files.css","/fonts/OFL.txt","/fonts/fredoka.woff2","/game.js","/icon192.png","/icon512.png","/","/install.js","/island.css","/lines.js","/manifest.webmanifest","/mask512.png","/saves.js","/sound.js","/stage.css","/stage.js","/voices.js"].map(file=>root.pathname+file.slice(1))
const allowed=new Set(files)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const bucket=await caches.open(cacheName)
 let next=0
 async function load(){
  while(next<files.length){
   const path=files[next++]
   const response=await fetch(path,{cache:'reload'})
   if(!response.ok||response.redirected||(path!==root.pathname&&path!==root.pathname+'credits.html'&&response.headers.get('content-type')?.includes('text/html')))throw Error(path)
   await bucket.put(path,response)
  }
 }
 await Promise.all(Array.from({length:6},load))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if((k.startsWith(prefix)||(root.pathname==='/'&&/^pip-[a-f0-9]{14}$/.test(k)))&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET')return
 const path=u.pathname===root.pathname+'index.html'?root.pathname:u.pathname
 if(!allowed.has(path))return
 e.respondWith(caches.open(cacheName).then(c=>c.match(path)).then(hit=>hit||fetch(e.request)))
})
