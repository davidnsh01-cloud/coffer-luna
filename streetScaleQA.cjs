// Measure the actual street transforms of two builds, independent of HUD labels.
// First argument can point to a Stride or pre-Stride HTML, "-" skips the external fixture.
const assert=require('node:assert/strict')
const run=require('./transitHarness.cjs')
const [reference='-',file='Selene.html',device='desktop']=process.argv.slice(2)
const mobile=device==='mobile'
async function measure(game){
 let sample
 await run(async({page,init})=>{
  await init(10026,true,13)
  sample=await page.evaluate(()=>{
   auto=false
   const d=current(),r=7.5 // metres in one rendered world unit, invariant
   const mapScale=scene.scale.x,addresses=d.lots.length
   const original=JSON.stringify(s.towns[d.c.id])
   const step=()=>tickCity(5,1000/60,0)
   StreetPlay.open();step();captureTime(false);step()
   const visit=StreetPlay.state,{district,player:p}=visit
   const camera=StreetPlay.eye()
   const stage=d.root.matrixWorld
   const at=(point,matrix=stage)=>point.clone().applyMatrix4(matrix)
   const ground=at(district.floor(p.x,p.z))
   const vertical=V(0,1,0).transformDirection(stage)
   const up=point=>point.clone().sub(ground).dot(vertical)*r
   const eye=up(camera.position)
   const car=scene.getObjectByName('tourCar')
   const axle=k=>car.getObjectByName(k).getWorldPosition(V())
   const wheelbase=axle('frontLeft').distanceTo(axle('rearLeft'))*r
   const axleWidth=axle('frontLeft').distanceTo(axle('frontRight'))*r
   const park=at(V(visit.car.x,0,visit.car.z)).distanceTo(at(V(p.x,0,p.z)))*r
   const native=at(V(1,0,0)).distanceTo(at(V()))*r
   const air=d.fleet.avatar.portraits.list[0]
   // The y extent of a real face instance, using its own local axis.
   const m=new T.Matrix4()
   if(!air.count)throw Error('Expected a nearby resident')
   air.getMatrixAt(0,m)
   m.premultiply(air.matrixWorld)
   air.geometry.computeBoundingBox()
   const box=air.geometry.boundingBox
   const head=at(V(0,box.max.y,0),m).distanceTo(at(V(0,box.min.y,0),m))*r
   for(let j=0;j<air.count;j++){
    air.getMatrixAt(j,m);m.premultiply(air.matrixWorld)
    const extent=at(V(0,box.max.y,0),m).distanceTo(at(V(0,box.min.y,0),m))*r
    if(!(extent>.139&&extent<.305))throw Error('Face out of scale '+[j,extent])
   }
   const carBody=d.fleet.vehicles.find(v=>v.kind==='car')
   const traffic=at(V(0,0,carBody.l)).distanceTo(at(V()))*r
   const building=d.works.find(o=>o.index===1&&o.model.k===1)
   const plot=d.lots[1],a=plot._spot||plot.v
   const f=plot.facePoint.clone().sub(a).setY(0).normalize()
   // Face the same facade at 18 m, using a level optical axis.
   Object.assign(p,{x:a.x+f.x*18/native,z:a.z+f.z*18/native,yaw:Math.atan2(-f.x,-f.z),pitch:0})
   visit.walkY=null;step()
   const base=d.buildings.matrixWorld.clone().multiply(building.base)
   const bottom=at(V(),base),top=at(V(0,building.model.h,0),base)
   const house=top.distanceTo(bottom)*r
   const apparent=top.clone().project(camera).y-bottom.clone().project(camera).y
   const line=d.footways.segments.find(q=>q.key==='4/5'&&q.marks.length)
   const direction=V(line.dir.z,0,-line.dir.x)
   if(direction.z<0)direction.negate()
   const middle=line.marks.map(([t])=>line.a.clone().addScaledVector(line.dir,t))
    .sort((a,b)=>a.distanceToSquared(V(-6.18,0,-3.22))-b.distanceToSquared(V(-6.18,0,-3.22)))[0]
   const start=middle.clone().addScaledVector(direction,-line.half),end=middle.clone().addScaledVector(direction,line.half)
   const road=at(start,d.pavement.matrixWorld).distanceTo(at(end,d.pavement.matrixWorld))*r
   const point=start.clone().addScaledVector(direction,-1.02/native)
   Object.assign(p,{x:point.x,z:point.z,yaw:Math.atan2(direction.x,direction.z),pitch:-.23})
   visit.walkY=null
   // Time only the asphalt, excluding the acceleration on the sidewalk.
   const key=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',bubbles:true,cancelable:true}))
   let t0,t1
   const offset=()=>(p.x-middle.x)*direction.x+(p.z-middle.z)*direction.z
   key('keydown')
   for(let j=0;j<660&&t1==null;j++){
    const from=offset()
    StreetPlay.step(1/120)
    const to=offset(),cross=edge=>(j+(edge-from)/(to-from))/120
    if(from< -line.half&&to>=-line.half)t0=cross(-line.half)
    if(from<line.half&&to>=line.half)t1=cross(line.half)
   }
   key('keyup');step()
   const seconds=t1-t0
   const changes=[]
   for(let i=0;i<2;i++){
    captureTime(true);step()
    const dark=[scene.scale.x,sun.intensity,StreetPlay.eye().fov]
    StreetPlay.close();step()
    const outside=[scene.scale.x,d.root.matrixWorld.getMaxScaleOnAxis(),(scene.fog?.density||0)>0]
    changes.push({dark,outside})
    if(!i){StreetPlay.open();step()}
   }
   return {mapScale,addresses,native,eye,park,body:{road,house,wheelbase,axleWidth,head,traffic},apparent,
    seconds,walk:road/seconds,area:hectares(d.c),changes,save:JSON.stringify(s.towns[d.c.id])===original,
    errors:renderer.getContext().getError()}
  })
 },{game,mobile,width:mobile?390:1136,height:mobile?844:680})
 return sample
}
const near=(x,want,epsilon=1e-5)=>assert.ok(Math.abs(x-want)<epsilon,x+' vs '+want)
;(async()=>{
 const after=await measure(file)
 console.log('street',JSON.stringify(after))
 near(after.native,11.25);near(after.mapScale,1);near(after.eye,1.60)
 near(after.walk,2.565,.003);near(after.body.wheelbase,2.5633125)
 near(after.body.traffic,4.1175);near(after.body.road,8.10808,.001)
 assert.ok(after.apparent>.05&&after.body.house>1&&after.body.head>.18&&after.body.head<.305)
 assert.equal(after.area,97);assert.equal(after.addresses,812)
 assert.equal(after.errors,0);assert.equal(after.save,true)
 for(const q of after.changes){
  near(q.outside[0],1);near(q.outside[1],1);assert.equal(q.outside[2],false)
  near(q.dark[0],1.5);near(q.dark[1],0);near(q.dark[2],mobile?85:65)
 }
 if(reference!=='-'){
  const old=await measure(reference)
  console.log('previous',JSON.stringify(old))
  const ratio=old.native<9?1.5:1
  near(old.native*ratio,11.25);near(old.eye,1.56);near(old.park,after.park)
  near(after.walk,old.walk,.002);near(after.seconds/old.seconds,ratio,.001)
  near(after.body.road/old.body.road,ratio,.0005)
  assert.ok(after.body.house>=4.3&&after.body.house<=8.1)
  near(after.body.wheelbase,2.5633125)
  near(after.body.axleWidth,1.805*.194/.2368,.0005)
  near(after.body.traffic,4.1175)
  assert.ok(after.body.head/old.body.head<ratio*1.08)
  near(after.apparent/old.apparent,after.body.house/old.body.house,.006)
  assert.equal(old.addresses,after.addresses)
  assert.equal(old.changes[0].dark[2],after.changes[0].dark[2])
 }
 console.log('Street scale verified',device)
})().catch(e=>{console.error(e);process.exitCode=1})
