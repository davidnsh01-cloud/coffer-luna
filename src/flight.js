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
const tgtN=m?.target==='mars'?'Охрии':'Лунаре'
return ({pad:'На столе',ascent:'Взлёт',circ:'Выход в НОО',leo:'НОО (ожидание)',tli:m?.target==='mars'?'Отлёт к Охрии':'Разгон к '+tgtN,coast_moon:'К '+tgtN,helio:'Межпланетный перелёт',loi:'Торможение',descent:'Посадка',landed:'На поверхности',drill:'Бурение',loaded:'Готов к старту',moon_ascent:'Обратный старт',coast_earth:'К Селене',reentry:'Атмосфера',chute:'Парашют',done:'На Селене',lost:'Завершён'}[m?.sub]||m?.sub||'')}
const WARP_STEPS=[1,5,25,100,500,2500,10000,50000]
const fmtAlt=m=>!isFinite(m)?'∞':Math.abs(m)>=10000?(m/1000).toFixed(1)+' км':Math.round(m)+' м'
const fmtTime=sec=>{let s=Math.max(0,Math.floor(sec)),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;return 'T+ '+(h?h+':'+String(m).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(r).padStart(2,'0')}

function pilotCmd(cmd){
let m=activeMission()
if(!m||!['out','back'].includes(m.phase))return
if(typeof FlightAudio!=='undefined'){
FlightAudio.unlock()
if(cmd?.stage)FlightAudio.playStage()
if(cmd?.chute!=null)FlightAudio.playChute()
if(cmd?.legs!=null||cmd?.engineOn!=null)FlightAudio.playToggle(cmd.legs!=null?!!cmd.legs:!!cmd.engineOn)}
if(flightPage?.sandbox){
if(cmd&&typeof cmd==='object'){
if(cmd.auto!=null)m.auto=!!cmd.auto
if(cmd.engineOn!=null){m.auto=false;m.engineOn=!!cmd.engineOn;m.throttle=m.engineOn?(m.throttleSet??1):0}
if(typeof cmd.throttleSet==='number'){m.auto=false;m.throttleSet=clamp(cmd.throttleSet,0,1);if(m.engineOn)m.throttle=m.throttleSet}
if(typeof cmd.throttle==='number'){m.auto=false;m.throttle=clamp(cmd.throttle,0,1);m.throttleSet=m.throttle;m.engineOn=m.throttle>.005}
if(typeof cmd.turn==='number'){m.auto=false;m.turn=Math.max(-1,Math.min(1,Math.round(cmd.turn)))}
if(typeof cmd.pitchIn==='number'){m.auto=false;m.pitchIn=Math.max(-1,Math.min(1,Math.round(cmd.pitchIn)))}
if(typeof cmd.rollIn==='number'){m.auto=false;m.rollIn=Math.max(-1,Math.min(1,Math.round(cmd.rollIn)))}
if(['off','hold','prograde','retrograde','radial','radial_in','normal','antinormal','moon','mars'].includes(cmd.sas)||Space.BODY_BY_ID?.[cmd.sas]){m.auto=false;m.sas=cmd.sas;if(cmd.sas==='hold'&&m.q)m.sasQ=[...m.q]}
if(WARP_STEPS.includes(cmd.warp))m.warp=cmd.warp
if(cmd.stage)Space.stageRocket(m)
if(cmd.legs!=null)m.legsOpen=!!cmd.legs
if(cmd.chute!=null)m.chute=cmd.chute?(m.chute||1):0}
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
}else if(id==='chute'){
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
g.beginPath();g.moveTo(left?w*.72:w*.28,h*.22);g.lineTo(left?-w*.62:w*1.62,h*1.08);g.stroke()
g.strokeStyle='#4c5664';g.lineWidth=Math.max(1.2,c*.11)
g.beginPath();g.moveTo(left?w*.64:w*.36,h*.76);g.lineTo(left?-w*.22:w*1.22,h*.74);g.stroke()
g.fillStyle='#2e343d';g.fillRect(left?-w*.82:w*1.42,h*1.04,w*.4,Math.max(2,h*.09))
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
}else if(d.cat==='engines'){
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
if(id==='e_heavy'){drawPlume(w*.3,w*.2);drawPlume(w*.7,w*.2)}
else drawPlume(w*.5,w*.28)}
g.fillStyle='#2a3038';g.fillRect(w*.1,0,w*.8,h*.22)
let drawBell=(bx,bw,bh)=>{
g.fillStyle='#3c434d';g.fillRect(bx-bw*.18,h*.14,bw*.36,h*.14)
let bg=g.createLinearGradient(bx-bw*.5,0,bx+bw*.5,0)
bg.addColorStop(0,'#2c323b');bg.addColorStop(.35,'#788290');bg.addColorStop(.55,'#9aa4b2');bg.addColorStop(1,'#242930')
g.fillStyle=bg;g.beginPath();g.moveTo(bx-bw*.26,h*.24);g.quadraticCurveTo(bx-bw*.48,bh*.62,bx-bw*.5,bh);g.lineTo(bx+bw*.5,bh);g.quadraticCurveTo(bx+bw*.48,bh*.62,bx+bw*.26,h*.24);g.closePath();g.fill()
g.strokeStyle='rgba(12,16,22,.65)';g.lineWidth=Math.max(.7,c*.04);g.stroke()
g.fillStyle='#1d2229';g.fillRect(bx-bw*.48,bh*.62,bw*.96,Math.max(1.2,h*.05))}
if(id==='e_heavy'){drawBell(w*.3,w*.4,h);drawBell(w*.7,w*.4,h)}
else drawBell(w*.5,w*(id==='e_tiny'?.52:.72),h)
}else if(id==='sep_2'||id==='sep_4'){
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
}else if(id==='cone'){
g.fillStyle=metalGrad(g,w)
g.beginPath();g.moveTo(w*.5,0);g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill()
g.fillStyle='rgba(30,38,48,.28)';g.fillRect(0,h-Math.max(1.2,c*.08),w,Math.max(1.2,c*.08))
g.strokeStyle='rgba(20,28,36,.4)';g.lineWidth=Math.max(.6,c*.035);g.beginPath();g.moveTo(w*.5,0);g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.stroke()}
g.restore()}

function drawInterstageShrouds(g,parts,c,ox,oy){
let P=E.partById||{}
for(let sep of parts){
if(sep[0]!=='sep_2'&&sep[0]!=='sep_4')continue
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
if(item[0]==='chute')chutePt=item}
if(!isFinite(minX))return null
let cx=(minX+maxX)/2,cy=opts.pivotY!=null?opts.pivotY:(minY+maxY)/2
if(opts.heat>.04){
let hb=Math.max(3,(maxY-cy)*cellPx),rw=Math.max(16,(maxX-minX)*cellPx*.95)
let gr=g.createRadialGradient(0,hb,2,0,hb+6,rw*1.25)
gr.addColorStop(0,'rgba(255,235,140,'+(.92*opts.heat)+')');gr.addColorStop(.5,'rgba(255,110,40,'+(.65*opts.heat)+')');gr.addColorStop(1,'rgba(255,60,20,0)')
g.fillStyle=gr;g.beginPath();g.arc(0,hb+2,rw*1.25,0,tau);g.fill()}
if(opts.chute>=2){
let ay=((chutePt?chutePt[2]:minY)-cy)*cellPx
let full=opts.chute>=3,cw=Math.max(full?28:15,cellPx*(full?4.8:2.6)),dist=cw*(full?1.5:1.25)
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
drawSfsPart(g,id,(gx-cx)*cellPx,(gy-cy)*cellPx,cellPx,{gx,burn:b,drill:opts.drill,gimbal:opts.gimbal||0,legsOpen:!!opts.legsOpen,vac:!!opts.vac,thumb:!!opts.thumb})}
drawInterstageShrouds(g,parts,cellPx,-cx*cellPx,-cy*cellPx)
return {cx,cy,minX,maxX,minY,maxY}}

let sfsCat='all',sfsSel='sep_2',sfsSymMode=2,sfsZoom=1,sfsPan={x:0,y:0},sfsDrag=null,sfsHover=null,sfsDrawerOpen=typeof innerWidth!=='undefined'?innerWidth>=860:true,sfsPresetOpen=false,vabMode='3d',vabCoM=true

