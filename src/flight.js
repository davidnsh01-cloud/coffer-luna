const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrapPi=a=>{while(a>Math.PI)a-=tau;while(a<-Math.PI)a+=tau;return a}
let lastSave=0,lastContact=0,lastPilotSync=0,flightPage=null,spaceView='3d',lastShipView='3d',launchTarget='moon',mapFocus='ship',mapScale=1,shipZoom=1,mapPan={x:0,y:0},fcPointers=new Map(),lastShipXform=null,holdTurn=0,holdPitch=0,holdRoll=0,holdThr=0,launchAuto=false,vabCfg=null
let testFlightTown={id:-1,lots:[[29,1]],craft:null,mission:null,minerals:[0,0],xp:0,cash:999999}
function activeMission(){return flightPage?.sandbox?testFlightTown.mission:cur()?.mission}
const flightTitles={out:'Полёт к Лунаре',landed:'Лунара · посадка',drill:'Лунара · добыча',loaded:'Лунара · груз готов',back:'Возврат на Селену'}
const shortSub={pad:'На столе',ascent:'Взлёт',circ:'Выход в НОО',leo:'НОО (ожидание)',tli:'Разгон к цели',coast_moon:'Перелёт',helio:'Орбита Соляриса',loi:'Торможение LOI',descent:'Посадка',landed:'Посадка',drill:'Бурение',loaded:'Готов к старту',moon_ascent:'Взлёт',coast_earth:'К Селене',reentry:'Атмосфера',chute:'Парашют',done:'На Селене',lost:'Завершён'}
const flightTitleFor=m=>{
if(m?.target==='mars')return ({out:'Полёт к Охрии',landed:'Охрия · посадка',drill:'Охрия · добыча',loaded:'Охрия · груз готов',back:'Возврат на Селену'}[m.phase]||'Полёт к Охрии')
return flightTitles[m?.phase]||flightTitles.out}
const subLabelFor=m=>{
if(m?.sub==='contact')return 'Касание'
if(m?.target==='mars'&&m.physics){
 if(m.sub==='leo')return 'Окно старта'
 if(m.sub==='tli'&&m.phase==='back')return 'Отлёт к Селене'
 if(m.body==='sun'&&m.inward?.adjust?.dv>.1)return 'Коррекция'
 if(m.body==='mars'&&m.sub==='loi'&&!m.outward?.trimmed)return 'Наведение'
}
if(m?.model===2&&(m.body==='moon'||m.body==='mars')&&m.phase==='out'){
 if(m.sub==='loi'&&!m.burn)return 'Подлёт'
 if(m.sub==='descent'){
  if(m.milestones.brakeEnd==null&&m.height>4000)return 'Торможение'
  if(m.milestones.brakeEnd!=null&&m.time-m.milestones.brakeEnd<8){
   if(m.milestones.landerSeparation!=null)return 'Выравнивание'
   if(m.stageIdx<m.stages.length-1)return 'Отсечка'
  }
  return m.burn?'Посадка':'Снижение'
 }
}
const tgtN=m?.target==='mars'?'Охрии':'Лунаре'
return ({pad:'На столе',ascent:'Взлёт',circ:'Выход в НОО',leo:'НОО (ожидание)',tli:m?.target==='mars'?'Отлёт к Охрии':'Разгон к '+tgtN,coast_moon:'К '+tgtN,helio:'Межпланетный перелёт',loi:'Торможение',descent:'Посадка',landed:'На поверхности',drill:'Бурение',loaded:'Готов к старту',moon_ascent:'Обратный старт',coast_earth:'К Селене',reentry:'Атмосфера',chute:'Парашют',done:'На Селене',lost:'Завершён'}[m?.sub]||m?.sub||'')}
const WARP_STEPS=Space.WARP_STEPS
const fmtAlt=m=>!isFinite(m)?'∞':Math.abs(m)>=10000?(m/1000).toFixed(1)+' км':Math.round(m)+' м'
const fmtTime=sec=>{let s=Math.max(0,Math.floor(sec)),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;return 'T+ '+(h?h+':':'')+String(m).padStart(2,'0')+':'+String(r).padStart(2,'0')}

// Time compression belongs to the free simulator. Every change of orbit,
// separation and landing still goes through the fixed-step integrator.
let reelPace=false
function demoRate(m,launch=false){
 if(!m.auto||!flightPage?.sandbox||!['out','back'].includes(m.phase))return 1
 const fast=launch||reelPace
 // The initial transfer would sweep over the surface in less than a
 // second at 250× (or in one slow frame at the old demo speed).
 if(m.rcs&&m.phase==='out'&&m.body==='earth'&&m.sub==='coast_moon'&&m.target==='moon'&&m.height<900000){
  const rate=(fast?48:34)+216*smooth(94000,579000,m.height)
  return fast?(rate+(9900-rate)*smooth(530000,900000,m.height))/(m.warp||1):Math.min(1,rate/(m.warp||1))
 }
 if(!fast)return 1
 // The interplanetary launch window can be hours away. Retain the
 // actual orbital coast and slow down while acquiring the burn vector.
 if(m.phase==='out'&&m.target==='mars'&&m.sub==='leo'&&m.warp>=100)return Math.min(5,5100/m.warp)
 const h=m.height||0
 if(m.debris?.some(o=>o.age<2.2))return Math.min(1,1/m.warp)
 // Even the optional condensed flight keeps the vertical climb at
 // normal speed. Accelerate only after the gravity turn begins.
 const transfer=Space.lunarTransfer(m)
 if(transfer)return Math.min(48,215/(m.warp||1))
 if(m.phase==='out'&&(m.body==='moon'||m.body==='mars')&&m.model===2){
  if(m.sub==='loi'||m.sub==='coast_moon')return m.burn?6:Math.min(36,200/(m.warp||1))
  if(m.milestones.brakeEnd==null&&h>4000)return 1+5*smooth(20,156,m.speed)
  if(m.milestones.brakeEnd!=null&&m.time-m.milestones.brakeEnd<9)return 1
  if(h<18)return 1
 }
 if(m.sub==='ascent'&&h<7200)return 1+7*smooth(1400,7200,h)
 if(m.sub==='ascent'&&m.hasFairing&&!m.fairingOpen&&h>17100)return 8-6.5*smooth(17100,20500,h)
 const st=m.stages[m.stageIdx]
 if(st?.fuel>0&&m.burn>.7&&st.fuel*st.isp*Space.G0/st.thrust<2)return 1.4
 if(m.body!=='earth'){
  if(h<54)return 1.65
  if(h<320)return 5
  if(h<5400)return 12
 }
 if(m.phase==='back'&&m.body==='earth'){
  if(h<32)return 1.3
  if(h<3000)return 11
  if(h<50000)return 5
 }
 if(m.rcs&&m.body==='earth'&&m.phase==='out'){
  if(m.sub==='circ')return (m.throttle?7:11)/(m.warp||1)
  if(m.sub==='leo')return 11/(m.warp||1)
  if(m.sub==='tli')return 5
 }
 if(m.warp>=100)return Math.min(110,9900/m.warp)
 if(m.sub==='ascent')return 8
 return 48
}
// The sandbox may accelerate between events. Bill one step at its
// current rate. A frame that crosses ignition or orbit insertion must
// never spend the remaining launch-time budget at the new 250× warp.
function advanceRehearsal(session,m,dt,launch=false){
 let remaining=dt
 while(remaining>1e-10&&Space.flightLive(m)){
  const pace=demoRate(m,launch)
  if(!m.rcs||!m.auto||m.body!=='earth'||m.phase!=='out'||m.height>800000){
   Space.runFlights(session,remaining*pace)
   break
  }
  const w=m.warp||1,bank=(m.bank||0)/(m.bankWarp||w)
  const slice=Math.min(remaining,Math.max(1e-8,(Math.min(1.6,w/20)/w-bank)/pace))
  Space.runFlights(session,slice*pace)
  remaining-=slice
 }
}

function toggleCameraUI(value){
 cleanFlight=value
 const deck=$('#spaceDeck')
 if(deck)deck.classList.toggle('flightClean',cleanFlight)
}
function shotIcon(type){
 const paths={
  frame:'M3 8V4h5 M16 4h5v4 M21 16v4h-5 M8 20H3v-4 M7 12Q12 5 17 12Q12 19 7 12Z',
  speaker:'M3 9h4l6-5v16l-6-5H3z M16 9q3 3 0 6 M19 6q6 6 0 12',
  mute:'M3 9h4l6-5v16l-6-5H3z M16 10l5 5 M21 10l-5 5',
  focus:'M3 8V4h5 M16 4h5v4 M21 16v4h-5 M8 20H3v-4 M9 9h6v6H9z',
  back:'M5 12h15 M11 6l-6 6 6 6',
  next:'M4 12h15 M13 6l6 6-6 6',
  end:'M6 6l12 12 M6 18 18 6'
 }
 return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[type]+'"/></svg>'
}
function flightSignal(m){
 const q=$('#flightSignal'),prev=flightPage?.indication
 if(!q)return
 const here={open:m.fairingOpen,step:m.stageIdx,landing:m.legsOpen,cap:m.capsule,chute:m.chute,leo:m.milestones.leo,body:m.body,auto:m.auto}
 flightPage.indication=here
 if(!prev)return
 let change=''
 if(here.open&&!prev.open)change='Створки сброшены'
 if(here.step>prev.step)change=m.stages[prev.step]?.boosters?'Ускорители отделены':'Ступень отделена'
 if(here.leo&&!prev.leo)change='Орбита Селены'
 if(here.body!==prev.body)change=m.body==='sun'?'Межпланетный перелёт':'Сближение · '+E.bodyOf(m.body).name
 if(here.landing&&!prev.landing)change='Опоры раскрыты'
 if(here.cap&&!prev.cap)change='Отделение капсулы'
 if(here.chute>=2&&here.chute!==prev.chute)change=here.chute===3?'Основной парашют':'Тормозной парашют'
 if(change){q.textContent=change;q.hidden=false;flightPage.signalUntil=performance.now()+2300}
 else if(performance.now()>(flightPage.signalUntil||0))q.hidden=true
}

