let status='正在准备离线游戏…',promptEvent=null,working=false
const standalone=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const wechat=/MicroMessenger/i.test(navigator.userAgent)
function update(){
 document.querySelectorAll('[data-offline]').forEach(e=>e.textContent=status)
 const b=document.querySelector('#installNow')
 if(b)b.hidden=!promptEvent||standalone()
}
function set(s){status=s;update()}
function ready(){working=false;set('已准备好，可离线玩')}
async function prepare(){
 if(working)return
 if(!('serviceWorker' in navigator)){set('此浏览器仅支持在线玩');return}
 working=true
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  if(reg.active?.state==='activated')ready()
  else{
   const w=reg.installing||reg.waiting
   w?.addEventListener('statechange',()=>{if(w.state==='redundant'&&!reg.active){working=false;set('尚未离线保存，可重试')}})
   navigator.serviceWorker.ready.then(ready)
  }
 }catch{working=false;set('离线准备失败，可重试')}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;update()})
window.addEventListener('appinstalled',()=>{promptEvent=null;update()})
window.addEventListener('online',prepare)
setTimeout(()=>{if(working){working=false;set('离线准备较慢，可重试')}},60000)
prepare()
export function installButton(){
 return '<button class="cloud" data-act="install"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><rect x="3" y="2" width="18" height="20" rx="5"/><path d="M8 11h8M12 7v8M11 19h2"/></svg>'+(standalone()?'离线游戏':'添加到桌面')+'</button>'
}
export function offline(){return '<span data-offline>'+status+'</span>'}
export function guide(modal,img){
 const device=apple?'Safari':'Chrome'
 const tip=wechat?'在微信右上角点「···」，选择用 '+device+' 打开。也可以复制链接，粘贴到 '+device+' 地址栏。':''
 const steps=apple?'点 Safari 的分享按钮，选择「添加到主屏幕」。如果看到「作为网页 App 打开」，请开启后点「添加」。':'在 Chrome 右上角菜单选择「添加到主屏幕」或「安装应用」，再按屏幕提示确认。'
 modal(img('fox-hi','gateFox')+'<h2>'+(standalone()?'离线游戏':'把皮皮带回家')+'</h2>'+
 (standalone()?'':(tip?'<p>'+tip+'</p>':'')+'<p>'+steps+'</p><button class="soft" id="installNow" hidden>安装皮皮英语岛</button>')+
 '<p>首次从桌面图标打开时请保持联网，等到显示「已准备好，可离线玩」。进度保存在当前浏览器或桌面应用中，建议一直从同一入口玩。</p><p><b>'+offline()+'</b></p><button class="soft" id="retryCache" hidden>重新准备</button>','compact')
 const retry=document.querySelector('#retryCache')
 retry.hidden=working||status.includes('已准备好')
 retry.onclick=()=>{retry.hidden=true;set('正在准备离线游戏…');prepare()}
 const b=document.querySelector('#installNow')
 if(b)b.onclick=async()=>{const p=promptEvent;promptEvent=null;update();if(p)await p.prompt()}
 update()
}
