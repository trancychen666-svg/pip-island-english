import test from 'node:test'
import assert from 'node:assert/strict'
import {defaults,support,echoSize,balls,lessons,info,record,level,crossing,today,plan} from './course.js'
import {createSaves,keys} from './saves.js'
import {clips} from './voices.js'
import {lines} from './lines.js'
import {readFileSync as read,existsSync} from 'node:fs'
test('all speech and all packed art are local',()=>{
 assert.deepEqual(Object.keys(lines).sort(),Object.keys(clips).sort())
 const html=read('index.html','utf8')
 const files=[...new Set(html.match(/bundle\/[a-f0-9]{14}\.(js|css|bin)/g))]
 const packs=JSON.parse(html.match(/const packs=(\{.*\})/)[1])
 assert.equal(files.length,Object.keys(packs).length+1+packs.welcome.parts.length)
 const worker=read('sw.js','utf8')
 for(const f of files){assert(existsSync(f));assert(worker.includes(f))}
 assert.equal(packs.welcome.entries.filter(([n])=>!n.startsWith('@')).length,52)
 assert(packs.welcome.bytes<180000)
 assert(packs.welcome.parts.every(([f,n])=>n<=60000&&read(f).length===n))
 const voices=[]
 for(const {file,parts,bytes,entries} of Object.values(packs)){
  const data=file?read(file):Buffer.concat(parts.map(([f])=>read(f)))
  assert.equal(data.length,bytes)
  let pos=0
  for(const [id,len] of entries){
   const piece=data.subarray(pos,pos+len)
   if(id.startsWith('@'))assert.equal(piece.toString('base64'),clips[id.slice(1)])
   else assert.equal(piece.subarray(8,12).toString(),'WEBP')
   pos+=len
  }
  assert.equal(entries.reduce((sum,[,size])=>sum+size,0),bytes)
  for(const [name] of entries)if(name.startsWith('@'))voices.push(name.slice(1))
 }
 assert.deepEqual(voices.sort(),Object.keys(clips).sort())
 for(const {words} of lessons)for(const word of words)assert(clips[word])
})
test('no immediate visual help; width and echo respond to evidence per word',()=>{
 const d=defaults()
 assert.deepEqual(support(d,'apple'),{wait:6000,repeat:4500,count:2})
 for(let i=0;i<9;i++)record(d,'bear','wood',true)
 assert.equal(support(d,'apple').count,2)
 assert.equal(support(d,'bear').count,3)
 assert.deepEqual(echoSize(d,balls,0),[2,1])
 d.mode='gentle'
 assert.deepEqual(echoSize(d,balls,2),[2,1])
 d.mode='bold'
 assert.deepEqual(echoSize(d,balls,2),[3,3])
})
test('free encounters are not tests; crossing revisits due words only once per day',()=>{
 const d=defaults(),day=today()
 for(const k of ['apple','banana'])info(d,k).seen++
 assert.equal(crossing(d,day),null)
 assert.equal(level(info(d,'apple')),0)
 const trip=crossing(d,day+1)
 assert.equal(plan(d,trip).length,2)
 for(const k of trip.words)info(d,k).reviewed=day+1
 assert.equal(crossing(d,day+1),null)
 record(d,'apple','fruit',false)
 assert.equal(info(d,'apple').solo,0)
 for(let i=0;i<3;i++)record(d,'apple','fruit',true,day)
 assert.equal(level(info(d,'apple')),2)
 record(d,'apple','lunch',true,day+1)
 assert.equal(level(info(d,'apple')),3)
})
test('old checkpoints survive and new flight history stays in its slot',()=>{
 const m=new Map([[keys[0],JSON.stringify({v:1,completed:2,book:['apple','rabbit'],checkpoint:{id:2,step:1}})]])
 const s=createSaves({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)})
 const slot=s.open(0,s.entries()[0])
 slot.data.flights=3;assert(slot.save())
 assert.equal(s.entries()[0].data.checkpoint.step,1)
 assert.equal(s.entries()[0].data.flights,3)
 assert.deepEqual(s.entries().slice(1).map(x=>x.data),[null,null])
})

import {makeCode,parseCode} from './transfer.js'
test('progress stays in the code and resumes the unfinished level',()=>{
 const original={...defaults(),completed:5,last:5,scene:[{id:'apple',x:30,y:45}],flights:2,lastTrip:{isle:1,items:balls},checkpoint:{id:5,step:2,order:['shell'],spots:[0,2]}}
 info(original,'shell').seen=3
 record(original,'banana','feed-0',true)
 const copy=parseCode(makeCode(original))
 assert.deepEqual(copy.checkpoint,original.checkpoint)
 assert.deepEqual(copy.stats,original.stats)
 assert.deepEqual(copy.scene,original.scene)
 assert.deepEqual(copy.lastTrip,original.lastTrip)
 assert.deepEqual(copy.book,lessons.slice(0,5).map(l=>l.prize))
 assert.throws(()=>parseCode('not an island code'))
 for(const mutation of [{last:82},{stats:{evil:{}}},{scene:[{id:'<img>',x:30,y:10}]},{checkpoint:{...original.checkpoint,spots:[2,2]}}]){
  assert.throws(()=>parseCode('PIP1-'+btoa(JSON.stringify({...original,...mutation}))))
 }
})
test('all entry points can show help before the game or its styles arrive',()=>{
 const html=read('index.html','utf8')
 const sw=read('sw.js','utf8')
 for(const name of ['go.html','play.html','start.html']){
  assert.equal(read(name,'utf8'),html)
  assert(sw.includes(name))
 }
 assert(!html.includes('rel="stylesheet"'))
 assert(html.includes('window.boardingFallback'))
 assert(!html.includes('__LOADER__'))
 assert(html.includes('data:audio/mpeg;base64,'+clips.hello))
 const files=new Set(html.match(/bundle\/[a-f0-9]{14}\.(js|css|bin)/g))
 const parts=JSON.parse(html.match(/const packs=(\{.*\})/)[1]).welcome.parts
 const initial=[...files].filter(path=>!path.endsWith('.bin')||parts.some(([f])=>f===path))
 const bytes=initial.reduce((n,f)=>n+read(f).length,Buffer.byteLength(html))
 assert(bytes<350000)
})
