// Reproduce the wheel direction in SCREEN space, then leave the pavement,
// cross woodland and drive through a real road seam into the next town.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [out,device]=process.argv.slice(2),mobile=device==='mobile'
const route={x:-11.412660771020178,z:-13.865382896685382,yaw:2.4155993551684785}
run(async({page,init,save})=>{
 await init(10026,true,13)
 const shot=async name=>{if(out&&out!=='-')await save(name+'.jpg',1)}
 const tick=async(n,ms=50)=>page.evaluate(([n,ms])=>tickCity(n,ms),[n,ms])
 await page.evaluate(()=>{
  auto=false;StreetPlay.open();tickCity(4,50)
  window.place=pose=>{
   const s=StreetPlay.state
   Object.assign(s,{car:{...pose},driving:true,speed:0,carry:0,steer:0,chase:false,mileage:0,rearYaw:null})
   s.chassis=DrivePhysics.create(s.district,s.car)
   tickCity(2,50)
  }
 })
 for(const [key,sign] of [['KeyA',1],['KeyD',-1]]){
  const angle=await page.evaluate(()=>{const s=StreetPlay.state;place(s.originCar??={...s.car});return s.car.yaw})
  await page.keyboard.down(key);await tick(12)
  const wheel=await page.evaluate(()=>{
   const eye=StreetPlay.eye(),w=scene.getObjectByName('steering'),car=scene.getObjectByName('tourCar')
   const center=w.localToWorld(V()).project(eye),marker=w.localToWorld(V(0,.023,0)).project(eye)
   return {deltaX:marker.x-center.x,left:car.getObjectByName('frontLeft').rotation.y,right:car.getObjectByName('frontRight').rotation.y}
  })
  await shot('steer-'+key)
  await page.keyboard.down('KeyW');await tick(9)
  await page.keyboard.up(key);await page.keyboard.up('KeyW')
  const turn=await page.evaluate(()=>StreetPlay.state.car.yaw)
  console.log(key,{...wheel,turn:turn-angle})
  assert.ok(sign*wheel.deltaX<-.06&&sign*wheel.left>.2&&sign*wheel.right>.2&&sign*(turn-angle)>.045)
  assert.ok(wheel.left>wheel.right,'Inside front wheel must steer tighter')
 }
 // Same physics at three presentation rates. An independent test of the
 // contact mesh checks forward, braking and handbrake on the actual map.
 const results=await page.evaluate(route=>{
  const s=StreetPlay.state,d=s.district
  const track=[]
  for(const hz of [24,30,60]){
   place(route);s.chase=true
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
   const types=new Set()
   let dy=0,lean=0,hit='',y=s.chassis.y
   for(let j=0;j<hz*4;j++){
    StreetPlay.step(1/hz)
    const f=s.chassis
    dy=Math.max(dy,Math.abs(f.y-y));y=f.y
    lean=Math.max(lean,Math.abs(f.pitch),Math.abs(f.roll))
    if(f.hit)hit=f.hit
    for(const t of f.tyres)types.add(t.kind)
   }
   window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
   track.push({hz,x:s.car.x,z:s.car.z,types:[...types],mileage:s.chassis.distance,dy:dy*DrivePhysics.meters,lean,hit})
  }
  const tree=d.terrain.trunks.find(t=>d.inside(t.x,t.z)),p=d.sites.find(t=>!t.park)
  return {track,tree:d.barrier(tree.x,tree.z,0),house:d.barrier(p.x,p.z,0),gl:renderer.getContext().getError()}
 },route)
 console.log(results)
 assert.equal(results.gl,0)
 assert.equal(results.tree,'solid');assert.equal(results.house,'solid')
 for(const r of results.track){
  assert.ok(r.mileage>22.5&&r.dy<.18&&r.lean>.025&&r.lean<.18&&!r.hit)
  for(const k of ['road','curb','forest'])assert.ok(r.types.includes(k))
  assert.ok(Math.abs(r.mileage-results.track[0].mileage)<1e-6)
 }
 await shot('forest')
 // On public green space the lawn is a separate elevated mesh. Check
 // the actual path and a two-way crossing of its rim, away from benches.
 const garden=await page.evaluate(()=>{
  const s=StreetPlay.state,d=s.district
  let checked=0,raised=0,over=0,returned=0
  for(const lot of s.d.lots){
   if(!lot.k||!isPark(lot.k)||!lot.green)continue
   const g=lot.green
   for(let i=0;i<g.rim.length;i++){
    const angle=i*tau/g.rim.length,gait=Parkland.point(s.d,lot,angle)
    const above=d.contact(gait.x,gait.z)
    if(above.park&&above.y>=g.level+g.rise*.061)raised++
    checked++
    if(returned)continue
    const yaw=angle+g.yaw+pi,sn=Math.sin(yaw),cs=Math.cos(yaw)
    const r=g.rim[i]*g.size+.29
    const car={x:g.c.x-sn*r,z:g.c.z-cs*r,yaw}
    if(!d.wheel(car.x,car.z,yaw))continue
    const q={car:{...car},chassis:DrivePhysics.create(d,car),district:d,speed:0,steer:0,mileage:0,advance:0}
    if(q.chassis.tyres.some(t=>t.park))continue
    let hit=false
    for(let j=0;j<192&&q.mileage<.515;j++){
     DrivePhysics.step(q,1/120,1,0,0,0)
     if(q.chassis.hit){hit=true;break}
    }
    if(hit||!q.chassis.tyres.every(t=>t.park))continue
    over++
    for(let j=0;j<620;j++){
     DrivePhysics.step(q,1/120,j<133?0:-1,0,j<133,0)
     if(q.chassis.hit)break
     if(q.speed<0&&q.chassis.tyres.every(t=>!t.park)){returned++;break}
    }
   }
  }
  return {checked,raised,over,returned,obstacles:s.d.parkObstacles.length}
 })
 console.log('park',garden)
 assert.ok(garden.checked>0&&garden.raised>garden.checked*.94&&garden.returned>0&&garden.obstacles>0)
 const gate=await page.evaluate(()=>{
  const s=StreetPlay.state
  for(const path of s.d.exits){
   if(!path||path.length<2)continue
   const b=path.at(-1),a=path.at(-2)
   const yaw=Math.atan2(b.x-a.x,b.z-a.z),sn=Math.sin(yaw),cs=Math.cos(yaw)
   const expected=s.district.neighbour(b.x+sn*.2,b.z+cs*.2)
   if(!expected)continue
   const p={x:b.x-sn*.56,z:b.z-cs*.56,yaw}
   if(!s.district.wheel(p.x,p.z,p.yaw))continue
   place(p);s.chase=true
   return {next:expected.id,location:globalPoint(s.d.c,b).toArray(),axis:V(sn,0,cs).transformDirection(s.d.root.matrix).toArray()}
  }
 })
 assert.ok(gate)
 console.log('exit',gate.next)
 await page.keyboard.down('KeyW')
 for(let i=0;i<135;i++){
  const ready=await page.evaluate(()=>{tickCity(2,50);const s=StreetPlay.state;return s?.ready&&s.id!==10026})
  if(ready)break
  if(i>12)await page.waitForTimeout(20)
 }
 await page.keyboard.up('KeyW')
 const arrival=await page.evaluate(gate=>{
  const s=StreetPlay.state,a=s.car.yaw
  return {id:s.id,transfer:!!s.transfer,ready:s.ready,driving:s.driving,speed:s.speed,travel:s.mileage,hit:s.chassis.hit,
   distance:R*V(...gate.location).distanceTo(globalPoint(s.d.c,V(s.car.x,0,s.car.z))),
   dot:V(Math.sin(a),0,Math.cos(a)).transformDirection(s.d.root.matrix).dot(V(...gate.axis)),gl:renderer.getContext().getError()}
 },gate)
 console.log('arrival',arrival)
 assert.ok(arrival.id===gate.next&&arrival.ready&&arrival.driving&&arrival.distance<.42&&arrival.dot>.999&&arrival.gl===0)
 await shot('next')
 await page.keyboard.press('Escape');await tick(2)
 assert.ok(await page.evaluate(()=>id===10026&&!StreetPlay.state))
 console.log('Free drive passed',mobile?'mobile':'desktop')
},{out,mobile,...mobile?{}:{width:1280,height:720}}).catch(e=>{console.error(e);process.exitCode=1})
