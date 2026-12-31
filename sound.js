// One unlocked Web Audio graph for touch devices. Music ducks beneath each spoken phrase.
import {clips,voiceReady} from './assets.js'
let musicAllowed=false
export function allowMusic(){musicAllowed=true;sync()}
let player,deadline
function media(){
 if(!player){
  player=new Audio()
  player.preload='auto'
  player.setAttribute('playsinline','')
  player.hidden=true
  document.body.appendChild(player)
 }
 return player
}
function stopVoice(){
 clearTimeout(deadline)
 if(player){
  player.onended=player.onerror=player.onplaying=null
  player.pause()
 }
 if(source){source.onended=null;try{source.stop()}catch{}source=null}
}
let ctx,vol,bed,track,source,enabled=true,music=true,serial=0,speaking=false,active=false
const memo=new Map()
let pending=null,watchdog,gap
export const talking=()=>speaking
export const available=()=>enabled&&!document.hidden
function release(){
  const next=pending
  pending=null;speaking=false;duck()
  if(next)next()
}
export function configure(db){
  enabled=db.sound;music=db.music
  if(!enabled)quiet()
  if(vol)vol.gain.setTargetAtTime(enabled?1:0,ctx.currentTime,.018)
  sync()
}
export function unlock(){
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}
  if(ctx?.state==='closed'){ctx=null;vol=bed=track=null}
  if(!ctx){
    const C=window.AudioContext||window.webkitAudioContext
    if(!C)return
    try{ctx=new C()}catch{return}
    vol=ctx.createGain();vol.gain.value=enabled?1:0;vol.connect(ctx.destination)
    bed=ctx.createGain();bed.gain.value=0;bed.connect(vol)
    const empty=ctx.createBufferSource()
    empty.buffer=ctx.createBuffer(1,1,ctx.sampleRate);empty.connect(vol);empty.start()
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
  active=true;sync()
}
function get(id){
  if(!ctx||id!=='island'&&!clips[id])return Promise.resolve(null)
  if(!memo.has(id))memo.set(id,(clips[id]?Promise.resolve().then(()=>Uint8Array.from(atob(clips[id]),c=>c.charCodeAt(0)).buffer):fetch('audio/'+id+'.mp3',{priority:'low',cache:'force-cache'}).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})).then(d=>ctx.decodeAudioData(d)).catch(()=>{memo.delete(id);return null}))
  return memo.get(id)
}
export function warm(list){if(ctx)list.forEach(get)}
function duck(){if(bed)bed.gain.setTargetAtTime(active&&music&&enabled?(speaking?.043:.145):0,ctx.currentTime,.1)}
function sync(){
  if(!ctx)return
  duck()
  if(!musicAllowed||!active||!music||!enabled||track)return
  track=true
  get('island').then(b=>{
    if(!b){track=null;return}
    track=ctx.createBufferSource();track.buffer=b;track.loop=true;track.connect(bed);track.start()
  })
}
export function quiet(){
  serial++;pending=null;clearTimeout(watchdog);clearTimeout(gap)
  stopVoice()
  speaking=false;duck()
}
export function say(id,started=()=>{},finished=()=>{}){
  if(!available()||!id)return
  if(speaking){pending=()=>say(id,started,finished);return}
  const token=++serial
  let ended=false,begun=false,alternative=false
  const stale=()=>serial!==token||ended
  const begin=duration=>{
    if(stale()||begun)return
    begun=true;clearTimeout(deadline)
    started(Number.isFinite(duration)?duration:1)
  }
  const done=(failed=false)=>{
    if(stale())return
    ended=true;clearTimeout(watchdog);stopVoice()
    gap=setTimeout(()=>{if(token===serial)release()},145)
    if(failed)document.dispatchEvent(new Event('voiceblocked'))
    else finished()
  }
  speaking=true;duck()
  watchdog=setTimeout(()=>done(true),6500)
  // A blocked media element can still play the same clip through Web Audio.
  const fallback=async()=>{
    if(stale()||alternative)return
    alternative=true
    stopVoice()
    try{
     if(!ctx)return done(true)
     if(ctx.state!=='running')await ctx.resume()
     const buf=await get(id)
     if(stale())return
     if(!buf||ctx.state!=='running')return done(true)
     source=ctx.createBufferSource();source.buffer=buf;source.connect(vol)
     source.onended=()=>done();source.start();begin(buf.duration)
    }catch{done(true)}
  }
  function playClip(){
   if(stale())return
   try{
    if(!clips[id])return done(true)
    const a=media()
    // No network, byte ranges or speech service on the user gesture path.
    a.src='data:audio/mpeg;base64,'+clips[id]
    a.onplaying=()=>begin(a.duration)
    a.onended=()=>done()
    a.onerror=fallback
    deadline=setTimeout(fallback,1450)
    a.play()?.catch(fallback)
   }catch{fallback()}
  }
  if(clips[id])playClip()
  else voiceReady(id).then(playClip,()=>done(true))
}
export function fx(type='pop',n=0){
  if(!ctx||!enabled||document.hidden)return
  const tones={pop:[340,930,.16],drop:[700,195,.23],spring:[230,730,.32],glint:[1046,1480,.31],wave:[290,140,.33],tap:[490,660,.09]}
  const [a,b,d]=tones[type]||tones.pop
  const t=ctx.currentTime,osc=ctx.createOscillator(),g=ctx.createGain()
  const f=[1,1.19,1.5,1.78][n%4]||1
  osc.frequency.setValueAtTime(a*f,t);osc.frequency.exponentialRampToValueAtTime(b*f,t+d*.72)
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(type==='glint'?.037:.085,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d)
  osc.connect(g);g.connect(vol);osc.start(t);osc.stop(t+d)
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){active=false;quiet();sync();ctx?.suspend().catch(()=>{})}
  else if(ctx)unlock()
})