function pilotCmd(cmd){
let m=activeMission()
if(!m||!['out','back'].includes(m.phase))return
if(typeof FlightAudio!=='undefined'){
FlightAudio.unlock()
if(cmd?.stage||cmd?.fairing)FlightAudio.playStage()
if(cmd?.chute!=null)FlightAudio.playChute()
if(cmd?.legs!=null||cmd?.engineOn!=null)FlightAudio.playToggle(cmd.legs!=null?!!cmd.legs:!!cmd.engineOn)}
if(flightPage?.sandbox){
Space.pilot(m,cmd,true)
syncFlightControls(m);return}
if(!online){E.act(s,uid,{op:'expedition',id,n:'pilot',k:cmd});try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
else{let now=performance.now();if(typeof cmd==='object'&&(cmd.throttle!=null||cmd.throttleSet!=null)&&now-lastPilotSync<110)return
lastPilotSync=now;send({op:'expedition',id,n:'pilot',k:cmd})}
syncFlightControls(m)}

function metalGrad(g,w,c1='#8e97a3',c2='#e4eaf1',c3='#ffffff',c4='#bcc5d0',c5='#7a838f'){
let gr=g.createLinearGradient(0,0,w,0)
gr.addColorStop(0,c1);gr.addColorStop(.28,c2);gr.addColorStop(.48,c3);gr.addColorStop(.72,c4);gr.addColorStop(1,c5)
return gr}

function drawSfsPart(g,id,x,y,c,opts={}){
let d=E.partById?.[id];if(!d)return
let w=d.w*c,h=d.h*c
g.save();g.translate(x,y)
if(id==='pod'){
let gr=metalGrad(g,w,'#3a3e45','#6e7580','#8f97a3','#525861','#2c3036')
g.fillStyle=gr;g.beginPath();g.moveTo(w*.2,0);g.lineTo(w*.8,0);g.lineTo(w*.98,h*.84);g.lineTo(w*.02,h*.84);g.closePath();g.fill()
g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.moveTo(w*.42,0);g.lineTo(w*.56,0);g.lineTo(w*.62,h*.84);g.lineTo(w*.36,h*.84);g.closePath();g.fill()
g.fillStyle='#1f2329';g.fillRect(0,h*.84,w,h*.16)
g.fillStyle='#b9c3cf';g.fillRect(w*.24,0,w*.52,Math.max(1.5,h*.07))
g.strokeStyle='rgba(15,20,28,.55)';g.lineWidth=Math.max(.8,c*.045);g.beginPath();g.moveTo(w*.2,0);g.lineTo(w*.8,0);g.lineTo(w*.98,h*.84);g.lineTo(w*.02,h*.84);g.closePath();g.stroke()
}else if(d.isChute){
g.fillStyle=metalGrad(g,w,'#9aa3ae','#eef3f9','#ffffff','#c7d0da','#818a96')
g.beginPath();g.moveTo(w*.26,0);g.lineTo(w*.74,0);g.lineTo(w*.86,h*.82);g.lineTo(w*.14,h*.82);g.closePath();g.fill()
g.fillStyle='#242a32';g.fillRect(w*.12,h*.82,w*.76,h*.18)
g.strokeStyle='rgba(20,26,34,.45)';g.lineWidth=Math.max(.7,c*.04);g.strokeRect(w*.14,h*.82,w*.72,h*.18)
}else if(id==='drill_s'||id==='drill_l'){
g.fillStyle=metalGrad(g,w,'#3b4654','#78889c','#9fb0c4','#5e6e82','#303a46')
g.fillRect(w*.04,0,w*.92,h*.74)
g.fillStyle=id==='drill_l'?'#e89c3a':'#4ec9a3';g.fillRect(w*.12,h*.14,w*.76,h*.18)
g.fillStyle='#242e3a';g.fillRect(w*.16,h*.42,w*.68,h*.28)
g.fillStyle='#b8c5d4';g.beginPath();g.moveTo(w*.34,h*.74);g.lineTo(w*.66,h*.74);g.lineTo(w*.5,h*1.04);g.closePath();g.fill()
if(opts.drill){let j=Math.sin(performance.now()*.09)*c*.12;g.fillStyle='#ffe484';g.fillRect(w*.45+j,h*1.0,c*.22,c*.22)}
}else if(id==='legs'){
let left=(opts.gx??0)<0,open=opts.legsOpen||opts.thumb
g.fillStyle=metalGrad(g,w,'#4a535e','#8d96a2','#aab3be','#6e7783','#3c434d')
g.fillRect(left?w*.55:w*.05,h*.04,w*.4,h*.88)
if(open){
g.strokeStyle='#b8c2ce';g.lineWidth=Math.max(1.8,c*.19);g.lineCap='round'
const dx=opts.foot??(left?-w*.62:w*1.62),y=opts.footY??h*1.08
g.beginPath();g.moveTo(left?w*.72:w*.28,h*.92);g.lineTo(dx,y);g.stroke()
g.strokeStyle='#4c5664';g.lineWidth=Math.max(1.2,c*.11)
g.beginPath();g.moveTo(left?w*.64:w*.36,h*.42);g.lineTo(dx*.78+w*.11,y*.78+h*.2);g.stroke()
g.fillStyle='#e4ac56';g.fillRect(dx-w*.32,y-h*.07,w*.64,h*.07)
}else{
g.fillStyle='#c5ced8';g.fillRect(left?w*.42:w*.38,h*.12,w*.2,h*.72)
g.fillStyle='#2e343d';g.fillRect(left?w*.34:w*.36,h*.04,w*.32,Math.max(1.5,h*.08))}
}else if(d.cat==='tanks'){
g.fillStyle=metalGrad(g,w)
g.fillRect(0,0,w,h)
g.fillStyle='rgba(30,38,48,.32)';g.fillRect(0,0,w,Math.max(1.2,c*.08));g.fillRect(0,h-Math.max(1.2,c*.08),w,Math.max(1.2,c*.08))
if(d.h>=3){
let segs=Math.round(d.h/1.5)
for(let si=1;si<segs;si++){g.fillStyle='rgba(30,38,48,.16)';g.fillRect(0,h*si/segs,w,Math.max(1,c*.04))}}
if(id==='t_hd'||id==='t_xl'){
g.fillStyle='#262d36';g.fillRect(0,h*.09,w,Math.max(2,h*.08))
g.fillStyle='rgba(40,52,66,.28)';g.fillRect(w*.14,h*.22,w*.1,h*.68);g.fillRect(w*.76,h*.22,w*.1,h*.68)}
g.strokeStyle='rgba(20,28,36,.38)';g.lineWidth=Math.max(.6,c*.035);g.strokeRect(0,0,w,h)
}else if(d.isShield){
 g.fillStyle='#352930';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h*.66)
 g.quadraticCurveTo(w*.5,h*1.32,0,h*.66);g.closePath();g.fill()
 g.fillStyle=metalGrad(g,w);g.fillRect(0,h*.08,w,h*.35)
 g.fillStyle=d.ablation>1?'#f6bc68':'#b25e36';g.fillRect(0,h*.43,w,h*.115)
}else if(d.fin){
 if((opts.gx??1)<0){g.translate(w,0);g.scale(-1,1)}
 g.fillStyle=d.fin>1?'#5a7490':'#c2d0e1'
 g.beginPath();g.moveTo(0,0);g.lineTo(w,h*.613);g.lineTo(w,h*.89);g.lineTo(0,h);g.closePath();g.fill()
 g.fillStyle='#f59748';g.fillRect(w*.842,h*.62,w*.158,h*.285)
 g.fillStyle='#435066';g.fillRect(0,h*.053,w*.175,h*.888)
}else if(d.isFairing){
 const top=opts.thumb?1:.27
 if(opts.thumb){
  g.fillStyle=metalGrad(g,w);g.beginPath();g.moveTo(0,h);g.lineTo(0,.42*h);g.quadraticCurveTo(0,h*.11,w*.5,0)
  g.quadraticCurveTo(w,h*.11,w,h*.42);g.lineTo(w,h);g.closePath();g.fill()
  g.fillStyle='#203448';g.fillRect(w*.48,h*.042,w*.04,h*.92)
 }else{g.fillStyle=metalGrad(g,w);g.fillRect(0,0,w,h)}
 g.fillStyle='#1f3042';g.fillRect(0,h*(1-top*.25),w,h*top*.21)
 g.fillStyle='#eeb252';g.fillRect(0,h*(1-top*.12),w,h*top*.07)
}else if(d.adapter){
 const a=d.top*c/2,b=d.bottom*c/2
 g.fillStyle=metalGrad(g,w);g.beginPath();g.moveTo(w*.5-a,0);g.lineTo(w*.5+a,0)
 g.lineTo(w*.5+b,h);g.lineTo(w*.5-b,h);g.closePath();g.fill()
 g.fillStyle='#4b647d';g.fillRect(w*.5-a,0,a*2,h*.08);g.fillRect(w*.5-b,h*.92,b*2,h*.08)
}else if(d.cat==='engines'){
if(d.solid){
 g.fillStyle=metalGrad(g,w);g.beginPath();g.moveTo(w*.5,0);g.quadraticCurveTo(w,h*.04,w,h*.21)
 g.lineTo(w,h*.87);g.lineTo(0,h*.87);g.lineTo(0,h*.21);g.quadraticCurveTo(0,h*.04,w*.5,0);g.fill()
 for(const yy of [.23,.7]){
  g.fillStyle='#263548';g.fillRect(0,h*yy,w,h*.045)
  g.fillStyle='#e27a38';g.fillRect(0,h*(yy+.045),w,h*.023)
 }
 g.translate(0,h*.87);h*=.13
}
const bells=d.bells===9?5:d.bells>=4?3:d.bells||1
let gim=opts.gimbal||0
g.translate(w*.5,h*.15);g.rotate(-gim);g.translate(-w*.5,-h*.15)
if((opts.burn||0)>.01){
let vac=opts.vac?1.45:1,fl=(h*1.05+opts.burn*h*2.1+Math.sin(performance.now()*.08)*c*.35)
let drawPlume=(nx,nw)=>{
let wOut=nw*vac*(.7+.4*opts.burn)
let pg=g.createLinearGradient(0,h,0,h+fl)
pg.addColorStop(0,'rgba(255,246,195,.95)');pg.addColorStop(.35,'rgba(255,155,58,.88)');pg.addColorStop(1,'rgba(255,80,25,0)')
g.fillStyle=pg;g.beginPath();g.moveTo(nx-nw*.75,h);g.lineTo(nx+wOut,h+fl*.55);g.lineTo(nx,h+fl);g.lineTo(nx-wOut,h+fl*.55);g.closePath();g.fill()
g.fillStyle='rgba(255,252,228,.92)';g.beginPath();g.moveTo(nx-nw*.42,h);g.lineTo(nx,h+fl*.55);g.lineTo(nx+nw*.42,h);g.closePath();g.fill()}
for(let i=0;i<bells;i++)drawPlume(w*(i+.5)/bells,w*.32/bells)}
g.fillStyle='#2a3038';g.fillRect(w*.1,0,w*.8,h*.22)
let drawBell=(bx,bw,bh)=>{
g.fillStyle='#3c434d';g.fillRect(bx-bw*.18,h*.14,bw*.36,h*.14)
let bg=g.createLinearGradient(bx-bw*.5,0,bx+bw*.5,0)
bg.addColorStop(0,'#2c323b');bg.addColorStop(.35,'#788290');bg.addColorStop(.55,'#9aa4b2');bg.addColorStop(1,'#242930')
g.fillStyle=bg;g.beginPath();g.moveTo(bx-bw*.26,h*.24);g.quadraticCurveTo(bx-bw*.48,bh*.62,bx-bw*.5,bh);g.lineTo(bx+bw*.5,bh);g.quadraticCurveTo(bx+bw*.48,bh*.62,bx+bw*.26,h*.24);g.closePath();g.fill()
g.strokeStyle='rgba(12,16,22,.65)';g.lineWidth=Math.max(.7,c*.04);g.stroke()
g.fillStyle='#1d2229';g.fillRect(bx-bw*.48,bh*.62,bw*.96,Math.max(1.2,h*.05))}
for(let i=0;i<bells;i++){
 const bx=w*(i+.5)/bells,bw=w*(bells>1?.85:id==='e_tiny'?.52:.77)/bells
 drawBell(bx,bw,h)
 g.fillStyle='#d48f58';g.fillRect(bx-bw*.47,h*.92,bw*.94,h*.065)
}
g.fillStyle='#97a9bb';g.fillRect(0,0,w,h*.095)
}else if(d.isSep){
g.fillStyle=metalGrad(g,w,'#7e8792','#d8dfe7','#eff4fa','#b2bcc8','#6b7480')
g.fillRect(0,0,w,h)
let n=Math.max(4,Math.round(d.w*2.2))
g.fillStyle='#2a313a'
for(let i=0;i<n;i++)g.fillRect(w*(i+.25)/n,h*.14,w/(n*2.2),h*.72)
g.fillStyle='#20262e';g.fillRect(0,0,w,Math.max(1.2,h*.14));g.fillRect(0,h-Math.max(1.2,h*.14),w,Math.max(1.2,h*.14))
g.fillStyle='#eef4fa';g.beginPath();g.moveTo(w*.5,h*.24);g.lineTo(w*.5+h*.22,h*.62);g.lineTo(w*.5-h*.22,h*.62);g.closePath();g.fill()
}else if(id==='sep_r'){
g.fillStyle='#2a323d';g.fillRect(w*.08,h*.12,w*.84,h*.22);g.fillRect(w*.08,h*.66,w*.84,h*.22)
g.fillStyle='#ffbe4f';g.fillRect(w*.18,h*.36,w*.64,h*.28)
g.fillStyle='#cfd8e3';g.fillRect(w*.42,h*.16,w*.16,h*.68)
}else if(d.isCone){
g.fillStyle=metalGrad(g,w)
g.beginPath();g.moveTo(w*.5,0);g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill()
g.fillStyle='rgba(30,38,48,.28)';g.fillRect(0,h-Math.max(1.2,c*.08),w,Math.max(1.2,c*.08))
g.strokeStyle='rgba(20,28,36,.4)';g.lineWidth=Math.max(.6,c*.035);g.beginPath();g.moveTo(w*.5,0);g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.stroke()}
g.restore()}

