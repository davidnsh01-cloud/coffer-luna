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

// One grid unit is CELL_M metres. A port is a diameter in grid units,
// independent from the bounding box (nose, adapter, skirt, folded leg).
// This catalogue is shared by the client, solo physics and LAN authority.
const SFS_PARTS=[
 ['pod','base','Капсула «Селена»',2,2,1.5,0,10,{top:.8,crew:2},'Два места · система ориентации RCS · узел спасения сверху'],
 ['chute','base','Парашют ПС-1',2,1,.2,0,6,{top:0,bottom:.8,isChute:true,canopy:930},'Вытяжной и основной купол'],
 ['chute_xl','base','Парашют «Трио»',2,1,.32,0,11,{top:0,bottom:.8,isChute:true,canopy:1340},'Три купола для тяжёлого груза'],
 ['shield','base','Тепловой щит ТЗ-2',2,1,.26,0,5,{isShield:true,ablation:1},'Защита дна и отстрел служебного блока'],
 ['shield_plus','base','Щит «Базальт»',2,1,.41,0,12,{isShield:true,ablation:1.8},'Усиленная теплозащита для быстрого входа'],
 ['legs','base','Опора посадки',1,2,.25,0,3,{isLegs:true,radial:true},'Телескопическая опора с амортизатором · ход 39 см'],
 ['drill_s','base','Бур «Геолог-6»',2,1,.4,0,18,{capacity:6,isDrill:true},'Грузовой отсек на 6 ед. руды'],
 ['drill_l','base','Бур «Титан-20»',2,2,1.2,0,80,{capacity:20,isDrill:true},'Добыча до 20 ед. за экспедицию'],

 ['t_sm','tanks','Бак Т-4',2,2,.55,4.5,10,{},'Компактный посадочный блок'],
 ['t_trim','tanks','Бак Т-2',2,1,.3,2,7,{},'Для точной подгонки массы'],
 ['t_md','tanks','Бак Т-8',2,3,1,8.5,18,{},'Для перелёта и посадки'],
 ['t_lg','tanks','Бак Т-14',2,4,1.6,14,22,{},'Верхняя ступень или ускоритель'],
 ['t_3s','tanks','Бак М-13',3,3,1.45,13,20,{},'Короткий орбитальный блок'],
 ['t_3l','tanks','Бак М-25',3,6,2.73,25,27,{},'Удлинённый разгонный блок'],
 ['t_short','tanks','Бак «Кольцо»',4,1,.92,7,17,{},'Плоский резервуар широкой ступени'],
 ['t_hd','tanks','Бак «Титан-24»',4,4,2.7,24,28,{},'Для среднего носителя'],
 ['t_xl','tanks','Бак «Гигант-36»',4,5,4,36,32,{},'Запас для тяжёлой ступени'],
 ['t_atlas','tanks','Бак «Атлас-52»',4,9,5.2,52,37,{},'Цельная секция первой ступени'],
 ['t_6s','tanks','Бак «Полюс-68»',6,6,7.2,68,58,{},'Сверхтяжёлая ступень'],
 ['t_6l','tanks','Бак «Полюс-118»',6,11,11.7,118,83,{},'Большой запас для межпланетных миссий'],

 ['e_tiny','engines','«Колибри»',2,1,.45,0,18,{thrust:55,isp:360,bells:1},'Экономичный лунный двигатель'],
 ['e_lander','engines','«Искра»',2,1,.76,0,22,{thrust:92,isp:330,bells:4},'Четыре сопла для посадки'],
 ['e_orb','engines','«Вектор»',2,2,1.1,0,20,{thrust:150,isp:345,bells:1},'Вакуумный двигатель для манёвров'],
 ['e_transfer','engines','«Вега»',2,3,1.72,0,39,{thrust:230,isp:367,bells:1},'Длинное сопло для перелётов'],
 ['e_main','engines','«Ястреб»',2,2,2.5,0,24,{thrust:580,isp:300,bells:1},'Стартовый двигатель для лёгких ракет'],
 ['e_3v','engines','«Лира»',3,3,2.12,0,35,{thrust:415,isp:373,bells:1},'Криогенный разгонный блок'],
 ['e_3s','engines','«Стриж»',3,2,3.1,0,31,{thrust:860,isp:310,bells:3},'Три стартовых сопла'],
 ['e_heavy','engines','«Титан»',4,2,4.8,0,30,{thrust:1250,isp:305,bells:4},'Главный двигатель тяжёлого носителя'],
 ['e_4v','engines','«Пульсар»',4,3,3.47,0,49,{thrust:715,isp:356,bells:2},'Два вакуумных сопла'],
 ['e_4s','engines','«Каскад»',4,3,6.2,0,48,{thrust:1860,isp:316,bells:5},'Пять камер на общей раме'],
 ['e_6s','engines','«Зенит»',6,3,10.2,0,78,{thrust:3580,isp:311,bells:9},'Девять камер для сверхтяжёлой ракеты'],
 ['srb','engines','Ускоритель «Факел»',2,8,2.1,10,21,{thrust:420,isp:269,bells:1,solid:true,top:0,bottom:0},'Боковой · твёрдое топливо до выгорания'],
 ['srb_l','engines','Ускоритель «Факел-М»',2,12,3.4,18,33,{thrust:635,isp:276,bells:1,solid:true,top:0,bottom:0},'Боковой · увеличенное время работы'],

 ...[2,3,4,6].map(w=>['sep_'+w,'stages','Разделитель С-'+w,w,1,.125*w,0,1+1.5*w|0,{isSep:true},'Отделяет нижнюю ступень вместе с юбкой']),
 ['sep_r','stages','Боковой отделитель',1,2,.2,0,6,{isRadialSep:true,radial:true},'Пара захватов для ускорителя'],
 ...[[2,3],[2,4],[3,4],[4,6],[3,2],[4,3],[4,2],[6,4]].map(([top,bottom])=>[
  'ad_'+top+bottom,'adapters','Переход '+top+' → '+bottom,Math.max(top,bottom),Math.abs(top-bottom)>1?2:1,
  .05*(top+bottom),0,top+bottom,{top,bottom,adapter:true},(top<bottom?'Расширение':'Сужение')+' корпуса сверху вниз']),
 ['fairing','aero','Обтекатель «Жемчуг»',2,1,.34,0,7,{isFairing:true,shell:.25,cover:2.6},'Две створки вокруг капсулы · сброс в полёте'],
 ['fairing_l','aero','Обтекатель «Купол»',4,2,.66,0,17,{isFairing:true,shell:.46,cover:4,top:2},'Защита груза и переход на широкую ступень'],
 ['fairing_stage','aero','Обтекатель «Орбита»',4,1,1.35,0,26,{isFairing:true,isSep:true,shell:.88,cover:4.36,top:2},'Скрывает посадочную ступень · встроенный разделитель'],
 ['cone','aero','Конус К-2',2,1,.15,0,3,{isCone:true,top:0},'Снижает сопротивление ускорителя'],
 ['cone_3','aero','Конус К-3',3,2,.28,0,5,{isCone:true,top:0},'Обтекаемый нос среднего блока'],
 ['cone_4','aero','Конус К-4',4,3,.42,0,7,{isCone:true,top:0},'Нос тяжёлого бокового блока'],
 ['fin','aero','Стабилизатор',1,2,.083,0,1,{radial:true,fin:.68},'Стабилизация на атмосферном участке'],
 ['fin_delta','aero','Крыло «Дельта»',2,3,.159,0,4,{radial:true,fin:1.35},'Большая площадь для тяжёлого носителя']
].map(([id,cat,name,w,h,dry,fuel,cost,features,desc])=>({id,cat,name,w,h,dry,fuel,cost,desc,
 top:features.radial?0:w,bottom:features.radial?0:w,...features}))
const PART_BY_ID=Object.assign(Object.create(null),Object.fromEntries(SFS_PARTS.map(p=>[p.id,p])))
const LIMITS={minY:-16,maxY:64,maxWidth:24,count:80}
const labelPort=n=>(n*CELL_M).toFixed(2).replace('.',',')+' м'

// Presets use the same ports and bounding boxes as a hand-built stack.
// Rows count downwards from the top of the capsule, including the skirt.
function series(name,stack,side=[],target='moon'){
 let bp=[],y=-1
 for(const id of stack.split(' ')){
  const d=PART_BY_ID[id],x=-d.w/2
  bp.push([id,x,y,x]);y+=d.h
 }
 for(const [host,extra,count=4,axis=0] of side){
  const at=bp.findLast(p=>p[0]===host),d=PART_BY_ID[host],base=at[2]+d.h
  for(const [ux,uz] of [[1,0],[-1,0],[0,1],[0,-1]].slice(axis,axis+count)){
   for(const [id,dy,gap=0] of extra){
    const w=PART_BY_ID[id].w,r=(d.w+w)/2+gap
    bp.push([id,r*ux-w/2,base+dy,r*uz-w/2])
   }
  }
 }
 return {name,cfg:{bp},target}
}
const landing=id=>[id,[['legs',-2]]]
const vanes=(id,count=4,axis=0)=>[id,[['fin',-2]],count,axis]
const liquid=[['sep_r',-4],['cone',-5,1],['t_lg',-4,1],['e_main',0,1]]
const crew='chute pod shield fairing drill_s t_md e_tiny sep_2 t_lg e_orb sep_2 ad_24 '
const PRESETS=[
 series('Орбитальный тест','chute pod shield t_md e_orb sep_2 t_lg e_main'),
 series('Стандарт «Лунара»',crew+'t_atlas e_heavy',[landing('t_md'),vanes('t_atlas')]),
 series('Тяжёлый рудовоз · 4 блока','chute_xl pod shield_plus fairing drill_l t_lg e_orb sep_2 ad_23 t_3l e_3v sep_3 ad_34 t_atlas e_4s',
  [landing('t_lg'),['t_atlas',liquid]]),
 series('«Рассвет» · ускорители','chute_xl pod shield_plus drill_s t_md e_lander fairing_stage t_xl e_4v sep_4 ad_46 t_6l e_6s',
  [landing('t_md'),['t_6l',[['sep_r',-5],['srb_l',-9,1]],2],['t_6l',[['fin_delta',-3]],2,2]]),
 series('Дальний рейс «Охрия»','chute_xl pod shield_plus fairing drill_s t_lg e_orb sep_2 ad_24 t_hd e_4v sep_4 ad_46 t_6l e_6s',
  [landing('t_lg'),['t_6l',[['sep_r',-6],['cone',-7,1],['t_sm',-6,1],['t_lg',-4,1],['e_main',0,1]]]],'mars'),
 series('«Полюс» · лунный экспресс','chute_xl pod shield_plus fairing drill_s t_md e_lander sep_2 ad_23 t_3l e_3v sep_3 ad_34 t_atlas e_4s',
  [landing('t_md'),['t_atlas',[['sep_r',-5],['srb_l',-9,1]],2],['t_atlas',[['fin_delta',-3]],2,2]])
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
  const tk=clamp(Math.round(raw[1]??1),0,2),dr=clamp(Math.round(raw[2]??0),0,2)
  const bp=cloneBp((tk>=2?PRESETS[2]:PRESETS[1]).cfg.bp)
  const drill=bp.find(p=>PART_BY_ID[p[0]].isDrill),id=dr>=1?'drill_l':'drill_s'
  if(drill&&drill[0]!==id){
   const delta=PART_BY_ID[id].h-PART_BY_ID[drill[0]].h
   for(const p of bp)if(p[2]>drill[2])p[2]+=delta
   drill[0]=id
  }
  return {bp}
 }
 const list=Array.isArray(raw?.bp)?raw.bp:Array.isArray(raw)?raw:null
 if(!list)return {bp:cloneBp(PRESETS[1].cfg.bp)}
 const bp=[],edge=LIMITS.maxWidth/2
 for(const item of list.slice(0,LIMITS.count)){
  if(!Array.isArray(item)||item.length<3)continue
  const id=String(item[0]),def=PART_BY_ID[id]
  if(!def)continue
  const x=clamp(snapHalf(+item[1]||0),-edge,edge-def.w)
  const y=clamp(Math.round(+item[2]||0),LIMITS.minY,LIMITS.maxY-def.h)
  const z=item[3]==null?defaultGz(def):clamp(snapHalf(+item[3]||0),-edge,edge-def.w)
  bp.push([id,x,y,z])
 }
 return {bp}
}

// Inserting an in-line part moves the whole lower stack, including its
// attached side blocks. Never rescale, stretch or compress a fitted part.
function resizeStack(bp,index,next){
 const out=cloneBp(bp),p=out[index],d=PART_BY_ID[p?.[0]],n=PART_BY_ID[next]
 if(!d||d.radial||!n||n.radial)return null
 const delta=n.h-d.h
 const axis=out.map(pack)
 const a=axis[index],bottom=p[2]+d.h,related=new Set()
 for(const item of axis)if(item.gy>=bottom&&inline(a,item))related.add(item)
 // Side modules may extend upwards past the plane of the edited joint.
 for(const item of related)for(const v of axis)
  if(v!==a&&!related.has(v)&&partsTouch(item,v)&&!inline(v,a))related.add(v)
 for(const item of related)out[item.i][2]+=delta
 p[0]=next;p[1]+=(d.w-n.w)/2;p[3]+=(d.w-n.w)/2
 return out
}
function fitStack(bp){
 let out=cloneBp(bp)
 for(let n=0;n<12;n++){
  const items=out.map(pack)
  let changed=false
  for(const a of items){
   if(!a.def.bottom)continue
   const b=items.find(b=>b.gy===a.gy+a.def.h&&inline(a,b)&&b.def.top)
   if(!b||a.def.bottom===b.def.top)continue
   const fit=PART_BY_ID['ad_'+a.def.bottom+b.def.top]||
    (PART_BY_ID['ad_4'+b.def.top]&&PART_BY_ID['ad_'+a.def.bottom+4])
   if(!fit)continue
   if(a.def.thrust){
    if(!b.def.isSep||b.def.isFairing)continue
    out=resizeStack(out,b.i,'sep_'+a.def.bottom)
   }else{
    const base=b.gy
    if(!inline(a,items.find(p=>p.def.crew)||a))continue
    // Use the same link walk as a replacement to include long boosters.
    const insert=[fit.id,b.gx+(b.def.w-fit.w)*.5,base,b.gz+(b.def.w-fit.w)*.5]
    const moving=new Set(items.filter(p=>p.gy>=base&&inline(a,p)))
    for(const part of moving)for(const v of items)
     if(!moving.has(v)&&!inline(v,a)&&partsTouch(part,v))moving.add(v)
    for(const v of moving)out[v.i][2]+=fit.h
    out.push(insert)
   }
   changed=true;break
  }
  if(!changed)break
 }
 return out
}

function bounds(bp){
 return bp.length<=LIMITS.count&&bp.every(p=>{
  const d=PART_BY_ID[p?.[0]],edge=LIMITS.maxWidth/2
  return !!d&&Array.isArray(p)&&p.length>=3&&p.length<=4&&[p[1],p[2],p[3]??-d.w*.5].every(Number.isFinite)&&
   [p[1],p[3]??-d.w*.5].every(v=>Number.isInteger(v*2)&&v>=-edge&&v+d.w<=edge)&&
   Number.isInteger(p[2])&&p[2]>=LIMITS.minY&&p[2]+d.h<=LIMITS.maxY
 })
}

function partsOverlap(a,b){
return a.gx<b.gx+b.def.w-1e-4&&a.gx+a.def.w>b.gx+1e-4&&a.gy<b.gy+b.def.h-1e-4&&a.gy+a.def.h>b.gy+1e-4&&a.gz<b.gz+b.def.w-1e-4&&a.gz+a.def.w>b.gz+1e-4}

