// Build a disposable, playable local review from the current standalone.
// node cityWalk.cjs <output folder>    Never writes the real game or save.
const fs=require('node:fs'),path=require('node:path'),{Script}=require('node:vm')
const folder=process.argv[2]
if(!folder)throw Error('Choose a separate review folder')
const target=path.resolve(folder,'Walk.html')
const marker='<!-- SELENE review, volatile world -->'
if(fs.existsSync(target)&&!fs.readFileSync(target,'utf8').includes(marker))throw Error('Unrelated file '+target)
let client=fs.readFileSync(path.join(__dirname,'Selene.html'),'utf8')
function replace(key,value){
 if(client.split(key).length!==2)throw Error('Check build hook '+key)
 client=client.replace(key,()=>value)
}
replace('<title>Selene</title>','<title>SELENE · Прогулка без сохранения</title>'+marker)
replace("let online=location.pathname.startsWith('/session/')",'let online=false')
client=client.replaceAll('localStorage.','reviewStore.')
if(/\blocalStorage\b/.test(client))throw Error('Check storage access')
const memory=`const reviewStore={
 getItem:k=>k==='cw-sound-mute'||k==='cw-onboard-done'?'1':null,
 setItem(){},removeItem(){}
}\n`
replace('let serverHour=',memory+'let serverHour=')
replace('onresize=resize;start()',[buildReviewTown,installWalk,
 'buildReviewTown(E,s);onresize=resize;start().then(installWalk)'].join('\n'))
