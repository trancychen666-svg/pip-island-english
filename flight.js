import {info,fruits,flowers,balls,shuffled,phrase} from './course.js'
import * as sound from './sound.js'
import {url} from './art.js'
import {lines} from './lines.js'

// The child directs a journey. Every path works. No choice here is a comprehension test.
const trips=[
 ['rabbit',0,[...fruits,'carrot'],'拿两个玩具当礼物，让孩子自己选。孩子举高手时说 “Up!” 放低时说 “Down.” 换你来飞。'],
 ['bear',1,balls,'拿一个球，孩子抬手时把球举高，说 “Up!” 放下时说 “Down.” 然后换孩子来指挥。'],
 ['fox',2,flowers,'双手合拢，孩子举手时你说 “Up!” 手指慢慢打开变成一朵花。换孩子当花。'],
 ['rabbit',3,['star','moon','star'],'用手当月亮，举高说 “Up!” 藏进被子说 “Down.” 再一起轻轻说 “Good night.”']
]
export const tripHome=id=>trips[id]?.[3]||''
export function flight({app,db,img,save,homeBtn,audioBtn,dust,sparkle,at,icon}){
 const [pal,isle,items,home]=trips[(db.flights||0)%trips.length]
 const starry=isle===3
 const picked=[],timers=new Set()
 const still=db.motion||matchMedia('(prefers-reduced-motion:reduce)').matches
 let busy=false,landed=false,dead=false,line='lets-play',previous=''
 const later=(ms,f)=>{const id=setTimeout(()=>{timers.delete(id);if(!dead)f()},ms);timers.add(id)}
 const $=s=>app.querySelector(s)
 const move=(el,frames,ms)=>el.animate(frames,{duration:still?1:ms,easing:'ease-in-out',fill:'none'})
 app.innerHTML='<section class="flight full '+(starry?'starlit':'')+'">'+img(starry?'night':'sea','back')+dust(18,true)+
  '<header class="top">'+homeBtn()+'<button class="cloud flightLine" lang="en">'+icon('sound')+'<span></span></button>'+audioBtn()+'</header>'+
  '<div class="horizon">'+img('isle'+isle,'distant')+'</div>'+
  '<div class="airspace"><button class="ship" aria-label="热气球">'+img('balloon')+img('fox-hi','pilot')+'</button><div class="fork"></div></div>'+
  '<div class="freight">'+[0,1,2].map(()=>'<i></i>').join('')+'</div></section>'
 const stage=$('.flight'),ship=$('.ship'),fork=$('.fork'),tray=$('.freight')
 function say(id){
  line=id;$('.flightLine span').textContent=lines[id]||phrase(id)
  sound.say(id)
 }
 function name(key){
  say(key)
  info(db,key).seen++;save()
 }
 $('.flightLine').onclick=()=>say(line)
 say(line)
 function offer(){
  // Repeat one familiar item alongside a different possibility.
  const first=previous||shuffled(items)[0]
  const pair=shuffled([first,shuffled(items.filter(x=>x!==first))[0]])
  fork.innerHTML=pair.map((key,i)=>'<button class="airGift" data-key="'+key+'" aria-label="'+phrase(key)+'"><i class="bubble"></i>'+img(key)+'</button>').join('')
  busy=false
 }
 function toss(el,target,ms,height=45,scale=.48){
  const [x,y]=at(el),[u,v]=at(target),dx=u-x,dy=v-y
  return move(el,[{transform:'none'},{transform:'translate('+dx*.48+'px,'+(dy*.5-height)+'px) rotate(-12deg) scale(.86)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'}],ms)
 }
 function take(i){
  if(busy||landed||!fork.children.length)return
  busy=true
  const orb=fork.children[i],key=orb.dataset.key
  const slot=tray.children[picked.length]
  previous=key
  say(i?'down':'up')
  const [x,y]=at(ship),[u,v]=at(orb)
  move(ship,[{transform:'none'},{transform:'translate('+(u-x)*.67+'px,'+(v-y)*.91+'px) rotate(9deg)',offset:.48},{transform:'translate('+(u-x)*.55+'px,'+(v-y)*.85+'px) rotate(-5deg)',offset:.65},{transform:'none'}],1480)
  move($('.distant'),[{transform:'none'},{transform:'translate(-9vw,'+(i?-5:5)+'vh)'},{transform:'none'}],1450)
  later(710,()=>{
   sound.fx('pop',picked.length);sparkle(...at(orb),11,true)
   orb.querySelector('i').remove()
   fork.children[1-i].style.opacity='0'
   name(key)
   toss(orb,slot,600,40)
  })
  later(1300,()=>{
   slot.innerHTML=img(key);picked.push(key)
   fork.innerHTML='';sound.fx('drop')
   move(slot,[{scale:.75},{scale:1.16},{scale:1}],300)
  })
  later(1700,()=>picked.length===3?land():offer())
 }
 ship.onclick=()=>{if(!busy)take(picked.length%2)}
 fork.onclick=e=>{const b=e.target.closest('button');if(b)take(b===fork.firstElementChild?0:1)}
 // Dragging the balloon vertically also steers it. The same two routes are available by tap.
 let start=null
 ship.onpointerdown=e=>{if(!busy&&e.isPrimary){start=e.clientY;ship.setPointerCapture(e.pointerId)}}
 ship.onpointerup=e=>{if(start!==null&&Math.abs(e.clientY-start)>14)take(+(e.clientY>start));start=null}
 ship.onpointercancel=()=>{start=null}
 function land(){
  landed=true
  stage.classList.add('arrival')
  $('.back').src=url(['orchard','beach','garden','night'][isle])
  $('.horizon').remove();$('.airspace').remove()
  stage.insertAdjacentHTML('beforeend','<button class="recipient" aria-label="'+phrase(pal)+'">'+img(pal)+'</button><div class="souvenirs"></div>')
  const guest=$('.recipient')
  guest.onclick=()=>{if(!busy)give(tray.querySelector('button'))}
  say('hello')
  tray.innerHTML=picked.map(key=>'<button data-key="'+key+'" aria-label="'+phrase(key)+'">'+img(key)+'</button>').join('')
  tray.onclick=e=>give(e.target.closest('button'))
  busy=false
 }
 function give(b){
  if(!b||busy||b.disabled)return
  const guest=$('.recipient'),item=b.querySelector('img'),key=b.dataset.key
  busy=true;b.disabled=true;name(key)
  const remaining=tray.querySelectorAll('button:not(:disabled)').length
  const garden=$('.souvenirs')
  let dest=guest
  if(isle>=2){
   garden.insertAdjacentHTML('beforeend',img(key))
   dest=garden.lastElementChild;dest.style.visibility='hidden'
  }
  toss(item,dest,690,app.clientHeight*.13,isle===0?.32:1)
  later(680,()=>{
   b.style.visibility='hidden';dest.style.visibility=''
   sparkle(...at(dest),8)
   guest.firstElementChild.src=url(pal+(starry&&!remaining?'-sleep':'-jump'))
   if(isle===1){
    const ball=item.cloneNode()
    guest.append(ball);ball.className='returnBall'
    move(ball,[{transform:'none'},{transform:'translate(20vw,-20vh) rotate(190deg)'},{transform:'translate(30vw,40vh) rotate(360deg)'}],940)
    later(930,()=>ball.remove())
   }
   if(!starry)move(guest,[{transform:'none'},{transform:'translateY(-22%) rotate(-6deg)'},{transform:'none'}],680)
   sound.fx(starry?'glint':'spring',remaining)
   if(!remaining){
    db.flights=(db.flights||0)+1
    db.lastTrip={isle,items:picked};save()
   }
  })
  later(1150,()=>{
   if(!remaining)say(starry?'good-night':'thank-you')
   else if(!isle)say('yummy')
  })
  later(1720,()=>{
   if(remaining){guest.firstElementChild.src=url(pal);busy=false;return}
   tray.remove()
   stage.insertAdjacentHTML('beforeend','<div class="arrivalNote"><p>'+home+'</p><div><button class="soft" data-act="map">'+icon('home')+'回小岛</button><button class="soft" data-act="balloon">'+icon('replay')+'再飞一次</button></div></div>')
  })
 }
 offer()
 return ()=>{dead=true;timers.forEach(clearTimeout)}
}