function pack(p,i){
 const def=PART_BY_ID[p[0]],gz=p[3]??-def.w/2
 return {i,id:p[0],def,gx:p[1],gy:p[2],gz,raw:[p[0],p[1],p[2],gz]}
}
const inline=(a,b)=>Math.abs(a.gx-b.gx+(a.def.w-b.def.w)/2)<.001&&Math.abs(a.gz-b.gz+(a.def.w-b.def.w)/2)<.001
function axisMate(a,b){
 const hi=a.def,lo=b.def
 if(!hi.bottom||hi.bottom!==lo.top)return false
 if(hi.thrust&&!lo.isSep)return false
 if(lo.isChute||lo.isCone||lo.crew&&!hi.isChute)return false
 if(hi.isChute&&!lo.crew||lo.isShield&&!hi.crew)return false
 if(lo.isSep&&(hi.isSep||hi.isShield)||lo.isFairing&&(lo.isSep?!hi.thrust:!hi.isShield&&!hi.crew&&!hi.isDrill))return false
 return true
}
function partsTouch(a,b){
 if(a.gy+a.def.h===b.gy)return inline(a,b)&&axisMate(a,b)
 if(b.gy+b.def.h===a.gy)return inline(a,b)&&axisMate(b,a)
 if(a.gy>=b.gy+b.def.h||b.gy>=a.gy+a.def.h)return false
 if(a.def.radial===b.def.radial)return false
 const [flank,host]=a.def.radial?[a,b]:[b,a]
 if(host.def.cat!=='tanks'&&!(flank.def.isRadialSep&&host.def.solid))return false
 const dx=Math.abs(a.gx-b.gx+(a.def.w-b.def.w)/2),dz=Math.abs(a.gz-b.gz+(a.def.w-b.def.w)/2)
 return Math.min(dx,dz)<.001&&Math.abs(Math.max(dx,dz)-(a.def.w+b.def.w)/2)<.001
}
function extent(bp){
 let top=Infinity,bottom=-Infinity,radius=0,cover=null
 for(const p of bp){
  const {def:d,gx,gy,gz}=pack(p)
  top=Math.min(top,gy);bottom=Math.max(bottom,gy+d.h)
  radius=Math.max(radius,Math.abs(gx+d.w/2)+d.w/2,Math.abs(gz+d.w/2)+d.w/2)
  if(d.isFairing)cover={p,d,base:gy,width:d.cover}
 }
 if(!bp.length)return {top:0,bottom:0,radius:0,height:0,cover:null}
 if(cover){
  cover.shoulder=top+.16
  cover.top=top-Math.max(2.4,cover.width*.97)
  top=cover.top;radius=Math.max(radius,cover.width/2)
 }
 return {top,bottom,radius,height:(bottom-top)*CELL_M,cover}
}

function compileBlueprint(raw){
let cfg=normalizeConfig(raw),bp=cfg.bp,items=bp.map(pack)
 let errors=[],warnings=[],overlapIdx=[],disconnectedIdx=[],badPorts=[]
 const shape=extent(bp)
 if(raw?.bp&&Array.isArray(raw.bp)&&!bounds(raw.bp))errors.push('Проверь размеры и состав чертежа')
 const bad=(message,...parts)=>{
  if(!errors.includes(message))errors.push(message)
  for(const item of parts)badPorts.push(item.i)
 }
 let n=items.length,adj=Array.from({length:n},()=>[])
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  const a=items[i],b=items[j]
  if(partsOverlap(a,b)){overlapIdx.push(i,j);continue}
  if(partsTouch(a,b)){adj[i].push(j);adj[j].push(i);continue}
  const [hi,lo]=a.gy<b.gy?[a,b]:[b,a]
  if(hi.gy+hi.def.h!==lo.gy||!inline(a,b)||a.def.radial||b.def.radial)continue
  const x=hi.def.bottom,y=lo.def.top
  if(hi.def.thrust&&!lo.def.isSep)bad('Под двигателем нужен разделитель ступени',hi,lo)
  else if(x&&y&&x!==y)bad('Разный диаметр · нужен переход '+labelPort(x)+' → '+labelPort(y),hi,lo)
  else bad('Нет стыка между деталями · '+hi.def.name+' и '+lo.def.name,hi,lo)
 }
 if(overlapIdx.length)errors.unshift('Детали перекрываются')
 let pods=items.filter(x=>x.def.crew)
 if(pods.length===0)errors.push('Добавь капсулу «Селена»')
 else if(pods.length>1)errors.push('Оставь только одну капсулу')
 const fair=items.filter(x=>x.def.isFairing),shield=items.find(x=>x.def.isShield)
 if(fair.length>1)bad('Оставь один головной обтекатель',...fair)
 if(fair.length){
  const base=fair[0]
  for(const v of items)if(v.gy<base.gy){
   const d=v.def,dx=Math.abs(v.gx-base.gx+(d.w-base.def.w)/2),dz=Math.abs(v.gz-base.gz+(d.w-base.def.w)/2)
   const fits=Math.max(dx,dz)+d.w/2<=base.def.cover/2
   if(!fits||d.solid||d.isRadialSep||d.fin||(!base.def.isSep&&(d.thrust||d.radial||d.isSep)))
    bad('Подбери обтекатель по размеру груза',v,base)
  }
 }
 const jointErrors=[...errors],jointParts=[...new Set(badPorts)]
 if(pods.length)for(const p of items){
  const d=p.def,links=adj[p.i].map(i=>items[i])
  if(d.isShield&&!links.some(a=>a.def.crew))bad('Щит ставится под капсулой',p)
  if(d.isChute&&!links.some(a=>a.def.crew))bad('Закрепи парашют сверху капсулы',p)
  if(d.isRadialSep){
   const joins=links.filter(v=>inline(v,pods[0])),outer=links.filter(v=>!inline(v,pods[0]))
   if(!joins.length||!outer.length)bad('Закрепи ускоритель на боковом отделителе',p)
  }else if(d.radial){
   if(!links.some(v=>inline(v,pods[0])))bad('Боковое крепление ставится на центральный бак',p)
   if(links.some(v=>!inline(v,pods[0])))bad('Оставь зазор между креплением и ускорителем',p)
  }else if(d.solid&&!links.some(v=>v.def.isRadialSep))bad('Ускорителю нужен боковой отделитель',p)
  else if(d.isSep&&!links.some(v=>v.gy>=p.gy+d.h))bad('Добавь ступень под разделителем',p)
 }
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

for(const group of radialGroups.values()){
 const blocks=new Map()
 for(const x of group)if(!x.def.isRadialSep){
  const key=(x.gx+x.def.w*.5)+'/'+(x.gz+x.def.w*.5)
  if(!blocks.has(key))blocks.set(key,[])
  blocks.get(key).push(x)
 }
 let model
 for(const column of blocks.values()){
  if(!column.some(x=>x.def.fuel)||!column.some(x=>x.def.thrust))bad('На каждом ускорителе нужны топливо и двигатель',...column)
  const kind=column.slice().sort((a,b)=>a.gy-b.gy).map(p=>p.id).join('/')
  if(model&&model!==kind)bad('Ускорители одной ступени должны совпадать',...column)
  model=kind
 }
}
const centre=pods[0]||items[0]
if(centre){
 const legs=items.filter(p=>p.def.isLegs)
 if(legs.length&&legs.length<3)warnings.push('Для устойчивой посадки установи четыре опоры')
 for(const group of radialGroups.values()){
  const thrust=group.filter(p=>p.def.thrust)
  const offset=thrust.reduce((v,p)=>[v[0]+p.gx+p.def.w*.5-centre.gx-centre.def.w*.5,v[1]+p.gz+p.def.w*.5-centre.gz-centre.def.w*.5],[0,0])
  if(Math.hypot(...offset)>.01)bad('Уравновесь ускорители · включи симметрию 2× или 4×',...thrust)
 }
}
let maxLayer=Math.max(0,...layerOf)
let payloadDry=0,payloadParts=[],hasChute=false,hasLegs=false,capacity=0
for(let x of items){
if(x.def.isChute)hasChute=true
if(x.def.isLegs)hasLegs=true
if(x.def.capacity)capacity+=x.def.capacity}
if(!hasChute)warnings.push('Для возвращения нужен парашют')
if(!shield)warnings.push('Без щита капсула вернётся с тяжёлым разгонным блоком')
if(!hasLegs)warnings.push('Нет опор — у сопла почти нет запаса хода')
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
if(coreFuel>0&&!coreThrust)bad('У бака нет двигателя · ступень '+(l+1),...core)
if(coreThrust>0&&!coreFuel)bad('Подключи бак к двигателю · ступень '+(l+1),...core)
if(rad.length&&!coreThrust)bad('Не хватает центрального двигателя',...core)
if(l>0&&!coreThrust&&!coreFuel)bad('Пустая ступень · проверь разделители',...core)
layers.push({layer:l,prop,coreFuel,coreDry,coreThrust,coreIsp,coreMdot,rad,radFuel,radDry,radThrust,radIsp,radMdot})}

let stages=[]
for(let i=layers.length-1;i>=0;i--){
let L=layers[i],coreParts=L.prop.map(x=>x.raw),radParts=L.rad.map(x=>x.raw)
if(L.rad.length>0&&(L.radFuel>0||L.radThrust>0)){
const duration=L.radMdot&&L.coreMdot?Math.min(L.radFuel/L.radMdot,L.coreFuel/L.coreMdot):0
const coreUsed=L.coreMdot*duration||0
let effThrust=L.coreThrust+L.radThrust
let totMdot=L.coreMdot+L.radMdot
let effIsp=totMdot>0?effThrust/(totMdot*G0):L.coreIsp
let coreRemFuel=Math.max(0,L.coreFuel-coreUsed)
const parallel={solid:L.rad.some(x=>x.def.solid),booster:L.radThrust,isp:L.radIsp,left:L.radFuel,initial:L.radFuel,core:coreUsed,main:L.coreFuel}
if(L.radFuel/L.radMdot>L.coreFuel/L.coreMdot)bad('Центральный бак опустеет раньше ускорителей',...L.rad)
stages.push({id:'s'+(i+1)+'b',name:'Ускорители',dry:L.radDry,fuel:L.radFuel+coreUsed,maxFuel:L.radFuel+coreUsed,thrust:effThrust,isp:effIsp,boosters:L.rad.filter(x=>x.def.isRadialSep).length,parts:radParts,parallel})
if(coreRemFuel>0||L.coreDry>0||L.coreThrust>0){
stages.push({id:'s'+(i+1),name:'Ступень '+(i+1),dry:L.coreDry,fuel:coreRemFuel,maxFuel:coreRemFuel,thrust:L.coreThrust,isp:L.coreIsp,boosters:0,parts:coreParts})}
}else if(L.coreFuel>0||L.coreThrust>0){
stages.push({id:'s'+(i+1),name:'Ступень '+(i+1),dry:L.coreDry,fuel:L.coreFuel,maxFuel:L.coreFuel,thrust:L.coreThrust,isp:L.coreIsp,boosters:0,parts:coreParts})
}else{
payloadDry+=L.coreDry;payloadParts.push(...coreParts)}}

if(!stages.length){
errors.push('Добавь топливный бак и двигатель')
stages.push({id:'s1',name:'Ступень 1',dry:.1,fuel:0,maxFuel:0,thrust:0,isp:300,boosters:0,parts:[]})}

const thrustAtSeaLevel=s=>s.thrust*(s.isp>=340?.88:.95)
let upperMass=payloadDry,totalDv=0
for(let i=stages.length-1;i>=0;i--){
let st=stages[i],m0=upperMass+st.dry+st.fuel,mf=upperMass+st.dry
st.m0=m0;st.mf=mf;st.dv=st.fuel>1e-4&&st.thrust>0?st.isp*G0*Math.log(m0/mf):0
let lift=thrustAtSeaLevel(st)
if(st.parallel)lift=thrustAtSeaLevel(stages[i+1])+st.parallel.booster*(st.parallel.isp>=340?.88:.95)
st.twrEarth=lift/(m0*EARTH.mu/EARTH.r**2);st.twrMoon=st.thrust/(m0*MOON.mu/MOON.r**2)
st.burnTime=st.thrust>0?st.fuel/(st.thrust/(st.isp*G0)):0
totalDv+=st.dv;upperMass=m0}

const finalLayer=layers[0]?.layer??0
for(const x of items)if((x.def.isLegs||x.def.isDrill)&&layerOf[x.i]>finalLayer)bad('Опоры и бур оставь на посадочной ступени',x)
const fins=items.reduce((n,x)=>n+(x.def.fin||0),0)
let cost=items.reduce((s,x)=>s+x.def.cost,0)
let fuel=stages.reduce((s,st)=>s+st.fuel,0)
let dry=payloadDry+stages.reduce((s,st)=>s+st.dry,0)
let liftoffTwr=stages[0].twrEarth
if(!errors.length&&stages[0].thrust<=0)errors.push('Добавь двигатель на первую ступень')
else if(!errors.length&&liftoffTwr<1.01)errors.push('Тяговооружённость '+liftoffTwr.toFixed(2)+' < 1.01 — не взлетит')

return {cfg,cost,capacity,hasChute,hasLegs,hasShield:!!shield,hasFairing:!!fair.length,shape,fins,jointErrors,jointParts,badPorts:[...new Set(badPorts)],payloadDry,payloadParts,stages,totalDv,totalMass:upperMass,liftoffTwr,force:stages[0].thrust,fuel,dry,valid:errors.length===0,error:errors[0]||'',errors,warnings,overlapIdx:[...new Set(overlapIdx)],disconnectedIdx}}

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

// Accelerations are in non-rotating axes, relative to the centre of the
// selected body. The SOI is a change of origin, never an engine impulse.
// In the Earth-Moon pair use BOTH fields even during approach and escape.
// Subtract the acceleration of the prescribed circular lunar ephemeris
// when changing origin. The Moon is a test body on its published orbit.
function pointField(mu,x,y,z){
 const d2=Math.max(1,x*x+y*y+z*z),f=-mu/(d2*Math.sqrt(d2))
 return [x*f,y*f,z*f]
}
function ramp(lo,hi,x){
 const u=clamp((x-lo)/(hi-lo),0,1)
 return u*u*(3-2*u)
}
function gravityAt(b,x,y,z,t){
 const a=pointField(b.mu,x,y,z)
 if(b===MOON){
  const u=lunarBody(t),p=pointField(EARTH.mu,x+u.x,y+u.y,z)
  const w2=MOON.omega**2
  a[0]+=p[0]+u.x*w2;a[1]+=p[1]+u.y*w2;a[2]+=p[2]
 }else if(b===SUN){
  // Limit perturbations to each planet's neighbourhood: the miniature
  // system uses independent Kepler orbits, not a self-gravitating N-body.
  const r=Math.hypot(x,y,z)
  for(const planet of PLANETS){
   if(Math.abs(r-planet.orbitR)>planet.soi*1.48)continue
   const u=planetPos(planet.id,t),dx=x-u.x,dy=y-u.y
   const f=1-ramp(1.04,1.48,Math.hypot(dx,dy,z)/planet.soi)
   if(!f)continue
   const p=pointField(planet.mu,dx,dy,z)
   for(let i=0;i<3;i++)a[i]+=p[i]*f
  }
 }else{
  const solar=ramp(.66,.98,Math.hypot(x,y,z)/b.soi)
  if(b===EARTH&&solar<1){
   const u=lunarBody(t),p=pointField(MOON.mu,x-u.x,y-u.y,z)
   for(let i=0;i<3;i++)a[i]+=p[i]*(1-solar)
  }
  if(solar){
   const u=planetPos(b.id,t),p=pointField(SUN.mu,x+u.x,y+u.y,z)
   const w2=b.omega**2
   a[0]+=solar*(p[0]+u.x*w2);a[1]+=solar*(p[1]+u.y*w2);a[2]+=solar*p[2]
  }
 }
 return a
}

// One 3D RK4 path for spacecraft, encounter prediction and spent stages.
// Sample external bodies at the instant of each substep, including k2/k3.
function advanceOrbit(m,dt,accel){
 const mz=m.z||0,mvz=m.vz||0
 let [ax1,ay1,az1]=accel(m.x,m.y,mz,m.vx,m.vy,mvz,0)
 let x2=m.x+m.vx*dt/2,y2=m.y+m.vy*dt/2,z2=mz+mvz*dt/2,vx2=m.vx+ax1*dt/2,vy2=m.vy+ay1*dt/2,vz2=mvz+az1*dt/2
 let [ax2,ay2,az2]=accel(x2,y2,z2,vx2,vy2,vz2,dt/2)
 let x3=m.x+vx2*dt/2,y3=m.y+vy2*dt/2,z3=mz+vz2*dt/2,vx3=m.vx+ax2*dt/2,vy3=m.vy+ay2*dt/2,vz3=mvz+az2*dt/2
 let [ax3,ay3,az3]=accel(x3,y3,z3,vx3,vy3,vz3,dt/2)
 let x4=m.x+vx3*dt,y4=m.y+vy3*dt,z4=mz+vz3*dt,vx4=m.vx+ax3*dt,vy4=m.vy+ay3*dt,vz4=mvz+az3*dt
 let [ax4,ay4,az4]=accel(x4,y4,z4,vx4,vy4,vz4,dt)
 m.x+=dt/6*(m.vx+2*vx2+2*vx3+vx4);m.y+=dt/6*(m.vy+2*vy2+2*vy3+vy4);m.z=mz+dt/6*(mvz+2*vz2+2*vz3+vz4)
 m.vx+=dt/6*(ax1+2*ax2+2*ax3+ax4);m.vy+=dt/6*(ay1+2*ay2+2*ay3+ay4);m.vz=mvz+dt/6*(az1+2*az2+2*az3+az4)
}
function predictTransfer(m,tb){
 const b=bodyOf(m.body),o=orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r,m.z||0,m.vz||0)
 if(tb===MOON&&o.ap<1100000&&o.e<1)return {hit:false,dist:Infinity}
 const limit=tb===MOON?12000:120000,interval=tb===MOON?18:90
 const end=m.time+Math.min(o.period*.85,limit)
 const p={x:m.x,y:m.y,z:m.z||0,vx:m.vx,vy:m.vy,vz:m.vz||0}
 let best={hit:false,dist:Infinity},t=m.time
 const accel=(x,y,z,vx,vy,vz,d)=>gravityAt(b,x,y,z,t+d)
 while(t<end){
  const u=targetBody(tb.id,t),x=p.x-u.x,y=p.y-u.y,d=Math.hypot(x,y,p.z)
  if(d<best.dist){
   best={hit:d<=tb.soi,dist:d,t,x:p.x,y:p.y,z:p.z,moonX:u.x,moonY:u.y,target:tb.id}
   if(best.hit){
    best.lunarOrbit=orbitInfo(x,y,p.vx-u.vx,p.vy-u.vy,tb.mu,tb.r,p.z,p.vz)
    return best
   }
  }
  if(Math.hypot(p.x,p.y,p.z)<b.r)break
  const closing=Math.max(1,Math.hypot(p.vx-u.vx,p.vy-u.vy,p.vz))
  const dt=clamp(.92*(d-tb.soi)/closing,.25,interval)
  advanceOrbit(p,dt,accel);t+=dt
 }
 return best
}