function drawInterstageShrouds(g,parts,c,ox,oy){
let P=E.partById||{}
for(let sep of parts){
if(!P[sep[0]]?.isSep||P[sep[0]].isFairing)continue
let sDef=P[sep[0]];if(!sDef)continue
let sx1=sep[1],sx2=sx1+sDef.w,sy1=sep[2],eng=null
for(let p of parts){
let ed=P[p[0]];if(!ed||ed.cat!=='engines')continue
if(p[2]+ed.h===sy1&&Math.min(p[1]+ed.w,sx2)>Math.max(p[1],sx1)){eng=p;break}}
if(!eng)continue
let syTop=eng[2],x=ox+sx1*c,y=oy+syTop*c,w=sDef.w*c,h=(sy1-syTop)*c
if(h<1)continue
g.save();g.translate(x,y)
g.fillStyle=metalGrad(g,w,'#6c7582','#c2cbd6','#e4ebf2','#9aa4b2','#5a6370')
g.fillRect(0,0,w,h)
g.fillStyle='rgba(18,24,32,.36)';g.fillRect(0,0,w,Math.max(1.2,c*.09));g.fillRect(0,h-Math.max(1.2,c*.09),w,Math.max(1.2,c*.09))
g.strokeStyle='rgba(20,28,36,.42)';g.lineWidth=Math.max(.6,c*.035);g.strokeRect(0,0,w,h)
g.restore()}}

function drawBlueprintRocket(g,parts,cellPx,opts={}){
if(!parts||!parts.length)return null
let P=E.partById||{},minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9,chutePt=null
for(let item of parts){
let def=P[item[0]];if(!def)continue
minX=Math.min(minX,item[1]);maxX=Math.max(maxX,item[1]+def.w)
minY=Math.min(minY,item[2]);maxY=Math.max(maxY,item[2]+def.h)
if(def.isChute)chutePt=item}
if(!isFinite(minX))return null
let cx=(minX+maxX)/2,cy=opts.pivotY!=null?opts.pivotY:(minY+maxY)/2
if(opts.heat>.04){
let hb=Math.max(3,(maxY-cy)*cellPx),rw=Math.max(16,(maxX-minX)*cellPx*.95)
let gr=g.createRadialGradient(0,hb,2,0,hb+6,rw*1.25)
gr.addColorStop(0,'rgba(255,235,140,'+(.92*opts.heat)+')');gr.addColorStop(.5,'rgba(255,110,40,'+(.65*opts.heat)+')');gr.addColorStop(1,'rgba(255,60,20,0)')
g.fillStyle=gr;g.beginPath();g.arc(0,hb+2,rw*1.25,0,tau);g.fill()}
if(opts.chute>=2){
let ay=((chutePt?chutePt[2]:minY)-cy)*cellPx
let full=opts.chute>=3,fill=opts.fill!=null?Math.sqrt(opts.fill):full?1:.54
let cw=Math.max(28,cellPx*4.8)*fill,dist=cw*(1.17+.33*fill)
g.strokeStyle='rgba(230,238,248,.85)';g.lineWidth=1.2
for(let sx of [-cw*.92,-cw*.35,cw*.35,cw*.92]){g.beginPath();g.moveTo(0,ay+cellPx*.1);g.lineTo(sx,ay-dist);g.stroke()}
g.fillStyle='#eb5e3d';g.beginPath();g.arc(0,ay-dist,cw,Math.PI,0);g.fill()
g.fillStyle='#f6f8fa';g.beginPath();g.arc(0,ay-dist,cw*(full?.55:.45),Math.PI,0);g.fill()}
let burnSet=opts.burnKeys||null
let sorted=parts.map(it=>[it,P[it[0]]]).filter(x=>x[1]).sort((a,b)=>(a[0][3]??-(a[1].w*.5))-(b[0][3]??-(b[1].w*.5)))
for(let [item,def] of sorted){
let [id,gx,gy]=item,gz=item.length>=4&&item[3]!=null?item[3]:-(def.w*.5)
let k=id+':'+gx+':'+gy+':'+gz
let b=(opts.burn||0)>.01&&(burnSet?burnSet.has(k):def.cat==='engines')?opts.burn:0
let foot,footY
if(def.isLegs&&opts.legsOpen&&!opts.thumb){
 const dims=Space.strutGeometry(def,gy,maxY)
 const dir=Math.cos(Math.atan2(gz+.5,gx+.5)),s=cellPx/Space.CELL_M
 const pad=opts.gear?.pads.find(p=>p.part===parts.indexOf(item))
 foot=cellPx*.5+dir*(dims.pivot+dims.reach)*s
 footY=def.h*.92*cellPx+s*(dims.down+dims.pad*.5-(pad?.stroke||0))
}
drawSfsPart(g,id,(gx-cx)*cellPx,(gy-cy)*cellPx,cellPx,{gx,foot,footY,burn:b,drill:opts.drill,gimbal:b>0?opts.gimbal||0:0,legsOpen:!!opts.legsOpen,vac:!!opts.vac,thumb:!!opts.thumb})}
if(!opts.cutaway)drawInterstageShrouds(g,parts,cellPx,-cx*cellPx,-cy*cellPx)
if(!opts.cutaway&&!opts.fairingOpen&&parts.some(it=>P[it[0]]?.isFairing)){
 const {cover}=Space.extent(parts)
 const x=(cover.p[1]+cover.d.w*.5-cx)*cellPx,y=(cover.top-cy)*cellPx
 const w=cover.width*cellPx,h=(cover.base-cover.top)*cellPx,nose=(cover.shoulder-cover.top)*cellPx
 g.save();g.translate(x-w*.5,y)
 g.fillStyle=metalGrad(g,w);g.beginPath();g.moveTo(0,h);g.lineTo(0,nose);g.quadraticCurveTo(0,nose*.3,w*.5,0)
 g.quadraticCurveTo(w,nose*.3,w,nose);g.lineTo(w,h);g.closePath();g.fill()
 g.fillStyle='#172c41';g.fillRect(0,h*.927,w,h*.04);g.fillStyle='#64afa8';g.fillRect(0,h*.965,w,h*.017)
 g.restore()
}
return {cx,cy,minX,maxX,minY,maxY}}

let sfsSymMode=2,vabMode='3d',vabCoM=false,cleanFlight=false

