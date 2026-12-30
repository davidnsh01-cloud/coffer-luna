// A plan is a genuine blueprint. The hangar previews the result of a
// proposed edit using the same dimensions and parts as the flight model.
function openWorkshop({deck,editor,t,m,phase,site,sandbox,cmd}){
 const $a=id=>deck.querySelector('#'+id)
 const P=E.partById,C=E.CELL_M,A=Assembly
 const num=(v,n=1)=>Number(v).toFixed(n).replace('.',',')
 const icons={
  kit:'M3 5h7v6H3z M14 5h7v6h-7z M3 15h7v5H3z M14 15h7v5h-7z',
  sheet:'M3 6h6l2 2h10v12H3z M5 6V4h6l2 2h6v2',
  undo:'M9 4 3 10l6 6 M3 10h11a6 6 0 0 1 6 6v3',
  redo:'m15 4 6 6-6 6 M21 10H10a6 6 0 0 0-6 6v3',
  fit:'M3 9V4h5 M16 4h5v5 M3 15v5h5 M16 20h5v-5 M9 9h6v6H9z',
  eye:'M2 12Q12-3 22 12Q12 27 2 12Z M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  sym:'M12 2v20 M3 18V6l5 12z M21 18V6l-5 12z',
  cut:'M9 4Q3 9 4 14v6h5z M15 4q6 5 5 10v6h-5z',
  cross:'M6 6l12 12M6 18 18 6',
  com:'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M2 12h20M12 2v20',
  launch:'M13 17V8l-5 5M13 8l5 5M4 20h16',
  plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  lesson:'M4 4q5-1 8 2q3-3 8-2v15q-5-1-8 1q-3-2-8-1z M12 6v14',
  rocket:'M9 15V8q0-3 3-6 3 3 3 6v7z M9 11l-4 4v4l4-2M15 11l4 4v4l-4-2 M12 18v4 M11 8h2',
  remove:'M4 6h16 M9 6V3h6v3 M6 7l1 14h10l1-14M10 10v7M14 10v7',
  arrow:'M5 12h14 M13 6l6 6-6 6',
  check:'M4 13l5 5L20 6'
 }
 const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
 const control=(id,k,label,text='')=>'<button id="'+id+'" title="'+label+'" aria-label="'+label+'">'+(k?icon(k):'')+text+'</button>'
 deck.innerHTML=`<div id=sfsStage>
  <canvas id=vab3dCanvas aria-label="Трёхмерная модель ракеты"></canvas>
  <canvas id=vabCanvas aria-label="Схема стыковки" hidden></canvas>
  <div class=bayFrame id=bayFrame>
   <div class=bayLabel id=bayLabel></div>
   <div id=bayView>
    ${control('shotBtn','eye','Чистый кадр · H')}
    ${control('sfsComBtn','com','Центр масс и линия тяги')}
    ${control('sfsVab3dBtn','','Сменить вид','2D')}
   </div>
   <div id=bayFoot>
    <div id=baySale></div>
    <div id=quickDock hidden></div>
    <div id=bayTools>
     ${control('dockUndo','undo','Отменить · Ctrl Z')}
     ${control('dockRedo','redo','Повторить · Ctrl Y')}
     <i></i>${control('sfsSymBtn','sym','Симметрия · X','<span>2×</span>')}
     ${control('sfsCutBtn','cut','Раскрыть обтекатель · C')}
     <i></i>${control('sfsZoomOut','minus','Отдалить')}
     ${control('fitBtn','fit','Вся ракета · Home')}
     ${control('sfsZoomIn','plus','Приблизить')}
    </div>
   </div>
  </div>
  <div id=bayShade hidden></div>
  <section id=sfsDrawer class=bayPanel hidden>
   <div class=bayCap><b>Детали</b><span id=bayCount></span>${control('closeParts','cross','Свернуть каталог')}</div>
   <input placeholder="Название или диаметр" id=baySearch type=search autocomplete=off maxlength=40 aria-label="Поиск детали">
   <div id=sfsCats></div>
   <div id=sfsPartList></div>
  </section>
  <section id=bayReview class=bayPanel hidden></section>
  <section id=sfsPresetPop class=bayPanel hidden></section>
  <header id=bayBar>
   <div class=bayLogo>${icon('rocket')}<b>SELENE</b><span>${sandbox?'Полигон':'Ангар'}</span></div>
   ${control('sfsDrawerBtn','kit','Детали','Детали')}
   ${control('sfsPresetBtn','sheet','Чертежи','Чертежи')}
   ${control('lessonBtn','lesson','Сборка по шагам','Сборка по шагам')}
   <div class=baySpacer></div>
   <button id=bayDataBtn>Полёт</button>
   <button id=sfsLaunchBtn></button>
   ${control('sfsCloseBtn','cross','Закрыть ангар')}
  </header>
  <div id=bayAlert role=status hidden></div>
 </div>`
 const el=$a('sfsStage'),drawer=$a('sfsDrawer'),review=$a('bayReview'),pop=$a('sfsPresetPop')
 const dock=$a('quickDock'),bar=$a('bayBar'),list=$a('sfsPartList'),search=$a('baySearch')
 const frame=$a('bayFrame'),canvas=$a('vabCanvas'),v3=$a('vab3dCanvas'),launch=$a('sfsLaunchBtn')
 const signal=new AbortController(),pointers=new Map(),history=[]
 const small=()=>el.clientWidth<995||el.clientHeight<533
 const mq=matchMedia('(prefers-reduced-motion: reduce)')
 const categories={all:'Все',base:'Экипаж',tanks:'Баки',engines:'Моторы',stages:'Сброс',adapters:'Переходы',aero:'Аэро'}
 const liquid={...P.t_lg,id:'sidepair',name:'Жидкий ускоритель',cat:'engines',desc:'Отделитель, конус, бак и двигатель «Ястреб»',cost:['sep_r','cone','t_lg','e_main'].reduce((a,k)=>a+P[k].cost,0),thrust:P.e_main.thrust}
 const catalogue=[...E.sfsParts,liquid],get=id=>id==='sidepair'?liquid:P[id]
 const match=bp=>E.rocketPresets.find(p=>same(p.cfg.bp,bp))
 const same=(a,b)=>a.length===b.length&&a.map(p=>p.join()).sort().join('|')===b.map(p=>p.join()).sort().join('|')
 const storageKey='selene.hangar.draft.2.'+(sandbox?'free':id)
 const stored=()=>{try{const bp=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(bp)&&Space.bounds(bp)&&bp.filter(p=>p[0]==='pod').length===1)return bp}catch{}}
 let bp=vabCfg.bp,curDesign,selected=-1,armed='',cat='all',chosen='',plans={},guided=null,cut=false,photo=false
 let showParts=!small(),showData=!small(),menu=false,past=-1,compact=small(),dirty=true
 let drag=null,pricePending=false,tradePending=false,zoom=1,panX=0,panY=0,join=[],timer,viewState
 let graph,report,checkTimer,preview=null,shift=0,assist=true,debrief=phase==='done'
 const alive=()=>dlg.open&&deck.isConnected&&flightPage===editor&&!!editor.renderVab
 function listen(obj,event,fn,opts){obj.addEventListener(event,fn,{...opts,signal:signal.signal})}
 function flash(msg){
  const o=$a('bayAlert');o.textContent=msg;o.hidden=!msg
  clearTimeout(timer);if(msg)timer=setTimeout(()=>{o.hidden=true},3100)
 }
 function button(parent,text,fn,cls='',id){
  const b=document.createElement('button')
  if(id)b.id=id
  b.className=cls;b.innerHTML=text;b.onclick=fn;parent.append(b);return b
 }
 const on=(k,fn)=>{$a(k).onclick=fn}
 function thumb(node,d,size=96){
  const cv=document.createElement('canvas')
  cv.width=cv.height=size
  const g=cv.getContext('2d'),h=d.isFairing?d.w*1.6:d.h
  const unit=size*.85/Math.max(d.w,h,d.isLegs?3.2:2)
  cv.setAttribute('aria-hidden','true')
  if(d.id==='sidepair'){
   const u=size*.125
   for(const [key,n] of [['cone',0],['t_lg',1],['e_main',5]])drawSfsPart(g,key,size/2-u,size*.063+u*n,u,{thumb:true})
  }else{
   g.translate((size-d.w*unit)/2,(size-h*unit)/2);g.scale(1,h/d.h)
   drawSfsPart(g,d.id,0,0,unit,{thumb:true})
  }
  node.prepend(cv)
 }
 function spec(d){
  const dia=n=>num(n*C,2)
  let joint=d.isChute?'На капсулу':d.adapter?dia(d.top)+' → '+dia(d.bottom)+' м':
   d.solid||d.radial||d.id==='sidepair'?'Боковой':'Ø '+dia(d.w)+' м'
  const stat=d.thrust?d.thrust+' кН':d.fuel?num(d.fuel)+' т топл.':d.crew?d.crew+' места':d.capacity?d.capacity+' ед.':num(d.dry,2)+' т'
  return joint+' · '+stat
 }
 function library(reset){
  const query=search.value.trim().toLowerCase().replaceAll('.',',')
  const shown=catalogue.filter(d=>(cat==='all'||d.cat===cat)&&(!query||(d.name+' '+spec(d)+' '+d.desc).toLowerCase().includes(query)))
  const old=list.scrollTop;list.replaceChildren()
  for(const d of shown){
   const b=button(list,'<span><b>'+d.name+'</b><small>'+spec(d)+'</small></span><em>'+d.cost+' ◈</em>',()=>choose(d.id),'partCard')
   b.dataset.part=d.id;b.title=d.desc;b.classList.toggle('sel',armed===d.id)
   thumb(b,d)
  }
  if(!shown.length)button(list,'Все детали',()=>{search.value='';cat='all';tabs();library(true)})
  list.scrollTop=reset?0:old
  $a('bayCount').textContent=shown.length+' поз.'
 }
 function tabs(){
  const node=$a('sfsCats');node.replaceChildren()
  for(const [id,label] of Object.entries(categories))button(node,label,()=>{cat=id;search.value='';tabs();library(true)},id===cat?'on':'')
 }
 search.oninput=()=>library(true)
 function choose(key){
  if(key==='pod'){selected=bp.findIndex(p=>p[0]===key);armed=''}
  else{
   armed=key
   if(P[key]?.isLegs)sfsSymMode=4
   if((P[key]?.solid||key==='sidepair')&&sfsSymMode===1)sfsSymMode=2
   if(P[key]?.isChute||P[key]?.isShield){
    const node=graph.items.find(p=>P[key].isChute?p.def.isChute:p.def.isShield)
    selected=node?.i??graph.pod.i
   }
  }
  if(small())showParts=showData=false
  menu=false;guided=null;shift=0;chosen=''
  arrange()
 }
 function closePanels(){
  if(small())showParts=showData=false
  menu=false;arrange()
 }
 function panels(){
  const thin=small(),hide=photo
  bar.hidden=hide;frame.classList.toggle('naked',hide)
  drawer.hidden=hide||!showParts;review.hidden=hide||!showData;pop.hidden=hide||!menu
  $a('bayShade').hidden=hide||!(menu||thin&&(showParts||showData))
  el.classList.toggle('sheet',thin)
  for(const [id,active] of [['sfsDrawerBtn',showParts],['bayDataBtn',showData],['sfsPresetBtn',menu],['sfsCutBtn',cut],['sfsComBtn',vabCoM],['lessonBtn',!!guided]]){
   $a(id).classList.toggle('on',active);$a(id).setAttribute('aria-pressed',active)
  }
  $a('sfsVab3dBtn').textContent=vabMode==='3d'?'2D':'3D'
  $a('sfsSymBtn').querySelector('span').textContent=sfsSymMode+'×'
  $a('sfsCutBtn').disabled=!curDesign.hasFairing
  $a('dockUndo').disabled=past<=0;$a('dockRedo').disabled=past>=history.length-1
  $a('bayDataBtn').classList.toggle('unfit',!curDesign.valid)
  el.classList.toggle('leftOn',!thin&&showParts)
  el.classList.toggle('rightOn',!thin&&showData)
  el.classList.toggle('hideBay',hide)
  dirty=true
 }
 function resetView(keep=false){
  zoom=1;panX=panY=0
  Vab3D.resetView(bp,keep);dirty=true
 }
 function loadBlueprint(next,{animate=[],reset=false,keepLesson=false,record=true}={}){
  if(!Space.bounds(next))return flash('Чертёж не помещается в ангаре')
  if(curDesign)debrief=false
  const copy=E.normalizeConfig({bp:next}).bp
  if(!copy.some(p=>P[p[0]].crew))return flash('Нет капсулы')
  if(!keepLesson)guided=null
  bp=copy;vabCfg={bp};curDesign=E.design(vabCfg);graph=A.scene(bp)
  if(record){
   const data=JSON.stringify(bp)
   if(history[past]?.data!==data||history[past]?.step!==guided?.step){
    history.splice(past+1);history.push({data,step:guided?.step,scheme:guided?.scheme})
    if(history.length>72)history.shift()
    past=history.length-1
   }
  }
  if(!curDesign.hasFairing||reset)cut=false
  if(reset)resetView()
  join=mq.matches?[]:animate
  selected=-1;armed='';chosen='';shift=0;preview=null;menu=false
  if(small())showData=showParts=false
  flash('');dashboard();arrange()
 }
 function historyAt(i){
  if(!history[i])return
  past=i
  const {data,step,scheme}=history[i]
  guided=step?{step,scheme,groups:A.steps(scheme)}:null
  loadBlueprint(JSON.parse(data),{record:false,keepLesson:true})
 }
 function apply(plan){
  if(!plan?.bp)return flash(plan?.error||'Выбери подходящий стык')
  loadBlueprint(plan.bp,{animate:plan.indices})
  if(plan.added?.length)flash('Добавлено · '+[...new Set(plan.added)].map(id=>P[id].name).join(' + '))
 }
 function drop(){
  if(selected>=0)apply(A.remove(bp,selected,sfsSymMode))
 }
 function cancel(){
  if(menu||small()&&(showData||showParts))return closePanels()
  if(photo)return camera(false)
  if(armed||selected>=0||guided){armed='';guided=null;selected=-1;arrange();return}
  dlg.close()
 }
 function lesson(scheme=sandbox?3:1){
  launchTarget=E.rocketPresets[scheme].target
  guided={groups:A.steps(scheme),step:1,scheme}
  loadBlueprint(A.fresh(),{reset:true,keepLesson:true})
 }
 function step(){
  if(!guided)return
  const {groups,step}=guided
  const part=groups[step].parts
  const i=bp.length
  guided.step++
  loadBlueprint([...bp,...part],{animate:part.map((p,j)=>i+j),keepLesson:guided.step<groups.length})
  if(!guided)flash('Сборка завершена · ракета готова к старту')
 }
 function forecast(){
  const b=$a('baySim'),panel=$a('bayPrediction')
  if(!panel.hidden){
   clearTimeout(checkTimer);panel.hidden=true;b.textContent='Прогноз';b.setAttribute('aria-expanded','false')
   return
  }
  const target=launchTarget,trial=A.forecast(curDesign.cfg,target,sandbox?1:t.lots[site]?.[1]||1)
  const m=trial.m
  panel.hidden=false;panel.replaceChildren()
  b.textContent='Свернуть';b.setAttribute('aria-expanded','true')
  function line(tag,text){
   const e=document.createElement(tag);e.textContent=text;panel.append(e);return e
  }
  line('small','Автопилот · без списаний')
  const status=line('strong','Расчёт взлёта…')
  function advance(){
   if(!alive()||!panel.isConnected||panel.hidden||!b.isConnected)return
   const stop=performance.now()+4
   do{
    if(trial.next()){
     if(trial.reason){
      status.textContent=trial.reason;status.className='bad'
      if(!m.fuel&&m.phase==='lost')line('span','Топливо закончилось. Увеличь запас или уменьши массу.')
     }else{
      status.textContent='Экипаж вернётся'
      line('span',E.bodyOf(target).name+' · '+num(m.milestones.landingSpeed,2)+' м/с')
      line('span','Селена · '+num(m.impactSpeed,2)+' м/с')
      line('small',(m.cargo?'Руда × '+m.cargo:'Без груза')+' · '+fmtTime(m.time))
     }
     return
    }
   }while(performance.now()<stop)
   const desc=m.phase==='back'?'Обратный путь…':m.milestones.landed?'Бурение…':m.milestones.leo?'Перелёт…':'Расчёт взлёта…'
   if(status.textContent!==desc)status.textContent=desc
   checkTimer=setTimeout(advance,9)
  }
  checkTimer=setTimeout(advance,15)
 }
 function dashboard(){
  clearTimeout(checkTimer)
  const d=curDesign,stage=d.stages[0],target=launchTarget==='moon'?Space.MOON:Space.MARS
  if(launchTarget==='mars'&&typeof LunarSurface!=='undefined')LunarSurface.ochria.warm(handheld)
  const upper=d.stages.at(-1),lander=upper.thrust/(Math.max(.01,upper.m0)*target.mu/target.r**2)
  const preset=match(bp),title=preset?.name.split(' · ')[0].replace('Стандарт ','')||'Мой проект'
  report=d.errors[0]||(!sandbox&&t.cash<d.cost?'Не хватает '+(d.cost-t.cash)+' ◈':'')
  const ready=!report
  const hints=[...d.warnings]
  if(launchTarget==='mars')hints.unshift(preset?.target==='mars'?
   'Охрия · старт из опорной орбиты. Автопилот дождётся окна перелёта.':
   'Охрия · выбери «Дальний рейс» или проверь свой проект в прогнозе.')
  if(d.valid&&lander<=1)hints.push('Не хватит тяги для торможения у цели')
  if(d.valid&&d.totalDv<(launchTarget==='moon'?5500:8100))hints.push('Малый запас скорости для пути туда и обратно')
  const extra=report||hints[0]
  const progress=guided?'Шаг '+guided.step+' из '+(guided.groups.length-1):''
  const height=num(d.shape.height)+' м',mass=num(d.totalMass)+' т',dv=Math.round(d.totalDv)
  $a('bayLabel').innerHTML='<strong>'+title+'</strong><span>'+height+' · '+mass+' · '+bp.length+' дет.</span>'+
   '<small class="'+(ready||guided?'':'bad')+'">'+(progress||(ready?'Δv '+dv+' м/с':report))+'</small>'
  launch.innerHTML=icon('launch')+'Старт'+(sandbox?'':'<span>'+d.cost+' ◈</span>')
  launch.title=report||'Перейти на стартовый стол';launch.disabled=!!report||pricePending
  const previousScroll=review.scrollTop
  review.innerHTML='<div class="bayCap"><b>Полёт</b>'+control('closeReview','cross','Скрыть расчёт')+'</div>'+
   '<div class="baySwitch"><button id=sfsTargetBtn>'+target.name+' ↔</button><button id=bayAuto class="'+(launchAuto?'on':'')+'">'+(launchAuto?'Автопилот':'Вручную')+'</button></div>'+
   '<div class=bayHero><small>Запас скорости · Δv</small><strong>'+dv+' <span>м/с</span></strong>'+
   (d.valid?'<button id=baySim aria-expanded=false aria-controls=bayPrediction title="Рассчитать полёт и возвращение без списаний">Прогноз</button>':'')+
   '<div hidden id=bayPrediction role=status></div></div>'+
   '<div class=bayStats>'+[['Масса',mass],['Тяга',Math.round(stage.thrust)+' кН'],['Тяга / вес',num(d.liftoffTwr,2)],['У цели',num(lander,2)]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'+
   '<div class=baySection>Этапы полёта</div><div id=baySeq></div>'+
   '<div class=bayBill><span>'+(sandbox?'Смета':'Цена / казна')+'</span><b>'+d.cost+(sandbox?'':' / '+t.cash)+' ◈</b></div>'+
   '<div id=bayStatus class="'+(guided?'':!ready?'bad':extra?'caution':'')+'"><strong>'+(progress||(!ready?'Проверь сборку':extra?'Перед стартом':'К старту готова'))+'</strong><span>'+
    (guided?guided.groups[guided.step].label:extra||('Экипаж 2 · груз до '+d.capacity+' ед.'))+'</span></div>'
  for(const [i,stage] of d.stages.entries()){
   const motor=stage.parts.find(p=>P[p[0]].thrust)
   const name=stage.boosters?'Ускорители ×'+stage.boosters:motor?P[motor[0]].name:'Двигатель'
   const b=button($a('baySeq'),'<i>0'+(i+1)+'</i><span><b>'+name+'</b><small>'+Math.round(stage.dv)+' м/с · '+num(stage.fuel)+' т · '+Math.round(stage.burnTime)+' с</small></span>',()=>{
    const at=motor&&bp.findIndex(p=>p.join()===motor.join())
    if(at>=0){selected=at;armed='';guided=null;closePanels()}
   },'flightStep')
   b.title='Выделить на ракете · топливо и время работы на полной тяге'
   b.disabled=!motor
   if(i===0&&d.hasFairing){
    const a=button($a('baySeq'),'<small>Сброс обтекателя · J</small>',()=>{cut=!cut;closePanels()},'baySplit')
    a.title='Автосброс выше 21,5 км при малом напоре'
   }
  }
  if(d.badPorts?.length){
   const fixed=A.repair(bp)
   if(!same(fixed,bp)){
    const change=Space.design({bp:fixed}).cost-d.cost
    const title=(!same(fixed,Space.fitStack(bp))?'Согласовать ступени':'Подогнать диаметры')+(change>0?' · +'+change+' ◈':'')
    button($a('bayStatus'),title,()=>apply({bp:fixed}),'bayMint','bayFix')
   }
  }
  if(d.hasChute||d.hasShield){
   const row=document.createElement('small')
   row.textContent=[d.hasShield?'Тепловой щит':'',d.hasChute?'Парашют':''].filter(Boolean).join(' · ')
   $a('bayStatus').append(row)
  }
  if(sandbox){
   const sub=document.createElement('small');sub.textContent='Полигон · без списаний';$a('bayStatus').append(sub)
  }
  on('sfsTargetBtn',()=>{launchTarget=launchTarget==='moon'?'mars':'moon';dashboard()})
  if(d.valid)on('baySim',forecast)
  on('bayAuto',()=>{launchAuto=!launchAuto;dashboard()})
  on('closeReview',()=>{showData=false;panels()})
  review.scrollTop=previousScroll
  const sale=$a('baySale');sale.replaceChildren()
  if(debrief){
   const panel=document.createElement('section')
   const stats=['Касание '+num(m.impactSpeed||0,2)+' м/с']
   if(m.milestones?.landingSpeed!=null)stats.unshift((m.target==='mars'?'Охрия':'Лунара')+' '+num(m.milestones.landingSpeed,2)+' м/с')
   const cargo=m.cargo?(m.ore?'Кристаллы':'Руда')+' × '+m.cargo:'Без груза'
   panel.id='flightReceipt';panel.setAttribute('role','status')
   panel.innerHTML='<div><b>'+icon('rocket')+'Экипаж вернулся</b><span>'+stats.join(' · ')+'</span><small>'+[fmtTime(m.time),cargo,sandbox?'Полигон':''].filter(Boolean).join(' · ')+'</small></div>'
   sale.append(panel)
   const hide=button(panel,icon('cross'),()=>{debrief=false;panel.remove()},'','hideReceipt')
   hide.title='Скрыть итоги полёта'
  }
  if(!sandbox&&phase==='done'&&t.minerals?.[m.ore]){
   const k=m.ore,n=t.minerals[k]
   button(sale,(k?'Кристаллы':'Руда')+' × '+n+' · +'+n*(k?14:55)+(k?' очк.':' ◈'),()=>sell(k),'bayMint','flightTrade')
  }
  if(phase==='lost')sale.insertAdjacentHTML('afterbegin','<span class=bad></span>')
  if(phase==='lost')sale.firstChild.textContent=m.reason||'Полёт завершён'
 }
 function tray(title,sub,part){
  dock.hidden=false
  const header=document.createElement('div')
  header.className='bayTray'
  header.innerHTML='<div><b>'+title+'</b><small>'+sub+'</small></div>'+control('bayUnselect','cross','Снять выбор')
  if(part)thumb(header,part)
  dock.append(header)
  on('bayUnselect',()=>{armed='';selected=-1;guided=null;arrange()})
  const row=document.createElement('div');row.className='bayActions';dock.append(row)
  return row
 }
 function planFor(where,at=selected,dir=shift,key=armed,gy){
  const action=A.plan(bp,key,{where,at,dir,sym:sfsSymMode,gy,assist})
  if(action.bp){
   const result=E.design({bp:action.bp})
   if(result.jointErrors.length&&!curDesign.jointErrors.length)return {error:result.jointErrors[0]}
  }
  return action
 }
 function arrange(){
  plans={};preview=null;dock.hidden=true;dock.replaceChildren()
  for(const b of list.children)if(b.dataset.part)b.classList.toggle('sel',armed===b.dataset.part)
  if(guided){
   const {groups,step:n}=guided,{parts,label}=groups[n]
   const part=get(parts.find(p=>P[p[0]].solid)?.[0]||parts[0][0])
   const row=tray(n+' / '+(groups.length-1)+' · '+part.name,label,part)
   button(row,'Установить '+icon('arrow'),step,'bayMint','bayFitStep')
   const line=document.createElement('i');line.style.width=n*100/(groups.length-1)+'%';dock.append(line)
  }else if(armed){
   const d=get(armed),canSide=d.radial||d.solid||armed==='sidepair'||graph.items[selected]?.def.isRadialSep&&d.cat==='tanks'
   const opts=canSide?['side']:['above','below','replace']
   for(const w of opts)plans[w]=planFor(w)
   if(canSide&&plans.side.error){
    for(let i=1;i<4;i++){
     const p=planFor('side',selected,(shift+i)%4)
     if(!p.error){shift=(shift+i)%4;plans.side=p;break}
    }
   }
   const modes=opts.filter(w=>plans[w].bp)
   if(!modes.includes(chosen))chosen=modes.includes('below')?'below':modes[0]
   const action=plans[chosen],more=action?.added
   const details=!action?(plans[opts[0]].error||'Этот стык не подходит'):
    more?.length?'В комплекте · '+[...new Set(more)].map(k=>P[k].name).join(' + '):d.desc
   const row=tray(d.name+(canSide?' ×'+sfsSymMode:''),details,d)
   if(canSide)button(row,'Повернуть',()=>{shift=(shift+1)%4;arrange()},'','bayTurn')
   for(const mode of modes){
    const title={above:'Сверху',below:'Снизу',replace:'Заменить',side:'Сбоку'}[mode]
    const b=button(row,title,()=>apply(plans[mode]),chosen===mode?'bayMint':'','dock'+mode[0].toUpperCase()+mode.slice(1))
    b.onpointerenter=e=>{if(e.pointerType==='mouse'){chosen=mode;preview=plans[mode];dirty=true}}
   }
   if(!action)button(row,selected>=0?'К краю сборки':'Выбрать деталь',()=>{if(selected>=0){selected=-1;arrange()}else{showParts=true;panels()}},'')
   if(!canSide)button(row,'Стыки '+(assist?'авто':'вручную'),()=>{assist=!assist;arrange()},'','bayAssist')
   preview=action
  }else if(selected>=0){
   const p=graph.items[selected],d=p.def
   const fuel=d.crew?' · RCS '+Math.round(Space.gasReserve(bp,curDesign.totalMass))+' кг':''
   const row=tray(d.name,spec(d)+fuel+' · '+d.cost+' ◈',d)
   button(row,'Крепить к узлу',()=>{showParts=true;if(small())showData=false;panels()},'bayMint','bayToPart')
   if(!d.crew)button(row,icon('remove')+(graph.core.includes(p)||d.radial&&!d.isRadialSep?'Снять':'Снять блок'),drop,'bayRemove','bayDrop')
   if(curDesign.hasFairing&&p.gy<=curDesign.shape.cover.base)cut=true
  }
  panels()
 }
 async function sell(k){
  if(tradePending||sandbox)return
  tradePending=true
  try{
   if(await act('expedition','use',k)&&alive()){
    t=cur();m=t.mission;dashboard();closePanels()
   }
  }finally{tradePending=false}
 }
 function menuItems(){
  pop.innerHTML='<div class=bayCap><b>Чертежи</b>'+control('bayNoMenu','cross','Закрыть чертежи')+'</div>'
  on('bayNoMenu',closePanels)
  const add=(title,sub,fn,cls='')=>button(pop,'<span>'+title+'</span><small>'+sub+'</small>',fn,cls)
  const head=title=>pop.insertAdjacentHTML('beforeend','<div class=baySection>'+title+'</div>')
  add('Собрать по шагам',sandbox?'Рассвет':'Лунара',()=>lesson(),'bayMint').id='bayLesson'
  add('Очистить чертёж','Оставить капсулу',()=>loadBlueprint(A.fresh(),{reset:true}))
  add('Сохранить чертёж','На устройстве',()=>{
   try{localStorage.setItem(storageKey,JSON.stringify(bp));closePanels();flash('Чертёж сохранён на устройстве')}
   catch{flash('Хранилище браузера недоступно')}
  }).id='baySave'
  const old=stored()
  if(old)add('Открыть сохранённый',old.length+' дет.',()=>loadBlueprint(old,{reset:true})).id='bayLoad'
  head('Проекты')
  for(const pr of E.rocketPresets){
   const d=E.design(pr.cfg)
   add(pr.name,num(d.shape.height)+' м · '+d.cost+' ◈',()=>{launchTarget=pr.target;loadBlueprint(pr.cfg.bp,{reset:true})},same(pr.cfg.bp,bp)?'on':'')
  }
  if(sandbox){
   head('Тренировки')
   add('Подлёт к Лунаре','Рассвет · 1×',()=>{
    testFlightTown.craft=E.normalizeConfig(vabCfg)
    openFlightReplay('approach')
   }).id='bayApproach'
   add('Касание Луны','Рассвет · камера опор',()=>{
    testFlightTown.craft=E.normalizeConfig(vabCfg)
    openFlightReplay('landing')
   }).id='bayLanding'
   add('Старт из города','Рассвет · до 300 км',()=>{
    testFlightTown.craft=E.normalizeConfig(vabCfg)
    openFlightReplay('launch')
   }).id='bayLaunch'
   for(const body of [Space.MOON,Space.MARS,...Space.PLANETS.slice(0,2)]){
    add('Посадка · '+body.name,'450 м',()=>{
     if(!curDesign.valid)return flash('Сначала заверши сборку')
     const sm=Space.createMission(vabCfg,false)
     Object.assign(sm,{homeId:id,body:body.id,target:body.id,sub:'descent',y:body.r+450,vy:-8,height:450,speed:8,legsOpen:sm.hasLegs,throttleSet:.35,path:[[0,body.r+450]]})
     if(body.id==='moon'){
      sm.vx=-body.omega*sm.y;sm.wz=body.omega
     }
     sm.deployment=sm.legsOpen?1:0
     sm.milestones.liftoff=true
     Space.jettison(sm)
     while(sm.stageIdx<sm.stages.length-1)Space.stageRocket(sm)
     sm.debris=[]
     testFlightTown.craft=vabCfg;testFlightTown.mission=sm;spaceView='3d';spaceProgram(true)
    })
   }
  }else{
   head('Космоцентр')
   add('Учебный старт','Бесплатно',()=>{
    testFlightTown.craft=E.normalizeConfig(vabCfg);testFlightTown.mission=null;spaceProgram(true)
   })
   add('Космоцентр на карте','↗',()=>{
    dlg.close();if(!current())district(currentCell)
    fly(globalPoint(currentCell,current().lots[site].v),610)
   })
   for(let k of [0,1])if(t.minerals?.[k])add(k?'Продать кристаллы':'Продать руду','× '+t.minerals[k],()=>sell(k))
  }
  pop.scrollTop=0
 }
 async function begin(){
  if(pricePending)return
  const d=E.design(vabCfg)
  if(!d.valid||d.liftoffTwr<1.01)return flash(d.error||'Слишком мало тяги')
  if(!sandbox&&d.cost>t.cash)return flash('Недостаточно средств')
  shipZoom=1;mapScale=1;mapPan={x:0,y:0};spaceView=typeof Flight3D!=='undefined'?lastShipView:'ship'
  cleanFlight=false
  if(typeof FlightAudio!=='undefined')FlightAudio.unlock()
  if(sandbox){
   testFlightTown.craft=d.cfg;testFlightTown.mission=Space.createMission(d.cfg,launchAuto,launchTarget)
   if(!LaunchGround.rehearse(testFlightTown.mission,LaunchGround.launchCity())){
    testFlightTown.mission=null
    return flash('Нет свободного участка для старта')
   }
   spaceProgram(true)
  }else{
   pricePending=true;launch.disabled=true
   try{
    if(await act('expedition','assemble',vabCfg)&&alive()){
     if(!online&&!rate){rate=1;timeButtons()}
     await cmd('start',{auto:launchAuto,target:launchTarget})
    }
   }finally{pricePending=false;if(alive()){t=cur();dashboard()}}
  }
 }
 function camera(active){photo=active;flash('');menu=false;panels()}
 function scale(factor){
  if(vabMode==='3d')Vab3D.zoomBy(factor)
  else zoom=Math.max(.5,Math.min(6,zoom*factor))
  dirty=true
 }
 on('sfsCloseBtn',()=>dlg.close())
 on('sfsLaunchBtn',begin)
 on('sfsDrawerBtn',()=>{menu=false;showParts=!showParts;if(small())showData=false;panels()})
 on('closeParts',()=>{showParts=false;panels()})
 on('bayShade',closePanels)
 on('sfsPresetBtn',()=>{menu=!menu;if(menu){if(small())showParts=showData=false;menuItems()}panels()})
 on('bayDataBtn',()=>{menu=false;showData=!showData;if(small())showParts=false;panels()})
 on('lessonBtn',()=>lesson())
 on('sfsSymBtn',()=>{sfsSymMode=sfsSymMode===1?2:sfsSymMode===2?4:1;arrange()})
 on('dockUndo',()=>historyAt(past-1))
 on('dockRedo',()=>historyAt(past+1))
 on('sfsCutBtn',()=>{cut=!cut;panels()})
 on('shotBtn',()=>camera(!photo))
 on('sfsComBtn',()=>{vabCoM=!vabCoM;panels()})
 on('sfsVab3dBtn',()=>{vabMode=vabMode==='3d'?'2d':'3d';resetView();panels()})
 on('sfsZoomIn',()=>scale(1.25))
 on('sfsZoomOut',()=>scale(.8))
 on('fitBtn',()=>resetView())
 function insets(){
  if(photo)return {}
  const f=frame.getBoundingClientRect(),r=el.getBoundingClientRect()
  const low=$a('bayFoot').getBoundingClientRect().height
  return {left:f.left-r.left,right:r.right-f.right,top:f.top-r.top+(small()&&el.clientHeight>520?40:2),bottom:r.bottom-f.bottom+low}
 }
 function twoD(st){
  const w=el.clientWidth,h=el.clientHeight,ratio=Math.min(devicePixelRatio||1,2)
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  }
  const g=canvas.getContext('2d')
  const {left=0,top=0,right=0,bottom=0}=st.insets,view=Space.extent(st.bp)
  const s=Math.min((w-left-right)/(view.radius*2+3),(h-top-bottom)/(view.bottom-view.top+2),60)
  const cell=Math.max(2,zoom*s)
  const ox=(w+left-right)/2+panX,oy=(h+top-bottom)/2-(view.top+view.bottom)*cell*.5+panY
  g.setTransform(ratio,0,0,ratio,0,0)
  g.fillStyle='#112435';g.fillRect(0,0,w,h)
  g.beginPath()
  const pitch=cell<7?cell*2:cell
  for(let x=ox%pitch;x<w;x+=pitch){g.moveTo(x,0);g.lineTo(x,h)}
  for(let y=oy%pitch;y<h;y+=pitch){g.moveTo(0,y);g.lineTo(w,y)}
  g.strokeStyle='#b8faff15';g.lineWidth=1;g.stroke()
  g.strokeStyle='#77e6ce70';g.beginPath();g.moveTo(ox,0);g.lineTo(ox,h);g.stroke()
  g.save()
  const min=Math.min(...st.bp.map(p=>p[1])),max=Math.max(...st.bp.map(p=>p[1]+P[p[0]].w))
  g.translate(ox+(min+max)*cell/2,oy)
  drawBlueprintRocket(g,st.bp,cell,{pivotY:0,cutaway:st.cutaway});g.restore()
  for(const [i,[id,x,y]] of st.bp.entries()){
   const d=P[id]
   if(!st.bad.has(i)&&i!==st.selectedIdx&&!st.preview.includes(i))continue
   g.fillStyle=st.bad.has(i)?'#ff806750':'#72fbd240';g.strokeStyle=st.bad.has(i)?'#ff7665':'#63ffc9';g.lineWidth=1.8
   g.fillRect(ox+x*cell,oy+y*cell,d.w*cell,d.h*cell)
   g.strokeRect(ox+x*cell,oy+y*cell,d.w*cell,d.h*cell)
  }
  if(st.showCoM){
   for(const [y,c] of [[st.comY,'#f4c059'],[st.thrustY,'#ff84ba']]){
    g.fillStyle=c;g.beginPath();g.arc(ox,oy+y*cell,5,0,2*Math.PI);g.fill()
   }
  }
  viewState={ox,oy,cell}
 }
 function paint(dt=.033){
  if(!alive()||!el.clientHeight||!dirty&&(vabMode!=='3d'||!Vab3D.busy()))return
  dirty=false
  const bpView=photo?bp:preview?.bp||bp
  const bad=photo||bpView!==bp?new Set():new Set([...curDesign.jointParts,...curDesign.overlapIdx,...curDesign.disconnectedIdx])
  let sum=0,ym=0,th=0,ty=0
  for(const p of bpView){
   const d=P[p[0]],y=p[2]+d.h/2
   ym+=y*(d.dry+d.fuel);sum+=d.dry+d.fuel
   if(d.thrust){ty+=y*d.thrust;th+=d.thrust}
  }
  const st={bp:bpView,cutaway:cut,selectedIdx:photo?-1:selected,preview:photo?[]:preview?.indices||[],bad,join,
   showCoM:vabCoM&&!photo,comY:ym/(sum||1),thrustY:ty/(th||1),insets:insets()}
  join=[]
  v3.hidden=vabMode!=='3d';canvas.hidden=vabMode==='3d'
  if(vabMode==='3d'){
   if(Vab3D.render(v3,st,dt))return
   vabMode='2d';v3.hidden=true;canvas.hidden=false;panels()
  }
  twoD(st)
 }
 function pick(X,Y){
  if(vabMode==='3d')return Vab3D.hitPart(X,Y,v3,bp)
  if(!viewState)return -1
  const r=canvas.getBoundingClientRect(),{ox,oy,cell}=viewState
  const x=(X-r.left-ox)/cell,y=(Y-r.top-oy)/cell
  for(let i=bp.length-1;i>=0;i--){
   const [key,x0,y0]=bp[i],d=P[key]
   if(x>=x0&&x<=x0+d.w&&y>=y0&&y<=y0+d.h)return i
  }
  return -1
 }
 function aim(X,Y,key){
  const r=el.getBoundingClientRect(),d=get(key)
  let grid
  if(vabMode==='3d')grid=Vab3D.screenToGrid(X,Y,v3,key)
  else if(viewState){
   const {ox,oy,cell}=viewState
   grid={gx:(X-r.left-ox)/cell-d.w/2,gy:(Y-r.top-oy)/cell-d.h/2,inside:X>=r.left&&X<=r.right&&Y>=r.top&&Y<=r.bottom}
  }
  if(!grid?.inside)return null
  const side=d.radial||d.solid||key==='sidepair'
  const y=grid.gy+d.h/2
  let part=pick(X,Y)
  if(part<0||side&&graph.items[part]?.def.cat!=='tanks'){
   const pool=side?graph.tanks:graph.core
   const cost=p=>Math.abs(y-p.gy-p.def.h/2)-p.def.h*.48
   part=pool.reduce((best,p)=>!best||cost(p)<cost(best)?p:best,null)?.i??-1
  }
  const h=graph.items[part]
  if(!h)return null
  const choices=side?['side']:y<h.gy+h.def.h/2?['above','below']:['below','above']
  const dir=Math.abs(grid.gz+d.w/2)>Math.abs(grid.gx+d.w/2)?(grid.gz> -d.w/2?1:3):grid.gx> -d.w/2?0:2
  for(const method of choices){
   const plan=planFor(method,part,dir,key,Math.round(grid.gy))
   if(plan.bp)return plan
  }
  return null
 }
 function press(e){
  if(e.button>2)return
  e.preventDefault()
  const {clientX:x,clientY:y,pointerId}=e
  pointers.set(pointerId,{x,y})
  e.currentTarget.setPointerCapture?.(pointerId)
  if(pointers.size>1){drag={kind:'multi'};return}
  drag={kind:'orbit',x,y,moved:false,slide:e.button!==0||e.shiftKey}
 }
 function move(e){
  if(!drag)return
  const X=e.clientX,Y=e.clientY
  if(drag.kind==='card'){
   if(e.pointerId!==drag.id||Math.hypot(X-drag.x,Y-drag.y)<7&&!drag.moved)return
   if(e.pointerType==='touch'&&!drag.moved&&Math.abs(Y-drag.y)>Math.abs(X-drag.x)){drag=null;return}
   drag.moved=true;drawer.classList.add('carrying')
   const r=drawer.getBoundingClientRect()
   preview=X>r.right||small()?aim(X,Y,drag.key):null
   dirty=true;return
  }
  if(!pointers.has(e.pointerId))return
  const old=pointers.get(e.pointerId),dx=X-old.x,dy=Y-old.y
  pointers.set(e.pointerId,{x:X,y:Y})
  if(pointers.size===2){
   const other=[...pointers.values()].find(p=>p!==pointers.get(e.pointerId))
   const before=Math.hypot(old.x-other.x,old.y-other.y),after=Math.hypot(X-other.x,Y-other.y)
   if(Math.min(before,after)>9)scale(after/before)
   if(vabMode==='3d')Vab3D.panBy(dy*.5)
   else{panX+=dx*.5;panY+=dy*.5}
   dirty=true;return
  }
  if(drag.kind==='multi'||!drag.moved&&Math.hypot(X-drag.x,Y-drag.y)<5)return
  drag.moved=true
  if(vabMode==='3d'){
   if(drag.slide)Vab3D.panBy(dy)
   else Vab3D.orbit(-dx,dy)
  }else{panX+=dx;panY+=dy}
  dirty=true
 }
 function release(e){
  pointers.delete(e.pointerId)
  if(!drag)return
  const d=drag;drag=null
  if(d.kind==='card'){
   drawer.classList.remove('carrying')
   if(!d.moved)return
   const action=preview;preview=null;dirty=true
   if(e.type!=='pointercancel'){
    if(action)apply(action)
    else choose(d.key)
   }
   return
  }
  if(d.kind==='multi'||d.moved||e.type==='pointercancel')return
  if(photo)return camera(false)
  if(armed){
   const a=aim(e.clientX,e.clientY,armed)
   if(a)return apply(a)
   return flash('Нажми на нужный стык или используй кнопки сборки')
  }
  if(guided)return
  selected=pick(e.clientX,e.clientY);arrange()
 }
 for(const cv of [canvas,v3]){
  listen(cv,'pointerdown',press)
  listen(cv,'contextmenu',e=>e.preventDefault())
  listen(cv,'wheel',e=>{e.preventDefault();scale(e.deltaY>0?.87:1.15)},{passive:false})
  listen(cv,'dblclick',()=>resetView())
 }
 // Some mobile browsers suppress the first click after a horizontal
 // drag. A tap on the same toolbar control should always open it once.
 let tap
 listen(bar,'touchstart',e=>{
  const b=e.target.closest('#sfsDrawerBtn,#bayDataBtn,#sfsPresetBtn')
  tap=b&&e.touches.length===1?{b,t:e.touches[0]}:null
 },{passive:true})
 listen(bar,'touchcancel',()=>{tap=null})
 listen(bar,'touchend',e=>{
  const a=tap,p=e.changedTouches[0];tap=null
  if(!a||!p||!e.cancelable||e.touches.length||a.t.identifier!==p.identifier)return
  if(Math.hypot(p.clientX-a.t.clientX,p.clientY-a.t.clientY)>12)return
  if(!a.b.contains(document.elementFromPoint(p.clientX,p.clientY)))return
  e.preventDefault();a.b.click()
 },{passive:false})
 listen(list,'pointerdown',e=>{
  const b=e.target.closest('[data-part]')
  if(!b||e.button!==0)return
  drag={kind:'card',id:e.pointerId,x:e.clientX,y:e.clientY,key:b.dataset.part}
 })
 listen(window,'pointermove',move)
 listen(window,'pointerup',release);listen(window,'pointercancel',release)
 listen(window,'blur',()=>{pointers.clear();drag=null;drawer.classList.remove('carrying')})
 listen(window,'keydown',e=>{
  if(!alive()||e.target?.matches('input,textarea,select')||e.repeat)return
  if(e.ctrlKey||e.metaKey){
   if(e.code==='KeyZ'||e.code==='KeyY'){e.preventDefault();historyAt(past+(e.shiftKey||e.code==='KeyY'?1:-1))}
   return
  }
  const actions={KeyX:'sfsSymBtn',KeyC:'sfsCutBtn',KeyH:'shotBtn',Home:'fitBtn',Delete:'bayDrop'}
  if(e.code==='Escape'){e.preventDefault();cancel()}
  else if(e.code==='Enter'&&guided&&!e.target.closest?.('button')){e.preventDefault();step()}
  else if(actions[e.code]){e.preventDefault();$a(actions[e.code])?.click()}
 },{capture:true})
 const ro=new ResizeObserver(()=>{
  if(!alive())return
  if(compact!==small()){compact=small();showData=showParts=!compact;panels()}
  dirty=true;paint()
 })
 editor.renderVab=paint
 editor.disposeVab=()=>{
  delete editor.renderVab;delete editor.disposeVab
  signal.abort();ro.disconnect();clearTimeout(timer);clearTimeout(checkTimer)
  pointers.clear();Vab3D.dispose()
 }
 ro.observe(el);ro.observe($a('bayFoot'))
 tabs();library(true);loadBlueprint(bp,{reset:true});paint()
}

