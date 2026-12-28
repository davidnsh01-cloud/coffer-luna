// Reproduce rubbing the live mountain lining. Exercise the actual street
// accumulator at different browser frame rates, not a duplicate integrator.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(148050,true,17)
 const rows=await page.evaluate(()=>{
  auto=false;document.body.classList.remove('filming');StreetPlay.open();tickCity(4,40)
  const l=StreetPlay.state,d=l.district,t=l.d.pass
  const {car:form,local,metres:m}=StreetUnits
  if(!t||!l.d.bore||t.hi-t.lo<2)throw Error('No covered passage')
  function place(side,angle){
   const yaw=Math.atan2(t.axis.x,t.axis.z)+side*angle
   const start=t.lo+.48
   const r=side*(t.width-.018-(form.w*Math.cos(angle)+form.l*Math.sin(angle))*.5-local(.045))
   const x=t.mid.x+start*t.axis.x+r*t.axis.z,z=t.mid.z+start*t.axis.z-r*t.axis.x
   if(d.barrier(x,z,yaw))throw Error('Bad start')
   const car={x,z,yaw}
   Object.assign(l,{car,driving:true,speed:local(24),steer:0,chase:false,seatPitch:0,glance:0,
    carry:0,nextRub:0,until:0,hitFlash:0,prior:null,mileage:0,nextImpact:0})
   l.chassis=DrivePhysics.create(d,l.car)
  }
  const results=[]
  for(const side of [1,-1])for(const hz of [24,30,60,90,144]){
   place(side,9*Math.PI/180)
   const start=MayorDesk.wear
   for(let i=0;i<hz/3;i++){
    StreetPlay.step(1/hz)
    if(d.barrier(l.car.x,l.car.z,l.car.yaw)==='solid')throw Error('Clipped lining')
   }
   const sp=scene.getObjectByName('impactSparks')
   if(!sp?.visible||l.nextRub===0||l.nextImpact||MayorDesk.wear!==start||l.until>l.elapsed)throw Error('Cosmetic scrape changed trip')
   const {x,z,yaw}=l.car
   results.push({side,hz,x,z,yaw,v:l.speed*m,dist:l.chassis.distance})
  }
  // A low-energy scrape must not suppress an unrelated, more serious hit.
  const last=l.nextRub
  place(1,.48)
  l.nextRub=last
  StreetPlay.step(1/30)
  if(!l.nextImpact||!MayorDesk.wear||!l.speed)throw Error('Wrong outcome for damaging glance')
  tickCity(2,22)
  if(renderer.getContext().getError())throw Error('WebGL after wall contact')
  return results
 })
 for(const q of rows){
  const ref=rows.find(r=>r.side===q.side)
  assert(q.v>19.5&&q.dist>6&&q.dist<8.1,JSON.stringify(q))
  for(const k of ['x','z','yaw','dist','v'])assert(Math.abs(q[k]-ref[k])<1e-6,JSON.stringify([ref,q]))
 }
 console.log('Both sides of live tunnel at 24, 30, 60, 90, 144 Hz',rows[0])
},{mobile:true,width:844,height:390}).catch(e=>{console.error(e);process.exitCode=1})