function predictEncounter(m,targetName){
let tgt=targetName||m.target||'moon',tb=BODY_BY_ID[tgt]||MOON
if(m.physics&&(m.body==='earth'&&tgt==='moon'||m.body==='sun'&&tb.parent==='sun'))return predictTransfer(m,tb)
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

// Thruster stations on the exposed hull, in blueprint coordinates. One
// station above and one below form a force couple. Roll uses two opposed
// tangential ports on the forward ring. Physics and the mesh use this
// exact same layout, including after fairing and stage separation.
function rcsLayout(parts,open){
 let nose=null,tail=null,crew=null,cover=-Infinity
 const obstacles=[]
 for(const [k,x,y,z] of parts){
  const d=PART_BY_ID[k]
  if(!d)continue
  if(d.isFairing&&!open)cover=Math.max(cover,y+d.h)
  if(d.radial||d.fin||d.isLegs||Math.abs(x+d.w*.5)>.1||Math.abs((z??-d.w/2)+d.w*.5)>.1)
   obstacles.push([y-.36,y+d.h+.36])
  if(d.crew)crew={y:y+.81*d.h,r:d.w*.47}
 }
 obstacles.sort((a,b)=>a[0]-b[0])
 for(const [k,x,y,z] of parts){
  const d=PART_BY_ID[k]
  if(!d||y<cover||!(d.fuel>0)||d.solid||d.radial||Math.abs(x+d.w*.5)>.1||Math.abs((z??-d.w/2)+d.w*.5)>.1)continue
  // The four cardinal outlets need clear lateral paths. Avoid side
  // tanks, solid motors and the folded feet on each individual stage.
  let high=y+.22,low=y+d.h-.32
  for(const [start,end] of obstacles){
   if(start<=high&&high<=end)high=end
  }
  for(let j=obstacles.length-1;j>=0;j--){
   const [start,end]=obstacles[j]
   if(start<=low&&low<=end)low=start
  }
  if(low<high)continue
  if(!nose||high<nose.y)nose={y:high,r:d.w*.495}
  if(!tail||low>tail.y)tail={y:low,r:d.w*.495}
 }
 if(crew&&crew.y<cover)crew=null
 const a=crew||nose||{y:0,r:.64}
 if(!tail||tail.y<a.y+.4){
  // A recovered capsule retains the jets recessed into its base ring.
  tail={y:a.y+.42,r:a.r*1.04}
  a.y-=.48;a.r*=.85
 }
 const span=(tail.y-a.y)*CELL_M,roll=2*a.r*CELL_M
 return {a,tail,span,roll,force:clamp(.86+span*.58,2.45,8)}
}

// Keep the flight deck, rehearsal and authoritative LAN pilot on the
// same actuator commands. Reaction wheels and valves retain their state
// when control changes hands. Never inherit the autopilot's time warp.
const WARP_STEPS=[1,5,25,100,500,2500]
function pilot(m,cmd,sandbox=false){
 if(m.sub==='contact'||m.gear?.lifting)return
 if(!cmd||typeof cmd!=='object')return
 const axes=['turn','pitchIn','rollIn']
 const sas=['off','hold','prograde','retrograde','radial','radial_in','normal','antinormal','moon','mars'].includes(cmd.sas)||
  sandbox&&typeof cmd.sas==='string'&&Object.hasOwn(BODY_BY_ID,cmd.sas)
 const hand=sas||cmd.engineOn!=null||Number.isFinite(cmd.throttle)||Number.isFinite(cmd.throttleSet)||
  axes.some(k=>Number.isFinite(cmd[k])&&(!m.auto||cmd[k]!==0))
 const auto=hand?false:cmd.auto==null?m.auto:!!cmd.auto
 if(m.rcs&&auto!==m.auto){
  for(const k of axes)m[k]=0
  m.cmdYaw=m.cmdPitch=m.cmdRoll=0
  m.bank=(m.bank||0)/(m.bankWarp||m.warp||1)
  m.warp=m.bankWarp=1
  m.angle=m.rcs.heading??m.angle
  if(m.q)m.sasQ=m.q.slice()
 }
 m.auto=auto
 if(cmd.engineOn!=null){
  m.engineOn=!!cmd.engineOn;m.throttle=m.engineOn?(m.throttleSet??1):0
 }
 if(Number.isFinite(cmd.throttleSet)){
  m.throttleSet=clamp(cmd.throttleSet,0,1)
  if(m.engineOn)m.throttle=m.throttleSet
 }
 if(Number.isFinite(cmd.throttle)){
  m.throttle=m.throttleSet=clamp(cmd.throttle,0,1);m.engineOn=m.throttle>.005
 }
 for(const k of axes)if(Number.isFinite(cmd[k]))m[k]=clamp(Math.round(cmd[k]),-1,1)
 if(sas){m.sas=cmd.sas;if(cmd.sas==='hold'&&m.q)m.sasQ=m.q.slice()}
 if(WARP_STEPS.includes(cmd.warp))m.warp=cmd.warp
 if(cmd.fairing)jettison(m)
 if(cmd.stage)stageRocket(m)
 if(cmd.legs!=null)m.legsOpen=!!cmd.legs
 if(cmd.chute!=null&&m.hasChute&&m.chute<2)m.chute=cmd.chute?1:0
}

function gasReserve(parts,wetMass){
 const cabin=parts.find(p=>PART_BY_ID[p[0]].crew)
 return Math.min(180,(PART_BY_ID[cabin?.[0]]?.dry||.3)*120,64+wetMass*.46)
}
function controls(m){
 // The sealed reserve is included in the command module's wet equipment
 // allowance. Expelled gas is gone, even after changing pilots or staging.
 const maxKg=gasReserve(m.payloadParts,massOf(m))
 m.rcs={maxKg,kg:maxKg,spent:0,x:0,y:0,z:0,pulses:0,gas:[0,0,0],pending:[0,0,0],wheel:[0,0,0],flash:[0,0,0],hold:[0,0,0]}
}

function fitControls(m,items){
 const r=m.rcs,revision=m.stageIdx*4+Number(!!m.fairingOpen)*2+Number(!!m.capsule)
 if(revision===r.revision)return
 r.revision=revision
 r.mount=rcsLayout(items.map(a=>a[0]),m.fairingOpen)
 r.pending.fill(0);r.gas.fill(0);r.flash.fill(0);r.hold.fill(0)
 r.x=r.y=r.z=0
}

function gasUsed(m){return m.rcs?.spent*.001||0}
// Mining adds weight continuously but spends/rewards whole ore units
// only once, at the same mission milestones as before.
function oreMass(m){
 const amount=m.physics&&m.phase==='drill'?(m.capacity||0)*(m.progress||0):m.cargo||0
 return amount*.06
}
function massOf(m){
let mass=m.payloadDry+oreMass(m)-gasUsed(m)
for(let i=m.stageIdx;i<m.stages.length;i++)mass+=m.stages[i].dry+m.stages[i].fuel
return mass}

function dvRemaining(m){
let upper=m.payloadDry+oreMass(m)-gasUsed(m),dv=0
for(let i=m.stages.length-1;i>=m.stageIdx;i--){
let st=m.stages[i],m0=upper+st.dry+st.fuel,mf=upper+st.dry
if(st.fuel>1e-5)dv+=st.isp*G0*Math.log(m0/mf)
upper=m0}
return dv}

function computeInertia(m){
let items=(m.payloadParts||[]).map(p=>[p,0,false])
const parallel=m.stages[m.stageIdx]?.parallel
for(let i=m.stageIdx;i<m.stages.length;i++){
let st=m.stages[i],frac=st.maxFuel>1e-4?clamp(st.fuel/st.maxFuel,0,1):0
if(parallel&&i===m.stageIdx)frac=parallel.left/parallel.initial
if(parallel&&i===m.stageIdx+1)frac=(st.fuel+parallel.core)/parallel.main
for(let p of (st.parts||[]))items.push([p,frac,i===m.stageIdx||!!parallel&&i===m.stageIdx+1])}
if(m.rcs)fitControls(m,items)
let rollI=0
let massSum=0,mx=0,my=0,mz=0,engYSum=0,engCnt=0,minY=1e9,maxY=-1e9,minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9,hasNose=false
for(let [p,frac,isAct] of items){
let def=PART_BY_ID[p[0]];if(!def)continue
let gz=p[3]!=null?p[3]:defaultGz(def)
let pm=(def.dry||.2)+(def.fuel||0)*frac-(m.fairingOpen&&def.shell||0)-(def.crew?gasUsed(m):0)
let px=(p[1]+def.w*.5)*CELL_M,py=(p[2]+def.h*.5)*CELL_M,pz=(gz+def.w*.5)*CELL_M
massSum+=pm;mx+=pm*px;my+=pm*py;mz+=pm*pz
minX=Math.min(minX,p[1]);maxX=Math.max(maxX,p[1]+def.w)
minY=Math.min(minY,p[2]);maxY=Math.max(maxY,p[2]+def.h)
minZ=Math.min(minZ,gz);maxZ=Math.max(maxZ,gz+def.w)
if(p[0]==='cone'||p[0]==='pod'||p[0]==='chute')hasNose=true
if((def.thrust||0)>0&&isAct){engYSum+=(p[2]+def.h)*CELL_M;engCnt++}}
let cargo
const cm=oreMass(m)
if(cm>0){
 massSum+=cm
 if(m.physics){
  const item=items.find(([p])=>PART_BY_ID[p[0]].isDrill)||items.find(([p])=>PART_BY_ID[p[0]].crew)
  if(item){
   const {gx,gy,gz,def}=pack(item[0])
   cargo={mass:cm,x:(gx+def.w*.5)*CELL_M,y:(gy+def.h*.5)*CELL_M,z:(gz+def.w*.5)*CELL_M}
   mx+=cm*cargo.x;my+=cm*cargo.y;mz+=cm*cargo.z
  }
 }
}
let comX=massSum>0?mx/massSum:0,comY=massSum>0?my/massSum:0,comZ=massSum>0?mz/massSum:0,I=0
for(let [p,frac] of items){
let def=PART_BY_ID[p[0]];if(!def)continue
let gz=p[3]!=null?p[3]:defaultGz(def)
let pm=(def.dry||.2)+(def.fuel||0)*frac-(m.fairingOpen&&def.shell||0)-(def.crew?gasUsed(m):0),pw=def.w*CELL_M,ph=def.h*CELL_M
let dx=(p[1]+def.w*.5)*CELL_M-comX,dy=(p[2]+def.h*.5)*CELL_M-comY,dz=(gz+def.w*.5)*CELL_M-comZ
I+=pm*(dx*dx+dy*dy+dz*dz+(pw*pw+ph*ph)/12)
rollI+=pm*(dx*dx+dz*dz+pw*pw/8)}
if(cargo){
 const radial=(cargo.x-comX)**2+(cargo.z-comZ)**2
 I+=cargo.mass*(radial+(cargo.y-comY)**2);rollI+=cargo.mass*radial
}
if(m.rcs)m.rollI=Math.max(.75,rollI)
if(m.physics){m.comX=comX;m.comZ=comZ}
let avgEngY=engCnt>0?engYSum/engCnt:(isFinite(maxY)?maxY*CELL_M:comY+3)
let leverArm=Math.max(1.5,Math.abs(avgEngY-comY))
let halfLen=isFinite(minY)?Math.max(1.2,(maxY-minY)*CELL_M*.5):3
let spanX=isFinite(minX)?(maxX-minX)*CELL_M:2,spanZ=isFinite(minZ)?(maxZ-minZ)*CELL_M:2
let spanM=Math.max(1.4,(spanX+spanZ)*.5)
I=Math.max(2.5,I)
m.moi=I;m.comY=comY/CELL_M;m.leverArm=leverArm;m.halfLen=halfLen
if(m.model===2)flightShape(m,items,comY)
else m.dragRef=clamp(2.8+spanM*.7+(hasNose?0:3.6),3.6,13.5)
return {mass:Math.max(1,massSum),I,leverArm,halfLen}}

// Project each real column once. A cap protects its stack, and the
// stabilising moment depends on fin area and distance behind the centre.
function flightShape(m,items,comY){
 const stacks=new Map()
 let fins=0,arm=0
 for(const [p] of items){
  const d=PART_BY_ID[p[0]]
  if(d.fin){fins+=d.fin;arm+=d.fin*((p[2]+d.h*.62)*CELL_M-comY);continue}
  if(d.radial)continue
  const k=(p[1]+d.w/2)+'/'+((p[3]??-d.w/2)+d.w/2)
  let col=stacks.get(k)
  if(!col)stacks.set(k,col={w:0})
  col.w=Math.max(col.w,d.w,d.cover&&!m.fairingOpen?d.cover:0)
  if(d.isFairing&&!m.fairingOpen)col.faired=true
  if(d.solid||d.isCone)col.nose=true
  if(d.crew)col.crew=true
 }
 let area=0
 for(const col of stacks.values()){
  const cd=col.faired?.31:col.nose?.38:col.crew?.535:.96
  area+=Math.PI*(col.w*CELL_M*.5)**2*cd
 }
 m.finArea=fins;m.finArm=arm
 m.dragRef=Math.max(1.54,area+.033*fins)
}
// Debris starts at its actual mounting point, not at the centre of the
// remaining craft. Both the ejection vector and the offset follow attitude.
function shed(m,parts,sx,sy,sz,spin,half=0){
 if(!parts.length)return
 const q=m.q||qFromAngleZ(m.angle),shape=extent(parts)
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
 for(const item of parts){
  const {gx,gz,def}=pack(item)
  x0=Math.min(x0,gx);x1=Math.max(x1,gx+def.w)
  z0=Math.min(z0,gz);z1=Math.max(z1,gz+def.w)
 }
 const roof=m.fairingOpen?Math.min(...parts.map(p=>p[2])):shape.top
 const y=half?(m.coverTop+shape.cover.base)/2:(roof+shape.bottom)*.5
 const [x,yOff,z]=qRot(q,(x0+x1)*.5*CELL_M,(m.comY-y)*CELL_M,(z0+z1)*.5*CELL_M)
 const [u,v,w]=qRot(q,sx,sy,sz)
 const debris=m.debris??=[]
 debris.push({parts:cloneBp(parts),x:m.x+x,y:m.y+yOff,z:(m.z||0)+z,vx:m.vx+u,vy:m.vy+v,vz:(m.vz||0)+w,
  angle:m.angle,q:[...q],rollAxis:sz?0:2,omega:spin,age:0,puff:1,...(half?{half,cap:m.coverTop,shoulder:m.shoulder}:{fairingOpen:!!m.fairingOpen})})
 while(debris.length>12)debris.shift()
}
// Separation velocities are relative to the remaining vehicle. Apply
// the equal and opposite impulse once per group, including unburned fuel.
function separate(m,initial,pieces){
 if(!m.physics||!pieces||initial<=m.massNow)return
 const group=m.debris.slice(-pieces)
 const wet=initial-m.massNow
 let total=0,x=0,y=0,z=0
 for(const d of group){
  d.mass=d.parts.reduce((s,p)=>s+(PART_BY_ID[p[0]].dry||0),0)||.1
  total+=d.mass
  x+=(d.vx-m.vx)*d.mass;y+=(d.vy-m.vy)*d.mass;z+=(d.vz-m.vz)*d.mass
 }
 const ratio=wet/(total*initial)
 for(const d of group){
  d.mass*=wet/total
  const size=extent(d.parts),width=Math.max(CELL_M,...d.parts.map(p=>PART_BY_ID[p[0]].w*CELL_M))
  d.endArea=width*width*(d.half?.095:.34)
  d.sideArea=Math.max(d.endArea,width*size.height*(d.half?.33:.71))
 }
 for(const o of [m,...group]){o.vx-=x*ratio;o.vy-=y*ratio;o.vz-=z*ratio}
}
function jettison(m){
 if(!m.hasFairing||m.fairingOpen||m.sub==='pad')return false
 let owner=null,piece
 for(const holder of [{parts:m.payloadParts},...m.stages.slice(m.stageIdx)]){
  piece=holder.parts?.find(p=>PART_BY_ID[p[0]]?.isFairing)
  if(piece){owner=holder;break}
 }
 if(!piece)return false
 const shell=PART_BY_ID[piece[0]].shell
 if(owner.parts===m.payloadParts)m.payloadDry-=shell
 else owner.dry-=shell
 m.fairingOpen=true
 m.milestones.fairing=Math.round(m.height)
 computeInertia(m);m.massNow=massOf(m);m.dvLeft=dvRemaining(m)
 // The aft lip must move out far enough before the accelerating
 // strap-ons overtake it. Spin about each half's own midpoint.
 const outward=6.65+(m.physics?clamp(m.qDyn/1775,0,7):0)
 for(const sign of [-1,1])shed(m,[piece],sign*outward,.75,0,sign*-.26,sign)
 separate(m,m.massNow+shell,2)
 return true
}
function recover(m){
 if(!m.hasShield||m.capsule||m.body!=='earth'||m.sub==='pad'||!m.milestones.liftoff)return false
 if(m.hasFairing&&!m.fairingOpen)jettison(m)
 const parts=[...m.payloadParts,...m.stages.slice(m.stageIdx).flatMap(st=>st.parts)]
 const keep=[],service=[]
 for(const p of parts){
  const d=PART_BY_ID[p[0]]
  ;(d.crew||d.isChute||d.isShield?keep:service).push(p)
 }
 if(!keep.some(p=>PART_BY_ID[p[0]].isShield))return false
 const initial=massOf(m)
 m.capsule=m.milestones.capsule=true;m.stageIdx=m.stages.length
 m.payloadParts=keep;m.payloadDry=keep.reduce((n,p)=>n+PART_BY_ID[p[0]].dry,0)
 m.throttle=m.actualBurn=m.burn=m.fuel=m.dvLeft=m.mainBurn=m.boostBurn=0
 m.engineOn=m.legsOpen=m.hasLegs=false;m.massNow=massOf(m)
 if(m.hasChute)m.chute=Math.max(m.chute,1)
 computeInertia(m)
 shed(m,service,.2,-3,0,.15)
 if(service.length)separate(m,initial,1)
 return true
}
function stageRocket(m){
 if(m.sub==='pad'||m.sub==='contact'||m.gear?.lifting)return false
 if(m.stageIdx>=m.stages.length-1)return recover(m)
 if(!m.fairingOpen&&m.stages[m.stageIdx].parts?.some(p=>PART_BY_ID[p[0]].isFairing))jettison(m)
 const initial=massOf(m),dropped=m.stages[m.stageIdx++]
 if(dropped.parallel){
  const next=m.stages[m.stageIdx]
  next.fuel+=dropped.parallel.core
  next.maxFuel=dropped.parallel.main
 }
 m.boostBurn=0
 if(!m.auto&&!dropped.boosters){m.throttle=m.actualBurn=m.mainBurn=m.burn=0;m.engineOn=false}
 computeInertia(m)
 m.massNow=massOf(m);m.dvLeft=dvRemaining(m)
 m.fuel=m.stages.slice(m.stageIdx).reduce((v,s)=>v+s.fuel,0)
 if(dropped?.parts?.length){
  if(dropped.boosters>0){
   const sides=[[],[],[],[]]
   for(const p of dropped.parts){
    const {def,gx,gz}=pack(p),x=gx+def.w*.5,z=gz+def.w*.5
    sides[Math.abs(z)>Math.abs(x)?z<0?2:3:x<0?0:1].push(p)
   }
   for(let i=0;i<4;i++)shed(m,sides[i],[-3.6,3.6,0,0][i],-1.6,[0,0,-3.6,3.6][i],i%2?-.22:.22)
   separate(m,initial,sides.filter(batch=>batch.length).length)
  }else{
   shed(m,dropped.parts,0,-3.2,0,(m.omega||0)+.16)
   separate(m,initial,1)
   // Keep the interstage skirt with the spent tank, leaving the
   // engine itself free to ignite on the newly exposed upper stage.
   const collar=dropped.parts.find(p=>PART_BY_ID[p[0]]?.isSep)
   if(collar){
    const engine=m.stages[m.stageIdx]?.parts.find(p=>{
     const d=PART_BY_ID[p[0]]
     return d?.thrust&&!d.solid&&p[2]+d.h===collar[2]&&inline(pack(p),pack(collar))
    })
    if(engine)m.debris.at(-1).nozzle=engine[0]
   }
  }
 }
 return true
}

function createMission(raw,auto=true,target='moon'){
let d=design(raw),tgt=target==='mars'?'mars':'moon'
let m={
cfg:d.cfg,target:tgt,capacity:d.capacity,model:2,physics:3,
deployment:0,hasShield:d.hasShield,shieldLeft:d.cfg.bp.reduce((s,p)=>s+(PART_BY_ID[p[0]].ablation||0),0),
canopy:d.cfg.bp.reduce((s,p)=>s+(PART_BY_ID[p[0]].canopy||0),0),cabinHeat:0,
hasFairing:d.hasFairing,coverTop:d.shape.cover?.top,shoulder:d.shape.cover?.shoulder,fairingOpen:false,
hasChute:d.hasChute,hasLegs:d.hasLegs,payloadParts:cloneBp(d.payloadParts),
phase:'out',sub:'pad',body:'earth',
x:0,y:EARTH.r+.5,z:0,vx:0,vy:0,vz:0,angle:Math.PI/2,
q:[0,0,0,1],sasQ:[0,0,0,1],wx:0,wy:0,wz:0,
omega:0,gimbal:0,gimbalPitch:0,moi:100,comY:6,leverArm:4,halfLen:6,dragRef:5,legsOpen:false,engineOn:!!auto,throttleSet:1,debris:[],
throttle:0,actualBurn:0,turn:0,pitchIn:0,rollIn:0,cmdPitch:0,cmdYaw:0,cmdRoll:0,sas:auto?'off':'hold',auto:!!auto,warp:1,chute:0,
payloadDry:d.payloadDry,stages:d.stages.map(s=>({id:s.id,name:s.name,dry:s.dry,fuel:s.fuel,maxFuel:s.maxFuel,thrust:s.thrust,isp:s.isp,boosters:s.boosters,parallel:s.parallel?{...s.parallel}:null,parts:cloneBp(s.parts||[])})),
stageIdx:0,milestones:{liftoff:false,leo:false,tli:false,moonSoi:false,moonOrbit:false,marsSoi:false,marsOrbit:false,landed:false,tei:false,reentry:false},
time:0,age:0,cargo:0,ore:0,progress:0,fuel:d.fuel,maxFuel:d.fuel,dvLeft:d.totalDv,
massNow:d.totalMass,twrNow:d.liftoffTwr,qDyn:0,gForce:1,vEsc:Math.sqrt(2*EARTH.mu/EARTH.r),
speed:0,height:0,burn:0,heat:0,path:[[0,EARTH.r+.5]],bank:0,encT:-1,enc:null}
m.shieldMax=m.shieldLeft
controls(m);computeInertia(m);return m}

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

// One inertial sightline on both sides of the sphere of influence.
// Change the reference horizon gradually, while the ship is coasting.
function lunarTransfer(m){
 if(m.model!==2||m.body!=='earth'||m.phase!=='out'||m.sub!=='coast_moon'||m.target!=='moon')return null
 const moon=lunarBody(m.time),x=m.x-moon.x,y=m.y-moon.y
 const range=Math.hypot(x,y,m.z||0)
 if(range>=900000)return null
 const u=clamp((900000-range)/(900000-MOON.soi-5000),0,1),blend=u*u*(3-2*u)
 const roll=wrapPi(Math.atan2(y,x)-Math.atan2(m.y,m.x))
 return {range,blend,roll:roll*blend,retro:Math.atan2(moon.vy-m.vy,moon.vx-m.vx)}
}
// Predict the approach velocity at the inner boundary of the arrival frame.
// Outside the SOI integrate in solar coordinates, then use the same
// planet-relative field as the flight. Stop before atmospheric entry.
function aimPass(m,to,dx,dy){
 const p={x:m.x,y:m.y,z:m.z,vx:m.vx+dx,vy:m.vy+dy,vz:m.vz}
 let t=m.time,b=SUN,best=Infinity
 const force=(x,y,z,vx,vy,vz,d)=>gravityAt(b,x,y,z,t+d)
 let r,v,radial,side
 for(let j=0;j<380&&t<m.time+transferTime*1.23;j++){
  let {x,y,vx,vy}=p
  if(b===SUN){
   const u=planetPos(to.id,t)
   x-=u.x;y-=u.y;vx-=u.vx;vy-=u.vy
   if(Math.hypot(x,y,p.z)<=to.soi){
    b=to;p.x=x;p.y=y;p.vx=vx;p.vy=vy
   }
  }
  r=Math.hypot(x,y,p.z);v=Math.hypot(vx,vy,p.vz)
  radial=(x*vx+y*vy+p.z*p.vz)/r
  side=(x*vy-y*vx)/r
  if(r<to.soi*.535||r>best&&r<to.soi*5||t-m.time>transferTime*1.2)break
  best=r
  const dt=Math.min(155,Math.max(10,.075*r/Math.max(1,v)))
  advanceOrbit(p,dt,force);t+=dt
 }
 return {v,radial,side,r}
}
// Minimise the correction plus the expected fuel cost of setting
// periapsis. Only the predictor gets a trial impulse. The flight turns
// first and integrates the actual thrust, mass flow and resulting delta-v.
function courseCorrection(m,to){
 const rp=to.r+(to===EARTH?7200:72000)
 let best
 function check(x,y){
  const a=aimPass(m,to,x,y),dv=Math.hypot(x,y)
  const lateral=rp*Math.sqrt(a.radial*a.radial+2*to.mu*(1/rp-1/a.r))/Math.sqrt(a.r*a.r-rp*rp)
  const trim=Math.hypot(lateral-Math.abs(a.side),Math.max(0,190+a.radial))
  const off=Math.max(0,a.r/to.soi-.54)
  const score=dv+trim+off*1800+Math.max(0,a.v-1050)*.6
  if(!best||score<best.score)best={x,y,dv,trim,score}
 }
 check(0,0)
 if(best.score<225)return best
 for(let span=80;span>=5;span*=.5){
  const {x,y}=best
  check(x-span,y);check(x+span,y);check(x,y-span);check(x,y+span)
 }
 return best
}
// The Earth-Mars route starts from a parking orbit. Use the phase
// of the destination at arrival, then refine against the live state.
const transferTime=Math.PI*Math.sqrt(((EARTH.orbitR+MARS.orbitR)*.5)**3/SUN.mu)
function departureWindow(origin,target,time){
 const rate=target.omega-origin.omega
 const lead=planetPos(target.id,time).angle-planetPos(origin.id,time).angle
 const delay=wrapPi(-Math.PI-target.omega*transferTime-lead)/rate
 return time+(delay<0?delay+tau/Math.abs(rate):delay)
}
function interplanetary(m,dt,b,orb,amax){
 const forward=m.phase==='out',from=forward?EARTH:MARS,to=forward?MARS:EARTH
 const path=forward?(m.outward??={}):(m.inward??={})
 const t=m.time,dir=Math.atan2(m.vy,m.vx),h=orb.r-b.r
 if(b===from){
  if(!forward&&m.sub==='moon_ascent'){
   const radius=orb.r,up=from.mu/(radius*radius)-orb.vt*orb.vt/radius
   m.warp=1
   if(orb.pe>23400&&orb.ap<80000){
    m.throttle=0;setSub(m,'leo')
    return true
   }
   const circular=Math.sqrt(from.mu/radius),need=Math.max(0,circular+orb.vt)
   if(orb.ap>=34000)path.arc=true
   if(!path.arc){
    const pitch=1.53*ramp(50,9500,h)
    aimAngle(m,orb.posAngle-pitch,dt,.16)
    m.throttle=1
    return true
   }
   if(amax&&orb.vr<Math.max(2,need/amax*up*.58))path.inserting=true
   const correction=path.inserting&&amax?Math.asin(clamp((up-orb.vr/12)/amax,-.28,.28)):0
   aimAngle(m,orb.posAngle-Math.PI/2+correction,dt,.09)
   m.throttle=path.inserting?clamp(need/2,0,1):0
   return true
  }
  if(m.sub==='leo'){
   const epoch=path.window??=departureWindow(from,to,t+135)
   const relative=wrapPi(orb.posAngle-planetPos(from.id,t).angle)
   // Parking orbit guidance table for the scaled system. Bearings
   // are relative to the Sun-planet radius at ignition. Specific
   // escape energy (J/kg) is trimmed for timing error at the burn.
   const phi=forward?1.718:3.952
   const gap=wrapPi(relative-phi),rate=Math.max(1e-7,Math.abs(orb.vt/orb.r-from.omega))
   const crossing=t+gap/rate
   const before=epoch-(forward?740:400)
   m.throttle=0
   if(!path.align&&(crossing<before||gap<-.25||crossing-t>360)){
    m.warp=1200
    return true
   }
   path.align=true
   aimAngle(m,dir,dt,.012)
   m.warp=gap/rate>12?19:1
   if(gap<=0){
    m.warp=1
    path.depart=t
    path.energy=forward?clamp(245000+205*(t-epoch),92000,540000):clamp(150000+104*(t-epoch),65000,360000)
    setSub(m,'tli')
   }
   return true
  }
  if(m.sub==='tli'&&path.depart!=null){
   m.warp=1;aimAngle(m,dir,dt,3)
   const target=Math.sqrt(2*(from.mu/orb.r+path.energy)),remaining=target-orb.v
   if(remaining>.06&&amax>0)m.throttle=clamp(remaining/(amax*dt),0,1)
   else{
    m.throttle=0
    m.milestones[forward?'tli':'tei']=true
    setSub(m,forward?'coast_moon':'coast_earth')
    path.cut=t
   }
   return true
  }
  if(path.cut){
   m.warp=t-path.cut>5?550:1;m.throttle=0
   return true
  }
 }
 if(b===SUN){
  m.throttle=0;m.warp=500
  if(!forward){
   const burn=path.adjust??=courseCorrection(m,to)
   if(burn.step){burn.dv=Math.max(0,burn.dv-m.gForce*G0*burn.step);burn.step=0}
   if(burn.dv>.1&&amax){
    const a=Math.atan2(burn.y,burn.x)
    const gap=wrapPi(a-m.rcs.heading)
    m.warp=Math.abs(gap)>.025?4:1
    aimAngle(m,a,dt,.023)
    if(Math.abs(gap)<.005){
     m.throttle=clamp(burn.dv/(dt*amax),0,1)
     burn.step=dt
    }
   }
  }
  return true
 }
 if(b===to){
  const floor=forward?72000:7200
  if(!path.trimmed){
   const r=orb.r,v=orb.v,prograde=Math.sign(orb.vt||-1)
   if((forward?h>to.soi*.52:r>to.soi*.535)&&orb.vr<-.41*v){
    m.throttle=0;m.warp=450
    if(forward)setSub(m,'loi')
    return true
   }
   const rp=to.r+floor
   // Fix angular momentum for capture above Mars or Earth re-entry.
   const inward=Math.min(-190,orb.vr)
   const lateral=r>rp*1.3?prograde*rp*Math.sqrt((inward*inward+2*to.mu*(1/rp-1/r))/(r*r-rp*rp)):orb.vt
   const radial=inward-orb.vr,side=lateral-orb.vt
   const angle=orb.posAngle+Math.atan2(side,radial),delta=Math.hypot(side,radial)
   if(r>rp*1.3&&delta>.24){
    const gap=wrapPi(angle-m.rcs.heading)
    m.warp=Math.abs(gap)>.04?4:1
    aimAngle(m,angle,dt,.014)
    m.throttle=Math.abs(gap)<.01&&amax?clamp(delta/(amax*dt),0,1):0
    return true
   }
   path.trimmed=true
   if(forward){m.warp=1;setSub(m,'loi')}
  }
  if(!forward&&h>155000&&orb.pe>=-45000&&orb.pe<=17000){
   aimAngle(m,dir+Math.PI,dt,.017)
   m.throttle=0;m.warp=h>750000?250:36
   return true
  }
  if(forward&&m.sub==='loi'&&orb.vr<-.5&&h>30000){
   m.throttle=0
   const retro=orb.posAngle-Math.sign(orb.vt||1)*Math.PI/2
   m.warp=h>265000?200:h>110000?12:h>floor+1500?5:1
   if(m.warp<100)aimAngle(m,retro,dt,.022)
   return true
  }
 }
 return false
}

function stepAutopilot(m,dt){
if(!m.auto||!['out','back'].includes(m.phase))return
let st=m.stages[m.stageIdx]
if(st&&st.fuel<=1e-4&&m.stageIdx<m.stages.length-1){stageRocket(m);st=m.stages[m.stageIdx]}
let tgt=m.target||'moon',b=bodyOf(m.body),tb=targetBody(tgt,m.time)
let orb=orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r,m.z||0,m.vz||0),h=orb.r-b.r
let radAngle=Math.atan2(m.y,m.x),proAngle=orb.v>1?Math.atan2(m.vy,m.vx):radAngle
let mass=massOf(m),aMax=st&&st.fuel>1e-4?(st.thrust/mass):0,gSurf=b.mu/(b.r*b.r)
if(m.physics&&m.rcs&&tgt==='mars'&&interplanetary(m,dt,b,orb,aMax))return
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
if(m.model!==2)aimAngle(m,proAngle,dt,4)
if(orb.pe>=39000){m.throttle=0;m.milestones.leo=true;m.warp=1;setSub(m,'leo');return}
if(h<32000&&orb.vr<0){if(m.model===2)aimAngle(m,proAngle,dt,4);m.throttle=1;m.warp=1;return}
let nearAp=orb.ap-h<3500||Math.abs(orb.vr)<180||(Math.abs(orb.nu)>2.5&&orb.vr<120)
// Once the circularisation burn begins, track the local tangent and
// damp radial velocity. Re-entering fast coast whenever a pulse of
// thrust lifts apoapsis used to chatter between single and 25x time.
if(m.model===2){
 const firing=nearAp||m.rounding
 // Transition into the insertion attitude during free flight.
 const ready=m.rcs?clamp(Math.max((5700-(orb.ap-h))/2200,(228-Math.abs(orb.vr))/48),0,1):0
 if((firing||ready)&&aMax>0){
  if(firing)m.rounding=true
  const up=EARTH.mu/orb.r**2-orb.vt*orb.vt/orb.r-orb.vr/18
  const alpha=Math.asin(clamp(up/aMax,-.47,.47))
  aimAngle(m,radAngle+Math.sign(orb.vt||-1)*(Math.PI/2-alpha*(firing?1:ready*ready*(3-2*ready))),dt,m.rcs?.13:4)
 }else aimAngle(m,m.rcs?radAngle+Math.sign(orb.vt||-1)*Math.PI/2:proAngle,dt,4)
 nearAp=firing
}
if(nearAp){m.warp=1;m.throttle=orb.pe>30000?.45:1}
else{
 const prepare=m.rcs&&(orb.ap-h<6160||Math.abs(orb.vr)<237)
 m.throttle=0;m.warp=h>31000&&!prepare?25:1
}
return}
if(m.sub==='leo'){
m.throttle=0;aimAngle(m,proAngle,dt,m.rcs ? .014 : 4)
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
// Start predicting before the old two-body transfer would have
// completed. Lunar gravity is already bending this trajectory.
let minAp=m.physics?1620000:1850000,maxAp=2480000,slowAp=2150000
if(orb.ap>minAp||orb.e>=.98){
if(m.time-m.encT>(m.physics ? .09 : .4)){m.enc=predictEncounter(m,tgt);m.encT=m.time}
if(m.enc?.hit&&m.enc.lunarOrbit.pe<(m.physics?82000:140000)){m.throttle=0;m.milestones.tli=true;setSub(m,'coast_moon');return}
if(orb.ap>=maxAp){m.throttle=0;m.milestones.tli=true;setSub(m,'coast_moon');return}}
m.throttle=orb.ap>slowAp?.45:1
return}
if(m.sub==='coast_moon'){
m.throttle=0
const frame=lunarTransfer(m)
const heading=frame?proAngle+frame.blend*wrapPi(frame.retro-proAngle):proAngle
aimAngle(m,heading,dt,3)
let moonPos=lunarBody(m.time),d=Math.hypot(m.x-moonPos.x,m.y-moonPos.y,m.z||0)
m.warp=tgt==='mars'?2500:(d<520000?10:d<950000?50:250)
if(m.rcs&&m.warp===250&&h<579000){
 // Remain above 32× so this visual pacing never changes the 1.6 s
 // integration step. The first half of the transfer stays legible.
 const u=clamp((h-94000)/485000,0,1)
 m.warp=Math.round(34+216*u*u*(3-2*u))
}
return}
}else if(m.body==='sun'){
m.throttle=0;aimAngle(m,proAngle,dt,3);m.warp=2500;return
}else{
if(!['loi','descent'].includes(m.sub)){m.warp=1;setSub(m,'loi')}
let retroAngle=Math.atan2(-m.vy,-m.vx)
const approach=m.model===2&&(m.body==='moon'||m.physics&&m.body==='mars'&&m.target==='mars')
if(m.sub==='loi'){
// Rotate to retrograde before capture. Once past periapsis brake
// along the tangent, never push an outbound craft into the ground.
if(approach&&orb.vr>0)retroAngle=radAngle-Math.sign(orb.vt||-1)*Math.PI/2
if(approach&&m.rcs)retroAngle=radAngle+clamp(wrapPi(retroAngle-radAngle),-1.5695,1.5695)
aimAngle(m,retroAngle,dt,approach?.29:5)
let maxCap=m.body==='mars'?640000:280000,peTarget=m.body==='mars'?10000:12000
if(orb.e<.85&&orb.ap<maxCap){m.milestones[m.body==='mars'?'marsOrbit':'moonOrbit']=true}
// A steep, bound approach can intersect the ground without ever
// meeting the eccentricity target. Do not hover until the tanks empty.
const radial=orb.energy<0&&orb.pe<0&&orb.ap<maxCap&&h<61000&&orb.vr<0
if((m.milestones[b===MARS?'marsOrbit':'moonOrbit']||radial)&&orb.pe<peTarget){
 setSub(m,'descent');m.warp=1
 if(!approach){m.throttle=0;return}
}else{
if(orb.vr<0&&h>60000&&orb.e>.7){m.throttle=0;m.warp=approach&&orb.vr>-3?1:h>120000?25:5}
else{
 m.warp=1
 m.throttle=approach?(Math.cos(wrapPi(m.angle-retroAngle))>.994?1:0):m.milestones[b===MARS?'marsOrbit':'moonOrbit']&&orb.pe<25000?.35:1
}
return}}
if(m.sub==='descent'){
m.warp=1
if(!approach&&m.stageIdx<m.stages.length-1&&(st.fuel<2.2&&h>4000||m.model===2&&m.hasLegs&&h<42000&&h>150)){stageRocket(m);st=m.stages[m.stageIdx];mass=massOf(m);aMax=st.thrust/mass}
let ux=m.x/orb.r,uy=m.y/orb.r,tx=-uy,ty=ux
let nextSt=m.stages[m.stageIdx+1],effAMax=nextSt&&st.fuel<3?Math.min(aMax,nextSt.thrust/mass):aMax
let aNet=Math.max(.5,.48*(effAMax-gSurf)),vSafe=h<55?1.25+Math.max(0,h)*.085:Math.min(260,Math.sqrt(2*aNet*Math.max(0,h-55))+5.925)
let vrTarget=-vSafe,axCmd=(vrTarget-orb.vr)*1.8+gSurf,atCmd=-orb.vt*1.35
if(approach){
 // Radial acceleration in the rotating local frame. A generous safe
 // speed is a ceiling, not a request to burn down towards the Moon.
 const free=b.mu/(orb.r*orb.r)-orb.vt*orb.vt/orb.r,side=Math.abs(orb.vt)
 const high=h>4000,safeFall=orb.vr>vrTarget*.96
 axCmd=Math.max(0,(vrTarget-orb.vr)*1.8+free)
 if(m.physics&&high&&orb.vr>0&&side<.85&&!m.milestones.brakeEnd){
  // At capture the osculating periapsis can be behind us. Wait for
  // apolune with the engine cold before trimming the last lateral drift.
  m.throttle=0;return
 }
 if(high&&safeFall&&(m.physics&&m.milestones.brakeEnd!=null||side<(m.milestones.brakeEnd?2:.22))){
  // Cut off, allow the stack to settle, then release the transfer
  // stage. Keep the lander cold until it is safely clear of the skirt.
  m.throttle=0
  if(m.milestones.brakeEnd==null){
   m.milestones.brakeEnd=m.time
   m.coastTilt=wrapPi(m.angle-radAngle)
   if(m.rcs){
    const n=qRot(m.q,0,1,0)
    m.coastTilt=wrapPi(Math.atan2(n[1],n[0])-radAngle+m.wz*.35)
   }
  }
  const elapsed=m.time-m.milestones.brakeEnd
  if(m.hasLegs&&m.stageIdx<m.stages.length-1&&elapsed>.7&&
     (!m.milestones.landerSeparation||m.time-m.milestones.landerSeparation>1.5)){
   stageRocket(m);m.milestones.landerSeparation=m.time
  }
  // The heavier interplanetary stack has more coast time to
  // turn upright. Save control gas for the departure window.
  const u=clamp((elapsed-1.6)/(m.physics&&b===MARS?30:6),0,1),ease=u*u*u*(10+u*(6*u-15))
  aimAngle(m,radAngle+(m.coastTilt||0)*(1-ease),dt,.48)
  if(elapsed>12&&h>20000)m.warp=10
  else if(elapsed>12&&h>7500)m.warp=5
  return
 }
 // Ignore sub-metre drift in free fall. Turning broadside for it
 // would delay the main braking burn. Trim it with the next impulse.
 if(m.milestones.brakeEnd&&(m.physics||side<2)){
  if(axCmd<.08){m.throttle=0;aimAngle(m,radAngle,dt,.32);return}
  const lean=clamp((axCmd-.12)/1.65,0,1)
  atCmd=-orb.vt*(m.rcs?Math.min(.15,axCmd*.032):Math.min(.8,axCmd*.064))*lean*lean
 }else if(high){
  // Fade in support against gravity as the last lateral drift is
  // nulled. Let the lander continue sinking, without a flip or hover.
  atCmd=-orb.vt*.52
   if(m.rcs)axCmd=Math.max(axCmd,.0013*Math.abs(atCmd))
  if(!m.milestones.brakeEnd&&orb.vr<0){
   const support=clamp((14-side)/12,0,1)*clamp(-orb.vr/2,0,1)
   axCmd=Math.max(axCmd,free*support*side/Math.hypot(side,.8))
  }
 }
 if(m.physics&&m.body==='moon'&&h<17500&&(m.milestones.brakeEnd!=null||h<4000)){
  // Match the velocity of the rotating landing site. Ramping the target
  // over several km keeps the last kilometre for small corrections.
  // In polar coordinates a_t = dv_t/dt + vr * vt/r.
  const u=clamp((16900-h)/14000,0,1),f=u*u*(3-2*u)
  const df=-6*u*(1-u)*orb.vr/14000,goal=MOON.omega*orb.r*f
  const steer=MOON.omega*(orb.vr*f+orb.r*df)+orb.vr*orb.vt/orb.r
  const correction=clamp(steer+(goal-orb.vt)*(.062+.23*ramp(0,1,f)),-axCmd*.34,axCmd*.34)
  atCmd+=(correction-atCmd)*(1-ramp(12200,17500,h))
 }
}else if(h>600&&orb.vr>vrTarget*.96&&Math.abs(orb.vt)<8){axCmd=0;atCmd=-orb.vt*.9;m.throttle=0;aimAngle(m,radAngle,dt,4);return}
let cx=ux*axCmd+tx*atCmd,cy=uy*axCmd+ty*atCmd,cMag=Math.hypot(cx,cy)
if(cMag>.08&&aMax>0){
const bearing=Math.atan2(cy,cx),gap=wrapPi(bearing-m.angle)
const highSide=approach&&h>4000&&Math.abs(orb.vt)>20
let slew=approach&&h>4000?(highSide?.046:.31):6
if(approach&&m.physics&&m.milestones.brakeEnd!=null&&h>900)slew=.023
// A steep arrival can need a 20° turn before reaching the tangent.
// Ease off as the remaining angle shrinks, while the gimbal can still
// brake. Once the horizon overtakes us, track it at the regular rate.
if(highSide&&m.rcs&&gap*orb.vt<0&&!m.milestones.brakeEnd)
 slew=Math.min(slew,.75*Math.abs(gap))
aimAngle(m,bearing,dt,slew)
let aligned=Math.cos(wrapPi(m.angle-bearing))>(approach&&h>4000?.98:.7)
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
   if(m.hasShield&&orb.vr<0&&orb.pe<10000)recover(m)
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
// Axial and side tanks are independent. If a pilot stages early the
// remaining axial reserve stays on board. Solid motors cannot be throttled.
function burnChannels(m,st,dt,pressure){
 const p=st?.parallel,main=p?m.stages[m.stageIdx+1]:st
 // In-flight saves made before separate propellant channels used a
 // single impulse for the full last tick. Keep its exact arithmetic:
 // changing it mid-flight can miss the old lunar encounter window.
 if(m.model!==2&&!p){
  const active=st&&st.fuel>1e-5&&m.throttle>0
  const requested=active?clamp(m.throttle,0,1):0
  const burn=active?(m.auto?requested:engineResponse(m,st,requested,dt)):0
  const factor=1-(st?.isp>=340?.12:.05)*pressure
  const force=active?burn*st.thrust*1000*factor:0
  if(force>0)st.fuel=Math.max(0,st.fuel-force*dt/(st.isp*factor*G0*1000))
  m.burn=m.actualBurn=m.mainBurn=force>0?burn:0;m.boostBurn=0
  return force
 }
 const available=p?p.core:st?.fuel||0,cmd=clamp(m.throttle||0,0,1)
 const running=main&&available>1e-8&&cmd>0&&!m.capsule
 m.actualBurn=running?(m.auto?cmd:engineResponse(m,main,cmd,dt)):0
 function fire(thrust,isp,level,fuel){
  const used=Math.min(fuel,level*dt*thrust/(isp*G0))
  const power=used*isp*G0/dt
  return {used,level:thrust>0?power/thrust:0,force:power*(1-(isp>=340?.12:.05)*pressure)}
 }
 let force=0
 m.mainBurn=m.boostBurn=0
 if(main){
  const core=fire(main.thrust,main.isp,m.actualBurn,available)
  force=core.force;m.mainBurn=core.level
  if(p){
   if(p.solid&&cmd>0)p.lit=true
   const aux=fire(p.booster,p.isp,p.lit?1:m.actualBurn,p.left)
   m.boostBurn=aux.level;force+=aux.force
   p.left=Math.max(0,p.left-aux.used);p.core=Math.max(0,p.core-core.used)
   // Transfer unused axial fuel as soon as the side pair is empty.
   if(p.left<1e-7){main.fuel+=p.core;main.maxFuel=p.main;p.core=0;p.left=0}
   st.fuel=p.left+p.core
  }else st.fuel=Math.max(0,st.fuel-core.used)
 }
 m.burn=Math.max(m.mainBurn,m.boostBurn)
 return force*1000
}

function entryHeat(m,rho,v,dt){
 const entering=m.body==='earth'&&(m.phase==='back'||m.capsule)
 if(!entering||v<320){m.heat=Math.max(0,(m.heat||0)-dt*.37);return}
 // Convective heating proxy in SELENE scale. Accumulate actual time under
 // load. A shield works only after release with the base facing the flow.
 const flux=Math.sqrt(rho/1.225)*Math.pow(v/1800,3)
 const dot=m.q?qRot(m.q,0,1,0):[Math.cos(m.angle),Math.sin(m.angle),0]
 const airX=m.vx-(m.spin||0)*m.y,airY=m.vy+(m.spin||0)*m.x
 const aligned=clamp(-(dot[0]*airX+dot[1]*airY+dot[2]*(m.vz||0))/v,0,1)
 const covered=m.capsule&&m.shieldLeft>0?clamp((aligned-.37)/.47,0,1):0
 const dose=flux*dt
 m.shieldLeft=Math.max(0,m.shieldLeft-dose*covered*.19)
 m.heat=clamp(flux*6.2,0,1)
 m.cabinHeat=clamp((m.cabinHeat||0)*Math.exp(-dt/68)+dose*(1-.94*covered)*.275,0,1)
 m.peakHeat=Math.max(m.cabinHeat,m.peakHeat||0)
 if(m.cabinHeat>=1){
  m.phase=m.sub='lost';m.burn=0;m.reason='Перегрев при входе · установи щит и направь дно капсулы по скорости'
 }
}
// Local +Y is thrust. Match the physical two-axis joints in RocketArt
// (XYZ Euler rotation of a bell, roll about the ship stays independent).
const TVC_LIMIT=Math.PI/24
function thrustAxis(m){
 if(!m.q)return [Math.cos(m.angle),Math.sin(m.angle),0]
 const yaw=m.gimbal||0,pitch=m.gimbalPitch||0,c=Math.cos(yaw)
 return qRot(m.q,-Math.sin(yaw),c*Math.cos(pitch),c*Math.sin(pitch))
}
function servo(value,command,dt){
 const initial=value||0,target=clamp(command,-TVC_LIMIT,TVC_LIMIT)
 const moved=(target-initial)*(-Math.expm1(-dt/.16))
 return initial+clamp(moved,-dt*.45,dt*.45)
}
// Exponential lower atmosphere with a continuous fade to vacuum. No
// discontinuous drag impulse at the nominal upper boundary.
function densityAt(m,b,h){
 if(!b.atm||h>=b.atm)return 0
 const rho=b.rho0*Math.exp(-Math.max(0,h)/b.scaleH)
 return m.physics?rho*(1-ramp(.87,1,h/b.atm)):rho
}
function groundVelocity(m){
 const spin=m.body==='moon'&&m.physics?MOON.omega:m.body==='earth'?-(m.spin||0):0
 return [m.vx+spin*m.y,m.vy-spin*m.x,m.vz||0]
}
// During parallel burns some of the central propellant is budgeted in
// the booster stage. Measure the physical tanks, including that share
// only once, and discard the capacity of stages that have left the ship.
function tankLevel(m,i){
 const st=m.stages[i],pair=st.parallel,prev=i>m.stageIdx&&m.stages[i-1].parallel
 const left=pair?pair.left:st.fuel+(prev?prev.core:0)
 const total=pair?pair.initial:prev?prev.main:st.maxFuel
 return {left,total,percent:total?Math.round(100*left/total):0}
}
function instruments(m){
 const b=bodyOf(m.body)
 const gravity=Math.hypot(...(m.physics?gravityAt(b,m.x,m.y,m.z||0,m.time):pointField(b.mu,m.x,m.y,m.z||0)))
 const load=m.gForce??0,g=m.gear
 const coast=m.sub!=='pad'&&!m.burn&&['out','back'].includes(m.phase)&&load<.0005&&!g?.touching
 const stroke=g&&!g.bare?Math.max(...g.pads.map(p=>p.stroke)):0
 let propellant=0,capacity=0
 for(let i=m.stageIdx;i<m.stages.length;i++){
  const tank=tankLevel(m,i)
  propellant+=tank.left;capacity+=tank.total
 }
 const groundSpeed=Math.hypot(...groundVelocity(m))
 const fuelPct=capacity?Math.round(100*propellant/capacity):0
 return {gravity,load,coast,stroke,groundSpeed,fuelPct}
}
function integrateRK4(m,dt,padThrust,padMass){
 let b=bodyOf(m.body),st=m.stages[m.stageIdx]
 const initial=padMass??massOf(m)
 const hNow=Math.max(0,Math.hypot(m.x,m.y,m.z||0)-b.r),vNow=airSpeed(m)
 const pAtm=b.atm>0?Math.exp(-hNow/b.scaleH):0
 const thrustN=padThrust??burnChannels(m,st,dt,m.model===2||!m.auto?pAtm:0)
 // Integrate thrust / mass exactly for constant mass flow over the tick.
 // Include the propellant that actually left the tanks, even at burnout.
 const after=m.rcs?massOf(m):initial,delta=initial-after
 const mass=m.physics&&delta>1e-10?delta/Math.log1p(delta/after):initial
 const aT=thrustN/(mass*1000)
 let fwd=m.model===2?thrustAxis(m):m.auto||!m.q?[Math.cos(m.angle),Math.sin(m.angle),0]:qRot(m.q,0,1,0)
 let tx=aT*fwd[0],ty=aT*fwd[1],tz=aT*fwd[2]
 let mach=vNow/(m.body==='mars'?240:340),cdMach=1+.35*Math.exp(-Math.pow((mach-1.04)/.32,2))
 let baseArea=m.model===2?m.capsule?7.8:m.phase==='back'&&m.body==='earth'?24:m.dragRef:m.stageIdx>=m.stages.length-1?24:(m.dragRef||6)
 let canopy=m.capsule&&m.canopy?m.canopy:2600
 let dragArea=baseArea*(m.auto&&m.model!==2?1:cdMach)
 if(m.chute>=2){
  if(m.physics){
   // Riser stretch and reefing: inflate only as fast as the dynamic
   // pressure allows. Use the same effective area in the renderer.
   const pressure=.5*densityAt(m,b,hNow)*vNow*vNow
   const open=m.chute>=3?1:.32
   const limit=(mass*1000*G0*3.1/Math.max(1,pressure)-dragArea)/Math.max(1,canopy-dragArea)
   const rate=m.chute>=3?.31:.111
   const f=m.inflation||0
   m.inflation=Math.max(f,Math.min(open,f+dt*rate,limit))
   dragArea+=Math.max(0,canopy-dragArea)*(f+m.inflation)*.5
  }else dragArea=m.chute>=3?canopy:m.model===2?canopy*.32:950
 }
 const t0=m.time-dt
 function proper(px,py,pz,vx,vy,vz){
  const rho=b.atm?densityAt(m,b,Math.hypot(px,py,pz)-b.r):0
  if(!rho)return [tx,ty,tz]
  if(m.spin&&b===EARTH){vx-=m.spin*py;vy+=m.spin*px}
  const fd=.5*rho*Math.hypot(vx,vy,vz)*dragArea/(mass*1000)
  return [tx-vx*fd,ty-vy*fd,tz-vz*fd]
 }
 function accel(x,y,z,vx,vy,vz,d){
  const a=m.physics?gravityAt(b,x,y,z,t0+d):pointField(b.mu,x,y,z)
  if(!b.atm)return [a[0]+tx,a[1]+ty,a[2]+tz]
  const f=proper(x,y,z,vx,vy,vz)
  return [a[0]+f[0],a[1]+f[1],a[2]+f[2]]
 }
 advanceOrbit(m,dt,accel)
 const r=Math.hypot(m.x,m.y,m.z),v=airSpeed(m),g=b.mu/(r*r)
 m.massNow=after;m.twrNow=g>0?thrustN/(mass*1000*g):0
 m.qDyn=.5*densityAt(m,b,r-b.r)*v*v
 // An accelerometer measures specific force, not the change in the
 // gravity field across a time-warp step. In vacuum coast this is zero.
 m.gForce=Math.hypot(...proper(m.x,m.y,m.z,m.vx,m.vy,m.vz))/G0
 m.vEsc=Math.sqrt(2*b.mu/r)
}

// SI except for the game's tonnes and kN. Opposed jets deliver the
// same impulse in opposite directions, so their net linear force is 0.
// Duty modulation gives real, finite firings even on a long warp step.
const RCS_ISP=238,WHEEL_LIMIT=13.5
function jetPair(r,i,requested,arm,dt){
 const max=r.mount.force*arm
 const duty=clamp(requested/max,-1,1)
 let impulse=0,open=r.gas[i]
 r.hold[i]=Math.max(0,r.hold[i]-dt)
 if(!r.hold[i])r.flash[i]=0
 if(r.kg<=0){r.pending[i]=0;r.gas[i]=0;return 0}
 // Accumulate valve time. Tiny corrections use a smaller metered pulse.
 r.pending[i]=clamp(r.pending[i]+duty*dt,-.22,.22)
 const need=r.pending[i]
 if(open*need<0&&Math.abs(need)>.02)open=0
 if(!open&&Math.abs(need)>=.0095){
  open=Math.sign(need)*Math.min(.115,Math.max(.012,Math.abs(need)))
  r.pulses++
 }
 if(open){
  const seconds=Math.min(Math.abs(open),dt,r.kg*(RCS_ISP*G0)/(2000*r.mount.force))
  const kg=seconds*2*r.mount.force*1000/(RCS_ISP*G0)
  r.kg=Math.max(0,r.kg-kg);r.spent=r.maxKg-r.kg
  const fire=seconds*Math.sign(open)
  r.pending[i]-=fire
  impulse=max*fire
  r.hold[i]=.126;r.flash[i]=Math.sign(open)
  open-=fire
 }
 r.gas[i]=open
 return impulse/dt
}

function airTorque(m,b,h,fwd,right,belly,halfLen){
let tauAeroX=0,tauAeroY=0,tauAeroZ=0
let w=m.body==='earth'?(m.spin||0):0,airX=m.vx-w*m.y,airY=m.vy+w*m.x
let v=airSpeed(m)
if(b.atm>0&&h<b.atm&&v>8){
let rho=densityAt(m,b,h),q=.5*rho*v*v/1000,mz=m.z||0,mvz=m.vz||0
let tu
if(m.chute>=2){let rn=Math.hypot(m.x,m.y,mz)||1;tu=[m.x/rn,m.y/rn,mz/rn]}
else if(m.phase==='back'&&m.stageIdx>=m.stages.length-1){tu=[-airX/v,-airY/v,-mvz/v]}
else{tu=[airX/v,airY/v,mvz/v]}
let cx=fwd[1]*tu[2]-fwd[2]*tu[1],cy=fwd[2]*tu[0]-fwd[0]*tu[2],cz=fwd[0]*tu[1]-fwd[1]*tu[0]
let kAero=q*(m.chute>=2?95:Math.max(.1,1.1*halfLen+(m.finArm||0)*.37)),dAero=q*(.55*halfLen+.44*(m.finArea||0))
tauAeroX=(cx*right[0]+cy*right[1]+cz*right[2])*kAero-(m.wx||0)*dAero
tauAeroZ=(cx*belly[0]+cy*belly[1]+cz*belly[2])*kAero-(m.wz||0)*dAero
tauAeroY=-(m.wy||0)*dAero*.35}
return [tauAeroX,tauAeroY,tauAeroZ]}

// Guidance, SAS and the hand controller all command torques. Angular
// momentum is carried through cut-off and staging. Steering the bell to
// starboard pushes the tail to port, so its moment opposes deflection.
function attitude(m,dt,b,h,thrustKN,commandRate=0){
 const r=m.rcs,I=m.moi,Iy=m.rollI,moment=thrustKN*m.leverArm
 if(m.physics&&m.auto&&m.target==='mars'&&m.warp>=100&&!thrustKN&&h>b.atm){
  // Do not spend gas tracking a direction through hours of free drift.
  // Keep angular momentum; reacquire a target before each impulse.
  r.tvc=r.tvcX=r.x=r.y=r.z=r.rate=0
  r.flash.fill(0);r.hold.fill(0);r.pending.fill(0)
  m.gimbal=servo(m.gimbal,0,dt);m.gimbalPitch=servo(m.gimbalPitch,0,dt)
  updateSpin(m,[0,0,0],dt);m.omega=m.wz
  const u=qRot(m.q,0,1,0)
  m.angle=r.heading=Math.atan2(u[1],u[0])
  return
 }
 const tvc=moment*Math.sin(TVC_LIMIT),jets=r.mount.force*r.mount.span
 const spinJets=r.mount.force*r.mount.roll
 const maxRate=clamp(1.19/Math.pow(Math.max(1,I/35),.29),.22,.95)
 const lunar=m.auto&&(m.body==='moon'||m.physics&&m.body==='mars'&&h<200000)&&m.phase==='out'&&h>4000
 const thin=b.atm>0?1-Math.exp(-Math.max(0,h)/b.scaleH):1
 const cap=lunar?Math.min(.458,maxRate):m.auto?maxRate:Math.min(.27+.68*thin,maxRate)
 const n=Math.ceil(dt/(dt>.2&&thrustKN===0?.079:.025)-1e-9),step=dt/n
 const final=m.auto&&(m.body==='moon'||m.physics&&m.body==='mars')&&m.milestones.brakeEnd!=null&&m.time-m.milestones.brakeEnd>10
 const pilot=[m.pitchIn||0,m.rollIn||0,m.turn||0]
 const key=['cmdPitch','cmdRoll','cmdYaw']
 const armed=pilot.some(Boolean),rate=m.auto&&!final?commandRate:0
 const impulse=[0,0,0]
 r.tvc=r.tvcX=0;r.rate=rate
 for(let j=0;j<n;j++){
  const fwd=qRot(m.q,0,1,0),right=qRot(m.q,1,0,0),belly=qRot(m.q,0,0,1)
  const aero=airTorque(m,b,h,fwd,right,belly,m.halfLen)
  const w=[m.wx,m.wy,m.wz]
  const gyro=[(Iy-I)*w[1]*w[2],0,(I-Iy)*w[0]*w[1]]
  const torque=[0,0,0]
  const aim=m.angle-rate*(dt-step*(j+.5))
  const tgt=m.auto?[Math.cos(aim),Math.sin(aim),0]:sasVec3(m)
  const hold=!m.auto&&m.sas==='hold'
  let err=[0,0,0],feed=[0,0,0]
  if(tgt){
   const inv=qConj(m.q)
   const [x,y,z]=qRot(inv,...tgt),s=Math.hypot(x,z)
   const k=Math.atan2(s,y)/Math.max(1e-8,s)
   err=[z*k,0,s<1e-8&&y<0?Math.PI:-x*k]
   if(m.auto)feed=qRot(inv,0,0,rate)
  }else if(hold){
   const e=qMul(qConj(m.q),m.sasQ||m.q),k=e[3]<0?-2:2
   err=[k*e[0],k*e[1],k*e[2]]
  }
  const oldPitch=m.gimbalPitch,oldYaw=m.gimbal
  for(let i=0;i<3;i++){
   const roll=i===1,inertia=roll?Iy:I,limit=roll?cap*1.3:cap
   const aMax=((roll?spinJets:jets+tvc)+.001)/inertia
   const trimCoast=m.auto&&!moment&&Math.abs(rate)<.0145&&Math.abs(err[i])<.12&&Math.abs(w[i])<.021
   const toward=Math.sign(err[i])*Math.min((trimCoast?.76:hold?1.58:3.3)*Math.abs(err[i]),Math.sqrt(1.45*aMax*Math.abs(err[i])))
   m[key[i]]+=(pilot[i]-m[key[i]])*(-Math.expm1(-step/.15))
   const hand=!m.auto&&(pilot[i]||hold&&Math.abs(m[key[i]])>.045)
   if(hand||tgt||hold){
    let goal=hand?(pilot[i]?m[key[i]]*limit:0):clamp(feed[i]+toward,-limit,limit)
    // The guidance arc can run out of braking distance on a heavy
    // lander. Constrain the requested rate by the remaining angle and
    // the actual counter-jet authority, including valve response time.
    if(i===2&&lunar&&m.physics&&!moment&&m.milestones.brakeEnd!=null){
     const left=wrapPi(Math.atan2(m.y,m.x)-Math.atan2(fwd[1],fwd[0]))
     if(goal*left>0){
      const lag=.12*aMax
      const safe=Math.sqrt(lag*lag+1.7*aMax*Math.abs(left))-lag
      goal=clamp(goal,-safe,safe)
     }
    }
    const coast=trimCoast?1.55:5.1
    if(m.auto)torque[i]=(goal-w[i])*inertia*coast-aero[i]-gyro[i]
    else{
     // Predict the rate still to come while the servo recentres.
     const offset=roll?0:i===0?oldPitch:oldYaw
     const ext=aero[i]+gyro[i]
     const ahead=(ext-moment*Math.sin(offset))*(roll?0:.13+Math.abs(offset)*.54)
     const ask=((goal-w[i])*inertia-ahead)*(hand?4.9:4.2)-ext
     torque[i]=!roll&&tvc>0&&thin<.75?clamp(ask,-tvc,tvc):ask
    }
   }
  }
  const bell=v=>moment>0?-Math.asin(clamp(v/moment,-1,1)):0
  m.gimbalPitch=servo(oldPitch,bell(torque[0]),step)
  let yaw=bell(torque[2]),usable=tvc
  if(lunar&&moment>0){
   const tilt=wrapPi(Math.atan2(fwd[1],fwd[0])-Math.atan2(m.y,m.x))
   const margin=Math.max(0,Math.PI*.5-Math.abs(tilt)-.0007)
   if(yaw*tilt>0){
    usable=moment*Math.sin(Math.min(TVC_LIMIT,margin))
    yaw=clamp(yaw,-margin,margin)
   }
  }
  m.gimbal=servo(oldYaw,yaw,step)
  const scale=Math.max(1,Math.hypot(m.gimbal,m.gimbalPitch)/TVC_LIMIT)
  m.gimbalPitch/=scale;m.gimbal/=scale
  const drive=[-moment*Math.sin(m.gimbalPitch)*Math.cos(m.gimbal),0,-moment*Math.sin(m.gimbal)]
  r.tvc+=drive[2]/n;r.tvcX+=drive[0]/n
  const dv=[0,0,0]
  for(let i=0;i<3;i++){
   const roll=i===1,inertia=roll?Iy:I,arm=roll?r.mount.roll:r.mount.span
   const authority=roll?0:i===2?usable:tvc
   // Do not burn gas to fight a valve still slewing within its range.
   const demand=torque[i]-clamp(torque[i],-authority,authority)
   const trim=Math.min(1.35,inertia*.007,arm*r.mount.force*.071)
   // A wheel lives on the command module. Dropping a booster cannot
   // eject its stored momentum into the lighter ship in one tick.
   const capacity=WHEEL_LIMIT
   const wheel=clamp(clamp(demand,-trim,trim),(r.wheel[i]-capacity)/step,(r.wheel[i]+capacity)/step)
   r.wheel[i]-=wheel*step
   const residual=demand-wheel
   // A small limit cycle should never fire a pair of valves every
   // frame. Trim inside the dead band with stored wheel momentum only.
   const still=Math.abs(err[i])<.00065&&Math.abs(feed[i]-w[i])<.00032
   const passive=m.auto&&m.capsule&&m.qDyn>225
   if(passive||still&&!armed)r.pending[i]=0
   const impulseTorque=jetPair(r,i,passive||still&&!armed?0:residual,arm,step)
   impulse[i]+=impulseTorque/(arm*r.mount.force*n)
   dv[i]=(drive[i]+impulseTorque+wheel+aero[i])*step/inertia
  }
  updateSpin(m,dv,step)
 }
 r.x=impulse[0];r.y=impulse[1];r.z=impulse[2]
 m.omega=m.wz
 if(armed||m.auto||m.sas==='hold'&&Math.max(Math.abs(m.cmdYaw),Math.abs(m.cmdRoll),Math.abs(m.cmdPitch))>.02)m.sasQ=m.q.slice()
 const u=qRot(m.q,0,1,0)
 r.heading=Math.atan2(u[1],u[0])
 if(!m.auto)m.angle=r.heading
}

// Legacy missions replay on the original controller.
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
let tauGimbal=thrustKN*(m.model===2?Math.sin(TVC_LIMIT):.043)*leverArm,maxTau=tauRW+tauGimbal
const oldX=m.gimbalPitch,oldZ=m.gimbal
let maxOmega=clamp(1.02/Math.pow(Math.max(1,I/35),.31),.20,.92),alphaMax=maxTau/Math.max(1,I),alphaRoll=tauRoll/Math.max(1,Iy)
let fwd=qRot(m.q,0,1,0),right=qRot(m.q,1,0,0),belly=qRot(m.q,0,0,1)
let [tauAeroX,tauAeroY,tauAeroZ]=airTorque(m,b,h,fwd,right,belly,halfLen)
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
if(m.model!==2)m.gimbalPitch=clamp((m.gimbalPitch||0)+(-m.cmdPitch*.11-(m.gimbalPitch||0))*Math.min(1,dt*12),-.11,.11)
}else if(hasSas){
let dw=dampDes(errX,alphaMax,maxOmega)
cmdTx=clamp((dw-(m.wx||0))*I*4.2,-maxTau,maxTau)
let tgtGx=clamp(-(cmdTx/Math.max(1,maxTau))*.09,-.09,.09)
if(m.model!==2)m.gimbalPitch=clamp((m.gimbalPitch||0)+(tgtGx-(m.gimbalPitch||0))*Math.min(1,dt*12),-.09,.09)
}else{
cmdTx=clamp(-(m.wx||0)*I*.14,-maxTau*.15,maxTau*.15)
if(m.model!==2)m.gimbalPitch=(m.gimbalPitch||0)*Math.max(0,1-dt*9)}
if(yIn||Math.abs(m.cmdYaw)>.04){
cmdTz=clamp((m.cmdYaw*maxOmega-(m.wz||0))*I*2.6,-maxTau,maxTau)
if(m.model!==2)m.gimbal=clamp((m.gimbal||0)+(-m.cmdYaw*.11-(m.gimbal||0))*Math.min(1,dt*12),-.11,.11)
}else if(hasSas){
let dw=dampDes(errZ,alphaMax,maxOmega)
cmdTz=clamp((dw-(m.wz||0))*I*4.2,-maxTau,maxTau)
let tgtGz=clamp(-(cmdTz/Math.max(1,maxTau))*.09,-.09,.09)
if(m.model!==2)m.gimbal=clamp((m.gimbal||0)+(tgtGz-(m.gimbal||0))*Math.min(1,dt*12),-.09,.09)
}else{
cmdTz=clamp(-(m.wz||0)*I*.14,-maxTau*.15,maxTau*.15)
if(m.model!==2)m.gimbal=(m.gimbal||0)*Math.max(0,1-dt*9)}
if(m.model===2){
 // Reaction wheels work without fuel. The rest of the moment comes
 // from the measured nozzle positions and the actual thrust lever.
 const enabled=thrustKN>0
 m.gimbalPitch=servo(oldX,enabled?-TVC_LIMIT*cmdTx/maxTau:0,dt)
 m.gimbal=servo(oldZ,enabled?-TVC_LIMIT*cmdTz/maxTau:0,dt)
 const r=Math.hypot(m.gimbalPitch,m.gimbal)/TVC_LIMIT
 if(r>1){m.gimbalPitch/=r;m.gimbal/=r}
 cmdTx=cmdTx*tauRW/maxTau-thrustKN*leverArm*Math.sin(m.gimbalPitch)*Math.cos(m.gimbal)
 cmdTz=cmdTz*tauRW/maxTau-thrustKN*leverArm*Math.sin(m.gimbal)
}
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

function driftFragment(m,db,b,dt){
 // Splitting the exact quadratic-drag decay around the gravity step
 // keeps light shells stable even on a large atmospheric warp step.
 function wind(){
  const rho=densityAt(m,b,Math.hypot(db.x,db.y,db.z)-b.r)
  if(!rho||!db.mass)return
  const w=b===EARTH?(m.spin||0):0,x=db.vx-w*db.y,y=db.vy+w*db.x,z=db.vz
  const side=Math.sin(db.age*db.omega)**2
  const area=db.endArea+side*(db.sideArea-db.endArea)
  const f=1/(1+.25*dt*rho*area*Math.hypot(x,y,z)/(1000*db.mass))
  db.vx=x*f+w*db.y;db.vy=y*f-w*db.x;db.vz=z*f
 }
 wind()
 advanceOrbit(db,dt,(x,y,z,vx,vy,vz,elapsed)=>gravityAt(b,x,y,z,m.time-dt+elapsed))
 wind()
}
function stepDebris(m,dt,b){
if(!m.debris?.length)return
let kept=[]
for(let db of m.debris){
let dz=db.z||0,r2=db.x*db.x+db.y*db.y+dz*dz,r=Math.sqrt(r2),fg=-b.mu/(r2*r)
if(m.physics)driftFragment(m,db,b,dt)
else{
const ax=db.x*fg,ay=db.y*fg,az=dz*fg
db.x+=(db.vx+ax*dt*.5)*dt;db.y+=(db.vy+ay*dt*.5)*dt;db.z=dz+((db.vz||0)+az*dt*.5)*dt
db.vx+=ax*dt;db.vy+=ay*dt;db.vz=(db.vz||0)+az*dt}
db.angle=wrapPi(db.angle+db.omega*dt);db.age+=dt;db.puff=Math.max(0,(db.puff||0)-dt*1.8)
if(db.age<=35&&r>=b.r&&Math.hypot(db.x-m.x,db.y-m.y,db.z-(m.z||0))<=6000)kept.push(db)}
m.debris=kept}

// Common dimensions for the editor, the flight renderer and the contact
// solver. Lengths in metres. One stroke is measured up the vehicle's Y
// axis; the strut itself both pivots and telescopes to keep the pad still.
const LEG_CLEARANCE=.45,LEG_STROKE=.39
function strutGeometry(def,gy,bottom){
 const h=def.h*CELL_M,w=def.w*CELL_M,pad=.12*CELL_M
 const reach=h*.96,down=clamp((bottom-gy-def.h*.92)*CELL_M+LEG_CLEARANCE-pad*.5,h*.46,3.45)
 return {pad,reach,down,pivot:-w*.22,hinge:-h*.42,folded:h*.85}
}
function supports(m){
 const parts=[...m.payloadParts,...m.stages.slice(m.stageIdx).flatMap(s=>s.parts||[])]
 const items=parts.map(pack),bottom=extent(parts).bottom
 const cabin=items.find(o=>o.def.crew),ax=cabin?cabin.gx+cabin.def.w*.5:0,az=cabin?cabin.gz+cabin.def.w*.5:0
 const pads=[]
 for(const {gx,gy,gz,def:d,i} of items){
  if(!d.isLegs||!m.legsOpen||m.deployment<1)continue
  const x=gx+d.w*.5,z=gz+d.w*.5,a=Math.atan2(z-az,x-ax)
  const {reach,down,pad,pivot}=strutGeometry(d,gy,bottom)
  const offset=(gy+d.h*.92-bottom)*CELL_M+down+pad*.5
  if(offset<.05)continue
  pads.push({part:i,x:x*CELL_M+(pivot+reach)*Math.cos(a),z:z*CELL_M+(pivot+reach)*Math.sin(a),offset,stroke:0,load:0,peak:0})
 }
 const bare=!pads.length
 if(bare){
  // A bare engine skirt has a very short crush zone, not four invisible
  // landing legs. Sample the actual lower rim at four points.
  const rim=items.find(o=>o.gy+o.def.h===bottom&&!o.def.radial)
  const r=(rim?.def.w||1)*CELL_M*.41
  for(const [x,z] of [[-r,0],[r,0],[0,-r],[0,r]])pads.push({x:x+ax*CELL_M,z:z+az*CELL_M,offset:0,stroke:0,load:0,peak:0})
 }
 return {pads,bottom,bare,clearance:bare?0:LEG_CLEARANCE,travel:bare?.052:LEG_STROKE,peak:0,maxG:0,elapsed:0,quiet:0,h:0}
}
function updateSpin(m,dv,step){
 const w=[m.wx,m.wy,m.wz],I=m.moi,Iy=m.rollI
 // Split the external impulse around a torque-free symmetric top.
 const y=w[1]+dv[1]*.5,precession=y*(1-Iy/I)*step
 const c=Math.cos(precession),s=Math.sin(precession)
 const u=w[0]+dv[0]*.5,v=w[2]+dv[2]*.5
 const nextX=c*u-s*v+dv[0]*.5,nextZ=s*u+c*v+dv[2]*.5
 if(m.physics&&precession){
  // World angular momentum H stays fixed. Rotate first about H/I
  // (expressed in the initial body frame), then about the local Y
  // axis by the residual spin. A single midpoint axis would drift
  // during fast time warp even if no external torque was applied.
  const hy=y*Iy/I,rate=Math.hypot(u,hy,v),half=.5*rate*step
  const k=rate?Math.sin(half)/rate:0
  const travel=[u*k,hy*k,v*k,Math.cos(half)]
  const roll=[0,Math.sin(.5*precession),0,Math.cos(.5*precession)]
  m.q=qNorm(qMul(m.q,qMul(travel,roll)))
 }else{
  // Planar flight and previous-version saves retain their arithmetic.
  const x=w[0]+(nextX-w[0])*.5,z=w[2]+(nextZ-w[2])*.5
  const speed=Math.hypot(x,y,z),theta=speed*step*.5,k=speed?Math.sin(theta)/speed:0
  m.q=qNorm(qMul(m.q,[x*k,y*k,z*k,Math.cos(theta)]))
 }
 m.wx=nextX;m.wy+=dv[1];m.wz=nextZ
}
function gearKinematics(m,g,h){
 const radius=Math.hypot(m.x,m.y,m.z||0)
 const inv=qConj(m.q),up=qRot(inv,m.x/radius,m.y/radius,(m.z||0)/radius)
 const below=(g.bottom-m.comY)*CELL_M
 const center=h+below+g.clearance
 let touching=0
 for(const p of g.pads){
  const free=center+up[0]*(p.x-m.comX)+up[2]*(p.z-m.comZ)-up[1]*(below+p.offset)
  p.stroke=clamp(-free/Math.max(.15,up[1]),0,g.travel)
  p.peak=Math.max(p.peak,p.stroke);g.peak=Math.max(g.peak,p.stroke)
  if(p.stroke>0)touching++
  else p.load=0
 }
 g.h=h;g.touching=touching
 return {up,below,inv}
}
function gearFailure(m,reason){
 m.phase='lost';m.sub='lost';m.warp=1;m.engineOn=false
 m.burn=m.actualBurn=m.throttle=m.mainBurn=m.boostBurn=0
 m.reason=reason+' · '+bodyOf(m.body).name+' ('+m.impactSpeed.toFixed(1)+' м/с)'
}
function startContact(m,b,h){
 const g=supports(m)
 const {up}=gearKinematics(m,g,h)
 if(!g.touching&&h>0)return
 m.gear=g
 const v=groundVelocity(m),r=Math.hypot(m.x,m.y,m.z||0)
 const vr=(m.x*v[0]+m.y*v[1]+(m.z||0)*v[2])/r
 m.impactSpeed=Math.hypot(...v)
 g.vertical=-vr;g.slip=Math.sqrt(Math.max(0,m.impactSpeed**2-vr**2))
 if(up[1]<.72||g.pads.length<3)return gearFailure(m,'Неустойчивая посадка')
 if(m.impactSpeed>15||g.bare&&m.impactSpeed>4)return gearFailure(m,'Жёсткая посадка')
 g.touched=true;g.first=m.time
 m.phase='out'
 m.sub='contact';m.warp=1;m.engineOn=false
 m.throttle=m.burn=m.actualBurn=m.mainBurn=m.boostBurn=m.twrNow=0
 if(m.rcs){
  m.rcs.x=m.rcs.y=m.rcs.z=m.rcs.tvc=m.rcs.tvcX=0
  m.rcs.flash.fill(0);m.rcs.hold.fill(0);m.rcs.pending.fill(0)
 }
}
// Set only after support forces have settled. Keep inertial motion:
// the craft is at rest on a *rotating* moon, not frozen in space.
function lockToSite(m,b){
 const w=b===MOON?MOON.omega:0
 m.vx=-m.y*w;m.vy=m.x*w;m.vz=0
 ;[m.wx,m.wy,m.wz]=qRot(qConj(m.q),0,0,w)
 m.omega=m.wz;m.speed=m.height=0
 const f=gravityAt(b,m.x,m.y,m.z,m.time)
 m.gForce=Math.hypot(f[0]+w*w*m.x,f[1]+w*w*m.y,f[2])/G0
}
function carrySite(m,b,dt){
 if(b!==MOON||!m.gear?.settled)return
 const a=MOON.omega*dt,c=Math.cos(a),s=Math.sin(a),x=m.x
 m.x=x*c-m.y*s;m.y=x*s+m.y*c
 m.q=qMul(qFromAxisAngle(0,0,1,a),m.q);m.angle=wrapPi(m.angle+a)
 lockToSite(m,b)
}
const springRate=g=>g.bare?1280:78
// Quasi-static settling under a slowly filled, centrally mounted drill.
// The local up vector and attitude are carried by the rotating ground.
function loadOre(m,b){
 const g=m.gear
 if(!g?.settled)return
 const delta=oreMass(m)-(g.oreMass||0)
 if(delta<=0)return
 g.oreMass=oreMass(m)
 computeInertia(m);m.massNow=massOf(m);m.dvLeft=dvRemaining(m)
 const pads=g.pads.filter(p=>p.stroke>0)
 if(!pads.length)return
 const extra=delta*m.gForce*G0/pads.length
 const sag=Math.min(extra/springRate(g),...pads.map(p=>Math.max(0,g.travel-p.stroke-.0001)))
 if(!sag)return
 const r=Math.hypot(m.x,m.y,m.z),f=(r-sag)/r
 m.x*=f;m.y*=f;m.z*=f
 gearKinematics(m,g,r-sag-b.r)
 for(const p of pads)p.load+=extra
 lockToSite(m,b)
}
// Per-foot unilateral spring, hydraulic damping, progressive bump stop
// and regularised Coulomb friction. Tonnes, kN, metres and seconds.
// Opposite sides only share the rigid hull, never a compression value.
function supportedStep(m,b,dt){
 const g=m.gear,w=b===MOON?MOON.omega:0,lifting=m.phase==='back'
 const {up,below,inv}=gearKinematics(m,g,Math.hypot(m.x,m.y,m.z)-b.r)
 const v=qRot(inv,...groundVelocity(m)),rot=qRot(inv,0,0,w)
 const ox=m.wx-rot[0],oy=m.wy-rot[1],oz=m.wz-rot[2]
 let fx=0,fy=0,fz=0,mx=0,my=0,mz=0
 const mass=massOf(m)
 for(const p of g.pads){
  if(p.stroke<=0)continue
  if(p.stroke>=g.travel)return gearFailure(m,g.bare?'Повреждено сопло':'Исчерпан ход опор')
  const x=p.x-m.comX,y=p.stroke-below-p.offset,z=p.z-m.comZ
  const vx=v[0]+oy*z-oz*y,vy=v[1]+oz*x-ox*z,vz=v[2]+ox*y-oy*x
  const vn=vx*up[0]+vy*up[1]+vz*up[2]
  const tx=vx-vn*up[0],ty=vy-vn*up[1],tz=vz-vn*up[2]
  const k=springRate(g),d=g.bare?84:12
  const end=ramp(.62,.98,p.stroke/g.travel)
  const normal=Math.max(0,k*p.stroke*(1+end*3.4)-d*vn*(1+end*2.2))
  p.load=normal
  const friction=Math.min(mass*19/g.pads.length,.71*normal/Math.max(.001,Math.hypot(tx,ty,tz)))
  const ax=normal*up[0]-friction*tx,ay=normal*up[1]-friction*ty,az=normal*up[2]-friction*tz
  fx+=ax;fy+=ay;fz+=az
  mx+=y*az-z*ay;my+=z*ax-x*az;mz+=x*ay-y*ax
 }
 const grav=gravityAt(b,m.x,m.y,m.z,m.time-dt)
 if(lifting){
  m.throttle=1
  const thrust=burnChannels(m,m.stages[m.stageIdx],dt,b.atm?1:0)*.001
  fy+=thrust
  m.twrNow=thrust/(mass*Math.hypot(...grav))
  m.massNow=massOf(m);m.fuel=m.stages.slice(m.stageIdx).reduce((n,s)=>n+s.fuel,0)
  m.dvLeft=dvRemaining(m)
 }
 const a=qRot(m.q,fx/mass,fy/mass,fz/mass)
 m.gForce=Math.hypot(...a)/G0
 if(!lifting)g.maxG=Math.max(g.maxG,m.gForce)
 m.vx+=(a[0]+grav[0])*dt;m.vy+=(a[1]+grav[1])*dt;m.vz+=(a[2]+grav[2])*dt
 m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt
 updateSpin(m,[mx*dt/m.moi,my*dt/m.rollI,mz*dt/m.moi],dt)
 m.omega=m.wz
 const axis=qRot(m.q,0,1,0)
 m.angle=m.rcs.heading=Math.atan2(axis[1],axis[0])
 m.speed=Math.hypot(...groundVelocity(m))
 const h=Math.hypot(m.x,m.y,m.z)-b.r
 m.height=Math.max(0,h)
 gearKinematics(m,g,h)
 if(lifting){
  if(!g.touching&&h>0){
   g.lifting=false;g.released=true
  }else if(m.age>2)return gearFailure(m,'Недостаточно тяги для старта')
  return
 }
 g.elapsed+=dt
 if(up[1]<.78||h<-g.clearance-.08||g.elapsed>14)return gearFailure(m,'Аппарат опрокинулся')
 g.quiet=g.touching>=3&&m.speed<.011&&Math.hypot(ox,oy,oz)<.005?g.quiet+dt:0
 if(g.quiet>.24){
  g.settled=true
  m.phase='landed';m.sub='landed';m.milestones.landed=true;m.milestones.landingSpeed=m.impactSpeed
  m.milestones.peakStroke=g.peak;m.milestones.peakLoad=g.maxG
  lockToSite(m,b)
 }
}

function motion(m,dt,level=1){
 // Resolve the last few metres and all pad contacts at <= 1/240 s.
 // Subdivide a swept crossing even on a long manual time-warp tick.
 if(m.physics&&m.body!=='earth'&&m.body!=='sun'&&(m.phase==='out'||m.phase==='back')&&dt>1/240+1e-10){
  const b=bodyOf(m.body)
  if(!b.gas&&Math.hypot(m.x,m.y,m.z)-b.r<4+(Math.hypot(m.vx,m.vy,m.vz)+20)*dt){
   const n=Math.ceil(dt*240-1e-10)
   for(let i=0;i<n&&(m.phase==='out'||m.phase==='back');i++)motion(m,dt/n,level)
   return
  }
 }
if(m.sub==='pad')m.liftTime=m.time
m.age+=dt;m.time+=dt
if(m.phase==='drill'){
carrySite(m,bodyOf(m.body),dt)
let need=(m.ore?14:9)/level
m.progress=Math.min(1,m.age/need)
if(m.physics)loadOre(m,bodyOf(m.body))
if(m.progress>=1){m.phase='loaded';m.sub='loaded';m.cargo=m.capacity??design(m.cfg).capacity;m.massNow=massOf(m);m.dvLeft=dvRemaining(m);computeInertia(m)}
return}
if(!['out','back'].includes(m.phase))return
if(m.model===2&&m.q){
 const a=m.previousPose??={}
 a.q=m.q;a.pitch=m.gimbalPitch;a.yaw=m.gimbal;a.step=dt;a.stage=m.stageIdx
}
if(m.sub==='contact'||m.gear?.lifting){
 const b=bodyOf(m.body)
 supportedStep(m,b,dt);stepDebris(m,dt,b)
 return
}
let bPre=bodyOf(m.body),rPre=Math.hypot(m.x,m.y,m.z||0),hPre=rPre-bPre.r,vPre=Math.hypot(m.vx,m.vy,m.vz||0)
let rate=0
if(m.auto){
 let before=m.angle
 stepAutopilot(m,dt)
 if(m.model===2&&(m.stages[m.stageIdx]?.parallel?.lit||m.debris?.some(d=>d.age<2.5)))m.warp=1
 m.engineOn=m.throttle>.005
 if(m.rcs)rate=wrapPi(m.angle-before)/dt
 else{
  computeInertia(m)
  let prevAng=before
  m.omega=0;m.wx=0;m.wy=0;m.wz=0;m.gimbalPitch=0
  if(m.model===2){
   // The pilot commands a thrust bearing. Lead with the airframe and
   // countersteer the bells, keeping the resultant on that bearing.
   const rate=wrapPi(m.angle-prevAng)/dt
   m.gimbal=servo(m.gimbal,m.engineOn?-rate*.65:0,dt)
   m.q=qFromAngleZ(m.angle-m.gimbal);m.sasQ=[...m.q]
  }else{
  m.q=qFromAngleZ(m.angle);m.sasQ=[...m.q]
  let tgtG=m.engineOn?clamp(-(wrapPi(m.angle-prevAng)/Math.max(.005,dt))*.14,-.09,.09):0
  m.gimbal=clamp((m.gimbal||0)+(tgtG-(m.gimbal||0))*Math.min(1,dt*12),-.09,.09)
  }
 }
 if(m.body!=='earth'&&m.sub==='descent'&&hPre<2500)m.legsOpen=true
 else if(m.body!=='earth'&&m.sub==='moon_ascent'&&hPre>400)m.legsOpen=false
}else if(!m.rcs||m.sub==='pad')stepRotation(m,dt,bPre,hPre,vPre)
let b=bodyOf(m.body)
if(m.physics)m.deployment=clamp((m.deployment||0)+(m.legsOpen?1:-1)*dt/1.1,0,1)
const ignited=m.stages[m.stageIdx]?.parallel
const hotSolid=ignited?.lit&&ignited.left>1e-7
if(m.sub==='pad'&&!m.auto&&m.throttle<=0&&!hotSolid){
m.x=0;m.y=EARTH.r+.5;m.z=0;m.vx=0;m.vy=0;m.vz=0;m.speed=0;m.height=0;m.burn=m.mainBurn=m.boostBurn=m.actualBurn=0
let mass0=massOf(m);m.massNow=mass0;m.twrNow=0;m.qDyn=0;m.gForce=1;m.vEsc=Math.sqrt(2*EARTH.mu/EARTH.r)
m.fuel=m.stages.reduce((n,s)=>n+s.fuel,0);m.dvLeft=dvRemaining(m);stepDebris(m,dt,b);return}
// The clamps hold the real engines while they spool up. Account for
// both fuel channels exactly once, including the step that lifts off.
let heldForce,heldMass
if(m.sub==='pad'&&(m.throttle>0||hotSolid)){
 const st=m.stages[m.stageIdx]
 heldMass=massOf(m)
 heldForce=burnChannels(m,st,dt,1)
 const thrustRatio=heldForce/(1000*heldMass*EARTH.mu/EARTH.r**2)
 m.massNow=massOf(m);m.twrNow=thrustRatio
 if(thrustRatio>=1.01){
  m.spin=tau/86400;m.vx=m.y*m.spin;m.milestones.liftoff=true;setSub(m,'ascent')
 }else{
  m.x=0;m.y=EARTH.r+.5;m.z=0;m.vx=m.vy=m.vz=0
 }
}
if(m.sub!=='pad'){
 if(m.rcs){
  computeInertia(m)
  heldMass??=massOf(m)
  heldForce??=burnChannels(m,m.stages[m.stageIdx],dt,b.atm>0?Math.exp(-Math.max(0,hPre)/b.scaleH):0)
  attitude(m,dt,b,hPre,heldForce*.001,rate)
 }
 integrateRK4(m,dt,heldForce,heldMass)
}
// Existing fragments advance with the vehicle. A fairing released at
// the new position must not also travel one extra integration step.
stepDebris(m,dt,b)
if(m.auto&&m.hasFairing&&!m.fairingOpen&&m.body==='earth'&&hPre>21500&&m.qDyn<24000)jettison(m)
let r=Math.hypot(m.x,m.y,m.z||0),h=r-b.r,v=Math.hypot(m.vx,m.vy,m.vz||0)
if(b.atm>0&&h<b.atm){
let rho=densityAt(m,b,h)
v=airSpeed(m)
if(m.model===2){entryHeat(m,rho,v,dt);if(m.phase==='lost')return}
else m.heat=clamp((rho*v*v-12000)/140000,0,1)
if(m.body==='earth'){
if(m.hasChute&&(!m.hasFairing||m.fairingOpen)&&m.chute===1&&m.x*m.vx+m.y*m.vy+(m.z||0)*(m.vz||0)<0&&h<2600&&v<420&&m.milestones.liftoff&&(m.phase==='back'||m.milestones.leo||m.age>15)){m.chute=2;m.milestones.drogue=h;setSub(m,'chute')}
if(m.hasChute&&m.chute===2&&h<550){m.chute=3;m.milestones.canopy=h;setSub(m,'chute')}
if(m.warp>1&&m.phase==='back'&&h<32000)m.warp=1}
}else m.heat=0
const state0=m.physics&&m.debris?.length?[m.x,m.y,m.vx,m.vy]:null
if(m.body==='earth'){
let moon=lunarBody(m.time),dm=Math.hypot(m.x-moon.x,m.y-moon.y,m.z||0)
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
if(Math.hypot(m.x-pp.x,m.y-pp.y,m.z||0)<=p.soi){
m.x-=pp.x;m.y-=pp.y;m.vx-=pp.vx;m.vy-=pp.vy
m.body=p.id;m.warp=1;m.path=[[m.x,m.y]];m.enc=null;if(p.id==='mars')m.milestones.marsSoi=true;if(!m.auto)setSub(m,'loi');break}}
}else{
if(r>b.soi*1.03){
let pp=planetPos(m.body,m.time)
m.x+=pp.x;m.y+=pp.y;m.vx+=pp.vx;m.vy+=pp.vy
m.body='sun';m.warp=1;m.path=[[m.x,m.y]];m.enc=null;if(!m.auto)setSub(m,'helio')}}
if(state0&&b.id!==m.body)for(const d of m.debris){
 d.x+=m.x-state0[0];d.y+=m.y-state0[1];d.vx+=m.vx-state0[2];d.vy+=m.vy-state0[3]
}
b=bodyOf(m.body);r=Math.hypot(m.x,m.y,m.z||0);h=r-b.r;v=Math.hypot(m.vx,m.vy,m.vz||0)
if(m.physics&&(b===MOON||b===MARS)&&h<1750&&!(b===MOON?m.lunarSite:m.marsSite)){
 // Register a body-fixed texture origin on first approach. The high
 // resolution landing plain needs its own origin: a fast crossing can
 // still travel hundreds of metres before the last braking burn.
 const a=b===MOON?lunarBody(m.time).angle:0
 const point={lon:Math.atan2(m.y,m.x)-a,lat:Math.asin(clamp(m.z/r,-1,1))}
 const chart=b===MOON?'lunarChart':'marsChart',site=b===MOON?'lunarSite':'marsSite'
 m[chart]??=point
 const [vx,vy,vz]=groundVelocity(m),radial=(m.x*vx+m.y*vy+m.z*vz)/r
 if(h<32||vx*vx+vy*vy+vz*vz-radial*radial<.25)m[site]=point
}
if(m.physics&&b===MOON&&h<=0)v=Math.hypot(...groundVelocity(m))
m.speed=m.physics&&b===MOON&&h<12000?Math.hypot(...groundVelocity(m)):h<b.atm?airSpeed(m):v;m.height=Math.max(0,h)
m.fuel=m.stages.slice(m.stageIdx).reduce((n,s)=>n+s.fuel,0);m.dvLeft=dvRemaining(m)
if(!m.auto&&m.body==='earth'&&m.phase==='out'&&!m.milestones.leo){
let orb=orbitInfo(m.x,m.y,m.vx,m.vy,EARTH.mu,EARTH.r,m.z||0,m.vz||0)
if(orb.pe>=35000){m.milestones.leo=true;setSub(m,'leo')}}
let prev=m.path.at(-1)
if(!prev||Math.hypot(m.x-prev[0],m.y-prev[1])>Math.max(4000,r*.022)){
m.path.push([m.x,m.y]);if(m.path.length>160)m.path.shift()}
if(m.physics&&b!==EARTH&&!b.gas&&!b.star&&h<5&&(m.phase==='out'||m.gear?.released&&m.x*m.vx+m.y*m.vy+m.z*m.vz<0)){
 startContact(m,b,h)
 if(m.gear&&!m.gear.released)return
}
if(m.spin&&m.body==='earth'&&r<=b.r)v=Math.hypot(m.vx-m.spin*m.y,m.vy+m.spin*m.x,m.vz||0)
let maxLandV=(m.hasLegs&&(m.legsOpen||m.auto))?15:8
if(r<=b.r){
m.impactSpeed=v
if(m.body==='sun'){
m.phase='lost';m.sub='lost';m.burn=0;m.reason='Корабль сгорел в фотосфере · '+(b.name||'Солярис')
}else if(b.gas){
m.phase='lost';m.sub='lost';m.burn=0;m.reason='Корабль не выдержал давления · '+b.name
}else if(m.body!=='earth'){
if(v<=maxLandV){m.phase='landed';m.sub='landed';m.milestones.landed=true;m.milestones.landingSpeed=v;m.vx=m.vy=m.vz=0;m.throttle=0;m.burn=0;m.speed=0;m.height=0;m.warp=1;let k=b.r/r;m.x*=k;m.y*=k;m.z=(m.z||0)*k}
else{m.phase='lost';m.sub='lost';m.burn=0;m.reason='Жёсткая посадка · '+b.name+' ('+Math.round(v)+' м/с, предел '+maxLandV+' м/с)'}
}else if(m.milestones.liftoff&&m.age>6){
if(m.phase==='back'&&v<=maxLandV){m.phase='done';m.sub='done';m.vx=m.vy=m.vz=0;m.throttle=0;m.burn=0;m.speed=0;m.height=0;m.warp=1}
else if(v<=maxLandV){m.phase='lost';m.sub='lost';m.burn=0;m.reason='Полёт прерван · '+EARTH.name}
else{m.phase='lost';m.sub='lost';m.burn=0;m.reason='Жёсткая посадка · '+EARTH.name+' ('+Math.round(v)+' м/с, предел '+maxLandV+' м/с)'}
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
 const step=m.phase==='drill'?.1:m.physics&&m.body!=='earth'&&w===1&&Math.hypot(m.x,m.y,m.z)-bodyOf(m.body).r<4?1/240:maxStep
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
if(m.gear?.settled){
 m.gear.lifting=true;m.gear.settled=false
 lockToSite(m,b);m.path=[[m.x,m.y]]
 return
}
m.x=ux*(b.r+1);m.y=uy*(b.r+1);m.z=0;m.vx=0;m.vy=0;m.vz=0;m.angle=Math.atan2(uy,ux);m.q=qFromAngleZ(m.angle);m.path=[[m.x,m.y]]}

function previewFlight(raw,ore=0,level=1){
let m=createMission(raw,true),t={lots:[[29,level]],mission:m,minerals:[0,0],xp:0},s={towns:[t]}
for(let i=0;i<2400&&m.phase==='out';i++)runFlights(s,1.5)
if(m.phase==='landed'){m.phase='drill';m.ore=ore;m.age=0;for(let i=0;i<40&&m.phase==='drill';i++)runFlights(s,1)}
if(m.phase==='loaded'){launchReturn(m);for(let i=0;i<2400&&m.phase==='back';i++)runFlights(s,1.5)}
return m}

return {instruments,tankLevel,strutGeometry,LEG_STROKE,LEG_CLEARANCE,gravityAt,groundVelocity,pilot,WARP_STEPS,jettison,recover,bounds,pack,partsTouch,partsOverlap,axisMate,resizeStack,fitStack,extent,LIMITS,labelPort,G0,AU_M,SUN,PLANETS,BODY_BY_ID,EARTH,MOON,MARS,CELL_M,PARTS,SFS_PARTS,PART_BY_ID,PRESETS,earthBody,lunarBody,marsBody,planetPos,bodyOf,targetBody,qRot,qConj,thrustAxis,TVC_LIMIT,rcsLayout,gasReserve,RCS_ISP,WHEEL_LIMIT,lunarTransfer,normalizeConfig,compileBlueprint,design,orbitInfo,conicPoints,predictEncounter,massOf,dvRemaining,computeInertia,stageRocket,createMission,launchReturn,motion,runFlights,flightLive,previewFlight}
})()
if(typeof module!=='undefined')module.exports=Space