function spaceProgram(sandbox=false){
sandbox=sandbox===true
if(!sandbox&&(!own()||currentCell.r<0)){mine();return}
let t=sandbox?testFlightTown:cur(),m=t.mission,site=sandbox?0:t.lots.findIndex(b=>b[0]===29)
// A new HUD at touchdown, drilling or return does not need a new WebGL context.
const sameShip=flightPage?.sandbox===sandbox&&flightPage.id===(sandbox?-1:id)&&!flightPage.renderVab
const cameraCanvas=sameShip&&dlg.open&&$('#flight3dCanvas')
flightPage?.disposeVab?.()
flightPage=null
if(!sandbox&&site<0){
let net=E.network(t),gMap=E.groundMap(t),g=E.streetGraph(gMap),quote=E.padQuote(t,s)
let n=t.lots.map((_,i)=>i).filter(i=>!t.lots[i]?.[0]&&net.access[i]&&!t.zones[i]&&g.fit[i]>=.35&&(!E.spaceportAllowed||E.spaceportAllowed(t,i))).sort((a,b)=>gMap.lots[b].v.length()-gMap.lots[a].v.length())[0]??-1
box('Лунная программа','<p>'+nameOf(id)+' · '+t.cash+' ◈</p><p>Построй космоцентр на окраине города (вдали от жилых кварталов), собери многоступенчатую ракету и выведи корабль к Лунаре. Центру нужны дорога и 5 единиц энергии. Содержание 6 ◈/день.</p>')
if(quote){
 const q=quote
 dlg.insertAdjacentHTML('beforeend','<section class="padQuote"><small>Предложение инженеров · участок '+(q.n+1)+'</small><div class="gdList"><span>Стартовый комплекс</span><b>'+q.build+' ◈</b></div><div class="gdList"><span>Подъезд и ЛЭП</span><b>'+(q.wire+q.access)+' ◈</b></div><p>'+(q.connected?'Хватит мощности для пуска.':'Перед пуском потребуется питание.')+'</p></section>')
 btn(dlg,'Построить космоцентр · '+q.cost+' ◈',async()=>{
  if(await act('spaceSite',q.n,q.cost)){rebuild(q.n);spaceProgram()}
 },'action').id='newSpaceport'
 $('#newSpaceport').disabled=t.cash<q.cost
}
else if(n>=0)btn(dlg,'Построить на окраине (участок № '+(n+1)+') · '+E.price(t,29,0)+' ◈',async()=>{if(await act('build',n,29))spaceProgram()},'action')
else btn(dlg,'Провести дорогу на окраину',planMenu)
btn(dlg,'🧪 Тестовый полёт и сборка (бесплатно)',()=>spaceProgram(true),'action')
btn(dlg,'Выбрать участок на карте',()=>{dlg.close();travel(id,250);note('Выбери свободный участок и космический центр в списке')});return}
let phase=m?.phase,live=m&&!['done','lost'].includes(phase)
if(!live&&!sandbox&&!E.electricity(t,s).served[site]){
 box('Космоцентр без питания','<p>Для пуска нужны дорога и 5 МВт на каждый уровень космоцентра.</p>')
 btn(dlg,'Подвести электричество',()=>GridDesk.open(site),'action')
 btn(dlg,'Учебный полёт',()=>spaceProgram(true));return
}
let defPreset=(E.rocketPresets[3]||E.rocketPresets[1]).cfg
vabCfg=E.normalizeConfig(t.craft||(sandbox?defPreset:[1,1,0]))
box(sandbox?(live?'🧪 Тест: '+flightTitleFor(m):'Испытательный полигон'):(live?flightTitleFor(m):'Цех сборки (3D) · '+nameOf(id)),'<div id=spaceDeck></div>')
if(!sandbox&&site>=0&&!live&&E.spaceportAllowed&&!E.spaceportAllowed(t,site)){
let relocBtn=btn(dlg,'🚀 Перенести космоцентр на окраину (бесплатно)',async()=>{if(await act('relocate_pad')){dlg.close();rebuild();let np=cur().lots.findIndex(b=>b[0]===29);if(np>=0&&current()?.lots[np])fly(globalPoint(currentCell,current().lots[np].v),290);note('🚀 Космоцентр перенесён на окраину')}},'action')
relocBtn.style.marginBottom='8px'}
let deck=$('#spaceDeck'),cmd=async(n,k)=>{
if(sandbox){
let sm=testFlightTown.mission
if(n==='mine'&&sm&&sm.phase==='landed'){sm.phase='drill';sm.sub='drill';sm.ore=k;sm.age=0;sm.progress=0;spaceProgram(true)}
else if(n==='return'&&sm&&['loaded','landed'].includes(sm.phase)){Space.launchReturn(sm);if(typeof FlightAudio!=='undefined')FlightAudio.unlock();spaceProgram(true)}
else if(n==='abort'){if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose();testFlightTown.mission=null;spaceProgram(true)}
return}
if(await act('expedition',n,k))spaceProgram(false)}
if(typeof LunarSurface!=='undefined'){
 LunarSurface.warm(handheld)
 if(m?.target==='mars')LunarSurface.ochria.warm(handheld)
}
flightPage={id:sandbox?-1:id,phase,sandbox}
if(!live){
 cleanFlight=false;reelPace=false
 if(typeof Flight3D!=='undefined'&&m&&['done','lost'].includes(phase))Flight3D.dispose()
}
if(!live){openWorkshop({deck,editor:flightPage,t,m,phase,site,sandbox,cmd});return}

deck.innerHTML=`<div id=flightStage>
<canvas id=flight3dCanvas></canvas>
<canvas id=flightCanvas></canvas>
<div id=flightSignal role=status hidden></div>
<div class=sfsHud id=sfsHudTL>
  <div class=sfsRow id=sfsTopLeftBtns></div>
  <div class=sfsReadout id=sfsMetaTL></div>
  <div class=sfsRow id=sfsMapFocus hidden></div>
</div>
<div class=sfsHud id=sfsHudTR>
  <div class=sfsRow id=sfsWarpCtrl></div>
  <div class=sfsReadout id=sfsMetaTR></div>
  <div class="sfsRow flightCameras">
    <button type=button id=flightPads class=pillBtn title="Камера опор · V" aria-label="Камера опор" aria-pressed=false hidden><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg>Опоры</button>
    <button type=button id=flightNozzles class=pillBtn title="Камера двигателей · N" aria-pressed=false hidden>Сопла</button>
  </div>
</div>
<div class=sfsHud id=sfsHudBL>
  <div class=sfsRow id=sfsActBtns></div>
  <div class=sfsFuelBox id=sfsFuelList></div>
</div>
<div class=sfsHud id=sfsHudRight>
  <button id=engBtn class=sfsOnBtn>OFF</button>
  <div id=thrVal>100%</div>
  <div id=thrTrack><div id=thrFill></div><div id=thrKnob></div></div>
</div>
<div class=sfsHud id=sfsHudBC>
  <div class=sfsSasRow id=sfsSasRow></div>
  <div class=sfsAxisWrap>
    <div class=sfsRollCol>
      <button id=rollL class=sfsAxisBtn title="Крен влево (Q)">↺</button>
      <button id=rollR class=sfsAxisBtn title="Крен вправо (E)">↻</button>
    </div>
    <div class=sfsDpad>
      <button id=pitchU class="sfsAxisBtn u" title="Тангаж вверх (W)">▲</button>
      <button id=turnL class="sfsAxisBtn l" title="Рыскание влево (A)">◀</button>
      <button id=pitchD class="sfsAxisBtn d" title="Тангаж вниз (S)">▼</button>
      <button id=turnR class="sfsAxisBtn r" title="Рыскание вправо (D)">▶</button>
    </div>
    <div class=sfsNbCol>
      <canvas id=navballCanvas width=112 height=112></canvas>
      <div id=navballMeta>SAS · HDG 090° · 1.0G</div>
    </div>
  </div>
</div>
<div class=sfsHud id=surfaceDock hidden></div>
</div>`
if(cameraCanvas)$('#flight3dCanvas').replaceWith(cameraCanvas)

toggleCameraUI(cleanFlight)
let tlBtns=$('#sfsTopLeftBtns'),mapFoc=$('#sfsMapFocus'),warpCtrl=$('#sfsWarpCtrl'),actBtns=$('#sfsActBtns')
let hudRight=$('#sfsHudRight'),hudBC=$('#sfsHudBC'),surfDock=$('#surfaceDock')

$('#flightPads').onclick=()=>{
 if(spaceView!=='3d'||typeof Flight3D==='undefined')return
 Flight3D.gearView(!Flight3D.gearView());syncFlightControls(activeMission())
}
$('#flightNozzles').onclick=()=>{
 if(spaceView!=='3d'||typeof Flight3D==='undefined')return
 Flight3D.engineView(!Flight3D.engineView());syncFlightControls(activeMission())
}
function drawHudButtons(){
if(spaceView==='3d'&&typeof Flight3D==='undefined')spaceView='ship'
tlBtns.innerHTML=''
let backB=btn(tlBtns,shotIcon('back'),()=>{if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose();dlg.close()},'pillBtn');backB.title='На планету'
btn(tlBtns,spaceView==='map'?'Полёт':'Карта',()=>{spaceView=spaceView==='map'?lastShipView:'map';drawHudButtons()},'pillBtn'+(spaceView==='map'?' action':''))
if(typeof Flight3D!=='undefined'){
btn(tlBtns,spaceView==='3d'?'2D':'3D',()=>{lastShipView=spaceView==='3d'?'ship':'3d';spaceView=lastShipView;drawHudButtons()},'pillBtn'+(spaceView==='3d'?' action':''))}
let autoB=btn(tlBtns,'Авто',()=>{let cm=activeMission();if(cm)pilotCmd({auto:!cm.auto})},'pillBtn'+(activeMission()?.auto?' action':''));autoB.id='autoBtn';autoB.title='Автопилот · U';autoB.hidden=!['out','back'].includes(phase)
if(spaceView==='3d'&&typeof Flight3D!=='undefined'&&Flight3D.canPose(m)){
 const portrait=btn(tlBtns,'Селена',()=>Flight3D.frameHome(),'pillBtn')
 portrait.id='earthView';portrait.title='Селена в кадре · нажми ещё раз для обычного вида'
}
if(typeof FlightAudio!=='undefined'){
let muB=btn(tlBtns,shotIcon(FlightAudio.isMuted()?'mute':'speaker'),()=>{FlightAudio.unlock();FlightAudio.toggleMute();drawHudButtons()},'pillBtn');muB.title='Звук полёта';muB.id='flightAudioBtn'}

mapFoc.innerHTML='';if(spaceView==='map')btn(mapFoc,'↺ Вид',()=>{mapFocus='ship';Flight3D.resetOrbit();drawHudButtons()},'pillBtn');mapFoc.hidden=spaceView!=='map'
if(spaceView==='map'){
let focList=[['ship','Корабль'],['sun','☀ Солярис'],['p1','Пирон'],['p2','Веспера'],['earth','🌍 Селена'],['moon','🌙 Лунара'],['mars','Охрия'],['p5','Барион'],['p6','Орбея'],['p7','Криос'],['p8','Борея']]
for(let [k,lbl] of focList){
btn(mapFoc,lbl,()=>{mapFocus=k;mapPan={x:0,y:0};if(typeof Flight3D!=='undefined'&&Flight3D.setMapFocus)Flight3D.setMapFocus(k);drawHudButtons()},'pillBtn'+(mapFocus===k?' action':''))}
let chosen=mapFoc.querySelector('.action');if(chosen)mapFoc.scrollLeft=chosen.offsetLeft-mapFoc.clientWidth/2+chosen.clientWidth/2}

warpCtrl.innerHTML=''
const shot=btn(warpCtrl,shotIcon('frame'),()=>toggleCameraUI(true),'pillBtn')
shot.id='flightPhoto';shot.title='Чистый кадр · H · нажми на экран, чтобы вернуться'
const centre=btn(warpCtrl,shotIcon('focus'),()=>{
 if(spaceView==='3d')Flight3D.resetCamera()
 if(spaceView==='map'){mapFocus='ship';Flight3D.resetOrbit()}
 shipZoom=mapScale=1;drawHudButtons()
},'pillBtn')
centre.id='flightFit';centre.title='Вернуть камеру · Home'
const speed=btn(warpCtrl,'1×',()=>{
 const cm=activeMission()
 if(!cm)return
 if(sandbox&&cm.auto){reelPace=!reelPace;syncFlightControls(cm);return}
 const index=WARP_STEPS.indexOf(cm.warp||1)
 pilotCmd({warp:WARP_STEPS[(index+1)%WARP_STEPS.length]})
},'pillBtn')
speed.id='warpLbl'
let ab=btn(warpCtrl,shotIcon('end'),()=>{
if(sandbox){cleanFlight=false;reelPace=false;if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose();testFlightTown.mission=null;spaceProgram(true);return}
flightPage=null;box('Прервать экспедицию?','<p>Корабль и груз будут потеряны.</p>')
btn(dlg,'Продолжить',spaceProgram,'action');btn(dlg,'Списать корабль',()=>{if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose();cmd('abort')})},'pillBtn danger')
ab.title=sandbox?'Назад в сборку':'Прервать миссию'

let sasRow=$('#sfsSasRow')
if(sasRow){sasRow.innerHTML=''
let tgtSas=(m.target||'moon')==='mars'?'mars':'moon'
for(let [sk,sl,st] of [['hold','SAS','Стабилизация удержания (T)'],['prograde','⊕','По вектору скорости'],['retrograde','⊗','Против скорости'],['radial','↑','Радиально от планеты'],['normal','△','Нормаль орбиты'],[tgtSas,'◎','К цели полёта']]){
let bS=btn(sasRow,sl,()=>{let cm=activeMission();if(cm)pilotCmd({sas:cm.sas===sk?'off':sk})},'pillBtn'+(activeMission()?.sas===sk?' action':''))
bS.dataset.sas=sk;bS.title=st}}

actBtns.innerHTML=''
if(phase==='out'||phase==='back'){
let stB=btn(actBtns,'⬆ Ступень',()=>{let cm=activeMission();if(cm)pilotCmd({stage:true})},'pillBtn');stB.id='stageBtn'
if(m.hasFairing&&!m.fairingOpen){const b=btn(actBtns,'Створки',()=>pilotCmd({fairing:true}),'pillBtn');b.id='fairingBtn';b.title='Сбросить обтекатель · J'}
if(m.hasLegs){let lgB=btn(actBtns,'Шасси',()=>{let cm=activeMission();if(cm)pilotCmd({legs:!cm.legsOpen})},'pillBtn');lgB.id='legsBtn'}
if(m.hasChute){let chB=btn(actBtns,'☂',()=>{let cm=activeMission();if(cm)pilotCmd({chute:1})},'pillBtn');chB.id='chuteBtn'}}
btn(actBtns,'−',()=>{if(spaceView==='map'){if(typeof Flight3D!=='undefined'&&Flight3D.mapZoomBy)Flight3D.mapZoomBy(1/1.45);else mapScale=Math.max(.18,mapScale/1.45)}else if(spaceView==='3d'&&typeof Flight3D!=='undefined')Flight3D.zoomBy(1/1.28);else shipZoom=Math.max(.0003,shipZoom/1.4)},'pillBtn')
btn(actBtns,'+',()=>{if(spaceView==='map'){if(typeof Flight3D!=='undefined'&&Flight3D.mapZoomBy)Flight3D.mapZoomBy(1.45);else mapScale=Math.min(180,mapScale*1.45)}else if(spaceView==='3d'&&typeof Flight3D!=='undefined')Flight3D.zoomBy(1.28);else shipZoom=Math.min(3.2,shipZoom*1.4)},'pillBtn')
}
flightPage.refreshHud=drawHudButtons;drawHudButtons()

let fc=$('#flightCanvas')
fcPointers.clear()
fc.onwheel=e=>{e.preventDefault();let f=e.deltaY<0?1.25:.8;if(spaceView==='map'){if(typeof Flight3D!=='undefined'&&Flight3D.mapZoomBy)Flight3D.mapZoomBy(f);else mapScale=clamp(mapScale*f,.18,180)}else if(spaceView==='3d'&&typeof Flight3D!=='undefined')Flight3D.zoomBy(f);else shipZoom=clamp(shipZoom*f,.0003,3.2)}
fc.onpointerdown=e=>{
fc.setPointerCapture(e.pointerId)
fcPointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:0})}
fc.onpointermove=e=>{
if(!fcPointers.has(e.pointerId))return
let prev=fcPointers.get(e.pointerId)
let nx=e.clientX,ny=e.clientY,dx=nx-prev.x,dy=ny-prev.y
if(fcPointers.size===2){
for(const item of fcPointers.values())item.moved=9
let pts=[...fcPointers.values()]
let o1=pts[0]===prev?{x:prev.x,y:prev.y}:{x:pts[0].x,y:pts[0].y}
let o2=pts[1]===prev?{x:prev.x,y:prev.y}:{x:pts[1].x,y:pts[1].y}
let oldD=Math.hypot(o1.x-o2.x,o1.y-o2.y)
prev.x=nx;prev.y=ny;prev.moved+=Math.hypot(dx,dy)
let ptsNow=[...fcPointers.values()],newD=Math.hypot(ptsNow[0].x-ptsNow[1].x,ptsNow[0].y-ptsNow[1].y)
if(oldD>8&&newD>8){
let f=newD/oldD
if(spaceView==='map'){if(typeof Flight3D!=='undefined'&&Flight3D.mapZoomBy)Flight3D.mapZoomBy(f);else mapScale=clamp(mapScale*f,.18,180)}else if(spaceView==='3d'&&typeof Flight3D!=='undefined')Flight3D.zoomBy(f);else shipZoom=clamp(shipZoom*f,.0003,3.2)}
return}
prev.x=nx;prev.y=ny;prev.moved+=Math.hypot(dx,dy)
if(spaceView==='map'){if(typeof Flight3D!=='undefined'&&Flight3D.mapOrbit)Flight3D.mapOrbit(-dx,dy);else{mapPan.x+=dx;mapPan.y+=dy}}
else if(spaceView==='3d'&&typeof Flight3D!=='undefined'){Flight3D.orbit(-dx,-dy)}}
let tapAt=null
let endFcPtr=e=>{
let p=fcPointers.get(e.pointerId);fcPointers.delete(e.pointerId)
if(!p||fcPointers.size>0||p.moved>8)return
if(cleanFlight){tapAt=null;toggleCameraUI(false);return}
if(spaceView==='3d'){
 if(tapAt&&e.timeStamp-tapAt.timeStamp<360&&Math.hypot(tapAt.x-e.clientX,tapAt.y-e.clientY)<27){Flight3D.resetCamera();tapAt=null}
 else tapAt={timeStamp:e.timeStamp,x:e.clientX,y:e.clientY}
 return
}
if(spaceView!=='ship'||!lastShipXform)return
let cm=activeMission();if(!cm||!['out','back'].includes(cm.phase))return
let r=fc.getBoundingClientRect(),lx=e.clientX-r.left-lastShipXform.shipX,ly=e.clientY-r.top-lastShipXform.shipY
let cosA=Math.cos(-lastShipXform.relAngle),sinA=Math.sin(-lastShipXform.relAngle)
let rx=lx*cosA-ly*sinA,ry=lx*sinA+ly*cosA
let gx=rx/lastShipXform.cellPx+lastShipXform.cx,gy=ry/lastShipXform.cellPx+lastShipXform.cy
let P=E.partById||{}
for(let i=lastShipXform.parts.length-1;i>=0;i--){
let [pid,px,py]=lastShipXform.parts[i],def=P[pid];if(!def)continue
if(gx>=px-.6&&gx<=px+def.w+.6&&gy>=py-.6&&gy<=py+def.h+.6){
if(def.isFairing&&!cm.fairingOpen)pilotCmd({fairing:true})
else if(def.isSep||def.isRadialSep)pilotCmd({stage:true})
else if(def.isLegs){pilotCmd({legs:!cm.legsOpen});note(cm.legsOpen?'Опоры убраны':'Опоры выпущены')}
else if(def.isChute){pilotCmd({chute:1});note('Парашют активирован')}
else if(def.cat==='engines'){pilotCmd({engineOn:!cm.engineOn});note(cm.engineOn?'Двигатель выкл':'Двигатель вкл')}
return}}}
fc.onpointerup=endFcPtr
fc.onpointercancel=e=>fcPointers.delete(e.pointerId)

