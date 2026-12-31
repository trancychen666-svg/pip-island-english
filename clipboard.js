// Clipboard permission may be unavailable in embedded browsers. Show a selectable fallback.
export function copyBox(root,value,success){
 const box=root.querySelector('textarea'),btn=root.querySelector('[data-copy]'),note=root.querySelector('[role=status]')
 box.value=value
 btn.onclick=async()=>{
  try{
   await navigator.clipboard.writeText(value)
   note.textContent=success
  }catch{
   if(!box.isConnected)return
   box.hidden=false
   box.focus();box.select();box.setSelectionRange(0,value.length)
   note.textContent='请长按上方文字，选择「全选」再「复制」。'
  }
 }
}
