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

const stats=await page.evaluate(()=>{
 const d=current(),fleet=d.fleet
 let checked=0,passed=0
 // Isolate the pair, then use the game's real per-tick reservation
 // rebuild. Clearing just occupancy leaves the previous turn locked.
 worldVehicles=[]
 for(const tile of cache.values())if(tile.fleet){
  for(const p of tile.fleet.people)p.visible=false
  if(tile!==d)tile.fleet.vehicles=[]
 }
 const frame=()=>{simTime+=.04;resetTraffic();MotorAccess.update(d,.04)}
 const moves=fleet.vehicles.flatMap(v=>v.loops.filter(m=>m.drives[0]&&m.totalLen>3).map(meta=>({...v,meta,dir:1,turnIn:null,merge:null,visitPose:null,parked:false,garageRequest:null})))
 for(const v of moves){
  const u={...v,meta:buildPathMeta(v.meta.pts.slice().reverse(),d._streets)}
  u.s=u.meta.dist.at(-2)-.18
  u.pose=lanePose(u,d,u.s)
  v.s=0;v.pose=null
  fleet.vehicles=[u,v];frame()
  if(canLeaveGarage(v,d))throw Error('Departure despite incoming car')
  checked++
  // Let the inbound vehicle complete its manoeuvre before allowing the exit.
  for(let i=0;i<300&&u.s<u.meta.totalLen;i++){
   frame()
   advanceLane(u,d,.025,.04)
  }
  if(u.meta.totalLen-u.s>1e-6)throw Error('Jammed arrival')
  u.pose=null;frame()
  if(u.turnIn||u.merge||reverseLane.size)throw Error('Reservation held after arrival')
  if(!canLeaveGarage(v,d))throw Error('Exit still blocked')
  for(let i=0;i<300&&v.s<v.meta.dist[1];i++){
   frame()
   advanceLane(v,d,.025,.04)
  }
  if(v.s<v.meta.dist[1])throw Error('Jammed exit')
  passed++
 }
 // A delivery requested the exit while the engine was outside the
 // doors. Restoring FIFO blindly would leave both blocked for good.
 let priority=0
 for(const v of moves){
  const lot=v.meta.garages?.[0]
  if(!lot)continue
  const waiting=age=>({...v,s:0,pose:null,garageRequest:lot,garageSince:simTime-age})
  const first=waiting(4),second=waiting(2),crew={...waiting(1),leg:0,depot:3,visitPose:lanePose(v,d,0)}
  worldVehicles=[first]
  for(const order of [[second,crew],[crew,second]]){
   fleet.vehicles=order;frame()
   queueExit(first)
   if(exitQueue.get(lot)!==crew||drivewayUse.get(lot)?.v!==crew)throw Error('Crew trapped by delivery')
  }
  fleet.vehicles=[second];frame()
  if(exitQueue.get(lot)!==first)throw Error('Lost earlier request')
  worldVehicles=[];frame()
  if(exitQueue.get(lot)!==second)throw Error('Unreleased gate')
  priority++
 }
 if(!priority)throw Error('No shared exit tested')
 // Exercise real trip completion and queueing, without removing arriving vehicles by hand.
 let runs=0,overlaps=0,failed=0,maxStill=0,slowest=0
 for(const v of moves){
  const out=v.meta,back=buildPathMeta(out.pts.slice().reverse(),d._streets)
  const turn=back.dist.at(-2)
  if(turn<1.6)continue
  const cars=[turn-.12,turn-.92,0].map((s,i)=>{
   const m=i===2?out:back
   // These three synthetic garage users share one endpoint. Retail dwell belongs to one assigned buyer per stall (parkingTake.cjs).
   // School dispatch waits for the assigned pupil. Test boarding in schoolBusQA, leaving ordinary queue timing here.
   const car={...v,merge:null,turnIn:null,schoolBus:false,customer:false,guestIdx:-1,visitPose:null,meta:m,leg:0,loops:[m,i===2?back:out],ownerIdx:-1,identity:'queue'+i,s,wait:0,parked:false,pose:null,stuck:0,speed:.42,scan:null,dir:1}
   if(i!==2){car.pose=lanePose(car,d,s);car.pose.s=s}
   return car
  })
  fleet.vehicles=cars
  // Long rescue vehicles clear three full apron lengths at garage speed.
  // Give the *travel* its own budget, keep a separate deadlock assertion.
  let done=false,still=0,elapsed=0
  const budget=Math.max(21,8+out.dist[1]*3/.34)
  for(;elapsed<budget;elapsed+=.05){
   const before=cars.map(c=>c.s)
   simTime+=.05;resetTraffic();driveFleet(d,.05,false);MotorAccess.update(d,.05)
   still=cars.some((c,i)=>Math.abs(c.s-before[i])>.0001)?0:still+.05
   maxStill=Math.max(maxStill,still)
   if(cars.filter(c=>c.pose&&(c.meta===back?c.s>turn:c.s<out.dist[1])).length>1)overlaps++
   if(cars[0].leg&&cars[1].leg&&cars[2].pose&&cars[2].s>out.dist[1]){done=true;break}
  }
  runs++;slowest=Math.max(slowest,elapsed)
  if(!done)failed++
 }
 // Cold start: a pose is created in the zero-time build pass. The
 // clock can then advance while the hidden district's door is frozen.
 let cold=0
 const route=moves.find(v=>v.meta.pts[0].portal?.origin)
 if(!route)throw Error('Missing covered departure')
 for(const dt of [1/60,.05,.1]){
  const g=route.meta.pts[0].portal
  const van={...route,l:.38,s:0,pose:null,pauseUntil:0,reverseLeft:0,indoor:null,
    speed:1.95,stuck:0,scan:null,wait:0,garageRequest:null,turnIn:null,merge:null}
  fleet.vehicles=[van]
  resetTraffic()
  MotorAccess.update(d,0,true)
  if(g.open!==0||!advanceLane(van,d,0,0)||van.pose?.sill!==-1)throw Error('No initial van at closed door')
  simTime+=45
  for(let i=0;i<Math.ceil(1/dt);i++){
   const before=van.s,lift=g.open
   simTime+=dt;resetTraffic()
   advanceLane(van,d,dt*.421,dt)
   MotorAccess.update(d,dt)
   if(lift<.98&&van.s>before)throw Error('Departed before door lifted '+[dt,lift,van.s])
   if(van.pose?.garage&&Math.abs(van.pose.mouth)<van.l*.5&&g.open<.98)throw Error('Bumper in door')
  }
  if(van.s<.20)throw Error('Van did not leave bay')
  cold++
 }
 return {checked,passed,priority,runs,overlaps,failed,maxStill,slowest,cold}
})
console.log(stats)
assert.equal(stats.cold,3)
assert(stats.checked>0&&stats.checked===stats.passed)
assert(stats.runs>0&&!stats.overlaps&&!stats.failed)
assert(stats.maxStill<4,'A queue went 4 seconds without any vehicle advancing')
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
