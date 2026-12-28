// Isolate each light contribution in the finished game. Keep geometry,
// clock, exposure and camera identical between the two pixel reads.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile')
run(async({page,init})=>{
 await init(49030,true,14)
 const data=await page.evaluate(()=>{
  flight=null;rate=0;auto=false;lastActivity=Infinity;hideMark();dlg.close();selected=-1
  const d=current()
  d.born=d.bldBorn=0
  StreetPlay.open();captureTime(true);tickCity(11,1000/48)
  const s=StreetPlay.state,fx=d._fx,field=NightField.uniforms
  function camera(x,z,yaw,pitch){
   Object.assign(s.player,{x,z,yaw,pitch});s.walkY=null
   tickCity(4,1000/48)
  }
  function snap(){
   renderer.render(scene,StreetPlay.eye())
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   const v=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,v)
   if(gl.getError())throw Error('WebGL readback')
   return {w,h,v}
  }
  function diff(x,y){
   let changed=0,warm=0,centre=0,ground=0,max=0
   for(let i=0;i<x.v.length;i+=4){
    const r=x.v[i]-y.v[i],b=x.v[i+2]-y.v[i+2]
    if(r<=3&&b<=3)continue
    const u=(i/4%x.w)/x.w,v=Math.floor(i/4/x.w)/x.h
    changed++
    if(r-b>4)warm++
    if(u>.24&&u<.76&&v>.36&&v<.68)centre++
    if(v<.31)ground++
    max=Math.max(max,r,b)
   }
   return {changed,warm,centre,ground,max}
  }
  const metrics={...fx.receivers,slots:field.streetCars.value.length}
  const site=d.works.find(item=>item.index===0),e=d.lots[site.index].entryPlan
  const p=V(e.x,e.sill,e.z).applyMatrix4(site.base),f=V(e.dx,0,e.dz).transformDirection(site.base)
  const point=p.clone().addScaledVector(f,4.1/StreetUnits.metres)
  camera(point.x,point.z,Math.atan2(-f.x,-f.z),-.041)
  const lit=snap()
  NightField.disable()
  metrics.entry=diff(lit,snap())
  tickCity(2,1000/48)
  metrics.lamps=glassInputs.lampPower.value
  metrics.position=glassInputs.glassSun.value.distanceTo(solarRay)
  function engine(){
   const list=d.fleet.vehicles.filter(v=>!v.parked&&v.pose?.local)
   metrics.traffic=list.length
   let best=null
   for(const car of list.slice(0,5)){
    const {local:p,yaw}=car.pose,dx=Math.sin(yaw),dz=Math.cos(yaw)
    camera(p.x+.104*dx-.418*dz,p.z+.104*dz+.418*dx,yaw+.571,-.311)
    const beams=field.streetCars.value
    if(!beams[0].w)continue
    const a=snap()
    for(const v of beams)v.w=0
    const delta=diff(a,snap())
    if(!best||delta.changed>best.changed)best=delta
    if(best.ground>100&&best.max>10)break
   }
   return best
  }
  metrics.cars=engine()
  captureTime(false);tickCity(4,1000/48)
  metrics.off=field.extraLight.value===0&&glassInputs.lampPower.value===0
  metrics.error=renderer.getContext().getError()
  return metrics
 })
 console.log(JSON.stringify(data))
 assert.equal(data.error,0);assert.ok(data.off)
 assert.ok(data.position<.0001&&data.lamps>.4)
 assert.equal(data.slots,mobile?2:4)
 assert.ok(data.entries>=10&&data.fixtures>data.entries&&data.windows>0)
 assert.ok(data.entry.centre>90&&data.entry.warm>580&&data.entry.ground>90)
 assert.ok(data.cars?.changed>100&&data.cars.max>9)
},{game:process.argv.find(a=>a.endsWith('.html'))||'Selene.html',width:mobile?390:912,height:mobile?844:513,mobile}).catch(e=>{console.error(e);process.exitCode=1})
