let lastSave=0,lastContact=0,lastPilotSync=0,flightPage=null,spaceView='ship',mapFocus='ship',mapScale=1,shipZoom=1,mapPan={x:0,y:0},mapDrag=null,holdTurn=0,holdThr=0,launchAuto=true,vabCfg=null
const flightTitles={out:'Полёт к Луне',landed:'Луна · посадка',drill:'Луна · добыча',loaded:'Луна · груз готов',back:'Возврат на Землю'}
const shortSub={pad:'На столе',ascent:'Взлёт',circ:'Выход в НОО',leo:'НОО (ожидание)',tli:'Разгон TLI',coast_moon:'К Луне',loi:'Торможение LOI',descent:'Посадка',landed:'На Луне',drill:'Бурение',loaded:'Готов к старту',moon_ascent:'Взлёт с Луны',coast_earth:'К Земле',reentry:'Атмосфера',chute:'Парашют',done:'На Земле',lost:'Завершён'}
const fmtAlt=m=>!isFinite(m)?'∞':Math.abs(m)>=10000?(m/1000).toFixed(1)+' км':Math.round(m)+' м'
const fmtTime=sec=>{let s=Math.max(0,Math.floor(sec)),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;return 'T+ '+(h?h+':'+String(m).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(r).padStart(2,'0')}

function pilotCmd(cmd){
let t=cur(),m=t?.mission
if(!m||!['out','back'].includes(m.phase))return
if(!online){E.act(s,uid,{op:'expedition',id,n:'pilot',k:cmd});try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
else{let now=performance.now();if(typeof cmd==='object'&&cmd.throttle!=null&&now-lastPilotSync<110)return
lastPilotSync=now;send({op:'expedition',id,n:'pilot',k:cmd})}
syncFlightControls(m)}

function drawRocketSprite(g,stages,activeIdx,burn,heat,chute,scalePx){
g.save();g.scale(scalePx,scalePx)
let segs=stages.slice(activeIdx),totalH=0
let heights=segs.map(st=>st.id==='s1b'?0:st.id==='s1'?22:st.id==='s2'?14:9)
totalH=heights.reduce((a,b)=>a+b,0)+14
let yBot=totalH/2
if(chute===2){
g.strokeStyle='#d6e6ff';g.lineWidth=1.2
for(let sx of [-18,-7,7,18]){g.beginPath();g.moveTo(0,-yBot+10);g.lineTo(sx,-yBot-22);g.stroke()}
g.fillStyle='#ff8a54';g.beginPath();g.arc(0,-yBot-22,20,Math.PI,0);g.fill()
g.fillStyle='#fff6e6';g.beginPath();g.arc(0,-yBot-22,12,Math.PI,0);g.fill()}
if(heat>.04){
let gr=g.createRadialGradient(0,yBot-2,2,0,yBot+4,26)
gr.addColorStop(0,'rgba(255,235,140,'+(.9*heat)+')');gr.addColorStop(.5,'rgba(255,110,40,'+(.65*heat)+')');gr.addColorStop(1,'rgba(255,60,20,0)')
g.fillStyle=gr;g.beginPath();g.arc(0,yBot+2,26,0,tau);g.fill()}
let curY=yBot
for(let idx=0;idx<segs.length;idx++){
let st=segs[idx],h=heights[idx]
if(st.id==='s1b')continue
let w=st.id==='s1'?14:st.id==='s2'?12:10
if(idx===0&&burn>.01){
let fl=12+burn*26+Math.sin(performance.now()*.07)*3
g.fillStyle='#ff9a3c';g.beginPath();g.moveTo(-w*.36,curY+3);g.lineTo(0,curY+3+fl);g.lineTo(w*.36,curY+3);g.fill()
g.fillStyle='#fff6c4';g.beginPath();g.moveTo(-w*.18,curY+3);g.lineTo(0,curY+3+fl*.58);g.lineTo(w*.18,curY+3);g.fill()
if(st.boosters){for(let side of [-1,1]){
g.fillStyle='#ffaa4f';g.beginPath();g.moveTo(side*(w/2+4)-3,curY+2);g.lineTo(side*(w/2+4),curY+fl*.85);g.lineTo(side*(w/2+4)+3,curY+2);g.fill()}}}
g.fillStyle='#7993b3';g.beginPath();g.moveTo(-w*.32,curY);g.lineTo(-w*.42,curY+4);g.lineTo(w*.42,curY+4);g.lineTo(w*.32,curY);g.closePath();g.fill()
if(st.id==='s3'){g.strokeStyle='#ffd479';g.lineWidth=1.5;for(let s of [-1,1]){g.beginPath();g.moveTo(s*w*.45,curY-2);g.lineTo(s*(w*.85),curY+5);g.stroke()}}
g.fillStyle=st.id==='s1'?'#eef3fa':st.id==='s2'?'#dde7f3':'#f4d996'
g.fillRect(-w/2,curY-h,w,h)
g.fillStyle='#243b55';g.fillRect(-w/2,curY-3,w,3)
if(st.id==='s1'&&segs.some(x=>x.id==='s1b')){
let bCount=segs.find(x=>x.id==='s1b')?.boosters||2
for(let side of [-1,1]){
g.fillStyle='#ff8c52';g.fillRect(side*(w/2+1)-(side<0?5:0),curY-h*.78,5,h*.78)
g.fillStyle='#f8f9fc';g.beginPath();g.moveTo(side*(w/2+1)-(side<0?5:0),curY-h*.78);g.lineTo(side*(w/2+3.5),curY-h*.78-7);g.lineTo(side*(w/2+1)+(side>0?5:0),curY-h*.78);g.fill()
if(bCount===4){g.fillStyle='#d95e3a';g.fillRect(side*(w/2+6)-(side<0?3:0),curY-h*.55,3,h*.55)}}}
curY-=h}
g.fillStyle='#f5efe6';g.fillRect(-5,curY-7,10,7)
g.fillStyle='#ff7448';g.beginPath();g.moveTo(-5,curY-7);g.lineTo(0,curY-17);g.lineTo(5,curY-7);g.closePath();g.fill()
g.fillStyle='#3c8fc4';g.fillRect(-2.5,curY-10,5,3.5)
g.restore()}

function paintVabBlueprint(cfg){
let c=$('#vabCanvas');if(!c)return
let rect=c.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
let w=Math.max(240,Math.round(rect.width)),h=Math.max(240,Math.round(rect.height))
if(c.width!==w*dpr||c.height!==h*dpr){c.width=w*dpr;c.height=h*dpr}
let g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0)
g.fillStyle='#081326';g.fillRect(0,0,w,h)
for(let i=0;i<110;i++){g.fillStyle=i%3?'#8ca7d1':'#edf5ff';g.fillRect(stoneHash(i,3,7)*w,stoneHash(i,7,3)*(h*.72),i%4?1:1.7,1)}
let gY=h-46
let sky=g.createLinearGradient(0,h*.45,0,gY);sky.addColorStop(0,'rgba(24,78,125,0)');sky.addColorStop(1,'rgba(44,126,178,.42)')
g.fillStyle=sky;g.fillRect(0,h*.45,w,gY-h*.45)
g.fillStyle='#193954';g.fillRect(0,gY,w,h-gY)
g.fillStyle='#2b4a68';g.fillRect(w*.5-74,gY-8,148,8)
g.fillStyle='#1f354e';g.fillRect(w*.5-66,gY-190,10,182)
for(let y=gY-165;y<gY-20;y+=34)g.fillRect(w*.5-56,y,38,4)
let d=E.design(cfg),pxScale=Math.min(2.7,(gY-36)/86)
let segH=d.stages.map(st=>st.id==='s1b'?0:st.id==='s1'?22:st.id==='s2'?14:9).reduce((a,b)=>a+b,0)+14
g.save();g.translate(w*.5,gY-8-(segH/2+4)*pxScale)
drawRocketSprite(g,d.stages,0,0,0,0,pxScale);g.restore()
g.font='bold 12px system-ui';g.fillStyle='#96edd5';g.fillText('ЧЕРТЁЖ РАКЕТЫ',14,22)
g.font='12px system-ui';g.fillStyle='#bfd6ea'
g.fillText('Масса: '+d.totalMass.toFixed(1)+' т · Тяга: '+d.force+' кН · TWR: '+d.liftoffTwr.toFixed(2),14,40)}

function spaceProgram(){
if(!own()||currentCell.r<0){mine();return}
let t=cur(),m=t.mission,site=t.lots.findIndex(b=>b[0]===29)
flightPage=null
if(site<0){
let net=E.network(t),n=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&!t.zones[i])
box('Лунная программа','<p>'+nameOf(id)+' · '+t.cash+' ◈</p><p>Построй космоцентр, собери многоступенчатую ракету и выведи корабль на орбиту Земли, а затем к Луне. Центру нужны дорога и 5 единиц энергии. Содержание 6 ◈/день.</p>')
if(n>=0)btn(dlg,'Построить на участке № '+(n+1)+' · '+E.price(t,29,0)+' ◈',async()=>{if(await act('build',n,29))spaceProgram()},'action')
else btn(dlg,'Провести дорогу',planMenu)
btn(dlg,'Выбрать участок на карте',()=>{dlg.close();travel(id,250);note('Выбери свободный участок и космический центр в списке')});return}
let phase=m?.phase,live=m&&!['done','lost'].includes(phase),level=t.lots[site][1]
vabCfg=E.normalizeConfig(t.craft||[1,1,0])
box(live?flightTitles[phase]:'Цех сборки ракет · '+nameOf(id),'<div id=spaceDeck></div>')
let deck=$('#spaceDeck'),cmd=async(n,k)=>{if(await act('expedition',n,k))spaceProgram()}
flightPage={id,phase}
if(!live){
deck.innerHTML='<div id=vabGrid><div class=spCol id=vabLeft></div><div id=vabBlueprint><canvas id=vabCanvas></canvas></div><div class=spCol id=vabRight></div></div>'
let left=$('#vabLeft'),right=$('#vabRight')
left.innerHTML='<h3>Готовые схемы</h3><div id=vabPresets></div><h3>1-я ступень</h3><div id=vabS1></div><h3>2-я ступень (орбитальная)</h3><div id=vabS2></div><h3>3-я ступень (лунный модуль)</h3><div id=vabS3></div><h3>Полезная нагрузка</h3><div id=vabPay></div>'
let P=E.rocketParts
for(let pr of E.rocketPresets){
let pd=E.design(pr.cfg)
btn($('#vabPresets'),pr.name+'<b>'+Math.round(pd.totalDv)+' м/с</b>',()=>{vabCfg=E.normalizeConfig(pr.cfg);renderVab()})}
function addSel(host,label,list,get,set){
let wrap=document.createElement('label');wrap.textContent=label
let sel=document.createElement('select')
list.forEach((o,i)=>{let opt=document.createElement('option');opt.value=i;opt.textContent=o.name+(o.cost?' ('+o.cost+' ◈)':'');sel.append(opt)})
sel.value=get();sel.onchange=()=>{set(+sel.value);renderVab()}
wrap.append(sel);host.append(wrap);return sel}
let sels=[]
sels.push([addSel($('#vabS1'),'Топливный бак',P.s1Tanks,()=>vabCfg.s1[0],v=>vabCfg.s1[0]=v),()=>vabCfg.s1[0]])
sels.push([addSel($('#vabS1'),'Двигатель',P.s1Engines,()=>vabCfg.s1[1],v=>vabCfg.s1[1]=v),()=>vabCfg.s1[1]])
sels.push([addSel($('#vabS1'),'Боковые ускорители',P.boosters,()=>vabCfg.s1[2],v=>vabCfg.s1[2]=v),()=>vabCfg.s1[2]])
sels.push([addSel($('#vabS2'),'Бак разгона',P.s2Tanks,()=>vabCfg.s2[0],v=>vabCfg.s2[0]=v),()=>vabCfg.s2[0]])
sels.push([addSel($('#vabS2'),'Двигатель',P.s2Engines,()=>vabCfg.s2[1],v=>vabCfg.s2[1]=v),()=>vabCfg.s2[1]])
sels.push([addSel($('#vabS3'),'Посадочный бак',P.s3Tanks,()=>vabCfg.s3[0],v=>vabCfg.s3[0]=v),()=>vabCfg.s3[0]])
sels.push([addSel($('#vabS3'),'Двигатель',P.s3Engines,()=>vabCfg.s3[1],v=>vabCfg.s3[1]=v),()=>vabCfg.s3[1]])
sels.push([addSel($('#vabPay'),'Лунный бур',P.drills,()=>vabCfg.drill,v=>vabCfg.drill=v),()=>vabCfg.drill])
let modeWrap=document.createElement('label');modeWrap.textContent='Режим старта'
let modeSel=document.createElement('select');modeSel.innerHTML='<option value=1>С автопилотом (НОО → Луна)</option><option value=0>Ручной старт (KSP/SFS)</option>'
modeSel.value=launchAuto?'1':'0';modeSel.onchange=()=>{launchAuto=modeSel.value==='1'}
modeWrap.append(modeSel);$('#vabPay').append(modeWrap)
function renderVab(){
for(let [sel,get] of sels)sel.value=get()
let d=E.design(vabCfg)
right.innerHTML='<h3>Расчёт Циолковского</h3>'
if(m)right.insertAdjacentHTML('beforeend','<div class=warnBox style="border-color:#7be3c655;color:#9df5da">'+(phase==='done'?'✓ Прошлый рейс: доставлено '+m.cargo+' ед. (+35 опыта)':m.reason)+'</div>')
for(let k of [0,1])if(t.minerals?.[k])btn(right,(k?'Кристаллы':'Руда')+' × '+t.minerals[k]+' → '+t.minerals[k]*(k?14:55)+(k?' очков':' ◈'),()=>cmd('use',k))
right.insertAdjacentHTML('beforeend','<div class=stageCard><strong><span>Суммарная Δv</span><span>'+Math.round(d.totalDv)+' м/с</span></strong><div class=dvBar><div class=dvFill style="width:'+Math.min(100,d.totalDv/8000*100)+'%"></div></div><div class=dvMarks><span>2150 НОО</span><span>3300 Луна</span><span>4200+ Возврат</span></div></div>')
if(d.liftoffTwr<1.01)right.insertAdjacentHTML('beforeend','<div class=warnBox>⚠ TWR на старте '+d.liftoffTwr.toFixed(2)+' &lt; 1.00 — выберите мощнее двигатель 1-й ступени или ускорители!</div>')
else if(d.totalDv<4200)right.insertAdjacentHTML('beforeend','<div class=warnBox>⚠ Δv ниже 4 200 м/с — хватит на НОО или пролёт, но может не хватить на посадку и возврат.</div>')
for(let st of d.stages)right.insertAdjacentHTML('beforeend','<div class=stageCard><strong><span>'+st.name+'</span><span>Δv '+Math.round(st.dv)+' м/с</span></strong>'+st.m0.toFixed(1)+' т · Топл. '+st.fuel.toFixed(1)+' т · TWR '+st.twrEarth.toFixed(2)+' · '+Math.round(st.burnTime)+'с</div>')
let launchBtn=btn(right,'Запустить ракету · '+d.cost+' ◈',async()=>{if(await act('expedition','assemble',vabCfg))await cmd('start',{auto:launchAuto})},'action')
launchBtn.disabled=d.liftoffTwr<1.01||t.cash<d.cost
btn(right,'Показать космоцентр ↗',()=>{dlg.close();if(!current())district(currentCell);let pt=globalPoint(currentCell,current().lots[site].v);fly(pt,610)})
paintVabBlueprint(vabCfg);requestAnimationFrame(()=>paintVabBlueprint(vabCfg))}
renderVab();return}

deck.innerHTML='<div id=flightStage><canvas id=flightCanvas></canvas><div class=hudOverlay id=hudTop><div class=hudBox><span class=hudPill id=hudBody>ЗЕМЛЯ</span><span id=hudSub style="font-size:12px;font-weight:600;color:#d6ecff"></span></div><div class=hudBox><div class=hudStat>Высота<b id=hudAlt></b></div><div class=hudStat>Скорость<b id=hudVel></b></div><div class=hudStat>Ap<b id=hudAp></b></div><div class=hudStat>Pe<b id=hudPe></b></div><div class=hudStat>Δv<b id=hudDv></b></div><div class=hudStat>Время<b id=hudMet></b></div></div></div><div class=hudOverlay id=milestonesBar></div><div class=hudOverlay id=topRightBar></div><div class=hudOverlay id=throttleDeck></div><div class=hudOverlay id=helmDeck></div><div class=hudOverlay id=warpBar></div><div class=hudOverlay id=surfaceDock></div></div>'

let topRight=$('#topRightBar'),thrDeck=$('#throttleDeck'),helmDeck=$('#helmDeck'),warpBar=$('#warpBar'),surfDock=$('#surfaceDock')
function drawTopRight(){
topRight.innerHTML=''
btn(topRight,'🚀 Корабль',()=>{spaceView='ship';drawTopRight()},'pillBtn'+(spaceView==='ship'?' action':''))
btn(topRight,'🪐 Карта (M)',()=>{spaceView='map';drawTopRight()},'pillBtn'+(spaceView==='map'?' action':''))
if(spaceView==='map')for(let [k,lbl] of [['earth','Земля'],['ship','Корабль'],['moon','Луна']])btn(topRight,lbl,()=>{mapFocus=k;mapPan={x:0,y:0};drawTopRight()},'pillBtn'+(mapFocus===k?' action':''))
btn(topRight,'+',()=>{if(spaceView==='map')mapScale*=1.45;else shipZoom=Math.min(3,shipZoom*1.3)},'pillBtn')
btn(topRight,'−',()=>{if(spaceView==='map')mapScale=Math.max(.2,mapScale/1.45);else shipZoom=Math.max(.35,shipZoom/1.3)},'pillBtn')
btn(topRight,'На планету',()=>dlg.close(),'pillBtn')
let ab=btn(topRight,'✕',()=>{flightPage=null;box('Прервать экспедицию?','<p>Корабль и груз будут потеряны.</p>');btn(dlg,'Продолжить',spaceProgram,'action');btn(dlg,'Списать корабль',()=>cmd('abort'))},'pillBtn danger');ab.title='Прервать миссию'}
drawTopRight()

let fc=$('#flightCanvas')
fc.onwheel=e=>{e.preventDefault();let f=e.deltaY<0?1.2:.83;if(spaceView==='map')mapScale=Math.max(.18,Math.min(60,mapScale*f));else shipZoom=Math.max(.35,Math.min(3,shipZoom*f))}
fc.onpointerdown=e=>{if(spaceView!=='map')return;mapDrag={x:e.clientX,y:e.clientY,px:mapPan.x,py:mapPan.y};fc.setPointerCapture(e.pointerId)}
fc.onpointermove=e=>{if(!mapDrag)return;mapPan.x=mapDrag.px+(e.clientX-mapDrag.x);mapPan.y=mapDrag.py+(e.clientY-mapDrag.y)}
fc.onpointerup=()=>{mapDrag=null}

for(let w of [1,5,25,100,500])btn(warpBar,w+'×',()=>pilotCmd({warp:w}),'pillBtn')

if(phase==='landed'){
thrDeck.hidden=helmDeck.hidden=true;surfDock.hidden=false
btn(surfDock,'⛏ Добыть руду · 55 ◈/ед.',()=>cmd('mine',0),'pillBtn action')
btn(surfDock,'💎 Добыть кристаллы · 14 очк/ед.',()=>cmd('mine',1),'pillBtn')
}else if(phase==='drill'){
thrDeck.hidden=helmDeck.hidden=true;surfDock.hidden=false
surfDock.innerHTML='<div style="min-width:240px"><div id=drillStat style="font-size:12px;margin-bottom:4px;text-align:center">Бурение…</div><div class=fuelTrack><div id=drillBar></div></div></div>'
}else if(phase==='loaded'){
thrDeck.hidden=helmDeck.hidden=true;surfDock.hidden=false
btn(surfDock,'🚀 Старт с Луны к Земле · '+m.cargo+' ед.',()=>cmd('return'),'pillBtn action')
}else{
surfDock.hidden=true;thrDeck.hidden=helmDeck.hidden=false
thrDeck.innerHTML='<div class=thrUnit><div id=thrVal>0%</div><div id=thrTrack><div id=thrFill></div><div id=thrKnob></div></div><button id=engBtn class=pillBtn style="width:46px;padding:5px 0;justify-content:center">OFF</button></div><div style="display:flex;flex-direction:column;gap:6px"><div class=stageStack id=stageStack></div><div style="display:flex;gap:5px"><button id=stageBtn class=pillBtn title="Отделить ступень / Старт (Space)">⬆ Ступень</button><button id=chuteBtn class=pillBtn title="Парашют (P)">☂</button></div></div>'
let trk=$('#thrTrack'),dragThr=false
function setThrFromPointer(e){
let r=trk.getBoundingClientRect(),pct=Math.max(0,Math.min(1,(r.bottom-e.clientY)/r.height))
pilotCmd({throttle:pct<.03?0:pct>.97?1:pct})}
trk.onpointerdown=e=>{e.preventDefault();dragThr=true;trk.setPointerCapture(e.pointerId);setThrFromPointer(e)}
trk.onpointermove=e=>{if(dragThr)setThrFromPointer(e)}
trk.onpointerup=trk.onpointercancel=()=>{dragThr=false}
$('#engBtn').onclick=()=>{let cm=cur()?.mission;if(cm)pilotCmd({throttle:(cm.throttle||0)>.02?0:1})}
$('#stageBtn').onclick=()=>{let cm=cur()?.mission;if(!cm)return;if(cm.sub==='pad'&&(cm.throttle||0)<=0)pilotCmd({throttle:1});else pilotCmd({stage:true})}
$('#chuteBtn').onclick=()=>pilotCmd({chute:1})

helmDeck.innerHTML='<div id=sasBar></div><div id=steerBar></div>'
let sb=$('#sasBar'),stBar=$('#steerBar')
for(let [k,lbl,tip] of [['auto','AUTO','Автопилот (T)'],['prograde','⊕','По вектору скорости'],['retrograde','⊗','Торможение против скорости'],['radial','↑','От планеты'],['moon','☾','На Луну'],['off','ВЫКЛ','Свободное ручное управление']]){
let b=btn(sb,lbl,()=>k==='auto'?pilotCmd({auto:true}):pilotCmd({sas:k}),'pillBtn');b.title=tip}
let bL=btn(stBar,'◀',()=>{},'steerBtn');bL.title='Поворот влево (A)'
let sp=document.createElement('div');sp.style.width='68px';stBar.append(sp)
let bR=btn(stBar,'▶',()=>{},'steerBtn');bR.title='Поворот вправо (D)'
let bindHold=(b,dir)=>{b.onpointerdown=e=>{e.preventDefault();holdTurn=dir;pilotCmd({turn:dir})};let stop=()=>{if(holdTurn===dir){holdTurn=0;pilotCmd({turn:0})}};b.onpointerup=b.onpointercancel=b.onpointerleave=stop}
bindHold(bL,1);bindHold(bR,-1)}
syncFlightControls(m);paintFlightDeck(m)}

