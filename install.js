import {copyBox} from './clipboard.js'
let status='正在准备离线游戏…',promptEvent=null,working=false
export const standalone=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
export const wechat=/MicroMessenger/i.test(navigator.userAgent)&&!standalone()
export const device=apple?'Safari':'浏览器'
function update(){
 document.querySelectorAll('[data-offline]').forEach(e=>e.textContent=status)
 const retry=document.querySelector('#retryCache')
 if(retry)retry.hidden=working||status.includes('已准备好')
 const b=document.querySelector('#installNow')
 if(b)b.hidden=!promptEvent||standalone()
}
function set(s){status=s;update()}
function ready(){working=false;set('已准备好，可离线玩')}
export function preparing(percent){
 if(!working&&!status.includes('已准备好'))set('可开玩 · 离线包 '+percent+'%')
}
export async function prepare(){
 if(working)return
 if(!('serviceWorker' in navigator)){set('此浏览器仅支持在线玩');return}
 working=true;set('可开玩 · 正在保存离线资源')
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  // An activated worker can belong to an older release. Wait for this page’s pack
  // and code in the same cache before advertising offline play.
  const base=new URL('./',location.href)
  const prefix='pip-'+encodeURIComponent(base.pathname)+':'
  const resources=[...document.querySelectorAll('link[rel=modulepreload],link[as=fetch],link[as=style]')].map(el=>el.href)
  const complete=async()=>{
   if(reg.active?.state!=='activated')return false
   const names=(await caches.keys()).filter(k=>k.startsWith(prefix))
   if(names.length!==1)return false
   const cache=await caches.open(names[0])
   const files=new Set((await cache.keys()).map(r=>r.url))
   return [base.href,...resources].every(u=>files.has(u))
  }
  if(await complete()){ready();return}
  if(reg.active&&!reg.installing&&!reg.waiting)reg.update().catch(()=>{})
  for(let i=0;i<90;i++){
   await new Promise(resolve=>setTimeout(resolve,i<12?350:900))
   if(await complete()){ready();return}
  }
  working=false;set('离线准备较慢，可重试')
 }catch{working=false;set('离线准备失败，可重试')}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;update()})
window.addEventListener('appinstalled',()=>{promptEvent=null;update()})
window.addEventListener('online',prepare)
export function installButton(){
 if(wechat)return '<button class="cloud browserGuide" data-act="install"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m17 7-3 7-7 3 3-7Z"/></svg>用'+device+'玩</button>'
 return '<button class="cloud" data-act="install"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><rect x="3" y="2" width="18" height="20" rx="5"/><path d="M8 11h8M12 7v8M11 19h2"/></svg>'+(standalone()?'离线游戏':'添加到桌面')+'</button>'
}
export function offline(){return '<span data-offline>'+status+'</span>'}
export function guide(modal,img){
 if(wechat){
  const target=apple?' Safari ':'手机浏览器'
  modal(img('fox-hi','gateFox')+'<h2>换到'+target+'玩</h2><p>微信里也可以直接玩。想常玩、添加到主屏幕，或遇到没声音的情况，建议换到'+target+'。</p>'+
   '<div class="wxSteps"><p><b>1</b>点微信右上角的「···」</p><p><b>2</b>选「在浏览器打开」或类似选项</p></div>'+
   '<p>没有找到？复制链接，粘贴到'+target+'的地址栏。链接只含游戏网址。</p>'+
   '<textarea hidden readonly aria-label="游戏网址"></textarea><button class="soft" data-copy>复制游戏链接</button><div role="status"></div>'+
   '<p class="localNote">微信进度可能不会带过去。已有存档可在选档页的「管理存档」里导出。</p>'+
   '<button class="textbtn" data-act="close">继续在微信玩</button>','compact copySheet wxGuide')
  copyBox(document.querySelector('.wxGuide'),new URL('start.html',location.href).href,'链接已复制，请粘贴到'+target+'打开。')
  return
 }
 const tip=apple?'Safari 和主屏幕应用分别保存离线资源和进度。第一次从主屏幕打开时请联网，等该入口显示「已准备好，可离线玩」。':'首次从桌面图标打开时请联网，等到显示「已准备好，可离线玩」。'
 const steps=apple?'点 Safari 的分享按钮，选择「添加到主屏幕」。如果看到「作为网页 App 打开」，请开启后点「添加」。':'在 Chrome 右上角菜单选择「添加到主屏幕」或「安装应用」，再按屏幕提示确认。'
 modal(img('fox-hi','gateFox')+'<h2>'+(standalone()?'离线游戏':'把皮皮带回家')+'</h2>'+
 (standalone()?'':'<p>'+steps+'</p><button class="soft" id="installNow" hidden>安装皮皮英语岛</button>')+
 '<p>'+tip+'</p><p>已在其他入口玩过？在原入口点「管理存档 → 导出」，再到这里的「管理存档」选空位导入。建议以后固定从一个入口玩。</p><p><b>'+(standalone()?'主屏幕':'当前浏览器')+' · '+offline()+'</b></p><button class="soft" id="retryCache" hidden>重新准备</button>','compact')
 const retry=document.querySelector('#retryCache')
 retry.hidden=working||status.includes('已准备好')
 retry.onclick=()=>{retry.hidden=true;set('正在准备离线游戏…');prepare()}
 const b=document.querySelector('#installNow')
 if(b)b.onclick=async()=>{const p=promptEvent;promptEvent=null;update();if(p)await p.prompt()}
 update()
}
