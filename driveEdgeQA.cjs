// First-person regression for a cold border, a warm return and the
// previously missing asphalt on the far side. Do not call district(next)
// or force the map's dirty flag before the initial crossing.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(10026,true,13)
 await page.evaluate(()=>{
  auto=false;document.body.classList.remove('filming')
  StreetPlay.open();tickCity(4,40)
 })
 for(const dest of [10039,10026]){
  await page.evaluate(dest=>{
   const trip=StreetPlay.state,d=trip.d,j=d.c.near.findIndex(n=>n.id===dest)
   const path=d.exits[j],g=path.at(-1),dir=g.clone().sub(path.at(-2)).normalize()
   const q=g.clone().addScaledVector(dir,-Math.min(.98,g.distanceTo(path.at(-2))*.88))
   const car={x:q.x-.125*dir.z,z:q.z+.125*dir.x,yaw:Math.atan2(dir.x,dir.z)}
   Object.assign(trip,{car,driving:true,speed:1.01,glance:0,seatPitch:0,steer:0,carry:0,chase:false,rearYaw:null,boom:null})
   trip.chassis=DrivePhysics.create(trip.district,car)
   const wet=dest===10026
   window.seleneWeatherCue={mode:wet?'rain':'clear',weight:1,snap:true,wet:wet?.87:0}
   captureTime(wet)
   if(!wet){
    // Choose the steep part of the dawn ramp at this exact gate.
    const n=globalPoint(d.c,g).normalize()
    let best=Infinity,at=0
    for(let i=0;i<720;i++){
     s.solarSeconds=i;updateSun()
     const error=Math.abs(n.dot(solarRay)-.05)+Math.max(0,solarHour(n)-12)
     if(error<best){best=error;at=i}
    }
    s.solarSeconds=at;updateSun()
   }
   window.beforeGate=d
  },dest)
  await page.keyboard.down('KeyW')
  try{
   const check=await page.evaluate(dest=>{
    const s=StreetPlay.state,ids=[],gl=renderer.getContext()
    let direct,flash=0,lum=0,clock=0,prev,axis,least=1,seam=1,after=0,step=0,worst=0,frames=0,minSpeed=3
    for(;frames<62&&after<4;frames++){
     rate=0;frame(previous+48)
     const eye=StreetPlay.localEye(),other=cache.get(dest)
     const light=sun.intensity/(1-.834*Climate.state.sky)
     const expected=2.72*smooth(-.00465,.105,eye.up.dot(solarRay))*ephemeris.visibility(eye.up)/(ephemeris.distance**2)
     clock=Math.max(clock,Math.abs(solarHour(eye.up)-localSunHour))
     lum=Math.max(lum,Math.abs(expected-light))
     if(direct!=null)flash=Math.max(flash,Math.abs(light-direct))
     direct=light
     if(!other||!other.root.visible||other.pavement.material.opacity!==1||!other.pavement.visible||
        !other.pavement.geometry.drawRange.count||!beforeGate.root.visible||!beforeGate.pavement.visible)throw Error('Missing district at frame '+frames)
     if(!other.woodsGroup?.visible||!other.buildings?.visible||!other.gardens?.visible||other.dot.visible)throw Error('Far verge not rendered at '+frames)
     if(!eye||s.id!==s.d.c.id||s.id!==currentCell.id||!s.ready||!s.driving||s.chase||s.chassis.hit||s.transfer||s.district.contact(s.car.x,s.car.z).kind!=='road')throw Error('Interrupted crossing '+frames+' '+s.chassis.hit)
     if(other.pavement.material.blending!==T.NormalBlending||Climate.props.wetCapture.value!==0)throw Error('Wet mask leak')
     if(ids.at(-1)!==s.id)ids.push(s.id)
     if(s.id===dest)after++
     const heading=eye.getWorldDirection(V())
     if(prev){
      const travel=prev.distanceTo(eye.position)
      const err=Math.abs(travel-s.speed*.048)
      if(travel<.017||travel>.14)throw Error('Camera jump '+travel)
      worst=Math.max(worst,err);step=Math.max(step,travel)
      least=Math.min(least,heading.dot(axis))
      if(after===1)seam=heading.dot(axis)
     }
     prev=eye.position.clone();axis=heading
     minSpeed=Math.min(s.speed,minSpeed)
    }
    return {flash,lum,clock,direct,ids,after,least,seam,frames,minSpeed,step,worst,gl:gl.getError()}
   },dest)
   console.log({dest,mode,...check})
   assert.deepEqual(check.ids,dest===10039?[10026,10039]:[10039,10026])
   assert(check.flash<.003&&check.lum<1e-5&&check.clock<1e-6)
   if(dest===10039)assert(check.direct>.5&&check.direct<2.5)
   assert(check.after===4&&check.gl===0&&check.minSpeed>.83&&check.least>.99998&&check.seam>.999999&&check.worst<.003)
  }finally{await page.keyboard.up('KeyW')}
  if(out)await save(mode+'-'+dest+'-crossing.jpg',1)
 }
 // Recreate a municipality while the car is still rolling, just as a
 // completed construction changes the district signature at midnight.
 const refresh=await page.evaluate(()=>{
  const s=StreetPlay.state,old=s.d,eye=StreetPlay.localEye().position.clone()
  const before=s.speed
  drop(old);dirty=true
  frame(previous+42)
  return {ready:s.ready,live:!!StreetPlay.eye(),moved:StreetPlay.localEye()?.position.distanceTo(eye),
   id:s.id,replaced:current()!==old&&current()===s.d,drive:s.driving,speed:s.speed,before,gl:renderer.getContext().getError()}
 })
 console.log({refresh})
 assert(refresh.ready&&refresh.live&&refresh.replaced&&refresh.drive&&refresh.id===10026&&
  refresh.moved>.01&&refresh.moved<.12&&Math.abs(refresh.before-refresh.speed)<.05&&refresh.gl===0)
},{game,out,mobile,width:mobile?390:946,height:mobile?844:532}).catch(e=>{console.error(e);process.exitCode=1})