function syncFlightControls(m){
if(!$('#spaceDeck')||!m)return
let checks=[['liftoff','Старт'],['leo','НОО'],['tli','TLI'],['moonOrbit','Луна'],['landed','Посадка'],['reentry','Земля']]
let mb=$('#milestonesBar');if(mb)mb.innerHTML=checks.map(([k,lbl])=>'<span class="'+(m.milestones?.[k]?'ok':'')+'">'+lbl+'</span>').join('')
let ws=[1,5,25,100,500];Array.from($('#warpBar')?.children||[]).forEach((b,i)=>b.classList.toggle('action',m.warp===ws[i]))
if(!['out','back'].includes(m.phase))return
let pctThr=Math.round((m.throttle||0)*100)
if($('#thrVal'))$('#thrVal').textContent=pctThr+'%'
if($('#thrFill'))$('#thrFill').style.height=pctThr+'%'
if($('#thrKnob'))$('#thrKnob').style.bottom=pctThr+'%'
let eb=$('#engBtn');if(eb){let on=pctThr>2;eb.textContent=on?'ON':'OFF';eb.classList.toggle('action',on)}
let sb=$('#sasBar');if(sb){let ks=['auto','prograde','retrograde','radial','moon','off'];Array.from(sb.children).forEach((b,i)=>b.classList.toggle('action',i===0?!!m.auto:!m.auto&&m.sas===ks[i]))}
let ss=$('#stageStack');if(ss){
let html=''
for(let i=m.stageIdx;i<m.stages.length;i++){
let st=m.stages[i],pct=Math.round(st.fuel/Math.max(.001,st.maxFuel)*100)
html+='<div class=stagePill><div class=row><span>'+(i===m.stageIdx?'▶ ':'')+st.name+'</span><b>'+pct+'%</b></div><div class=fuelTrack><div style="width:'+pct+'%"></div></div></div>'}
ss.innerHTML=html}
let stBtn=$('#stageBtn');if(stBtn){
stBtn.textContent=m.sub==='pad'&&(m.throttle||0)<=0?'🔥 Старт':'⬆ Ступень'
stBtn.disabled=m.sub!=='pad'&&m.stageIdx>=m.stages.length-1}
let chBtn=$('#chuteBtn');if(chBtn){
chBtn.textContent=m.chute===2?'☂ Открыт':m.chute===1?'☂ Готов':'☂'
chBtn.classList.toggle('action',m.chute>0)}}

