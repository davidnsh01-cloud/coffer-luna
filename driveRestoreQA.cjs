// Test only in an isolated local renderer. Two simulated WebGL resets,
// on the tunnel approach or under its roof, then inside a nearby home.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [mode='desktop',preset='auto',game='Selene.html']=process.argv.slice(2)
const mobile=mode==='mobile',lite=preset==='lite'
run(async({page,init})=>{
 const warnings=[]
 page.on('console',m=>{
  if(m.type()==='warning'&&/INVALID_|GL_INVALID|does not belong|incomplete framebuffer|fallback to direct/i.test(m.text()))warnings.push(m.text().slice(0,240))
 })
 await init(mobile?67018:148050,true,13)
 async function restart(n){
  await page.evaluate(()=>{
   resetProbe.ext=resetProbe.gl.getExtension('WEBGL_lose_context')
   resetProbe.ext.loseContext()
  })
  await page.waitForFunction(i=>resetProbe.lost===i&&resetProbe.gl.isContextLost(),n,{timeout:12000})
  await page.evaluate(()=>{
   const s=StreetPlay.state,p={...s.car},speed=s.speed
   if(s.driving)s.speed=.51
   tickCity(3,48)
   s.speed=speed
   if(p.x!==s.car.x||p.z!==s.car.z)throw Error('Travelled while blind')
  })
  await page.waitForTimeout(240)
  await page.evaluate(()=>resetProbe.ext.restoreContext())
  await page.waitForFunction(i=>resetProbe.restored===i&&!resetProbe.gl.isContextLost(),n,{timeout:35000})
 }
 const start=await page.evaluate(({mobile,lite})=>{
  auto=false;StreetPlay.open();tickCity(6,35)
  if(StreetLens.lite!==lite)StreetLens.toggle()
  const trip=StreetPlay.state,p=trip.d.pass
  const point=p.mid.clone().addScaledVector(p.axis,mobile?p.lo+2.8:p.lo-2.65)
  const car={x:point.x-.14*p.axis.z,z:point.z+.14*p.axis.x,yaw:Math.atan2(p.axis.x,p.axis.z)}
  Object.assign(trip,{car,driving:true,chase:false,speed:0,carry:0,steer:0,seatPitch:0,glance:0,prior:null})
  trip.chassis=DrivePhysics.create(trip.district,car)
  window.seleneWeatherCue={mode:mobile?'snow':'rain',weight:1,wet:.79,snap:true}
  captureTime(mobile)
  tickCity(8,28)
  const gl=renderer.getContext()
  if(!gl.getExtension('WEBGL_lose_context'))throw Error('Context release unsupported')
  window.resetProbe={gl,lost:0,restored:0}
  cv.addEventListener('webglcontextlost',()=>resetProbe.lost++)
  cv.addEventListener('webglcontextrestored',()=>resetProbe.restored++)
  window.lockedView=()=>{
   const cam=StreetPlay.eye()
   if(!cam||!trip.ready||!trip.driving||!trip.d.bore.visible||!trip.d.pavement.visible||trip.chassis.hit||!trip.d.root.visible)throw Error('Missing street')
   renderer.shadowMap.needsUpdate=true
   StreetLens.draw(cam,sunlight(center),zoom,0)
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,a=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
   const comparable=resetProbe.w===w&&resetProbe.h===h
   let sum=0,min=255,max=0,points=0,diff=0,hot=0
   for(let i=0;i<a.length;i+=4){
    const y=(a[i]+a[i+1]+a[i+2])/3;min=Math.min(min,y);max=Math.max(max,y);sum+=y
    if(comparable){
     const b=resetProbe.data,n=Math.max(Math.abs(b[i]-a[i]),Math.abs(b[i+1]-a[i+1]),Math.abs(b[i+2]-a[i+2]))
     diff+=n;if(n>12)hot++
    }
    points++
   }
   if(!resetProbe.data)Object.assign(resetProbe,{data:a,w,h})
   return {w,h,min,max,mean:sum/points,diff:comparable?diff/points:null,hot:comparable?hot/points:null,gl:gl.getError(),active:StreetLens.active,ready:trip.ready,id:trip.id}
  }
  return lockedView()
 },{mobile,lite})
 assert(!start.gl&&start.mean>6&&start.max>154)
 await restart(1)
 const after=await page.evaluate(()=>{
  const first=lockedView(),repeat=lockedView()
  // Exercise the same buffer retirement as a terrain refresh without
  // relying on the time-sliced neighbour builder to run on this frame.
  const d=StreetPlay.state.d
  d.pavement.geometry.dispose()
  d.range?.geometry.dispose()
  tickCity(4,35)
  const moving=lockedView()
  return {first,repeat,moving}
 })
 console.log(JSON.stringify({start,after}))
 for(const row of Object.values(after)){
  assert(row.max>151&&row.mean>6&&row.gl===0&&row.ready&&row.id===start.id&&row.active===start.active)
 }
 for(const x of [after.first,after.repeat])assert(x.w===start.w&&x.h===start.h&&x.hot!=null&&x.hot<.08&&x.diff<3)
 await page.keyboard.down('KeyW')
 let speed
 try{
  await page.evaluate(()=>tickCity(15,64))
  await page.setViewportSize(mobile?{width:844,height:390}:{width:1136,height:670})
  speed=await page.evaluate(()=>{
   StreetLens.toggle()
   tickCity(7,64)
   StreetLens.toggle()
   tickCity(3,45)
   const s=StreetPlay.state
   if(!s.driving||!s.ready||!s.d.root.visible||!s.d.bore.visible||!s.d.pavement.visible||!StreetPlay.eye()||
    s.chassis.hit||s.district.contact(s.car.x,s.car.z).kind!=='road'||renderer.getContext().getError())throw Error('Drive after recovery')
   return s.speed
  })
  assert(speed>.2)
 }finally{await page.keyboard.up('KeyW')}
 const before=await page.evaluate(()=>{
  StreetPlay.close();tickCity(5,40)
  const i=cur().lots.findIndex(l=>l[0]===1)
  if(i<0)throw Error('No home in fixture')
  StreetPlay.visit(i)
  for(let j=0;j<58&&!Rooms.active;j++)tickCity(1,70)
  tickCity(3,50)
  window.checkWindows=()=>{
   const r=Rooms.active,gl=renderer.getContext()
   if(!r||r.views.length!==2||r.k!==1)throw Error('Missing home')
   const panes=r.views.map(rt=>{
    const w=32,h=32,a=new Uint8Array(w*h*4)
    let mean=0,variance=0
    for(let k=1;k<5;k++){
     const x=Math.round(rt.width*(k/5)-w/2),y=Math.round(rt.height*.6-h/2)
     renderer.readRenderTargetPixels(rt,x,y,w,h,a)
     for(let j=0;j<a.length;j+=4){
      const v=a[j]+a[j+1]+a[j+2]
      mean+=v;variance+=v*v
     }
    }
    const n=4*w*h
    return [mean/n,variance/n-(mean/n)**2]
   })
   return {panes,gl:gl.getError(),id:r.id,level:r.level}
  }
  return checkWindows()
 })
 await restart(2)
 const room=await page.evaluate(()=>{
  tickCity(3,50)
  const data=checkWindows()
  Rooms.leave();tickCity(4,50);StreetPlay.close();tickCity(2,50)
  if(Rooms.active||StreetPlay.state||renderer.getContext().getError())throw Error('Failed to return to map')
  return data
 })
 console.log(JSON.stringify({before,room,speed,warnings}))
 assert.equal(room.id,before.id)
 assert.equal(room.level,before.level)
 for(const check of [before,room]){
  assert(!check.gl&&check.panes.every(([light,variance])=>light>.5&&variance>.01))
 }
 assert(room.panes.every(([light],i)=>Math.abs(light-before.panes[i][0])<Math.max(8,light*.18)))
 assert.deepEqual(warnings,[])
},{mobile,width:mobile?390:950,height:mobile?844:530,game,density:mobile?2:1}).catch(e=>{console.error(e);process.exitCode=1})
