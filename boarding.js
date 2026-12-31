// Runs inline before any external script or stylesheet. Nothing else has to
// arrive for the family to see the connection status or greet Pip.
const boot=document.querySelector('#boarding')
const $=s=>boot.querySelector(s)
const label=$('strong'), note=$('small'), retry=$('#rescue'), pip=$('#greet')
const bar=$('[role=progressbar]'), fill=bar.firstElementChild
const packs=__PACKS__
const inWeChat=/MicroMessenger/i.test(navigator.userAgent)
const target=/iPhone|iPad|iPod/i.test(navigator.userAgent)?' Safari ':'浏览器'
let voice
pip.onclick=()=>{
 if(!pip.disabled){
  pip.disabled=true
  pip.classList.add('hello')
  voice??=new Audio('__HELLO__')
  voice.currentTime=0
  voice.play().catch(()=>{})
  setTimeout(()=>{pip.disabled=false;pip.classList.remove('hello')},1100)
 }
}
const now=()=>Date.now()
let phase='load',tick,shown=0,started=now()
const limit=t=>15000*Math.min(4,2**(t.tries-1))
const parts=packs.welcome.parts
const tasks=[
 {name:'游戏程序',size:__JS_SIZE__,path:'__APP__',type:'module'},
 {name:'画面样式',size:__CSS_SIZE__,path:'__CSS__',type:'style'},
 ...parts.map(([path,size],i)=>({name:'画面和声音',path,size,type:'data',i}))
].map(t=>({...t,n:0,tries:0,attempt:0,last:started}))
const total=tasks.reduce((n,t)=>n+t.size,0)
function update(){
 const at=now(),age=at-started,waiting=tasks.filter(t=>!t.done)
 const stalled=waiting.filter(t=>t.failed||at-t.last>=6500)
 const busy=waiting.some(t=>(t.attempt>1||!t.cancel)&&!t.failed)
 const mobileHint=inWeChat?'可点微信右上角「···」，选「在'+target+'打开」。':'试试切换 Wi-Fi 和手机流量。'
 const count=Math.floor(98*tasks.reduce((v,t)=>v+t.n,0)/total)
 shown=Math.max(shown,count)
 fill.style.width=shown+'%'
 bar.setAttribute('aria-valuenow',shown)
 const failed=waiting.some(t=>t.failed)
 retry.hidden=true
 let title='准备登岛 · '+shown+'%',tip='点点皮皮，听它打招呼'
 if(phase==='broken'){
  title='小岛没能打开';tip='请重新打开游戏，已存进度会保留。';retry.textContent='重新打开';retry.hidden=false
 }else if(phase==='opening'){
  title='皮皮来接你啦…';tip='正在打开小岛'
 }else if(navigator.onLine===false&&age>750){
  title='网络断开了';tip='连上网络后会自动继续，先和皮皮打个招呼吧。';retry.hidden=false
 }else if(failed){
  title=waiting.find(t=>t.failed).name+'还没加载好';tip='已下载好的部分会保留。'+mobileHint;retry.hidden=false
 }else if(stalled.length){
  const t=stalled[0]
  const seconds=Math.max(1,Math.ceil((limit(t)-at+t.last)/1000))
  title=t.name+'加载较慢 · '+shown+'%'
  tip=(t.tries<3?'若仍无响应，'+seconds+' 秒后自动重试。':'可继续等，或点下方按钮重试。')+mobileHint
  retry.hidden=false
 }else if(busy){
  title='正在重新连接 · '+shown+'%';tip='只重试没加载好的部分，不用刷新'
 }else if(age>3200){
  tip='正在加载'+waiting[0]?.name+'，准备好会自动进入'
 }
 if(label.textContent!==title)label.textContent=title
 if(note.textContent!==tip)note.textContent=tip
}
function finish(){
 clearInterval(tick)
 window.removeEventListener('online',resume)
 window.removeEventListener('offline',update)
 document.removeEventListener('visibilitychange',check)
}
async function launch(){
 if(phase!=='load'||tasks.some(t=>!t.done))return
 phase='opening';update()
 const guard=setTimeout(()=>{phase='broken';update()},12000)
 try{
  const bytes=new Uint8Array(packs.welcome.bytes)
  let off=0
  for(const t of tasks.slice(2)){bytes.set(t.data,off);off+=t.size;t.data=null}
  if(off!==bytes.length)throw Error('incomplete')
  const game=tasks[0].data.create()
  await game.launch(packs,bytes.buffer)
  phase='done'
  voice?.pause()
 }catch(err){console.error(err);phase='broken';update()}
 finally{clearTimeout(guard);finish()}
}
async function download(t,signal){
 // Keep the original module inert until launch. Even a late response from
 // a superseded import must not attach a second set of game listeners.
 const path='./'+t.path+(t.attempt>1?'?retry='+t.attempt:'')
 if(t.type==='module')return import(path)
 if(t.type==='style')return new Promise((resolve,reject)=>{
  const link=document.createElement('link')
  link.rel='stylesheet';link.id='theme'
  link.onload=()=>resolve(true)
  link.onerror=()=>{link.remove();reject(Error('style'))}
  signal.addEventListener('abort',()=>{link.remove();reject(Error('timeout'))},{once:true})
  link.href=path;document.head.appendChild(link)
 })
 const r=await fetch(path,{signal,cache:t.attempt>1?'reload':'force-cache',priority:'high'})
 if(!r.ok)throw Error('download')
 if(!r.body?.getReader){
  const bytes=new Uint8Array(await r.arrayBuffer())
  if(bytes.length!==t.size)throw Error('incomplete')
  return bytes
 }
 const reader=r.body.getReader(),buf=new Uint8Array(t.size)
 let n=0
 while(true){
  const {value,done}=await reader.read()
  if(done)break
  if(signal.aborted)throw Error('cancelled')
  buf.set(value,n);n+=value.byteLength
  t.n=Math.max(t.n,n);t.last=now();update()
 }
 if(n!==t.size)throw Error('incomplete')
 return buf
}
function run(t,manual=false){
 if(t.done||phase!=='load')return
 clearTimeout(t.timer)
 t.cancel?.abort()
 if(manual)t.tries=0
 t.tries++;t.attempt++;t.failed=false;t.last=now()
 const ac=t.cancel=new AbortController()
 const work=download(t,ac.signal)
 Promise.race([work,new Promise((_,reject)=>ac.signal.addEventListener('abort',()=>reject(Error('timeout')),{once:true}))]).then(data=>{
  if(t.cancel!==ac)return
  t.cancel=null;t.done=true;t.n=t.size;t.data=data
  if(tasks.every(t=>t.done))launch()
  else update()
 }).catch(()=>{
  if(t.cancel!==ac)return
  t.cancel=null
  if(t.tries<3&&navigator.onLine!==false)t.timer=setTimeout(()=>run(t),850*t.tries)
  else t.failed=true
  update()
 })
}
function resume(event){
 if(phase==='broken'){location.reload();return}
 if(phase!=='load')return
 for(const t of tasks)if(!t.done&&(event?.type==='online'||t.failed||!t.cancel||now()-t.last>=6500||navigator.onLine===false))run(t,true)
 update()
}
function check(){
 if(phase!=='load')return
 for(const t of tasks)if(t.cancel&&now()-t.last>limit(t))t.cancel.abort()
 update()
}
clearTimeout(window.boardingFallback)
retry.textContent='重试未完成的部分'
retry.onclick=resume
window.addEventListener('online',resume)
window.addEventListener('offline',update)
document.addEventListener('visibilitychange',check)
tick=setInterval(check,500)
tasks.forEach(t=>run(t));update()
