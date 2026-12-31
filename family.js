import {lessons,worlds} from './course.js'
import {makeCode,parseCode} from './transfer.js'
import {copyBox} from './clipboard.js'
import {characters} from './saves.js'

const topics=[
 '摘苹果和数数','听名字找伙伴','分辨三种水果','跳起和落下','听懂野餐请求',
 '数贝壳','颜色和球','颜色和鱼','按名字送货','模仿颜色顺序',
 '唤醒种子','收获和分享','找不同颜色的花','听颜色浇水','轮流点餐',
 '分辨大小','听问句捉迷藏','混合词汇复习','记住花朵顺序','道晚安'
]
export function picker(db,img,icon,world){
 const tabs=worlds.map(([name],i)=>'<button aria-pressed="'+(world===i)+'" data-act="pickIsland" data-i="'+i+'">'+img('isle'+i)+name+'</button>').join('')
 const list=lessons.filter(l=>l.world===world).map(({id,prize,name})=>{
  const state=id<db.completed?'已完成':id===db.completed?'主线当前':'可试玩'
  return '<button data-act="practice" data-i="'+id+'">'+img(prize)+'<span><b>'+(id+1)+' · '+name+'</b><small>'+topics[id]+'</small></span><em>'+state+'</em>'+icon('play')+'</button>'
 }).join('')
 return '<div class="pickArea"><p>20 关都能从头玩。自由练习不改变主线、贴纸或学习记录。</p><div class="islandTabs">'+tabs+'</div><div class="levelChoices">'+list+'</div></div>'
}

export function transferOut(modal,panel,data,i){
 let code
 try{code=makeCode(data)}catch{modal('<h2>暂时不能导出</h2><p>当前记录不完整，请保留原存档。</p>','compact');return}
 modal('<h2>带走存档 '+(i+1)+'</h2><p>已完成 '+data.completed+' 关。复制后，在另一个入口打开「管理存档」，选空位，点「导入」。</p><p>进度码含学习记录和设置。请妥善保管，分享游戏只需发网址。</p><textarea hidden readonly aria-label="进度码"></textarea><button class="soft" data-copy>复制进度码</button><div role="status"></div><button class="textbtn" data-act="cancel">返回管理</button>','compact copySheet')
 copyBox(panel,code,'已复制。请到另一个入口粘贴。')
}
export function transferIn({modal,panel,slots,shown,i,choose,toast}){
 if(!shown[i]||shown[i].data||!slots.persistent)return
 const saved=shown[i]
 modal('<h2>导入存档 '+(i+1)+'</h2><p>将原入口复制的进度码粘贴到这里。导入后两个入口各自保存，后续进度不会自动同步。</p><textarea autofocus maxlength="500000" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="粘贴进度码" placeholder="PIP1-…"></textarea><button class="soft" data-preview>检查进度码</button><div role="status"></div><button class="textbtn" data-act="cancel">返回管理</button>','compact copySheet')
 const next=panel.querySelector('[data-preview]'), note=panel.querySelector('[role=status]'), box=panel.querySelector('textarea')
 let data
 box.oninput=()=>{data=null;note.textContent='';next.textContent='检查进度码'}
 next.onclick=()=>{
  if(!data){
   try{data=parseCode(box.value)}catch{note.textContent='未能识别，请从原入口重新复制完整的进度码。';return}
   note.textContent='已完成 '+data.completed+' 关，收集 '+data.book.length+' 张贴纸。将存入空位 '+(i+1)+' · '+characters[i].name+'。'
   next.textContent='确认导入'
   return
  }
  const file=slots.open(i,saved)
  if(!file){choose();toast('存档有变化，未覆盖已有记录');return}
  Object.assign(file.data,data)
  const success=file.save()
  choose()
  toast(!success?'未能导入，请检查存档':slots.persistent?'已导入存档 '+(i+1):'仅本次有效，请保留进度码')
 }
}