function spaceProgram(sandbox=false){
sandbox=sandbox===true
if(!sandbox&&(!own()||currentCell.r<0)){mine();return}
let t=sandbox?testFlightTown:cur(),m=t.mission,site=sandbox?0:t.lots.findIndex(b=>b[0]===29)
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
box(sandbox?(live?'🧪 Тест: '+flightTitleFor(m):'🧪 Полигон (KSP 3D) · Сборка и полёт'):(live?flightTitleFor(m):'Цех сборки (3D) · '+nameOf(id)),'<div id=spaceDeck></div>')
if(!sandbox&&site>=0&&!live&&E.spaceportAllowed&&!E.spaceportAllowed(t,site)){
let relocBtn=btn(dlg,'🚀 Перенести космоцентр на окраину (бесплатно)',async()=>{if(await act('relocate_pad')){dlg.close();rebuild();let np=cur().lots.findIndex(b=>b[0]===29);if(np>=0&&current()?.lots[np])fly(globalPoint(currentCell,current().lots[np].v),290);note('🚀 Космоцентр перенесён на окраину')}},'action')
relocBtn.style.marginBottom='8px'}
let deck=$('#spaceDeck'),cmd=async(n,k)=>{
if(sandbox){
let sm=testFlightTown.mission
if(n==='mine'&&sm&&sm.phase==='landed'){sm.phase='drill';sm.sub='drill';sm.ore=k;sm.age=0;sm.progress=0;spaceProgram(true)}
else if(n==='return'&&sm&&sm.phase==='loaded'){Space.launchReturn(sm);if(typeof FlightAudio!=='undefined')FlightAudio.unlock();spaceProgram(true)}
else if(n==='abort'){if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose();testFlightTown.mission=null;spaceProgram(true)}
return}
if(await act('expedition',n,k))spaceProgram(false)}
flightPage={id:sandbox?-1:id,phase,sandbox}
if(!live){
if(vabMode==='3d'&&typeof Vab3D==='undefined')vabMode='2d'
sfsPresetOpen=false
sfsDrawerOpen=innerWidth>=860
deck.innerHTML=`<div id=sfsStage>
<canvas id=vab3dCanvas></canvas>
<canvas id=vabCanvas></canvas>
<div id=sfsTopOverlay>
  <div class=sfsRow>
    <button id=sfsDrawerBtn class=pillBtn>☰ Детали</button>
    <button id=sfsPresetBtn class=pillBtn>📋 Пресеты ▾</button>
    <button id=sfsTargetBtn class=pillBtn title="Цель полёта (Лунара / Охрия)"></button>
    <button id=sfsSymBtn class=pillBtn title="Симметрия сборки 1× / 2× / 4× (X)">⇄ 2×</button>
    <button id=sfsVab3dBtn class=pillBtn title="Вид ангара 3D / Чертёж 2D"></button>
    <button id=sfsComBtn class=pillBtn title="Показать Центр Масс и Тяги">⚖ ЦМ</button>
  </div>
  <div class=sfsRow>
    <button id=sfsLaunchBtn class="pillBtn action">🚀 Старт</button>
    <button id=sfsCloseBtn class=pillBtn aria-label="Закрыть">✕</button>
  </div>
</div>
<div id=sfsPresetPop hidden></div>
<div id=sfsDrawer class="${sfsDrawerOpen?'open':''}">
  <div id=sfsCats></div>
  <div id=sfsPartList></div>
</div>
<div id=sfsVabBL>
  <button id=sfsZoomOut class=pillBtn title="Отдалить">−</button>
  <button id=sfsZoomIn class=pillBtn title="Приблизить">+</button>
</div>
<div id=quickDock hidden><span></span><button class=pillBtn id=dockAbove>↑ Сверху</button><button class=pillBtn id=dockBelow>↓ Снизу</button><button class=pillBtn id=dockUndo aria-label="Отменить">↶</button></div>
<div id=sfsTrash hidden>🗑 Перетащите сюда для удаления</div>
<div id=sfsVabBR></div>
</div>`

const CATS=[['all','Все'],['tanks','Баки'],['engines','Двиг.'],['stages','Раздел.'],['base','Основа']]
let stageEl=$('#sfsStage'),drawerEl=$('#sfsDrawer'),catsEl=$('#sfsCats'),listEl=$('#sfsPartList'),vCanvas=$('#vabCanvas'),v3dCanvas=$('#vab3dCanvas')
let presetPop=$('#sfsPresetPop'),drawerBtn=$('#sfsDrawerBtn'),presetBtn=$('#sfsPresetBtn'),targetBtn=$('#sfsTargetBtn'),symBtn=$('#sfsSymBtn'),vab3dBtn=$('#sfsVab3dBtn'),comBtn=$('#sfsComBtn'),launchBtn=$('#sfsLaunchBtn'),trashEl=$('#sfsTrash')
let P=E.partById,bp=vabCfg.bp.map(p=>{let d=P[p[0]];return [p[0],p[1],p[2],p.length>=4&&p[3]!=null?p[3]:-((d?.w||2)*.5)]}),selectedIdx=-1,vabPointers=new Map(),lastLaunchCost=0,lastValid=true
if(typeof Vab3D!=='undefined'&&vabMode==='3d')Vab3D.resetView(bp)
let dock=$('#quickDock')
function quickJoin(above){
let def=P[sfsSel]
if(!def||!bp.length)return
let core=bp.filter(([id,x,y,z])=>Math.abs(x+P[id].w/2)<.01&&Math.abs((z??-P[id].w/2)+P[id].w/2)<.01)
if(!core.length)return note('Выбери место стыковки на чертеже')
let gy=above?Math.min(...core.map(it=>it[2]))-def.h:Math.max(...core.map(it=>it[2]+P[it[0]].h))
let item=[sfsSel,-def.w/2,gy,-def.w/2]
if(gy< -10||gy+def.h>28||!canPlaceList(bp,[item]))return note('Недостаточно места для стыковки')
if(sfsSel==='pod'&&bp.some(p=>p[0]==='pod'))return note('Капсула уже установлена')
if(def.isLegs||sfsSel==='legs'||sfsSel==='sep_r')return note('Для бокового крепления нажми на корпус')
bp.push(item);selectedIdx=bp.length-1;syncAll()
if(vabMode==='3d'&&typeof Vab3D!=='undefined')Vab3D.resetView(bp)}
$('#dockAbove').onclick=()=>quickJoin(true)
$('#dockBelow').onclick=()=>quickJoin(false)
$('#dockUndo').onclick=()=>restore(cursor-1)
let snapHalf=v=>Math.round(v*2)*.5
let symPlacements=(id,gx,gy,gz)=>{
let def=P[id]||{w:2,h:2},w=def.w,cz0=gz!=null?gz:-w*.5
if(id==='pod'||sfsSymMode<=1)return [[id,gx,gy,cz0]]
let cx=gx+w*.5,cz=cz0+w*.5
if(Math.abs(cx)<1e-3&&Math.abs(cz)<1e-3)return [[id,gx,gy,cz0]]
let cands=sfsSymMode===4?[[cx,cz],[-cx,-cz],[-cz,cx],[cz,-cx]]:[[cx,cz],[-cx,-cz]]
let out=[],seen=new Set()
for(let [txc,tzc] of cands){
let tx=clamp(snapHalf(txc-w*.5),-10,10-w),tz=clamp(snapHalf(tzc-w*.5),-10,10-w)
let k=tx+':'+gy+':'+tz
if(!seen.has(k)){seen.add(k);out.push([id,tx,gy,tz])}}
return out}
let gridOrigin=(w,h)=>{
let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9
for(let it of bp){let d=P[it[0]];if(!d)continue;minX=Math.min(minX,it[1]);maxX=Math.max(maxX,it[1]+d.w);minY=Math.min(minY,it[2]);maxY=Math.max(maxY,it[2]+d.h)}
if(!isFinite(minX)){minX=-3;maxX=3;minY=-1;maxY=18}
let wideDrawer=sfsDrawerOpen&&w>=860,leftOff=wideDrawer?264:0,availW=Math.max(220,w-leftOff)
let spanX=Math.max(8,maxX-minX+6),spanY=Math.max(14,maxY-minY+8)
let cell=Math.round(clamp(Math.min(availW/spanX,h/spanY),10,26)*sfsZoom)
return {cell,ox:leftOff+availW*.5+sfsPan.x,oy:h*.5-((minY+maxY)*.5)*cell+sfsPan.y}}
let rawGrid=(clientX,clientY,id)=>{
if(vabMode==='3d'&&typeof Vab3D!=='undefined'&&v3dCanvas)return Vab3D.screenToGrid(clientX,clientY,v3dCanvas,id,bp)
let r=vCanvas.getBoundingClientRect(),def=P[id]||{w:2,h:2}
let {cell,ox,oy}=gridOrigin(r.width,r.height)
let gx=Math.round((clientX-r.left-ox)/cell-def.w*.5)
let gy=Math.round((clientY-r.top-oy)/cell-def.h*.5)
return {gx:clamp(gx,-10,10-def.w),gy:clamp(gy,-10,28-def.h),gz:-def.w*.5,inside:clientX>=r.left&&clientX<=r.right&&clientY>=r.top&&clientY<=r.bottom}}
let overlaps3d=(a,b)=>{
let ad=P[a[0]],bd=P[b[0]];if(!ad||!bd)return true
let az=a[3]??-ad.w*.5,bz=b[3]??-bd.w*.5
return a[1]<b[1]+bd.w-1e-4&&a[1]+ad.w>b[1]+1e-4&&a[2]<b[2]+bd.h-1e-4&&a[2]+ad.h>b[2]+1e-4&&az<bz+bd.w-1e-4&&az+ad.w>bz+1e-4}
function packed([id,gx,gy,gz]){let def=P[id];return {def,gx,gy,gz:gz??-def.w/2}}
function canAttach(arr,list){
if(!arr.length)return list.length===1&&list[0][0]==='pod'
return list.every(item=>arr.some(p=>Space.partsTouch(packed(item),packed(p))))}
function pxToGrid(x,y,id){
let pos=rawGrid(x,y,id),d=P[id]
if(!pos.inside||!bp.length||!d)return pos
let score=2.56,best=pos
function candidate(gx,gy,gz,bias){
let cost=(gx-pos.gx)**2+(gy-pos.gy)**2+(gz-(pos.gz??-d.w/2))**2+bias
if(cost>=score||gx< -10||gx+d.w>10||gz< -10||gz+d.w>10||gy< -10||gy+d.h>28)return
if(!canPlaceList(bp,symPlacements(id,gx,gy,gz)))return
score=cost;best={gx,gy,gz,inside:true}}
for(let item of bp){
let {gx,gy,gz,def}=packed(item),a=gx+(def.w-d.w)/2,b=gz+(def.w-d.w)/2
for(let yy of [gy-d.h,gy+def.h])candidate(a,yy,b,0)
for(let yy of [gy,gy+def.h-d.h,Math.max(gy-d.h+1,Math.min(gy+def.h-1,pos.gy))]){
for(let xx of [gx-d.w,gx+def.w])candidate(xx,yy,b,.1)
if(vabMode==='3d')for(let zz of [gz-d.w,gz+def.w])candidate(a,yy,zz,.1)}}
return best}
let canPlaceList=(arr,list)=>{
if(!canAttach(arr,list))return false
for(let i=0;i<list.length;i++){
for(let item of arr)if(overlaps3d(list[i],item))return false
for(let j=i+1;j<list.length;j++)if(overlaps3d(list[i],list[j]))return false}
return true}

const editor=flightPage
function editing(){return flightPage===editor&&editor.renderVab===paintVabGrid&&dlg.open&&stageEl.isConnected}
function paintVabGrid(dt=.033){
if(!editing())return
let r=vCanvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
let w=Math.max(240,Math.round(r.width)),h=Math.max(200,Math.round(r.height))
if(vCanvas.width!==w*dpr||vCanvas.height!==h*dpr){vCanvas.width=w*dpr;vCanvas.height=h*dpr}
let g=vCanvas.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0)
let d=E.compileBlueprint({bp})
let discSet=new Set(d.disconnectedIdx||[]),ovSet=new Set(d.overlapIdx||[])
let hvState=null
if(sfsHover){
let {id,gx,gy,gz}=sfsHover,def=P[id]
if(def){
let list=symPlacements(id,gx,gy,gz)
let bad=!canPlaceList(bp,list)
hvState={id,gx,gy,gz,list,bad}}}

if(vabMode==='3d'&&typeof Vab3D!=='undefined'&&v3dCanvas){
v3dCanvas.hidden=false
let wideDrawer=sfsDrawerOpen&&w>=860,leftOff=wideDrawer?264:0
let mSum=0,mySum=0,engSum=0,engN=0
for(let it of bp){let def=P[it[0]];if(!def)continue;let pm=(def.dry||.2)+(def.fuel||0);mSum+=pm;mySum+=pm*(it[2]+def.h*.5);if(def.cat==='engines'){engSum+=it[2]+def.h;engN++}}
let comY=mSum>0?mySum/mSum:null,thrustY=engN>0?engSum/engN:null
if(Vab3D.render(v3dCanvas,{bp,hover:hvState,selectedIdx,discSet,ovSet,leftOff,showCoM:vabCoM,comY,thrustY},dt)!==false){
g.clearRect(0,0,w,h)
if(vabCoM&&comY!=null){
g.fillStyle='rgba(255,215,90,.88)';g.font='bold 10px ui-monospace,monospace'
g.fillText('● ЦМ  ▼ Тяга',leftOff+12,h-56)}
return}
vabMode='2d';if(vab3dBtn)vab3dBtn.hidden=true;if(comBtn)comBtn.hidden=true}
if(v3dCanvas)v3dCanvas.hidden=true

g.fillStyle='#0c1a30';g.fillRect(0,0,w,h)
let {cell,ox,oy}=gridOrigin(w,h)
g.lineWidth=1
let minC=Math.floor(-ox/cell)-1,maxC=Math.ceil((w-ox)/cell)+1
let minR=Math.floor(-oy/cell)-1,maxR=Math.ceil((h-oy)/cell)+1
for(let cx=minC;cx<=maxC;cx++){
let x=ox+cx*cell;g.strokeStyle=cx===0?'rgba(98,229,180,.36)':(cx%2===0?'rgba(130,195,255,.13)':'rgba(130,195,255,.055)')
g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
for(let ry=minR;ry<=maxR;ry++){
let y=oy+ry*cell;g.strokeStyle=ry%2===0?'rgba(130,195,255,.13)':'rgba(130,195,255,.055)'
g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
let maxPartY=bp.reduce((mx,p)=>Math.max(mx,p[2]+(P[p[0]]?.h||1)),12)
let padY=oy+(Math.max(14,maxPartY))*cell
g.fillStyle='#243d58';g.fillRect(ox-7*cell,padY,14*cell,cell*.55)
g.fillStyle='#3c638a';g.fillRect(ox-6.5*cell,padY,13*cell,3)

let bpOrder=bp.map((item,idx)=>({item,idx,def:P[item[0]]})).filter(o=>o.def).sort((a,b)=>(a.item[3]??-a.def.w*.5)-(b.item[3]??-b.def.w*.5))
for(let {item,idx,def} of bpOrder){
let [id,gx,gy]=item
let x=ox+gx*cell,y=oy+gy*cell
drawSfsPart(g,id,x,y,cell,{gx})
if(discSet.has(idx)||ovSet.has(idx)){
g.strokeStyle='#ff6b6b';g.lineWidth=2;g.strokeRect(x+1,y+1,def.w*cell-2,def.h*cell-2)}
else if(idx===selectedIdx){
g.strokeStyle='#62e5b4';g.lineWidth=2;g.strokeRect(x+1,y+1,def.w*cell-2,def.h*cell-2)}}
drawInterstageShrouds(g,bp,cell,ox,oy)

if(hvState){
for(let it of hvState.list){
let [id,tx,ty]=it,def=P[id]
g.save();g.globalAlpha=.72;drawSfsPart(g,id,ox+tx*cell,oy+ty*cell,cell,{gx:tx});g.restore()
g.strokeStyle=hvState.bad?'#ff6565':'#62e5b4';g.lineWidth=2;g.setLineDash([4,3])
g.strokeRect(ox+tx*cell,oy+ty*cell,def.w*cell,def.h*cell);g.setLineDash([])}}}

function syncChrome(){
if(sfsDrawerOpen||sfsPresetOpen)dock.hidden=true
drawerEl.classList.toggle('open',sfsDrawerOpen)
drawerBtn.textContent=sfsDrawerOpen?'✕ Детали':'☰ Детали'
drawerBtn.classList.toggle('action',sfsDrawerOpen)
symBtn.textContent=sfsSymMode===4?'❖ 4×':sfsSymMode===2?'⇄ 2×':'1×'
symBtn.classList.toggle('action',sfsSymMode>1)
if(vab3dBtn){vab3dBtn.hidden=typeof Vab3D==='undefined';vab3dBtn.textContent=vabMode==='3d'?'3D Ангар':'2D Сетка';vab3dBtn.classList.toggle('action',vabMode==='3d')}
if(comBtn){comBtn.hidden=vabMode!=='3d';comBtn.classList.toggle('action',vabCoM)}
presetPop.hidden=!sfsPresetOpen
presetBtn.classList.toggle('action',sfsPresetOpen)}

function renderPalette(){
catsEl.innerHTML=''
for(let [cid,cname] of CATS){
let b=document.createElement('button');b.className='catBtn'+(sfsCat===cid?' on':'');b.textContent=cname
b.onclick=()=>{sfsCat=cid;renderPalette()};catsEl.append(b)}
listEl.innerHTML=''
let items=sfsCat==='all'?E.sfsParts:E.sfsParts.filter(p=>p.cat===sfsCat)
for(let part of items){
let card=document.createElement('div');card.className='partCard'+(sfsSel===part.id?' sel':'')
let cv=document.createElement('canvas');cv.width=72;cv.height=72
let cg=cv.getContext('2d');cg.scale(2,2)
let sc=Math.min(28/Math.max(part.w,part.h),12)
drawSfsPart(cg,part.id,18-part.w*sc/2,18-part.h*sc/2,sc,{gx:-1,thumb:true})
let info=document.createElement('div');info.className='partInfo'
let stat=part.thrust?part.thrust+' кН':part.fuel?part.fuel+' т':part.capacity?'Бур '+part.capacity:part.dry+' т'
info.innerHTML='<strong><span>'+part.name+'</span><span>'+part.cost+' ◈</span></strong><div>'+part.w+'×'+part.h+' · '+stat+' · '+part.desc+'</div>'
card.append(cv,info)
card.onpointerdown=ev=>{
if(ev.button!==0)return
sfsSel=part.id;sfsPresetOpen=false
listEl.querySelectorAll('.partCard').forEach(el=>el.classList.toggle('sel',el===card))
sfsDrag={mode:'pendingNew',id:part.id,pid:ev.pointerId,sx:ev.clientX,sy:ev.clientY,pt:ev.pointerType,moved:false}}
listEl.append(card)}}

// Paying out a landed mission must not reload the previous craft over
// an unsaved blueprint that the player has already started editing.
let selling=false
async function sellCargo(k){
 if(selling||sandbox)return
 selling=true
 try{
  if(await act('expedition','use',k)&&dlg.open&&deck.isConnected){
   t=cur();m=t.mission
   sfsPresetOpen=false
   syncAll()
  }
 }finally{selling=false}
}
function renderPresetPop(){
presetPop.innerHTML='<small>ЧЕРТЁЖ</small>'
btn(presetPop,'↶ Отменить',()=>restore(cursor-1)).disabled=cursor<=0
btn(presetPop,'↷ Повторить',()=>restore(cursor+1)).disabled=cursor>=history.length-1
if(sandbox)for(let body of [Space.MOON,Space.MARS,...Space.PLANETS.slice(0,2)]){
btn(presetPop,'Посадка · '+body.name+'<b>450 м</b>',()=>{
if(!E.design(vabCfg).valid)return note('Сначала заверши сборку')
let sm=Space.createMission(vabCfg,false)
Object.assign(sm,{homeId:id,body:body.id,target:body.id,sub:'descent',y:body.r+450,vy:-8,height:450,speed:8,legsOpen:sm.hasLegs,throttleSet:.35,path:[[0,body.r+450]]})
sm.milestones.liftoff=true;testFlightTown.craft=vabCfg;testFlightTown.mission=sm;spaceView='3d';sfsPresetOpen=false;spaceProgram(true)})}
for(let pr of E.rocketPresets){
let pd=E.design(pr.cfg)
btn(presetPop,pr.name+'<b>'+Math.round(pd.totalDv)+' м/с</b>',()=>{bp=E.normalizeConfig(pr.cfg).bp.map(p=>[...p]);selectedIdx=-1;sfsPan={x:0,y:0};sfsZoom=1;sfsPresetOpen=false;if(vabMode==='3d'&&typeof Vab3D!=='undefined')Vab3D.resetView(bp);syncAll()})}
btn(presetPop,'Цель экспедиции<b>'+(launchTarget==='mars'?'Охрия':'Лунара')+'</b>',()=>{launchTarget=launchTarget==='moon'?'mars':'moon';syncTargetBtn();renderPresetPop()})
btn(presetPop,'Автопилот при старте<b>'+(launchAuto?'ВКЛ':'РУЧН.')+'</b>',()=>{launchAuto=!launchAuto;renderPresetPop()})
btn(presetPop,'Очистить чертёж<b>Сброс</b>',()=>{bp=[['pod',-1,0,-1]];selectedIdx=-1;sfsPan={x:0,y:0};sfsZoom=1;sfsPresetOpen=false;if(vabMode==='3d'&&typeof Vab3D!=='undefined')Vab3D.resetView(bp);syncAll()})
if(!sandbox){
btn(presetPop,'Учебный старт без затрат',()=>{testFlightTown.craft=E.normalizeConfig(vabCfg);testFlightTown.mission=null;sfsPresetOpen=false;spaceProgram(true)})
btn(presetPop,'Космоцентр на карте ↗',()=>{dlg.close();if(!current())district(currentCell);let pt=globalPoint(currentCell,current().lots[site].v);fly(pt,610)})
for(let k of [0,1])if(t.minerals?.[k])btn(presetPop,(k?'Продать кристаллы':'Продать руду')+' ×'+t.minerals[k]+'<b>+'+(t.minerals[k]*(k?14:55))+(k?' очк':' ◈')+'</b>',()=>sellCargo(k))}}

let history=[],cursor=-1
function restore(i){
if(i<0||i>=history.length)return
cursor=i;bp=JSON.parse(history[i]);selectedIdx=-1;syncAll();renderPresetPop()}
function syncAll(){
let snapshot=JSON.stringify(bp)
if(snapshot!==history[cursor]){
history.splice(cursor+1);history.push(snapshot);if(history.length>50)history.shift();cursor=history.length-1}
vabCfg={bp:bp.map(p=>[...p])}
let d=E.compileBlueprint(vabCfg)
lastValid=d.valid&&d.liftoffTwr>=1.01
lastLaunchCost=d.cost
let twrCol=d.liftoffTwr>=1.01?'#8ef2cc':'#ff7d7d'
let warnLine=!d.valid?`<div style="color:#ff8994">⚠ ${d.error}</div>`:d.warnings.length?`<div style="color:#ffcb7d">! ${d.warnings[0]}</div>`:m?`<div style="color:#9df5da">${phase==='done'?(t.minerals?.[m.ore]?'✓ Груз доставлен':'✓ Груз сдан')+' · '+m.cargo+' ед.':m.reason}</div>`:''
$('#sfsVabBR').innerHTML=
`<div>Масса <b>${d.totalMass.toFixed(1)} т</b> · Тяга <b style="color:${twrCol}">${d.force} кН (${d.liftoffTwr.toFixed(2)})</b></div>`+
`<div>Δv <b>${Math.round(d.totalDv)} м/с</b> (${d.stages.length} ст.) · Бур <b>${d.capacity?d.capacity+' ед.':'Нет'}</b></div>`+warnLine
// Offer the recovered cargo in the hangar as soon as the crew returns.
if(!sandbox&&phase==='done'&&t.minerals?.[m.ore]){
 const k=m.ore,qty=t.minerals[k]
 const label=(k?'Кристаллы':'Руда')+' × '+qty+' · +'+qty*(k?14:55)+(k?' очк.':' ◈')
 const sale=btn($('#sfsVabBR'),label,async()=>{
  if(sale.disabled)return
  sale.disabled=true
  try{await sellCargo(k)}finally{sale.disabled=false}
 },'pillBtn action')
 sale.id='flightTrade'
 sale.title=k?'Передать кристаллы учёным':'Продать руду в казну города'
 sale.setAttribute('aria-label',sale.title+' · '+label)
 $('#sfsVabBR').prepend(sale)
}
if(d.valid){
let target=launchTarget==='mars'?Space.MARS:Space.MOON,upper=d.stages.at(-1)
let landing=upper.thrust/(upper.m0*target.mu/target.r**2)
$('#sfsVabBR').insertAdjacentHTML('beforeend','<div style="color:'+(landing>1&&d.hasLegs?'#8ef2cc':'#ffd695')+'">'+target.name+' · тяга / вес '+landing.toFixed(2)+(landing<=1?' · мало тяги':!d.hasLegs?' · нет опор':' · опоры есть')+'</div>')
let details=document.createElement('details')
details.innerHTML='<summary style="cursor:pointer;color:#86e5d1">Расчёт ступеней</summary>'+d.stages.map((s,i)=>'<div>'+(i+1)+' · '+Math.round(s.dv)+' м/с · '+s.burnTime.toFixed(1)+' с · '+s.fuel.toFixed(1)+' т</div>').join('')
$('#sfsVabBR').append(details)}
launchBtn.textContent=sandbox?'🚀 Старт':'🚀 Старт · '+d.cost+' ◈'
launchBtn.disabled=!lastValid||(!sandbox&&t.cash<d.cost)
syncChrome()
paintVabGrid()}

function syncTargetBtn(){
if(!targetBtn)return
targetBtn.textContent=launchTarget==='mars'?'🎯 Охрия':'🎯 Лунара'
targetBtn.classList.toggle('action',launchTarget==='mars')}
syncTargetBtn()

drawerBtn.onclick=()=>{sfsDrawerOpen=!sfsDrawerOpen;sfsPresetOpen=false;syncChrome();paintVabGrid()}
presetBtn.onclick=()=>{sfsPresetOpen=!sfsPresetOpen;if(sfsPresetOpen)renderPresetPop();syncChrome()}
targetBtn.onclick=()=>{launchTarget=launchTarget==='moon'?'mars':'moon';syncTargetBtn();syncAll();if(sfsPresetOpen)renderPresetPop()}
symBtn.onclick=()=>{sfsSymMode=sfsSymMode===1?2:sfsSymMode===2?4:1;syncChrome();paintVabGrid()}
if(vab3dBtn)vab3dBtn.onclick=()=>{vabMode=vabMode==='3d'?'2d':'3d';if(vabMode==='3d'&&typeof Vab3D!=='undefined')Vab3D.resetView(bp);syncChrome();paintVabGrid()}
if(comBtn)comBtn.onclick=()=>{vabCoM=!vabCoM;syncChrome();paintVabGrid()}
$('#sfsZoomOut').onclick=()=>{if(vabMode==='3d'&&typeof Vab3D!=='undefined')Vab3D.zoomBy(1/1.25);else sfsZoom=Math.max(.55,+(sfsZoom-.18).toFixed(2));paintVabGrid()}
$('#sfsZoomIn').onclick=()=>{if(vabMode==='3d'&&typeof Vab3D!=='undefined')Vab3D.zoomBy(1.25);else sfsZoom=Math.min(2.4,+(sfsZoom+.18).toFixed(2));paintVabGrid()}
$('#sfsCloseBtn').onclick=()=>dlg.close()
launchBtn.onclick=async()=>{
let d2=E.design(vabCfg)
if(!d2.valid||d2.liftoffTwr<1.01)return note(d2.error||'TWR < 1.01')
shipZoom=1;mapScale=1;mapPan={x:0,y:0};spaceView=typeof Flight3D!=='undefined'?lastShipView:'ship'
if(typeof FlightAudio!=='undefined')FlightAudio.unlock()
if(sandbox){
testFlightTown.craft=d2.cfg;testFlightTown.mission=Space.createMission(d2.cfg,launchAuto,launchTarget);testFlightTown.mission.homeId=id;testFlightTown.mission.launchSite=cur()?.lots?.findIndex(b=>b[0]===29)??-1;spaceProgram(true)
}else{
if(await act('expedition','assemble',vabCfg)){
 if(!online&&!rate){rate=1;timeButtons()}
 await cmd('start',{auto:launchAuto,target:launchTarget})
}}}

function hitPartAt(clientX,clientY){
if(vabMode==='3d'&&typeof Vab3D!=='undefined'&&v3dCanvas)return Vab3D.hitPart(clientX,clientY,v3dCanvas,bp)
let r=vCanvas.getBoundingClientRect(),{cell,ox,oy}=gridOrigin(r.width,r.height)
let gx=(clientX-r.left-ox)/cell,gy=(clientY-r.top-oy)/cell
for(let i=bp.length-1;i>=0;i--){
let [id,px,py]=bp[i],def=P[id];if(!def)continue
if(gx>=px&&gx<=px+def.w&&gy>=py&&gy<=py+def.h)return i}
return -1}

function symIndicesOf(idx){
let item=bp[idx];if(!item)return new Set()
if(sfsSymMode<=1)return new Set([idx])
let keys=new Set(symPlacements(item[0],item[1],item[2],item[3]).map(s=>s.join(':')))
let out=new Set([idx])
bp.forEach((p,i)=>{if(keys.has(p.join(':')))out.add(i)})
return out}

function removeWithSym(idx){
let rm=symIndicesOf(idx)
bp=bp.filter((_,i)=>!rm.has(i))}

vCanvas.onpointerdown=ev=>{
sfsPresetOpen=false;syncChrome()
vabPointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY})
if(vabPointers.size===2){if(sfsDrag?.backup)bp=sfsDrag.backup;sfsDrag=null;sfsHover=null;trashEl.hidden=true;return}
if(ev.button===2){
ev.preventDefault();let hit=hitPartAt(ev.clientX,ev.clientY)
if(hit>=0&&!(bp[hit][0]==='pod'&&bp.filter(x=>x[0]==='pod').length===1)){removeWithSym(hit);selectedIdx=-1;syncAll()}
return}
if(ev.button!==0)return
let hit=hitPartAt(ev.clientX,ev.clientY)
if(hit>=0){
if(vabMode==='3d'){
let pos=pxToGrid(ev.clientX,ev.clientY,sfsSel)
sfsDrag={mode:'pendingPick',hit,id:sfsSel,pos,sx:ev.clientX,sy:ev.clientY,moved:false}
return}
selectedIdx=hit;let orig=[...bp[hit]],rm=symIndicesOf(hit),backup=bp.map(p=>[...p])
bp=bp.filter((_,i)=>!rm.has(i))
sfsDrag={mode:'move',id:orig[0],backup,sx:ev.clientX,sy:ev.clientY,moved:false,orig}
sfsHover={id:orig[0],gx:orig[1],gy:orig[2],gz:orig[3]}
trashEl.hidden=false
paintVabGrid()
}else{
sfsDrag={mode:'panOrPlace',sx:ev.clientX,sy:ev.clientY,panX:sfsPan.x,panY:sfsPan.y,moved:false}}}

vCanvas.oncontextmenu=ev=>ev.preventDefault()
vCanvas.onwheel=ev=>{ev.preventDefault();if(vabMode==='3d'&&typeof Vab3D!=='undefined')Vab3D.zoomBy(ev.deltaY<0?1.18:.84);else sfsZoom=clamp(+(sfsZoom+(ev.deltaY<0?.14:-.14)).toFixed(2),.55,2.4);paintVabGrid()}

let overTrash=(x,y)=>{
if(trashEl.hidden)return false
let tr=trashEl.getBoundingClientRect()
return x>=tr.left-12&&x<=tr.right+12&&y>=tr.top-12&&y<=tr.bottom+12}

let onMove=ev=>{
if(!editing())return
if(vabPointers.has(ev.pointerId)){
let p=vabPointers.get(ev.pointerId)
if(vabPointers.size===2){
let pts=[...vabPointers.values()],other=pts[0]===p?pts[1]:pts[0]
let oldD=Math.hypot(p.x-other.x,p.y-other.y)
p.x=ev.clientX;p.y=ev.clientY
let newD=Math.hypot(p.x-other.x,p.y-other.y)
if(oldD>8&&newD>8){if(vabMode==='3d'&&typeof Vab3D!=='undefined')Vab3D.zoomBy(newD/oldD);else sfsZoom=clamp(sfsZoom*(newD/oldD),.55,2.4);paintVabGrid()}
return}
p.x=ev.clientX;p.y=ev.clientY}
if(!sfsDrag){
if(ev.pointerType==='mouse'){
let pos=pxToGrid(ev.clientX,ev.clientY,sfsSel)
let dRect=sfsDrawerOpen?drawerEl.getBoundingClientRect():null
let inDrawer=dRect&&ev.clientX>=dRect.left&&ev.clientX<=dRect.right&&ev.clientY>=dRect.top&&ev.clientY<=dRect.bottom
if(pos.inside&&!inDrawer&&(vabMode==='3d'||hitPartAt(ev.clientX,ev.clientY)<0)){sfsHover={id:sfsSel,gx:pos.gx,gy:pos.gy,gz:pos.gz};paintVabGrid()}
else if(sfsHover){sfsHover=null;paintVabGrid()}}
return}
let dx=ev.clientX-sfsDrag.sx,dy=ev.clientY-sfsDrag.sy,dist=Math.hypot(dx,dy)
if(sfsDrag.mode==='pendingNew'){
if(sfsDrag.pt!=='mouse'){
if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*1.15){sfsDrag=null;return}
if(dx>10&&Math.abs(dx)>=Math.abs(dy)*.8){sfsDrag.mode='new';sfsDrag.moved=true;drawerEl.classList.add('dragging')}
}else if(dist>5){sfsDrag.mode='new';sfsDrag.moved=true}
if(sfsDrag.mode!=='new')return}
if(dist>5)sfsDrag.moved=true
if(sfsDrag.mode==='pendingPick'){
if(!sfsDrag.moved)return
let hit=sfsDrag.hit,orig=bp[hit]?[...bp[hit]]:null
if(!orig){sfsDrag=null;return}
selectedIdx=hit;let rm=symIndicesOf(hit),backup=bp.map(p=>[...p])
bp=bp.filter((_,i)=>!rm.has(i))
sfsDrag={mode:'move',id:orig[0],backup,sx:sfsDrag.sx,sy:sfsDrag.sy,moved:true,orig}
trashEl.hidden=false}
if(sfsDrag.mode==='panOrPlace'){
if(sfsDrag.moved){
if(vabMode==='3d'&&typeof Vab3D!=='undefined'){
let stepDx=dx-(sfsDrag.lastDx||0),stepDy=dy-(sfsDrag.lastDy||0)
sfsDrag.lastDx=dx;sfsDrag.lastDy=dy
Vab3D.orbit(-stepDx,stepDy)
}else{sfsPan.x=sfsDrag.panX+dx;sfsPan.y=sfsDrag.panY+dy}
sfsHover=null;paintVabGrid()}
}else{
let pos=pxToGrid(ev.clientX,ev.clientY,sfsDrag.id)
sfsHover=pos.inside&&!overTrash(ev.clientX,ev.clientY)?{id:sfsDrag.id,gx:pos.gx,gy:pos.gy,gz:pos.gz}:null
paintVabGrid()}}

