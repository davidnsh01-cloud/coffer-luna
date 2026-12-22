// Standalone city treasury. All amounts are game units.
function openTreasury(){
 const delta=n=>n>0?'+'+n:String(n)
 if(!own()){
  box('Казна','<p>Выбери свой город или возьми управление свободным городом. Здесь появятся доходы и резерв.</p>')
  btn(dlg,'Мэрия',openMayor,'action')
  return
 }
 const t=cur(),a=E.stats(t,s),c=t.treasury
 box('Казна · '+title(id),'<div class="ecoLine"><b>'+t.cash+' ◈</b><span>Баланс за день '+delta(a.income)+' ◈</span></div><p>В резерве '+c.vault+' ◈ · +4% каждые 6 дней</p>')
 function move(label,kind,amount){
  if(amount>0)btn(dlg,label+' · '+amount+' ◈',async e=>{
   const b=e.currentTarget;b.disabled=true
   if(await act('treasury',kind,amount))openTreasury()
   else b.disabled=false
  })
 }
 move('Отложить','save',Math.min(t.cash,100))
 move('Вернуть в казну','withdraw',Math.min(c.vault,100))
 if(c.debt){
  dlg.insertAdjacentHTML('beforeend','<p>Долг '+c.debt+' ◈ · 2,5% в день</p>')
  move('Погасить','repay',Math.min(c.debt,t.cash))
 }
 btn(dlg,'Налоги и службы',budget,'action')
 for(const [,day,,amount,label] of c.ledger.slice(0,5)){
  const row=document.createElement('p')
  row.textContent='День '+day+' · '+label+' · '+delta(amount)+' ◈'
  dlg.append(row)
 }
}

function showChronicle(){
 const t=cur(),a=E.stats(t,s)
 const rows=[...(t.chronicle||[]),[t.day,E.population(t),a.health,t.cash]]
 const first=rows[0],last=rows.at(-1),diff=last[1]-first[1]
 box('Хроника · '+nameOf(t.id),'<p>День '+first[0]+' → '+last[0]+'　·　'+(diff>0?'+':'')+diff+' жителей</p>')
 const peak=Math.max(1,...rows.map(d=>d[1]))
 const graph=document.createElement('div')
 graph.style.cssText='display:flex;align-items:end;gap:3px;height:84px;padding:14px 0'
 for(const [,pop] of rows){
  const bar=document.createElement('div')
  bar.style.cssText='flex:1;max-width:26px;background:#9fe5ca;border-radius:4px 4px 0 0;height:'+Math.max(3,100*pop/peak)+'%'
  graph.append(bar)
 }
 dlg.append(graph)
 dlg.insertAdjacentHTML('beforeend','<p>Население · снимок раз в 7 дней. Первая запись сохраняется навсегда.</p>')
 for(const [day,pop,mood,money] of rows.reverse()){
  const row=document.createElement('div')
  row.className='ecoLine'
  row.textContent='День '+day+'　'+pop+' чел. · счастье '+mood+'% · '+money+' ◈'
  dlg.append(row)
 }
 btn(dlg,'В студию',openStudio)
}

let directorTilt=0,directorAnchor=null,directorSky=null
function openStudio(){
 box('Студия','<p>Выбери ракурс и включи запись экрана на устройстве. Карта останется живой, меню и подписи исчезнут.</p><p><b>Esc или двойное касание</b> вернут интерфейс.</p>')
 function film(guide,pull=false,low=false,portrait=false){
  const savedZoom=goal
  if(portrait){flight=zoomAt=null;goal=12500}
  directorTilt=portrait?.39:low?.52:0;dirty=true
  let shot
  if(pull){
   streetCam=false
   directorAnchor=center.clone().multiplyScalar(R)
   fly(center,.75)
   shot=flight
   shot.duration=12000
   shot.direct=true
   lastActivity=performance.now()
  }
  dlg.close()
  document.body.classList.add('filming')
  document.body.classList.toggle('portraitGuide',guide)
  let prev=null
  function stop(){
   if(portrait)goal=savedZoom
   directorTilt=0;directorAnchor=null;dirty=true
   if(shot&&flight===shot){flight=null;goal=zoom}
   document.body.classList.remove('filming','portraitGuide')
   window.removeEventListener('keydown',key,true)
   window.removeEventListener('pointerup',tap,true)
  }
  function key(e){
   if(e.key==='Escape'){e.stopImmediatePropagation();stop()}
  }
  function tap(e){
   if(prev&&e.timeStamp-prev.timeStamp<350&&Math.hypot(e.clientX-prev.clientX,e.clientY-prev.clientY)<22){
    // Let the map release its pointer while still in filming mode.
    setTimeout(stop,0)
   }
   prev=e
  }
  window.addEventListener('keydown',key,true)
  window.addEventListener('pointerup',tap,true)
 }
 if(following>=0&&people[following]?.visible)btn(dlg,'Крупный план жителя',()=>film(true,false,true,true))
 if(zoom>300)btn(dlg,'Уличный ракурс · 9∶16',()=>film(true,false,true))
 if(zoom>3)btn(dlg,'От улицы к планете · 12 с',()=>film(false,true))
 else dlg.insertAdjacentHTML('beforeend','<p>Приблизь город для автоматического отъезда к планете.</p>')
 if(own())btn(dlg,'Хроника города',showChronicle)
 btn(dlg,'Чистый кадр',()=>film(false),'action')
 btn(dlg,'С рамкой 9∶16',()=>film(true))
 dlg.insertAdjacentHTML('beforeend','<p>Рамка показывает, что останется после вертикальной обрезки видео.</p>')
}