// A short, playable excerpt for a phone. Start a real sandbox flight,
// advance it off screen in small slices, and retain one in-memory checkpoint.
// No recorded transforms, URL-supplied save data or edits to a city.
function landingRate(m){
 const h=m.height
 if(m.gear?.touched)return .25+.75*smooth(.65,1.53,m.gear.elapsed)
 return .25+.75*smooth(.24,1.87,h)+2*smooth(6,42,h)+4*smooth(140,1370,h)
}
function openFlightReplay(kind){
 const launch=kind==='launch',landing=kind==='landing'
 const heading=launch?'Старт из города':landing?'Касание Луны':'Подлёт к Лунаре'
 if(typeof Flight3D==='undefined'||Space.flightLive(testFlightTown.mission))return spaceProgram(true)
 flightPage?.disposeVab?.()
 cleanFlight=true;reelPace=false
 const preview=flightPage={id:-1,phase:kind,sandbox:true}
 const prepared=LunarSurface.warm(handheld)
 let terrainReady=false
 prepared.then(()=>{terrainReady=true})
 box(heading,'<div id=spaceDeck><div id=flightStage class=lunarWatch>'+
  '<canvas id=flight3dCanvas aria-label="'+heading+'"></canvas>'+
  '<div id=watchMeter hidden><span></span><b></b><i></i></div>'+
  '<div id=watchMenu><button type=button id=watchBack>'+shotIcon('back')+'Ангар</button>'+
  '<div id=watchSwitch><button type=button id=watchLanding>'+(landing?'Подлёт':'Посадка')+'</button>'+
  '<button type=button id=watchChange>'+(launch?'Подлёт':'Старт')+' '+shotIcon('next')+'</button></div>'+
  '<div id=watchInfo><div id=watchLine>РАССВЕТ</div>'+
  '<h2 id=watchTitle>Рассчитываем перелёт</h2>'+
  '<div id=watchActions hidden><button type=button id=watchPlay></button>'+
  '<button type=button id=watchFly>К приборам</button></div></div></div></div></div>')
 const canvas=$('#flight3dCanvas'),menu=$('#watchMenu'),line=$('#watchLine')
 const play=$('#watchPlay'),fly=$('#watchFly'),actions=$('#watchActions'),title=$('#watchTitle')
 const trial=Assembly.forecast(Space.PRESETS[3].cfg),cfg=trial.m.cfg
 const meter=$('#watchMeter'),[label,value,dial]=meter.children
 const town={lots:[[29,1]],mission:trial.m},session={towns:[town]}
 $('#watchBack').blur()
 let state='loading',checkpoint=null,started=0,manualCamera=false,dirty=true,size=''
 const stop=()=>{if(typeof FlightAudio!=='undefined')FlightAudio.stop()}
 function view(next){
  state=next
  menu.hidden=next==='playing'
  meter.hidden=!menu.hidden
  if(menu.hidden)return
  stop()
  const m=town.mission
  line.textContent=(launch?nameOf(m.homeId):'Рассвет')+'  /  '+fmtAlt(m.height).replace('.',',')
  const done=next==='end',paused=next==='paused'
  if(landing&&done)line.textContent='КАСАНИЕ  /  '+m.impactSpeed.toFixed(2).replace('.',',')+' м/с  ·  '+Math.round(m.gear.peak*100)+' см'
  title.textContent=done?(launch?'Выше 300 км':landing?'На поверхности':'Ступень отделена'):paused?'Полёт на паузе':heading
  play.textContent=done?'Повторить':paused?'Продолжить':launch?'Смотреть старт':landing?'Смотреть посадку':'Смотреть · 17 с'
  actions.hidden=false
 }
 function reset(){
  town.mission=JSON.parse(checkpoint)
  town.mission.cfg=cfg
  manualCamera=false
  Flight3D.resetCamera()
  if(landing)Flight3D.gearView(true)
  dirty=true
 }
 function toggle(){
  if(state==='loading'||state==='error')return
  if(state==='playing')return view('paused')
  if(state==='end')reset()
  if(typeof FlightAudio!=='undefined')FlightAudio.unlock()
  play.blur()
  view('playing')
 }
 function failure(){
  stop()
  state='error';menu.hidden=false;actions.hidden=true
  title.textContent='Не удалось открыть полёт'
  line.textContent='Попробуй запуск из ангара'
 }
 $('#watchLanding').onclick=()=>{
  stop();Flight3D.dispose();openFlightReplay(landing?'approach':'landing')
 }
 $('#watchChange').onclick=()=>{
  stop();Flight3D.dispose();openFlightReplay(launch?'approach':'launch')
 }
 $('#watchBack').onclick=()=>{
  stop();Flight3D.dispose();spaceProgram(true)
 }
 fly.onclick=()=>{
  // Transfer the running simulation into the ordinary free flight UI.
  stop();Flight3D.resetCamera();cleanFlight=false
  canvas.onclick=null;canvas.removeAttribute('aria-label')
  testFlightTown.mission=town.mission
  spaceView=lastShipView='3d'
  spaceProgram(true)
 }
 play.onclick=toggle
 canvas.onclick=()=>{if(state==='playing'||state==='paused')toggle()}
 preview.approachKey=e=>{
  if(e.repeat||state==='loading'||state==='error')return
  if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();toggle()}
  if(e.code==='KeyN'){
   e.preventDefault();manualCamera=true;dirty=true
   Flight3D.engineView(!Flight3D.engineView())
  }
 }
 preview.approachTick=dt=>{
  if(state==='error')return
  if(state==='loading'){
   const until=performance.now()+8
   if(launch){
    if(!LaunchGround.rehearse(trial.m,LaunchGround.launchCity()))return failure()
    checkpoint=JSON.stringify(trial.m)
    Flight3D.resetCamera()
    view('ready')
   }else do{
    if(!terrainReady)return
    if(trial.next())return failure()
    const {m}=trial
    if(m.body==='moon'&&m.sub==='descent'&&(landing?m.stageIdx===3&&m.height<8200:m.stageIdx===2&&m.speed<=18&&m.burn)){
     m.homeId=id;started=m.time
     checkpoint=JSON.stringify(m)
     Flight3D.resetCamera()
     if(landing)Flight3D.gearView(true)
     view('ready');break
    }
   }while(performance.now()<until)
   if(state==='loading')return
  }
  const m=town.mission
  if(state==='playing'&&document.hidden)view('paused')
  if(state==='playing'){
   if(launch)advanceRehearsal(session,m,dt,true)
   else if(landing){
    // Change playback speed only. The same fixed steps and pad forces
    // as in a piloted launch run from the checkpoint to a full stop.
    for(let left=dt;left>1e-8&&m.phase==='out';){
     const step=Math.min(1/60,left)
     Space.runFlights(session,step*landingRate(m))
     left-=step
    }
   }else Space.runFlights(session,dt)
   const elapsed=m.time-started
   if(!launch&&!landing&&!manualCamera){
    const close=elapsed>1.08&&elapsed<8.43
    if(Flight3D.engineView()!==close)Flight3D.engineView(close)
   }
   if(typeof FlightAudio!=='undefined')FlightAudio.update(m,m.height,m.speed,Space.bodyOf(m.body))
   dirty=true
   if(landing?m.phase==='landed':launch?m.height>=300000:m.milestones.landerSeparation&&m.time-m.milestones.landerSeparation>7.95)view('end')
   else if(m.phase!=='out'||elapsed>(launch?1400:landing?230:26))return failure()
  }
  if(landing&&(!meter.hidden||state==='end')){
   const {stroke,load}=Space.instruments(m)
   const rate=landingRate(m)
   const fixed=(v,d=1)=>v.toFixed(d).replace('.',',')
   const vr=(m.x*m.vx+m.y*m.vy+m.z*m.vz)/Math.hypot(m.x,m.y,m.z)
   const gear=m.gear
   const rateName=rate===.25?'¼×':(Number.isInteger(rate)?rate:fixed(rate,rate<1?2:1))+'×'
   label.textContent=gear?'Опоры '+gear.touching+'/'+gear.pads.length+' · '+rateName:
    (m.height>10?fmtAlt(m.height).replace('.',','):fixed(m.height)+' м')+' · '+rateName
   value.textContent=gear?fixed(stroke*100)+' см · '+fixed(load,2)+' g':
    (vr<0?'↓ ':'↑ ')+fixed(Math.abs(vr),Math.abs(vr)>40?0:1)+' м/с'
   dial.hidden=!gear;meter.classList.toggle('pulse',!!gear?.touching)
   dial.style.setProperty('--needle',Math.min(100,stroke/Space.LEG_STROKE*100)+'%')
  }else if(!meter.hidden||state==='end'){
   const close=Flight3D.engineView(),r=m.rcs
   const speed=(m.x*m.vx+m.y*m.vy)/(Math.hypot(m.x,m.y)||1)
   const degrees=(close?m.gimbal:m.wz)*180/Math.PI
   const reading=launch&&!close
   const firing=r?.hold.some(t=>t>0)
   const drive=close?'Сопла':firing?'RCS · импульс':m.burn?'Торможение':'Поворот'
   const multiplier=Math.max(1,Math.round(demoRate(m,true)*(m.warp||1)))
   label.textContent=reading?fmtAlt(m.height).replace('.',',')+'  ·  '+multiplier+'×':drive
   value.textContent=reading?(speed<0?'↓ ':'↑ ')+Math.abs(speed).toFixed(0)+' м/с':
    (Math.abs(degrees)<.05?'0,0':(degrees>0?'+':'')+degrees.toFixed(1).replace('.',','))+(close?'°':'°/с')
   dial.hidden=reading
   dial.style.setProperty('--needle',50+Math.max(-49,Math.min(49,degrees*(close?6.45:2.61)))+'%')
   meter.classList.toggle('pulse',!reading&&firing)
  }
  const now=canvas.clientWidth+'x'+canvas.clientHeight
  if(dirty||size!==now){
   dirty=false;size=now
   if(!Flight3D.render(m,canvas,dt))failure()
  }
 }
}
