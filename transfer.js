import {defaults,lessons,info} from './course.js'

// Codes are local snapshots. Never turn untrusted pasted text into game markup.
function check(test){if(!test)throw Error('Invalid island save')}
function number(n,max=1e8){
 check(Number.isInteger(n)&&n>=0&&n<=max)
 return n
}
const names=new Set([...lessons.flatMap(l=>l.words),'flower','moon'])
const places=new Set([...lessons.map(l=>l.kind+'-'+l.world),'review'])
const validWords=(a,words)=>Array.isArray(a)&&a.every(k=>words.includes(k))
function snapshot(raw){
 check(raw?.v===1)
 const d=defaults()
 d.completed=number(raw.completed,lessons.length)
 d.last=number(raw.last,Math.min(d.completed,lessons.length-1))
 d.book=lessons.slice(0,d.completed).map(l=>l.prize)
 for(const key of ['sound','music','motion']){
  check(typeof raw[key]==='boolean')
  d[key]=raw[key]
 }
 for(const [key,opts] of Object.entries({mode:['auto','gentle','bold'],turns:['story','all','off'],rest:[5,10,15]})){
  check(opts.includes(raw[key]))
  d[key]=raw[key]
 }
 for(const {id} of lessons)if(raw.runs[id]!=null)d.runs[id]=number(raw.runs[id])
 for(const [key,s] of Object.entries(raw.stats)){
  check(names.has(key))
  const item=info(d,key)
  for(const f of ['introduced','seen','solo','help','tries','due','run','reviewed']){
   if(s[f]!=null)item[f]=number(s[f])
  }
  check(Array.isArray(s.places)&&s.places.every(v=>places.has(v)))
  check(Array.isArray(s.days))
  item.places=[...new Set(s.places)]
  item.days=[...new Set(s.days.map(n=>number(n)))]
 }
 if(raw.checkpoint){
  const {id,step,spots,order}=raw.checkpoint,l=lessons[d.completed]
  check(l&&id===l.id&&validWords(order,l.words))
  const length=l.kind==='sky'?4:l.kind==='sail'?3:l.words.length
  const total=({pick:4,dig:4,echo:3,grow:3})[l.kind]||length
  check(order.length===length&&Array.isArray(spots))
  if(l.kind==='sky')check(l.words.every(key=>order.filter(k=>k===key).length===2))
  else check(new Set(order).size===length)
  check(spots.length===(['grow','dig'].includes(l.kind)?step:0)&&new Set(spots).size===spots.length)
  d.checkpoint={id,step:number(step,total-1),order,spots:spots.map(n=>number(n,2))}
 }
 d.sceneBg=number(raw.sceneBg??0,3)
 check(Array.isArray(raw.scene)&&raw.scene.length<=10)
 d.scene=raw.scene.map(({id,x,y})=>{
  check([...d.book,'apple','blue-ball','fox-hi'].includes(id))
  check([x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=100))
  return {id,x,y}
 })
 d.flights=number(raw.flights??0)
 if(raw.lastTrip){
  const {isle,items}=raw.lastTrip
  check(Array.isArray(items)&&items.length===3&&items.every(k=>names.has(k)))
  d.lastTrip={isle:number(isle,3),items}
 }
 return d
}
export function makeCode(data){return 'PIP1-'+btoa(JSON.stringify(snapshot(data)))}
export function parseCode(text){
 check(typeof text==='string'&&text.length<500000)
 const code=text.replace(/\s/g,'')
 check(code.startsWith('PIP1-'))
 return snapshot(JSON.parse(atob(code.slice(5))))
}
