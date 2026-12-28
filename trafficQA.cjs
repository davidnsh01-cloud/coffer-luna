const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1080,height:720}}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto(pathToFileURL('Selene.html').href)
await page.waitForSelector('nav svg',{timeout:25000})
await page.evaluate(async()=>{
activate(byId.get(0));center.copy(currentCell.v);bearing=0;await act('claim',null,0);flight=null;center.copy(currentCell.v);zoom=goal=205;dirty=true;setAsideHidden(true)})
await page.waitForFunction(()=>current()?.fleet&&new Set(worldVehicles.map(v=>v.lk)).size>=6&&worldVehicles.some(v=>v.meta.ids.includes(0)),null,{timeout:15000})
let result=await page.evaluate(()=>{
const assert=(value,msg='Invalid parking access')=>{if(!value)throw Error(msg)}
const d=current(),t=cur(),reference=streetMap(T,E,d.c)
let eq=JSON.stringify(E.streetGraph(d))===JSON.stringify(E.streetGraph(reference))
let tracks=new Set(worldVehicles.map(v=>v.meta)),off=0,legs=0
const segments=[]
for(const [a,adj] of d._roadAdj)for(const [b] of adj)segments.push([renderedAxis(d,a),renderedAxis(d,b)])
// Cars now use their own surveyed entrances instead of pedestrian centrelines.
for(const g of d.carGates){
 assert(segPointDist(g.edge.A.x,g.edge.A.z,g.edge.B.x,g.edge.B.z,g.mouth.x,g.mouth.z)<.001)
 assert(g.stall.distanceTo(g.mouth)>g.walk&&insideLot(g.lot,g.entrance))
 segments.push([g.stall,g.mouth])
}
for(let v of vehicles)for(let m of v.loops){
legs++
for(let j=1;j<m.pts.length;j++){
let a=m.pts[j-1],b=m.pts[j]
for(let f of [.1,.5,.9]){
let p=mix(a,b,f)
// Side bays have an independently planned mouth and stall, not the front door.
// Validate the parking rectangle and the transition from the curved road axis.
const stall=m.pts[0].retail?m.pts[0]:m.pts.at(-1).retail?m.pts.at(-1):null
if(stall?.retail?.fire){
 const site=d.lots[v.depot],base=site._spot||site.v
 const size=d.step*plotScale(14)*(site._spotSetback??site.setback??site.fit??1)
 const axis=site.facePoint.clone().sub(base).normalize(),side=V(axis.z,0,-axis.x)
 const mouth=stall===m.pts[0]?m.pts[1]:m.pts.at(-2)
 const edge=q=>segPointDist(site.frontA.x,site.frontA.z,site.frontB.x,site.frontB.z,q.x,q.z)
 assert(edge(mouth)<.001&&site===stall.garage)
 const center=(v.bay?.276:-.276)*size
 assert(stall.distanceTo(base.clone().addScaledVector(axis,-.436*size).addScaledVector(side,center))<.001)
 if(a===stall||b===stall){
  const q=lanePose({...v,meta:m},d,m.dist[j-1]+m.segLen[j-1]*f).local
  const delta=q.clone().sub(base)
  if(delta.dot(axis)<size*.95)assert(Math.abs(side.dot(delta))+v.w*.5<size*.63,'Outside apron '+v.identity)
  if(delta.dot(axis)<0)assert(Math.abs(side.dot(delta)-center)+v.w*.5<size*.25,'Door '+v.identity)
  continue
 }
 if(a===mouth||b===mouth){
  const q=mix(renderedAxis(d,a),renderedAxis(d,b),f)
  assert(edge(q)<=roadHalf(d.step,3),'Access outside street '+v.identity+' '+edge(q)/d.step)
  continue
 }
}
if(stall&&stall.retail?.stall){
 // Parking geometry belongs to the individual stall. The approach lock
 // must be shared by the users of the same driveway in either direction.
 const bay=d.lots.find(l=>l.bay?.slots.includes(stall.retail))?.bay
 assert(bay&&stall.garage===bay&&stall.distanceTo(stall.retail.stall)<.001)
 assert(m.garages[stall===m.pts[0]?0:1]===bay)
 const q=stall===m.pts[0]?m.pts[1]:m.pts.at(-2)
 if(m.egress){
  // An arrival targets the driveway. In reverse the vehicle pulls past
  // that point and stops facing along the outgoing lane, not the kerb.
  const site=d.lots.find(l=>l.bay===bay),edge=site.frontB.clone().sub(site.frontA).normalize()
  const dir=renderedAxis(d,m.pts[2]).clone().sub(q).normalize()
  const n=V(-dir.z,0,dir.x),w=roadHalf(d.step,q.roadLevel||2)*.481
  assert(stall===m.pts[0]&&Math.abs(m.dist[1]-m.egress.change)<.001)
  assert(Math.abs(edge.dot(dir))>.999)
  assert(Math.abs(q.clone().sub(bay.mouth).dot(n))<.001)
  if(j===1){
   const v2={...v,meta:m},s=m.egress.change
   const pose=lanePose(v2,d,s*f),delta=pose.local.clone().sub(stall)
   assert(pose.backing&&delta.dot(bay.axis)>0)
   if(f===.1){
    const b=lanePose(v2,d,s),before=lanePose(v2,d,s-.001),after=lanePose(v2,d,s+.001)
    const want=q.clone().addScaledVector(n,w)
    assert(Math.hypot(want.x-b.local.x,want.z-b.local.z)<.001)
    assert(before.backing&&!b.backing&&!after.backing&&before.local.distanceTo(after.local)<.004)
    assert(Math.sin(b.yaw)*dir.x+Math.cos(b.yaw)*dir.z>.999)
    assert(Math.cos(after.yaw-before.yaw)>.99)
   }
   continue
  }
 }else assert(q.distanceTo(bay.mouth)<.001)
 if(a===stall||b===stall){
  const delta=p.clone().sub(bay.center),along=delta.dot(bay.axis)
  assert(along>=-.001&&along<=bay.depth+.001&&Math.abs(delta.x*bay.axis.z-delta.z*bay.axis.x)<bay.half)
  continue
 }
 if(a===q||b===q){
  const site=d.lots.find(l=>l.bay===bay)
  const distance=segPointDist(site.frontA.x,site.frontA.z,site.frontB.x,site.frontB.z,p.x,p.z)
  if(distance<=roadHalf(d.step,2))continue
 }
}
if(!segments.some(([u,w])=>segPointDist(u.x,u.z,w.x,w.z,p.x,p.z)<.005))off++}}}
let focus=worldVehicles.find(v=>v.meta.ids.includes(0)),seams=0,turns=0,worst=0
// This test places vehicles directly on the seam and advances only cars.
 // Keep the crossing clear of frozen pedestrians. signalQA checks yielding separately.
 const walkers=[]
 for(const tile of cache.values())for(const p of tile.fleet?.people||[])if(p.visible){walkers.push(p);p.visible=false}
 let lanes=new Map();for(let v of worldVehicles){let lane=v.lk+v.dir,n=lanes.get(lane)||0;lanes.set(lane,n+1);v.s=v.meta.seam-v.dir*(.02+n*1.6);v.wait=0;v.speed=v.baseSpeed
  v.pose=lanePose(v,null,v.s);v.pose.s=v.s;v.scan=null;v.stuck=0;v.reverseLeft=0;v.hold=null
 }
let before=worldVehicles.map(v=>[v,v.dir,sampleWorldPath(v.meta,v.s)])
for(let step=0;step<100;step++){simTime+=.032;animateWorldTraffic(.032,false)}
for(let [v,dir,p] of before){
let q=sampleWorldPath(v.meta,v.s)
worst=Math.max(worst,Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z))
if(dir!==v.dir)turns++
if((v.s-v.meta.seam)*dir>0)seams++}
// A boundary can now be less than a car queue from a town junction.
// Keep the 3.2 s speed and direction assertions; give a yielding vehicle
// one signal cycle to emerge, and test every queue member on the move.
const queued=before.filter(([v,dir])=>(v.s-v.meta.seam)*dir<=0)
for(let i=0;i<500&&queued.length;i++){
 simTime+=.032;animateWorldTraffic(.032,false)
 for(let j=queued.length-1;j>=0;j--){
  const [v,dir]=queued[j]
  assert(v.dir===dir)
  if((v.s-v.meta.seam)*dir>0){queued.splice(j,1);seams++}
 }
}
// Some seam exits now lead directly to a red signal. Check continuity
// on a moving driver, and identity on everyone sharing this corridor.
focus=worldVehicles.find(v=>v.meta.ids.includes(0)&&v.speed>.44&&!v.hold&&!v.wait&&v.pose)
if(!focus)throw Error('No live through traffic on the hub approaches')
const companions=worldVehicles.filter(v=>v.lk===focus.lk)
let next=cache.get(focus.meta.ids.find(id=>id!==0))
let old=d.fleet,initial=focus.s
activate(next.c);animatePeople(.05);activate(d.c);animatePeople(.05)
let stable=companions.every(v=>worldVehicles.includes(v))&&focus.s!==initial&&d.fleet===old
for(const p of walkers)p.visible=true
// The first record can be an unassigned school bus in its garage. Track
// every vehicle actually visible, including a parked retail customer.
const running=vehicles.filter(v=>v.pose||v.visitPose||v.s>0).map(v=>[v,v.s,v.pose,v.visitPose])
if(!running.length)throw Error('No active vehicle to test at midnight')
E.advance(s);spawnPeople()
let day=running.every(([prev,pos,pose,visit])=>vehicles.some(v=>v.identity===prev.identity&&v.s===pos&&
  (!pose||v.pose?.distanceTo(pose)<.001)&&(!visit||v.visitPose?.distanceTo(visit)<.001)))
let oldS=focus.s;rebuild();syncWorldTraffic();let rebuilt=worldVehicles.some(v=>v.key===focus.key&&v.s===oldS)
return {eq,rebuilt,off,legs,tracks:tracks.size,seams,turns,worst,stable,...(stable?{}:{initial,after:focus.s,focus:focus.key,speed:focus.speed,hold:!!focus.hold,wait:focus.wait}),day,workerFailed,count:before.length}})
console.log(result)
const close=await page.evaluate(()=>{
 const d=current()
 zoom=goal=1500
 const styles=[new Set(),new Set()],looks=new Set()
 for(let identity=0;identity<512;identity++){
  const person={identity,origin:0,age:30,generation:1},look=residentLook(person)
  if(JSON.stringify(look)!==JSON.stringify(residentLook({...person})))throw Error('Unstable portrait')
  styles[+look.woman].add(look.style)
  looks.add(JSON.stringify(look))
 }
 if(styles.some(set=>set.size!==8)||looks.size!==512)throw Error('Missing resident variations')
 const sample=d.fleet.people.find(p=>p.visible&&p.enRoute&&!p.shuttle)
 if(!sample)throw Error('No street model')
 const batch=d.fleet.avatar
 let maxParts=0
 for(const woman of [true,false])for(let style=0;style<8;style++)for(let outfit=0;outfit<5;outfit++)for(let accessory=0;accessory<6;accessory++){
  const model={...sample,leftFoot:null,rightFoot:null,v:sample.v.clone(),look:{...sample.look,woman,style,outfit,accessory}}
  walkCity(d,[model],batch,vehicles,-1)
  maxParts=Math.max(maxParts,batch.count)
  if(!batch.count||batch.count>batch.instanceMatrix.count/d.fleet.people.length)throw Error('Portrait batch capacity')
 }
 // Use the game's stationary placement for a followed resident.
 const stopped={...sample,shuttle:null,carIdx:-1,v:sample.v.clone(),enRoute:false,agenda:Array(4).fill(sample.home),initialized:false}
 walkCity(d,[stopped],batch,vehicles,0)
 stopped.leftFoot={...sample.leftFoot};stopped.rightFoot={...sample.rightFoot}
 stopped.gait=sample.gait;stopped.bob=sample.bob;stopped.heading=sample.heading
 stopped.lastSeen=simTime-.04
 walkCity(d,[stopped],batch,vehicles,0)
 if(!stopped.settle)throw Error('Missing stop transition')
 const frozen=stopped.settle.time
 walkCity(d,[stopped],batch,vehicles,0)
 if(stopped.settle.time!==frozen)throw Error('Pause changed pose')
 for(let j=0;j<6;j++){
  stopped.lastSeen=simTime-.04
  walkCity(d,[stopped],batch,vehicles,0)
 }
 if(stopped.settle||stopped.leftFoot||stopped.rightFoot)throw Error('Unfinished stop')
 let maxBone=0,maxSlip=0,turnFrames=0,peopleParts=0,carParts=0,planted=0;const lastFoot=new Map()
 for(let i=0;i<120;i++){
  animatePeople(1/[20,48,60][Math.floor(i/40)])
  const {avatar,body}=d.fleet
  for(const p of d.fleet.people){
   if(!p.visible||!p.enRoute)continue
   const f=p.leftFoot?.support?p.leftFoot:p.rightFoot
   if(!f?.support)continue
   for(const foot of [p.leftFoot,p.rightFoot]){
    const a=avatar.instanceMatrix.array,j=(foot.soleIndex-2)*16
    maxBone=Math.max(maxBone,Math.hypot(a[j+4],a[j+5],a[j+6])/(.79*(p.look.stature||1))-.009)
   }
   const prev=lastFoot.get(p)
   const matrix=new T.Matrix4()
   avatar.getMatrixAt(f.soleIndex,matrix)
   const toe=V(0,-.5,.2).applyMatrix4(matrix),heel=V(0,-.5,-.2).applyMatrix4(matrix)
   if(prev?.f===f&&p.v.distanceTo(prev.pos)>.001){
    if(prev.x!==f.x||prev.z!==f.z)throw Error('Foot drift')
    for(const [a,b] of [[toe,prev.toe],[heel,prev.heel]])maxSlip=Math.max(maxSlip,Math.hypot(a.x-b.x,a.z-b.z))
    if(Math.abs(p.heading-prev.heading)>.005)turnFrames++
    planted++
   }
   lastFoot.set(p,{f,toe,heel,heading:p.heading,x:f.x,z:f.z,pos:p.v.clone()})
  }
  for(let m of [avatar,body,worldCarBody,wheels,contact]){
   if(m.count>m.instanceMatrix.count||!m.instanceMatrix.array.subarray(0,m.count*16).every(Number.isFinite))throw Error('Invalid street batch')
  }
  peopleParts=Math.max(peopleParts,avatar.count)
  carParts=Math.max(carParts,body.count,...Array.from(passengerBatches.values(),b=>b.meshes[0].count?b.partCount:0))
 }
 return {peopleParts,carParts,planted,maxBone,maxSlip,turnFrames,maxParts,looks:looks.size}
})
console.log(close)
assert(close.maxBone<.057&&close.maxSlip<.00002&&close.turnFrames>0)
assert(close.planted>0&&close.peopleParts>=15&&close.carParts>=13)
await page.evaluate(()=>{
 rate=0
 const i=people.findIndex(p=>p.visible)
 if(i<0)throw Error('No walking resident')
 follow(i,false)
 openStudio()
})
await page.getByRole('button',{name:'Крупный план жителя'}).click({timeout:10000})
await page.waitForFunction(()=>zoom>6000)
await page.keyboard.press('Escape')
assert(await page.evaluate(()=>directorTilt===0&&goal===1600))
assert(!result.workerFailed&&result.eq&&result.rebuilt&&result.day&&result.stable)
assert(result.legs>0&&result.off===0&&result.tracks>0&&result.seams===result.count&&!result.turns&&result.worst<9.2)
assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
