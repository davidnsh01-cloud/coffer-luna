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

function openStudio(){
 box('Студия','<p>Выбери ракурс и включи запись экрана на устройстве. Карта останется живой, меню и подписи исчезнут.</p><p><b>Esc или двойное касание</b> вернут интерфейс.</p>')
 function film(guide){
  dlg.close()
  document.body.classList.add('filming')
  document.body.classList.toggle('portraitGuide',guide)
  let prev=null
  function stop(){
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
 btn(dlg,'Чистый кадр',()=>film(false),'action')
 btn(dlg,'С рамкой 9∶16',()=>film(true))
 dlg.insertAdjacentHTML('beforeend','<p>Рамка показывает, что останется после вертикальной обрезки видео.</p>')
}