if(phase==='landed'){
hudRight.hidden=hudBC.hidden=true;surfDock.hidden=false
if(m.capacity>0){
btn(surfDock,'Добыть руду · 55 ◈/ед.',()=>cmd('mine',0),'pillBtn action')
btn(surfDock,'Добыть кристаллы · 14 очк/ед.',()=>cmd('mine',1),'pillBtn')}
btn(surfDock,'Вернуться без груза',()=>cmd('return'),m.capacity>0?'pillBtn':'pillBtn action')
if(typeof openColony==='function')btn(surfDock,'3D-колония',()=>openColony(m.body||'moon',sandbox),'pillBtn')
}else if(phase==='drill'){
hudRight.hidden=hudBC.hidden=true;surfDock.hidden=false
surfDock.innerHTML='<div style="min-width:220px"><div id=drillStat style="font-size:12px;margin-bottom:4px;text-align:center">Бурение…</div><div class=fuelTrack><div id=drillBar></div></div></div>'
}else if(phase==='loaded'){
hudRight.hidden=hudBC.hidden=true;surfDock.hidden=false
btn(surfDock,'Вернуться на Селену · '+m.cargo+' ед.',()=>cmd('return'),'pillBtn action')
if(typeof openColony==='function')btn(surfDock,'3D-колония',()=>openColony(m.body||'moon',sandbox),'pillBtn')
}else{
surfDock.hidden=true;hudRight.hidden=hudBC.hidden=false
let trk=$('#thrTrack'),dragThr=false
function setThrFromPointer(e){
let r=trk.getBoundingClientRect(),pct=clamp((r.bottom-e.clientY)/r.height,0,1)
let v=pct<.03?0:pct>.97?1:pct
pilotCmd({throttleSet:v})}
trk.onpointerdown=e=>{e.preventDefault();dragThr=true;trk.setPointerCapture(e.pointerId);setThrFromPointer(e)}
trk.onpointermove=e=>{if(dragThr)setThrFromPointer(e)}
trk.onpointerup=trk.onpointercancel=()=>{dragThr=false}
$('#engBtn').onclick=()=>{let cm=activeMission();if(cm)pilotCmd({engineOn:!cm.engineOn})}
const ignition=btn($('#spaceDeck'),'Зажигание',()=>{if(activeMission()?.sub==='pad')pilotCmd({throttle:1})},'action')
ignition.id='padIgnition';ignition.title='Пуск двигателей на полной тяге · Пробел'

let bindHold=(el,keyName,dir,setHold)=>{
if(!el)return
el.onpointerdown=e=>{e.preventDefault();el.classList.add('on');setHold(dir);pilotCmd({[keyName]:dir})}
let stop=()=>{el.classList.remove('on');if(setHold()===dir){setHold(0);pilotCmd({[keyName]:0})}}
el.onpointerup=el.onpointercancel=el.onpointerleave=stop}
let hT=v=>v===undefined?holdTurn:(holdTurn=v)
let hP=v=>v===undefined?holdPitch:(holdPitch=v)
let hR=v=>v===undefined?holdRoll:(holdRoll=v)
bindHold($('#turnL'),'turn',1,hT);bindHold($('#turnR'),'turn',-1,hT)
bindHold($('#pitchU'),'pitchIn',1,hP);bindHold($('#pitchD'),'pitchIn',-1,hP)
bindHold($('#rollL'),'rollIn',1,hR);bindHold($('#rollR'),'rollIn',-1,hR)}
syncFlightControls(m);paintFlightDeck(m)}

function syncFlightControls(m){
if(!$('#spaceDeck')||!m)return
const live=['out','back'].includes(m.phase)
const stage=$('#flightStage')
if(!stage)return
stage.classList.toggle('flightAssist',m.auto||!!m.capsule)
stage.classList.toggle('surfaceOps',!live)
stage.classList.toggle('onStand',m.sub==='pad')
stage.classList.toggle('onChart',spaceView==='map')
if(!m.auto)reelPace=false
const speed=$('#warpLbl')
if(speed){
 const show=flightPage.sandbox&&m.auto
 speed.hidden=!live
 speed.disabled=m.auto&&!show
 speed.title=show?'Ускорить тестовый полёт с замедлением у важных событий':'Скорость времени · точка и запятая'
 speed.textContent=show?(reelPace?'Показ':'Ускорить'):(m.warp||1)+'×'
 speed.classList.toggle('action',show&&reelPace)
}
const landingCam=$('#flightPads')
if(landingCam){
 landingCam.hidden=typeof Flight3D==='undefined'||spaceView!=='3d'||!m.hasLegs||!m.legsOpen||!['moon','mars'].includes(m.body)||m.height>70
 if(!landingCam.hidden){
  const active=Flight3D.gearView()
  landingCam.classList.toggle('action',active)
  landingCam.setAttribute('aria-pressed',String(active))
 }
}
const nozzle=$('#flightNozzles')
if(nozzle){
 nozzle.hidden=spaceView!=='3d'||!live||m.sub==='contact'||!!m.capsule||typeof Flight3D==='undefined'
 if(!nozzle.hidden){
  const active=Flight3D.engineView(),deg=Math.hypot(m.gimbal||0,m.gimbalPitch||0)*180/pi
  nozzle.classList.toggle('action',active)
  nozzle.setAttribute('aria-pressed',String(active))
  const label=active?'Сопла · '+deg.toFixed(1)+'°':'Сопла'
  if(nozzle.textContent!==label)nozzle.textContent=label
 }
}
flightSignal(m)
let autoB=$('#autoBtn')
if(autoB)autoB.classList.toggle('action',!!m.auto)
if(!['out','back'].includes(m.phase))return
let thrSet=m.throttleSet??m.throttle??1
let pctSet=Math.round(thrSet*100)
if($('#thrVal'))$('#thrVal').textContent=pctSet+'%'
if($('#thrFill'))$('#thrFill').style.height=pctSet+'%'
if($('#thrKnob'))$('#thrKnob').style.bottom=pctSet+'%'
const ignition=$('#padIgnition')
if(ignition)ignition.hidden=m.sub!=='pad'||m.engineOn||m.auto||spaceView==='map'
let eb=$('#engBtn');if(eb){let on=!!(m.engineOn??(m.throttle>.005));eb.textContent=on?'ON':'OFF';eb.classList.toggle('on',on)}
let fl=$('#sfsFuelList')
if(fl){
let html=''
for(let i=m.stageIdx;i<Math.min(m.stages.length,m.stageIdx+2);i++){
let st=m.stages[i],pct=Space.tankLevel(m,i).percent
html+='<div class=sfsFuelItem><span>'+(i===m.stageIdx?'▶ ':'')+st.name+' <b>'+pct+'%</b></span><div class=fuelTrack><div style="width:'+pct+'%"></div></div></div>'}
if(fl.dataset.last!==html){fl.innerHTML=html;fl.dataset.last=html}}
const fairingBtn=$('#fairingBtn')
if(fairingBtn){fairingBtn.hidden=m.fairingOpen;fairingBtn.disabled=m.sub==='pad'}
const stBtn=$('#stageBtn')
if(stBtn){
 const capsule=m.hasShield&&!m.capsule&&m.stageIdx===m.stages.length-1&&m.body==='earth'
 stBtn.textContent=capsule?'Отделить капсулу':'Ступень'
 stBtn.disabled=m.sub==='pad'||!capsule&&m.stageIdx>=m.stages.length-1
 stBtn.hidden=!!m.capsule
}
if(m.capsule)$('#sfsHudRight').hidden=true
const lgBtn=$('#legsBtn')
if(lgBtn){
 lgBtn.hidden=!!m.capsule
 lgBtn.disabled=m.sub==='contact'||!!m.gear?.lifting
 lgBtn.classList.toggle('action',!!m.legsOpen)
 lgBtn.setAttribute('aria-pressed',String(!!m.legsOpen))
 lgBtn.title=m.legsOpen?'Убрать шасси':'Выпустить шасси'
}
let chBtn=$('#chuteBtn');if(chBtn){
chBtn.hidden=m.body!=='earth'
chBtn.disabled=m.chute>=2;chBtn.textContent=m.chute>=3?'Под куполом':m.chute===2?'Торможение':m.chute===1?'Готов':'Парашют'
chBtn.classList.toggle('action',m.chute>0)}
let sr=$('#sfsSasRow');if(sr)for(let ch of sr.children){let k=ch.dataset?.sas;if(k)ch.classList.toggle('action',!m.auto&&m.sas===k)}}

