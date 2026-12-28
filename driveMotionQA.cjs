// Real input, variable presentation cadence and a reverse manoeuvre.
// A gate crossed on the final solver tick of a frame used to jolt the
// dashboard even when the chassis stayed on the correct lane.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',game='Selene.html']=process.argv.slice(2)
const mobile=mode==='mobile'
run(async({page,init})=>{
 await init(10026,true,13)
 await page.evaluate(()=>{
  auto=false;document.body.classList.remove('filming')
  StreetPlay.open();tickCity(5,40)
  const s=StreetPlay.state,d=s.d,j=d.c.near.findIndex(n=>n.id===10039)
  const path=d.exits[j],g=path.at(-1),v=g.clone().sub(path.at(-2)).normalize()
  const q=g.clone().addScaledVector(v,-.53)
  const car={x:q.x-.127*v.z,z:q.z+.127*v.x,yaw:Math.atan2(v.x,v.z)}
  Object.assign(s,{car,driving:true,steer:0,speed:1.26,chase:false,glance:0,seatPitch:0,carry:0,prior:null,boom:null,rearYaw:null})
  s.chassis=DrivePhysics.create(s.district,car)
  tickCity(5,20)
 })
 const cadence=await page.evaluate(()=>{
  const s=StreetPlay.state
  let prior,forward,worst=0,gate=0,dot=1,count=0,past=0,last=s.id
  for(let i=0;i<120;i++){
   const dt=1/[144,48,90,144,60,72,50][i%7]
   // Exercise sub-tick steps directly. The browser may cap presentation
   // below the display refresh rate, its normal loop is tested below.
   rate=0;StreetPlay.step(dt);StreetPlay.projectWorld()
   const eye=StreetPlay.localEye()
   if(!eye||!s.ready||!s.driving||s.chassis.hit||s.district.contact(s.car.x,s.car.z).kind!=='road')throw Error('Cadence interrupted')
   const dir=eye.getWorldDirection(V())
   if(prior){
    const err=Math.abs(eye.position.distanceTo(prior)/dt-s.speed)
    if(last!==s.id)gate=err
    worst=Math.max(worst,err);dot=Math.min(dot,dir.dot(forward))
   }
   prior=eye.position.clone();forward=dir
   if(s.id!==last)count++
   if(s.id===10039&&++past>15)break
   last=s.id
  }
  return {id:s.id,worst,gate,dot,count,past}
 })
 console.log({cadence})
 assert(cadence.count===1&&cadence.id===10039&&cadence.past>15&&cadence.gate<.009&&cadence.worst<.039&&cadence.dot>.99999)
 // Brake, back across the same seam using S and the rear view, then
 // release the camera key and switch to third person with V.
 await page.keyboard.down('KeyQ')
 await page.keyboard.down('KeyS')
 try{
  const reverse=await page.evaluate(()=>{
   const s=StreetPlay.state
   let count=0,prev=s.id,last,axis,worst=0,least=1
   for(let i=0;i<160;i++){
    rate=0;frame(previous+64)
    const cam=StreetPlay.localEye(),dir=cam?.getWorldDirection(V())
    if(!cam||!s.ready||!s.driving||!s.lookingBack||s.chassis.hit)throw Error('Reverse interrupted '+s.chassis.hit)
    if(prev!==s.id){
     count++;worst=cam.position.distanceTo(last);least=dir.dot(axis)
    }
    last=cam.position.clone();axis=dir;prev=s.id
    if(count&&s.speed<-.25)break
   }
   return {id:s.id,speed:s.speed,count,worst,least}
  })
  console.log({reverse})
  assert(reverse.count===1&&reverse.id===10026&&reverse.speed<0&&reverse.worst<.07&&reverse.least>.9999)
 }finally{await page.keyboard.up('KeyS');await page.keyboard.up('KeyQ')}
 await page.keyboard.press('KeyV')
 const chase=await page.evaluate(()=>{
  tickCity(8,20)
  return {ready:StreetPlay.state.ready,chase:StreetPlay.state.chase,eye:!!StreetPlay.eye(),gl:renderer.getContext().getError()}
 })
 assert(chase.ready&&chase.eye&&chase.chase&&chase.gl===0)
 await page.keyboard.press('KeyV')
 assert(await page.evaluate(()=>!StreetPlay.state.chase))
 // Park, walk over the city line, turn around and come back. The same
 // physical car must remain where it was left and can be boarded again.
 // Space must brake even when the mini-map has keyboard focus. A
 // direct key mapping must not pause the city as well as the car.
 const ready=await page.evaluate(()=>{
  const old=rate
  for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'Space',bubbles:true,cancelable:true}))
  const map=$('#walkMap')
  map.focus()
  return {same:rate===old,focused:document.activeElement===map,large:!!StreetPlay.state.wideMap}
 })
 assert(ready.same&&ready.focused)
 await page.keyboard.down('Space')
 const stopped=await page.evaluate(()=>{
  tickCity(16,70)
  return {active:!!StreetPlay.state.chassis.brake,large:!!StreetPlay.state.wideMap}
 })
 await page.keyboard.up('Space')
 assert(stopped.active&&stopped.large===ready.large)
 await page.keyboard.press('KeyE')
 const leave=await page.evaluate(()=>{
  tickCity(16,78)
  const s=StreetPlay.state
  s.player.yaw=s.car.yaw
  const model=scene.getObjectByName('tourCar')
  window.parkTest={model,car:s.car,pos:model.getWorldPosition(V())}
  return [s.id,s.driving,s.speed,model.visible]
 })
 assert.deepEqual(leave,[10026,false,0,true])
 for(const key of mobile?['KeyW']:['KeyW','KeyS']){
  await page.keyboard.down(key)
  let result
  try{
   result=await page.evaluate(key=>{
    const s=StreetPlay.state,{car,model,pos}=parkTest,from=s.id
    let invisible=0,drift=0,warm=0
    for(let t=0;t<66;t++){
     rate=0;frame(previous+65)
     if(!model.visible||!model.parent?.visible||!s.ready||!StreetPlay.eye())invisible++
     drift=Math.max(drift,model.getWorldPosition(V()).distanceTo(pos))
     if(s.id!==from&&++warm>=4)break
    }
    return {key,id:s.id,drift,invisible,warm,same:(s.car||s.parked?.car)===car}
   },key)
  }finally{await page.keyboard.up(key)}
  console.log({result})
  assert(result.id===(key==='KeyW'?10039:10026)&&result.same&&result.warm===4&&result.invisible===0&&result.drift<.0001)
 }
 await page.keyboard.press('KeyE')
 const boarded=await page.evaluate(()=>{
  tickCity(16,78)
  const s=StreetPlay.state
  return s.driving&&s.id===10026&&s.car===parkTest.car&&!s.parked&&s.ready&&!!StreetPlay.eye()&&!renderer.getContext().getError()
 })
 assert(boarded)
},{game,mobile,width:mobile?390:1096,height:mobile?844:632}).catch(e=>{console.error(e);process.exitCode=1})
