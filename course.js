export const worlds = [
  ['苹果岛', 'orchard','Apple Island'],['贝壳湾','beach','Shell Bay'],
  ['花花谷','garden','Flower Valley'],['月亮营地','night','Moon Camp']
]
export const fruits=['apple','banana','strawberry'], pals=['rabbit','bear','fox']
export const colors=['red','blue','yellow']
export const colored=key=>colors.map(c=>c+'-'+key)
export const balls=colored('ball'),fish=colored('fish'),flowers=colored('flower')
export const stars=['big-star','little-star']
export const requests={apple:'an-apple-please',banana:'a-banana-please',strawberry:'a-strawberry-please',carrot:'a-carrot-please'}
export const cues={'wheres-the-rabbit':"Where’s the rabbit?",'wheres-the-fox':"Where’s the fox?",'wheres-the-bear':"Where’s the bear?",'lets-play':'Let’s play!', 'good-night':'Good night.', 'wake-up':'Wake up!', 'an-apple-please':'An apple, please.', 'a-banana-please':'A banana, please.', 'a-strawberry-please':'A strawberry, please.', 'a-carrot-please':'A carrot, please.', 'thank-you':'Thank you!'}
export const phrase=id=>cues[id]||id.charAt(0).toUpperCase()+id.slice(1).replaceAll('-',' ')
export const sprite=id=>stars.includes(id)?'star':id
export const lessons=[
  ['苹果熟啦','pick','apple',['apple'],'拿一只苹果，先指给孩子看，说 “Apple.” 再伸手等孩子递给你。'],
  ['谁在树丛里','hide','rabbit',pals,'用手遮住一只玩具兔，再露出耳朵，问 “Where’s the rabbit?” 让孩子也来藏一藏。'],
  ['水果泡泡','pop','banana',fruits,'在餐桌上边指边说 “Banana.” “Apple.” 让孩子选一种你来剥或切。'],
  ['跳高高','jump','fox-jump',pals,'面对面蹲下，轻声说 “Down.” 再起身说 “Up!” 也可以只让手指跳。'],
  ['林间野餐','feed','strawberry',fruits,'轮流当小客人。伸手说 “An apple, please.” 收到真水果或玩具时说 “Thank you!”'],
  ['贝壳的秘密','dig','shell',['shell'],'把玩具藏到方巾下，找到时一起说 “Peekaboo!” 轮到孩子藏，你来找。'],
  ['弹跳沙滩球','bounce','red-ball',balls,'拿一个球，先说颜色，再一起滚。孩子也可以用手指出家里同色的东西。'],
  ['小鱼回大海','swim','blue-fish',fish,'手掌合起来扮小鱼，说 “Fish.” 一起让手游上去 “Up!” 再游下来 “Down!”'],
  ['帆船送快递','sail','boat',['shell','apple','banana','red-ball'],'把小盒子当船。你说 “Apple.” 孩子可以把玩具苹果放进去，然后一起推船。'],
  ['海浪回声','echo','yellow-ball',balls,'轮流拍两种颜色的积木。你先说 “Red. Blue.” 再等孩子按自己的节奏来一遍。'],
  ['种子醒来啦','grow','red-flower',flowers,'手握拳当小种子，另一只手假装浇水。说 “Flower!” 一起把手指张开。'],
  ['拔萝卜','pick','carrot',['carrot'],'拿一根胡萝卜给孩子看，说 “Carrot.” 试试让玩具兔来要一根。'],
  ['花瓣泡泡','pop','blue-flower',flowers,'找一件和花朵同色的衣服，指一指，说一次颜色，等孩子回应。'],
  ['谁来浇水','water','yellow-flower',flowers,'给真实的植物浇一点水。看看周围有没有红花，说 “Red flower.”'],
  ['花园下午茶','feed','bear',[...fruits,'carrot'],'让孩子当主人。你拿着玩具熊说 “A banana, please.” 等一等，交换角色。'],
  ['点亮星空','sky','star',stars,'两只手比出大星星 “Big star.” 再用两个手指比小星星 “Little star.”'],
  ['露营捉迷藏','hide','fox',pals,'玩偶藏到枕头后，露出一点点。问 “Where’s the bear?” 找到后抱一抱。'],
  ['星光小船','sail','yellow-fish',['strawberry','carrot','star','shell'],'在小毯子上摆两个玩具。你说出其中一个，一起把它送到小船上。'],
  ['花儿的回声','echo','lantern',flowers,'你和孩子各挑一种颜色，按摸到的颜色顺序念出来。让孩子决定先后。'],
  ['晚安，小岛','sleep','moon',pals,'轻轻拍玩偶的背，说 “Good night.” 给每只玩偶盖上小被子。']
].map(([name,kind,prize,words,home],id)=>({name,kind,prize,words,home,id,world:Math.floor(id/5)}))
export const defaults=()=>({v:1,completed:0,runs:{},book:[],stats:{},mode:'auto',turns:'story',sound:true,music:true,rest:5,motion:false,last:0,checkpoint:null,scene:[]})
export const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
export const shuffled=list=>{let a=[...list]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function info(db,key){
  return db.stats[key]??={introduced:today(),seen:0,solo:0,help:0,tries:0,places:[],days:[],due:0,run:0}
}
export function level(s){
  if(s.solo>=3&&s.places.length>=2&&s.days.length>=2)return 3
  if(s.solo>=2)return 2
  return s.solo?1:0
}
// Count only first responses made after hearing the cue with alternatives and no reveal.
export function record(db,key,context,independent,day=today()){
  const s=info(db,key)
  s.tries++
  if(independent){
    s.solo++
    if(!s.places.includes(context))s.places.push(context)
    if(!s.days.includes(day))s.days.push(day)
    s.run++
    s.due=day+[1,1,3,7][Math.min(3,level(s))]
  }else{
    s.help++
    s.run=0
    s.due=Math.min(s.due||day,day)
  }
}
export function support(db,key){
  const s=info(db,key)
  // Milliseconds of quiet AFTER the cue. These are adjustable design choices.
  if(db.mode==='gentle')return {count:2,wait:4500,repeat:3000}
  if(db.mode==='bold')return {count:3,wait:10000,repeat:6500}
  return {count:s.run>=2?3:2,wait:s.run?8500:6000,repeat:4500}
}
export function echoSize(db,words,step){
 const ready=words.filter(k=>info(db,k).solo>0).length>=2
 if(db.mode==='gentle')return [2,1]
 if(db.mode==='bold')return [3,step===2?3:2]
 return [ready?3:2,step===2||ready&&step===1?2:1]
}
export function plan(db,lesson,day=today()){
  if(lesson.review)return lesson.words.slice(0,3)
  const items=shuffled(lesson.words)
  const score=k=>{const s=info(db,k);return s.seen===0?1:s.due<=day?0:2}
  items.sort((a,b)=>score(a)-score(b))
  if(!db.runs[lesson.id]&&lesson.kind==='hide'&&!lesson.world)return [...pals]
  return items
}

// The returning boat carries previously encountered objects. It never blocks the story.
export function crossing(db,day=today()){
 const eligible=shuffled(Object.keys(db.stats)).filter(k=>db.stats[k].seen&&k!=='flower'&&!stars.includes(k))
 const due=k=>db.stats[k].due||((db.stats[k].introduced??day)+1)
 const waiting=eligible.filter(k=>due(k)<=day&&db.stats[k].reviewed!==day)
 if(eligible.length<2||!waiting.length)return null
 const order=[...waiting.sort((a,b)=>due(a)-due(b)),...eligible.filter(k=>!waiting.includes(k))]
 return {id:-1,world:1,name:'小船来啦',review:true,kind:'sail',words:order.slice(0,5)}
}

// Tiny shared routines. The parent follows the child's interest and can stop after one turn.
export const routines=[
 ['给玩具吃一口','Apple.','An apple, please.','伸手接玩具水果，孩子看或递给你就说 “Thank you!” 然后交换角色。'],
 ['手掌坐电梯','Up!','Down.','把玩具放在手心里。孩子举手或低头时你来配音，再由孩子指挥你。'],
 ['找一找同伴','Red.','Red ball!','选一件和球同色的衣服。先一起看颜色，再慢慢把球滚给对方。'],
 ['花开了，又睡了','Wake up!','Good night.','手握成小花苞。孩子轻点时你张开手指，再合起来，换孩子决定什么时候开花。']
]
export function together(db){
 const i=Math.min(3,Math.floor(db.completed/5))
 const known=Object.entries(db.stats).filter(([k,v])=>v.seen&&[...fruits,...pals,'carrot','shell',...balls,...flowers].includes(k))
 const order=known.sort((a,b)=>Number(a[1].due>today())-Number(b[1].due>today())||a[1].run-b[1].run)
 const key=order[0]?.[0]
 const example=key?phrase(key):'Apple'
 const hint=pals.includes(key)?'把玩偶藏在身后。说出名字后停一下，等孩子找，再让孩子藏。':balls.includes(key)||flowers.includes(key)?'在家里找同色的东西。先等孩子看向它，再说一次颜色。':'找一件实物或画一张图，和另一件东西放在一起。说一次名字后等孩子指给你看，换位置再玩一次。'
 return {routine:routines[i],example,hint}
}