for(const [,source] of client.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new Script(source)
fs.mkdirSync(folder,{recursive:true})
fs.writeFileSync(target,client)
console.log(target)

function buildReviewTown(E,s){
 const build=(id,index,kind,target)=>{
  const lot=s.towns[id].lots[index]
  if(!lot||lot[0]&&lot[0]!==kind)throw Error('Site changed '+id+'/'+index)
  for(let level=lot[1];level<target;level++)go(id,'build',index,kind)
 }
 function go(id,op,n,k){
  const issue=E.act(s,id===3000?'me':'host'+id,{id,op,n,k})
  if(issue)throw Error([id,op,n,k,issue].join(' '))
 }
 s.pool=350
 for(const id of [3000,3004,55060,10026,13030]){
  go(id,'claim',null,0)
  const t=s.towns[id]
  if(id!==3000)s.players['host'+id].bot=true
  t.peak=77000;t.cash=60000
 }
 for(const [i,k,l] of [
  [162,25,4],[19,26,4],[25,8,4],[24,13,4],[22,9,4],[0,4,4],
  [15,5,4],[20,7,4],[47,16,4],[37,11,4],[26,14,4],[17,2,4],
  [1,1,4],[8,1,2],[13,1,3],[28,1,4],[29,1,2],[2,2,3],[35,10,4]
 ])build(3000,i,k,l)
 build(3004,216,25,4)
 build(13030,248,11,4)
 build(10026,525,11,4)
 go(3000,'freight',3004,0)
}
// Only extra controls in the visiting copy. Use the client's own places,
// camera, service timetable and interaction handlers. No save is touched.
function installWalk(){
 const home=byId.get(3000)
 const places={
  rail:['Поезд',3000,162,1770],strip:['Полоса',3000,19,355],gate:['Терминал',3000,19,1380],
  school:['Школа',3000,25,1890],university:['Университет',3000,24,1890],yard:['Частный дом',3000,1,2640],
  tower:['Балконы',3000,22,1410],farm:['Ферма',3000,17,2440],factory:['Завод',3000,35,1730],
  clinic:['Клиника',3000,20,2050],cafe:['Кафе',3000,15,2190],hotel:['Отель',3000,47,1760],
  office:['Офис',3000,0,1710],depot:['Депо',3000,26,2280],shop:['Магазин',3000,37,2370],
  square:['Квартал',3000,2,645],dry:['Сухой район',55060,45,1100],crossing:['Переход',55060,3,2440],
  garage:['Гараж',55060,16,3530],market:['3 места',13030,248,2070],parking:['4 места',10026,525,1780]
 }
 let isNight=false
 function light(c){
  let best=-Infinity,at=0
  for(let q=0;q<720;q+=4){
   s.solarSeconds=q;updateSun()
   const score=(isNight?-1:1)*sunlight(c.v)-Math.abs(solarHour(c.v)-(isNight?21:14))*.012
   if(best<score){best=score;at=q}
  }
  s.solarSeconds=at;updateSun();dirty=true
 }
 // Choosing a timetable event advances only this disposable scene's
 // animation clock. Never move the clock back across parked vehicles.
 function event(line,station,offset){
  if(!line)return
  const phase=line.offset+(line.a===station?0:line.period*.5)+offset
  simTime=phase+Math.max(1,Math.ceil((simTime-phase)/line.period))*line.period
 }
 function visit(mode){
  active=mode;label()
  const [,city,n,z]=places[mode]
  if(dlg.open)dlg.close()
  Departures.reset()
  if(tool)endTool()
  flight=zoomAt=null;following=selected=-1;streetCam=false;openingSelection=false
  hideMark();setAsideHidden(true);lastActivity=performance.now()
  const c=byId.get(city)
  light(c)
  const d=district(c),lot=d.ps[n]
  const at=lot._spot||lot.v
  const aim=lot.facePoint?.clone().sub(at).setY(0)
  const dir=aim&&aim.lengthSq()>.0001?aim.normalize().transformDirection(d.root.matrix):c.south.clone()
  const air=mode==='strip'||mode==='gate'
  const q=Regional.info({c:home}),a=Regional.airport(home.id)
  const t=air&&a?district(a.c):d,site=air&&t.airport
  const focus=site&&Departures.framing(t.c,site,mode==='gate',true)
  let anchor=focus?.p||at,angle=.51
  const bays=mode==='parking'||mode==='market'
  if(bays&&lot.bay)anchor=mix(lot.bay.center,lot.bay.mouth,.43)
  if(mode==='garage'){
   const g=lot.carGate||lot.parkingHost?.carGate
   if(g){
    anchor=g.entrance.clone().addScaledVector(g.axis,-.229)
    dir.copy(g.axis).negate().transformDirection(d.root.matrix)
   }
  }
  if(mode==='crossing'){
   const ctl=[...d.controls.values()].find(a=>a.id===n)
   if(ctl)anchor=ctl.v
   dir.copy(c.south)
  }
  center.copy(globalPoint(t.c,anchor))
  if(focus)right.copy(focus.right)
  else right.crossVectors(center,dir.applyAxisAngle(center,angle)).normalize()
  previousNormal.copy(center);bearing=lastBearing=0
  zoom=goal=focus?.z||(mobile?z*(mode==='square'?1.26:mode==='dry'?1.16:1.48):z*1.19)
  if(!site&&!bays&&!['rail','garage','crossing'].includes(mode)){
   const upView=V().crossVectors(center,right)
   center.addScaledVector(upView,Math.min(1.7,(lot.h||.9)*.46)/R).normalize()
  }
  activate(t.c);setAsideHidden(true);dirty=true
  if(mode==='rail'){
   const line=Regional.stop(d,n)?.lines[0]
   if(!line)return note('У вокзала пока нет рейса')
   event(line,Regional.stop(d,n),0)
   Departures.follow(line)
  }
  if(air){
   if(!site||!q?.field)return note('Аэродром недоступен')
   event(q.field.lines[0],q.field,mode==='strip'?-2.1:18.2)
  }
 }
 function menu(){
  box('Прогулка по SELENE','<p>Посмотрите посадку на поезд, приземление самолёта и погрузку багажа. Масштаб меняется колесом или двумя пальцами. После обновления вкладки города вернутся к исходному состоянию.</p>')
  const list=document.createElement('div');list.id='walkSpots';dlg.append(list)
  for(const [key,[name]] of Object.entries(places)){
   const b=btn(list,name,()=>visit(key),'slim')
   b.dataset.place=key
   if(key===active)b.classList.add('current')
  }
  const clean=document.body.classList.contains('walkLens')
  btn(dlg,clean?'Показать панели игры':'Убрать панели игры',()=>{lens(!clean);dlg.close()},'slim').id='walkToggle'
  btn(dlg,isNight?'Включить день':'Включить ночь',()=>{phase();dlg.close()},'action').id='walkSun'
 }
 const badge=btn(document.body,'<span>Прогулка ▾</span><small>без сохранения</small>',menu)
 badge.id='walkMenu';badge.setAttribute('aria-haspopup','dialog')
 let active='rail'
 const heading=document.createElement('div'),tools=document.createElement('div')
 heading.id='walkName';tools.id='walkTools';document.body.append(heading,tools)
 const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
 const moon=svg('M21 14a9.6 9.6 0 0 1-11-11A9.6 9.6 0 1 0 21 14Z')
 const sunIcon=svg('M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5')
 function phase(){
  isNight=!isNight;light(currentCell);label()
 }
 function label(){
  heading.innerHTML='<small>SELENE</small>'+places[active][0]
  day.innerHTML=isNight?sunIcon+'День':moon+'Ночь'
  motion.innerHTML=rate?svg('M8 5v14M16 5v14')+'Пауза':svg('M7 4l12 8-12 8Z')+'Пуск'
 }
 function lens(yes){
  document.body.classList.toggle('walkLens',yes)
  if(yes)setAsideHidden(true)
  label()
 }
 const day=btn(tools,'',phase)
 day.id='walkLight'
 const motion=btn(tools,'',()=>{rate=rate?0:1;timeButtons();label()})
 motion.id='walkPause'
 btn(tools,svg('M3 4h18v16H3zM3 14h18M9 14v6')+'Панели игры',()=>lens(false)).id='walkHud'
 addEventListener('keyup',e=>{if(e.code==='Space')label()})
 lens(true)
 const style=document.createElement('style')
 style.textContent=`
 #walkMenu{position:fixed;right:clamp(10px,2.4vw,36px);top:calc(78px + env(safe-area-inset-top));border-radius:16px;flex-direction:column;gap:0;background:#163735f5;color:#aef5df;box-shadow:0 4px 15px #08192021;padding:8px 15px;font-size:13px;line-height:1.25;border:1px solid #dbfff327}
 #walkMenu small{font-size:10px;font-weight:500;color:#def5eb;opacity:.91}
 #walkMenu:hover{background:#215250}
 #walkSpots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:12px 0}
 #walkSpots button{font-size:13px;padding:11px 2px;min-height:36px;line-height:1.25;justify-content:center;margin:0;text-align:center}
 #walkSpots button:nth-child(-n+3){background:#234946;color:#aef5df}
 @media(max-width:1190px){#walkMenu{top:calc(91px + env(safe-area-inset-top));right:10px;padding:5px 10px}}
 @media(max-width:760px){
  #walkMenu{top:calc(110px + env(safe-area-inset-top))}
  body:not(.trainRide):has(#cityPulse:not([hidden])) #walkMenu{top:calc(170px + env(safe-area-inset-top))}
 }
 @media(max-width:360px){
  #walkMenu{padding:7px 8px}
  #walkMenu small{font-size:9px}
 }
 @media(max-width:445px){#walkMenu{font-size:12px;border-radius:13px}#walkSpots{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-height:510px){
  body #walkMenu,body:not(.trainRide):has(#cityPulse:not([hidden])) #walkMenu{top:calc(110px + env(safe-area-inset-top));right:6px;padding:5px 10px}
 }
 body.walkLens>:is(header,footer,nav,#clock,#streetGuide,#cityPulse,#onboardCard,#labels,#pilots,#mobile,.voicePin){display:none!important}
 #walkName,#walkTools{position:fixed;z-index:42;color:#f7f4e9;font-variant-numeric:tabular-nums;background:#101b28e6;border:1px solid #eaf1d928;box-shadow:0 6px 22px #111c2430;backdrop-filter:blur(10px);box-sizing:border-box}
 #walkName{top:calc(17px + env(safe-area-inset-top));left:clamp(10px,2.4vw,36px);max-width:calc(100vw - 170px);line-height:1.3;padding:10px 15px;border-radius:16px;font-weight:650;font-size:15px;pointer-events:none}
 #walkName small{color:#aef5df;font-size:10px;letter-spacing:1.8px;line-height:1.4;display:block}
 #walkTools{bottom:calc(25px + env(safe-area-inset-bottom));left:50%;translate:-50% 0;display:flex;border-radius:30px;align-items:center;padding:4px;gap:3px}
 #walkTools button{margin:0;border-radius:28px;min-height:38px;white-space:nowrap;background:#ffffff08;border:0;color:#eaf8f4;font-size:13px;padding:8px 13px;display:flex;align-items:center;gap:6px}
 #walkTools button:hover{background:#ffffff1c}
 #walkTools button:first-child{background:#f9dfa4;color:#232621;font-weight:700}
 #walkTools button:first-child:hover{background:#fbe8ba}
 #walkTools svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
 body.walkLens #walkMenu{top:calc(17px + env(safe-area-inset-top))!important;z-index:43;min-height:52px}
 body.walkLens #badge{bottom:calc(81px + env(safe-area-inset-bottom))!important;top:auto!important;left:50%;right:auto;transform:translateX(-50%);width:max-content;max-width:92%;text-align:center;font-size:12px;pointer-events:none}
 body:not(.walkLens) :is(#walkName,#walkTools),body:has(dialog[open]) :is(#walkName,#walkTools){display:none}
 #walkSpots button.current{border-color:#9be7cf;box-shadow:0 0 0 1px #aef5dfb0 inset}
 @media(max-width:560px){
  body.walkLens #walkMenu{min-height:48px}
  #walkName{font-size:14px;padding:8px 12px;max-width:calc(100vw - 155px)}
  #walkName small{font-size:10px}
  #walkTools button{min-height:40px;font-size:12px;padding:7px 11px}
  #walkTools{bottom:calc(15px + env(safe-area-inset-bottom))}
  body.walkLens #badge{bottom:calc(72px + env(safe-area-inset-bottom))!important}
 }
 @media(max-height:490px){
  #walkTools{bottom:calc(7px + env(safe-area-inset-bottom))}
  body.walkLens #badge{left:14px;transform:none;bottom:calc(69px + env(safe-area-inset-bottom))!important}
 }
 body.filming #walkMenu,body:has(dialog[open]) #walkMenu{display:none}
 `
 document.head.append(style)
 const choice=location.hash.slice(1)
 visit(Object.hasOwn(places,choice)?choice:'rail')
}
