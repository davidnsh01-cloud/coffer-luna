// Local camera pass, entirely separate from Selene.html. Use reelTake.cjs
// --habitat <new directory> [--preview] [--only=counter,home] [--game=...]
// Isolated town, staged cast and construction levels, real player renderer.
const fs=require('node:fs'),path=require('node:path'),run=require('./transitHarness.cjs')
const opt=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.slice(k.length+3)
const dest=process.argv[3],preview=process.argv.includes('--preview'),filter=opt('only')?.split(',')
const width=preview?864:1600,height=width*9/16,fps=preview?12:48
if(!dest||dest.startsWith('-'))throw Error('Choose a fresh review directory')
const shots=[
 ['morning',3.25,'Кальмыс','Утро на улице'],
 ['entry',2.75,'Кофейня','E   ·   Войти'],
 ['counter',3.75,'За стойкой','E   ·   Поговорить'],
 ['brew',5.75,'Эспрессо','E   ·   Сварить и взять кофе'],
 ['home',3.25,'Дома','Гостиная   /   1 этаж'],
 ['stairs',5.5,'По лестнице','1 этаж   →   2 этаж'],
 ['room',2.75,'Второй этаж','Спальня'],
 ['lift',3.75,'Автомастерская','E   ·   Запустить подъёмник'],
 ['tower',3,'Над городом','Смотровая   /   25 этаж'],
 ['night',3.5,'Вечерняя улица','Фары и фонари'],
 ['lamps',4.5,'Свет в доме','L   ·   Общий свет     E   ·   Торшер'],
 ['porch',3.5,'Кальмыс','Ночь']
]
async function stage(font){
 const family=new FontFace('Space Grotesk','url(data:font/ttf;base64,'+font+')',{weight:'700'})
 await family.load();document.fonts.add(family)
 const b=document.createElement('canvas')
 b.width=innerWidth;b.height=innerHeight
 const ctx=b.getContext('2d',{alpha:false})
 window.recordFrame=(a,shot,number,title,caption,time,left)=>{
  const w=b.width,h=b.height
  ctx.drawImage(cv,0,0,w,h)
  ctx.save();ctx.scale(w/1280,h/720)
  const v=smooth(.035,.414,time)*smooth(.081,.404,left)
  const grad=ctx.createLinearGradient(0,502,0,720)
  grad.addColorStop(0,'rgba(4,12,20,0)');grad.addColorStop(1,'rgba(4,12,20,.82)')
  ctx.globalAlpha=v;ctx.fillStyle=grad;ctx.fillRect(0,502,1280,218)
  ctx.translate(61,637+(1-v)*12)
  ctx.shadowColor='rgba(4,15,19,.53)';ctx.shadowBlur=6
  ctx.font='700 19px "Space Grotesk"'
  ctx.fillStyle='#98edce';ctx.fillText('S E L E N E     /     '+String(number).padStart(2,'0'),0,-57)
  ctx.fillStyle='#fff7e5';ctx.font='700 41px "Segoe UI",Arial'
  ctx.fillText(title,-1,-6)
  ctx.fillStyle='#fff';ctx.font='500 24px "Segoe UI",Arial'
  ctx.fillText(caption,0,31)
  ctx.restore()
  if(a<1){ctx.fillStyle='rgba(3,12,16,'+(1-a)+')';ctx.fillRect(0,0,w,h)}
  return b.toDataURL('image/jpeg',.977).split(',')[1]
 }
 flight=null;lastActivity=Infinity;rate=0;hour=8;hideMark();dlg.close();selected=-1;setAsideHidden(true)
 auto=false
 const t=cur()
 t.lots[0]=[1,3];t.lots[1]=[27,3];t.lots[2]=[24,2];t.lots[4]=[4,3]
 rebuild()
 const d=current();d.born=d.bldBorn=0
 StreetPlay.open();captureTime(false);tickCity(12,1000/50,0)
 const s=StreetPlay.state,dd=s.district,M=StreetUnits.metres,first={...s.player}
 const P=()=>Rooms.active
 const floorShot=(x,z,yaw,pitch)=>Object.assign(P().p,{x,z,yaw,pitch})
 function front(i){
  const site=d.works.find(o=>o.index===i),lot=d.lots[i],e=lot.entryPlan
  const pt=V(e.x,e.sill,e.z).applyMatrix4(site.base)
  if(site.pop&&d.popGroup)pt.add(d.popGroup.position)
  const f=V(e.dx,0,e.dz).transformDirection(site.base),r=V(f.z,0,-f.x)
  const at=(x,z)=>pt.clone().addScaledVector(f,z/M).addScaledVector(r,x/M)
  const frame=(x,z,tx=0,tz=0,pitch=-.12)=>{
   const p=at(x,z),aim=at(tx,tz).sub(p)
   Object.assign(s.player,{x:p.x,z:p.z,yaw:Math.atan2(aim.x,aim.z),pitch})
  }
  return {pt,f,r,at,lot,frame}
 }
 // Isolated portrait blocking, with the production passer-by mesh, age,
 // movement solver, materials and dynamic expressions. No baked sprites.
 let restoreCast,cast
 function portrait(){
  const {pt,f,r,at,lot}=front(14),old=d.fleet.people,traffic=d.fleet.vehicles
  const source=old.find(p=>!p.child&&p.age>=18&&p.paths?.[0]?._meta)
  const gate=districtGate(d,lot)
  const models=[
   [true,5,2,'#ecb084','#583021','#276965','#e7a655',0,3,24,'#516652',2,-.615,3.394],
   [false,0,0,'#a26b4a','#302029','#a35435','#f4e8ca',1,4,32,'#47302a',1,.546,3.26]
  ]
  cast=models.map(([woman,style,outfit,skin,hair,coat,accent,accessory,pattern,age,eyes,groom,x,z],i)=>{
   const loc=at(x,z),v=dd.floor(loc.x,loc.z).clone()
   const p={...source,look:{...source.look,woman,style,outfit,skin,hair,coat,accent,accessory,pattern,hat:0,groom,brow:-.04,stature:1.015,width:1,face:1,eyes},
    carIdx:-1,showStreet:true,visible:true,initialized:true,stroll:0,simS:0,indoor:null,
    lastSeen:simTime,insideUntil:0,phaseId:0,enRoute:false,finished:-1,shiftOff:8-solarHour(d.c.v),shuttle:null,parkTrip:null,
    passage:null,pass:0,queueBack:0,clearance:null,walkSpeed:.128,v,sit:0,gait:0,identity:i*33+1,age,serial:i,
    heading:Math.atan2(f.x,f.z),rightFoot:null,leftFoot:null,settle:null}
   Thresholds.begin([p]);Thresholds.start(d,p,14,false,gate)
   const facing=at(i?.189:-.171,5.188).sub(loc).normalize()
   p.passage.a=[v.clone(),v.clone().addScaledVector(facing,6)];p.passage.next=1
   p.heading=Math.atan2(facing.x,facing.z);p.grip=null
   return p
  })
  d.fleet.people=cast;d.fleet.vehicles=[];bindFleet(d)
  restoreCast=()=>{d.fleet.people=old;d.fleet.vehicles=traffic;bindFleet(d);cast=restoreCast=null}
 }
 const front0=front(0),cafe=front(12),shop=front(14)
 const key=(down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:'w',code:'KeyW',bubbles:true}))
 const choose=role=>{
  const r=P(),o=r.K.points.find(o=>o.role===role)
  if(!o)throw Error('missing '+role)
  const distance=Math.hypot(r.p.x-o.x,r.p.z-o.z)
  if(distance>o.r)throw Error(role+' out of range '+distance+' > '+o.r)
  o.fn(r)
 }
 const triggers=new Set()
 function cue(id,time,at,fn){
  if(time>=at&&!triggers.has(id)){triggers.add(id);fn()}
 }
 const prepare=window.prepareShot=(shot)=>{
  key(false);triggers.clear()
  if(restoreCast)restoreCast()
  if(s.crossing)tickCity(6,1000/40,0)
  if(P())Rooms.leave()
  Object.assign(s.player,first);s.walkY=null
  captureTime(['night','lamps','porch'].includes(shot))
  tickCity(3,1000/48,0)
  if(shot==='morning')portrait()
  const i=({counter:12,brew:12,home:0,stairs:0,room:0,lift:2,tower:1,lamps:0})[shot]
  if(i!=null){
   StreetPlay.visit(i);tickCity(9,1000/48,0)
   if(!P())throw Error('No entry '+i)
   if(shot==='tower'||shot==='room'){
    Rooms.lift();document.querySelector('#roomContent button').click()
   }
  }
  if(shot==='stairs'){
   const {spec,p}=P()
   Object.assign(p,{x:spec.mid-.628,z:spec.returnZ+3.766,forward:1.883,strafe:0})
  }
  if(shot==='night')Object.assign(s.player,first)
  for(let j=0;j<13;j++)window.moveShot(shot,0,0,1/48,true)
  if(shot==='stairs'){
   const {spec,p}=P()
   Object.assign(p,{x:spec.mid-.628,z:spec.returnZ+3.766,forward:1.883,strafe:0})
   key(true)
  }
  return [shot,P()?.level??0,P()?.spec.main||nameOf(s.id),cv.width,cv.height]
 }
 window.moveShot=(shot,time,u,dt,warming=false)=>{
  const v=.327*u+.673*u*u*(3-2*u)
  const r=P(),m=StreetUnits.metres
  if(shot==='morning'){
   shop.frame(-.443+1.163*v,4.016+.24*Math.sin(v*2.86),-.558+1.064*v,3.316,-.059+.093*v)
   for(const p of cast)p.actTime=1.614+time
  }else if(shot==='entry'){
   cafe.frame(1.891*(1-v),5.491-4.351*v,.092*(1-v),0,.111-.197*v)
   cue(1,time,2.322,()=>{
    const g=Rooms.near(s)
    if(g?.index!==12||!Rooms.request(s,g))throw Error('Missed door')
   })
  }else if(shot==='counter'){
   floorShot(.923+.939*v,2.061-1.076*v,2.265+.452*v,-.173+.126*v)
   cue('hi',time,1.129,()=>choose('talk'))
  }else if(shot==='brew'){
   floorShot(3.222+.242*v,.497-.039*v,2.869+.253*v,-.411-.094*Math.sin(v*3.14159))
   cue('on',time,.131,()=>choose('coffee'))
   cue('off',time,2.879,()=>choose('coffee'))
  }else if(shot==='home'){
   floorShot(-1.406-.936*v,3.287-.889*v,3.987-.156*v,-.167+.026*v)
  }else if(shot==='stairs'){
   const arc=Math.PI*.628/1.883,f=clamp((time+dt*.5-2)/arc,0,1)
   r.p.yaw=Math.PI*(1-f)-1.909*smooth(4.208,5.323,time)
   r.p.pitch=.049+.055*Math.sin(time*1.658)-.222*smooth(4.55,5.37,time)
   cue('stop',time,4.921,()=>key(false))
  }else if(shot==='room'){
   floorShot(-2.332-.879*v,-1.204-.733*v,3.893-.169*v,-.224-.042*v)
  }else if(shot==='lift'){
   floorShot(-2.274+1.256*v,1.864+1.491*v,3.841+.059*v,-.258+.185*v)
   cue('rise',time,.072,()=>choose('machine'))
  }else if(shot==='tower'){
   floorShot(-2.833-1.717*v,2.473-.562*v,3.773+.507*v,-.183+.113*v)
  }else if(shot==='night'){
   const a=first.yaw,x=.823-1.56*v,z=.273+.956*v
   Object.assign(s.player,{x:first.x+(Math.cos(a)*x+Math.sin(a)*z)/m,z:first.z+(Math.cos(a)*z-Math.sin(a)*x)/m,yaw:a+.177-.342*v,pitch:-.097+.039*v})
  }else if(shot==='lamps'){
   const path=smooth(.14,.971,v)
   floorShot(-5.308+2.939*path,.585+2.492*path,3.426+.392*path,-.12-.079*path)
   cue('off',time,.82,()=>Rooms.light())
   cue('lamp',time,1.442,()=>choose('lamp'))
   cue('room',time,3.291,()=>Rooms.light())
  }else if(shot==='porch'){
   front0.frame(1.426-3.891*v,3.51+3.218*v,-.127,.413,.074+.155*v)
  }
  window.cineMS=8000+time*1000;lastActivity=Infinity
  tickCity(1,dt*1000,warming?0:shot==='night'||shot==='entry'||shot==='porch'?1:0)
 }
 window.rollReview=([shot,n,number,title,caption,frames,fps,save])=>{
  const time=n/fps,u=n/(frames-1),left=(frames-1-n)/fps
  window.moveShot(shot,time,u,1/fps)
  const r=P(),p=r?.p||s.player
  const stats=[n,+(time).toFixed(3),r?.level||0,+p.x.toFixed(4),+p.z.toFixed(4),+p.yaw.toFixed(4),+p.pitch.toFixed(4)]
  if(r)stats.push(+r.eye.position.y.toFixed(4),+!!r.cup?.grip.visible,r.K.lamps.filter(l=>l.light.intensity>.1).length)
  if(!save)return {stats}
  const a=shot==='porch'?smooth(0,.413,left):1
  const b=recordFrame(a,shot,number,title,caption,time,left)
  const error=renderer.getContext().getError()
  if(error)throw Error('GL '+error)
  return {stats,b}
 }
 return [nameOf(d.c.id),first,!!prepare,d.works.length]
}
run(async({page,init})=>{
 const font=fs.readFileSync(path.join(__dirname,'fonts','SpaceGrotesk-Bold.ttf')).toString('base64')
 const target=path.resolve(dest)
 fs.mkdirSync(target,{recursive:false})
 await init(49030,true,14)
 console.log(await page.evaluate(stage,font))
 const start=Date.now()
 const index=[]
 for(const [i,[name,duration,title,caption]] of shots.entries()){
  if(filter&&!filter.includes(name))continue
  const dir=path.join(target,name)
  fs.mkdirSync(dir)
  const info=await page.evaluate(name=>prepareShot(name),name)
  const frames=Math.round(fps*duration)
  const log=[]
  const samples=[.02,.23,.43,.579,.76,.969].map(p=>Math.round(p*(frames-1)))
  for(let n=0;n<frames;n++){
   const save=!preview||samples.includes(n)
   const {b,stats}=await page.evaluate(args=>rollReview(args),[name,n,i+1,title,caption,frames,fps,save])
   log.push(stats)
   if(save)fs.writeFileSync(path.join(dir,String(n).padStart(4,'0')+'.jpg'),Buffer.from(b,'base64'))
  }
  const row={i,name,title,caption,duration,frames,info,log}
  index.push(row);fs.writeFileSync(path.join(dir,'shot.json'),JSON.stringify(row))
  console.log(name,frames,'end',JSON.stringify(log.at(-1)),Math.round((Date.now()-start)/1000)+'s')
 }
 if(!index.length)throw Error('No matching shots')
 fs.writeFileSync(path.join(target,'take.json'),JSON.stringify({width,height,fps,preview,shots:index.map(({log,...s})=>s)},null,2))
},{width,height,game:opt('game')||'Selene.html'}).catch(e=>{console.error(e.stack?.slice(0,973));process.exitCode=1})