let onUp=ev=>{
if(!editing())return
vabPointers.delete(ev.pointerId)
drawerEl.classList.remove('dragging')
let discarded=overTrash(ev.clientX,ev.clientY);trashEl.hidden=true
if(!sfsDrag)return
let dr=sfsDrag;sfsDrag=null
if(ev.type==='pointercancel'){if(dr.backup)bp=dr.backup;sfsHover=null;syncAll();return}
if(dr.mode==='pendingPick'){
let pos=dr.pos||pxToGrid(ev.clientX,ev.clientY,sfsSel)
if(pos.inside){
let list=symPlacements(sfsSel,pos.gx,pos.gy,pos.gz)
if(canPlaceList(bp,list)){bp.push(...list);selectedIdx=bp.length-1;sfsHover=null;syncAll();return}}
selectedIdx=dr.hit;sfsHover=null;paintVabGrid();return}
if(dr.mode==='pendingNew'){
dock.hidden=false;dock.querySelector('span').textContent=P[sfsSel].name
if(innerWidth<860){sfsDrawerOpen=false;syncChrome();paintVabGrid()}
return}
if(dr.mode==='new'||dr.mode==='move'){
let dRect=sfsDrawerOpen&&!drawerEl.classList.contains('dragging')?drawerEl.getBoundingClientRect():null
let onDrawer=dr.mode==='new'&&dRect&&ev.clientX>=dRect.left&&ev.clientX<=dRect.right&&ev.clientY>=dRect.top&&ev.clientY<=dRect.bottom
let pos=pxToGrid(ev.clientX,ev.clientY,dr.id)
if(!pos.inside||onDrawer||discarded){
if(dr.mode==='move'&&!discarded)bp=dr.backup
if(dr.mode==='move'&&dr.orig[0]==='pod'&&bp.every(x=>x[0]!=='pod'))bp=dr.backup
sfsHover=null;syncAll();return}
if(dr.mode==='new'&&!dr.moved){sfsHover=null;paintVabGrid();return}
let list=symPlacements(dr.id,pos.gx,pos.gy,pos.gz)
if(canPlaceList(bp,list)){bp.push(...list)}
else {if(dr.mode==='move')bp=dr.backup;note('Совмести торцы деталей или прикрепи модуль сбоку')}
sfsHover=null;selectedIdx=bp.length-1;syncAll()
}else if(!dr.moved){
let pos=pxToGrid(ev.clientX,ev.clientY,sfsSel)
if(pos.inside){
let list=symPlacements(sfsSel,pos.gx,pos.gy,pos.gz)
if(canPlaceList(bp,list)){bp.push(...list);selectedIdx=bp.length-1;syncAll()}else note('Подведи деталь к свободной грани ракеты')}}}