function drawNavball(m){
let nb=$('#navballCanvas');if(!nb||!m)return
let g=nb.getContext('2d'),w=nb.width,h=nb.height,cx=w*.5,cy=h*.5,R=w*.45
g.clearRect(0,0,w,h)
// Local planet horizon basis [E, U, N] at spacecraft position
let mz=m.z||0,mvz=m.vz||0,rLen=Math.hypot(m.x,m.y,mz)||1
let ux=m.x/rLen,uy=m.y/rLen,uz=mz/rLen
let rx=0,ry=0,rz=1;if(Math.abs(uz)>.96){rx=1;ry=0;rz=0}
let ex=uy*rz-uz*ry,ey=uz*rx-ux*rz,ez=ux*ry-uy*rx,eLen=Math.hypot(ex,ey,ez)||1
ex/=eLen;ey/=eLen;ez/=eLen
let nx=ey*uz-ez*uy,ny=ez*ux-ex*uz,nz=ex*uy-ey*ux
// Craft local axes in world space
let qRotFn=Space.qRot||((q,vx,vy,vz)=>[vx,vy,vz])
let q=m.q||[0,0,Math.sin(((m.angle||pi*.5)-pi*.5)*.5),Math.cos(((m.angle||pi*.5)-pi*.5)*.5)]
let fw=qRotFn(q,0,1,0),rt=qRotFn(q,1,0,0),bl=qRotFn(q,0,0,1)
let dot=(a,bx,by,bz)=>a[0]*bx+a[1]*by+a[2]*bz
// Project any horizon-frame direction (cE, cU, cN) -> craft sphere (sR, sF, sB)
let toCraft=(cE,cU,cN)=>{
let wx=ex*cE+ux*cU+nx*cN,wy=ey*cE+uy*cU+ny*cN,wz=ez*cE+uz*cU+nz*cN
return [dot(rt,wx,wy,wz),dot(fw,wx,wy,wz),dot(bl,wx,wy,wz)]}

let uR=dot(rt,ux,uy,uz),uF=dot(fw,ux,uy,uz),uB=dot(bl,ux,uy,uz)
let rollAng=Math.atan2(uR,uB),pitchAng=Math.asin(clamp(uF,-1,1))
let fE=dot(fw,ex,ey,ez),fN=dot(fw,nx,ny,nz)
let hdg=(Math.round((Math.atan2(fE,fN)*180/pi+360)%360))
let pitDeg=Math.round(pitchAng*180/pi)

g.save();g.beginPath();g.arc(cx,cy,R,0,tau);g.clip()
// 1. Sky / Ground spherical dome split with true 3D curved horizon ellipse
g.save();g.translate(cx,cy);g.rotate(rollAng)
let hy=Math.sin(pitchAng)*R,ryCurve=Math.max(1,Math.abs(uF)*R)
g.fillStyle='#246bb2';g.fillRect(-R*1.5,-R*1.5,R*3,R*3)
g.fillStyle='#8c5228';g.beginPath();g.rect(-R*1.5,hy,R*3,R*2);g.fill()
// Fill curved 3D bulge on the horizon ellipse
g.beginPath();g.ellipse(0,hy,R,ryCurve,0,0,tau)
g.fillStyle=uF>=0?'#246bb2':'#8c5228';g.fill()
g.strokeStyle='#eef7ff';g.lineWidth=1.6
g.beginPath();g.ellipse(0,hy,R,ryCurve,0,uF>=0?0:pi,uF>=0?pi:tau);g.stroke()
g.restore()

// 2. 3D projected spherical latitude rings (-30, 30, 60) & cardinal headings
for(let deg of [-30,30,60]){
let ph=deg*(pi/180),cp=Math.cos(ph),sp=Math.sin(ph)
g.strokeStyle=deg===0?'#fff':deg<0?'rgba(255,210,170,.35)':'rgba(215,238,255,.35)';g.lineWidth=.9
g.beginPath();let started=false
for(let s=0;s<=36;s++){
let a=(s/36)*tau,[sr,sf,sb]=toCraft(Math.sin(a)*cp,sp,Math.cos(a)*cp)
if(sf>=0){let px=cx+sr*R,py=cy-sb*R;if(!started){g.moveTo(px,py);started=true}else g.lineTo(px,py)}else started=false}
g.stroke()}
// Red North meridian & cardinal labels (N / E / S / W)
g.strokeStyle='rgba(255,105,95,.85)';g.lineWidth=1.5;g.beginPath();let nStart=false
for(let s=-16;s<=16;s++){
let ph=(s/16)*pi*.48,[sr,sf,sb]=toCraft(0,Math.sin(ph),Math.cos(ph))
if(sf>=0){let px=cx+sr*R,py=cy-sb*R;if(!nStart){g.moveTo(px,py);nStart=true}else g.lineTo(px,py)}else nStart=false}
g.stroke()
g.font='bold 9px ui-monospace,monospace';g.textAlign='center';g.textBaseline='middle'
for(let [cE,cN,lbl,col] of [[0,1,'N','#ff857a'],[1,0,'E','#dcefff'],[0,-1,'S','#dcefff'],[-1,0,'W','#dcefff']]){
let [sr,sf,sb]=toCraft(cE,.06,cN)
if(sf>.08){g.fillStyle=col;g.fillText(lbl,cx+sr*R*.92,cy-sb*R*.92)}}

// 3. All 3D orbital vector markers: Prograde, Retrograde, Normal, Anti-Normal, Radial, Target
let drawMk=(wx,wy,wz,col,kind)=>{
let mr=dot(rt,wx,wy,wz),mf=dot(fw,wx,wy,wz),mb=dot(bl,wx,wy,wz)
if(mf<-.25)return
let sx=cx+mr*R*.88,sy=cy-mb*R*.88
g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.6
if(kind==='pro'||kind==='ret'){
g.beginPath();g.arc(sx,sy,4.5,0,tau);g.stroke()
if(kind==='ret'){g.beginPath();g.moveTo(sx-3,sy-3);g.lineTo(sx+3,sy+3);g.moveTo(sx+3,sy-3);g.lineTo(sx-3,sy+3);g.stroke()}
else{g.beginPath();g.arc(sx,sy,1.5,0,tau);g.fill()}
}else if(kind==='nrm'||kind==='anm'){
let s=kind==='anm'?-1:1
g.beginPath();g.moveTo(sx,sy-4.5*s);g.lineTo(sx+4.2,sy+3.5*s);g.lineTo(sx-4.2,sy+3.5*s);g.closePath();g.stroke()
}else if(kind==='rad'){
g.beginPath();g.arc(sx,sy,4,0,tau);g.stroke();g.beginPath();g.moveTo(sx,sy-4);g.lineTo(sx,sy-7);g.stroke()
}else if(kind==='tgt'){
g.beginPath();g.arc(sx,sy,4.5,0,tau);g.stroke();g.beginPath();g.arc(sx,sy,1.5,0,tau);g.stroke()}}

drawMk(ux,uy,uz,'#6be8ff','rad')
let spd=Math.hypot(m.vx,m.vy,mvz)
if(spd>4){
let vx=m.vx/spd,vy=m.vy/spd,vz=mvz/spd
drawMk(vx,vy,vz,'#7dff7a','pro');drawMk(-vx,-vy,-vz,'#ffd066','ret')
let nmx=m.y*mvz-mz*m.vy,nmy=mz*m.vx-m.x*mvz,nmz=m.x*m.vy-m.y*m.vx,nml=Math.hypot(nmx,nmy,nmz)||1
if(nml>.1){nmx/=nml;nmy/=nml;nmz/=nml;drawMk(nmx,nmy,nmz,'#ff74f2','nrm');drawMk(-nmx,-nmy,-nmz,'#ff74f2','anm')}}
if(m.body==='earth'||m.body==='sun'){
let tgtId=m.target||'moon'
let mPos=m.body==='sun'?{x:0,y:0}:(E.planetPos?E.planetPos('earth',m.time):{x:0,y:0})
let tb=(m.body==='earth'&&tgtId==='moon')?E.lunarBody(m.time):(E.planetPos?E.planetPos(tgtId,m.time):E.lunarBody(m.time))
let tx=m.body==='earth'&&tgtId!=='moon'?tb.x-mPos.x:tb.x,ty=m.body==='earth'&&tgtId!=='moon'?tb.y-mPos.y:tb.y
let tdx=tx-m.x,tdy=ty-m.y,tdz=-mz,tdl=Math.hypot(tdx,tdy,tdz)||1
drawMk(tdx/tdl,tdy/tdl,tdz/tdl,'#ff63d8','tgt')}

// 4. Fixed center KSP aircraft nose reticle
g.strokeStyle='#ffaa33';g.lineWidth=2.2
g.beginPath();g.moveTo(cx-14,cy);g.lineTo(cx-5,cy);g.lineTo(cx,cy+5);g.lineTo(cx+5,cy);g.lineTo(cx+14,cy);g.stroke()
g.fillStyle='#ffaa33';g.beginPath();g.arc(cx,cy,2,0,tau);g.fill()
g.restore()
let sh=g.createRadialGradient(cx-R*.3,cy-R*.3,R*.1,cx,cy,R)
sh.addColorStop(0,'rgba(255,255,255,.16)');sh.addColorStop(.72,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.48)')
g.fillStyle=sh;g.beginPath();g.arc(cx,cy,R,0,tau);g.fill()
if($('#navballMeta')){
let sasTxt=m.auto?'АВТО':(m.sas&&m.sas!=='off'?('SAS '+m.sas.toUpperCase().slice(0,4)):'SAS OFF')
$('#navballMeta').textContent=`${sasTxt} · HDG ${String(hdg).padStart(3,'0')}° · ${pitDeg>=0?'+':''}${pitDeg}°`}}

let encCache={t:-9,val:null}
function paintFlightDeck(m,dt=.033){
drawNavball(m)
let c=$('#flightCanvas'),c3d=$('#flight3dCanvas');if(!c)return
let rect=c.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,spaceView==='3d'?1:2)
let w=Math.max(260,Math.round(rect.width)),h=Math.max(220,Math.round(rect.height))
if(c.width!==Math.floor(w*dpr)||c.height!==Math.floor(h*dpr)){c.width=Math.floor(w*dpr);c.height=Math.floor(h*dpr)}
let g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0)
let b=E.bodyOf?E.bodyOf(m.body):(m.body==='moon'?E.MOON:E.EARTH),orb=E.orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r,m.z||0,m.vz||0)
let alt=Math.max(0,m.height||0)
if(!flightPage?.metaAt||performance.now()-flightPage.metaAt>100||flightPage.section!==m.sub){
 if(flightPage){flightPage.metaAt=performance.now();flightPage.section=m.sub}
 const origin=m.body==='earth'&&alt<4300&&LaunchGround.current?nameOf(m.homeId)+' · №'+(LaunchGround.current.n+1):b.name
 const descent=(m.body!=='earth'&&m.phase==='out'&&(alt<12000||m.model===2&&(m.body==='moon'||m.body==='mars')&&(m.sub==='descent'||m.burn)))||(m.body==='earth'&&alt<3500&&m.phase==='back')
 const reading=Space.instruments(m),fuelPct=reading.fuelPct
 // The landing display always measures motion against the same
 // rotating ground. Leave the inertial speed to orbital guidance.
 const displayed=m.physics&&m.body==='moon'&&descent?reading.groundSpeed:m.speed
 const velTxt=(displayed<100?displayed.toFixed(1):Math.round(displayed))+' м/с'
 const detail=descent?(orb.vr<0?'↓ ':'↑ ')+Math.abs(orb.vr).toFixed(1)+' · ↔ '+Math.sqrt(Math.max(0,displayed*displayed-orb.vr*orb.vr)).toFixed(1)+' м/с':
  m.capsule&&m.hasShield?'Щит '+Math.round(m.shieldLeft/Math.max(.01,m.shieldMax||1)*100)+' %':
  'Масса '+(m.massNow||0).toFixed(1)+' т'
 const line=m.capsule?'Нагрев <b>'+Math.round(m.heat*100)+' %</b>':
  'Топливо <b>'+fuelPct+' %</b> · Δv <b>'+Math.round(m.dvLeft||0)+'</b>'
 const state=subLabelFor(m)
 const a=$('#sfsMetaTL'),r=$('#sfsMetaTR')
 const struts=m.gear&&!m.gear.bare&&!m.gear.released
 const decimal=n=>n.toFixed(2).replace('.',',')
 const sensed=reading.coast?'Невесомость':decimal(reading.load)+' g'
 const measure='<span class="flightLoad'+(reading.coast?' coast':'')+'" title="Перегрузка экипажа · местное притяжение">'+
  sensed+' · '+decimal(reading.gravity)+' м/с²</span>'
 const path=m.phase==='out'?m.outward:m.inward
 const windowText=m.sub==='leo'&&path?.window!=null?(path.align?'Разворот к старту':'До окна ≈ '+Math.ceil(Math.max(0,path.window-m.time)/60)+' мин'):null
 const lower=windowText?windowText:struts?'Опоры '+m.gear.touching+'/'+m.gear.pads.length+' · '+(reading.stroke*100).toFixed(1).replace('.',',')+' см':detail
 if(a)a.innerHTML='<strong>'+origin+'</strong> · '+state+'<br><b>'+fmtAlt(alt)+'</b> · <b>'+velTxt+'</b><br>'+lower+measure
 const gas=m.rcs&&['out','back'].includes(m.phase)?
  '<span class="rcsLevel'+(m.rcs.hold.some(v=>v>0)?' firing':'')+'" title="Запас газа для поворота">RCS '+Math.ceil(m.rcs.kg/m.rcs.maxKg*100)+'%</span>':''
 const orbitLine=struts?'Пик '+Math.round(m.gear.peak*100)+' см · '+decimal(m.gear.maxG)+' g':'Ап '+fmtAlt(orb.ap)+' · Пе '+fmtAlt(orb.pe)
 if(r)r.innerHTML=line+'<br><span class=orbitHeights>'+orbitLine+'</span><b class=flightClock>'+fmtTime(m.time)+gas+'</b>'
}
if(m.phase==='drill'){
if($('#drillStat'))$('#drillStat').textContent=(m.ore?'Добыча кристаллов: ':'Добыча руды: ')+Math.floor((m.progress||0)*100)+'%'
if($('#drillBar'))$('#drillBar').style.width=Math.floor((m.progress||0)*100)+'%'}

