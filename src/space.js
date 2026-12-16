const Space=(()=>{
const G0=9.81,tau=Math.PI*2
const EARTH={name:'Земля',r:315000,mu:9.724e11,atm:30000,scaleH:5500,rho0:1.225}
const MOON={name:'Луна',orbitR:2400000,r:75000,mu:9.1125e9,soi:370000,omega:-Math.sqrt(9.724e11/Math.pow(2400000,3)),phase0:-.72}
const earthBody={x:0,y:0,vx:0,vy:0,r:EARTH.r,mu:EARTH.mu,atm:EARTH.atm}
function lunarBody(t=0){
let a=MOON.phase0+t*MOON.omega,v=MOON.omega*MOON.orbitR
return {x:MOON.orbitR*Math.cos(a),y:MOON.orbitR*Math.sin(a),vx:-v*Math.sin(a),vy:v*Math.cos(a),r:MOON.r,mu:MOON.mu,soi:MOON.soi,angle:a}}

const PARTS={
s1Tanks:[
{name:'СТ-20 (лёгкий)',fuel:20,dry:2.6,cost:20,h:18},
{name:'СТ-36 (средний)',fuel:36,dry:4.5,cost:35,h:26},
{name:'СТ-58 (тяжёлый)',fuel:58,dry:6.9,cost:55,h:34}],
s1Engines:[
{name:'РД «Сокол» (560 кН)',thrust:560,isp:295,dry:2.4,cost:25},
{name:'РД «Буран» (1020 кН)',thrust:1020,isp:300,dry:3.8,cost:45},
{name:'РД «Атлант» (1650 кН)',thrust:1650,isp:305,dry:5.6,cost:70}],
boosters:[
{name:'Без ускорителей',fuel:0,dry:0,thrust:0,isp:280,cost:0,count:0},
{name:'2× Ускоритель (380 кН)',fuel:12,dry:2.0,thrust:380,isp:280,cost:35,count:2},
{name:'4× Ускоритель (760 кН)',fuel:24,dry:4.0,thrust:760,isp:280,cost:65,count:4}],
s2Tanks:[
{name:'ОРБ-6 (6.5 т)',fuel:6.5,dry:1.0,cost:18,h:12},
{name:'ОРБ-12 (12 т)',fuel:12,dry:1.75,cost:30,h:17},
{name:'ОРБ-20 (20 т)',fuel:20,dry:2.7,cost:48,h:22}],
s2Engines:[
{name:'«Орбита» (120 кН)',thrust:120,isp:345,dry:.9,cost:20},
{name:'«Импульс» (220 кН)',thrust:220,isp:335,dry:1.4,cost:35},
{name:'«Титан-V» (350 кН)',thrust:350,isp:325,dry:2.1,cost:55}],
s3Tanks:[
{name:'Без 3-й ступени',fuel:0,dry:0,cost:0,h:0},
{name:'ЛМ-3 (3.2 т)',fuel:3.2,dry:.55,cost:16,h:8},
{name:'ЛМ-5 (5.4 т)',fuel:5.4,dry:.85,cost:28,h:11},
{name:'ЛМ-8 (8.5 т)',fuel:8.5,dry:1.25,cost:45,h:14}],
s3Engines:[
{name:'«Кроха» (24 кН)',thrust:24,isp:345,dry:.25,cost:14},
{name:'«Лунник» (45 кН)',thrust:45,isp:360,dry:.45,cost:26},
{name:'«Вектор-М» (75 кН)',thrust:75,isp:350,dry:.75,cost:45}],
drills:[
{name:'Лёгкий бур (6 ед.)',capacity:6,dry:.4,cost:20},
{name:'Геологобур (13 ед.)',capacity:13,dry:.9,cost:60},
{name:'Тяжёлый бур (20 ед.)',capacity:20,dry:1.5,cost:110}]
}

const PRESETS=[
{name:'Орбитальный тест',cfg:{s1:[0,0,0],s2:[0,0],s3:[0,0],drill:0}},
{name:'Лунный стандарт',cfg:{s1:[1,1,0],s2:[1,0],s3:[1,1],drill:0}},
{name:'Тяжёлый рудовоз',cfg:{s1:[2,2,1],s2:[2,1],s3:[3,2],drill:2}}
]

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const wrapPi=a=>{while(a>Math.PI)a-=tau;while(a<-Math.PI)a+=tau;return a}

function normalizeConfig(raw){
if(Array.isArray(raw)){
let e=clamp(Math.round(raw[0]??1),0,2),tk=clamp(Math.round(raw[1]??1),0,2),dr=clamp(Math.round(raw[2]??0),0,2)
return {s1:[tk,e,0],s2:[tk,Math.min(1,e)],s3:[tk+1,Math.min(2,e)],drill:dr}}
let c=raw&&typeof raw==='object'?raw:PRESETS[1].cfg
let g=(arr,i,max)=>clamp(Math.round(arr?.[i]??0),0,max)
return {
s1:[g(c.s1,0,2),g(c.s1,1,2),g(c.s1,2,2)],
s2:[g(c.s2,0,2),g(c.s2,1,2)],
s3:[g(c.s3,0,3),g(c.s3,1,2)],
drill:clamp(Math.round(c.drill??0),0,2)}}

function design(raw){
let cfg=normalizeConfig(raw)
let t1=PARTS.s1Tanks[cfg.s1[0]],e1=PARTS.s1Engines[cfg.s1[1]],b1=PARTS.boosters[cfg.s1[2]]
let t2=PARTS.s2Tanks[cfg.s2[0]],e2=PARTS.s2Engines[cfg.s2[1]]
let t3=PARTS.s3Tanks[cfg.s3[0]],e3=PARTS.s3Engines[cfg.s3[1]]
let dr=PARTS.drills[cfg.drill]
let payloadDry=2.2+dr.dry
let stages=[]
if(t3.fuel>0)stages.push({id:'s3',name:'3 · Лунный модуль',dry:t3.dry+e3.dry,fuel:t3.fuel,maxFuel:t3.fuel,thrust:e3.thrust,isp:e3.isp,boosters:0})
stages.push({id:'s2',name:'2 · Орбитальный блок',dry:t2.dry+e2.dry,fuel:t2.fuel,maxFuel:t2.fuel,thrust:e2.thrust,isp:e2.isp,boosters:0})
if(b1.fuel>0){
let mdot1=e1.thrust/(e1.isp*G0),mdotB=b1.thrust/(b1.isp*G0),tb=b1.fuel/mdotB
let coreUsed=Math.min(t1.fuel*.7,mdot1*tb),effThrust=e1.thrust+b1.thrust
let effIsp=effThrust/((mdot1+mdotB)*G0)
stages.push({id:'s1',name:'1Б · Первая ступень',dry:t1.dry+e1.dry,fuel:Math.max(.5,t1.fuel-coreUsed),maxFuel:Math.max(.5,t1.fuel-coreUsed),thrust:e1.thrust,isp:e1.isp,boosters:0})
stages.push({id:'s1b',name:'1А · Ускорители',dry:b1.dry,fuel:b1.fuel+coreUsed,maxFuel:b1.fuel+coreUsed,thrust:effThrust,isp:effIsp,boosters:b1.count})
}else{
stages.push({id:'s1',name:'1 · Первая ступень',dry:t1.dry+e1.dry,fuel:t1.fuel,maxFuel:t1.fuel,thrust:e1.thrust,isp:e1.isp,boosters:0})}
stages.reverse()
let upperMass=payloadDry,totalDv=0
for(let i=stages.length-1;i>=0;i--){
let st=stages[i],m0=upperMass+st.dry+st.fuel,mf=upperMass+st.dry
st.m0=m0;st.mf=mf;st.dv=st.isp*G0*Math.log(m0/mf)
st.twrEarth=st.thrust/(m0*9.80);st.twrMoon=st.thrust/(m0*1.62)
st.burnTime=st.fuel/(st.thrust/(st.isp*G0))
totalDv+=st.dv;upperMass=m0}
let cost=10+dr.cost+t1.cost+e1.cost+b1.cost+t2.cost+e2.cost+(t3.fuel>0?t3.cost+e3.cost:0)
let fuel=stages.reduce((n,s)=>n+s.fuel,0),dry=payloadDry+stages.reduce((n,s)=>n+s.dry,0)
return {cfg,cost,capacity:dr.capacity,payloadDry,stages,totalDv,totalMass:upperMass,liftoffTwr:stages[0].twrEarth,force:stages[0].thrust,fuel,dry}}

function orbitInfo(x,y,vx,vy,mu,bodyR){
let r=Math.hypot(x,y),v2=vx*vx+vy*vy,v=Math.sqrt(v2)
let h=x*vy-y*vx,vr=(x*vx+y*vy)/Math.max(1,r),vt=h/Math.max(1,r)
let dot=x*vx+y*vy,k=v2-mu/r
let ex=(k*x-dot*vx)/mu,ey=(k*y-dot*vy)/mu,e=Math.hypot(ex,ey)
let energy=v2/2-mu/r,a=Math.abs(energy)>1e-6?-mu/(2*energy):1e12
let p=h*h/mu,rp=p/(1+e),ra=e<1?p/(1-e):Infinity
let pe=rp-bodyR,ap=e<1?ra-bodyR:Infinity
let argP=Math.atan2(ey,ex),posAngle=Math.atan2(y,x),nu=wrapPi(posAngle-argP)
let period=e<1&&a>0?tau*Math.sqrt(Math.pow(a,3)/mu):Infinity
return {r,v,vr,vt,h,ex,ey,e,energy,a,p,rp,ra,pe,ap,argP,posAngle,nu,period}}

function conicPoints(orb,bodyR,maxR,steps=160){
if(!orb||orb.p<1)return []
let {e,p,argP}=orb,pts=[],limit=e<1?Math.PI:Math.acos(clamp((p/maxR-1)/Math.max(1e-5,e),-.999,1))*.98
for(let i=0;i<=steps;i++){
let nu=-limit+2*limit*i/steps,denom=1+e*Math.cos(nu)
if(denom<=1e-4)continue
let r=p/denom;if(r>maxR)continue
let ang=argP+nu;pts.push([r*Math.cos(ang),r*Math.sin(ang),r<=bodyR])}
return pts}

function predictEncounter(m){
if(m.body!=='earth')return null
let orb=orbitInfo(m.x,m.y,m.vx,m.vy,EARTH.mu,EARTH.r)
if(orb.ap<1100000&&orb.e<1)return {hit:false,dist:Infinity}
let x=m.x,y=m.y,vx=m.vx,vy=m.vy,t=m.time,maxT=Math.min(isFinite(orb.period)?orb.period*.85:12000,12000)
let best={hit:false,dist:Infinity,t,x,y,moonX:0,moonY:0},dt=30
function grav(px,py){let r2=px*px+py*py,f=-EARTH.mu/(r2*Math.sqrt(r2));return [px*f,py*f]}
for(let el=0;el<maxT;el+=dt){
let [ax1,ay1]=grav(x,y),vx2=vx+ax1*dt/2,vy2=vy+ay1*dt/2
let [ax2,ay2]=grav(x+vx*dt/2,y+vy*dt/2),vx3=vx+ax2*dt/2,vy3=vy+ay2*dt/2
let [ax3,ay3]=grav(x+vx2*dt/2,y+vy2*dt/2),vx4=vx+ax3*dt,vy4=vy+ay3*dt
let [ax4,ay4]=grav(x+vx3*dt,y+vy3*dt)
x+=dt/6*(vx+2*vx2+2*vx3+vx4);y+=dt/6*(vy+2*vy2+2*vy3+vy4)
vx+=dt/6*(ax1+2*ax2+2*ax3+ax4);vy+=dt/6*(ay1+2*ay2+2*ay3+ay4);t+=dt
let moon=lunarBody(t),d=Math.hypot(x-moon.x,y-moon.y)
if(d<best.dist){best={hit:d<=MOON.soi,dist:d,t,x,y,moonX:moon.x,moonY:moon.y}}
if(d<=MOON.soi){
let lo=orbitInfo(x-moon.x,y-moon.y,vx-moon.vx,vy-moon.vy,MOON.mu,MOON.r)
return {hit:true,dist:d,t,x,y,moonX:moon.x,moonY:moon.y,lunarOrbit:lo}}
if(Math.hypot(x,y)<EARTH.r)break}
return best}

function massOf(m){
let mass=m.payloadDry+(m.cargo||0)*.06
for(let i=m.stageIdx;i<m.stages.length;i++)mass+=m.stages[i].dry+m.stages[i].fuel
return mass}

function dvRemaining(m){
let upper=m.payloadDry+(m.cargo||0)*.06,dv=0
for(let i=m.stages.length-1;i>=m.stageIdx;i--){
let st=m.stages[i],m0=upper+st.dry+st.fuel,mf=upper+st.dry
if(st.fuel>1e-5)dv+=st.isp*G0*Math.log(m0/mf)
upper=m0}
return dv}

function stageRocket(m){
if(m.sub==='pad'||m.stageIdx>=m.stages.length-1)return false
m.stageIdx++;m.throttle=0;return true}

function createMission(raw,auto=true){
let d=design(raw)
return {
cfg:d.cfg,parts:[raw?.[0]??1,raw?.[1]??1,d.cfg.drill],
phase:'out',sub:'pad',body:'earth',
x:0,y:EARTH.r+.5,vx:0,vy:0,angle:Math.PI/2,
throttle:0,turn:0,sas:'off',auto:!!auto,warp:1,chute:0,
payloadDry:d.payloadDry,stages:d.stages.map(s=>({id:s.id,name:s.name,dry:s.dry,fuel:s.fuel,maxFuel:s.maxFuel,thrust:s.thrust,isp:s.isp,boosters:s.boosters})),
stageIdx:0,milestones:{liftoff:false,leo:false,tli:false,moonSoi:false,moonOrbit:false,landed:false,tei:false,reentry:false},
time:0,age:0,cargo:0,ore:0,progress:0,fuel:d.fuel,maxFuel:d.fuel,dvLeft:d.totalDv,
speed:0,height:0,burn:0,heat:0,path:[[0,EARTH.r+.5]],bank:0,encT:-1,enc:null}}

function setSub(m,sub){if(m.sub!==sub){m.sub=sub;if(['coast_moon','coast_earth'].includes(sub))m.encT=-1}}

function aimAngle(m,targetAngle,dt,rate=2.8){
let diff=wrapPi(targetAngle-m.angle),step=rate*dt
if(Math.abs(diff)<=step)m.angle=targetAngle
else m.angle=wrapPi(m.angle+Math.sign(diff)*step)}

function sasAngle(m){
let b=m.body==='moon'?MOON:EARTH,r=Math.hypot(m.x,m.y),v=Math.hypot(m.vx,m.vy)
if(m.sas==='prograde'&&v>.5)return Math.atan2(m.vy,m.vx)
if(m.sas==='retrograde'&&v>.5)return Math.atan2(-m.vy,-m.vx)
if(m.sas==='radial'&&r>1)return Math.atan2(m.y,m.x)
if(m.sas==='moon'&&m.body==='earth'){let moon=lunarBody(m.time);return Math.atan2(moon.y-m.y,moon.x-m.x)}
return null}

function stepAutopilot(m,dt){
if(!m.auto||!['out','back'].includes(m.phase))return
let st=m.stages[m.stageIdx]
if(st&&st.fuel<=1e-4&&m.stageIdx<m.stages.length-1){stageRocket(m);st=m.stages[m.stageIdx]}
let b=m.body==='moon'?MOON:EARTH,orb=orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r),h=orb.r-b.r
let radAngle=Math.atan2(m.y,m.x),tanAngle=radAngle+Math.PI/2,proAngle=orb.v>1?Math.atan2(m.vy,m.vx):radAngle
let mass=massOf(m),aMax=st&&st.fuel>1e-4?(st.thrust/mass):0
if(m.phase==='out'){
if(m.body==='earth'){
if(m.sub==='pad'){m.milestones.liftoff=true;setSub(m,'ascent');m.angle=radAngle;m.throttle=1;m.warp=1}
if(m.sub==='ascent'){
m.warp=1
let pitch=h<1200?0:clamp((h-1200)/25000,0,1)*(Math.PI/2)
aimAngle(m,radAngle-pitch,dt,3.5)
if(orb.ap>=52000&&h>26000){m.throttle=0;setSub(m,'circ')}
else m.throttle=1
return}
if(m.sub==='circ'){
aimAngle(m,proAngle,dt,4)
if(orb.pe>=39000){m.throttle=0;m.milestones.leo=true;m.warp=1;setSub(m,'leo');return}
if(h<32000&&orb.vr<0){m.throttle=1;m.warp=1;return}
let nearAp=orb.ap-h<3500||Math.abs(orb.vr)<180||(Math.abs(orb.nu)>2.5&&orb.vr<120)
if(nearAp){m.warp=1;m.throttle=orb.pe>30000?.45:1}
else{m.throttle=0;m.warp=h>31000?25:1}
return}
if(m.sub==='leo'){
m.throttle=0;aimAngle(m,proAngle,dt,4)
let moon=lunarBody(m.time),lead=wrapPi(orb.posAngle-moon.angle)
if(lead>=1.70&&lead<=1.92){m.warp=1;setSub(m,'tli')}
else{m.warp=(lead>1.92&&lead<2.45)?25:100}
return}
if(m.sub==='tli'){
m.warp=1;aimAngle(m,proAngle,dt,5)
if(orb.ap>1850000||orb.e>=.98){
if(m.time-m.encT>.4){m.enc=predictEncounter(m);m.encT=m.time}
if(m.enc?.hit&&m.enc.lunarOrbit.pe<140000){m.throttle=0;m.milestones.tli=true;setSub(m,'coast_moon');return}
if(orb.ap>=2480000){m.throttle=0;m.milestones.tli=true;setSub(m,'coast_moon');return}}
m.throttle=orb.ap>2150000?.45:1
return}
if(m.sub==='coast_moon'){
m.throttle=0;aimAngle(m,proAngle,dt,3)
let moon=lunarBody(m.time),d=Math.hypot(m.x-moon.x,m.y-moon.y)
m.warp=d<520000?10:d<950000?50:250
return}
}else{
if(!['loi','descent'].includes(m.sub)){m.warp=1;setSub(m,'loi')}
let retroAngle=Math.atan2(-m.vy,-m.vx)
if(m.sub==='loi'){
aimAngle(m,retroAngle,dt,5)
if(orb.e<.85&&orb.ap<280000){m.milestones.moonOrbit=true}
if(m.milestones.moonOrbit&&orb.pe<12000){m.throttle=0;setSub(m,'descent');m.warp=1;return}
if(orb.vr<0&&h>60000&&orb.e>.7){m.throttle=0;m.warp=h>120000?25:5}
else{m.warp=1;m.throttle=m.milestones.moonOrbit&&orb.pe<25000?.35:1}
return}
if(m.sub==='descent'){
m.warp=1
if(m.stageIdx<m.stages.length-1&&st.fuel<2.2&&h>4000){stageRocket(m);st=m.stages[m.stageIdx];mass=massOf(m);aMax=st.thrust/mass}
let ux=m.x/orb.r,uy=m.y/orb.r,tx=-uy,ty=ux
let nextSt=m.stages[m.stageIdx+1],effAMax=nextSt&&st.fuel<3?Math.min(aMax,nextSt.thrust/mass):aMax
let aNet=Math.max(.5,.48*(effAMax-1.62)),vSafe=h<45?2.4:Math.min(260,Math.sqrt(2*aNet*Math.max(0,h-25))+2.4)
let vrTarget=-vSafe,axCmd=(vrTarget-orb.vr)*1.8+1.62,atCmd=-orb.vt*1.35
if(h>600&&orb.vr>vrTarget*.96&&Math.abs(orb.vt)<8){axCmd=0;atCmd=-orb.vt*.9;m.throttle=0;aimAngle(m,radAngle,dt,4);return}
let cx=ux*axCmd+tx*atCmd,cy=uy*axCmd+ty*atCmd,cMag=Math.hypot(cx,cy)
if(cMag>.08&&aMax>0){
aimAngle(m,Math.atan2(cy,cx),dt,6)
let aligned=Math.cos(wrapPi(m.angle-Math.atan2(cy,cx)))>.7
m.throttle=aligned?clamp(cMag/aMax,0,1):0
}else{aimAngle(m,radAngle,dt,4);m.throttle=0}
return}}}
if(m.phase==='back'){
if(!m.chute)m.chute=1
if(m.chute===2){m.throttle=0;m.warp=1;setSub(m,'chute');aimAngle(m,radAngle,dt,4);return}
if(m.body==='moon'){
let moon=lunarBody(m.time),escAngle=Math.atan2(-moon.vy,-moon.vx)
if(m.sub==='moon_ascent'){
m.warp=1;let aim=h<3500?radAngle:escAngle
aimAngle(m,aim,dt,4);m.throttle=1
if(orb.energy>45000){m.throttle=0;m.milestones.tei=true;setSub(m,'coast_earth')}
return}
if(m.sub==='coast_earth'){m.throttle=0;aimAngle(m,escAngle,dt,3);m.warp=h>40000?50:5;return}
}else{
if(h<32000){setSub(m,'reentry');m.milestones.reentry=true;m.warp=1;m.throttle=0;aimAngle(m,Math.atan2(-m.vy,-m.vx),dt,5);return}
if(m.sub!=='coast_earth')setSub(m,'coast_earth')
if(orb.pe>17000||orb.pe<-45000){
m.warp=1
let corr=orb.pe>17000?Math.atan2(-m.vy,-m.vx):proAngle
aimAngle(m,corr,dt,5)
m.throttle=Math.abs(wrapPi(m.angle-corr))<.35?(Math.abs(orb.pe-8000)<60000?.35:1):0
}else{
m.throttle=0;aimAngle(m,Math.atan2(-m.vy,-m.vx),dt,4)
m.warp=h<180000?10:h<750000?50:250}}}}

function integrateRK4(m,dt){
let b=m.body==='moon'?MOON:EARTH,st=m.stages[m.stageIdx]
let mass=massOf(m),hasFuel=st&&st.fuel>1e-5&&m.throttle>0
let thrustN=hasFuel?clamp(m.throttle,0,1)*st.thrust*1000:0
let aT=thrustN/(mass*1000),tx=aT*Math.cos(m.angle),ty=aT*Math.sin(m.angle)
let dragArea=m.chute===2?2200:m.stageIdx>=m.stages.length-1?26:6
function accel(px,py,vx,vy){
let r2=px*px+py*py,r=Math.sqrt(r2),fg=-b.mu/(r2*r),ax=px*fg+tx,ay=py*fg+ty
if(m.body==='earth'){
let h=r-EARTH.r
if(h<EARTH.atm){
let rho=EARTH.rho0*Math.exp(-Math.max(0,h)/EARTH.scaleH),v=Math.hypot(vx,vy)
let fd=.5*rho*v*dragArea/(mass*1000)
ax-=vx*fd;ay-=vy*fd}}
return [ax,ay]}
let [ax1,ay1]=accel(m.x,m.y,m.vx,m.vy)
let x2=m.x+m.vx*dt/2,y2=m.y+m.vy*dt/2,vx2=m.vx+ax1*dt/2,vy2=m.vy+ay1*dt/2
let [ax2,ay2]=accel(x2,y2,vx2,vy2)
let x3=m.x+vx2*dt/2,y3=m.y+vy2*dt/2,vx3=m.vx+ax2*dt/2,vy3=m.vy+ay2*dt/2
let [ax3,ay3]=accel(x3,y3,vx3,vy3)
let x4=m.x+vx3*dt,y4=m.y+vy3*dt,vx4=m.vx+ax3*dt,vy4=m.vy+ay3*dt
let [ax4,ay4]=accel(x4,y4,vx4,vy4)
m.x+=dt/6*(m.vx+2*vx2+2*vx3+vx4);m.y+=dt/6*(m.vy+2*vy2+2*vy3+vy4)
m.vx+=dt/6*(ax1+2*ax2+2*ax3+ax4);m.vy+=dt/6*(ay1+2*ay2+2*ay3+ay4)
if(thrustN>0){
let used=thrustN*dt/(st.isp*G0*1000)
st.fuel=Math.max(0,st.fuel-used);m.burn=m.throttle
}else m.burn=0}

function motion(m,dt,level=1){
m.age+=dt;m.time+=dt
if(m.phase==='drill'){
let need=(m.ore?14:9)/level
m.progress=Math.min(1,m.age/need)
if(m.progress>=1){m.phase='loaded';m.sub='loaded';m.cargo=design(m.cfg).capacity}
return}
if(!['out','back'].includes(m.phase))return
if(m.auto)stepAutopilot(m,dt)
else{
if(m.turn)aimAngle(m,m.angle+m.turn*1.9*dt,dt,10)
else{let sa=sasAngle(m);if(sa!=null)aimAngle(m,sa,dt,3.2)}}
let rBefore=Math.hypot(m.x,m.y),b=m.body==='moon'?MOON:EARTH
if(m.sub==='pad'&&!m.auto&&m.throttle<=0){
let st=m.stages[m.stageIdx],mass=massOf(m)
m.x=0;m.y=EARTH.r+.5;m.vx=0;m.vy=0;m.speed=0;m.height=0;m.burn=0
m.fuel=m.stages.reduce((n,s)=>n+s.fuel,0);m.dvLeft=dvRemaining(m);return}
if(m.sub==='pad'&&m.throttle>0){
let st=m.stages[m.stageIdx],mass=massOf(m)
if(st&&st.fuel>0&&st.thrust*m.throttle/(mass*9.80)>=1.01){m.milestones.liftoff=true;setSub(m,'ascent')}
else{m.x=0;m.y=EARTH.r+.5;m.vx=0;m.vy=0;m.burn=0}}
if(m.sub!=='pad')integrateRK4(m,dt)
let r=Math.hypot(m.x,m.y),h=r-b.r,v=Math.hypot(m.vx,m.vy)
if(m.body==='earth'){
if(h<EARTH.atm){
let rho=EARTH.rho0*Math.exp(-Math.max(0,h)/EARTH.scaleH)
m.heat=clamp((rho*v*v-12000)/140000,0,1)
if(m.chute===1&&h<8500&&v<420&&m.milestones.liftoff&&(m.phase==='back'||m.milestones.leo||m.age>15)){m.chute=2;setSub(m,'chute')}
if(m.warp>1&&m.phase==='back'&&h<32000)m.warp=1
}else m.heat=0
let moon=lunarBody(m.time),dm=Math.hypot(m.x-moon.x,m.y-moon.y)
if(dm<=MOON.soi){
m.x-=moon.x;m.y-=moon.y;m.vx-=moon.vx;m.vy-=moon.vy
m.body='moon';m.milestones.moonSoi=true;m.warp=1;m.path=[[m.x,m.y]];m.enc=null;if(!m.auto)setSub(m,'loi')}
}else{
m.heat=0
if(r>MOON.soi*1.03){
let moon=lunarBody(m.time)
m.x+=moon.x;m.y+=moon.y;m.vx+=moon.vx;m.vy+=moon.vy
m.body='earth';m.warp=1;m.path=[[m.x,m.y]];m.enc=null;if(!m.auto)setSub(m,'coast_earth')}}
b=m.body==='moon'?MOON:EARTH;r=Math.hypot(m.x,m.y);h=r-b.r;v=Math.hypot(m.vx,m.vy)
m.speed=v;m.height=Math.max(0,h)
m.fuel=m.stages.reduce((n,s)=>n+s.fuel,0);m.dvLeft=dvRemaining(m)
if(!m.auto&&m.body==='earth'&&m.phase==='out'&&!m.milestones.leo){
let orb=orbitInfo(m.x,m.y,m.vx,m.vy,EARTH.mu,EARTH.r)
if(orb.pe>=35000){m.milestones.leo=true;setSub(m,'leo')}}
let prev=m.path.at(-1)
if(!prev||Math.hypot(m.x-prev[0],m.y-prev[1])>Math.max(4000,r*.022)){
m.path.push([m.x,m.y]);if(m.path.length>160)m.path.shift()}
if(r<=b.r){
if(m.body==='moon'){
if(v<=14){m.phase='landed';m.sub='landed';m.milestones.landed=true;m.vx=m.vy=0;m.throttle=0;m.burn=0;m.speed=0;m.height=0;m.warp=1;let k=MOON.r/r;m.x*=k;m.y*=k}
else{m.phase='lost';m.sub='lost';m.burn=0;m.reason='Жёсткая посадка на Луну ('+Math.round(v)+' м/с, предел 14 м/с)'}
}else if(m.milestones.liftoff&&m.age>6){
if(m.phase==='back'&&v<=14){m.phase='done';m.sub='done';m.vx=m.vy=0;m.throttle=0;m.burn=0;m.speed=0;m.height=0;m.warp=1}
else if(v<=14){m.phase='lost';m.sub='lost';m.burn=0;m.reason='Аварийное прекращение полёта на Земле'}
else{m.phase='lost';m.sub='lost';m.burn=0;m.reason='Жёсткая посадка на Землю ('+Math.round(v)+' м/с, предел 14 м/с)'}
}else{let k=(EARTH.r+.5)/r;m.x*=k;m.y*=k;if(m.vx*m.x+m.vy*m.y<0){m.vx=0;m.vy=0}}
}else if(m.body==='earth'&&r>6500000){m.phase='lost';m.sub='lost';m.burn=0;m.reason='Корабль ушёл за пределы орбиты Луны'}}

const flightLive=m=>m&&['out','back','drill'].includes(m.phase)

function runFlights(s,dt,onDone){
let changed=false
for(let t of Object.values(s.towns||{})){
let m=t.mission
if(!flightLive(m))continue
let level=t.lots.find(b=>b[0]===29)?.[1]||1
let effDt=m.phase==='drill'?dt:dt*(m.warp||1)
m.bank=(m.bank||0)+effDt
let maxStep=m.phase==='drill'?1/10:(m.burn>0||(m.body==='earth'&&m.height<35000)||m.height<18000)?.08:1.6
while(m.bank>=1/30&&flightLive(m)){
let step=Math.min(m.bank,maxStep);if(step<1/60)break
m.bank-=step;motion(m,step,level)
if(m.phase==='done'){t.minerals??=[0,0];t.minerals[m.ore]+=m.cargo;if(onDone)onDone(t);else if(t.xp!=null)t.xp+=35}
if(!flightLive(m))changed=true}}
return changed}

function launchReturn(m){
let moon=lunarBody(m.time),r=Math.hypot(m.x,m.y)||MOON.r,ux=m.x/r,uy=m.y/r
m.phase='back';m.sub='moon_ascent';m.age=0;m.auto=true;m.chute=1;m.warp=1;m.throttle=0
m.x=ux*(MOON.r+1);m.y=uy*(MOON.r+1);m.vx=0;m.vy=0;m.angle=Math.atan2(uy,ux);m.path=[[m.x,m.y]]}

function previewFlight(raw,ore=0,level=1){
let m=createMission(raw,true),t={lots:[[29,level]],mission:m,minerals:[0,0],xp:0},s={towns:[t]}
for(let i=0;i<2400&&m.phase==='out';i++)runFlights(s,1.5)
if(m.phase==='landed'){m.phase='drill';m.ore=ore;m.age=0;for(let i=0;i<40&&m.phase==='drill';i++)runFlights(s,1)}
if(m.phase==='loaded'){launchReturn(m);for(let i=0;i<2400&&m.phase==='back';i++)runFlights(s,1.5)}
return m}

return {G0,EARTH,MOON,PARTS,PRESETS,earthBody,lunarBody,normalizeConfig,design,orbitInfo,conicPoints,predictEncounter,massOf,dvRemaining,stageRocket,createMission,launchReturn,motion,runFlights,flightLive,previewFlight}
})()
if(typeof module!=='undefined')module.exports=Space