window.addEventListener('pointermove',onMove)
window.addEventListener('pointerup',onUp)
window.addEventListener('pointercancel',onUp)
// Launch replaces the deck inside the open dialog. Retire this editor
// before the next canvas exists, including its queued resize callbacks.
const ro=new ResizeObserver(()=>{
 if(!stageEl.isConnected)editor.disposeVab?.()
 else paintVabGrid()
})
editor.renderVab=paintVabGrid
editor.disposeVab=()=>{
 delete editor.renderVab
 delete editor.disposeVab
 ro.disconnect()
 window.removeEventListener('pointermove',onMove)
 window.removeEventListener('pointerup',onUp)
 window.removeEventListener('pointercancel',onUp)
 vabPointers.clear();sfsDrag=null;sfsHover=null
 if(typeof Vab3D!=='undefined')Vab3D.dispose()
}
ro.observe(stageEl)
renderPalette();syncAll();return}

deck.innerHTML=`<div id=flightStage>
<canvas id=flight3dCanvas></canvas>
<canvas id=flightCanvas></canvas>
<div class=sfsHud id=sfsHudTL>
  <div class=sfsRow id=sfsTopLeftBtns></div>
  <div class=sfsReadout id=sfsMetaTL></div>
  <div class=sfsRow id=sfsMapFocus hidden></div>
</div>
<div class=sfsHud id=sfsHudTR>
  <div class=sfsRow id=sfsWarpCtrl></div>
  <div class=sfsReadout id=sfsMetaTR></div>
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

let tlBtns=$('#sfsTopLeftBtns'),mapFoc=$('#sfsMapFocus'),warpCtrl=$('#sfsWarpCtrl'),actBtns=$('#sfsActBtns')
let hudRight=$('#sfsHudRight'),hudBC=$('#sfsHudBC'),surfDock=$('#surfaceDock')

function drawHudButtons(){
if(spaceView==='3d'&&typeof Flight3D==='undefined')spaceView='ship'
tlBtns.innerHTML=''
let backB=btn(tlBtns,'←',()=>{if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose();dlg.close()},'pillBtn');backB.title='На планету'
btn(tlBtns,spaceView==='map'?'🚀 Полёт':'🗺 Карта',()=>{spaceView=spaceView==='map'?lastShipView:'map';drawHudButtons()},'pillBtn'+(spaceView==='map'?' action':''))
if(typeof Flight3D!=='undefined'){
btn(tlBtns,spaceView==='3d'?'2D':'3D',()=>{lastShipView=spaceView==='3d'?'ship':'3d';spaceView=lastShipView;drawHudButtons()},'pillBtn'+(spaceView==='3d'?' action':''))}
let autoB=btn(tlBtns,'🤖 Авто',()=>{let cm=activeMission();if(cm)pilotCmd({auto:!cm.auto})},'pillBtn'+(activeMission()?.auto?' action':''));autoB.id='autoBtn'
if(typeof FlightAudio!=='undefined'){
let muB=btn(tlBtns,FlightAudio.isMuted()?'🔇':'🔊',()=>{FlightAudio.unlock();FlightAudio.toggleMute();drawHudButtons()},'pillBtn'+(FlightAudio.isMuted()?'':' action'));muB.title='Звук полёта'}

mapFoc.innerHTML='';if(spaceView==='map')btn(mapFoc,'↺ Вид',()=>{mapFocus='ship';Flight3D.resetOrbit();drawHudButtons()},'pillBtn');mapFoc.hidden=spaceView!=='map'
if(spaceView==='map'){
let focList=[['ship','Корабль'],['sun','☀ Солярис'],['p1','Пирон'],['p2','Веспера'],['earth','🌍 Селена'],['moon','🌙 Лунара'],['mars','Охрия'],['p5','Барион'],['p6','Орбея'],['p7','Криос'],['p8','Борея']]
for(let [k,lbl] of focList){
btn(mapFoc,lbl,()=>{mapFocus=k;mapPan={x:0,y:0};if(typeof Flight3D!=='undefined'&&Flight3D.setMapFocus)Flight3D.setMapFocus(k);drawHudButtons()},'pillBtn'+(mapFocus===k?' action':''))}
let chosen=mapFoc.querySelector('.action');if(chosen)mapFoc.scrollLeft=chosen.offsetLeft-mapFoc.clientWidth/2+chosen.clientWidth/2}

warpCtrl.innerHTML=''
btn(warpCtrl,'◄◄',()=>{let cm=activeMission(),wi=WARP_STEPS.indexOf(cm?.warp||1);if(wi>0)pilotCmd({warp:WARP_STEPS[wi-1]})},'pillBtn')
let wl=document.createElement('span');wl.id='warpLbl';wl.textContent=(activeMission()?.warp||1)+'×';warpCtrl.append(wl)
btn(warpCtrl,'►►',()=>{let cm=activeMission(),wi=WARP_STEPS.indexOf(cm?.warp||1);if(wi>=0&&wi<WARP_STEPS.length-1)pilotCmd({warp:WARP_STEPS[wi+1]})},'pillBtn')
let ab=btn(warpCtrl,'✕',()=>{
if(sandbox){if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose();testFlightTown.mission=null;spaceProgram(true);return}
flightPage=null;box('Прервать экспедицию?','<p>Корабль и груз будут потеряны.</p>')
btn(dlg,'Продолжить',spaceProgram,'action');btn(dlg,'Списать корабль',()=>{if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose();cmd('abort')})},'pillBtn danger')
ab.title=sandbox?'Назад в сборку':'Прервать миссию'

let sasRow=$('#sfsSasRow')
if(sasRow){sasRow.innerHTML=''
let tgtSas=(m.target||'moon')==='mars'?'mars':'moon'
for(let [sk,sl,st] of [['hold','SAS','Стабилизация удержания (T)'],['prograde','⊕','По вектору скорости'],['retrograde','⊗','Против скорости'],['radial','↑','Радиально от планеты'],['normal','△','Нормаль орбиты'],[tgtSas,'🎯','К цели полёта']]){
let bS=btn(sasRow,sl,()=>{let cm=activeMission();if(cm)pilotCmd({sas:cm.sas===sk?'off':sk})},'pillBtn'+(activeMission()?.sas===sk?' action':''))
bS.dataset.sas=sk;bS.title=st}}

actBtns.innerHTML=''
if(phase==='out'||phase==='back'){
let stB=btn(actBtns,'⬆ Ступень',()=>{let cm=activeMission();if(cm)pilotCmd({stage:true})},'pillBtn');stB.id='stageBtn'
if(m.hasLegs){let lgB=btn(actBtns,'🦵 Опоры',()=>{let cm=activeMission();if(cm)pilotCmd({legs:!cm.legsOpen})},'pillBtn');lgB.id='legsBtn'}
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
let endFcPtr=e=>{
let p=fcPointers.get(e.pointerId);fcPointers.delete(e.pointerId)
if(!p||fcPointers.size>0||p.moved>8||spaceView!=='ship'||!lastShipXform)return
let cm=activeMission();if(!cm||!['out','back'].includes(cm.phase))return
let r=fc.getBoundingClientRect(),lx=e.clientX-r.left-lastShipXform.shipX,ly=e.clientY-r.top-lastShipXform.shipY
let cosA=Math.cos(-lastShipXform.relAngle),sinA=Math.sin(-lastShipXform.relAngle)
let rx=lx*cosA-ly*sinA,ry=lx*sinA+ly*cosA
let gx=rx/lastShipXform.cellPx+lastShipXform.cx,gy=ry/lastShipXform.cellPx+lastShipXform.cy
let P=E.partById||{}
for(let i=lastShipXform.parts.length-1;i>=0;i--){
let [pid,px,py]=lastShipXform.parts[i],def=P[pid];if(!def)continue
if(gx>=px-.6&&gx<=px+def.w+.6&&gy>=py-.6&&gy<=py+def.h+.6){
if(def.isSep||def.isRadialSep){if(pilotCmd({stage:true})!==false)note('Ступень отделена!')}
else if(def.isLegs){pilotCmd({legs:!cm.legsOpen});note(cm.legsOpen?'Опоры убраны':'Опоры выпущены')}
else if(def.isChute){pilotCmd({chute:1});note('Парашют активирован')}
else if(def.cat==='engines'){pilotCmd({engineOn:!cm.engineOn});note(cm.engineOn?'Двигатель выкл':'Двигатель вкл')}
return}}}
fc.onpointerup=endFcPtr
fc.onpointercancel=e=>fcPointers.delete(e.pointerId)

if(phase==='landed'){
hudRight.hidden=hudBC.hidden=true;surfDock.hidden=false
btn(surfDock,'⛏ Добыть руду · 55 ◈/ед.',()=>cmd('mine',0),'pillBtn action')
btn(surfDock,'💎 Добыть кристаллы · 14 очк/ед.',()=>cmd('mine',1),'pillBtn')
if(typeof openColony==='function')btn(surfDock,'🏗 3D-колония',()=>openColony(m.body||'moon',sandbox),'pillBtn')
}else if(phase==='drill'){
hudRight.hidden=hudBC.hidden=true;surfDock.hidden=false
surfDock.innerHTML='<div style="min-width:220px"><div id=drillStat style="font-size:12px;margin-bottom:4px;text-align:center">Бурение…</div><div class=fuelTrack><div id=drillBar></div></div></div>'
}else if(phase==='loaded'){
hudRight.hidden=hudBC.hidden=true;surfDock.hidden=false
btn(surfDock,'🚀 Вернуться на Селену · '+m.cargo+' ед.',()=>cmd('return'),'pillBtn action')
if(typeof openColony==='function')btn(surfDock,'🏗 3D-колония',()=>openColony(m.body||'moon',sandbox),'pillBtn')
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
if($('#warpLbl'))$('#warpLbl').textContent=(m.warp||1)+'×'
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
let st=m.stages[i],pct=Math.round(st.fuel/Math.max(.001,st.maxFuel)*100)
html+='<div class=sfsFuelItem><span>'+(i===m.stageIdx?'▶ ':'')+st.name+' <b>'+pct+'%</b></span><div class=fuelTrack><div style="width:'+pct+'%"></div></div></div>'}
if(fl.dataset.last!==html){fl.innerHTML=html;fl.dataset.last=html}}
let stBtn=$('#stageBtn');if(stBtn)stBtn.disabled=m.sub==='pad'||m.stageIdx>=m.stages.length-1
let lgBtn=$('#legsBtn');if(lgBtn)lgBtn.classList.toggle('action',!!m.legsOpen)
let chBtn=$('#chuteBtn');if(chBtn){
chBtn.disabled=m.body!=='earth'||m.chute>=2;chBtn.textContent=m.body!=='earth'?'☂ Вакуум':m.chute>=3?'☂ Раскрыт':m.chute===2?'☂ Тормоз':m.chute===1?'☂ Готов':'☂'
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
let alt=Math.max(0,m.height||0),velTxt=(m.speed<100?m.speed.toFixed(1):Math.round(m.speed))+' м/с'
let bIcon=b.star?'☀':b.id==='moon'?'🌙':b.id==='earth'?'🌍':b.id==='mars'?'🔴':b.ring?'🪐':b.gas?'🟠':'🪨'
let bodyLbl=bIcon+' '+(b.name||'Селена')
let fuelPct=Math.round(((m.fuel||0)/Math.max(.001,m.maxFuel||1))*100)
let vEscTxt=m.vEsc?(' · Vосв '+(m.vEsc/1000).toFixed(2)+' км/с'):'',twrTxt=(m.twrNow>0?' · TWR '+m.twrNow.toFixed(2):'')
if(m.body==='moon'&&alt<12000&&m.phase==='out'){
let drift=Math.sqrt(Math.max(0,m.speed*m.speed-orb.vr*orb.vr))
vEscTxt='<br>↕ '+orb.vr.toFixed(1)+' м/с · ↔ '+drift.toFixed(1)+' м/с'+(alt<2500?(m.legsOpen&&m.hasLegs?' · Опоры ✓':' · Без опор'):'')}
if(!flightPage?.metaAt||performance.now()-flightPage.metaAt>100){
if(flightPage)flightPage.metaAt=performance.now()
if($('#sfsMetaTL'))$('#sfsMetaTL').innerHTML=`<b>${m.body==='earth'&&alt<4300&&LaunchGround.current?nameOf(m.homeId)+' · №'+(LaunchGround.current.n+1):bodyLbl}</b> · ${(m.auto?'🤖 ':'')+subLabelFor(m)}<br>Высота: <b>${fmtAlt(alt)}</b> · Масса <b>${(m.massNow||0).toFixed(1)} т</b><br>Скорость: <b>${velTxt}</b>${vEscTxt}`
if($('#sfsMetaTR'))$('#sfsMetaTR').innerHTML=`Топливо: <b>${fuelPct}%</b> · Δv <b>${Math.round(m.dvLeft||0)}</b>${twrTxt}<br>Ap <b>${fmtAlt(orb.ap)}</b> · Pe <b>${fmtAlt(orb.pe)}</b><br>${fmtTime(m.time)}`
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
if(['out','back'].includes(m.phase)){
let radAng=Math.atan2(m.y,m.x)
if((m.body!=='earth'&&alt<7000)||(m.body==='earth'&&m.phase==='back'&&alt<3500)){
let ux=Math.cos(radAng),uy=Math.sin(radAng),tx=-uy,ty=ux
let vRad=m.vx*ux+m.vy*uy,vTan=m.vx*tx+m.vy*ty
g.fillStyle='#eef6ff';g.font='bold 12px ui-monospace,monospace';g.textAlign='center'
if(Math.abs(vRad)>.2)g.fillText((vRad<0?'↓ ':'↑ ')+Math.abs(vRad).toFixed(1)+' м/с',w*.5,h*.62)
if(Math.abs(vTan)>.2)g.fillText((vTan<0?'→ ':'← ')+Math.abs(vTan).toFixed(1)+' м/с',w*.5+(vTan<0?72:-72),h*.54)}}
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
let planetRpx=b.r*pxPerM,gY=shipY+belowComPx+alt*pxPerM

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
let relAngle=radAng-m.angle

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
let vRad=m.vx*ux+m.vy*uy,vTan=m.vx*tx+m.vy*ty
g.fillStyle='#eef6ff';g.font='bold 11px ui-monospace,monospace';g.textAlign='center'
if(Math.abs(vRad)>.2)g.fillText((vRad<0?'↓ ':'↑ ')+Math.abs(vRad).toFixed(1)+' м/с',0,46)
if(Math.abs(vTan)>.2)g.fillText((vTan<0?'→ ':'← ')+Math.abs(vTan).toFixed(1)+' м/с',vTan<0?52:-52,0)}}
g.rotate(relAngle)
if(cellPx>=1.0){
let bx=drawBlueprintRocket(g,visibleParts,cellPx,{pivotY,burn:m.burn||0,burnKeys,heat:m.heat||0,chute:m.chute||0,drill:m.phase==='drill',gimbal:m.gimbal||0,legsOpen:!!m.legsOpen,vac:b.atm===0||alt>b.atm*.75})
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
g.save();g.translate(sx,sy);g.rotate(-(m.angle||0)+pi/2)
g.fillStyle='#ffffff';g.beginPath();g.moveTo(0,-5.5);g.lineTo(4,4.5);g.lineTo(-4,4.5);g.closePath();g.fill();g.restore()}}

window.addEventListener('keydown',e=>{
if(!dlg.open||!$('#spaceDeck')||!flightPage)return
if(flightPage.renderVab&&e.code==='KeyX'){e.preventDefault();$('#sfsSymBtn')?.click();return}
let m=activeMission();if(!m||!['out','back'].includes(m.phase))return
if(spaceView==='map'&&e.code==='Home'){e.preventDefault();mapFocus='ship';Flight3D.resetOrbit();flightPage.refreshHud?.();return}
if(e.code==='KeyM'){e.preventDefault();spaceView=spaceView==='map'?lastShipView:'map';flightPage.refreshHud?.();return}
if(e.code==='KeyT'){e.preventDefault();pilotCmd({sas:m.sas==='off'?'hold':'off'});return}
if(e.code==='KeyU'){e.preventDefault();pilotCmd({auto:!m.auto});return}
if(e.code==='Space'){e.preventDefault();if(m.sub==='pad'&&!m.engineOn)pilotCmd({engineOn:true});else pilotCmd({stage:true});return}
if(e.code==='KeyP'){e.preventDefault();pilotCmd({chute:1});return}
if(e.code==='KeyL'){e.preventDefault();if(m.hasLegs)pilotCmd({legs:!m.legsOpen});return}
if(e.code==='KeyZ'){e.preventDefault();pilotCmd({throttle:1});return}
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
flightPage=null;holdThr=0;if(holdTurn){holdTurn=0;pilotCmd({turn:0})}if(holdPitch){holdPitch=0;pilotCmd({pitchIn:0})}if(holdRoll){holdRoll=0;pilotCmd({rollIn:0})}if(typeof FlightAudio!=='undefined')FlightAudio.stop();if(typeof Flight3D!=='undefined')Flight3D.dispose()})

function missionFrame(ms,dt){
if(holdThr&&dlg.open&&$('#spaceDeck')&&flightPage){
let m=activeMission()
if(m&&['out','back'].includes(m.phase))pilotCmd({throttleSet:clamp((m.throttleSet??m.throttle??1)+holdThr*dt*.75,0,1)})}
if(Space.flightLive(testFlightTown.mission)){
Space.runFlights({towns:[testFlightTown]},dt)}
let moving=Object.values(s.towns).some(t=>E.flightLive(t.mission))
if(moving&&!online){
let changed=E.runFlights(s,rate===0?0:dt)
if(changed||ms-lastSave>1500){lastSave=ms;try{localStorage.setItem(key,JSON.stringify(s))}catch{}if(changed)panel()}}
if(!dlg.open||!$('#spaceDeck')||!flightPage){if(typeof FlightAudio!=='undefined')FlightAudio.stop();return}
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