let use3d=spaceView==='3d'&&typeof Flight3D!=='undefined'&&c3d
if(use3d){
c3d.hidden=false
if(Flight3D.render(m,c3d,dt)!==false){
lastShipXform=null
g.clearRect(0,0,w,h)
return}}
let useMap3d=spaceView==='map'&&['out','back'].includes(m.phase)&&typeof Flight3D!=='undefined'&&Flight3D.renderMap&&c3d
if(useMap3d){
let needEnc=(m.body==='earth'&&orb.ap>1100000)||(m.body==='sun')
if(needEnc&&(Math.abs(m.time-encCache.t)>.25||m.burn>.01))encCache={t:m.time,val:E.predictEncounter(m,m.target||'moon')}
c3d.hidden=false
let mapHud=Flight3D.renderMap(m,c3d,{focus:mapFocus,restricted:targets.some(t=>t.id===mapFocus)&&!surveyLog().has(mapFocus),enc:needEnc?encCache.val:null,fmtAlt},dt)
if(mapHud){
lastShipXform=null
g.clearRect(0,0,w,h)
g.font='bold 11px ui-monospace,monospace';g.textBaseline='middle'
for(let lb of (mapHud.labels||[])){
if(lb.dot){g.fillStyle=lb.dot.col||'#fff';g.beginPath();g.arc(lb.dot.x,lb.dot.y,3.2,0,tau);g.fill()}
g.textAlign=lb.center?'center':'left'
g.fillStyle='rgba(4,9,18,.82)'
g.fillText(lb.text,lb.x+1,lb.y+1)
g.fillStyle=lb.color||'#dce9f8'
g.fillText(lb.text,lb.x,lb.y)}
if(mapHud.shipScr){
g.save();g.translate(mapHud.shipScr.x,mapHud.shipScr.y)
if(mapHud.shipScr.onPad){
g.strokeStyle='#84ffda';g.lineWidth=1.6;g.beginPath();g.arc(0,0,10,0,Math.PI*2);g.stroke()
g.fillStyle='#081523e6';g.fillRect(14,-11,99,22);g.fillStyle='#acffe4';g.textAlign='left';g.fillText('Космодром',23,0)}
g.rotate(mapHud.shipScr.angle)
g.fillStyle='#ffffff';g.strokeStyle='rgba(4,9,18,.75)';g.lineWidth=1.5
g.beginPath();g.moveTo(0,-6.5);g.lineTo(4.5,5);g.lineTo(-4.5,5);g.closePath();g.stroke();g.fill()
g.restore()}
return}}
if(c3d)c3d.hidden=true

g.fillStyle='#04070d';g.fillRect(0,0,w,h)
let starAlpha=b.atm>0?clamp((alt-(b.atm*.12))/(b.atm*.8),.08,1):1
g.globalAlpha=starAlpha
for(let i=0;i<180;i++){g.fillStyle=i%3?'#86a2cc':'#eef6ff';g.fillRect(stoneHash(i,2,9)*w,stoneHash(i,9,2)*h,i%4?1:1.6,1)}
g.globalAlpha=1

if(spaceView!=='map'||!['out','back'].includes(m.phase)){
let P=E.partById||{},CELL_M=E.CELL_M||.85
let pxPerM=4.8*shipZoom,cellPx=CELL_M*pxPerM
if(b.atm>0&&alt<b.atm*1.1){
let atmo=clamp(1-alt/b.atm,0,1)
let sg=g.createLinearGradient(0,0,0,h)
if(m.body==='mars'){sg.addColorStop(0,'rgba(145,76,48,'+(atmo*.76)+')');sg.addColorStop(1,'rgba(216,132,92,'+(atmo*.88)+')')}
else{sg.addColorStop(0,'rgba(78,136,204,'+(atmo*.88)+')');sg.addColorStop(1,'rgba(146,198,244,'+(atmo*.96)+')')}
g.fillStyle=sg;g.fillRect(0,0,w,h)}

let visibleParts=[...(m.payloadParts||[]),...m.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]
if(!visibleParts.length){let d=E.design(m.cfg);visibleParts=[...d.payloadParts,...d.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]}
let minY=1e9,maxY=-1e9
for(let it of visibleParts){let def=P[it[0]];if(def){minY=Math.min(minY,it[2]);maxY=Math.max(maxY,it[2]+def.h)}}
if(!isFinite(minY)){minY=0;maxY=10}
let pivotY=m.comY!=null?m.comY:(minY+maxY)*.5
let belowComPx=Math.max(2,(maxY-pivotY)*cellPx)
let radAng=Math.atan2(m.y,m.x),shipX=w*.5,shipY=h*.46
const flex=m.gear?.touched&&!m.gear.released?m.gear.h:alt
let planetRpx=b.r*pxPerM,gY=shipY+belowComPx+(flex+(m.legsOpen&&m.hasLegs?Space.LEG_CLEARANCE:0))*pxPerM

if(planetRpx<28000){
let cy=gY+planetRpx
if(b.atm>0){
let atmBand=b.atm*pxPerM
let ag=g.createRadialGradient(shipX,cy,planetRpx,shipX,cy,planetRpx+Math.max(4,atmBand))
if(m.body==='mars'){ag.addColorStop(0,'rgba(242,146,102,.46)');ag.addColorStop(1,'rgba(180,82,42,0)')}
else{ag.addColorStop(0,'rgba(116,196,255,.55)');ag.addColorStop(1,'rgba(44,120,210,0)')}
g.fillStyle=ag;g.beginPath();g.arc(shipX,cy,planetRpx+Math.max(4,atmBand),0,tau);g.fill()}
g.fillStyle=m.body==='mars'?'#c4623c':m.body==='moon'?'#7c8088':'#5e9ce8';g.beginPath();g.arc(shipX,cy,Math.max(3,planetRpx),0,tau);g.fill()
if(m.body!=='earth'&&planetRpx>14){
g.fillStyle=m.body==='mars'?'rgba(110,44,24,.32)':'rgba(48,52,58,.28)'
for(let cr of [[-.22,.05,.08],[.12,.09,.06],[-.05,.16,.1],[.24,.04,.05]]){
g.beginPath();g.arc(shipX+cr[0]*planetRpx,cy-planetRpx*(1-cr[1]),planetRpx*cr[2],0,tau);g.fill()}}
}else if(gY<h+80){
let horDrift=wrapPi(radAng-Math.PI*.5)*b.r*pxPerM
g.fillStyle=m.body==='mars'?'#9c492c':m.body==='moon'?'#73777e':'#3d7a42'
g.beginPath();g.moveTo(0,h+40)
for(let hx=0;hx<=w+20;hx+=24){
let wx=(hx-shipX-horDrift)/Math.max(20,pxPerM*60)
let hill=m.body==='earth'?(Math.sin(wx*1.2)*4+Math.cos(wx*2.9)*2):(Math.sin(wx*1.8)*3+Math.cos(wx*4.3)*1.8)
let flatPad=Math.abs(hx-shipX)<90*shipZoom&&alt<500&&m.body==='earth'?0:1
g.lineTo(hx,gY-hill*Math.min(2.5,pxPerM*.4)*flatPad)}
g.lineTo(w+20,h+40);g.closePath();g.fill()
g.fillStyle=m.body==='mars'?'#c86d48':m.body==='moon'?'#90949c':'#589c58';g.fillRect(0,gY,w,Math.max(2,Math.min(5,pxPerM*.6)))
if(m.body==='earth'&&alt<550&&pxPerM>.18){
let padW=16*pxPerM,padH=1.8*pxPerM
g.fillStyle='#5c626b';g.fillRect(shipX-padW*.5,gY-padH*.2,padW,padH)
g.fillStyle='#3b4047';g.fillRect(shipX-padW*.22,gY+padH*.25,padW*.44,padH*.55)}}

if(m.debris?.length){
let ux=Math.cos(radAng),uy=Math.sin(radAng),tx=-uy,ty=ux
for(let db of m.debris){
let dxW=db.x-m.x,dyW=db.y-m.y
let rightM=dxW*tx+dyW*ty,upM=dxW*ux+dyW*uy
let dbX=shipX-rightM*pxPerM,dbY=shipY-upM*pxPerM
if(dbX<-200||dbX>w+200||dbY<-200||dbY>h+200)continue
if(db.puff>.05){
g.fillStyle='rgba(225,235,245,'+(db.puff*.45)+')';g.beginPath();g.arc(dbX,dbY,10+(1-db.puff)*18,0,tau);g.fill()}
if(cellPx>=1.1){
g.save();g.translate(dbX,dbY);g.rotate(radAng-db.angle)
drawBlueprintRocket(g,db.parts,cellPx,{vac:b.atm===0||alt>b.atm*.75})
g.restore()}}}

let burnKeys=new Set(),curSt=m.stages[m.stageIdx],nextSt=m.stages[m.stageIdx+1]
let pKey=it=>{let d=P[it[0]];return it[0]+':'+it[1]+':'+it[2]+':'+(it.length>=4&&it[3]!=null?it[3]:-((d?.w||2)*.5))}
for(let it of (curSt?.parts||[]))burnKeys.add(pKey(it))
if(curSt?.boosters>0&&nextSt)for(let it of (nextSt.parts||[]))burnKeys.add(pKey(it))
let relAngle=radAng-(m.rcs?m.rcs.heading??m.angle:m.angle-(m.model===2&&m.auto?m.gimbal||0:0))

g.save();g.translate(shipX,shipY)
if(['out','back'].includes(m.phase)){
if(orb.v>4){
let proRel=radAng-Math.atan2(m.vy,m.vx),arrR=clamp((maxY-minY)*cellPx*.58,28,72)
let px=Math.sin(proRel)*arrR,py=-Math.cos(proRel)*arrR
g.save();g.translate(px,py);g.rotate(proRel)
g.fillStyle='rgba(240,248,255,.82)';g.beginPath();g.moveTo(0,-7);g.lineTo(4,3);g.lineTo(1.5,3);g.lineTo(1.5,8);g.lineTo(-1.5,8);g.lineTo(-1.5,3);g.lineTo(-4,3);g.closePath();g.fill()
g.restore()}
if((m.body!=='earth'&&alt<6000)||(m.body==='earth'&&m.phase==='back'&&alt<3500)){
let ux=Math.cos(radAng),uy=Math.sin(radAng),tx=-uy,ty=ux
const [vx,vy]=Space.groundVelocity(m)
let vRad=vx*ux+vy*uy,vTan=vx*tx+vy*ty
g.fillStyle='#eef6ff';g.font='bold 11px ui-monospace,monospace';g.textAlign='center'
if(Math.abs(vRad)>.2)g.fillText((vRad<0?'↓ ':'↑ ')+Math.abs(vRad).toFixed(1)+' м/с',0,46)
if(Math.abs(vTan)>.2)g.fillText((vTan<0?'→ ':'← ')+Math.abs(vTan).toFixed(1)+' м/с',vTan<0?52:-52,0)}}
g.rotate(relAngle)
if(cellPx>=1.0){
let bx=drawBlueprintRocket(g,visibleParts,cellPx,{pivotY,fairingOpen:m.fairingOpen,burn:m.burn||0,burnKeys,heat:m.heat||0,chute:m.chute||0,gear:m.gear,fill:m.physics?m.inflation||0:null,drill:m.phase==='drill',gimbal:m.gimbal||0,legsOpen:!!m.legsOpen,vac:b.atm===0||alt>b.atm*.75})
lastShipXform=bx?{shipX,shipY,cellPx,relAngle,cx:bx.cx,cy:bx.cy,parts:visibleParts}:null
}else{
lastShipXform=null
g.fillStyle='#ffffff';g.beginPath();g.moveTo(0,-7);g.lineTo(4.5,5);g.lineTo(-4.5,5);g.closePath();g.fill()}
g.restore()
}else{
lastShipXform=null
let moon=E.lunarBody(m.time),mars=E.marsBody?E.marsBody(m.time):{x:E.MARS?.orbitR||9200000,y:0,vx:0,vy:0,angle:0}
let originBody=m.body==='mars'?mars:m.body==='moon'?moon:{x:0,y:0,vx:0,vy:0}
let shipE=m.body==='earth'?{x:m.x,y:m.y,vx:m.vx,vy:m.vy}:{x:originBody.x+m.x,y:originBody.y+m.y,vx:originBody.vx+m.vx,vy:originBody.vy+m.vy}
let focusPos=mapFocus==='mars'?{x:mars.x,y:mars.y}:mapFocus==='moon'?{x:moon.x,y:moon.y}:mapFocus==='ship'?shipE:{x:0,y:0}
let refOrbR=(m.target==='mars'||mapFocus==='mars')&&E.MARS?E.MARS.orbitR:E.MOON.orbitR
let baseFit=Math.min(w,h)/(refOrbR*2.45),sc=baseFit*mapScale
let toScr=(x,y)=>[w/2+mapPan.x+(x-focusPos.x)*sc,h/2+mapPan.y-(y-focusPos.y)*sc]
let [ex,ey]=toScr(0,0)
g.strokeStyle='rgba(120,145,180,.28)';g.lineWidth=1;g.setLineDash([4,6])
g.beginPath();g.arc(ex,ey,E.MOON.orbitR*sc,0,tau);g.stroke()
if(E.MARS){g.strokeStyle='rgba(220,120,85,.28)';g.beginPath();g.arc(ex,ey,E.MARS.orbitR*sc,0,tau);g.stroke()}
g.setLineDash([])
let atmR=(E.EARTH.r+E.EARTH.atm)*sc
g.fillStyle='rgba(116,184,245,.2)';g.beginPath();g.arc(ex,ey,atmR,0,tau);g.fill()
g.fillStyle='#6aa6f5';g.beginPath();g.arc(ex,ey,Math.max(5,E.EARTH.r*sc),0,tau);g.fill()
let [mx,my]=toScr(moon.x,moon.y)
g.strokeStyle='rgba(170,190,215,.3)';g.setLineDash([4,4]);g.beginPath();g.arc(mx,my,E.MOON.soi*sc,0,tau);g.stroke();g.setLineDash([])
g.fillStyle='#8c929c';g.beginPath();g.arc(mx,my,Math.max(4,E.MOON.r*sc),0,tau);g.fill()
g.fillStyle='#dce9f8';g.font='bold 11px ui-monospace,monospace'
g.fillText('Селена',ex-16,ey+Math.max(12,E.EARTH.r*sc*.5)+4);g.fillText('Лунара',mx+8,my-8)
if(E.MARS){
let [rx2,ry2]=toScr(mars.x,mars.y)
g.strokeStyle='rgba(232,124,84,.32)';g.setLineDash([4,4]);g.beginPath();g.arc(rx2,ry2,E.MARS.soi*sc,0,tau);g.stroke();g.setLineDash([])
g.fillStyle='#c4623c';g.beginPath();g.arc(rx2,ry2,Math.max(4.5,E.MARS.r*sc),0,tau);g.fill()
g.fillStyle='#ffc6ae';g.fillText('Охрия',rx2+8,ry2-8)}
let bodyOrb=E.orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r,m.z||0,m.vz||0)
let maxConic=m.body!=='earth'?b.soi*1.1:(m.target==='mars'&&E.MARS?E.MARS.orbitR*1.25:6500000)
let pts=E.conicPoints(bodyOrb,b.r,maxConic,180)
if(pts.length>1){
g.beginPath();for(let [i,[px,py]] of pts.entries()){let gx=(m.body==='earth'?0:originBody.x)+px,gy=(m.body==='earth'?0:originBody.y)+py,[sx,sy]=toScr(gx,gy);if(i===0)g.moveTo(sx,sy);else g.lineTo(sx,sy)}
g.strokeStyle='rgba(220,235,250,.7)';g.lineWidth=1.4;g.stroke()}
let markOrb=(r,ang,label,col)=>{let gx=(m.body==='earth'?0:originBody.x)+r*Math.cos(ang),gy=(m.body==='earth'?0:originBody.y)+r*Math.sin(ang),[sx,sy]=toScr(gx,gy);g.fillStyle=col;g.beginPath();g.arc(sx,sy,3,0,tau);g.fill();g.font='bold 10px ui-monospace,monospace';g.fillText(label,sx+6,sy+3)}
if(bodyOrb.pe>-b.r*.9)markOrb(bodyOrb.rp,bodyOrb.argP,fmtAlt(bodyOrb.pe),'#ffd97d')
if(bodyOrb.e<1&&bodyOrb.ap<11000000)markOrb(bodyOrb.ra,bodyOrb.argP+Math.PI,fmtAlt(bodyOrb.ap),'#a8e4ff')
if(m.body==='earth'&&bodyOrb.ap>1100000){
if(Math.abs(m.time-encCache.t)>.25||m.burn>.01){encCache={t:m.time,val:E.predictEncounter(m,m.target||'moon')}}
let enc=encCache.val
if(enc?.hit){
let targBody=E.targetBody?E.targetBody(m.target||'moon',0):E.MOON
let [ex2,ey2]=toScr(enc.moonX,enc.moonY),[sx2,sy2]=toScr(enc.x,enc.y)
g.strokeStyle='rgba(255,210,115,.45)';g.setLineDash([3,3]);g.beginPath();g.arc(ex2,ey2,targBody.soi*sc,0,tau);g.stroke();g.setLineDash([])
g.fillStyle='#ffe184';g.beginPath();g.arc(sx2,sy2,3.5,0,tau);g.fill()
g.fillText('Встреча · Pe '+fmtAlt(enc.lunarOrbit.pe),sx2+7,sy2-5)}}
if(m.body==='earth'&&m.milestones.leo&&!m.milestones.tli){
let targBodyPos=m.target==='mars'?mars:moon
let leadAng=m.target==='mars'?1.1:1.78
let winAng=targBodyPos.angle+leadAng,[wx,wy]=toScr(bodyOrb.r*Math.cos(winAng),bodyOrb.r*Math.sin(winAng))
g.strokeStyle='#ffde7a';g.lineWidth=1.5;g.beginPath();g.arc(wx,wy,5,0,tau);g.stroke();g.fillStyle='#ffde7a';g.fillText('Окно TLI',wx+8,wy+4)}
let [sx,sy]=toScr(shipE.x,shipE.y)
g.save();g.translate(sx,sy);g.rotate(-(m.rcs?.heading??m.angle??0)+pi/2)
g.fillStyle='#ffffff';g.beginPath();g.moveTo(0,-5.5);g.lineTo(4,4.5);g.lineTo(-4,4.5);g.closePath();g.fill();g.restore()}}

