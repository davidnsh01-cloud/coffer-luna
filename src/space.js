const Space=(()=>{
const G0=9.81,tau=Math.PI*2,CELL_M=.85,AU_M=32000000
const SUN={id:'sun',name:'Солярис',r:2600000,mu:2.6e15,atm:0,scaleH:1,rho0:0,color:'#ffe28a',star:true}
const kepW=a=>-Math.sqrt(SUN.mu/Math.pow(a,3))
const EARTH={id:'earth',name:'Селена',parent:'sun',au:1.00,orbitR:AU_M,r:315000,mu:9.724e11,soi:4400000,atm:30000,scaleH:5500,rho0:1.225,omega:kepW(AU_M),phase0:.35,color:'#5ea2e8',kind:'earth'}
const MOON={id:'moon',name:'Лунара',parent:'earth',orbitR:2400000,r:75000,mu:9.1125e9,soi:370000,atm:0,scaleH:1,rho0:0,omega:-Math.sqrt(9.724e11/Math.pow(2400000,3)),phase0:-.72,color:'#9aa0aa',kind:'moon'}
const MARS={id:'mars',name:'Охрия',parent:'sun',au:1.52,orbitR:Math.round(1.52*AU_M),r:170000,mu:1.08e11,soi:2600000,atm:18000,scaleH:4200,rho0:.18,omega:kepW(1.52*AU_M),phase0:.88,color:'#d16842',halo:'.96,.48,.26',kind:'mars'}
const PLANETS=[
{id:'p1',name:'Пирон',parent:'sun',au:.39,orbitR:Math.round(.39*AU_M),r:120000,mu:5.5e10,soi:850000,atm:0,scaleH:1,rho0:0,omega:kepW(.39*AU_M),phase0:2.15,color:'#a89f96',kind:'rock'},
{id:'p2',name:'Веспера',parent:'sun',au:.72,orbitR:Math.round(.72*AU_M),r:295000,mu:8.6e11,soi:1850000,atm:45000,scaleH:6800,rho0:2.4,omega:kepW(.72*AU_M),phase0:-1.15,color:'#e8bf72',halo:'.96,.76,.34',kind:'venus'},
EARTH,
MARS,
{id:'p5',name:'Барион',parent:'sun',au:5.20,orbitR:Math.round(5.20*AU_M),r:1450000,mu:1.8e13,soi:14500000,atm:120000,scaleH:18000,rho0:1.6,gas:true,omega:kepW(5.20*AU_M),phase0:-.45,color:'#d9a477',halo:'.92,.72,.52',kind:'jupiter'},
{id:'p6',name:'Орбея',parent:'sun',au:9.58,orbitR:Math.round(9.58*AU_M),r:1200000,mu:9.5e12,soi:16500000,atm:110000,scaleH:18000,rho0:1.2,gas:true,ring:[1.35,2.38],ringTilt:.42,omega:kepW(9.58*AU_M),phase0:2.35,color:'#e6c98c',halo:'.94,.82,.56',kind:'saturn'},
{id:'p7',name:'Криос',parent:'sun',au:19.20,orbitR:Math.round(19.20*AU_M),r:620000,mu:2.8e12,soi:16000000,atm:85000,scaleH:14000,rho0:1.1,gas:true,ring:[1.45,1.85],ringTilt:1.25,omega:kepW(19.20*AU_M),phase0:-2.15,color:'#7cdbe6',halo:'.45,.88,.96',kind:'uranus'},
{id:'p8',name:'Борея',parent:'sun',au:30.05,orbitR:Math.round(30.05*AU_M),r:600000,mu:3.1e12,soi:19000000,atm:85000,scaleH:14000,rho0:1.1,gas:true,omega:kepW(30.05*AU_M),phase0:1.25,color:'#4674e8',halo:'.32,.52,1.',kind:'neptune'}
]
const BODY_BY_ID=Object.fromEntries([SUN,MOON,...PLANETS].map(b=>[b.id,b]))
const earthBody={x:0,y:0,vx:0,vy:0,r:EARTH.r,mu:EARTH.mu,atm:EARTH.atm}
function lunarBody(t=0){
let a=MOON.phase0+t*MOON.omega,v=MOON.omega*MOON.orbitR
return {x:MOON.orbitR*Math.cos(a),y:MOON.orbitR*Math.sin(a),vx:-v*Math.sin(a),vy:v*Math.cos(a),r:MOON.r,mu:MOON.mu,soi:MOON.soi,atm:0,angle:a}}
function planetPos(id,t=0){
if(id==='sun')return {x:0,y:0,vx:0,vy:0,r:SUN.r,mu:SUN.mu,atm:0,angle:0}
if(id==='moon'){let ep=planetPos('earth',t),lb=lunarBody(t);return {x:ep.x+lb.x,y:ep.y+lb.y,vx:ep.vx+lb.vx,vy:ep.vy+lb.vy,r:MOON.r,mu:MOON.mu,soi:MOON.soi,atm:0,angle:lb.angle}}
let b=BODY_BY_ID[id]||EARTH,a=b.phase0+t*b.omega,v=b.omega*b.orbitR
return {x:b.orbitR*Math.cos(a),y:b.orbitR*Math.sin(a),vx:-v*Math.sin(a),vy:v*Math.cos(a),r:b.r,mu:b.mu,soi:b.soi,atm:b.atm,angle:a}}
function marsBody(t=0){return planetPos('mars',t)}
const bodyOf=name=>BODY_BY_ID[name]||EARTH
const targetBody=(name,t)=>name==='moon'?lunarBody(t):planetPos(name,t)

const SFS_PARTS=[
{id:'pod',cat:'base',name:'Капсула «Селена»',w:2,h:2,dry:1.5,fuel:0,cost:10,desc:'Командный модуль с экипажем'},
{id:'chute',cat:'base',name:'Парашют ПС-1',w:2,h:1,dry:.2,fuel:0,cost:6,isChute:true,desc:'Раскрывается на возвращении к Земле'},
{id:'drill_s',cat:'base',name:'Бур «Геолог-6»',w:2,h:1,dry:.4,fuel:0,cost:18,capacity:6,isDrill:true,desc:'Лунный бур · отсек 6 ед. руды'},
{id:'drill_l',cat:'base',name:'Бур «Титан-20»',w:2,h:2,dry:1.2,fuel:0,cost:80,capacity:20,isDrill:true,desc:'Тяжёлый бур · отсек 20 ед. руды'},
{id:'legs',cat:'base',name:'Опора посадки',w:1,h:2,dry:.25,fuel:0,cost:5,isLegs:true,desc:'Смягчает посадку на Луну (до 15 м/с)'},

{id:'t_short',cat:'tanks',name:'Бак «Кольцо»',w:4,h:1,dry:.92,fuel:7,cost:17,desc:'Плоский бак для широкой ступени с низким центром масс'},
{id:'t_trim',cat:'tanks',name:'Бак Т-2',w:2,h:1,dry:.3,fuel:2,cost:7,desc:'Короткий бак для точной подгонки массы'},
{id:'t_sm',cat:'tanks',name:'Бак Т-4 (4.5 т)',w:2,h:2,dry:.55,fuel:4.5,cost:10,desc:'Компактный бак посадочного модуля'},
{id:'t_md',cat:'tanks',name:'Бак Т-8 (8.5 т)',w:2,h:3,dry:1.0,fuel:8.5,cost:18,desc:'Средний лунно-орбитальный бак'},
{id:'t_lg',cat:'tanks',name:'Бак Т-14 (14 т)',w:2,h:4,dry:1.6,fuel:14,cost:22,desc:'Длинный бак второй ступени / ускорителя'},
{id:'t_hd',cat:'tanks',name:'Бак «Титан-24»',w:4,h:4,dry:2.7,fuel:24,cost:28,desc:'Широкий бак разгонного блока (24 т)'},
{id:'t_xl',cat:'tanks',name:'Бак «Гигант-36»',w:4,h:5,dry:4.0,fuel:36,cost:32,desc:'Тяжёлый центральный бак (36 т)'},

{id:'e_transfer',cat:'engines',name:'«Вега» (230 кН)',w:2,h:3,dry:1.72,fuel:0,thrust:230,isp:367,cost:39,desc:'Длинное вакуумное сопло для перелётов'},
{id:'e_lander',cat:'engines',name:'«Искра» (92 кН)',w:2,h:1,dry:.76,fuel:0,thrust:92,isp:330,cost:22,desc:'Короткое сопло для посадочной ступени'},
{id:'e_tiny',cat:'engines',name:'«Колибри» (55 кН)',w:2,h:1,dry:.45,fuel:0,thrust:55,isp:360,cost:18,desc:'Экономичный двигатель лунного модуля'},
{id:'e_orb',cat:'engines',name:'«Вектор» (150 кН)',w:2,h:2,dry:1.1,fuel:0,thrust:150,isp:345,cost:20,desc:'Вакуумный двигатель орбиты и перелёта'},
{id:'e_main',cat:'engines',name:'«Ястреб» (580 кН)',w:2,h:2,dry:2.5,fuel:0,thrust:580,isp:300,cost:24,desc:'Мощный двигатель старта и ускорителей'},
{id:'e_heavy',cat:'engines',name:'«Титан» (1250 кН)',w:4,h:2,dry:4.8,fuel:0,thrust:1250,isp:305,cost:34,desc:'Сверхтяжёлый основной двигатель'},

{id:'sep_2',cat:'stages',name:'Разделитель S-2',w:2,h:1,dry:.25,fuel:0,cost:5,isSep:true,desc:'Отделяет ступень шириной 2 клетки'},
{id:'sep_4',cat:'stages',name:'Разделитель S-4',w:4,h:1,dry:.5,fuel:0,cost:8,isSep:true,desc:'Отделяет тяжёлую ступень шириной 4 клетки'},
{id:'sep_r',cat:'stages',name:'Боковой отделитель',w:1,h:2,dry:.2,fuel:0,cost:6,isRadialSep:true,desc:'Крепит и сбрасывает боковые ускорители'},
{id:'cone',cat:'stages',name:'Обтекатель',w:2,h:1,dry:.15,fuel:0,cost:3,isCone:true,desc:'Аэродинамический носовой конус'}
]
const PART_BY_ID=Object.fromEntries(SFS_PARTS.map(p=>[p.id,p]))

const PRESETS=[
{name:'Орбитальный тест 3D',cfg:{bp:[
['chute',-1,-1,-1],['pod',-1,0,-1],['t_sm',-1,2,-1],['e_orb',-1,4,-1],
['sep_2',-1,6,-1],['t_lg',-1,7,-1],['e_main',-1,11,-1]]}},
{name:'Стандарт «Лунара» 3D',cfg:{bp:[
['chute',-1,-1,-1],['pod',-1,0,-1],['drill_s',-1,2,-1],['t_md',-1,3,-1],
['legs',-2,4,-.5],['legs',1,4,-.5],['legs',-.5,4,1],['legs',-.5,4,-2],['e_tiny',-1,6,-1],
['sep_2',-1,7,-1],['t_lg',-1,8,-1],['e_orb',-1,12,-1],
['sep_4',-2,14,-2],['t_xl',-2,15,-2],['e_heavy',-2,20,-2]]}},
{name:'Тяжёлый рудовоз · 4 блока',cfg:{bp:[
['chute',-1,-1,-1],['pod',-1,0,-1],['drill_l',-1,2,-1],['t_lg',-1,4,-1],
['legs',-2,6,-.5],['legs',1,6,-.5],['legs',-.5,6,1],['legs',-.5,6,-2],['e_orb',-1,8,-1],
['sep_4',-2,10,-2],['t_hd',-2,11,-2],['e_main',-1,15,-1],
['sep_4',-2,17,-2],['t_xl',-2,18,-2],['e_heavy',-2,23,-2],
['sep_r',-3,19,-.5],['cone',-5,18,-1],['t_lg',-5,19,-1],['e_main',-5,23,-1],
['sep_r',2,19,-.5],['cone',3,18,-1],['t_lg',3,19,-1],['e_main',3,23,-1],
['sep_r',-.5,19,2],['cone',-1,18,3],['t_lg',-1,19,3],['e_main',-1,23,3],
['sep_r',-.5,19,-3],['cone',-1,18,-5],['t_lg',-1,19,-5],['e_main',-1,23,-5]]}},
{name:'Союз-3D · 4 ускорителя',cfg:{bp:[
['chute',-1,-1,-1],['pod',-1,0,-1],['sep_2',-1,2,-1],['drill_s',-1,3,-1],['t_md',-1,4,-1],
['legs',-2,5,-.5],['legs',1,5,-.5],['legs',-.5,5,1],['legs',-.5,5,-2],['e_tiny',-1,7,-1],
['sep_2',-1,8,-1],['t_lg',-1,9,-1],['t_lg',-1,13,-1],['e_main',-1,17,-1],
['sep_r',-2,13,-.5],['cone',-4,8,-1],['t_lg',-4,9,-1],['t_lg',-4,13,-1],['e_main',-4,17,-1],
['sep_r',1,13,-.5],['cone',2,8,-1],['t_lg',2,9,-1],['t_lg',2,13,-1],['e_main',2,17,-1],
['sep_r',-.5,13,1],['cone',-1,8,2],['t_lg',-1,9,2],['t_lg',-1,13,2],['e_main',-1,17,2],
['sep_r',-.5,13,-2],['cone',-1,8,-4],['t_lg',-1,9,-4],['t_lg',-1,13,-4],['e_main',-1,17,-4]]}},
{name:'Межпланетный «Охрия-3D»',cfg:{bp:[
['chute',-1,-1,-1],['pod',-1,0,-1],['drill_s',-1,2,-1],['t_lg',-1,3,-1],
['legs',-2,5,-.5],['legs',1,5,-.5],['legs',-.5,5,1],['legs',-.5,5,-2],['e_orb',-1,7,-1],
['sep_4',-2,9,-2],['t_hd',-2,10,-2],['e_orb',-1,14,-1],
['sep_4',-2,16,-2],['t_xl',-2,17,-2],['e_heavy',-2,22,-2],
['sep_r',-3,18,-.5],['cone',-5,17,-1],['t_lg',-5,18,-1],['t_lg',-5,22,-1],['e_main',-5,26,-1],
['sep_r',2,18,-.5],['cone',3,17,-1],['t_lg',3,18,-1],['t_lg',3,22,-1],['e_main',3,26,-1],
['sep_r',-.5,18,2],['cone',-1,17,3],['t_lg',-1,18,3],['t_lg',-1,22,3],['e_main',-1,26,3],
['sep_r',-.5,18,-3],['cone',-1,17,-5],['t_lg',-1,18,-5],['t_lg',-1,22,-5],['e_main',-1,26,-5]]}}
]

const PARTS=SFS_PARTS
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const wrapPi=a=>{while(a>Math.PI)a-=tau;while(a<-Math.PI)a+=tau;return a}
const defaultGz=def=>-((def?.w||2)*.5)
const snapHalf=v=>Math.round(v*2)*.5
const cloneBp=bp=>bp.map(p=>[p[0],p[1],p[2],p.length>=4&&p[3]!=null?p[3]:defaultGz(PART_BY_ID[p[0]])])
function qNorm(q){let h=Math.hypot(q[0],q[1],q[2],q[3])||1;return [q[0]/h,q[1]/h,q[2]/h,q[3]/h]}
const qConj=q=>[-q[0],-q[1],-q[2],q[3]]
function qMul(a,b){return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]}
function qFromAxisAngle(ax,ay,az,ang){let l=Math.hypot(ax,ay,az)||1,s=Math.sin(ang*.5)/l;return [ax*s,ay*s,az*s,Math.cos(ang*.5)]}
const qFromAngleZ=a=>qFromAxisAngle(0,0,1,a-Math.PI*.5)
function qRot(q,vx,vy,vz){let ux=q[0],uy=q[1],uz=q[2],s=q[3],cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;return [vx+2*(s*cx+uy*cz-uz*cy),vy+2*(s*cy+uz*cx-ux*cz),vz+2*(s*cz+ux*cy-uy*cx)]}

function normalizeConfig(raw){
if(Array.isArray(raw)&&raw.length===3&&typeof raw[0]==='number'){
let tk=clamp(Math.round(raw[1]??1),0,2),dr=clamp(Math.round(raw[2]??0),0,2)
let base=cloneBp((tk>=2?PRESETS[2]:PRESETS[1]).cfg.bp)
let drillId=dr>=1?'drill_l':'drill_s'
for(let item of base)if(item[0]==='drill_s'||item[0]==='drill_l')item[0]=drillId
return {bp:base}}
let list=raw&&Array.isArray(raw.bp)?raw.bp:(Array.isArray(raw)?raw:null)
if(list&&list.length){
let out=[],seen=new Set()
for(let item of list){
if(!Array.isArray(item)||item.length<3)continue
let id=String(item[0]),def=PART_BY_ID[id];if(!def)continue
let gx=clamp(snapHalf(Number(item[1])||0),-10,10-def.w),gy=clamp(Math.round(Number(item[2])||0),-12,30-def.h)
let gz=item.length>=4&&item[3]!=null?clamp(snapHalf(Number(item[3])||0),-10,10-def.w):defaultGz(def)
let key=id+':'+gx+':'+gy+':'+gz
if(!seen.has(key)){seen.add(key);out.push([id,gx,gy,gz])}}
if(out.length)return {bp:out.slice(0,80)}}
return {bp:cloneBp(PRESETS[1].cfg.bp)}}

function partsOverlap(a,b){
return a.gx<b.gx+b.def.w-1e-4&&a.gx+a.def.w>b.gx+1e-4&&a.gy<b.gy+b.def.h-1e-4&&a.gy+a.def.h>b.gy+1e-4&&a.gz<b.gz+b.def.w-1e-4&&a.gz+a.def.w>b.gz+1e-4}

function partsTouch(a,b){
let ax1=a.gx,ax2=ax1+a.def.w,ay1=a.gy,ay2=ay1+a.def.h,az1=a.gz,az2=az1+a.def.w
let bx1=b.gx,bx2=bx1+b.def.w,by1=b.gy,by2=by1+b.def.h,bz1=b.gz,bz2=bz1+b.def.w
let ovX=Math.min(ax2,bx2)-Math.max(ax1,bx1)>1e-4
let ovY=Math.min(ay2,by2)-Math.max(ay1,by1)>1e-4
let ovZ=Math.min(az2,bz2)-Math.max(az1,bz1)>1e-4
return ((Math.abs(ax2-bx1)<1e-4||Math.abs(bx2-ax1)<1e-4)&&ovY&&ovZ)||
((Math.abs(ay2-by1)<1e-4||Math.abs(by2-ay1)<1e-4)&&ovX&&ovZ)||
((Math.abs(az2-bz1)<1e-4||Math.abs(bz2-az1)<1e-4)&&ovX&&ovY)}

function compileBlueprint(raw){
let cfg=normalizeConfig(raw),bp=cfg.bp
let items=bp.map((p,i)=>{let d=PART_BY_ID[p[0]],gz=p[3]!=null?p[3]:defaultGz(d);return {i,id:p[0],gx:p[1],gy:p[2],gz,def:d,raw:[p[0],p[1],p[2],gz]}})
let errors=[],warnings=[],overlapIdx=[],disconnectedIdx=[]
let n=items.length,adj=Array.from({length:n},()=>[])
for(let i=0;i<n;i++){
for(let j=i+1;j<n;j++){
if(partsOverlap(items[i],items[j])){overlapIdx.push(i,j)}
if(partsTouch(items[i],items[j])){adj[i].push(j);adj[j].push(i)}}}
if(overlapIdx.length)errors.push('Детали перекрываются')
let pods=items.filter(x=>x.id==='pod')
if(pods.length===0)errors.push('Добавь капсулу «Селена»')
else if(pods.length>1)errors.push('Оставь только одну капсулу')
let podIdx=pods[0]?.i??0
let reached=new Set()
if(n>0&&pods.length){
let q=[podIdx];reached.add(podIdx)
for(let h=0;h<q.length;h++){
let u=q[h]
for(let v of adj[u])if(!reached.has(v)){reached.add(v);q.push(v)}}}
for(let i=0;i<n;i++)if(!reached.has(i))disconnectedIdx.push(i)
if(disconnectedIdx.length&&pods.length)errors.push('Соедини все детали с капсулой ('+disconnectedIdx.length+')')

let layerOf=new Array(n).fill(-1),radialSeeds=[]
if(pods.length){
let dq=[podIdx];layerOf[podIdx]=0
while(dq.length){
let u=dq.shift(),ud=items[u].def
for(let v of adj[u]){
if(layerOf[v]>=0)continue
let vd=items[v].def
if(vd.isRadialSep){if(!ud.isRadialSep)radialSeeds.push({sep:v,layer:layerOf[u]});continue}
if(ud.isRadialSep)continue
if(vd.isSep){layerOf[v]=layerOf[u]+1;dq.push(v)}
else{layerOf[v]=layerOf[u];dq.unshift(v)}}}}

let radialGroups=new Map(),radialUsed=new Set()
for(let seed of radialSeeds){
if(radialUsed.has(seed.sep))continue
let group=[],rq=[seed.sep];radialUsed.add(seed.sep)
for(let h=0;h<rq.length;h++){
let u=rq[h];group.push(items[u])
for(let v of adj[u]){
if(layerOf[v]>=0||radialUsed.has(v))continue
radialUsed.add(v);rq.push(v)}}
if(!radialGroups.has(seed.layer))radialGroups.set(seed.layer,[])
radialGroups.get(seed.layer).push(...group)}

let maxLayer=Math.max(0,...layerOf)
let payloadDry=0,payloadParts=[],hasChute=false,hasLegs=false,capacity=0
for(let x of items){
if(x.def.isChute)hasChute=true
if(x.def.isLegs)hasLegs=true
if(x.def.capacity)capacity+=x.def.capacity}
if(!hasChute)warnings.push('Нет парашюта — жёсткое возвращение на Землю')
if(!hasLegs)warnings.push('Нет опор посадки — предел на Луне 8 м/с')
if(!capacity)warnings.push('Нет бура — нельзя добывать руду')

let layers=[]
for(let l=0;l<=maxLayer;l++){
let core=items.filter(x=>layerOf[x.i]===l)
if(!core.length)continue
let rad=radialGroups.get(l)||[]
let prop=l===0?core.filter(x=>x.def.fuel>0||(x.def.thrust||0)>0):core
let nonProp=l===0?core.filter(x=>x.def.fuel<=0&&!(x.def.thrust>0)):[]
for(let x of nonProp){payloadDry+=x.def.dry;payloadParts.push(x.raw)}
let coreFuel=prop.reduce((s,x)=>s+x.def.fuel,0)
let coreDry=prop.reduce((s,x)=>s+x.def.dry,0)
let coreThrust=prop.reduce((s,x)=>s+(x.def.thrust||0),0)
let coreMdot=prop.reduce((s,x)=>s+((x.def.thrust||0)>0?x.def.thrust/(x.def.isp*G0):0),0)
let coreIsp=coreMdot>0?coreThrust/(coreMdot*G0):300
let radFuel=rad.reduce((s,x)=>s+x.def.fuel,0)
let radDry=rad.reduce((s,x)=>s+x.def.dry,0)
let radThrust=rad.reduce((s,x)=>s+(x.def.thrust||0),0)
let radMdot=rad.reduce((s,x)=>s+((x.def.thrust||0)>0?x.def.thrust/(x.def.isp*G0):0),0)
let radIsp=radMdot>0?radThrust/(radMdot*G0):290
if(prop.length===0&&rad.length===0)continue
if(coreFuel>0&&coreThrust<=0&&radThrust<=0)warnings.push('В ступени есть бак без двигателя')
layers.push({layer:l,prop,coreFuel,coreDry,coreThrust,coreIsp,coreMdot,rad,radFuel,radDry,radThrust,radIsp,radMdot})}

let stages=[]
for(let i=layers.length-1;i>=0;i--){
let L=layers[i],coreParts=L.prop.map(x=>x.raw),radParts=L.rad.map(x=>x.raw)
if(L.rad.length>0&&(L.radFuel>0||L.radThrust>0)){
let tb=L.radMdot>0?L.radFuel/L.radMdot:0
let coreUsed=L.coreMdot>0&&tb>0?Math.min(L.coreFuel*.7,L.coreMdot*tb):0
let effThrust=L.coreThrust+L.radThrust
let totMdot=L.coreMdot+L.radMdot
let effIsp=totMdot>0?effThrust/(totMdot*G0):L.coreIsp
let coreRemFuel=Math.max(0,L.coreFuel-coreUsed)
stages.push({id:'s'+(i+1)+'b',name:'Ускорители',dry:L.radDry,fuel:L.radFuel+coreUsed,maxFuel:L.radFuel+coreUsed,thrust:effThrust,isp:effIsp,boosters:L.rad.filter(x=>x.def.isRadialSep).length,parts:radParts})
if(coreRemFuel>0||L.coreDry>0||L.coreThrust>0){
stages.push({id:'s'+(i+1),name:'Ступень '+(i+1),dry:L.coreDry,fuel:coreRemFuel,maxFuel:coreRemFuel,thrust:L.coreThrust,isp:L.coreIsp,boosters:0,parts:coreParts})}
}else if(L.coreFuel>0||L.coreThrust>0){
stages.push({id:'s'+(i+1),name:'Ступень '+(i+1),dry:L.coreDry,fuel:L.coreFuel,maxFuel:L.coreFuel,thrust:L.coreThrust,isp:L.coreIsp,boosters:0,parts:coreParts})
}else{
payloadDry+=L.coreDry;payloadParts.push(...coreParts)}}

if(!stages.length){
errors.push('Добавь топливный бак и двигатель')
stages.push({id:'s1',name:'Ступень 1',dry:.1,fuel:0,maxFuel:0,thrust:0,isp:300,boosters:0,parts:[]})}

let upperMass=payloadDry,totalDv=0
for(let i=stages.length-1;i>=0;i--){
let st=stages[i],m0=upperMass+st.dry+st.fuel,mf=upperMass+st.dry
st.m0=m0;st.mf=mf;st.dv=st.fuel>1e-4&&st.thrust>0?st.isp*G0*Math.log(m0/mf):0
st.twrEarth=st.thrust*(st.isp>=340?.88:.95)/(m0*EARTH.mu/EARTH.r**2);st.twrMoon=st.thrust/(m0*MOON.mu/MOON.r**2)
st.burnTime=st.thrust>0?st.fuel/(st.thrust/(st.isp*G0)):0
totalDv+=st.dv;upperMass=m0}

let cost=items.reduce((s,x)=>s+x.def.cost,0)
let fuel=stages.reduce((s,st)=>s+st.fuel,0)
let dry=payloadDry+stages.reduce((s,st)=>s+st.dry,0)
let liftoffTwr=stages[0].twrEarth
if(!errors.length&&stages[0].thrust<=0)errors.push('Добавь двигатель на первую ступень')
else if(!errors.length&&liftoffTwr<1.01)errors.push('Тяговооружённость '+liftoffTwr.toFixed(2)+' < 1.01 — не взлетит')

return {cfg,cost,capacity,hasChute,hasLegs,payloadDry,payloadParts,stages,totalDv,totalMass:upperMass,liftoffTwr,force:stages[0].thrust,fuel,dry,valid:errors.length===0,error:errors[0]||'',errors,warnings,overlapIdx:[...new Set(overlapIdx)],disconnectedIdx}}

function design(raw){return compileBlueprint(raw)}

function orbitInfo(x,y,vx,vy,mu,bodyR,z=0,vz=0){
let r=Math.hypot(x,y,z),v2=vx*vx+vy*vy+vz*vz,v=Math.sqrt(v2),rSafe=Math.max(1,r)
let hx=y*vz-z*vy,hy=z*vx-x*vz,hz=x*vy-y*vx,hMag=Math.hypot(hx,hy,hz),h=hz
let dot=x*vx+y*vy+z*vz,vr=dot/rSafe,vt=h/rSafe
let k=v2-mu/rSafe
let ex=(k*x-dot*vx)/mu,ey=(k*y-dot*vy)/mu,ez=(k*z-dot*vz)/mu,e=Math.hypot(ex,ey,ez)
let energy=v2*.5-mu/rSafe,a=Math.abs(energy)>1e-6?-mu/(2*energy):1e12
let p=(hMag*hMag)/mu,bound=energy<-1e-6
let eOrb=bound?Math.min(1,e):e
let rp=hMag>1e-3?p/(1+eOrb):0
let ra=bound?Math.max(r,a*(1+eOrb)):Infinity
let pe=rp-bodyR,ap=bound?ra-bodyR:Infinity
let argP=Math.atan2(ey,ex),posAngle=Math.atan2(y,x),nu=wrapPi(posAngle-argP)
let period=bound&&a>0?tau*Math.sqrt(Math.pow(a,3)/mu):Infinity
return {r,v,vr,vt,h,hMag,ex,ey,ez,e,energy,a,p,rp,ra,pe,ap,argP,posAngle,nu,period}}

function conicPoints(orb,bodyR,maxR,steps=160){
if(!orb||orb.p<1)return []
let {e,p,argP}=orb,pts=[],limit=e<1?Math.PI:Math.acos(clamp((p/maxR-1)/Math.max(1e-5,e),-.999,1))*.98
for(let i=0;i<=steps;i++){
let nu=-limit+2*limit*i/steps,denom=1+e*Math.cos(nu)
if(denom<=1e-4)continue
let r=p/denom;if(r>maxR)continue
let ang=argP+nu;pts.push([r*Math.cos(ang),r*Math.sin(ang),r<=bodyR])}
return pts}

function predictEncounter(m,targetName){
let tgt=targetName||m.target||'moon',tb=BODY_BY_ID[tgt]||MOON
if(m.body==='earth'&&tgt==='moon'){
let orb=orbitInfo(m.x,m.y,m.vx,m.vy,EARTH.mu,EARTH.r)
if(orb.ap<1100000&&orb.e<1)return {hit:false,dist:Infinity}
let limT=12000,dt=30
let x=m.x,y=m.y,vx=m.vx,vy=m.vy,t=m.time,maxT=Math.min(isFinite(orb.period)?orb.period*.85:limT,limT)
let best={hit:false,dist:Infinity,t,x,y,moonX:0,moonY:0,target:tgt}
function grav(px,py){let r2=px*px+py*py,f=-EARTH.mu/(r2*Math.sqrt(r2));return [px*f,py*f]}
for(let el=0;el<maxT;el+=dt){
let [ax1,ay1]=grav(x,y),vx2=vx+ax1*dt/2,vy2=vy+ay1*dt/2
let [ax2,ay2]=grav(x+vx*dt/2,y+vy*dt/2),vx3=vx+ax2*dt/2,vy3=vy+ay2*dt/2
let [ax3,ay3]=grav(x+vx2*dt/2,y+vy2*dt/2),vx4=vx+ax3*dt,vy4=vy+ay3*dt
let [ax4,ay4]=grav(x+vx3*dt,y+vy3*dt)
x+=dt/6*(vx+2*vx2+2*vx3+vx4);y+=dt/6*(vy+2*vy2+2*vy3+vy4)
vx+=dt/6*(ax1+2*ax2+2*ax3+ax4);vy+=dt/6*(ay1+2*ay2+2*ay3+ay4);t+=dt
let moon=lunarBody(t),d=Math.hypot(x-moon.x,y-moon.y)
if(d<best.dist){best={hit:d<=MOON.soi,dist:d,t,x,y,moonX:moon.x,moonY:moon.y,target:tgt}}
if(d<=MOON.soi){
let lo=orbitInfo(x-moon.x,y-moon.y,vx-moon.vx,vy-moon.vy,MOON.mu,MOON.r)
return {hit:true,dist:d,t,x,y,moonX:moon.x,moonY:moon.y,lunarOrbit:lo,target:tgt}}
if(Math.hypot(x,y)<EARTH.r)break}
return best}
if(m.body==='sun'&&tb.parent==='sun'){
let orb=orbitInfo(m.x,m.y,m.vx,m.vy,SUN.mu,SUN.r)
let limT=120000,dt=300
let x=m.x,y=m.y,vx=m.vx,vy=m.vy,t=m.time,maxT=Math.min(isFinite(orb.period)?orb.period*.85:limT,limT)
let best={hit:false,dist:Infinity,t,x,y,moonX:0,moonY:0,target:tgt}
function gravS(px,py){let r2=px*px+py*py,f=-SUN.mu/(r2*Math.sqrt(r2));return [px*f,py*f]}
for(let el=0;el<maxT;el+=dt){
let [ax1,ay1]=gravS(x,y),vx2=vx+ax1*dt/2,vy2=vy+ay1*dt/2
let [ax2,ay2]=gravS(x+vx*dt/2,y+vy*dt/2),vx3=vx+ax2*dt/2,vy3=vy+ay2*dt/2
let [ax3,ay3]=gravS(x+vx2*dt/2,y+vy2*dt/2),vx4=vx+ax3*dt,vy4=vy+ay3*dt
let [ax4,ay4]=gravS(x+vx3*dt,y+vy3*dt)
x+=dt/6*(vx+2*vx2+2*vx3+vx4);y+=dt/6*(vy+2*vy2+2*vy3+vy4)
vx+=dt/6*(ax1+2*ax2+2*ax3+ax4);vy+=dt/6*(ay1+2*ay2+2*ay3+ay4);t+=dt
let pl=planetPos(tgt,t),d=Math.hypot(x-pl.x,y-pl.y)
if(d<best.dist){best={hit:d<=tb.soi,dist:d,t,x,y,moonX:pl.x,moonY:pl.y,target:tgt}}
if(d<=tb.soi){
let lo=orbitInfo(x-pl.x,y-pl.y,vx-pl.vx,vy-pl.vy,tb.mu,tb.r)
return {hit:true,dist:d,t,x,y,moonX:pl.x,moonY:pl.y,lunarOrbit:lo,target:tgt}}
if(Math.hypot(x,y)<SUN.r)break}
return best}
return null}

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

function computeInertia(m){
let items=(m.payloadParts||[]).map(p=>[p,0,false])
for(let i=m.stageIdx;i<m.stages.length;i++){
let st=m.stages[i],frac=st.maxFuel>1e-4?clamp(st.fuel/st.maxFuel,0,1):0
for(let p of (st.parts||[]))items.push([p,frac,i===m.stageIdx])}
let massSum=0,mx=0,my=0,mz=0,engYSum=0,engCnt=0,minY=1e9,maxY=-1e9,minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9,hasNose=false
for(let [p,frac,isAct] of items){
let def=PART_BY_ID[p[0]];if(!def)continue
let gz=p[3]!=null?p[3]:defaultGz(def)
let pm=(def.dry||.2)+(def.fuel||0)*frac
let px=(p[1]+def.w*.5)*CELL_M,py=(p[2]+def.h*.5)*CELL_M,pz=(gz+def.w*.5)*CELL_M
massSum+=pm;mx+=pm*px;my+=pm*py;mz+=pm*pz
minX=Math.min(minX,p[1]);maxX=Math.max(maxX,p[1]+def.w)
minY=Math.min(minY,p[2]);maxY=Math.max(maxY,p[2]+def.h)
minZ=Math.min(minZ,gz);maxZ=Math.max(maxZ,gz+def.w)
if(p[0]==='cone'||p[0]==='pod'||p[0]==='chute')hasNose=true
if((def.thrust||0)>0&&isAct){engYSum+=(p[2]+def.h)*CELL_M;engCnt++}}
if((m.cargo||0)>0){let cm=m.cargo*.06;massSum+=cm}
let comX=massSum>0?mx/massSum:0,comY=massSum>0?my/massSum:0,comZ=massSum>0?mz/massSum:0,I=0
for(let [p,frac] of items){
let def=PART_BY_ID[p[0]];if(!def)continue
let gz=p[3]!=null?p[3]:defaultGz(def)
let pm=(def.dry||.2)+(def.fuel||0)*frac,pw=def.w*CELL_M,ph=def.h*CELL_M
let dx=(p[1]+def.w*.5)*CELL_M-comX,dy=(p[2]+def.h*.5)*CELL_M-comY,dz=(gz+def.w*.5)*CELL_M-comZ
I+=pm*(dx*dx+dy*dy+dz*dz+(pw*pw+ph*ph)/12)}
let avgEngY=engCnt>0?engYSum/engCnt:(isFinite(maxY)?maxY*CELL_M:comY+3)
let leverArm=Math.max(1.5,Math.abs(avgEngY-comY))
let halfLen=isFinite(minY)?Math.max(1.2,(maxY-minY)*CELL_M*.5):3
let spanX=isFinite(minX)?(maxX-minX)*CELL_M:2,spanZ=isFinite(minZ)?(maxZ-minZ)*CELL_M:2
let spanM=Math.max(1.4,(spanX+spanZ)*.5)
I=Math.max(2.5,I)
m.moi=I;m.comY=comY/CELL_M;m.leverArm=leverArm;m.halfLen=halfLen
m.dragRef=clamp(2.8+spanM*.7+(hasNose?0:3.6),3.6,13.5)
return {mass:Math.max(1,massSum),I,leverArm,halfLen}}

function stageRocket(m){
if(m.sub==='pad'||m.stageIdx>=m.stages.length-1)return false
let dropped=m.stages[m.stageIdx]
if(dropped?.parts?.length){
m.debris??=[]
let q=m.q||qFromAngleZ(m.angle)
let addDebris=(parts,lx,ly,lz,om)=>{
if(!parts.length)return
let [ox,oy,oz]=qRot(q,lx,ly,lz)
m.debris.push({parts:cloneBp(parts),x:m.x,y:m.y,z:m.z||0,vx:m.vx+ox,vy:m.vy+oy,vz:(m.vz||0)+oz,angle:m.angle,omega:om,age:0,puff:1})}
if(dropped.boosters>0){
let qPx=[],qNx=[],qPz=[],qNz=[]
for(let p of dropped.parts){
let d=PART_BY_ID[p[0]],w=d?.w||1,gz=p[3]!=null?p[3]:defaultGz(d)
let pcx=p[1]+w*.5,pcz=gz+w*.5
if(Math.abs(pcz)>Math.abs(pcx))(pcz>=0?qPz:qNz).push(p)
else (pcx<0?qNx:qPx).push(p)}
addDebris(qNx,-4,-1.6,0,.26);addDebris(qPx,4,-1.6,0,-.26)
addDebris(qPz,0,-1.6,4,.22);addDebris(qNz,0,-1.6,-4,-.22)
}else{
addDebris(dropped.parts,0,-3.2,0,(m.omega||0)+.16)}
while(m.debris.length>8)m.debris.shift()}
m.stageIdx++
if(!m.auto&&!(dropped?.boosters>0)){m.throttle=0;m.engineOn=false}
computeInertia(m)
return true}

function createMission(raw,auto=true,target='moon'){
let d=design(raw),tgt=target==='mars'?'mars':'moon'
let m={
cfg:d.cfg,target:tgt,capacity:d.capacity,hasChute:d.hasChute,hasLegs:d.hasLegs,payloadParts:cloneBp(d.payloadParts),
phase:'out',sub:'pad',body:'earth',
x:0,y:EARTH.r+.5,z:0,vx:0,vy:0,vz:0,angle:Math.PI/2,
q:[0,0,0,1],sasQ:[0,0,0,1],wx:0,wy:0,wz:0,
omega:0,gimbal:0,gimbalPitch:0,moi:100,comY:6,leverArm:4,halfLen:6,dragRef:5,legsOpen:false,engineOn:!!auto,throttleSet:1,debris:[],
throttle:0,actualBurn:0,turn:0,pitchIn:0,rollIn:0,cmdPitch:0,cmdYaw:0,cmdRoll:0,sas:auto?'off':'hold',auto:!!auto,warp:1,chute:0,
payloadDry:d.payloadDry,stages:d.stages.map(s=>({id:s.id,name:s.name,dry:s.dry,fuel:s.fuel,maxFuel:s.maxFuel,thrust:s.thrust,isp:s.isp,boosters:s.boosters,parts:cloneBp(s.parts||[])})),
stageIdx:0,milestones:{liftoff:false,leo:false,tli:false,moonSoi:false,moonOrbit:false,marsSoi:false,marsOrbit:false,landed:false,tei:false,reentry:false},
time:0,age:0,cargo:0,ore:0,progress:0,fuel:d.fuel,maxFuel:d.fuel,dvLeft:d.totalDv,
massNow:d.totalMass,twrNow:d.liftoffTwr,qDyn:0,gForce:1,vEsc:Math.sqrt(2*EARTH.mu/EARTH.r),
speed:0,height:0,burn:0,heat:0,path:[[0,EARTH.r+.5]],bank:0,encT:-1,enc:null}
computeInertia(m);return m}

function setSub(m,sub){if(m.sub!==sub){m.sub=sub;if(['coast_moon','coast_earth'].includes(sub))m.encT=-1}}

function aimAngle(m,targetAngle,dt,rate=2.8){
let diff=wrapPi(targetAngle-m.angle)
// Keep guidance within a mass-dependent slew envelope, including staging.
let limit=clamp(1.45/Math.pow(Math.max(1,(m.moi||100)/35),.28),.32,1.45)
let step=Math.min(rate,limit)*dt
if(Math.abs(diff)<=step)m.angle=targetAngle
else m.angle=wrapPi(m.angle+Math.sign(diff)*step)}

function sasAngle(m){
let r=Math.hypot(m.x,m.y),v=Math.hypot(m.vx,m.vy)
if(m.sas==='prograde'&&v>.5)return Math.atan2(m.vy,m.vx)
if(m.sas==='retrograde'&&v>.5)return Math.atan2(-m.vy,-m.vx)
if(m.sas==='radial'&&r>1)return Math.atan2(m.y,m.x)
if(BODY_BY_ID[m.sas]){
let mPos=m.body==='sun'?{x:0,y:0}:planetPos(m.body,m.time),tb=planetPos(m.sas,m.time)
if(m.sas===m.body){return [-m.x/Math.max(1,r),-m.y/Math.max(1,r),-mz/Math.max(1,r)]}
let dx=(tb.x-mPos.x)-m.x,dy=(tb.y-mPos.y)-m.y,dz=-mz,dl=Math.hypot(dx,dy,dz)||1
return [dx/dl,dy/dl,dz/dl]}
return null}

function stepAutopilot(m,dt){
if(!m.auto||!['out','back'].includes(m.phase))return
let st=m.stages[m.stageIdx]
if(st&&st.fuel<=1e-4&&m.stageIdx<m.stages.length-1){stageRocket(m);st=m.stages[m.stageIdx]}
let tgt=m.target||'moon',b=bodyOf(m.body),tb=targetBody(tgt,m.time)
let orb=orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r),h=orb.r-b.r
let radAngle=Math.atan2(m.y,m.x),proAngle=orb.v>1?Math.atan2(m.vy,m.vx):radAngle
let mass=massOf(m),aMax=st&&st.fuel>1e-4?(st.thrust/mass):0,gSurf=b.mu/(b.r*b.r)
if(m.phase==='out'){
if(m.body==='earth'){
if(m.sub==='pad'){m.spin=tau/86400;m.vx=m.y*m.spin;m.milestones.liftoff=true;setSub(m,'ascent');m.angle=radAngle;m.throttle=1;m.warp=1}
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
let lead=wrapPi(orb.posAngle-tb.angle)
let lo=tgt==='mars'?1.76:1.70,hi=tgt==='mars'?2.02:1.92
if(lead>=lo&&lead<=hi){m.warp=1;setSub(m,'tli')}
else{m.warp=(lead>hi&&lead<2.5)?25:100}
return}
if(m.sub==='tli'){
m.warp=1;aimAngle(m,proAngle,dt,5)
if(tgt==='mars'){
if(orb.energy>410000){m.throttle=0;m.milestones.tli=true;setSub(m,'coast_moon');return}
m.throttle=orb.energy>280000?.35:1;return}
let minAp=1850000,maxAp=2480000,slowAp=2150000
if(orb.ap>minAp||orb.e>=.98){
if(m.time-m.encT>.4){m.enc=predictEncounter(m,tgt);m.encT=m.time}
if(m.enc?.hit&&m.enc.lunarOrbit.pe<140000){m.throttle=0;m.milestones.tli=true;setSub(m,'coast_moon');return}
if(orb.ap>=maxAp){m.throttle=0;m.milestones.tli=true;setSub(m,'coast_moon');return}}
m.throttle=orb.ap>slowAp?.45:1
return}
if(m.sub==='coast_moon'){
m.throttle=0;aimAngle(m,proAngle,dt,3)
let moonPos=lunarBody(m.time),d=Math.hypot(m.x-moonPos.x,m.y-moonPos.y)
m.warp=tgt==='mars'?2500:(d<520000?10:d<950000?50:250)
return}
}else if(m.body==='sun'){
m.throttle=0;aimAngle(m,proAngle,dt,3);m.warp=2500;return
}else{
if(!['loi','descent'].includes(m.sub)){m.warp=1;setSub(m,'loi')}
let retroAngle=Math.atan2(-m.vy,-m.vx)
if(m.sub==='loi'){
aimAngle(m,retroAngle,dt,5)
let maxCap=m.body==='mars'?640000:280000,peTarget=m.body==='mars'?10000:12000
if(orb.e<.85&&orb.ap<maxCap){m.milestones.moonOrbit=true;if(m.body==='mars')m.milestones.marsOrbit=true}
// A steep, bound approach can intersect the ground without ever
// meeting the eccentricity target. Do not hover until the tanks empty.
const radial=orb.energy<0&&orb.pe<0&&orb.ap<maxCap&&h<61000&&orb.vr<0
if((m.milestones.moonOrbit||radial)&&orb.pe<peTarget){m.throttle=0;setSub(m,'descent');m.warp=1;return}
if(orb.vr<0&&h>60000&&orb.e>.7){m.throttle=0;m.warp=h>120000?25:5}
else{m.warp=1;m.throttle=m.milestones.moonOrbit&&orb.pe<25000?.35:1}
return}
if(m.sub==='descent'){
m.warp=1
if(m.stageIdx<m.stages.length-1&&st.fuel<2.2&&h>4000){stageRocket(m);st=m.stages[m.stageIdx];mass=massOf(m);aMax=st.thrust/mass}
let ux=m.x/orb.r,uy=m.y/orb.r,tx=-uy,ty=ux
let nextSt=m.stages[m.stageIdx+1],effAMax=nextSt&&st.fuel<3?Math.min(aMax,nextSt.thrust/mass):aMax
let aNet=Math.max(.5,.48*(effAMax-gSurf)),vSafe=h<55?1.25+Math.max(0,h)*.085:Math.min(260,Math.sqrt(2*aNet*Math.max(0,h-55))+5.925)
let vrTarget=-vSafe,axCmd=(vrTarget-orb.vr)*1.8+gSurf,atCmd=-orb.vt*1.35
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
if(m.chute>=2){m.throttle=0;m.warp=1;setSub(m,'chute');aimAngle(m,radAngle,dt,4);return}
if(m.body!=='earth'){
let curTb=targetBody(m.body,m.time),escAngle=Math.atan2(-curTb.vy,-curTb.vx)
if(m.sub==='moon_ascent'){
m.warp=1
let dEsc=wrapPi(escAngle-radAngle),lim=m.body==='mars'?9000:3500
let maxPitch=h<lim?0:orb.vr<20?.95:Math.min(1.48,(h-lim)/(m.body==='mars'?18000:6000)*1.48)
let aim=radAngle+clamp(dEsc,-maxPitch,maxPitch)
aimAngle(m,aim,dt,4);m.throttle=1
if(orb.energy>(m.body==='mars'?52000:45000)){m.throttle=0;m.milestones.tei=true;setSub(m,'coast_earth')}
return}
if(m.sub==='coast_earth'){m.throttle=0;aimAngle(m,escAngle,dt,3);m.warp=h>40000?50:5;return}
}else{
if(h<32000){
 // A returning capsule must shed the transfer booster before the
 // parachute deploys. Keep the attached stack during an orbital pass.
 if(m.hasChute&&m.stageIdx<m.stages.length-1&&orb.vr<0&&orb.pe<10000)stageRocket(m)
 setSub(m,'reentry');m.milestones.reentry=true;m.warp=1;m.throttle=0;aimAngle(m,Math.atan2(-m.vy,-m.vx),dt,5);return}
if(m.sub!=='coast_earth')setSub(m,'coast_earth')
if(orb.pe>17000||orb.pe<-45000){
m.warp=1
let corr=orb.pe>17000?Math.atan2(-m.vy,-m.vx):proAngle
aimAngle(m,corr,dt,5)
m.throttle=Math.abs(wrapPi(m.angle-corr))<.35?(Math.abs(orb.pe-8000)<60000?.35:1):0
}else{
m.throttle=0;aimAngle(m,Math.atan2(-m.vy,-m.vx),dt,4)
m.warp=h<180000?10:h<750000?50:tgt==='mars'?500:250}}}}

function sasVec3(m){
let mz=m.z||0,mvz=m.vz||0,r=Math.hypot(m.x,m.y,mz),v=Math.hypot(m.vx,m.vy,mvz)
if(m.sas==='prograde'&&v>.5)return [m.vx/v,m.vy/v,mvz/v]
if(m.sas==='retrograde'&&v>.5)return [-m.vx/v,-m.vy/v,-mvz/v]
if(m.sas==='radial'&&r>1)return [m.x/r,m.y/r,mz/r]
if(m.sas==='radial_in'&&r>1)return [-m.x/r,-m.y/r,-mz/r]
if((m.sas==='normal'||m.sas==='antinormal')&&r>1&&v>.5){
let nx=m.y*mvz-mz*m.vy,ny=mz*m.vx-m.x*mvz,nz=m.x*m.vy-m.y*m.vx,nl=Math.hypot(nx,ny,nz)||1
let s=m.sas==='antinormal'?-1:1
if(nl<.1)return [0,0,s]
return [s*nx/nl,s*ny/nl,s*nz/nl]}
if(BODY_BY_ID[m.sas]){
let mPos=m.body==='sun'?{x:0,y:0}:planetPos(m.body,m.time),tb=planetPos(m.sas,m.time)
if(m.sas===m.body){return [-m.x/Math.max(1,r),-m.y/Math.max(1,r),-mz/Math.max(1,r)]}
let dx=(tb.x-mPos.x)-m.x,dy=(tb.y-mPos.y)-m.y,dz=-mz,dl=Math.hypot(dx,dy,dz)||1
return [dx/dl,dy/dl,dz/dl]}
return null}

function airSpeed(m){
let w=m.body==='earth'?(m.spin||0):0
return Math.hypot(m.vx-w*m.y,m.vy+w*m.x,m.vz||0)}
function engineResponse(m,st,command,dt){
let previous=m.actualBurn||0
let seconds=command<previous?.14:st.thrust>900?.46:.32
return previous+(command-previous)*(-Math.expm1(-dt/seconds))}
function integrateRK4(m,dt){
let b=bodyOf(m.body),st=m.stages[m.stageIdx]
let mass=massOf(m),hasFuel=st&&st.fuel>1e-5&&m.throttle>0
let targetThr=hasFuel?clamp(m.throttle,0,1):0

if(!hasFuel)m.actualBurn=0
else if(m.auto)m.actualBurn=targetThr
else m.actualBurn=engineResponse(m,st,targetThr,dt)
let mz=m.z||0,mvz=m.vz||0,rNow=Math.hypot(m.x,m.y,mz),hNow=Math.max(0,rNow-b.r),vNow=airSpeed(m)
let pAtm=b.atm>0?Math.exp(-hNow/b.scaleH):0
let ispEff=m.auto?1:(st&&st.isp>=340?1-.12*pAtm:1-.05*pAtm)
let thrustN=hasFuel?(m.actualBurn??targetThr)*st.thrust*1000*ispEff:0
let aT=thrustN/(mass*1000)
let fwd=m.auto||!m.q?[Math.cos(m.angle),Math.sin(m.angle),0]:qRot(m.q,0,1,0)
let tx=aT*fwd[0],ty=aT*fwd[1],tz=aT*fwd[2]
let mach=vNow/(m.body==='mars'?240:340),cdMach=1+.35*Math.exp(-Math.pow((mach-1.04)/.32,2))
let baseArea=m.stageIdx>=m.stages.length-1?24:(m.dragRef||6)
let dragArea=m.chute>=3?2600:m.chute===2?950:baseArea*(m.auto?1:cdMach)
function accel(px,py,pz,vx,vy,vz){
let r2=px*px+py*py+pz*pz,r=Math.sqrt(r2),fg=-b.mu/(r2*r),ax=px*fg+tx,ay=py*fg+ty,az=pz*fg+tz
if(b.atm>0){
let h=r-b.r
if(h<b.atm){
if(m.spin&&m.body==='earth'){vx-=m.spin*py;vy+=m.spin*px}
let rho=b.rho0*Math.exp(-Math.max(0,h)/b.scaleH),v=Math.hypot(vx,vy,vz)
let fd=.5*rho*v*dragArea/(mass*1000)
ax-=vx*fd;ay-=vy*fd;az-=vz*fd}}
return [ax,ay,az]}
let [ax1,ay1,az1]=accel(m.x,m.y,mz,m.vx,m.vy,mvz)
let x2=m.x+m.vx*dt/2,y2=m.y+m.vy*dt/2,z2=mz+mvz*dt/2,vx2=m.vx+ax1*dt/2,vy2=m.vy+ay1*dt/2,vz2=mvz+az1*dt/2
let [ax2,ay2,az2]=accel(x2,y2,z2,vx2,vy2,vz2)
let x3=m.x+vx2*dt/2,y3=m.y+vy2*dt/2,z3=mz+vz2*dt/2,vx3=m.vx+ax2*dt/2,vy3=m.vy+ay2*dt/2,vz3=mvz+az2*dt/2
let [ax3,ay3,az3]=accel(x3,y3,z3,vx3,vy3,vz3)
let x4=m.x+vx3*dt,y4=m.y+vy3*dt,z4=mz+vz3*dt,vx4=m.vx+ax3*dt,vy4=m.vy+ay3*dt,vz4=mvz+az3*dt
let [ax4,ay4,az4]=accel(x4,y4,z4,vx4,vy4,vz4)
m.x+=dt/6*(m.vx+2*vx2+2*vx3+vx4);m.y+=dt/6*(m.vy+2*vy2+2*vy3+vy4);m.z=mz+dt/6*(mvz+2*vz2+2*vz3+vz4)
m.vx+=dt/6*(ax1+2*ax2+2*ax3+ax4);m.vy+=dt/6*(ay1+2*ay2+2*ay3+ay4);m.vz=mvz+dt/6*(az1+2*az2+2*az3+az4)
if(thrustN>0){
let used=thrustN*dt/((st.isp*ispEff)*G0*1000)
st.fuel=Math.max(0,st.fuel-used);m.burn=m.actualBurn??targetThr
}else{m.burn=0;m.actualBurn=0}
let rPost=Math.hypot(m.x,m.y,m.z),hPost=Math.max(0,rPost-b.r),vPost=airSpeed(m)
let rhoPost=b.atm>0&&hPost<b.atm?b.rho0*Math.exp(-hPost/b.scaleH):0
let gLoc=b.mu/(rPost*rPost)
m.massNow=mass;m.twrNow=gLoc>0?thrustN/(mass*1000*gLoc):0
m.qDyn=.5*rhoPost*vPost*vPost
let fgPost=-b.mu/(rPost*rPost*rPost)
m.gForce=Math.hypot(ax1-m.x*fgPost,ay1-m.y*fgPost,az1-(mz)*fgPost)/G0
m.vEsc=Math.sqrt(2*b.mu/rPost)}

function stepRotation(m,dt,b,h,v){
computeInertia(m)
if(!m.q)m.q=qFromAngleZ(m.angle||Math.PI*.5)
if(!m.sasQ)m.sasQ=[...m.q]
if(m.sub==='pad'&&!m.auto){
m.wx=0;m.wy=0;m.wz=0;m.omega=0;m.angle=Math.PI/2;m.q=[0,0,0,1];m.sasQ=[0,0,0,1]
m.gimbal=0;m.gimbalPitch=0;m.cmdPitch=0;m.cmdYaw=0;m.cmdRoll=0;return}
let st=m.stages[m.stageIdx],mass=massOf(m),I=m.moi||100,Iy=Math.max(12,I*.22),leverArm=m.leverArm||4,halfLen=m.halfLen||5
let tauRW=clamp(32+Math.sqrt(mass)*3.0,34,95),tauRoll=clamp(22+Math.sqrt(mass)*1.8,24,62)
let thrustKN=(st&&st.fuel>1e-5&&m.throttle>0)?st.thrust*(m.actualBurn??m.throttle):0
let tauGimbal=thrustKN*.043*leverArm,maxTau=tauRW+tauGimbal
let maxOmega=clamp(1.02/Math.pow(Math.max(1,I/35),.31),.20,.92),alphaMax=maxTau/Math.max(1,I),alphaRoll=tauRoll/Math.max(1,Iy)
let fwd=qRot(m.q,0,1,0),right=qRot(m.q,1,0,0),belly=qRot(m.q,0,0,1)
let tauAeroX=0,tauAeroY=0,tauAeroZ=0
let w=m.body==='earth'?(m.spin||0):0,airX=m.vx-w*m.y,airY=m.vy+w*m.x
v=airSpeed(m)
if(b.atm>0&&h<b.atm&&v>8){
let rho=b.rho0*Math.exp(-Math.max(0,h)/b.scaleH),q=.5*rho*v*v/1000,mz=m.z||0,mvz=m.vz||0
let tu
if(m.chute>=2){let rn=Math.hypot(m.x,m.y,mz)||1;tu=[m.x/rn,m.y/rn,mz/rn]}
else if(m.phase==='back'&&m.stageIdx>=m.stages.length-1){tu=[-airX/v,-airY/v,-mvz/v]}
else{tu=[airX/v,airY/v,mvz/v]}
let cx=fwd[1]*tu[2]-fwd[2]*tu[1],cy=fwd[2]*tu[0]-fwd[0]*tu[2],cz=fwd[0]*tu[1]-fwd[1]*tu[0]
let kAero=q*(m.chute>=2?95:1.1*halfLen),dAero=q*.55*halfLen
tauAeroX=(cx*right[0]+cy*right[1]+cz*right[2])*kAero-(m.wx||0)*dAero
tauAeroZ=(cx*belly[0]+cy*belly[1]+cz*belly[2])*kAero-(m.wz||0)*dAero
tauAeroY=-(m.wy||0)*dAero*.35}
let pIn=m.pitchIn||0,yIn=m.turn||0,rIn=m.rollIn||0
let ramp=-Math.expm1(-dt/.19)
m.cmdPitch=(m.cmdPitch||0)+(pIn-(m.cmdPitch||0))*ramp
m.cmdYaw=(m.cmdYaw||0)+(yIn-(m.cmdYaw||0))*ramp
m.cmdRoll=(m.cmdRoll||0)+(rIn-(m.cmdRoll||0))*ramp
if(pIn||yIn||rIn)m.sasQ=[...m.q]
let sv=sasVec3(m),errX=0,errY=0,errZ=0,hasSas=false
if(sv){
hasSas=true
let cx=fwd[1]*sv[2]-fwd[2]*sv[1],cy=fwd[2]*sv[0]-fwd[0]*sv[2],cz=fwd[0]*sv[1]-fwd[1]*sv[0]
errX=cx*right[0]+cy*right[1]+cz*right[2]
errZ=cx*belly[0]+cy*belly[1]+cz*belly[2]
let dot=fwd[0]*sv[0]+fwd[1]*sv[1]+fwd[2]*sv[2]
if(dot<-.95&&Math.abs(errX)<.05&&Math.abs(errZ)<.05)errZ=.6
}else if(m.sas==='hold'){
hasSas=true
let qe=qMul(qConj(m.q),m.sasQ||m.q)
if(qe[3]<0){qe[0]=-qe[0];qe[1]=-qe[1];qe[2]=-qe[2];qe[3]=-qe[3]}
errX=2*qe[0];errY=2*qe[1];errZ=2*qe[2]}
let cmdTx=0,cmdTy=0,cmdTz=0
let dampDes=(er,al,mo)=>Math.sign(er)*Math.min(mo,Math.sqrt(1.2*al*Math.abs(er)),Math.abs(er)*3.2)
if(pIn||Math.abs(m.cmdPitch)>.04){
cmdTx=clamp((m.cmdPitch*maxOmega-(m.wx||0))*I*2.6,-maxTau,maxTau)
m.gimbalPitch=clamp((m.gimbalPitch||0)+(-m.cmdPitch*.11-(m.gimbalPitch||0))*Math.min(1,dt*12),-.11,.11)
}else if(hasSas){
let dw=dampDes(errX,alphaMax,maxOmega)
cmdTx=clamp((dw-(m.wx||0))*I*4.2,-maxTau,maxTau)
let tgtGx=clamp(-(cmdTx/Math.max(1,maxTau))*.09,-.09,.09)
m.gimbalPitch=clamp((m.gimbalPitch||0)+(tgtGx-(m.gimbalPitch||0))*Math.min(1,dt*12),-.09,.09)
}else{
cmdTx=clamp(-(m.wx||0)*I*.14,-maxTau*.15,maxTau*.15)
m.gimbalPitch=(m.gimbalPitch||0)*Math.max(0,1-dt*9)}
if(yIn||Math.abs(m.cmdYaw)>.04){
cmdTz=clamp((m.cmdYaw*maxOmega-(m.wz||0))*I*2.6,-maxTau,maxTau)
m.gimbal=clamp((m.gimbal||0)+(-m.cmdYaw*.11-(m.gimbal||0))*Math.min(1,dt*12),-.11,.11)
}else if(hasSas){
let dw=dampDes(errZ,alphaMax,maxOmega)
cmdTz=clamp((dw-(m.wz||0))*I*4.2,-maxTau,maxTau)
let tgtGz=clamp(-(cmdTz/Math.max(1,maxTau))*.09,-.09,.09)
m.gimbal=clamp((m.gimbal||0)+(tgtGz-(m.gimbal||0))*Math.min(1,dt*12),-.09,.09)
}else{
cmdTz=clamp(-(m.wz||0)*I*.14,-maxTau*.15,maxTau*.15)
m.gimbal=(m.gimbal||0)*Math.max(0,1-dt*9)}
if(rIn||Math.abs(m.cmdRoll)>.04){cmdTy=clamp((m.cmdRoll*maxOmega*1.3-(m.wy||0))*Iy*2.6,-tauRoll,tauRoll)}
else if(m.sas==='hold'){let dw=dampDes(errY,alphaRoll,maxOmega*1.3);cmdTy=clamp((dw-(m.wy||0))*Iy*4.0,-tauRoll,tauRoll)}
else if(hasSas){cmdTy=clamp(-(m.wy||0)*Iy*1.4,-tauRoll*.5,tauRoll*.5)}
else{cmdTy=clamp(-(m.wy||0)*Iy*.14,-tauRoll*.15,tauRoll*.15)}
m.wx=clamp((m.wx||0)+((cmdTx+tauAeroX)/I)*dt,-maxOmega,maxOmega)
m.wy=clamp((m.wy||0)+((cmdTy+tauAeroY)/Iy)*dt,-maxOmega*1.35,maxOmega*1.35)
m.wz=clamp((m.wz||0)+((cmdTz+tauAeroZ)/I)*dt,-maxOmega,maxOmega)
if((m.warp||1)>5){m.wx*=.85;m.wy*=.85;m.wz*=.85}
let dq=[.5*m.wx*dt,.5*m.wy*dt,.5*m.wz*dt,1]
m.q=qNorm(qMul(m.q,dq))
m.omega=m.wz
let newFwd=qRot(m.q,0,1,0)
m.angle=Math.atan2(newFwd[1],newFwd[0])}

function stepDebris(m,dt,b){
if(!m.debris?.length)return
let kept=[]
for(let db of m.debris){
let dz=db.z||0,r2=db.x*db.x+db.y*db.y+dz*dz,r=Math.sqrt(r2),fg=-b.mu/(r2*r)
db.vx+=db.x*fg*dt;db.vy+=db.y*fg*dt;db.vz=(db.vz||0)+dz*fg*dt;db.x+=db.vx*dt;db.y+=db.vy*dt;db.z=dz+db.vz*dt
db.angle=wrapPi(db.angle+db.omega*dt);db.age+=dt;db.puff=Math.max(0,(db.puff||0)-dt*1.8)
if(db.age<=35&&r>=b.r&&Math.hypot(db.x-m.x,db.y-m.y,db.z-(m.z||0))<=6000)kept.push(db)}
m.debris=kept}

function motion(m,dt,level=1){
if(m.sub==='pad')m.liftTime=m.time
m.age+=dt;m.time+=dt
if(m.phase==='drill'){
let need=(m.ore?14:9)/level
m.progress=Math.min(1,m.age/need)
if(m.progress>=1){m.phase='loaded';m.sub='loaded';m.cargo=design(m.cfg).capacity}
return}
if(!['out','back'].includes(m.phase))return
let bPre=bodyOf(m.body),rPre=Math.hypot(m.x,m.y,m.z||0),hPre=rPre-bPre.r,vPre=Math.hypot(m.vx,m.vy,m.vz||0)
if(m.auto){
let prevAng=m.angle
stepAutopilot(m,dt)
computeInertia(m)
m.engineOn=m.throttle>.005;m.omega=0;m.wx=0;m.wy=0;m.wz=0;m.gimbalPitch=0
m.q=qFromAngleZ(m.angle);m.sasQ=[...m.q]
let tgtG=m.engineOn?clamp(-(wrapPi(m.angle-prevAng)/Math.max(.005,dt))*.14,-.09,.09):0
m.gimbal=clamp((m.gimbal||0)+(tgtG-(m.gimbal||0))*Math.min(1,dt*12),-.09,.09)
if(m.body!=='earth'&&m.sub==='descent'&&hPre<2500)m.legsOpen=true
else if(m.body!=='earth'&&m.sub==='moon_ascent'&&hPre>400)m.legsOpen=false
}else stepRotation(m,dt,bPre,hPre,vPre)
let b=bodyOf(m.body)
if(m.sub==='pad'&&!m.auto&&m.throttle<=0){
m.x=0;m.y=EARTH.r+.5;m.z=0;m.vx=0;m.vy=0;m.vz=0;m.speed=0;m.height=0;m.burn=0;m.actualBurn=0
let mass0=massOf(m);m.massNow=mass0;m.twrNow=0;m.qDyn=0;m.gForce=1;m.vEsc=Math.sqrt(2*EARTH.mu/EARTH.r)
m.fuel=m.stages.reduce((n,s)=>n+s.fuel,0);m.dvLeft=dvRemaining(m);stepDebris(m,dt,b);return}
if(m.sub==='pad'&&m.throttle>0){
let st=m.stages[m.stageIdx],mass=massOf(m)
let pressure=st?.isp>=340?.88:.95
m.actualBurn=st&&st.fuel>0?engineResponse(m,st,clamp(m.throttle,0,1),dt):0
let curThr=st&&st.fuel>0?pressure*st.thrust*m.actualBurn/(mass*EARTH.mu/EARTH.r**2):0
m.massNow=mass;m.twrNow=curThr
if(curThr>=1.01){m.spin=tau/86400;m.vx=m.y*m.spin;m.milestones.liftoff=true;setSub(m,'ascent')}
else{m.x=0;m.y=EARTH.r+.5;m.z=0;m.vx=0;m.vy=0;m.vz=0;m.burn=st&&st.fuel>0?m.actualBurn:0
if(m.burn)st.fuel=Math.max(0,st.fuel-st.thrust*m.burn*dt/(st.isp*G0))}}
if(m.sub!=='pad')integrateRK4(m,dt)
stepDebris(m,dt,b)
let r=Math.hypot(m.x,m.y,m.z||0),h=r-b.r,v=Math.hypot(m.vx,m.vy,m.vz||0)
if(b.atm>0&&h<b.atm){
let rho=b.rho0*Math.exp(-Math.max(0,h)/b.scaleH)
v=airSpeed(m);m.heat=clamp((rho*v*v-12000)/140000,0,1)
if(m.body==='earth'){
if(m.hasChute&&m.chute===1&&m.x*m.vx+m.y*m.vy+(m.z||0)*(m.vz||0)<0&&h<2600&&v<420&&m.milestones.liftoff&&(m.phase==='back'||m.milestones.leo||m.age>15)){m.chute=2;m.milestones.drogue=h;setSub(m,'chute')}
if(m.hasChute&&m.chute===2&&h<550){m.chute=3;m.milestones.canopy=h;setSub(m,'chute')}
if(m.warp>1&&m.phase==='back'&&h<32000)m.warp=1}
}else m.heat=0
if(m.body==='earth'){
let moon=lunarBody(m.time),dm=Math.hypot(m.x-moon.x,m.y-moon.y)
if((!m.auto||(m.target||'moon')==='moon')&&dm<=MOON.soi){
m.x-=moon.x;m.y-=moon.y;m.vx-=moon.vx;m.vy-=moon.vy
m.body='moon';m.milestones.moonSoi=true;m.warp=1;m.path=[[m.x,m.y]];m.enc=null;if(!m.auto)setSub(m,'loi')
}else if(r>EARTH.soi*1.03){
let ep=planetPos('earth',m.time)
m.x+=ep.x;m.y+=ep.y;m.vx+=ep.vx;m.vy+=ep.vy
m.body='sun';m.warp=1;m.path=[[m.x,m.y]];m.enc=null;if(!m.auto)setSub(m,'helio')}
}else if(m.body==='moon'){
if(r>MOON.soi*1.03){
let lb=lunarBody(m.time)
m.x+=lb.x;m.y+=lb.y;m.vx+=lb.vx;m.vy+=lb.vy
m.body='earth';m.warp=1;m.path=[[m.x,m.y]];m.enc=null;if(!m.auto)setSub(m,'coast_earth')}
}else if(m.body==='sun'){
for(let p of PLANETS){
let pp=planetPos(p.id,m.time)
if(Math.hypot(m.x-pp.x,m.y-pp.y)<=p.soi){
m.x-=pp.x;m.y-=pp.y;m.vx-=pp.vx;m.vy-=pp.vy
m.body=p.id;m.warp=1;m.path=[[m.x,m.y]];m.enc=null;if(p.id==='mars')m.milestones.marsSoi=true;if(!m.auto)setSub(m,'loi');break}}
}else{
if(r>b.soi*1.03){
let pp=planetPos(m.body,m.time)
m.x+=pp.x;m.y+=pp.y;m.vx+=pp.vx;m.vy+=pp.vy
m.body='sun';m.warp=1;m.path=[[m.x,m.y]];m.enc=null;if(!m.auto)setSub(m,'helio')}}
b=bodyOf(m.body);r=Math.hypot(m.x,m.y,m.z||0);h=r-b.r;v=Math.hypot(m.vx,m.vy,m.vz||0)
m.speed=h<b.atm?airSpeed(m):v;m.height=Math.max(0,h)
m.fuel=m.stages.reduce((n,s)=>n+s.fuel,0);m.dvLeft=dvRemaining(m)
if(!m.auto&&m.body==='earth'&&m.phase==='out'&&!m.milestones.leo){
let orb=orbitInfo(m.x,m.y,m.vx,m.vy,EARTH.mu,EARTH.r,m.z||0,m.vz||0)
if(orb.pe>=35000){m.milestones.leo=true;setSub(m,'leo')}}
let prev=m.path.at(-1)
if(!prev||Math.hypot(m.x-prev[0],m.y-prev[1])>Math.max(4000,r*.022)){
m.path.push([m.x,m.y]);if(m.path.length>160)m.path.shift()}
if(m.spin&&m.body==='earth'&&r<=b.r)v=Math.hypot(m.vx-m.spin*m.y,m.vy+m.spin*m.x,m.vz||0)
let maxLandV=(m.hasLegs&&(m.legsOpen||m.auto))?15:8
if(r<=b.r){
m.impactSpeed=v
if(m.body==='sun'){
m.phase='lost';m.sub='lost';m.burn=0;m.reason='Корабль сгорел в фотосфере '+(b.name||'Соляриса')
}else if(b.gas){
m.phase='lost';m.sub='lost';m.burn=0;m.reason='Корабль раздавлен атмосферой газового гиганта '+b.name
}else if(m.body!=='earth'){
if(v<=maxLandV){m.phase='landed';m.sub='landed';m.milestones.landed=true;m.vx=m.vy=m.vz=0;m.throttle=0;m.burn=0;m.speed=0;m.height=0;m.warp=1;let k=b.r/r;m.x*=k;m.y*=k;m.z=(m.z||0)*k}
else{m.phase='lost';m.sub='lost';m.burn=0;m.reason='Жёсткая посадка на '+b.name+' ('+Math.round(v)+' м/с, предел '+maxLandV+' м/с)'}
}else if(m.milestones.liftoff&&m.age>6){
if(m.phase==='back'&&v<=maxLandV){m.phase='done';m.sub='done';m.vx=m.vy=m.vz=0;m.throttle=0;m.burn=0;m.speed=0;m.height=0;m.warp=1}
else if(v<=maxLandV){m.phase='lost';m.sub='lost';m.burn=0;m.reason='Аварийное прекращение полёта на '+EARTH.name}
else{m.phase='lost';m.sub='lost';m.burn=0;m.reason='Жёсткая посадка на '+EARTH.name+' ('+Math.round(v)+' м/с, предел '+maxLandV+' м/с)'}
}else{let k=(EARTH.r+.5)/r;m.x*=k;m.y*=k;m.z=(m.z||0)*k;if(m.vx*m.x+m.vy*m.y+(m.vz||0)*(m.z||0)<0){m.vx=0;m.vy=0;m.vz=0}}
}else if(m.body==='sun'&&r>1.35e9){m.phase='lost';m.sub='lost';m.burn=0;m.reason='Корабль покинул систему Гелион'}}

const flightLive=m=>m&&['out','back','drill'].includes(m.phase)

function runFlights(s,dt,onDone){
let changed=false
for(let t of Object.values(s.towns||{})){
let m=t.mission
if(!flightLive(m))continue
let level=t.lots.find(b=>b[0]===29)?.[1]||1
// Accumulate real seconds. A change in warp only affects the time
// remaining after that step, never the past part of a long frame.
let bank=(m.bank||0)/(m.bankWarp||m.warp||1)+dt
while(flightLive(m)){
 const w=m.phase==='drill'?1:m.warp||1
 const near=m.height<35000||m.burn>0||m.sub==='tli'
 const maxStep=m.auto?Math.min(1.6,w/20):Math.min(w/60,near?.08:1.6)
 const step=m.phase==='drill'?.1:maxStep
 if(bank+1e-11<step/w)break
 bank-=step/w
 motion(m,step,level)
if(m.phase==='done'){t.minerals??=[0,0];t.minerals[m.ore]+=m.cargo;if(onDone)onDone(t);else if(t.xp!=null)t.xp+=35}
if(!flightLive(m))changed=true}
m.bankWarp=m.warp||1;m.bank=flightLive(m)?Math.max(0,bank)*m.bankWarp:0}
return changed}

function launchReturn(m){
let b=bodyOf(m.body),r=Math.hypot(m.x,m.y,m.z||0)||b.r,ux=m.x/r,uy=m.y/r
m.phase='back';m.sub='moon_ascent';m.age=0;m.auto=true;m.chute=1;m.warp=1;m.throttle=0;m.engineOn=true;m.omega=0;m.wx=0;m.wy=0;m.wz=0;m.gimbal=0;m.gimbalPitch=0;m.debris=[]
m.x=ux*(b.r+1);m.y=uy*(b.r+1);m.z=0;m.vx=0;m.vy=0;m.vz=0;m.angle=Math.atan2(uy,ux);m.q=qFromAngleZ(m.angle);m.path=[[m.x,m.y]]}

function previewFlight(raw,ore=0,level=1){
let m=createMission(raw,true),t={lots:[[29,level]],mission:m,minerals:[0,0],xp:0},s={towns:[t]}
for(let i=0;i<2400&&m.phase==='out';i++)runFlights(s,1.5)
if(m.phase==='landed'){m.phase='drill';m.ore=ore;m.age=0;for(let i=0;i<40&&m.phase==='drill';i++)runFlights(s,1)}
if(m.phase==='loaded'){launchReturn(m);for(let i=0;i<2400&&m.phase==='back';i++)runFlights(s,1.5)}
return m}

return {partsTouch,G0,AU_M,SUN,PLANETS,BODY_BY_ID,EARTH,MOON,MARS,CELL_M,PARTS,SFS_PARTS,PART_BY_ID,PRESETS,earthBody,lunarBody,marsBody,planetPos,bodyOf,targetBody,qRot,qConj,normalizeConfig,compileBlueprint,design,orbitInfo,conicPoints,predictEncounter,massOf,dvRemaining,computeInertia,stageRocket,createMission,launchReturn,motion,runFlights,flightLive,previewFlight}
})()
if(typeof module!=='undefined')module.exports=Space
