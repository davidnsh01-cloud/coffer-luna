// Fullscreen is a user gesture. A Home Screen launch can instead run the
// whole world (map and street) without a browser toolbar on iPhone.
const FullView=(()=>{
 const root=document.documentElement
 const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
 const app=()=>!!navigator.standalone||matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches&&!active()
 const available=()=>!!(document.fullscreenEnabled&&root.requestFullscreen||document.webkitFullscreenEnabled&&root.webkitRequestFullscreen)
 const title=()=>active()?'Свернуть экран':app()?'Запуск с иконки':'На весь экран'
 let control
 function paint(){
  if(!control)return
  control.hidden=app()
  control.title=title();control.setAttribute('aria-label',title())
  control.setAttribute('aria-pressed',String(active()))
  const path=active()?'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5':'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5'
  control.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
 }
 async function toggle(){
  if(!active()&&!available()||app())return MayorDesk.screenGuide()
  if(dlg.open)dlg.close()
  try{
   if(active())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
   else if(document.fullscreenEnabled&&root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'})
   else await root.webkitRequestFullscreen()
   paint()
  }catch{MayorDesk.screenGuide()}
 }
 function install(button){
  control=button
  button.onclick=toggle
  document.addEventListener('fullscreenchange',paint)
  document.addEventListener('webkitfullscreenchange',paint)
  window.addEventListener('pageshow',paint)
  paint()
 }
 const format='selene.solo.1',limit=8*1024*1024
 function download(){
  const blob=new Blob([JSON.stringify({format,world:s})],{type:'application/json'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='SELENE-'+new Date().toISOString().slice(0,10)+'.json'
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 }
 // Accept only a solo world. Never import browser settings or LAN credentials.
 function readCopy(text){
  const file=JSON.parse(text,(k,v)=>{
   if(['__proto__','prototype','constructor'].includes(k)||/[<>"`]/.test(k)||
      typeof v==='string'&&/[<>"`]/.test(v)||typeof v==='number'&&!Number.isFinite(v))throw Error()
   return v
  })
  const w=file.world,ids=w?.players?.me?.ids
  if(file.format!==format||!Array.isArray(ids)||!ids.length||w.players.me.bot||
   !Array.isArray(w.log)||!Array.isArray(w.donors)||
   !Number.isFinite(w.pool)||Array.isArray(w.towns))throw Error()
  for(const [id,p] of Object.entries(w.players)){
   if(id!=='me'&&(!/^npc\d+$/.test(id)||!p.bot)||!Array.isArray(p.ids)||
     !p.ids.every(i=>Number.isInteger(i)&&w.towns[i]?.id===i))throw Error()
   const m=p.mayor
   if(!m||!Number.isFinite(m.wallet)||!Number.isFinite(m.fuel)||!p.ids.includes(m.home))throw Error()
   if(m.bodywork?.hits){
    const {hits,front,rear}=m.bodywork
    if(!Array.isArray(hits)||hits.length>16||!hits.every(h=>E.life.impact(h)&&Number.isInteger(h.loss)&&
      h.loss>0&&Number.isInteger(h.full)&&h.full>=h.loss)||hits.reduce((n,h)=>n+h.loss,0)!==front+rear)throw Error()
   }
  }
  for(const [i,t] of Object.entries(w.towns)){
   if(String(t.id)!==i||!byId.has(t.id)||!Number.isInteger(t.day)||!Number.isFinite(t.cash)||
    !Array.isArray(t.lots)||t.lots.length<E.capacity(t.id)||!t.lots.every(a=>Array.isArray(a)&&
     Number.isInteger(a[0])&&a[0]>=0&&a[0]<E.types.length&&Number.isInteger(a[1])))throw Error()
  }
  return E.migrateWorld(w)
 }
 function vacant(){
  try{
   return !online&&!me()?.ids?.length&&!JSON.parse(localStorage.getItem(key))?.players?.me?.ids?.length
  }catch{return false}
 }
 function transfer(b){
  if(online)return
  const has=!!me()?.ids?.length
  if(!has&&!vacant())return
  const p=document.createElement('div')
  p.className='cdTransfer';b.append(p)
  const status=document.createElement('p')
  status.className='cdHint';status.setAttribute('role','status');p.append(status)
  status.textContent=has?'В Safari и на экране «Домой» могут быть разные сохранения. Скачай копию, затем открой её из меню часов в новой игре.':'Есть сохранение из другой версии запуска? Выбери свой файл SELENE до основания первого города.'
  if(has){btn(p,'Скачать копию мира',download,'cdSoft').dataset.cd='saveCopy';return}
  const input=document.createElement('input')
  input.type='file';input.hidden=true;input.accept='.json,application/json';p.append(input)
  const pick=btn(p,'Выбрать копию мира',()=>input.click(),'cdSoft')
  pick.dataset.cd='pickCopy'
  let copy
  const start=btn(p,'Открыть мир',()=>{
   if(!copy||!vacant()){status.textContent='В этой игре уже есть сохранение. Импорт отменён.';return}
   try{localStorage.setItem(key,JSON.stringify(copy))}
   catch{status.textContent='Не удалось записать копию. Проверь свободное место.';return}
   location.reload()
  },'cdPrimary')
  start.dataset.cd='loadCopy';start.hidden=true
  input.onchange=async()=>{
   const file=input.files?.[0];input.value=''
   if(!file)return
   start.hidden=true;pick.disabled=true;copy=null
   try{
    if(file.size>limit)throw Error()
    copy=readCopy(await file.text())
    const ids=copy.players.me.ids,home=ids[0]
    status.textContent=nameOf(home)+' · день '+copy.towns[home].day+' · городов '+ids.length+'. Игра откроется заново.'
    start.hidden=false
   }catch{status.textContent='Не удалось прочитать мир. Выбери файл SELENE в формате JSON.'}
   finally{pick.disabled=false}
  }
 }
 return {install,title,available,toggle,app,active,transfer}
})()
