// Angled merge in Скаймыс. These are measured stops on the actual city
// route and on the line to 10039. Run both drivers, with and without a
// Keep the original conflict even if the assigned garage moves elsewhere.
const run=require('./transitHarness.cjs')
const assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(10026)
 const result=await page.evaluate(async()=>{
  cur().cash=5000
  for(let i=0;i<4;i++)if(!await act('build',86,14))throw Error('Depot site unavailable')
  const d=current()
  for(let i=0;i<17;i++)E.advance(s)
  spawnPeople()
  zoom=goal=790
  district(byId.get(10039))
  d.root.visible=true
  syncWorldTraffic()
  const inverse=d.root.matrix.clone().invert()
  const van=worldVehicles.find(v=>v.key==='10026/10039:3')
  if(!van)throw Error('Missing intercity approach '+worldVehicles.map(v=>v.key))
  // A car is no longer permanently assigned to resident #2. Match a
  // physical route to the recorded positions instead, using the local
  // vehicle dimensions. All three measured starts are checked below.
  const local={kind:'car',identity:'approach',...cityCar,leg:0,dir:1,ownerIdx:-1,speed:0,wait:0}
  const choose=m=>{
   const j=m.pts.findIndex((q,i)=>q.num===80&&m.pts[i-1]?.num===40)
   if(j<1||m.dist[j]<1.15||m.totalLen-m.dist[j]<1.49)return false
   const p=lanePose({...local,meta:m},d,m.dist[j]+.0172).applyMatrix4(inverse)
   if(Math.hypot(p.x+15.246,p.z+5.744)>.03)return false
   local.meta=m;local.loops=[m];return true
  }
  if(!d.fleet.vehicles.some(v=>v.loops.some(choose))){
   search:for(const a of d.carGates)for(const b of d.carGates){
    const path=garage(d,a.lot,b.lot)
    if(path&&choose(buildPathMeta(path,d._streets)))break search
   }
  }
  if(!local.meta)throw Error('No 40-80 approach '+d._roadAdj.get(d.nodes[80])?.map(([v])=>v.num))
  const rear={...local,identity:'trailing'}
  const node=(x,z)=>{
   const o=[...d._roadAdj.keys()].find(p=>renderedAxis(d,p).distanceTo(V(x,0,z))<.015)
   if(!o)throw Error('Missing approach node '+[x,z])
   return o
  }
  const route=roadRoute(d._roadAdj,node(-17.275,-3.782),node(-9.454,-3.668))
  const path=MotorAccess.join(d,null,null,route)
  if(path[1].num!==80)throw Error('Missing approach street')
  const world=buildWorldMeta(path.map(q=>surface(renderedAxis(d,q),.052).applyMatrix4(d.root.matrix)))
  van.meta={...world,ids:van.meta.ids,stops:[],feeds:[StreetMotion.feed(d,path,1),van.meta.feeds[1]],
   throats:[0,world.totalLen],garages:[],ruralStart:world.totalLen-2,ruralEnd:world.totalLen,seam:world.totalLen}
  const startLocal=local.meta.dist[local.meta.pts.findIndex(q=>q.num===80)]+.0172,startHighway=world.dist[1]-.0675
  function checkStart(car,at,x,z){
   const p=lanePose(car,car===van?null:d,at).applyMatrix4(inverse)
   if(Math.hypot(p.x-x,p.z-z)>.03)throw Error('Approach changed '+[p.x,p.z])
  }
  checkStart(local,startLocal,-15.246,-5.744)
  checkStart(van,startHighway,-15.239,-5.49)
  checkStart(rear,startLocal-.2854,-15.131,-6.048)
  function driver(src,s,speed){
   const v={...src,s,speed,wait:0,retiring:false,parked:false,merge:null,turnIn:null,visitPose:null,
    garageRequest:null,reverseLeft:0,stuck:0,retryAt:0,hold:null,scan:null,pauseUntil:0,releaseUntil:0,facing:null}
   v.pose=lanePose(v,src===van?null:d,s)
   v.pose.s=s
   return v
  }
  // An independent separating-axis test uses the full body dimensions.
  const delta=V()
  function clearance(u,v){
   const a=u.pose,b=v.pose
   delta.subVectors(a,b)
   let gap=-1
   for(const axis of [a.f,a.r,b.f,b.r]){
    const width=Math.abs(axis.dot(a.r))*u.w+Math.abs(axis.dot(b.r))*v.w
    const length=Math.abs(axis.dot(a.f))*u.l+Math.abs(axis.dot(b.f))*v.l
    gap=Math.max(gap,Math.abs(axis.dot(delta))-(length+width)*.5)
   }
   return gap
  }
  for(const tile of cache.values())if(tile.fleet){
   tile.fleet.people=[]
   tile.fleet.vehicles=[]
  }
  const stats={cases:0,samples:0,gap:1,longest:0,fail:[]}
  function runPair(dt,du,dv,third){
   const car=driver(local,startLocal-du,du ? .41 : 0)
   const truck=driver(van,startHighway-dv,dv ? .48 : 0)
   d.fleet.vehicles=third?[car,driver(rear,startLocal-third,0)]:[car]
   bindFleet(d)
   worldVehicles=[truck]
   const active=[truck,...d.fleet.vehicles]
   const begin=simTime
   rate=1
   for(let k=0;k<Math.ceil(16/dt);k++){
    animatePeople(dt)
    for(let i=0;i<active.length;i++){
     if(!active[i].pose)throw Error('Vehicle lost in merge')
     for(let j=0;j<i;j++){
      const margin=clearance(active[i],active[j])
      stats.gap=Math.min(stats.gap,margin)
      stats.samples++
     }
    }
    if(car.s>startLocal+.8676&&truck.s>startHighway+.9748)break
   }
   stats.cases++
   stats.longest=Math.max(stats.longest,simTime-begin)
   if(car.s<=startLocal+.8676||truck.s<=startHighway+.9748)stats.fail.push({dt,du,dv,third,car:car.s,truck:truck.s})
  }
  for(const dt of [1/30,.05,.096]){
   runPair(dt,0,0,0)
   runPair(dt,.24,.185,0)
   runPair(dt,.31,.44,1.1024)
   runPair(dt,0,0,.7324)
   runPair(dt,0,0,.4024)
  }
  return stats
 })
 console.log(JSON.stringify(result))
 assert.ok(result.cases===15&&result.samples>0&&result.gap>=0)
 assert.deepEqual(result.fail,[])
}).catch(e=>{console.error(e);process.exitCode=1})
