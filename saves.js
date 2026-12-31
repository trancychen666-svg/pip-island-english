import {defaults, lessons} from './course.js'

// The first slot keeps the original key. No copy or destructive migration is needed.
export const keys=['pips-island-v1','pips-island-v1-slot-2','pips-island-v1-slot-3']
export const characters=[
 {name:'小狐狸',avatar:'fox-hi',background:'orchard'},
 {name:'小兔',avatar:'rabbit',background:'garden'},
 {name:'小熊',avatar:'bear',background:'beach'}
]
export function readSlot(raw){
 if(raw===null)return null
 try{
   const v=JSON.parse(raw)
   if(v?.v!==1||!Number.isInteger(v.completed)||v.completed<0||v.completed>lessons.length)throw Error()
   const blank=defaults()
   const d={...blank,...v}
   if(!Array.isArray(d.book)||!Array.isArray(d.scene)||!d.stats||!d.runs||!Number.isInteger(d.last)||!lessons[d.last])throw Error()
   // The earlier release wrote untouched defaults on page load.
   const used=d.savedAt||d.completed||d.checkpoint||d.last||d.scene.length||d.sceneBg||
     d.book.length||Object.keys(d.stats).length||Object.keys(d.runs).length||
     ['mode','turns','rest','motion','music','sound'].some(k=>d[k]!==blank[k])
   return used?d:null
 }catch{return {unreadable:true}}
}

export function createSaves(storage){
 const memory=[null,null,null]
 let available=!!storage,failed=false
 function read(i){
   if(available)try{memory[i]=storage.getItem(keys[i])}catch{available=false;failed=true}
   return memory[i]
 }
 function commit(i,value,expected){
   if(!keys[i]||read(i)!==expected)return false
   // After an I/O failure a memory-only delete must not hide a disk record.
   if(failed&&value===null)return false
   if(available)try{
     if(value===null)storage.removeItem(keys[i])
     else storage.setItem(keys[i],value)
   }catch{
     // Don't report a deletion that could not be persisted.
     if(value===null)return false
     available=false;failed=true
   }
   memory[i]=value
   return true
 }
 function entries(){
   return keys.map((_,i)=>{const raw=read(i);return {raw,data:readSlot(raw)}})
 }
 function open(i,shown){
   if(!keys[i]||shown?.data?.unreadable||!shown||read(i)!==shown.raw)return null
   let expected=shown.raw
   const data=readSlot(expected)||defaults()
   const save=()=>{
     data.savedAt=Date.now()
     const next=JSON.stringify(data)
     if(!commit(i,next,expected))return false
     expected=next
     return true
   }
   return {i,data,save,changed:()=>read(i)!==expected}
 }
 return {entries,open,remove:(i,raw)=>commit(i,null,raw),get persistent(){return available}}
}
