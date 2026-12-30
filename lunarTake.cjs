// Vertical, silent, from the live hangar and a single simulated mission.
// Usage: node reelTake.cjs --lunar <new-directory> [--preview] [--game=Selene.html]
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const run=require('./transitHarness.cjs')
const [folder,...args]=process.argv.slice(3)
if(!folder||folder.startsWith('--'))throw Error('Give a new output directory')
const out=path.resolve(folder),preview=args.includes('--preview')
const game=args.find(s=>s.startsWith('--game='))?.slice(7)||'Selene.html'
const fps=48
const width=preview?405:720,height=preview?720:1280
const story=[
 ['assembly',264],['tower',156],['climb',420],['turn',120],['shroud',128],['pair',128],
 ['orbit',96],['moon',124],['capture',1404],['bells',340],['lander',448],['gear',90],['surface',384],['home',112]
]
fs.mkdirSync(out)
console.log(out)
const selected=args.find(s=>s.startsWith('--only='))?.slice(7)?.split(',')
const name=n=>String(n).padStart(5,'0')+'.jpg'
run(async({page,init})=>{
 await init(10026,true,7)
 const gl=[]
 page.on('console',m=>{if(/GL_INVALID|context lost|Shader Error/i.test(m.text()))gl.push(m.text().slice(0,150))})
 await page.evaluate(fps=>{
  // The scene lighting, timing of shots, and camera path are only for
  // this take. Never import poses, stages or a saved mission.
  window.cineMS=0
  const dt=1/fps,get=k=>document.getElementById(k)
  const press=k=>{
   const b=get(k)
   if(!b||b.disabled)throw Error('Control unavailable: '+k)
   b.click()
  }
  let seed=3117
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>0)/4294967296
  document.body.classList.remove('filming')
  spaceProgram(true)
  press('lessonBtn');press('shotBtn')
  const session={towns:[testFlightTown]}
  const skip=window.innerWidth<680
  let step=1,yaw=0,pitch=0,power=1,elapsed=0,startTime=0
  const groups=Assembly.steps(3)
  function assemble(n){
   const count=n<19?3:n<50?7:n<108?8:n<137?12:n<168?13:n<192?14:n<224?15:16
   const old=vabCfg.bp.length
   const join=[]
   while(step<count){press('bayFitStep');step++}
   const bp=vabCfg.bp
   if(n)for(let i=old;i<bp.length;i++)join.push(i)
   const cutaway=n>=50&&n<78
   const t=n/264
   const a=-.736+t*1.04,b=.062-.144*t
   Vab3D.orbit((a-yaw)/.007,(b-pitch)/.006);yaw=a;pitch=b
   const mult=n<22?1.17:n<55?.88:n<108?.78:.885
   Vab3D.zoomBy(mult/power);power=mult
   const cv=get('vab3dCanvas')
   const st={bp,join,selectedIdx:-1,cutaway,bad:new Set(),insets:{}}
   const ok=Vab3D.render(cv,st,dt)
   if(!ok)throw Error('No VAB context')
   return cv
  }
  let lastFrame=-1
  function aim(name,n,duration,render){
   const m=testFlightTown.mission,cv=get('flight3dCanvas')
   const pass=dt=>Space.runFlights(session,dt)
   const advance=pred=>{
    let k=0
    while(m.phase==='out'&&pred()&&++k<40000)pass(.05)
    if(k>=40000||m.phase==='lost')throw Error(name+' '+m.sub+' at '+m.time+' '+m.reason)
   }
   const at=t=>advance(()=>m.time<t-1e-6)
   if(n===0){
    if(name==='tower'){press('autoBtn');pass(.05)}
    if(name==='turn')at(37.5)
    if(name==='shroud')at(61.26)
    if(name==='pair')at(76.38)
    if(name==='orbit')at(215.39)
    if(name==='moon')advance(()=>m.body!=='moon'||m.height>211000)
    if(name==='capture')advance(()=>m.sub!=='loi'||m.height>120000||(m.x*m.vx+m.y*m.vy)/Math.hypot(m.x,m.y)<-.54)
    if(name==='bells'&&(m.sub!=='descent'||m.stageIdx!==2||m.speed>16))throw Error('Wrong braking window')
    if(name==='gear')advance(()=>m.stageIdx!==3||m.height>2590)
    if(name==='surface')advance(()=>m.height>5.25)
    if(name==='home'){
     advance(()=>m.phase==='out')
     if(m.phase!=='landed'||m.body!=='moon')throw Error('Missed the landing')
     spaceProgram(true)
     press('earthView')
     get('surfaceDock').querySelector('button.action').click()
     if(m.phase!=='drill')throw Error('Expected mining')
    }
    elapsed=0;startTime=m.time+(m.bank||0)
    if(name!=='home'&&name!=='climb'){
     Flight3D.resetCamera()
     if(name==='bells')press('flightNozzles')
     // Settle only the view at each cut. No extra physics step is taken.
     if(render)for(let k=0;k<5;k++)Flight3D.render(m,cv,.10)
    }
    lastFrame=n-1
   }
   const u=(n+1)/duration
   // Each frame on the pad, in the climb and through separation is
   // exactly 1/fps second. Distant phases start on distinct shots.
   const target=name==='moon'?512*u:name==='home'?6*u:duration*dt*u
   if(name==='moon'){
    // Follow the accelerated transfer in physical seconds across warp
    // changes. Do not force either the position or attitude.
    const end=startTime+target
    advance(()=>m.time+.05*(m.warp||1)<=end)
   }else pass(target-elapsed)
   elapsed=target
   if(render){
    if(m.phase==='landed'&&flightPage.phase!=='landed')spaceProgram(true)
    if(!Flight3D.render(m,cv,Math.min(.1,(n-lastFrame)*dt)))throw Error('No flight context')
    lastFrame=n
   }
   return cv
  }
  window.picture=(name,n,total,number,draw)=>{
   window.cineMS=(number+1)*1000/fps
   let canvas
   if(name==='assembly'){
    if(draw||!skip||n%4===0)canvas=assemble(n)
   }else{
    if(name==='tower'&&!n){
     if(step!==groups.length||!Space.design(vabCfg).valid)throw Error('Assembly incomplete')
     press('sfsLaunchBtn')
     toggleCameraUI(true)
    }
    canvas=aim(name,n,total,draw)
   }
   if(!draw)return
   const m=testFlightTown.mission
   const axis=m?Space.thrustAxis(m):null
   const state=m?[m.time,m.phase,m.body,m.stageIdx,m.height,m.speed,m.burn,Math.atan2(axis[1],axis[0]),m.fairingOpen,m.debris.length,m.legsOpen,m.impactSpeed??null,
    (m.x*m.vx+m.y*m.vy+(m.z||0)*(m.vz||0))/Math.hypot(m.x,m.y,m.z||0),m.time+(m.bank||0),m.gimbal||0,Math.atan2(m.y,m.x),m.milestones.brakeEnd||0,m.milestones.landerSeparation||0,m.rcs.kg,m.rcs.flash[2],m.wz,m.rcs.heading,Space.instruments(m).stroke,m.gear?.elapsed||0,m.gear?.touching||0]:[vabCfg.bp.length]
   if(state.some(v=>typeof v==='number'&&!Number.isFinite(v)))throw Error('Invalid telemetry')
   const data=canvas.toDataURL('image/jpeg',.965).split(',')[1]
   return {data,state,w:canvas.width,h:canvas.height}
  }
 },fps)
 const frames=[]
 let start=0
 for(const shot of story){
  const [id,total]=shot
  console.log(id,start)
  for(let n=0;n<total;n++){
   const number=start+n
   const draw=(!selected||selected.includes(id))&&(!preview||n%16===0||n===total-1)
   // Every partial take still builds the same craft.
   const v=await page.evaluate(params=>window.picture(...params),[id,n,total,number,draw||id==='assembly'&&n===total-1])
   if(!draw)continue
   assert.equal(v.w,width);assert.equal(v.h,height)
   assert.ok(v.data?.length>2200,'Blank frame '+number)
   frames.push({number,id,state:v.state})
   fs.writeFileSync(path.join(out,name(number)),Buffer.from(v.data,'base64'))
   // Keep the entire physical settling interval. The first stationary
   // sample makes the cut to the auger, without a held still frame.
   if(id==='surface'&&v.state[1]==='landed'){shot[1]=n+1;break}
  }
  start+=shot[1]
  fs.writeFileSync(path.join(out,'lunar.json'),JSON.stringify({fps,width,height,preview,story,frames}))
 }
 const arrival=await page.evaluate(()=>{
  const m=testFlightTown.mission
  return {phase:m.phase,events:m.milestones,body:m.body,stage:m.stageIdx,impact:m.impactSpeed,legs:m.legsOpen}
 })
 console.log(arrival)
 assert.ok(arrival.phase==='drill'&&arrival.events.landed&&arrival.body==='moon'&&arrival.legs)
 assert.ok(arrival.events.fairing&&arrival.events.leo&&arrival.events.moonSoi&&arrival.impact<3)
 if(!preview&&!selected)assert.equal(frames.length,start)
 let last,approach
 for(const f of frames){
  if(['capture','bells','lander'].includes(f.id)){
   const v=f.state
   assert.equal(v[2],'moon')
   if(approach&&!preview)assert.ok(Math.abs((v[13]-approach[13])*fps-1)<1e-6,'Lunar clock jumped at '+f.number)
   if(v[16]&&v[13]-v[16]<8)assert.ok(!v[6],'Exhaust at separation')
   approach=v
  }
  if(f.id==='surface'&&f.state[23]>0)assert.ok(!f.state[6],'Powered on the surface')
  if(!['tower','climb'].includes(f.id))continue
  const v=f.state
  assert.ok(v[12]>0,'No ascent at '+f.number)
  if(last){
   assert.ok(v[4]>=last[4]&&v[0]>=last[0],'Ascent reversed at '+f.number)
   if(!preview)assert.ok(Math.abs((v[13]-last[13])*fps-1)<1e-6,'Capture was not 1x at '+f.number)
  }
  last=v
 }
 assert.deepEqual(gl,[])
 console.log('Frames',frames.length,'/',start)
},{game,width,height}).catch(e=>{console.error(e);process.exitCode=1})