let encCache={t:-9,val:null}
function paintFlightDeck(m){
let c=$('#flightCanvas');if(!c)return
let rect=c.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
let w=Math.max(260,Math.round(rect.width)),h=Math.max(220,Math.round(rect.height))
if(c.width!==w*dpr||c.height!==h*dpr){c.width=w*dpr;c.height=h*dpr}
let g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0)
let b=m.body==='moon'?E.MOON:E.EARTH,orb=E.orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r)
if($('#hudBody')){$('#hudBody').textContent=m.body==='moon'?'🌕 ЛУНА':'🌍 ЗЕМЛЯ';$('#hudSub').textContent=(m.auto?'🤖 ':'')+(shortSub[m.sub]||m.sub)}
if($('#hudAlt'))$('#hudAlt').textContent=fmtAlt(m.height)
if($('#hudVel'))$('#hudVel').textContent=Math.round(m.speed)+' м/с'
if($('#hudAp'))$('#hudAp').textContent=fmtAlt(orb.ap)
if($('#hudPe'))$('#hudPe').textContent=fmtAlt(orb.pe)
if($('#hudDv'))$('#hudDv').textContent=Math.round(m.dvLeft||0)+' м/с'
if($('#hudMet'))$('#hudMet').textContent=fmtTime(m.time)
if(m.phase==='drill'){
if($('#drillStat'))$('#drillStat').textContent=(m.ore?'Добыча кристаллов: ':'Добыча руды: ')+Math.floor((m.progress||0)*100)+'%'
if($('#drillBar'))$('#drillBar').style.width=Math.floor((m.progress||0)*100)+'%'}

