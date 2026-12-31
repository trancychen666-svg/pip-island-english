import {url} from './art.js'
import {echoSize,worlds,plan,phrase,sprite,info,record,support,shuffled,pals,requests,today} from './course.js'
import * as sound from './sound.js'
import {lines,teacher} from './lines.js'
const pointer='<svg class="hand" viewBox="0 0 65 78" aria-hidden="true"><path d="M18 38V11q0-12 11-9 5 1 5 9v15q7-7 13 1 6-2 10 4 8 0 7 11l-4 18q-1 5-8 9v6H25v-7Q10 58 3 43q-4-10 6-10 4 0 9 5Z" fill="#fffcf0" stroke="#995823" stroke-linejoin="round" stroke-width="3"/><path d="M34 26v10M46 27v10M56 31v9" fill="none" stroke="#c88c46" stroke-width="3" stroke-linecap="round"/></svg>'
const counts=['one','two','three']
const pos=(x,y,size)=>'--x:'+x+'%;--y:'+y+'%;--s:'+size+';'
const points=n=>n===1?[50]:n===2?[31,69]:[18,50,82]
export function play(env){
 const {db,l,app,img,icon,homeBtn,audioBtn,save,finish,dust,sparkle,at}=env
 const {kind:k,id,world:w,words}=l
 let timers=new Set(),dead=false,step=0,ref=null,hold=false,drag=null,spots=[]
 const delay=(ms,fn)=>{const t=setTimeout(()=>{timers.delete(t);if(!dead)fn()},ms);timers.add(t);return t}
 const clear=()=>{timers.forEach(clearTimeout);timers.clear()}
 const reduced=()=>db.motion||matchMedia('(prefers-reduced-motion:reduce)').matches
 const sequence=plan(db,l)
 if(k==='sky')sequence.push(...sequence)
 if(k==='sail')sequence.splice(3)
 const total=({pick:4,dig:4,echo:3,grow:3})[k]||sequence.length
 const cp=db.checkpoint
 if(cp?.id===id&&cp.step<total&&cp.step>=0&&cp.order?.length===sequence.length&&cp.order.every(x=>words.includes(x))){
   step=cp.step;spots=cp.spots||[];sequence.splice(0,sequence.length,...cp.order)
 }
 function checkpoint(){
  if(id===db.completed)db.checkpoint={id,step,order:sequence,spots}
  save()
 }
 const bg=k==='swim'?'reef':k==='sail'?'sea':worlds[w][1]
 app.innerHTML='<section class="stage full '+k+' w'+w+'">'+img(bg,'back')+(id===0?img('branch','branch'):'')+dust(w===3?24:11,true)+
 '<header class="top"><div class="actions">'+homeBtn()+'<span class="stageName">'+(l.review?l.name:worlds[w][0]+' · '+(id%5+1))+'</span></div>'+
 '<div class="actions"><div class="steps" role="progressbar" aria-label="这一关的进度" aria-valuemin="0" aria-valuemax="'+total+'"></div>'+audioBtn()+'</div></header>'+
 '<button type="button" class="prompt" lang="en" aria-label="再听一次">'+img('fox-hi','speakerPip')+icon('sound')+'<span></span></button><div class="floor full"></div><div class="worldFx full"></div></section>'
 const $=s=>app.querySelector(s),all=s=>Array.from(app.querySelectorAll(s))
 const stage=$('.stage'),floor=$('.floor'),fx=$('.worldFx')
 const warm=[...words,'wow','hello','yummy','jump',...counts]
 if(id===0)warm.push('look-apple','another-apple','three-apples','an-apple-please','we-did-it')
 if(k==='feed')warm.push(...words.map(key=>requests[key]))
 if(k==='hide')warm.push(...words.map(key=>'wheres-the-'+key))
 sound.warm(warm)
 const pic=(name,x,y,s,c='')=>'<div class="prop '+c+'" style="'+pos(x,y,s)+'">'+img(name)+'</div>'
 const obj=(name,x,y,s,c='',inner=img(sprite(name)))=>'<button class="object '+c+'" data-key="'+name+'" aria-label="'+phrase(name)+'" style="'+pos(x,y,s)+'"><span class="piece">'+inner+'</span></button>'
 function steps(){
   $('.steps').innerHTML=Array.from({length:total},(_,i)=>'<span class="'+(i<step?'lit':'')+'">'+img('gold')+'</span>').join('')
   $('.steps').setAttribute('aria-valuenow',step)
 }
 const motion=(el,frames,ms=480,opt={})=>{
   if(!el)return
   return el.animate(frames,{duration:reduced()?1:ms,easing:'ease-in-out',...opt})
 }
 function hop(el,h=25,ms=600){
   motion(el,[{transform:'none'},{transform:'translateY(-'+h+'%) rotate(-6deg)',offset:.42},{transform:'translateY(0)',offset:.8},{transform:'translateY(-3%)',offset:.9},{transform:'none'}],ms)
 }
 function arc(item,to,ms=680,scale=.3){
  const [x,y]=at(item),[tx,ty]=Array.isArray(to)?to:at(to)
  const src=item.matches('img')?item:item.querySelector('img')
  if(!src)return
  const ghost=src.cloneNode(),r=src.getBoundingClientRect()
  ghost.className='flying'
  ghost.style.cssText='width:'+r.width+'px;height:'+r.height+'px;left:'+x+'px;top:'+y+'px'
  fx.append(ghost)
  const dx=tx-x,dy=ty-y
  motion(ghost,[{transform:'none'},{transform:'translate('+dx*.4+'px,'+(dy*.33-app.clientHeight*.13)+'px) rotate(-12deg) scale(.88)',offset:.41},{transform:'translate('+dx+'px,'+dy+'px) rotate(12deg) scale('+scale+')'}],ms).onfinish=()=>ghost.remove()
 }
 function speak(text,listen=false,done){
   const p=$('.prompt span')
   if(!p||dead)return
   const show=()=>{
     p.parentElement?.classList.toggle('character',!teacher.includes(text))
     p.textContent=lines[text]||phrase(text);$('.prompt')?.setAttribute('aria-label','再听一次 '+p.textContent)}
   if(!sound.talking()||!sound.available())show()
   const r=ref
   sound.say(text,duration=>{
    show()
    if(listen&&r&&ref===r)r.readyAt=Infinity
   },done)
 }
 function reveal(){
   if(!ref||hold||!ref.el?.isConnected)return
   ref.help=true
   if(ref.free&&all('.object').length>1){
    all('.object').forEach(el=>el.classList.add('hint'))
    return
   }
   ref.el.classList.add('hint')
   if(!ref.el.querySelector('.hand'))ref.el.insertAdjacentHTML('beforeend',pointer)
   if(k==='feed'&&!$('.wish'))$('.guest')?.insertAdjacentHTML('beforeend','<b class="wish">'+img(ref.key)+'</b>')
 }
 // A silent turn is a social cue. No microphone or speech outcome is inferred.
 const storyTurn=()=>['feed','hide','sleep'].includes(k)||k==='pick'&&step===3
 const canInvite=()=>db.turns!=='off'&&db.sound&&(storyTurn()||db.turns==='all'&&!['echo','dig','grow'].includes(k))
 let turnSerial=0
 function dropTurn(){
   turnSerial++
   stage.querySelector('.turn')?.remove()
 }
 function model(r){
   dropTurn()
   const invite=canInvite(),token=turnSerial
   const valid=()=>!hold&&!dead&&ref===r&&token===turnSerial&&!document.hidden
   if(!db.sound){speak(r.voice);reveal();return}
   const prefs=support(db,r.key)
   // A new utterance, a tap, or a screen change invalidates every older cue.
   r.readyAt=Infinity
   speak(r.voice,true,()=>{
     if(!valid())return
     r.readyAt=performance.now()
     const wait=r.free&&!invite&&db.mode!=='bold'?4000:prefs.wait
     delay(wait,()=>{
       if(!valid()||r.el.classList.contains('hint'))return
       if(r.free){reveal();return}
       r.help=true
       if(!reduced())$('.prompt').animate([{scale:1},{scale:1.06},{scale:1}],{duration:620})
       speak(r.key,false,()=>delay(prefs.repeat,()=>{if(valid())reveal()}))
     })
     if(!invite)return
     const line=lines[r.voice]||phrase(r.voice)
     const bubble=document.createElement('div')
     bubble.className='turn'
     bubble.setAttribute('role','status')
     bubble.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round"><path fill="#ceefe5" d="M24 5a18 18 0 1 0 0 34l-2-6c6-2 8-6 8-11l-4-2V12Z"/><path d="M11 14q3-3 6 0M19 25q2 3 6 1M34 16q6 6 0 12M40 11q10 11 0 22"/></svg><b>说说或指指</b><span lang="en">'+line+'</span>'
     stage.append(bubble)
     delay(Math.min(wait-200,db.turns==='all'?6600:4200),()=>bubble.remove())
   })
 }
 function ask(key,el,voice=key,measure=false,auto=false){
   info(db,key).seen++
   const r=ref={key,el,voice,measure,help:false,readyAt:Infinity,wrong:0,free:auto}
   model(r)
   checkpoint()
 }
 function retry(){
  if(!ref||hold)return
  sound.unlock()
  if(k==='echo'){performEcho();return}
  ref.help=true;model(ref)
 }
 $('.prompt').onclick=retry
 stage.addEventListener('soundchange',()=>{if(ref)ref.help=true;retry()})
 function blocked(){
   if(ref&&!hold){ref.help=true;reveal()}
 }
 document.addEventListener('voiceblocked',blocked)
 function done(ms=1050){
   hold=true
   step++;steps()
   if(step===total&&env.complete)env.complete()
   else checkpoint()
   const proceed=()=>{
     if(sound.talking()){delay(85,proceed);return}
     if(step>=total){
       clear();sound.quiet();dead=true;finish()
     }else if(!env.pause())draw()
   }
   delay(ms,proceed)
 }
 function setPose(el,name){if(el?.querySelector('img'))el.querySelector('img').src=url(name)}
 function celebrate(el,water=false){if(el){sparkle(...at(el),10,water);hop(el,8,365)}sound.fx(water?'wave':'pop',step)}
 function burstBubble(el){
   const b=el.querySelector('.bubble')
   if(b)motion(b,[{scale:1,opacity:1},{scale:1.35,opacity:0}],245,{fill:'forwards'})
   sparkle(...at(el),12,true);sound.fx('pop',step)
 }
 function collect(el){
   const basket=$('.basket'),friend=$('.guest')
   if(step<3){
     arc(el,basket,610,.46);el.classList.add('vanish');sound.fx('drop');speak(id===0&&step===2?'three-apples':counts[step])
     delay(600,()=>{
       celebrate(basket)
       const pile=basket.querySelector('.pile')
       if(pile)pile.insertAdjacentHTML('beforeend',img(words[0]))
     })
     done(1200)
   }else{
     arc(el.querySelector('.pile img'),friend)
     el.querySelector('.pile').classList.add('vanish')
     delay(610,()=>{setPose(friend,w===0?'fox-eat':'rabbit-jump');celebrate(friend);speak('yummy')})
     done(1970)
   }
 }
 function drawCollect(){
  const key=words[0],fruit=id===0
  const x=[50,26,72][step],y=[33,36,31][step]
  const contents=img('basket')+'<span class="pile">'+img(key).repeat(step)+'</span>'
  floor.innerHTML=pic(fruit?'fox':'rabbit',24,74,37,'guest grounded')+
   (step===3?obj(key,67,76,34,'basket grounded',contents):'<div class="prop basket grounded" style="'+pos(67,76,34)+'">'+contents+'</div>')+
   (step<3?obj(key,fruit?x:[52,29,73][step],fruit?y:43,30,fruit?'ripe':'ripe root',img(key)+(fruit?'':img('sprout','dirt'))):'')
  const word=step===3?requests[key]:fruit?['apple','another-apple','apple'][step]:key
  ask(key,$('.object'),word,false,true)
 }
 function drawDig(){
   const coords=[[23,69],[75,72],[50,54]]
   floor.innerHTML=pic('fox-hi',18,38,28,'guest grounded')+pic('bucket',83,42,19,'bucket grounded')+
   coords.map(([x,y],i)=>spots.includes(i)?pic(spots.indexOf(i)===2?'pearl':'shell',x,y,22,'treasure grounded'):obj('shell',x,y,26,'sand slot'+i,img('shell')+'<i></i>')).join('')
   if(step===3){
    $('.bucket').outerHTML=obj('shell',82,42,21,'bucket',img('bucket'))
   }
   ask('shell',$('.object'),'shell',false,true)
 }
 function dig(el){
  if(step===3){
    all('.prop.grounded:not(.guest)').forEach((a,i)=>{delay(i*170,()=>{arc(a,el);a.classList.add('vanish')})})
    delay(1000,()=>{celebrate(el);setPose($('.guest'),'fox-jump');speak('wow')})
    done(2100);return
  }
  spots.push(Number(el.className.match(/slot(\d)/)[1]))
  el.classList.add('found');if(step===2)setPose(el,'pearl')
  speak(counts[step]);celebrate(el)
  done(1100)
 }
 function drawGrow(){
   const plants=sequence.map((f,i)=>spots.includes(i)?pic(sequence[spots.indexOf(i)],points(3)[i],69,26,'grown grounded'):obj('flower',points(3)[i],70,28,'seed grounded slot'+i,img('sprout'))).join('')
   floor.innerHTML=pic('can',30,36,26,'can')+pic('rabbit',74,35,28,'guest grounded')+plants
   ask('flower',$('.seed'),step?'flower':'wake-up',false,true)
 }
 function water(el){
  const can=$('.can')
  const [x,y]=at(can),[x2,y2]=at(el),dx=x2-x-el.offsetWidth*.4,dy=y2-y-el.offsetHeight*.95
  const loc='translate('+dx+'px,'+dy+'px)'
  motion(can,[{transform:'none'},{transform:loc+' rotate(36deg)',offset:.38},{transform:loc+' rotate(36deg)',offset:.81},{transform:'none'}],1150)
  delay(450,()=>{sparkle(x2,y2-el.offsetHeight*.42,15,true);sound.fx('wave')})
  delay(800,()=>{
   if(k==='grow'){const flower=sequence[step-1];setPose(el,flower);info(db,flower).seen++;speak(flower);save()}
   else{setPose($('.guest'),'rabbit-jump');speak('wow')}
   celebrate(el);hop($('.guest'))
  })
  done(2370)
 }

 function drawSet(){
  const key=sequence[step],how=support(db,key)
  let items=shuffled([key,...shuffled(words.filter(t=>t!==key)).slice(0,how.count-1)])
  if(k==='sleep')items=sequence.slice(step)
  let scene='',voice=key,measure=true
  if(k==='feed'){
    const guest=pals[(step+(w?0:2))%3]
    voice=requests[key]
    scene=pic(guest,50,37,37,'guest grounded')+'<div class="cloth"></div>'
  }else if(k==='sail'){
    scene=pic('boat',22+step*20,39,31,'boat grounded')+'<div class="surface"></div>'
  }else if(k==='hide'){
    voice='wheres-the-'+key
  }else if(k==='jump'){
    scene=pic(step===0?'apple':step===1?'banana':'strawberry',50,31,19,'snack')
  }else if(k==='pop'||k==='bounce'){
    scene=pic(k==='bounce'?'bear':'fox',50,78,32,'guest grounded')
  }else if(k==='water'){
    scene=pic('can',25,35,22,'can')+pic('rabbit',73,36,27,'guest grounded')
  }else if(k==='sky'){
    scene=pic('fox-hi',50,81,26,'guest grounded')+'<div class="constellation">'+Array.from({length:4},(_,i)=>img('star',i<step?'on':'')).join('')+'</div>'
  }else if(k==='sleep'){
    voice=step===2?'good-night':key
    scene=pic('moon',50,32,19,'moon')+sequence.slice(0,step).map(p=>pic(p+'-sleep',points(3)[sequence.indexOf(p)],65,28,'snooze grounded')).join('')
    measure=false
  }
  const xs=points(items.length)
  scene+=items.map((v,i)=>{
   const x=xs[i],size=items.length===3?28:34
   switch(k){
    case 'hide':return obj(v,x,i%2===0?60:55,size,'hiddenFriend grounded',img(v,'peek')+img('bush','leaves'))
    case 'jump':return obj(v,x,70,size,'bouncer grounded',img(v)+'<i class="pad"></i>')
    case 'pop':return obj(v,x,i===1?37:43,size,'orb', '<i class="bubble"></i>'+img(v))
    case 'swim':return obj(v,x,i===1?48:57,size,'orb swimmer','<i class="bubble"></i>'+img(v))
    case 'feed':return obj(v,x,75,size*.83,'food grounded')
    case 'sail':return obj(v,x,75,size*.82,'cargo','<i class="bubble"></i>'+img(v))
    case 'bounce':return obj(v,x,40,size*.8,'ball')
    case 'water':return obj(v,x,70,size*.88,'plant grounded')
    case 'sky':return obj(v,x,46,v==='big-star'?32:21,'glow')
    case 'sleep':return obj(v,points(3)[sequence.indexOf(v)],65,28,'bedtime grounded',img(v)+img('lantern','lamp'))
   }
  }).join('')
  floor.innerHTML=scene
  ask(key,$('[data-key="'+key+'"]'),voice,measure,items.length===1)
 }
 function completeSet(el){
  const v=el.dataset.key
  const guest=$('.guest'),piece=el.querySelector('.piece img')
  switch(k){
   case 'hide':
    el.classList.add('found');sound.fx('spring');speak('peekaboo')
    delay(300,()=>{setPose(el,v+'-jump');sparkle(...at(el),10)})
    done(1650);break
   case 'jump':{
    setPose(el,v+'-jump')
    const [x,y]=at(el),[tx,ty]=at($('.snack'))
    sound.fx('spring');speak('jump')
    motion(piece,[{transform:'none'},{transform:'translate('+(tx-x)+'px,'+(ty-y)+'px) rotate(9deg)',offset:.5},{transform:'none'}],1250)
    delay(540,()=>{$('.snack').classList.add('vanish');sparkle(tx,ty);sound.fx('pop')})
    delay(1220,()=>{setPose(el,v);speak('down')})
    done(2150);break
   }
   case 'feed':{
    arc(piece,guest);piece.classList.add('vanish')
    delay(660,()=>{
      setPose(guest,guest.querySelector('img').src.includes('fox')?'fox-eat':pals[(step-1+(w?0:2))%3]+'-jump')
      celebrate(guest);speak(step%2?'thank-you':'yummy')
    })
    done(1930);break
   }
   case 'sail':{
    const boat=$('.boat')
    burstBubble(el);arc(piece,boat);piece.classList.add('vanish')
    delay(625,()=>{
     speak('splash');sparkle(...at(boat),10,true)
     motion(boat,[{transform:'none'},{transform:'translate(10vw,-3vh) rotate(-6deg)'},{transform:'translate(20vw,0)'}],920,{fill:'forwards'})
    })
    done(1630);break
   }
   case 'pop':
    burstBubble(el);arc(piece,guest,595);piece.classList.add('vanish');speak('pop')
    delay(575,()=>{setPose(guest,w?'fox-jump':'fox-eat');celebrate(guest)})
    done(1380);break
   case 'swim':{
    burstBubble(el);speak('fish')
    motion(piece,[{transform:'none'},{transform:'translate(5vw,4vh) rotate(15deg)',offset:.18},{transform:'translate(-34vw,-12vh) rotate(-4deg)',offset:.65},{transform:'translate(-105vw,-6vh)'}],1770,{fill:'forwards'})
    done(1800);break
   }
   case 'bounce':{
    const [x,y]=at(piece),[tx,ty]=at(guest),dx=tx-x,dy=ty-y
    speak('down');sound.fx('drop')
    motion(piece,[{transform:'none'},{transform:'translate('+dx+'px,'+dy*.72+'px) rotate(120deg)',offset:.38},{transform:'translate('+(dx*.52)+'px,-13vh) rotate(260deg)',offset:.75},{transform:'rotate(360deg)'}],1850)
    delay(688,()=>{setPose(guest,'bear-jump');celebrate(guest);sound.fx('spring')})
    delay(915,()=>speak('up'))
    done(1950);break
   }
   case 'sky':{
    const next=$('.constellation img:not(.on)')
    arc(piece,next,655,.55);piece.classList.add('vanish')
    delay(656,()=>{next.classList.add('on');sparkle(...at(next));sound.fx('glint');hop(guest)})
    done(1280);break
   }
   case 'water':water(el);break
   case 'sleep':
    setPose(el,v+'-sleep');el.querySelector('.lamp').classList.add('vanish')
    speak(step===2?'sleep':'good-night')
    stage.style.setProperty('--night',.09*(step+1))
    done(1730);break
  }
 }
 let pattern=[],index=0,performing=false
 function drawEcho(){
  const [count,length]=echoSize(db,words,step),keys=shuffled(words).slice(0,count)
  pattern=Array.from({length},()=>shuffled(keys)[0])
  if(pattern.length>1&&pattern.every(v=>v===pattern[0]))pattern[1]=keys.find(v=>v!==pattern[0])
  floor.innerHTML=pic(w===1?'fox-hi':'lantern',50,34,23,'guest')+'<div class="echoSeq">'+pattern.map(v=>'<i>'+img(v)+'</i>').join('')+'</div>'+keys.map((v,i)=>obj(v,points(count)[i],71,26,'tone grounded')).join('')
  ref={key:pattern[0],voice:'lets-play'}
  performEcho()
 }
 function performEcho(){
  if(performing||hold)return
  echoToken++;clear();hold=performing=true;index=0
  all('.hand').forEach(h=>h.remove());all('.tone').forEach(x=>x.classList.remove('hint'))
  all('.echoSeq i').forEach(x=>x.className='')
  const tones=all('.tone')
  function sing(i){
    if(sound.talking()){delay(100,()=>sing(i));return}
    if(i===pattern.length){
      hold=performing=false;echoWait('lets-play')
      return
    }
    const el=tones.find(e=>e.dataset.key===pattern[i])
    const dot=all('.echoSeq i')[i];dot.className='show'
    info(db,pattern[i]).seen++;speak(pattern[i]);hop(el,21,650);sound.fx('tap',words.indexOf(pattern[i]));sparkle(...at(el),5)
    delay(1530,()=>{dot.className='';sing(i+1)})
  }
  delay(350,()=>sing(0))
 }
 let echoToken=0
 function echoWait(line){
  const token=++echoToken,i=index
  ref.el=$('[data-key="'+pattern[i]+'"]')
  const valid=()=>token===echoToken&&index===i&&!hold&&!dead&&!document.hidden
  const prefs=support(db,pattern[i])
  if(!db.sound){speak(pattern[i]);reveal();return}
  speak(line,false,()=>{
   if(!valid())return
   delay(prefs.wait,()=>{
    if(valid())speak(pattern[i],false,()=>delay(prefs.repeat,()=>{if(valid())reveal()}))
   })
  })
 }
 function echoTap(el){
  const v=el.dataset.key
  hop(el);sound.fx('tap',words.indexOf(v));sparkle(...at(el),6)
  if(v!==pattern[index]){echoWait(v);return}
  all('.echoSeq i')[index].className='show'
  el.classList.remove('hint');el.querySelector('.hand')?.remove()
  if(++index===pattern.length){speak(v);hop($('.guest'));done(1540)}
  else echoWait(v)
 }
 function draw(){
  clear();dropTurn();steps();hold=false;ref=null;drag=null
  fx.innerHTML='';floor.className='floor full'
  switch(k){
   case 'pick':drawCollect();break
   case 'dig':drawDig();break
   case 'grow':drawGrow();break
   case 'echo':drawEcho();break
   default:drawSet()
  }
 }
 function tap(el){
   if(dead||hold||!el?.isConnected||!ref)return
   if(k==='echo'){echoTap(el);return}
   dropTurn()
   const v=el.dataset.key,r=ref
   if(v!==r.key){
    r.help=true;r.wrong++;sound.fx('tap')
    hop(el,12);sparkle(...at(el),4)
    if(k==='hide'){el.classList.add('found');delay(1100,()=>el.classList.remove('found'))}
    info(db,v).seen++;save()
    const token=turnSerial
    speak(v,false,()=>{if(!hold&&ref===r&&token===turnSerial)model(r)})
    if(!db.sound)reveal()
    return
   }
   if(l.review)info(db,v).reviewed=today()
   if(r.measure)record(db,v,l.review?'review':k+'-'+w,db.sound&&!r.help&&performance.now()>=r.readyAt&&all('.object').length>1)
   all('.hand,.wish').forEach(x=>x.remove());all('.hint').forEach(x=>x.classList.remove('hint'))
   hold=true
   switch(k){
    case 'pick':collect(el);break
    case 'dig':dig(el);break
    case 'grow':spots.push(Number(el.className.match(/slot(\d)/)[1]));water(el);break
    default:completeSet(el)
   }
 }
 const canDrag=['pick','pop','feed','sail','sky','bounce','swim']
 floor.onpointerdown=e=>{
  if(hold||dead||drag||!e.isPrimary)return
  const el=e.target.closest('.object')
  if(!el)return
  drag={el,x:e.clientX,y:e.clientY,p:e.pointerId,part:el.querySelector('.piece'),moved:false}
  el.setPointerCapture(e.pointerId)
 }
 floor.onpointermove=e=>{
   if(!drag||drag.p!==e.pointerId||!canDrag.includes(k))return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(Math.hypot(dx,dy)<9&&!drag.moved)return
   drag.moved=true;drag.el.style.zIndex=12
   drag.part.style.translate=dx+'px '+dy+'px'
 }
 floor.onpointercancel=()=>{if(drag){drag.part.style.translate='';drag.el.style.zIndex='';drag=null}}
 floor.onpointerup=e=>{
   if(drag&&e.pointerId===drag.p){
    const {el,part}=drag
    drag=null;tap(el)
    part.style.translate='';el.style.zIndex=''
   }
 }
 floor.onclick=e=>{if(!e.detail)tap(e.target.closest('.object'))}
 stage.onclick=e=>{
   if(hold||dead||!ref||e.target.closest('button'))return
   const el=all('.object').find(el=>{const r=el.getBoundingClientRect();return e.clientX>r.left-13&&e.clientX<r.right+13&&e.clientY>r.top-13&&e.clientY<r.bottom+13})
   if(el){tap(el);return}
   if(e.target.closest('.guest')){hop($('.guest'));sound.fx('spring')}
   else{sparkle(e.clientX,e.clientY,5,w===1);sound.fx('tap')}
 }
 function visible(){
  if(document.hidden){dropTurn();if(ref)ref.help=true}
  else if(!dead&&!hold)retry()
 }
 document.addEventListener('visibilitychange',visible)
 draw()
 return ()=>{clear();dead=true;document.removeEventListener('visibilitychange',visible);document.removeEventListener('voiceblocked',blocked)}
}
