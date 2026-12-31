import {prime,upNext,background,getGroup,loadedGroup,progress,neededFor} from './assets.js'
import {groupsForLesson} from './packs.js'
import {picker,transferIn,transferOut} from './family.js'
import {flight,tripHome} from './flight.js'
import {mount,url} from './art.js'
import {prepare,preparing,installButton,guide,offline,wechat,device,standalone} from './install.js'
import {together,worlds,lessons,defaults,phrase,sprite,info,level,crossing,pals} from './course.js'
import * as sound from './sound.js'
import {createSaves,keys,characters} from './saves.js'
import {play} from './stage.js'
import {lines} from './lines.js'
const $=s=>document.querySelector(s),app=$('#app'),panel=$('#panel')
const icons={
 plus:'<path d="M12 4v16M4 12h16" stroke-width="4"/>',
 sound:'<path d="M4 9h3l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M4 9h3l5-4v14l-5-4H4z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
 family:'<circle cx="8" cy="6" r="4" fill="currentColor" stroke="none"/><circle cx="17.6" cy="10" r="3.4" fill="currentColor" stroke="none"/><path fill="currentColor" stroke="none" d="M0 18q0-7 8-7 4 0 6 2-5 1-5 8H3q-3 0-3-3m11 3q0-6.5 6.5-6.5T24 19q0 2-3 2z"/>',
 play:'<path d="M5 4.6q0-3.2 2.9-1.7l13 7.6q2.6 1.5 0 3l-13 7.6Q5 22.6 5 19.4Z" stroke-width="1.8" fill="currentColor"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',home:'<path d="M2 11 12 2l10 9M5 10v10h5v-6h4v6h5V10"/>',
 replay:'<path d="M4 9a8.5 8.5 0 1 1 0 6M4 4v5h5"/>',
 music:'<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse fill="currentColor" cx="6" cy="18" rx="3" ry="2.5"/><ellipse fill="currentColor" cx="18" cy="16" rx="3" ry="2.5"/>',
 check:'<path d="m4 13 5 5L21 6"/>',swap:'<path d="m3 7 17 0-4-4M21 17H4l4 4"/>',
 book:'<path d="M2 4Q7 3 12 6q5-3 10-2v16q-5-1-10 1-5-2-10-1ZM12 6v15"/>',
 rest:'<path d="M10 3C6 10 14 18 21 14A9 9 0 1 1 10 3Z"/>'
}
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>'
const img=(name,cl='')=>'<img draggable="false" class="'+cl+'" alt="" src="'+url(name)+'">'
const slots=createSaves((()=>{try{return window.localStorage}catch{return null}})())
let shown=[],active=null,db=defaults(),screen='',dispose=null,toastTimer,spent=0,restDue=false
let practiceDb=null,practiceId=null,practiceWorld=0
const sessions=characters.map(()=>({spent:0,restDue:false}))
function conflict(){
 choose()
 toast('进度已在其他页面更新，请重新选择存档')
}
function save(){
 const file=active
 if(file&&!file.save())queueMicrotask(()=>{if(active===file)conflict()})
}
function config(){
 document.body.classList.toggle('still',db.motion)
 sound.configure(db);save()
}
function slotTitle(d){
 if(!d)return '从第 1 关开始'
 if(d.unreadable)return '无法读取记录'
 if(d.completed===lessons.length)return '全部通关'
 return worlds[Math.floor(d.completed/5)][0]+' · 第 '+(d.completed%5+1)+' 关'
}
function choose(){
 reset('slots')
 if(active)sessions[active.i]={spent,restDue}
 active=null
 sound.configure({sound:false,music:false})
 shown=slots.entries()
 const full=shown.every(s=>s.data)
 const note=!slots.persistent?'浏览器无法保存，进度仅本次有效':full?'存档已满，家长可在管理存档中腾出一格':'进度自动保存在本机浏览器'
 const buttons=shown.map(({data:d},i)=>{
  const {name,avatar,background}=characters[i],bad=d?.unreadable
  const label=bad?'请家长帮忙':!d?'新开冒险':d.completed===lessons.length?'重游小岛':'继续冒险'
  const stars=d&&!bad?'<span class="score">'+img('gold')+d.completed+'<small>/'+lessons.length+'</small></span>':''
  return '<button data-act="'+(bad?'manage':'openSlot')+'" data-i="'+i+'" class="saveSlot '+(d?'occupied':'fresh')+'" aria-label="存档 '+(i+1)+' '+name+'，'+slotTitle(d)+(stars?'，'+d.completed+' 颗星星':'')+'，'+label+'">'+
   '<span class="vista">'+img(background,'scenery')+img(avatar,'companion')+'</span>'+
   '<span class="fileNo">'+(i+1)+'</span>'+stars+
   '<span class="fileLabel"><b>'+name+'</b><span>'+slotTitle(d)+'</span><span class="fileAction">'+icon(d?'play':'plus')+label+'</span></span></button>'
 }).join('')
 app.innerHTML='<section class="files full">'+img('sea','back')+dust(20)+img('balloon','floatingBalloon')+
 '<header><img src="'+url('logo')+'" alt="Pip’s Island 皮皮英语岛"><h1>选择冒险存档</h1></header>'+
 '<div class="slotRow">'+buttons+'</div><footer><div class="installTools"><button class="cloud hear" data-act="sample" aria-label="试听真人英语">'+icon('sound')+'试听</button><button class="cloud" data-act="manage">'+icon('family')+'管理存档</button>'+installButton()+'</div><p>'+(wechat&&slots.persistent?'微信里可直接玩，常玩建议用 '+device:slots.persistent&&!full?(standalone()?'主屏幕存档':'浏览器存档')+' · '+offline():note)+'</p></footer></section>'
}
function openSlot(i){
 const file=slots.open(i,shown[i])
 if(!file){conflict();return}
 active=file;db=file.data
 spent=sessions[i].spent;restDue=sessions[i].restDue
 upNext(db.completed);config();map();if(db.sound)sound.say('hello');else toast('当前存档已静音，点右上角喇叭打开声音')
}
function manage(){
 // Re-read the three entries once. Deletion is tied to this exact snapshot.
 shown=slots.entries()
 modal('<h2>管理存档</h2><p>切换到浏览器或主屏幕时，先在这里导出进度码，再到新入口的空位导入。两边独立保存。</p><div class="saveList">'+
 shown.map(({data:d},i)=>'<div>'+img(characters[i].avatar)+'<span><b>存档 '+(i+1)+' · '+characters[i].name+'</b><small>'+(d?slotTitle(d):'空存档')+'</small></span><div class="slotActions">'+
 (d?(d.unreadable?'':'<button class="soft" data-act="export" data-i="'+i+'">导出</button>')+'<button class="clear" data-act="wipe" data-i="'+i+'">清空</button>':slots.persistent?'<button class="soft" data-act="import" data-i="'+i+'">导入</button>':'')+'</div></div>').join('')+
 '</div>'+(!slots.persistent?'<p>这里无法持久保存，请换浏览器导入。</p>':'')+'<button class="soft" data-act="slots">'+icon('swap')+'选择存档</button>','compact manager')
}
function confirmClear(i){
 const d=shown[i]?.data
 if(!d)return
 modal(img(characters[i].avatar,'gateFox')+'<h2>清空存档 '+(i+1)+'？</h2><p>'+characters[i].name+' · '+slotTitle(d)+(d.unreadable?'':' · '+d.completed+' 颗星')+'</p>'+
 '<p>这一格的进度、贴纸、学习记录和设置将永久删除。其他两格不受影响。</p><button class="soft" data-act="cancel">保留记录</button><button class="clear" data-act="erase" data-i="'+i+'">确认清空存档 '+(i+1)+'</button>','compact')
 // Don't treat the second tap of a double-tap as confirmation.
 const erase=panel.querySelector('[data-act="erase"]')
 erase.disabled=true
 setTimeout(()=>{if(erase.isConnected)erase.disabled=false},700)
}
function clearSlot(i){
 if(!shown[i]?.data||!slots.remove(i,shown[i].raw)){
   choose();toast('未能清空，请检查存档或浏览器存储设置');return
 }
 choose()
 sessions[i]={spent:0,restDue:false}
 toast('存档 '+(i+1)+' 已腾出，可以新开冒险了')
}
window.addEventListener('storage',e=>{
 if(e.key!==null&&!keys.includes(e.key))return
 if(active?.changed())conflict()
 else if(screen==='slots'||panel.classList.contains('copySheet')||panel.querySelector('[data-act="wipe"],[data-act="erase"]'))choose()
})
function toast(msg){
 const box=$('#toast');box.textContent=msg;box.className='visible';clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>box.className='',2700)
}
function at(el){let b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]}
function sparkle(x,y,n=10,water=false){
 if(db.motion)return
 for(let i=0;i<n;i++){
  const dot=document.createElement('i');dot.className='burst'
  const r=Math.random()*60+34,angle=i/n*Math.PI*2
  dot.style.cssText='left:'+x+'px;top:'+y+'px;background:'+(water?['#b6fffa','#fff','#a3efff']:['#fffccc','#ffcb30','#fff','#ff9643'])[i% (water?3:4)]+';'+(water?'border-radius:50%;clip-path:none;':'')
  app.append(dot)
  const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r
  dot.animate([{transform:'translate(-50%,-50%) scale(.2)'},{transform:'translate('+dx*.75+'px,'+(dy*.75-18)+'px) scale(1)',opacity:1,offset:.53},{transform:'translate('+dx+'px,'+(dy+12)+'px) scale(.3) rotate(50deg)',opacity:0}],{duration:510+Math.random()*340}).onfinish=()=>dot.remove()
 }
}
function dust(n=16,sky=false){
 return '<div class="sparkles">'+Array.from({length:n},(_,i)=>'<i style="left:'+Math.random()*100+'%;top:'+((sky?0:31)+Math.random()*(sky?100:69))+'%;animation-delay:-'+Math.random()*6+'s;animation-duration:'+(3+Math.random()*3)+'s"></i>').join('')+'</div>'
}
function reset(next){
 dispose?.();dispose=null;practiceDb=null;practiceId=null;close();screen=next;app.innerHTML='';$('#toast').className='';$('#toast').textContent='';sound.quiet()
}
function close(){if(screen==='slots')sound.quiet();if(panel.open)panel.close();panel.innerHTML=''}
function modal(content,theme=''){
 panel.className=theme;panel.innerHTML='<button class="close round" data-act="close" aria-label="关闭">'+icon('close')+'</button>'+content
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function audioBtn(){return '<button class="round sound" data-act="sound" aria-label="'+(db.sound?'关闭声音':'打开声音')+'">'+icon(db.sound?'sound':'mute')+'</button>'}
function toggle(){
 db.sound=!db.sound;config();document.querySelectorAll('.sound').forEach(el=>el.outerHTML=audioBtn())
 if(practiceDb)practiceDb.sound=db.sound
 if(db.sound&&screen!=='play')sound.say('hello')
 if(screen==='play')$('.stage')?.dispatchEvent(new Event('soundchange'))
}
const homeBtn=()=>'<button class="round" aria-label="回到小岛" data-act="map">'+icon('home')+'</button>'
function layout(){
 if(screen!=='map')return
 const w=app.clientWidth,h=app.clientHeight,portrait=w<=h,wide=w/h>1.95,slim=w/h<.66
 const loc=portrait?[[31,73,58,45],[73,54,43,34],[26,40,41,32],[75,slim?32:30,37,30]]:[[22,wide?59:60,39,63],[46,39.5,23,35],[62.5,70,25.5,40],[82.7,39,24,37]]
 document.querySelectorAll('.land').forEach((el,i)=>{
  const [x,y,a,b]=loc[i];el.style.cssText='--x:'+x+'%;--y:'+y+'%;--w:'+a+'vw;--h:'+b+'dvh'
 })
 const path=portrait?'M31 76 C60 83 44 59 73 59 S21 60 26 46 S55 26 75 35':'M21 67 C49 75 37 47 46 45 C61 45 44 76 63 78 C81 79 72 48 83 45'
 const scaled=path.replace(/(\d+) (\d+)/g,(_,x,y)=>x*w/100+' '+y*h/100)
 const p=$('.trail path');p.setAttribute('d',scaled)
 const s=Math.max(4,Math.min(w/166,h/88,13))
 p.setAttribute('stroke-width',s);p.setAttribute('stroke-dasharray','.1 '+s*2.15)
}
function map(){
 reset('map')
 const cur=Math.min(3,Math.floor(db.completed/5)),review=crossing(db)
 app.innerHTML='<section class="map">'+img('sea','back')+dust(28)+'<header class="top"><div class="actions saveTools"><button class="cloud switchFile" data-act="slots" aria-label="切换存档，当前存档 '+(active.i+1)+'">'+img(characters[active.i].avatar)+'<span>存档 </span>'+(active.i+1)+icon('swap')+'</button><button class="cloud counter" aria-label="已收集 '+db.completed+' 颗星星" data-act="collection">'+img('gold')+db.completed+'</button></div><div class="actions">'+audioBtn()+'<button data-act="parent" aria-label="家长区" class="cloud">'+icon('family')+'家长区</button></div></header><img class="logo" src="'+url('logo')+'" alt="Pip’s Island 皮皮英语岛">'+
 '<svg class="trail" aria-hidden="true"><path/></svg>'+
 worlds.map(([name,,en],i)=>{
  const locked=i>cur,next=i===cur&&db.completed<20
  return '<button aria-label="'+name+' '+en+' '+(locked?'尚未解锁':next?(db.completed||db.checkpoint?.step?'继续冒险':'开始冒险'):'再次探索')+'" data-act="world" data-i="'+i+'" class="land '+(next?'current':locked?'locked':'open')+'">'+img('isle'+i,'isle')+
   (i===cur?'<span class="shadow"></span>'+img('fox-hi','smallPip'):'')+
   (next?'<span class="start">'+icon('play')+(db.completed||db.checkpoint?.step?'继续冒险':'开始冒险')+'</span>':'<span class="tinycap '+(locked?'':'done')+'">'+img(locked?'lock':'gold')+name+'</span>')+'</button>'
 }).join('')+
 '<button class="toy toy-boat" data-act="boat" aria-label="'+(review?'小船带来了老朋友':'玩一玩小帆船')+'">'+img('boat')+(review?'<span class="returning">'+icon('play')+'</span>':'')+'</button><button class="toy toy-air" data-act="balloon" aria-label="热气球，飞去送礼物">'+img('balloon')+'<span>飞一飞</span></button>'+
 '<button class="book" data-act="collection">'+img('journal')+'<span>贴纸册</span></button></section>'
 layout()
 if(!slots.persistent)toast('浏览器未开启存储，本次进度只能暂时保留')
}
const resizeObserver=new ResizeObserver(layout);resizeObserver.observe(app)
function waitForSpeech(groups,next){
 const keys=groups.filter(k=>!loadedGroup(k))
 if(!db.sound||!keys.length)return false
 const dlg=document.createElement('dialog')
 dlg.className='compact travel'
 dlg.innerHTML=img('boat','gateFox')+'<h2>小船正在送来英语声音</h2><progress max="100"></progress><p role="status"></p><button class="soft" hidden>再试一次</button><button class="textbtn">返回</button>'
 document.body.append(dlg)
 const bar=dlg.querySelector('progress'),label=dlg.querySelector('p'),retry=dlg.querySelector('.soft')
 let timer
 function closeWait(){clearInterval(timer);dlg.close();dlg.remove()}
 dlg.querySelector('.textbtn').onclick=closeWait
 dlg.oncancel=closeWait
 function show(){
  const percent=progress(keys);bar.value=percent
  label.textContent='正在准备这一关 · '+percent+'%'
 }
 async function run(){
  retry.hidden=true;show();timer=setInterval(show,130)
  try{
   await Promise.all(keys.map(k=>getGroup(k)))
   if(!dlg.isConnected)return
   closeWait();next()
  }catch{
   clearInterval(timer)
   label.textContent='声音还没送到，请检查网络再试。'
   retry.hidden=false
  }
 }
 retry.onclick=run
 dlg.showModal();run()
 return true
}
function start(id){
 if(!Number.isInteger(id)||id<0||id>=20||id>db.completed)return
 upNext(id)
 if(waitForSpeech(groupsForLesson(id),()=>start(id)))return
 reset('play');db.last=id;save()
 const first=id===db.completed
 dispose=play({app,db,l:lessons[id],save,icon,img,homeBtn,audioBtn,dust,sparkle,at,complete:()=>complete(id,first),finish:()=>finish(id,first),toast,pause:()=>{if(restDue){rest();return true}return false}})
}
// A parent can lend the child a practice session without leaving settings open.
function practice(id){
 if(!lessons[id]||!active)return
 upNext(id)
 if(waitForSpeech(groupsForLesson(id),()=>practice(id)))return
 reset('play')
 practiceId=id
 practiceWorld=lessons[id].world
 practiceDb={...db,stats:JSON.parse(JSON.stringify(db.stats)),runs:{...db.runs},checkpoint:null}
 const l=lessons[id]
 const pickButton=()=>homeBtn()+'<button class="round" data-act="pickAgain" aria-label="自由练习，换一关">'+icon('book')+'</button>'
 dispose=play({app,db:practiceDb,l,save:()=>{},icon,img,homeBtn:pickButton,audioBtn,dust,sparkle,at,toast,
   pause:()=>{if(restDue){rest(l);return true}return false},
   finish:()=>{
    screen='practiceEnd'
    app.querySelectorAll('.prompt,.object').forEach(b=>b.disabled=true)
    const wrap=document.createElement('section')
    wrap.className='ending practiceEnd'
    wrap.innerHTML='<div class="endcard"><div class="prize">'+img(l.prize)+'</div><h2>'+l.name+' · 玩好啦</h2><p class="homeTip">'+l.home+'</p><div class="endbuttons"><button class="round" data-act="practice" data-i="'+id+'" aria-label="再玩一次">'+icon('replay')+'</button>'+
     (restDue?'<button class="primary" data-act="rest">休息一下</button>':'<button class="primary" data-act="pickAgain">'+icon('book')+'换一关</button>')+
     '<button class="round" aria-label="回到小岛" data-act="map">'+icon('home')+'</button></div></div>'
    app.append(wrap);sound.fx('glint')
   }})
}
function pickAgain(){
 if(practiceId===null)return
 if(restDue){rest(lessons[practiceId]);return}
 map()
 modal('<h2>自由选关</h2>'+picker(db,img,icon,practiceWorld)+'<button class="textbtn" data-act="map">回到小岛</button>','parent practiceList')
}
function changeIsland(i){
 if(!worlds[i])return
 practiceWorld=i
 panel.querySelector('.pickArea').outerHTML=picker(db,img,icon,i)
}
function revisit(l){
 if(waitForSpeech(neededFor([...l.words,'thank-you','splash']),()=>revisit(l)))return
 reset('play')
 dispose=play({app,db,l,save,icon,img,homeBtn,audioBtn,dust,sparkle,at,toast,
   pause:()=>{if(restDue){rest();return true}return false},
   finish:()=>{
    if(restDue){rest();return}
    map();sound.say('thank-you')
    sparkle(...at($('.toy-boat')))
   }})
}
function island(i){
 if(db.completed<i*5){
  modal(img('isle'+i,'peekIsle')+'<h2>'+worlds[i][0]+'</h2><p>'+worlds[i][2]+'</p><p>玩完「'+worlds[i-1][0]+'」就能到这里啦！</p><button class="primary" data-act="continue">'+icon('play')+'继续冒险</button>','compact')
 }else if(db.completed<(i+1)*5)start(db.completed)
 else shelf(i)
}
function shelf(i){
 modal('<h2>'+worlds[i][0]+'</h2><p>'+worlds[i][2]+'</p><div class="shelf">'+lessons.slice(i*5,i*5+5).map(l=>'<button data-act="play" data-i="'+l.id+'" '+(l.id>db.completed?'disabled':'')+'>'+img(l.id>db.completed?'lock':l.prize)+'<span>'+l.name+'</span></button>').join('')+'</div>','shelfPanel')
}
// Save the reward immediately, even if the final animation is interrupted.
function complete(id,first){
 const l=lessons[id]
 db.runs[id]=(db.runs[id]||0)+1
 if(first){db.completed++;db.book.push(l.prize)}
 if(db.checkpoint?.id===id)db.checkpoint=null
 save()
}
function finish(id,first){
 const l=lessons[id],final=id===19,end=id%5===4
 const msg=final?'晚安，皮皮':end&&first?worlds[l.world+1][0]+'开放啦！':first?'收到了新贴纸！':'又见面啦！'
 const stop=restDue||end
 app.querySelectorAll('.object,.prompt').forEach(el=>el.disabled=true)
 const wrap=document.createElement('section');wrap.className='ending'
 wrap.innerHTML='<div class="endcard">'+(end&&first&&!final?img('isle'+(l.world+1),'newIsle'):'<button class="prize" data-act="prize" aria-label="听听贴纸">'+img(l.prize)+'</button>')+
 '<h2>'+msg+'</h2><p class="homeTip"><b>和家人一起玩</b>　'+l.home+'</p>'+
 '<div class="endbuttons"><button class="round" data-act="replay" aria-label="再玩一次">'+icon('replay')+'</button>'+
 (stop?'<button class="primary" data-act="rest">'+icon('rest')+'休息一下</button>':'<button class="primary" data-act="next">'+icon('play')+'下一关</button>')+
 '<button class="round" aria-label="打开贴纸册" data-act="collection">'+icon('book')+'</button></div><button class="textbtn" data-act="map">回到小岛</button></div>'
 app.append(wrap);screen='end';sound.fx('glint');if(first&&!final&&id%5===0)sound.say('we-did-it')
 sprinkle(wrap)
}
function sprinkle(wrap){sparkle(...at(wrap.firstElementChild.firstElementChild),14)}

function stickerVoice(id){
 if(id==='fox-jump')return 'jump'
 if(id==='boat')return 'boat'
 if(id==='lantern')return 'good-night'
 return id
}
function collection(){
 modal('<h2>我的贴纸册</h2><div class="collectline">'+img('gold')+'<strong>'+db.completed+' / 20</strong><button class="soft" data-act="theatre">'+icon('play')+'贴纸剧场</button></div><div class="album">'+worlds.map(([name],i)=>'<section><button class="worldname" data-act="shelf" data-i="'+i+'">'+name+'<small>'+(db.completed>=i*5?'选关':'未开放')+'</small></button><div>'+lessons.slice(i*5,i*5+5).map(l=>'<button class="sticker" aria-label="'+l.name+'" data-act="'+(db.completed>l.id?'sticker':db.completed===l.id?'play':'locked')+'" data-i="'+l.id+'">'+(db.completed>l.id?img(l.prize):l.id===db.completed?'<span class="now">'+icon('play')+'</span>':img(l.prize,'outline'))+'</button>').join('')+'</div></section>').join('')+'</div><p>点亮的贴纸会说英语。点岛名可以选关重玩。</p>','albumPanel')
}
function theatre(bg=db.sceneBg||0){
 reset('theatre');db.sceneBg=bg
 const choices=[...new Set(['fox-hi','apple','blue-ball',...db.book])]
 app.innerHTML=img(worlds[bg][1],'back')+'<div class="top">'+homeBtn()+'<div class="actions"><button class="cloud" data-act="change">'+icon('swap')+'换场景</button><button class="round" aria-label="收起贴纸" data-act="undo">'+icon('replay')+'</button>'+audioBtn()+'</div></div><section class="theatre"></section><section class="tray">'+choices.map((id,i)=>'<button aria-label="'+phrase(stickerVoice(id))+'" data-act="place" data-i="'+i+'">'+img(id)+'</button>').join('')+'</section>'
 const area=$('.theatre')
 let pendingFood=-1,session=0
 const edible=id=>['apple','banana','strawberry','carrot'].includes(id)
 const animal=id=>pals.includes(id.split('-')[0])
 const reduce=db.motion||matchMedia('(prefers-reduced-motion:reduce)').matches
 function gesture(el,src,restore,ms=1400){
  const im=el.firstElementChild
  im.src=url(src)
  setTimeout(()=>{if(im.isConnected)im.src=url(restore)},ms)
 }
 function feed(i,j){
  const fruit=area.children[i],friend=area.children[j],snack=db.scene[i],pal=db.scene[j]
  if(!fruit||!friend||!edible(snack.id)||!animal(pal.id))return
  pendingFood=-1
  const [x,y]=at(fruit),[a,b]=at(friend),dx=a-x,dy=b-y
  const host=pal.id.split('-')[0]
  fruit.classList.remove('ready')
  fruit.style.zIndex=6
  const before=session
  const arc=fruit.animate([{transform:'none'},{transform:'translate('+dx*.6+'px,'+(dy*.6-45)+'px) scale(.78)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.15)',opacity:.1}],{duration:reduce?5:510,fill:'forwards',easing:'ease-in'})
  arc.onfinish=()=>{
    if(!area.isConnected||session!==before)return
    sound.say(Math.random()>.5?'yummy':'thank-you')
    db.scene.splice(i,1);draw()
    const el=area.children[db.scene.indexOf(pal)]
    gesture(el,host==='fox'?'fox-eat':host+'-jump',pal.id)
    sparkle(...at(el),10)
  }
 }
 function bounce(el,i){
   const m=db.scene[i]
   if(reduce)return
   const {width:w,height:h}=area.getBoundingClientRect()
   const r=el.offsetWidth*.46,frames=[],floor=h-r
   let x=m.x*w/100,y=m.y*h/100,vx=(x<w*.5?1:-1)*w*.57,vy=-h*.82
   const dt=1/50
   for(let n=0;n<115;n++){
     frames.push({left:x+'px',top:y+'px',rotate:n*7+'deg'})
     x+=vx*dt;y+=vy*dt;vy+=h*2.2*dt
     if(x<r||x>w-r){x=Math.max(r,Math.min(w-r,x));vx*=-.85}
     if(y<r&&vy<0){y=r;vy*=(-.5)}
     if(y>floor){y=floor;vy*=-.62;vx*=.78;if(Math.abs(vy)<h*.11)break}
   }
   el.animate(frames,{duration:frames.length*20})
   m.x=Math.max(12,Math.min(88,x*100/w));m.y=Math.min(90,y*100/h)
   el.style.left=m.x+'%';el.style.top=m.y+'%';save()
 }
 function draw(){
  session++
  area.innerHTML=db.scene.map((item,i)=>'<button aria-label="'+phrase(stickerVoice(item.id))+'" class="puppet" style="left:'+item.x+'%;top:'+item.y+'%" data-index="'+i+'">'+img(item.id)+'</button>').join('')
  save()
 }
 function animate(el,i){
  const id=db.scene[i].id
  if(animal(id)&&pendingFood>=0&&edible(db.scene[pendingFood]?.id)){
    feed(pendingFood,i);return
  }
  area.querySelectorAll('.ready').forEach(n=>n.classList.remove('ready'))
  pendingFood=-1
  if(edible(id)){pendingFood=i;el.classList.add('ready')}
  const word=id==='fox-hi'?'hello':stickerVoice(id)
  sound.say(word)
  if(id.endsWith('-ball')){bounce(el,i);return}
  if(id==='moon'||id==='lantern'){
    db.scene.forEach(({id:p},j)=>{if(animal(p))gesture(area.children[j],p.split('-')[0]+'-sleep',p,2900)})
  }
  if(animal(id)&&id!=='fox-jump')gesture(el,id.split('-')[0]+'-jump',id,800)
  if(id.endsWith('-fish')&&!reduce)el.animate([{translate:'-50% -50%'},{translate:'-105% -64%'},{translate:'-50% -50%'}],{duration:1510})
  if(!db.motion)el.animate([{transform:'translateY(0)'},{transform:'translateY(-18%) rotate(7deg)'},{transform:'translateY(0)'}],{duration:480})
  sparkle(...at(el),5)
 }
 draw()
 let drag=null
 area.onpointerdown=e=>{
  const el=e.target.closest('.puppet');if(!el||drag)return
  const i=+el.dataset.index
  drag={i,el,p:e.pointerId,x:e.clientX,y:e.clientY,moved:false};el.setPointerCapture(e.pointerId);el.style.zIndex=5
  sound.unlock()
 }
 area.onpointermove=e=>{
  if(!drag||drag.p!==e.pointerId)return
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10)return
  drag.moved=true
  drag.el.getAnimations().forEach(a=>a.cancel())
  const r=area.getBoundingClientRect(),item=db.scene[drag.i]
  const clamp=v=>Math.min(88,Math.max(12,v))
  item.x=clamp(100*(e.clientX-r.x)/r.width);item.y=clamp(100*(e.clientY-r.y)/r.height)
  drag.el.style.left=item.x+'%';drag.el.style.top=item.y+'%'
 }
 area.onpointerup=area.onpointercancel=e=>{
  if(!drag)return
  const {el,i,moved}=drag;el.style.zIndex='';drag=null;save()
  if(e.type==='pointercancel'||!db.scene[i])return
  if(!moved){animate(el,i);return}
  if(edible(db.scene[i].id)){
   const near=db.scene.findIndex((s,j)=>{if(!animal(s.id))return false
     const [x,y]=at(area.children[j])
     return Math.hypot(x-e.clientX,y-e.clientY)<el.offsetWidth*.8
   })
   if(near>=0){feed(i,near);return}
  }
  animate(el,i)
 }
 area.onclick=e=>{if(e.detail===0&&e.target.closest('.puppet')){const el=e.target.closest('.puppet');animate(el,+el.dataset.index)}}
 $('.tray').onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   sound.unlock()
   if(db.scene.length>=10){db.scene.shift();pendingFood--}
   const pts=[[50,65],[24,58],[77,54],[31,25],[65,18],[48,80],[83,82],[14,35],[81,34],[17,84]]
   const [x,y]=pts[db.scene.length];db.scene.push({id:choices[b.dataset.i],x,y})
   draw();animate(area.lastElementChild,db.scene.length-1)
 }
}
function gate(next=parent){
 const a=10+Math.floor(Math.random()*6),b=3+Math.floor(Math.random()*5)
 modal(img('fox-oh','gateFox')+'<h2>请家长来帮忙</h2><p>算一算，进入家长区</p><form id="gate"><label>'+a+' + '+b+' = <input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="2" required aria-label="算式答案"></label><button class="soft">进入</button></form><p id="try"></p>','compact')
 $('#gate').onsubmit=e=>{e.preventDefault();if(Number($('#gate input').value)===a+b)next();else{$('#try').textContent='再算一下吧';$('#gate input').value=''}}
}
function parent(tab=0,keep=false){
 const stats=Object.entries(db.stats).filter(([,s])=>s.seen),multi=stats.filter(([,s])=>level(s)===3)
 const current=lessons[db.last]
 const {routine:[topic,first,next,tryIt],example,hint}=together(db)
 const family='<h3>今天的小任务 · '+topic+'</h3><p><b>'+first+'　'+next+'</b><br>'+tryIt+'</p><h3>换个地方遇见 '+example+'</h3><p>'+hint+'</p>'+
 (db.lastTrip?'<h3>孩子的热气球之旅 · '+db.flights+' 次</h3><p>上次带去了 '+db.lastTrip.items.map(phrase).join('、')+'。'+tripHome(db.lastTrip.isle)+'</p>':'<h3>去热气球上玩</h3><p>地图左上角点「飞一飞」。孩子自己决定往上或往下飞。点礼物就能飞过去，带上三件后送给小动物。每条路都行，只计接触。</p>')
 const buttons=(key,items)=>'<div class="segments">'+items.map(([v,t])=>'<button class="'+(db[key]===v?'selected':'')+'" data-act="option" data-key="'+key+'" data-value="'+v+'" aria-pressed="'+(db[key]===v)+'">'+t+'</button>').join('')+'</div>'
 const panels=[
 '<div class="summary">'+[[db.completed+'/20','完成关卡'],[stats.length,'接触词项'],[multi.length,'跨天跨场景']].map(([v,t])=>'<div><strong>'+v+'</strong>'+t+'</div>').join('')+'</div>'+family+'<h3>听懂了，还是跟着提示点？</h3><p>完整听完第一遍，在两个或更多目标中，无提示地一次选中才计入独立反应。重听或提前点按不计入。至少 3 次独立反应，覆盖 2 天和 2 种场景，才标记跨天跨场景。数据只反映游戏行为，无法判定掌握或口语水平。</p>'+
 (stats.length?'<div class="statrows"><div><b>词项</b><b>接触</b><b>独立</b><b>其余完成</b></div>'+stats.sort((a,b)=>b[1].solo-a[1].solo).map(([k,s])=>'<div><b>'+phrase(k)+(level(s)===3?' ✦':'')+'</b><span>'+s.seen+'</span><span>'+s.solo+'</span><span>'+s.help+'</span></div>').join('')+'</div><p class="fine">单目标和模仿只计接触。提示、试探、静音或快速点击后的完成归入其余完成。✦ 表示跨天跨场景。</p>':'<p class="empty">先和皮皮摘一个苹果吧。玩过一关后，这里会留下观察记录。</p>'),
 '<h3>陪玩方式</h3>'+buttons('mode',[['auto','自适应'],['gentle','亲子起步'],['bold','轮流挑战']])+'<p>'+({auto:'有选择时先让孩子听完，等 6 至 8.5 秒，再单独说一次目标词。再等 4.5 秒才给视觉提示。连续两次独立选中同一词后可增加到三个物件。点上方英文随时重听。',gentle:'适合 2 岁起或刚接触英语。听辨时尽量只摆两个物件，听完后等 4.5 秒再重复词，之后再等 3 秒才指给孩子看。回声每次只模仿一个声音。',bold:'适合能听懂熟悉短句、喜欢轮流玩的孩子。最多三个物件，听完后先等 10 秒再重复，回声从两步到三步。'})[db.mode]+'</p><h3>回应邀请</h3>'+buttons('turns',[['story','故事对话'],['all','多说一说'],['off','只听和玩']])+'<p>故事对话在 7 关里给孩子留出跟说的时间。多说一说会在更多场景邀请孩子，等候也更长。可以只说一个词，随时点物品继续。游戏不使用麦克风，听不到孩子的声音，也不判分。</p><h3>休息提醒</h3>'+buttons('rest',[[5,'5 分钟'],[10,'10 分钟'],[15,'15 分钟']])+'<p>只累计本次打开后在前台游玩的时间。到点会在完成当前小步骤时提醒休息，每个岛结束也会停一停。</p><h3>背景音乐</h3>'+buttons('music',[[true,'开启'],[false,'关闭']])+'<h3>动态效果</h3>'+buttons('motion',[[false,'随系统'],[true,'减少动画']])+'<h3>本机数据</h3><p>'+(slots.persistent?'三个存档独立保存。点地图左上角的动物头像可以切换存档。进度和设置保存在本机当前浏览器。清除站点数据或切换设备可能会丢失进度。':'此浏览器禁止存储，关闭后无法保留进度。')+'微信、Safari 和主屏幕的存档可能分开，点「管理存档」可以迁移。游戏不要求儿童注册、录音或填写身份信息，不接广告和第三方统计。托管服务可能会记录访问日志。真人单词录音来自 Dvortygirl，部分短语由独立单词组合，情景台词含合成配音。<a href="credits.html" target="_blank" rel="noopener">录音来源与许可</a></p><button class="soft" data-act="manage">管理存档</button>',
 '<h3>2 到 3 岁 · 跟着兴趣走</h3><p>先玩一个动作。坐在一起点一下苹果，等孩子看、指、碰或发声，你再说 Apple。想换玩法时去地图点「飞一飞」，孩子决定方向，家长跟着做。一次玩完一个小回合就可以停。</p><h3>3 到 4 岁 · 换我来带你</h3><p>从熟悉的词走到短句。找兔子时先等孩子回应 Where’s the rabbit? 野餐时轮流要东西，允许孩子只递不说。回声里先模仿一个，再试两个。按孩子的反应调整，年龄只作参考。</p><h3>这关在家玩 · '+current.name+'</h3><p>'+current.home+'</p><h3>第一次玩</h3><p>由家长打开网站。选一个小动物，点「新开冒险」，再点「开始冒险」，先自己点一下苹果，再让孩子试。点顶部英语可以重听。请开小音量，坐在一起，孩子转身或想停就收起来。</p><h3>先听，再做，最后轮流说</h3><p>2 岁左右可以只点、看、指。孩子熟悉后，试试由家长听指令，孩子举玩具。再大些，可以轮流说 “An apple, please.” 和 “Thank you!” 每个阶段都可以用动作回应。</p><h3>看到「说说或指指」时</h3><p>家长可以先指向自己，说 “An apple, please.” 再把手掌朝向孩子，等一等。孩子说 “Apple” 或伸手指也很好。点一下水果，让小动物接住。下次把玩具苹果拿来，换孩子当客人。点上方英文可以再听。</p><h3>先听一遍，再陪孩子玩</h3><div class="models">'+['look-apple','three-apples','wheres-the-rabbit','a-banana-please','thank-you','good-night'].map(k=>'<button data-act="listen" data-key="'+k+'">'+icon('sound')+lines[k]+'</button>').join('')+'</div><h3>让熟悉的词再出现</h3><p>在苹果岛找朋友，到月亮营地再找一次。无提示反应后，系统按 1、3 或 7 天安排优先重遇，遇到困难会提早。隔天再来，如果有适合重温的物品，小船上会出现播放键。点一下帮它把老朋友送回家，也可以只玩喜欢的关卡。</p><h3>贴纸也能一起讲故事</h3><p>打开贴纸册里的贴纸剧场，点一张贴纸把它放进画里，点它听声音。点水果再点小动物，就能喂它吃东西。点球让它弹跳，点月亮哄大家睡觉。还可以拖动贴纸一起讲故事。</p>'
 ]
 if(tab===3){practiceWorld=Math.min(3,Math.floor(db.completed/5));panels[3]=picker(db,img,icon,practiceWorld)}
 const y=panel.scrollTop
 modal('<h2>家长区 · 存档 '+(active.i+1)+'</h2><div class="tabs">'+[0,3,1,2].map(i=>'<button data-act="tab" data-i="'+i+'" class="'+(tab===i?'on':'')+'">'+['成长记录','游戏设置','亲子指南','自由选关'][i]+'</button>').join('')+'</div><div class="parentText">'+panels[tab]+'</div>','parent')
 if(keep)panel.scrollTop=y
}
function rest(lesson=lessons[db.last]){
 reset('rest');spent=0;restDue=false
 app.innerHTML=img('night','back')+dust(19,true)+'<section class="dream">'+img('fox-sleep')+'<h2>皮皮休息啦</h2><p>'+lesson.home+'</p><button class="soft" data-act="map">'+icon('home')+'回到小岛</button></section>'
 sound.say('good-night')
}
setInterval(()=>{
 if(document.hidden||panel.open||!['play','theatre','flight'].includes(screen))return
 if(++spent>=db.rest*60){restDue=true;if(screen!=='play')rest()}
},1000)
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return
 sound.unlock()
 const a=b.dataset.act,i=Number(b.dataset.i)
 if(a==='sample'){
  sound.quiet()
  sound.configure({sound:true,music:false})
  sound.say('hello',()=>{},()=>sound.say('apple'))
  modal(img('fox-hi','gateFox')+'<h2>声音试听</h2><p>刚才听到的是美式英语真人录音。点下面的按钮再听听。</p><div class="samples">'+['hello','apple','rabbit','blue-ball'].map(k=>'<button class="soft" data-act="demo" data-key="'+k+'">'+icon('sound')+lines[k]+'</button>').join('')+'</div><p>没有声音？播放时调高媒体音量，检查静音开关和蓝牙耳机。微信中可改用 Safari 或 Chrome 打开。</p><small>情景对话另含合成配音</small>'+(wechat?'<button class="soft" data-act="install">用'+device+'打开</button>':''),'compact')
  return
 }
 if(a==='demo'){sound.quiet();sound.say(b.dataset.key);return}
 if(a==='sound'){toggle();return}
 if(a==='close'){close();return}
 if(a==='collection'){collection();return}
 if(a==='parent'){gate();return}
 if(a==='map'){map();return}
 if(a==='world'){island(i);return}
 if(a==='shelf'){db.completed>=i*5?shelf(i):island(i);return}
 if(a==='play'){start(i);return}
 if(a==='pickIsland'){changeIsland(i);return}
 if(a==='pickAgain'){pickAgain();return}
 if(a==='practice'){if(restDue){rest(lessons[i]);return}practice(i);return}
 if(a==='export'){transferOut(modal,panel,shown[i].data,i);return}
 if(a==='import'){transferIn({modal,panel,slots,shown,i,choose,toast});return}
 if(a==='continue'){start(db.completed);return}
 if(a==='next'){start(db.last+1);return}
 if(a==='replay'){start(db.last);return}
 if(a==='theatre'){theatre();return}
 if(a==='change'){theatre(((db.sceneBg||0)+1)%4);return}
 if(a==='undo'){db.scene.pop();theatre();return}
 if(a==='tab'){parent(i);return}
 if(a==='listen'){
   if(!db.sound){db.sound=true;config();document.querySelectorAll('.sound').forEach(el=>el.outerHTML=audioBtn())}
   sound.say(b.dataset.key)
   return
 }
 if(a==='option'){
   const v=b.dataset.value;db[b.dataset.key]=v==='true'?true:v==='false'?false:+v||v
   config();parent(1,true);return
 }
 if(a==='rest'){rest(practiceId===null?undefined:lessons[practiceId]);return}
 if(a==='install'){if(screen==='slots')sound.quiet();guide(modal,img);return}
 if(a==='slots'){choose();return}
 if(a==='openSlot'){openSlot(i);return}
 if(a==='manage'){if(panel.open&&panel.classList.contains('parent'))manage();else gate(manage);return}
 if(a==='wipe'){confirmClear(i);return}
 if(a==='cancel'){manage();return}
 if(a==='erase'){clearSlot(i);return}
 if(a==='sticker'||a==='prize'){sound.say(stickerVoice(lessons[a==='prize'?db.last:i].prize));b.animate([{rotate:'0deg'},{rotate:'13deg'},{rotate:'-8deg'},{rotate:'0deg'}],350);return}
 if(a==='locked'){sound.fx('tap');b.animate([{scale:1},{scale:1.15},{scale:1}],350);return}
 if(a==='boat'&&crossing(db)){revisit(crossing(db));return}
 if(a==='balloon'){
  const trip=(db.flights||0)%4
  if(waitForSpeech(['friends','first',['food','tide','bloom','bed'][trip]],()=>b.click()))return
  reset('flight')
  dispose=flight({app,db,img,save,homeBtn,audioBtn,dust,sparkle,at,icon})
  return
 }
 if(a==='boat'){
  sound.say('splash');sparkle(...at(b),9,true)
  if(!db.motion)b.animate([{transform:'none'},{transform:'translateX(60%) rotate(15deg)'},{transform:'none'}],{duration:1600,easing:'ease-in-out'})
 }
})
panel.addEventListener('click',e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}})
document.addEventListener('voiceblocked',()=>{
 if(panel.open&&panel.querySelector('.samples'))panel.querySelector('small').textContent='播放受限，请再点一次单词或改用系统浏览器。'
 else if(wechat){
  const box=$('#toast')
  toast('声音未启动')
  box.insertAdjacentHTML('beforeend','<button class="audioHelp" data-act="install">换浏览器玩</button>')
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>{box.className='';box.textContent=''},8500)
 }else toast('声音未启动，请轻点英文重听，或用系统浏览器打开')
})
document.addEventListener('touchend',sound.unlock,{passive:true})
document.addEventListener('pointerdown',sound.unlock,{passive:true})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open&&active&&screen!=='map')map()})
export async function launch(packs,bytes){
 mount(await prime(packs,bytes))
 choose()
 const recent=shown.map(s=>s.data).filter(d=>d&&!d.unreadable).sort((a,b)=>b.savedAt-a.savedAt)[0]
 upNext(recent?.completed||0)
 setTimeout(()=>background(preparing,sound.allowMusic).then(prepare),120)
}