g.fillStyle='#040915';g.fillRect(0,0,w,h)
let starAlpha=m.body==='earth'?Math.max(.12,Math.min(1,(m.height-4000)/22000)):1
g.globalAlpha=starAlpha
for(let i=0;i<180;i++){g.fillStyle=i%3?'#86a2cc':'#eef6ff';g.fillRect(stoneHash(i,2,9)*w,stoneHash(i,9,2)*h,i%4?1:1.6,1)}
g.globalAlpha=1

if(spaceView==='ship'||!['out','back'].includes(m.phase)){
let alt=Math.max(0,m.height||0)
if(m.body==='earth'&&alt<30000){
let atmo=Math.max(0,1-alt/28000)
let sg=g.createLinearGradient(0,0,0,h)
sg.addColorStop(0,'rgba(24,84,148,'+(atmo*.55)+')');sg.addColorStop(1,'rgba(72,162,216,'+(atmo*.88)+')')
g.fillStyle=sg;g.fillRect(0,0,w,h)}
let radAng=Math.atan2(m.y,m.x),shipX=w*.5,shipY=h*.48
let pxPerM=alt<600?1.35*shipZoom:Math.max(55/Math.max(400,alt),0.00018)*shipZoom
let groundOffset=alt*pxPerM
let bodyRpx=b.r*pxPerM
if(bodyRpx>40000){
let gY=shipY+32*shipZoom+groundOffset
if(gY<h+40){
g.fillStyle=m.body==='moon'?'#647084':'#1d5948';g.fillRect(0,gY,w,h-gY+40)
g.fillStyle=m.body==='moon'?'#7d8aa0':'#2b7a62';g.fillRect(0,gY,w,6)
if(m.body==='earth'&&alt<600){
g.fillStyle='#2a4766';g.fillRect(shipX-68*shipZoom,gY-8*shipZoom,136*shipZoom,8*shipZoom)
g.fillStyle='#1f354e';g.fillRect(shipX-58*shipZoom,gY-140*shipZoom,9*shipZoom,132*shipZoom)}}}
else{
let cy=shipY+groundOffset+bodyRpx
if(m.body==='earth'){
let ag=g.createRadialGradient(shipX,cy,bodyRpx,shipX,cy,bodyRpx+Math.max(18,E.EARTH.atm*pxPerM))
ag.addColorStop(0,'rgba(98,194,255,.55)');ag.addColorStop(1,'rgba(34,110,196,0)')
g.fillStyle=ag;g.beginPath();g.arc(shipX,cy,bodyRpx+Math.max(18,E.EARTH.atm*pxPerM),0,tau);g.fill()}
g.fillStyle=m.body==='moon'?'#7b879c':'#1a6e91';g.beginPath();g.arc(shipX,cy,bodyRpx,0,tau);g.fill()
g.strokeStyle=m.body==='moon'?'#b8c4d8':'#73e5ff';g.lineWidth=1.5;g.stroke()}
let relAngle=radAng-m.angle
g.save();g.translate(shipX,shipY)
if(['out','back'].includes(m.phase)){
g.strokeStyle='rgba(130,210,255,.18)';g.lineWidth=1;g.beginPath();g.arc(0,0,58,0,tau);g.stroke()
if(orb.v>2){
let proRel=radAng-Math.atan2(m.vy,m.vx),retRel=proRel+Math.PI
for(let [ang,col,sym] of [[proRel,'#86f4c7','⊕'],[retRel,'#ffad75','⊗']]){
let px=Math.sin(ang)*58,py=-Math.cos(ang)*58
g.fillStyle=col;g.font='bold 14px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(sym,px,py)}}}
g.rotate(relAngle)
drawRocketSprite(g,m.stages,m.stageIdx,m.burn||0,m.heat||0,m.chute||0,Math.max(.9,1.25*shipZoom))
g.restore()
if(m.phase==='drill'){
for(let i=0;i<24;i++){g.fillStyle='#ffe28a';g.fillRect(shipX+28*Math.sin(i*3+(m.progress||0)*20),shipY+30-16*Math.abs(Math.cos(i+(m.progress||0)*45)),2.5,2.5)}}
}else{
let moon=E.lunarBody(m.time),shipE=m.body==='earth'?{x:m.x,y:m.y,vx:m.vx,vy:m.vy}:{x:moon.x+m.x,y:moon.y+m.y,vx:moon.vx+m.vx,vy:moon.vy+m.vy}
let focusPos=mapFocus==='moon'?{x:moon.x,y:moon.y}:mapFocus==='ship'?shipE:{x:0,y:0}
let baseFit=Math.min(w,h)/(E.MOON.orbitR*2.45),sc=baseFit*mapScale
let toScr=(x,y)=>[w/2+mapPan.x+(x-focusPos.x)*sc,h/2+mapPan.y-(y-focusPos.y)*sc]
g.strokeStyle='#2f4d73';g.lineWidth=1;g.setLineDash([4,6])
let [ex,ey]=toScr(0,0)
g.beginPath();g.arc(ex,ey,E.MOON.orbitR*sc,0,tau);g.stroke();g.setLineDash([])
let atmR=(E.EARTH.r+E.EARTH.atm)*sc
g.fillStyle='rgba(88,186,255,.18)';g.beginPath();g.arc(ex,ey,atmR,0,tau);g.fill()
g.fillStyle='#1f8bc4';g.beginPath();g.arc(ex,ey,Math.max(5,E.EARTH.r*sc),0,tau);g.fill()
g.strokeStyle='#88e7ff';g.stroke()
let [mx,my]=toScr(moon.x,moon.y)
g.strokeStyle='rgba(170,210,255,.35)';g.setLineDash([4,4]);g.beginPath();g.arc(mx,my,E.MOON.soi*sc,0,tau);g.stroke();g.setLineDash([])
g.fillStyle='#9aa8be';g.beginPath();g.arc(mx,my,Math.max(4,E.MOON.r*sc),0,tau);g.fill()
g.fillStyle='#d9ecff';g.font='bold 11px system-ui';g.fillText('Земля',ex+8,ey-8);g.fillText('Луна',mx+8,my-8)
let bodyOrb=E.orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r)
let pts=E.conicPoints(bodyOrb,b.r,m.body==='moon'?E.MOON.soi*1.1:6500000,180)
if(pts.length>1){
g.beginPath();for(let [i,[px,py]] of pts.entries()){let gx=m.body==='moon'?moon.x+px:px,gy=m.body==='moon'?moon.y+py:py,[sx,sy]=toScr(gx,gy);if(i===0)g.moveTo(sx,sy);else g.lineTo(sx,sy)}
g.strokeStyle='#6be8cf';g.lineWidth=1.6;g.stroke()}
let markOrb=(r,ang,label,col)=>{let gx=(m.body==='moon'?moon.x:0)+r*Math.cos(ang),gy=(m.body==='moon'?moon.y:0)+r*Math.sin(ang),[sx,sy]=toScr(gx,gy);g.fillStyle=col;g.beginPath();g.arc(sx,sy,3.5,0,tau);g.fill();g.font='bold 11px system-ui';g.fillText(label,sx+6,sy+4)}
if(bodyOrb.pe>-b.r*.9)markOrb(bodyOrb.rp,bodyOrb.argP,'Pe '+fmtAlt(bodyOrb.pe),'#ffd97d')
if(bodyOrb.e<1&&bodyOrb.ap<6000000)markOrb(bodyOrb.ra,bodyOrb.argP+Math.PI,'Ap '+fmtAlt(bodyOrb.ap),'#80e8ff')
if(m.body==='earth'&&bodyOrb.ap>1100000){
if(Math.abs(m.time-encCache.t)>.25||m.burn>.01){encCache={t:m.time,val:E.predictEncounter(m)}}
let enc=encCache.val
if(enc?.hit){
let [ex2,ey2]=toScr(enc.moonX,enc.moonY),[sx2,sy2]=toScr(enc.x,enc.y)
g.strokeStyle='rgba(255,210,115,.45)';g.setLineDash([3,3]);g.beginPath();g.arc(ex2,ey2,E.MOON.soi*sc,0,tau);g.stroke();g.setLineDash([])
g.fillStyle='#ffe184';g.beginPath();g.arc(sx2,sy2,4,0,tau);g.fill()
g.fillText('Встреча · Pe Луны '+fmtAlt(enc.lunarOrbit.pe),sx2+8,sy2-6)}}
if(m.body==='earth'&&m.milestones.leo&&!m.milestones.tli){
let winAng=moon.angle+1.78,[wx,wy]=toScr(bodyOrb.r*Math.cos(winAng),bodyOrb.r*Math.sin(winAng))
g.strokeStyle='#ffde7a';g.lineWidth=1.6;g.beginPath();g.arc(wx,wy,6,0,tau);g.stroke();g.fillStyle='#ffde7a';g.fillText('Окно TLI',wx+9,wy+4)}
let [sx,sy]=toScr(shipE.x,shipE.y)
g.save();g.translate(sx,sy);g.rotate(-(m.angle||0)+pi/2)
g.fillStyle='#ffffff';g.beginPath();g.moveTo(0,-7);g.lineTo(5,6);g.lineTo(-5,6);g.closePath();g.fill();g.restore()}

if(['out','back'].includes(m.phase)){
let nbR=28,nbX=w*.5,nbY=h-122
g.save();g.beginPath();g.arc(nbX,nbY,nbR,0,tau);g.clip()
let radAng=Math.atan2(m.y,m.x),rel=radAng-m.angle
g.translate(nbX,nbY);g.rotate(-rel)
g.fillStyle='#246ca8';g.fillRect(-nbR,-nbR,nbR*2,nbR)
g.fillStyle='#6b4933';g.fillRect(-nbR,0,nbR*2,nbR)
g.strokeStyle='#d9f4ff';g.lineWidth=1.5;g.beginPath();g.moveTo(-nbR,0);g.lineTo(nbR,0);g.stroke()
g.restore()
if(orb.v>2){
let proA=Math.atan2(m.vy,m.vx)-m.angle
g.fillStyle='#86f4c7';g.beginPath();g.arc(nbX-Math.sin(proA)*(nbR+4),nbY-Math.cos(proA)*(nbR+4),3.5,0,tau);g.fill()
g.fillStyle='#ffad75';g.beginPath();g.arc(nbX+Math.sin(proA)*(nbR+4),nbY+Math.cos(proA)*(nbR+4),3,0,tau);g.fill()}
g.strokeStyle='#7cc8f0';g.lineWidth=1.5;g.beginPath();g.arc(nbX,nbY,nbR,0,tau);g.stroke()
g.strokeStyle='#ffe184';g.lineWidth=2;g.beginPath();g.moveTo(nbX-8,nbY);g.lineTo(nbX-2.5,nbY);g.lineTo(nbX,nbY-3.5);g.lineTo(nbX+2.5,nbY);g.lineTo(nbX+8,nbY);g.stroke()}}

window.addEventListener('keydown',e=>{
if(!dlg.open||!$('#spaceDeck')||!flightPage)return
let m=cur()?.mission;if(!m||!['out','back'].includes(m.phase))return
if(e.code==='KeyM'){e.preventDefault();spaceView=spaceView==='ship'?'map':'ship';drawTopRight();return}
if(e.code==='KeyT'){e.preventDefault();pilotCmd({auto:!m.auto});return}
if(e.code==='Space'){e.preventDefault();if(m.sub==='pad'&&(m.throttle||0)<=0)pilotCmd({throttle:1});else pilotCmd({stage:true});return}
if(e.code==='KeyP'){e.preventDefault();pilotCmd({chute:1});return}
if(e.code==='KeyZ'){e.preventDefault();pilotCmd({throttle:1});return}
if(e.code==='KeyX'){e.preventDefault();pilotCmd({throttle:0});return}
if(['KeyW','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();holdThr=1;return}
if(['KeyS','ControlLeft','ControlRight'].includes(e.code)){e.preventDefault();holdThr=-1;return}
if(['KeyA','ArrowLeft'].includes(e.code)&&!e.repeat){e.preventDefault();holdTurn=1;pilotCmd({turn:1});return}
if(['KeyD','ArrowRight'].includes(e.code)&&!e.repeat){e.preventDefault();holdTurn=-1;pilotCmd({turn:-1});return}
let ws=[1,5,25,100,500],wi=ws.indexOf(m.warp||1)
if(e.code==='Period'&&wi<ws.length-1){e.preventDefault();pilotCmd({warp:ws[wi+1]})}
if(e.code==='Comma'&&wi>0){e.preventDefault();pilotCmd({warp:ws[wi-1]})}})
window.addEventListener('keyup',e=>{
if(['KeyW','ShiftLeft','ShiftRight','KeyS','ControlLeft','ControlRight'].includes(e.code))holdThr=0
if(holdTurn&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code)){holdTurn=0;pilotCmd({turn:0})}})
dlg.addEventListener('close',()=>{flightPage=null;holdThr=0;if(holdTurn){holdTurn=0;pilotCmd({turn:0})}})

function missionFrame(ms,dt){
if(holdThr&&dlg.open&&$('#spaceDeck')&&flightPage){
let m=cur()?.mission
if(m&&['out','back'].includes(m.phase))pilotCmd({throttle:Math.max(0,Math.min(1,(m.throttle||0)+holdThr*dt*.75))})}
let moving=Object.values(s.towns).some(t=>E.flightLive(t.mission))
if(moving&&!online){
let changed=E.runFlights(s,dt*rate)
if(changed||ms-lastSave>1500){lastSave=ms;try{localStorage.setItem(key,JSON.stringify(s))}catch{}if(changed)panel()}}
if(!dlg.open||!$('#spaceDeck')||!flightPage)return
let t=s.towns[flightPage.id],m=t?.mission
if(!t||id!==flightPage.id)return
if(online&&E.flightLive(m)&&!lock&&ms-lastContact>360){lastContact=ms;send()}
if(m?.phase!==flightPage.phase){spaceProgram();return}
if(m&&!['done','lost'].includes(m.phase)){syncFlightControls(m);paintFlightDeck(m)}}
