const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
let lastSave=0,lastContact=0,lastPilotSync=0,flightPage=null,spaceView='ship',mapFocus='ship',mapScale=1,shipZoom=1,mapPan={x:0,y:0},mapDrag=null,holdTurn=0,holdThr=0,launchAuto=true,vabCfg=null
let testFlightTown={id:-1,lots:[[29,1]],craft:null,mission:null,minerals:[0,0],xp:0,cash:999999}
function activeMission(){return flightPage?.sandbox?testFlightTown.mission:cur()?.mission}
const flightTitles={out:'Полёт к Луне',landed:'Луна · посадка',drill:'Луна · добыча',loaded:'Луна · груз готов',back:'Возврат на Землю'}
const shortSub={pad:'На столе',ascent:'Взлёт',circ:'Выход в НОО',leo:'НОО (ожидание)',tli:'Разгон TLI',coast_moon:'К Луне',loi:'Торможение LOI',descent:'Посадка',landed:'На Луне',drill:'Бурение',loaded:'Готов к старту',moon_ascent:'Взлёт с Луны',coast_earth:'К Земле',reentry:'Атмосфера',chute:'Парашют',done:'На Земле',lost:'Завершён'}
const fmtAlt=m=>!isFinite(m)?'∞':Math.abs(m)>=10000?(m/1000).toFixed(1)+' км':Math.round(m)+' м'
const fmtTime=sec=>{let s=Math.max(0,Math.floor(sec)),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;return 'T+ '+(h?h+':'+String(m).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(r).padStart(2,'0')}

function pilotCmd(cmd){
let m=activeMission()
if(!m||!['out','back'].includes(m.phase))return
if(flightPage?.sandbox){
if(cmd&&typeof cmd==='object'){
if(cmd.auto!=null)m.auto=!!cmd.auto
if(typeof cmd.throttle==='number'){m.auto=false;m.throttle=Math.max(0,Math.min(1,cmd.throttle))}
if(typeof cmd.turn==='number'){m.auto=false;m.turn=Math.max(-1,Math.min(1,Math.round(cmd.turn)))}
if(['off','prograde','retrograde','radial','moon'].includes(cmd.sas)){m.auto=false;m.sas=cmd.sas}
if([1,5,25,100,500].includes(cmd.warp))m.warp=cmd.warp
if(cmd.stage)Space.stageRocket(m)
if(cmd.chute!=null)m.chute=cmd.chute?(m.chute||1):0}
syncFlightControls(m);return}
if(!online){E.act(s,uid,{op:'expedition',id,n:'pilot',k:cmd});try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
else{let now=performance.now();if(typeof cmd==='object'&&cmd.throttle!=null&&now-lastPilotSync<110)return
lastPilotSync=now;send({op:'expedition',id,n:'pilot',k:cmd})}
syncFlightControls(m)}

function drawSfsPart(g,id,x,y,c,opts={}){
let d=E.partById?.[id];if(!d)return
let w=d.w*c,h=d.h*c
g.save();g.translate(x,y)
if(id==='pod'){
g.fillStyle='#eef3f9';g.beginPath();g.moveTo(w*.18,0);g.lineTo(w*.82,0);g.lineTo(w*.96,h*.84);g.lineTo(w*.04,h*.84);g.closePath();g.fill()
g.fillStyle='#cfdae7';g.beginPath();g.moveTo(w*.58,0);g.lineTo(w*.82,0);g.lineTo(w*.96,h*.84);g.lineTo(w*.62,h*.84);g.closePath();g.fill()
g.fillStyle='#2a3b4e';g.fillRect(w*.02,h*.84,w*.96,h*.16)
g.fillStyle='#4cc9f0';g.fillRect(w*.34,h*.28,w*.32,h*.28)
g.strokeStyle='#1b2b3d';g.lineWidth=Math.max(1,c*.07);g.strokeRect(w*.34,h*.28,w*.32,h*.28)
}else if(id==='chute'){
g.fillStyle='#ff7c4d';g.beginPath();g.moveTo(w*.22,0);g.lineTo(w*.78,0);g.lineTo(w*.92,h);g.lineTo(w*.08,h);g.closePath();g.fill()
g.fillStyle='#f6f8fb';g.fillRect(w*.14,h*.62,w*.72,h*.38)
g.strokeStyle='#24384e';g.lineWidth=Math.max(1,c*.06);g.strokeRect(w*.14,h*.62,w*.72,h*.38)
}else if(id==='drill_s'||id==='drill_l'){
g.fillStyle='#2b3f56';g.fillRect(w*.04,0,w*.92,h*.72)
g.fillStyle='#4d6b88';g.fillRect(w*.14,h*.12,w*.72,h*.45)
g.fillStyle=id==='drill_l'?'#ffae45':'#54e2b8';g.fillRect(w*.14,h*.54,w*.72,h*.14)
g.fillStyle='#c5d5e6';g.beginPath();g.moveTo(w*.32,h*.72);g.lineTo(w*.68,h*.72);g.lineTo(w*.5,h*1.05);g.closePath();g.fill()
if(opts.drill){let j=Math.sin(performance.now()*.09)*c*.12;g.fillStyle='#ffe484';g.fillRect(w*.45+j,h*1.02,c*.25,c*.25)}
}else if(id==='legs'){
let left=(opts.gx??0)<0
g.fillStyle='#3a516a';g.fillRect(left?w*.55:w*.05,h*.06,w*.4,h*.84)
g.strokeStyle='#ffd478';g.lineWidth=Math.max(1.8,c*.18);g.lineCap='round'
g.beginPath();g.moveTo(left?w*.72:w*.28,h*.22);g.lineTo(left?-w*.55:w*1.55,h*1.04);g.stroke()
g.fillStyle='#9eb5cc';g.fillRect(left?-w*.72:w*1.38,h*1.0,w*.34,h*.1)
}else if(d.cat==='tanks'){
let gr=g.createLinearGradient(0,0,w,0)
gr.addColorStop(0,'#c6d3e1');gr.addColorStop(.35,'#f4f8fd');gr.addColorStop(.75,'#dde6f1');gr.addColorStop(1,'#9fb1c6')
g.fillStyle=gr;g.fillRect(0,0,w,h)
g.fillStyle='#2a4058';g.fillRect(0,0,w,Math.max(2,c*.13));g.fillRect(0,h-Math.max(2,c*.13),w,Math.max(2,c*.13))
if(id==='t_hd'||id==='t_xl'){
g.fillStyle='#1f3044';g.fillRect(w*.12,h*.14,w*.14,h*.72);g.fillRect(w*.74,h*.14,w*.14,h*.72)
g.fillStyle='#ff9a48';g.fillRect(0,h*.45,w,Math.max(2,c*.14))}
else if(id==='t_md'){g.fillStyle='#476482';g.fillRect(0,h*.48,w,Math.max(2,c*.12))}
g.strokeStyle='#24374c';g.lineWidth=Math.max(1,c*.05);g.strokeRect(0,0,w,h)
}else if(d.cat==='engines'){
if(opts.burn>.01){
let fl=(h*.95+opts.burn*h*1.65+Math.sin(performance.now()*.07)*c*.35)
let drawPlume=(nx,nw)=>{
g.fillStyle='#ff9438';g.beginPath();g.moveTo(nx-nw,h);g.lineTo(nx,h+fl);g.lineTo(nx+nw,h);g.fill()
g.fillStyle='#fff6c8';g.beginPath();g.moveTo(nx-nw*.48,h);g.lineTo(nx,h+fl*.58);g.lineTo(nx+nw*.48,h);g.fill()}
if(id==='e_heavy'){drawPlume(w*.3,w*.18);drawPlume(w*.7,w*.18)}
else drawPlume(w*.5,w*.26)}
g.fillStyle='#2b3f54';g.fillRect(w*.08,0,w*.84,h*.28)
let drawBell=(bx,bw,bh)=>{
g.fillStyle='#7289a4';g.beginPath();g.moveTo(bx-bw*.32,h*.24);g.lineTo(bx+bw*.32,h*.24);g.lineTo(bx+bw*.5,bh);g.lineTo(bx-bw*.5,bh);g.closePath();g.fill()
g.strokeStyle='#1f2e3e';g.lineWidth=Math.max(1,c*.05);g.stroke()
g.fillStyle='#495f78';g.fillRect(bx-bw*.45,bh-Math.max(2,h*.1),bw*.9,Math.max(2,h*.1))}
if(id==='e_heavy'){drawBell(w*.3,w*.4,h);drawBell(w*.7,w*.4,h)}
else drawBell(w*.5,w*(id==='e_tiny'?.52:.72),h)
}else if(id==='sep_2'||id==='sep_4'){
g.fillStyle='#243344';g.fillRect(0,0,w,h)
g.fillStyle='#ffbd4a';let n=Math.max(2,Math.round(d.w*1.5))
for(let i=0;i<n;i+=2)g.fillRect(w*i/n,h*.2,w/n,h*.6)
g.strokeStyle='#637f9c';g.lineWidth=Math.max(1,c*.05);g.strokeRect(0,0,w,h)
}else if(id==='sep_r'){
g.fillStyle='#5c7692';g.fillRect(w*.15,h*.15,w*.7,h*.18);g.fillRect(w*.15,h*.67,w*.7,h*.18)
g.fillStyle='#ffbd4a';g.fillRect(w*.28,h*.36,w*.44,h*.28)
}else if(id==='cone'){
let gr=g.createLinearGradient(0,0,w,0)
gr.addColorStop(0,'#cfdbe8');gr.addColorStop(.45,'#f7faff');gr.addColorStop(1,'#9db0c5')
g.fillStyle=gr;g.beginPath();g.moveTo(w*.5,0);g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill()
g.fillStyle='#ff7c4d';g.beginPath();g.moveTo(w*.5,0);g.lineTo(w*.68,h*.38);g.lineTo(w*.32,h*.38);g.closePath();g.fill()}
g.restore()}

function drawBlueprintRocket(g,parts,cellPx,opts={}){
if(!parts||!parts.length)return
let P=E.partById||{},minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9,chutePt=null
for(let item of parts){
let def=P[item[0]];if(!def)continue
minX=Math.min(minX,item[1]);maxX=Math.max(maxX,item[1]+def.w)
minY=Math.min(minY,item[2]);maxY=Math.max(maxY,item[2]+def.h)
if(item[0]==='chute')chutePt=item}
let cx=(minX+maxX)/2,cy=(minY+maxY)/2
if(opts.heat>.04){
let hb=Math.max(3,(maxY-cy)*cellPx),rw=Math.max(16,(maxX-minX)*cellPx*.9)
let gr=g.createRadialGradient(0,hb,2,0,hb+6,rw*1.2)
gr.addColorStop(0,'rgba(255,235,140,'+(.9*opts.heat)+')');gr.addColorStop(.5,'rgba(255,110,40,'+(.65*opts.heat)+')');gr.addColorStop(1,'rgba(255,60,20,0)')
g.fillStyle=gr;g.beginPath();g.arc(0,hb+2,rw*1.2,0,tau);g.fill()}
if(opts.chute===2){
let ay=((chutePt?chutePt[2]:minY)-cy)*cellPx
let cw=Math.max(26,cellPx*4.2)
g.strokeStyle='#d6e6ff';g.lineWidth=1.4
for(let sx of [-cw*.9,-cw*.35,cw*.35,cw*.9]){g.beginPath();g.moveTo(0,ay+cellPx*.2);g.lineTo(sx,ay-cw*1.05);g.stroke()}
g.fillStyle='#ff8a54';g.beginPath();g.arc(0,ay-cw*1.05,cw,Math.PI,0);g.fill()
g.fillStyle='#fff6e6';g.beginPath();g.arc(0,ay-cw*1.05,cw*.6,Math.PI,0);g.fill()}
let burnSet=opts.burnKeys||null
for(let item of parts){
let [id,gx,gy]=item,def=P[id];if(!def)continue
let k=id+':'+gx+':'+gy
let b=opts.burn>0.01&&(burnSet?burnSet.has(k):def.cat==='engines')?opts.burn:0
drawSfsPart(g,id,(gx-cx)*cellPx,(gy-cy)*cellPx,cellPx,{gx,burn:b,drill:opts.drill})}
}

let sfsCat='base',sfsSel='pod',sfsSym=true,sfsZoom=1,sfsPan={x:0,y:0},sfsDrag=null,sfsHover=null

function spaceProgram(sandbox=false){
sandbox=sandbox===true
if(!sandbox&&(!own()||currentCell.r<0)){mine();return}
let t=sandbox?testFlightTown:cur(),m=t.mission,site=sandbox?0:t.lots.findIndex(b=>b[0]===29)
flightPage=null
if(!sandbox&&site<0){
let net=E.network(t),n=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&!t.zones[i])
box('Лунная программа','<p>'+nameOf(id)+' · '+t.cash+' ◈</p><p>Построй космоцентр, собери многоступенчатую ракету на сетке чертежа и выведи корабль на орбиту Земли, а затем к Луне. Центру нужны дорога и 5 единиц энергии. Содержание 6 ◈/день.</p>')
if(n>=0)btn(dlg,'Построить на участке № '+(n+1)+' · '+E.price(t,29,0)+' ◈',async()=>{if(await act('build',n,29))spaceProgram()},'action')
else btn(dlg,'Провести дорогу',planMenu)
btn(dlg,'🧪 Тестовый полёт и сборка (бесплатно)',()=>spaceProgram(true),'action')
btn(dlg,'Выбрать участок на карте',()=>{dlg.close();travel(id,250);note('Выбери свободный участок и космический центр в списке')});return}
let phase=m?.phase,live=m&&!['done','lost'].includes(phase),level=t.lots[site]?.[1]||1
vabCfg=E.normalizeConfig(t.craft||(sandbox&&E.rocketPresets?.[0]?.cfg)||[1,1,0])
box(sandbox?(live?'🧪 Тест: '+flightTitles[phase]:'🧪 Полигон (SFS) · Сборка и полёт на Луну'):(live?flightTitles[phase]:'Цех сборки (SFS) · '+nameOf(id)),'<div id=spaceDeck></div>')
let deck=$('#spaceDeck'),cmd=async(n,k)=>{
if(sandbox){
let sm=testFlightTown.mission
if(n==='mine'&&sm&&sm.phase==='landed'){sm.phase='drill';sm.sub='drill';sm.ore=k;sm.age=0;sm.progress=0;spaceProgram(true)}
else if(n==='return'&&sm&&sm.phase==='loaded'){Space.launchReturn(sm);spaceProgram(true)}
else if(n==='abort'){testFlightTown.mission=null;spaceProgram(true)}
return}
if(await act('expedition',n,k))spaceProgram(false)}
flightPage={id:sandbox?-1:id,phase,sandbox}
if(!live){
deck.innerHTML=`<div id=sfsWrap>
<div id=sfsPalette><div id=sfsCats></div><div id=sfsPartList></div></div>
<div id=sfsMain>
<div id=sfsTopBar></div>
<div id=sfsGridWrap><canvas id=vabCanvas></canvas><div id=sfsStagesPop></div><div id=sfsHint>Клик/перенос детали на сетку · Перетащи в сторону или ПКМ — удалить · Колесо — зум</div></div>
<div id=sfsBottomBar><div id=sfsMetrics></div><div id=sfsWarn></div><div id=sfsActions></div></div>
</div></div>`

const CATS=[['base','Основа'],['tanks','Баки'],['engines','Двиг.'],['stages','Ступени']]
let catsEl=$('#sfsCats'),listEl=$('#sfsPartList'),topEl=$('#sfsTopBar'),vCanvas=$('#vabCanvas'),gridWrap=$('#sfsGridWrap')
let bp=vabCfg.bp.map(p=>[p[0],p[1],p[2]]),P=E.partById,selectedIdx=-1
let mirrorX=(id,gx)=>-(gx+P[id].w)
let gridOrigin=(w,h)=>{let cell=Math.round(clamp(Math.min(w,h)/28,14,24)*sfsZoom);return {cell,ox:w*.5+sfsPan.x,oy:h*.24+sfsPan.y}}
let pxToGrid=(clientX,clientY,id)=>{
let r=vCanvas.getBoundingClientRect(),def=P[id]||{w:2,h:2}
let {cell,ox,oy}=gridOrigin(r.width,r.height)
let gx=Math.round((clientX-r.left-ox)/cell-def.w*.5)
let gy=Math.round((clientY-r.top-oy)/cell-def.h*.5)
return {gx:Math.max(-10,Math.min(10-def.w,gx)),gy:Math.max(-10,Math.min(26-def.h,gy)),inside:clientX>=r.left&&clientX<=r.right&&clientY>=r.top&&clientY<=r.bottom}}
let overlaps=(arr,id,gx,gy)=>{
let d=P[id];if(!d)return true
for(let item of arr){let o=P[item[0]];if(!o)continue;if(gx<item[1]+o.w&&gx+d.w>item[1]&&gy<item[2]+o.h&&gy+d.h>item[2])return true}
return false}

function paintVabGrid(){
let r=vCanvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
let w=Math.max(240,Math.round(r.width)),h=Math.max(240,Math.round(r.height))
if(vCanvas.width!==w*dpr||vCanvas.height!==h*dpr){vCanvas.width=w*dpr;vCanvas.height=h*dpr}
let g=vCanvas.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0)
g.fillStyle='#081326';g.fillRect(0,0,w,h)
let {cell,ox,oy}=gridOrigin(w,h)
g.strokeStyle='rgba(110,185,245,.09)';g.lineWidth=1
let minC=Math.floor(-ox/cell)-1,maxC=Math.ceil((w-ox)/cell)+1
let minR=Math.floor(-oy/cell)-1,maxR=Math.ceil((h-oy)/cell)+1
for(let cx=minC;cx<=maxC;cx++){
let x=ox+cx*cell;g.strokeStyle=cx===0?'rgba(98,229,180,.38)':(cx%2===0?'rgba(110,185,245,.14)':'rgba(110,185,245,.06)')
g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
for(let ry=minR;ry<=maxR;ry++){
let y=oy+ry*cell;g.strokeStyle=ry%2===0?'rgba(110,185,245,.14)':'rgba(110,185,245,.06)'
g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
let maxPartY=bp.reduce((mx,p)=>Math.max(mx,p[2]+(P[p[0]]?.h||1)),12)
let padY=oy+(Math.max(14,maxPartY))*cell
g.fillStyle='#1b3652';g.fillRect(ox-7*cell,padY,14*cell,cell*.55)
g.fillStyle='#2a5074';g.fillRect(ox-6.5*cell,padY,13*cell,3)

let d=E.compileBlueprint({bp})
let discSet=new Set(d.disconnectedIdx||[]),ovSet=new Set(d.overlapIdx||[])
bp.forEach((item,idx)=>{
let [id,gx,gy]=item,def=P[id];if(!def)return
let x=ox+gx*cell,y=oy+gy*cell
drawSfsPart(g,id,x,y,cell,{gx})
if(discSet.has(idx)||ovSet.has(idx)){
g.strokeStyle='#ff6b6b';g.lineWidth=2;g.strokeRect(x+1,y+1,def.w*cell-2,def.h*cell-2)}
else if(idx===selectedIdx){
g.strokeStyle='#62e5b4';g.lineWidth=2;g.strokeRect(x+1,y+1,def.w*cell-2,def.h*cell-2)}})

if(sfsHover){
let {id,gx,gy}=sfsHover,def=P[id]
if(def){
let mx=mirrorX(id,gx),doMir=sfsSym&&mx!==gx
let bad=overlaps(bp,id,gx,gy)||(doMir&&overlaps(bp,id,mx,gy))
let drawGhost=(tx)=>{
g.save();g.globalAlpha=.68;drawSfsPart(g,id,ox+tx*cell,oy+gy*cell,cell,{gx:tx});g.restore()
g.strokeStyle=bad?'#ff6565':'#62e5b4';g.lineWidth=2;g.setLineDash([4,3])
g.strokeRect(ox+tx*cell,oy+gy*cell,def.w*cell,def.h*cell);g.setLineDash([])}
drawGhost(gx);if(doMir)drawGhost(mx)}}}

function renderPalette(){
catsEl.innerHTML=''
for(let [cid,cname] of CATS){
let b=document.createElement('button');b.className='catBtn'+(sfsCat===cid?' on':'');b.textContent=cname
b.onclick=()=>{sfsCat=cid;renderPalette()};catsEl.append(b)}
listEl.innerHTML=''
for(let part of E.sfsParts.filter(p=>p.cat===sfsCat)){
let card=document.createElement('div');card.className='partCard'+(sfsSel===part.id?' sel':'')
let cv=document.createElement('canvas');cv.width=72;cv.height=72
let cg=cv.getContext('2d');cg.scale(2,2)
let sc=Math.min(28/Math.max(part.w,part.h),12)
drawSfsPart(cg,part.id,18-part.w*sc/2,18-part.h*sc/2,sc,{gx:-1})
let info=document.createElement('div');info.className='partInfo'
let stat=part.thrust?part.thrust+' кН':part.fuel?part.fuel+' т':part.capacity?'Бур '+part.capacity:part.dry+' т'
info.innerHTML='<strong><span>'+part.name+'</span><span>'+part.cost+' ◈</span></strong><div>'+part.w+'×'+part.h+' · '+stat+' · '+part.desc+'</div>'
card.append(cv,info)
card.onpointerdown=ev=>{
if(ev.button!==0)return
sfsSel=part.id;renderPalette()
sfsDrag={mode:'new',id:part.id,sx:ev.clientX,sy:ev.clientY,moved:false}}
listEl.append(card)}}

function renderTopBar(){
topEl.innerHTML=''
for(let pr of E.rocketPresets){
let pd=E.design(pr.cfg)
btn(topEl,pr.name+' ('+Math.round(pd.totalDv)+' м/с)',()=>{bp=E.normalizeConfig(pr.cfg).bp.map(p=>[p[0],p[1],p[2]]);selectedIdx=-1;sfsPan={x:0,y:0};syncAll()})
}
let symB=btn(topEl,'⇄ Симметрия',()=>{sfsSym=!sfsSym;renderTopBar()},'pill'+(sfsSym?' on':''))
symB.title='Зеркальное добавление и удаление относительно центральной оси'
btn(topEl,'Автопилот: '+(launchAuto?'ВКЛ':'РУЧН.'),()=>{launchAuto=!launchAuto;renderTopBar()},'pill'+(launchAuto?' on':''))
btn(topEl,'Очистить',()=>{bp=[['pod',-1,0]];selectedIdx=-1;sfsPan={x:0,y:0};syncAll()},'pill')
btn(topEl,'−',()=>{sfsZoom=Math.max(.65,+(sfsZoom-.15).toFixed(2));paintVabGrid()},'pill')
btn(topEl,'+',()=>{sfsZoom=Math.min(2.1,+(sfsZoom+.15).toFixed(2));paintVabGrid()},'pill')}

function syncAll(){
vabCfg={bp:bp.map(p=>[p[0],p[1],p[2]])}
let d=E.compileBlueprint(vabCfg)
let pop=$('#sfsStagesPop');pop.innerHTML=''
for(let st of d.stages){
pop.insertAdjacentHTML('beforeend','<div class=stageChip><b>'+st.name+' · '+Math.round(st.dv)+' м/с</b><br>'+st.m0.toFixed(1)+'т · Топл '+st.fuel.toFixed(1)+'т · TWR '+st.twrEarth.toFixed(2)+'</div>')}
let dvPct=Math.min(100,d.totalDv/8000*100)
$('#sfsMetrics').innerHTML=
'<div class=mPill><span>Цена</span><b>'+d.cost+' ◈</b></div>'+
'<div class=mPill><span>Масса</span><b>'+d.totalMass.toFixed(1)+' т</b></div>'+
'<div class=mPill><span>Тяга / TWR</span><b style="color:'+(d.liftoffTwr>=1.01?'#8ef2cc':'#ff7d7d')+'">'+d.force+' кН · '+d.liftoffTwr.toFixed(2)+'</b></div>'+
'<div class=mPill><span>Δv ('+d.stages.length+' ст.)</span><b>'+Math.round(d.totalDv)+' м/с</b><div class=dvBar><div class=dvFill style="width:'+dvPct+'%"></div></div></div>'+
'<div class=mPill><span>Бур</span><b>'+(d.capacity?d.capacity+' ед.':'Нет')+'</b></div>'
let warnEl=$('#sfsWarn')
if(!d.valid){warnEl.style.color='#ff7d7d';warnEl.textContent='⚠ '+d.error}
else if(d.warnings.length){warnEl.style.color='#ffb86b';warnEl.textContent='! '+d.warnings[0]}
else if(m){warnEl.style.color='#9df5da';warnEl.textContent=phase==='done'?'✓ Прошлый рейс: +'+m.cargo+' ед.':'Прошлый: '+m.reason}
else{warnEl.style.color='#8eeec9';warnEl.textContent='✓ Чертёж готов к старту (НОО ~2150 · Луна ~3300 · Возврат 4200+ м/с)'}
let actEl=$('#sfsActions');actEl.innerHTML=''
if(sandbox){
let launchBtn=btn(actEl,'🚀 Тестовый запуск · Бесплатно',()=>{let d2=E.design(vabCfg);if(!d2.valid||d2.liftoffTwr<1.01)return note(d2.error||'TWR < 1.01');testFlightTown.craft=d2.cfg;testFlightTown.mission=Space.createMission(d2.cfg,launchAuto);spaceProgram(true)},'action')
launchBtn.disabled=!d.valid||d.liftoffTwr<1.01
}else{
for(let k of [0,1])if(t.minerals?.[k])btn(actEl,(k?'Кристаллы':'Руда')+' ×'+t.minerals[k]+' → '+(t.minerals[k]*(k?14:55))+(k?' очк':' ◈'),()=>cmd('use',k),'pill')
btn(actEl,'Космоцентр ↗',()=>{dlg.close();if(!current())district(currentCell);let pt=globalPoint(currentCell,current().lots[site].v);fly(pt,610)},'pill')
let launchBtn=btn(actEl,'🚀 Запуск · '+d.cost+' ◈',async()=>{if(await act('expedition','assemble',vabCfg))await cmd('start',{auto:launchAuto})},'action')
launchBtn.disabled=!d.valid||t.cash<d.cost}
paintVabGrid()}

function hitPartAt(clientX,clientY){
let r=vCanvas.getBoundingClientRect(),{cell,ox,oy}=gridOrigin(r.width,r.height)
let gx=(clientX-r.left-ox)/cell,gy=(clientY-r.top-oy)/cell
for(let i=bp.length-1;i>=0;i--){
let [id,px,py]=bp[i],def=P[id];if(!def)continue
if(gx>=px&&gx<=px+def.w&&gy>=py&&gy<=py+def.h)return i}
return -1}

function removeWithSym(idx){
let item=bp[idx];if(!item)return
let [id,gx,gy]=item,mx=mirrorX(id,gx)
bp=bp.filter((p,i)=>i!==idx&&!(sfsSym&&mx!==gx&&p[0]===id&&p[1]===mx&&p[2]===gy))}

vCanvas.onpointerdown=ev=>{
if(ev.button===2){
ev.preventDefault();let hit=hitPartAt(ev.clientX,ev.clientY)
if(hit>=0&&!(bp[hit][0]==='pod'&&bp.filter(x=>x[0]==='pod').length===1)){removeWithSym(hit);selectedIdx=-1;syncAll()}
return}
if(ev.button!==0)return
let hit=hitPartAt(ev.clientX,ev.clientY)
if(hit>=0){
selectedIdx=hit;let orig=[...bp[hit]],mx=mirrorX(orig[0],orig[1])
let pairIdx=sfsSym&&mx!==orig[1]?bp.findIndex((p,i)=>i!==hit&&p[0]===orig[0]&&p[1]===mx&&p[2]===orig[2]):-1
let backup=bp.map(p=>[...p])
bp=bp.filter((_,i)=>i!==hit&&i!==pairIdx)
sfsDrag={mode:'move',id:orig[0],backup,sx:ev.clientX,sy:ev.clientY,moved:false,orig}
sfsHover={id:orig[0],gx:orig[1],gy:orig[2]}
paintVabGrid()
}else{
sfsDrag={mode:'panOrPlace',sx:ev.clientX,sy:ev.clientY,panX:sfsPan.x,panY:sfsPan.y,moved:false}}}

vCanvas.oncontextmenu=ev=>ev.preventDefault()
vCanvas.onwheel=ev=>{ev.preventDefault();sfsZoom=clamp(+(sfsZoom+(ev.deltaY<0?.12:-.12)).toFixed(2),.65,2.1);paintVabGrid()}

let onMove=ev=>{
if(!$('#vabCanvas'))return
if(!sfsDrag){
let pos=pxToGrid(ev.clientX,ev.clientY,sfsSel)
if(pos.inside&&hitPartAt(ev.clientX,ev.clientY)<0){sfsHover={id:sfsSel,gx:pos.gx,gy:pos.gy};paintVabGrid()}
else if(sfsHover){sfsHover=null;paintVabGrid()}
return}
let dist=Math.hypot(ev.clientX-sfsDrag.sx,ev.clientY-sfsDrag.sy)
if(dist>5)sfsDrag.moved=true
if(sfsDrag.mode==='panOrPlace'){
if(sfsDrag.moved){sfsPan.x=sfsDrag.panX+(ev.clientX-sfsDrag.sx);sfsPan.y=sfsDrag.panY+(ev.clientY-sfsDrag.sy);sfsHover=null;paintVabGrid()}
}else{
let pos=pxToGrid(ev.clientX,ev.clientY,sfsDrag.id)
sfsHover=pos.inside?{id:sfsDrag.id,gx:pos.gx,gy:pos.gy}:null
paintVabGrid()}}

let onUp=ev=>{
if(!sfsDrag)return
let dr=sfsDrag;sfsDrag=null
if(dr.mode==='new'||dr.mode==='move'){
let pos=pxToGrid(ev.clientX,ev.clientY,dr.id),def=P[dr.id]
if(!pos.inside){
if(dr.mode==='move'&&dr.orig[0]==='pod'&&bp.every(x=>x[0]!=='pod'))bp=dr.backup
sfsHover=null;syncAll();return}
if(dr.mode==='new'&&!dr.moved){sfsHover=null;paintVabGrid();return}
let mx=mirrorX(dr.id,pos.gx),doMir=sfsSym&&mx!==pos.gx&&!(dr.id==='pod')
if(!overlaps(bp,dr.id,pos.gx,pos.gy)&&(!doMir||!overlaps(bp,dr.id,mx,pos.gy))){
bp.push([dr.id,pos.gx,pos.gy])
if(doMir)bp.push([dr.id,mx,pos.gy])
}else if(dr.mode==='move'){bp=dr.backup}
sfsHover=null;selectedIdx=bp.length-1;syncAll()
}else if(dr.mode==='panOrPlace'&&!dr.moved){
let pos=pxToGrid(ev.clientX,ev.clientY,sfsSel)
if(pos.inside){
let mx=mirrorX(sfsSel,pos.gx),doMir=sfsSym&&mx!==pos.gx&&sfsSel!=='pod'
if(!overlaps(bp,sfsSel,pos.gx,pos.gy)&&(!doMir||!overlaps(bp,sfsSel,mx,pos.gy))){
bp.push([sfsSel,pos.gx,pos.gy]);if(doMir)bp.push([sfsSel,mx,pos.gy]);selectedIdx=bp.length-1;syncAll()}}}}

window.addEventListener('pointermove',onMove)
window.addEventListener('pointerup',onUp)
let ro=new ResizeObserver(()=>{if($('#vabCanvas'))paintVabGrid()});ro.observe(gridWrap)
let oldClose=dlg.onclose
dlg.onclose=()=>{window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);ro.disconnect();if(oldClose)oldClose()}

renderPalette();renderTopBar();syncAll();requestAnimationFrame(paintVabGrid);return}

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
let ab=btn(topRight,'✕',()=>{if(sandbox){testFlightTown.mission=null;spaceProgram(true);return}flightPage=null;box('Прервать экспедицию?','<p>Корабль и груз будут потеряны.</p>');btn(dlg,'Продолжить',spaceProgram,'action');btn(dlg,'Списать корабль',()=>cmd('abort'))},'pillBtn danger');ab.title='Прервать миссию'}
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
$('#engBtn').onclick=()=>{let cm=activeMission();if(cm)pilotCmd({throttle:(cm.throttle||0)>.02?0:1})}
$('#stageBtn').onclick=()=>{let cm=activeMission();if(!cm)return;if(cm.sub==='pad'&&(cm.throttle||0)<=0)pilotCmd({throttle:1});else pilotCmd({stage:true})}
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
let alt=Math.max(0,m.height||0),P=E.partById||{}
if(m.body==='earth'&&alt<30000){
let atmo=Math.max(0,1-alt/28000)
let sg=g.createLinearGradient(0,0,0,h)
sg.addColorStop(0,'rgba(24,84,148,'+(atmo*.55)+')');sg.addColorStop(1,'rgba(72,162,216,'+(atmo*.88)+')')
g.fillStyle=sg;g.fillRect(0,0,w,h)}
let visibleParts=[...(m.payloadParts||[]),...m.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]
if(!visibleParts.length){let d=E.design(m.cfg);visibleParts=[...d.payloadParts,...d.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]}
let cellPx=Math.max(3.8,6.2*shipZoom)
let minY=1e9,maxY=-1e9
for(let it of visibleParts){let def=P[it[0]];if(def){minY=Math.min(minY,it[2]);maxY=Math.max(maxY,it[2]+def.h)}}
if(!isFinite(minY)){minY=0;maxY=10}
let halfHpx=(maxY-minY)*.5*cellPx
let radAng=Math.atan2(m.y,m.x),shipX=w*.5,shipY=h*.46
if(alt<1200){
let pxPerM=1.45*shipZoom,gY=shipY+halfHpx+alt*pxPerM
if(gY<h+40){
g.fillStyle=m.body==='moon'?'#5c677b':'#1d5948';g.fillRect(0,gY,w,h-gY+40)
g.fillStyle=m.body==='moon'?'#7d8aa0':'#2b7a62';g.fillRect(0,gY,w,6)
if(m.body==='earth'&&alt<700){
g.fillStyle='#2a4766';g.fillRect(shipX-68*shipZoom,gY-8*shipZoom,136*shipZoom,8*shipZoom)
g.fillStyle='#1f354e';g.fillRect(shipX-60*shipZoom,gY-140*shipZoom,9*shipZoom,132*shipZoom)}}
}else{
let frac=Math.max(0,Math.min(1,alt/(b.r*1.6)))
let minLimbR=Math.max(w*.58,h*.68)*shipZoom
let visR=Math.max(240,minLimbR*(3.8-2.9*Math.pow(frac,.42)))
let limbGap=halfHpx+22+Math.pow(frac,.68)*Math.min(h*.32,200)*shipZoom
let cy=shipY+limbGap+visR
if(m.body==='earth'){
let atmRim=Math.max(26,visR*.06)
let ag=g.createRadialGradient(shipX,cy,visR,shipX,cy,visR+atmRim)
ag.addColorStop(0,'rgba(98,194,255,.55)');ag.addColorStop(1,'rgba(34,110,196,0)')
g.fillStyle=ag;g.beginPath();g.arc(shipX,cy,visR+atmRim,0,tau);g.fill()}
g.fillStyle=m.body==='moon'?'#737f94':'#1a6e91';g.beginPath();g.arc(shipX,cy,visR,0,tau);g.fill()
g.strokeStyle=m.body==='moon'?'#bac6da':'#73e5ff';g.lineWidth=2;g.stroke()
if(m.body==='moon'){
g.fillStyle='rgba(44,52,68,.35)'
for(let cr of [[-.18,.04,.07],[.09,.08,.055],[-.04,.13,.09],[.22,.05,.05]]){
g.beginPath();g.arc(shipX+cr[0]*visR,cy-visR*(1-cr[1]),visR*cr[2],0,tau);g.fill()}}}
let burnKeys=new Set()
let curSt=m.stages[m.stageIdx],nextSt=m.stages[m.stageIdx+1]
for(let it of (curSt?.parts||[]))burnKeys.add(it[0]+':'+it[1]+':'+it[2])
if(curSt?.boosters>0&&nextSt)for(let it of (nextSt.parts||[]))burnKeys.add(it[0]+':'+it[1]+':'+it[2])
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
drawBlueprintRocket(g,visibleParts,cellPx,{burn:m.burn||0,burnKeys,heat:m.heat||0,chute:m.chute||0,drill:m.phase==='drill'})
g.restore()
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
let m=activeMission();if(!m||!['out','back'].includes(m.phase))return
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
let m=activeMission()
if(m&&['out','back'].includes(m.phase))pilotCmd({throttle:Math.max(0,Math.min(1,(m.throttle||0)+holdThr*dt*.75))})}
if(Space.flightLive(testFlightTown.mission)){
Space.runFlights({towns:[testFlightTown]},dt*Math.max(1,rate))}
let moving=Object.values(s.towns).some(t=>E.flightLive(t.mission))
if(moving&&!online){
let changed=E.runFlights(s,dt*rate)
if(changed||ms-lastSave>1500){lastSave=ms;try{localStorage.setItem(key,JSON.stringify(s))}catch{}if(changed)panel()}}
if(!dlg.open||!$('#spaceDeck')||!flightPage)return
if(flightPage.sandbox){
let m=testFlightTown.mission
if(m?.phase!==flightPage.phase){spaceProgram(true);return}
if(m&&!['done','lost'].includes(m.phase)){syncFlightControls(m);paintFlightDeck(m)}
return}
let t=s.towns[flightPage.id],m=t?.mission
if(!t||id!==flightPage.id)return
if(online&&E.flightLive(m)&&!lock&&ms-lastContact>360){lastContact=ms;send()}
if(m?.phase!==flightPage.phase){spaceProgram();return}
if(m&&!['done','lost'].includes(m.phase)){syncFlightControls(m);paintFlightDeck(m)}}