window.addEventListener('keydown',e=>{
if(!dlg.open||!$('#spaceDeck')||!flightPage)return
if(flightPage.renderVab)return
if(flightPage.approachKey){flightPage.approachKey(e);return}
if(e.code==='KeyH'&&!e.repeat){e.preventDefault();toggleCameraUI(!cleanFlight);return}
if(spaceView==='3d'&&e.code==='Home'){e.preventDefault();Flight3D.resetCamera();return}
if(e.code==='KeyV'&&!e.repeat&&spaceView==='3d'&&$('#flightPads')?.hidden===false){e.preventDefault();$('#flightPads').click();return}
let m=activeMission();if(!m||!['out','back'].includes(m.phase))return
if(spaceView==='map'&&e.code==='Home'){e.preventDefault();mapFocus='ship';Flight3D.resetOrbit();flightPage.refreshHud?.();return}
if(e.code==='KeyN'&&!e.repeat&&spaceView==='3d'&&!m.capsule){e.preventDefault();$('#flightNozzles')?.click();return}
if(e.code==='KeyM'){e.preventDefault();spaceView=spaceView==='map'?lastShipView:'map';flightPage.refreshHud?.();return}
if(e.code==='KeyT'){e.preventDefault();pilotCmd({sas:m.sas==='off'?'hold':'off'});return}
if(e.code==='KeyU'){e.preventDefault();pilotCmd({auto:!m.auto});return}
if(e.code==='Space'){e.preventDefault();if(e.repeat)return;if(m.sub==='pad'&&!m.engineOn)pilotCmd({engineOn:true});else pilotCmd({stage:true});return}
if(e.code==='KeyP'){e.preventDefault();pilotCmd({chute:1});return}
if(e.code==='KeyL'){e.preventDefault();if(m.hasLegs)pilotCmd({legs:!m.legsOpen});return}
if(e.code==='KeyZ'){e.preventDefault();pilotCmd({throttle:1});return}
if(e.code==='KeyJ'&&m.hasFairing&&!m.fairingOpen&&m.sub!=='pad'){e.preventDefault();pilotCmd({fairing:true});return}
if(e.code==='KeyX'){e.preventDefault();pilotCmd({engineOn:false});return}
if(['ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();holdThr=1;return}
if(['ControlLeft','ControlRight'].includes(e.code)){e.preventDefault();holdThr=-1;return}
if(['KeyW','ArrowUp'].includes(e.code)&&!e.repeat){e.preventDefault();holdPitch=1;pilotCmd({pitchIn:1});return}
if(['KeyS','ArrowDown'].includes(e.code)&&!e.repeat){e.preventDefault();holdPitch=-1;pilotCmd({pitchIn:-1});return}
if(['KeyQ'].includes(e.code)&&!e.repeat){e.preventDefault();holdRoll=1;pilotCmd({rollIn:1});return}
if(['KeyE'].includes(e.code)&&!e.repeat){e.preventDefault();holdRoll=-1;pilotCmd({rollIn:-1});return}
if(['KeyA','ArrowLeft'].includes(e.code)&&!e.repeat){e.preventDefault();holdTurn=1;pilotCmd({turn:1});return}
if(['KeyD','ArrowRight'].includes(e.code)&&!e.repeat){e.preventDefault();holdTurn=-1;pilotCmd({turn:-1});return}
let wi=WARP_STEPS.indexOf(m.warp||1)
if(e.code==='Period'&&wi<WARP_STEPS.length-1){e.preventDefault();pilotCmd({warp:WARP_STEPS[wi+1]})}
if(e.code==='Comma'&&wi>0){e.preventDefault();pilotCmd({warp:WARP_STEPS[wi-1]})}})
window.addEventListener('keyup',e=>{
if(['ShiftLeft','ShiftRight','ControlLeft','ControlRight'].includes(e.code))holdThr=0
if(holdPitch&&['KeyW','ArrowUp','KeyS','ArrowDown'].includes(e.code)){holdPitch=0;pilotCmd({pitchIn:0})}
if(holdRoll&&['KeyQ','KeyE'].includes(e.code)){holdRoll=0;pilotCmd({rollIn:0})}
if(holdTurn&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code)){holdTurn=0;pilotCmd({turn:0})}})
dlg.addEventListener('close',()=>{if(dlg.open)return
flightPage?.disposeVab?.()
cleanFlight=false;reelPace=false
flightPage=null;holdThr=0;if(holdTurn){holdTurn=0;pilotCmd({turn:0})}if(holdPitch){holdPitch=0;pilotCmd({pitchIn:0})}if(holdRoll){holdRoll=0;pilotCmd({rollIn:0})}if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose()})

function missionFrame(ms,dt){
if(holdThr&&dlg.open&&$('#spaceDeck')&&flightPage){
let m=activeMission()
if(m&&['out','back'].includes(m.phase))pilotCmd({throttleSet:clamp((m.throttleSet??m.throttle??1)+holdThr*dt*.75,0,1)})}
if(Space.flightLive(testFlightTown.mission)){
advanceRehearsal({towns:[testFlightTown]},testFlightTown.mission,dt)}
let moving=Object.values(s.towns).some(t=>E.flightLive(t.mission))
if(moving&&!online){
let changed=E.runFlights(s,rate===0?0:dt)
if(changed||ms-lastSave>1500){lastSave=ms;try{localStorage.setItem(key,JSON.stringify(s))}catch{}if(changed)panel()}}
if(!dlg.open||!$('#spaceDeck')||!flightPage){if(typeof FlightAudio!=='undefined')FlightAudio.stop();return}
if(flightPage.approachTick){flightPage.approachTick(dt);return}
if(flightPage.renderVab){flightPage.renderVab(dt);return}
if(flightPage.sandbox){
let m=testFlightTown.mission
if(m?.phase!==flightPage.phase){spaceProgram(true);return}
if(m&&!['done','lost'].includes(m.phase)){
let b=E.bodyOf?E.bodyOf(m.body):(m.body==='moon'?E.MOON:E.EARTH)
if(typeof FlightAudio!=='undefined')FlightAudio.update(m,Math.max(0,m.height||0),m.speed||0,b)
if(ms-(flightPage.hudAt||0)>80){syncFlightControls(m);flightPage.hudAt=ms}paintFlightDeck(m,dt)}
return}
let t=s.towns[flightPage.id],m=t?.mission
if(!t||id!==flightPage.id)return
if(online&&E.flightLive(m)&&!lock&&ms-lastContact>360){lastContact=ms;send()}
if(m?.phase!==flightPage.phase){spaceProgram();return}
if(m&&!['done','lost'].includes(m.phase)){
let b=E.bodyOf?E.bodyOf(m.body):(m.body==='moon'?E.MOON:E.EARTH)
if(typeof FlightAudio!=='undefined')FlightAudio.update(m,Math.max(0,m.height||0),m.speed||0,b)
if(ms-(flightPage.hudAt||0)>80){syncFlightControls(m);flightPage.hudAt=ms}paintFlightDeck(m,dt)}}
