import {speechGroups,groupsForLesson,pictureForLesson} from './packs.js'
export const clips={}
const voiceGroup=new Map(Object.entries(speechGroups).flatMap(([pack,ids])=>ids.map(id=>[id,pack])))
export const neededFor=ids=>[...new Set(ids.map(id=>voiceGroup.get(id)).filter(Boolean))]
const images=new Map(),loaded=new Set(),pending=new Map(),received=new Map()
let packs,priority=[],started=false,notify=()=>{}
export const loadedGroup=key=>loaded.has(key)
const bytes=key=>packs[key].bytes
export function progress(keys){
 const n=keys.reduce((a,k)=>a+(loaded.has(k)?bytes(k):received.get(k)||0),0)
 return Math.min(99,Math.floor(100*n/keys.reduce((a,k)=>a+bytes(k),0)))
}
async function unpack(key,data){
 if(data.byteLength!==bytes(key))throw Error('Incomplete pack')
 let offset=0
 const jobs=[]
 for(const [id,len] of packs[key].entries){
  const part=new Uint8Array(data,offset,len)
  offset+=len
  if(id.startsWith('@')){
   let binary=''
   for(let i=0;i<part.length;i+=8192)binary+=String.fromCharCode(...part.subarray(i,i+8192))
   clips[id.slice(1)]=btoa(binary)
  }else jobs.push([id,part])
 }
 async function decode(){
  while(jobs.length){
   const [id,part]=jobs.shift(),image=new Image()
   image.src=URL.createObjectURL(new Blob([part],{type:'image/webp'}))+'#'+id+'.webp'
   await image.decode()
   const prev=images.get(id)
   images.set(id,image)
   if(prev){
    for(const el of document.images)if(el.src===prev.src)el.src=image.src
   }
  }
 }
 if(jobs.length)await Promise.all([decode(),decode(),decode()])
 loaded.add(key)
 notify()
}
export async function prime(manifest,starter){
 packs=manifest
 await unpack('welcome',starter)
 return images
}
async function fetchGroup(key,low){
 const ac=new AbortController()
 let timer
 const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>ac.abort(),18000)}
 try{
  reset()
  const r=await fetch(packs[key].file,{cache:'force-cache',priority:low?'low':'high',signal:ac.signal})
  if(!r.ok)throw Error('Missing pack')
  if(!r.body?.getReader)return await unpack(key,await r.arrayBuffer())
  const reader=r.body.getReader(),buf=new Uint8Array(bytes(key))
  let n=0
  while(true){
   const part=await reader.read()
   if(part.done)break
   reset();buf.set(part.value,n);n+=part.value.length;received.set(key,n)
  }
  if(n!==buf.length)throw Error('Incomplete pack')
  await unpack(key,buf.buffer)
 }finally{clearTimeout(timer)}
}
export function getGroup(key,low=false){
 if(loaded.has(key))return Promise.resolve()
 if(!pending.has(key)){
  received.set(key,0)
  pending.set(key,fetchGroup(key,low).finally(()=>pending.delete(key)))
 }
 return pending.get(key)
}
export function voiceReady(id){
 const key=voiceGroup.get(id)
 return key?getGroup(key):Promise.reject(Error('Unknown line'))
}
export function prioritize(keys){
 priority=[...new Set([...keys,...priority])].filter(k=>!loaded.has(k))
}
export function upNext(id){
 prioritize([...groupsForLesson(id),...groupsForLesson(id+1),pictureForLesson(id)])
}
// One optional download at a time. Starting a lesson may jump the queue.
export async function background(onProgress,withMusic){
 if(started)return
 started=true
 const keys=Object.keys(packs)
 notify=()=>onProgress(progress(keys))
 prioritize([...priority,'first','friends','orchard','map','crew','food','tide','bloom','bed',...keys])
 let music=false
 while(priority.length){
  const key=priority.shift()
  if(loaded.has(key))continue
  try{await getGroup(key,true)}catch{/* A direct request can retry. */}
  if(!music&&loaded.has('first')&&loaded.has('friends')&&loaded.has('orchard')){
   music=true;withMusic()
  }
 }
 if(!music)withMusic()
}
