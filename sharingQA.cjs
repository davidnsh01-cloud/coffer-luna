// Test reciprocal yielding on a real street, and measure live movement across towns.
// node sharingQA.cjs [ticks] [comma-separated IDs]
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const ticks=+(process.argv[2]||1050),ids=(process.argv[3]||'0,55060,10026,3000,21037,76076').split(',').map(Number)
run(async({page,init})=>{
 await init(ids[0])
 const results=await page.evaluate(([ticks,ids])=>{
  const stats={stopped:0,resumed:0,cleared:0,worst:0,tests:0,near:0,hits:[],cars:0,stalls:[],stuck:[],doors:0,ramps:0,shutters:[],arrivals:0,cities:[]}
  const pos=V(),delta=V()
  zoom=goal=217
  rate=1
  for(const tile of cache.values())tile.root.visible=false
  worldVehicles=[]
  if(ids.at(-1)<0){
   const n=-ids.pop()
   for(let j=0;j<n;j++){
    const id=land[Math.floor((j+.338)*land.length/n)].id
    if(!ids.includes(id))ids.push(id)
   }
  }
  for(const id of ids){
   if(!byId.has(id))throw Error('No city '+id)
   const existed=cache.has(id),d=district(byId.get(id)),t=townOf(id)
   d.root.visible=true
   if(!d.fleet)drain(planFleet(d,t))
   const f=d.fleet
   let city={id,people:f.people.length,cars:f.vehicles.length,blocked:0,arrivals:0}
   if(id===ids[0]){
    const m=f.vehicles.flatMap(v=>v.loops).find(m=>m.totalLen>5&&m.segLen.some((x,i)=>x>1.65&&!m.drives[i]))
    if(!m)throw Error('No test street')
    const seg=m.segLen.findIndex((x,i)=>x>1.65&&!m.drives[i])
    const car={...f.vehicles[0],meta:m,s:m.dist[seg]+m.segLen[seg]*.5,dir:1,pose:null,wait:0,speed:0,w:.175,l:.369}
    car.pose=lanePose(car,d,car.s);car.pose.s=car.s
    const c=car.pose.local,r=V(Math.cos(car.pose.yaw),0,-Math.sin(car.pose.yaw))
    const original=f.vehicles,cast=f.people
    for(const sign of [-1,1])for(const variant of [0,1,2]){
     const lane={x:[],z:[],height:[],dist:[],n:36,length:1.08}
     for(let j=0;j<=36;j++){
      const p=c.clone().addScaledVector(r,sign*(.03*j-.54))
      lane.x.push(p.x);lane.z.push(p.z);lane.height.push(.065);lane.dist.push(j*.03)
     }
     const path=[V(lane.x[0],0,lane.z[0]),V(lane.x[36],0,lane.z[36])]
     path._meta=buildPathMeta(path,{})
     path._meta.walkRight=lane
     const walker={...cast[0],paths:[path],agenda:[0,1,1,0],v:surface(path[0],.065),phaseId:0,sideSign:1,simS:0,pass:0,walkSpeed:.24,shuttle:null,carIdx:-1,enRoute:true,visible:true,initialized:true,lastSeen:simTime}
     const unit=variant===1?{...car,pose:null,visitPose:car.pose}:car
     f.vehicles=variant===2?[]:[unit];worldVehicles=variant===2?[car]:[]
     f.people=[walker]
     for(let i=0;i<80;i++){
      simTime+=.04;resetTraffic()
      walkCity(d,f.people,f.avatar,f.vehicles,-1)
      if(!walker.visible||!walker.enRoute||walker.simS>.38)throw Error('Walked into vehicle '+[variant,sign,walker.simS])
     }
     if(walker.simS>.25&&walker.status==='Пропускает транспорт')stats.stopped++
     f.vehicles=[];worldVehicles=[]
     for(let i=0;i<72;i++){
      simTime+=.04;resetTraffic()
      walkCity(d,f.people,f.avatar,[],-1)
     }
     if(walker.simS>.92)stats.resumed++
    }
    // A walker stopped *outside* the physical bumper, but inside the
    // braking margin. Neither party would budge before soft yielding.
    for(const side of [-1,1]){
     const q=car.pose
     const pt=q.clone().addScaledVector(q.f,car.l*.5+.125)
      .addScaledVector(q.r,.019*side).applyMatrix4(d.root.matrix.clone().invert())
     const p={visible:true,v:pt.clone()}
     f.vehicles=[car];f.people=[p]
     for(let i=0;i<80;i++){
      simTime+=.04;resetTraffic()
      if(pedestrianRoom(car,true)>.12){stats.cleared++;break}
      p.yieldStep=null
      if(StreetMotion.avoid(d,p,pt.clone(),.04,true)&&p.yieldStep)p.v.copy(p.yieldStep)
      if(i<12&&p.v.distanceTo(pt)>.0001)throw Error('Cut off a crossing pedestrian')
      if(StreetMotion.obstructed(d,p.v,.060))throw Error('Bumper touch')
     }
    }
    f.vehicles=original;f.people=cast
   }
   const before=new Map()
   const occ=(u,q,w,l)=>Math.max(Math.abs(delta.dot(q.f))-l/2,Math.abs(delta.dot(q.r))-w/2)
   const gameStart=s.solarSeconds
   let movers=0
   for(let step=0;step<ticks;step++){
    simTime+=.05;s.solarSeconds=(gameStart+step*.188)%720;updateSun();resetTraffic()
    driveFleet(d,.05,false)
    MotorAccess.update(d,.05)
    walkCity(d,f.people,f.avatar,f.vehicles,-1)
    const active=f.vehicles.filter(v=>v.pose||v.visitPose)
    const cast=f.people.filter(p=>p.visible)
    for(let i=0;i<active.length;i++){
     const v=active[i],q=v.pose||v.visitPose
     if(!Number.isFinite(v.s+q.x+q.y+q.z+q.f.x))throw Error('Invalid vehicle')
     const last=before.get(v)
     if(v.pose){
       if(q.sill&&Math.abs(q.mouth)<v.l*.5-.002){
        stats.ramps++
        const gate=v.meta.pts.at(q.sill<0?0:-1).portal
        if(q.local.y<surface(q.local,StreetGrade.road).y-.002||
          gate?.origin&&gate.open<.83){
         if(stats.shutters.length<9)stats.shutters.push([id,step,v.identity,q.sill,gate?.open,q.mouth,v.l])
        }
       }
      if(last?.pose&&v.leg===last.leg){
       const a=Math.acos(Math.max(-1,Math.min(1,last.pose.f.dot(q.f))))
       stats.worst=Math.max(a,stats.worst)
       if(a>.32&&stats.stalls.length<5)stats.stalls.push([id,v.identity,a,step,v.s])
       if(v.s!==last.s)movers++
      }
      if(v.s>.05&&v.s<v.meta.totalLen-.05)stats.tests++
     }
     const stalled=last&&Math.abs(v.s-last.s)<.00001&&v.pose&&v.wait<=0&&v.attack==null?last.stalled+1:0
     if(stalled>=380&&stats.stuck.length<16&&stalled%380===0){
      const sp=samplePath(v.meta,v.s)
      stats.stuck.push([id,v.identity,step,+v.s.toFixed(2),sp.drive,sp.nextNodeNum,Math.min(2,pedestrianRoom(v)),Math.min(2,drivewayRoom(v))])
     }
     before.set(v,{s:v.s,leg:v.leg,pose:v.pose,stalled})
     for(let j=0;j<i;j++){
      const u=active[j],h=u.pose||u.visitPose
      if(q.distanceToSquared(h)>.36)continue
      delta.copy(q).sub(h)
      let hit=true
      for(const axis of [q.f,q.r,h.f,h.r]){
       const r=(v.l*Math.abs(axis.dot(q.f))+v.w*Math.abs(axis.dot(q.r))+u.l*Math.abs(axis.dot(h.f))+u.w*Math.abs(axis.dot(h.r)))*.5
       if(Math.abs(delta.dot(axis))>=r-.0002){hit=false;break}
      }
      if(hit&&stats.hits.length<12)stats.hits.push([id,step,u.identity,v.identity])
     }
     for(const p of cast){
      if(q.local.distanceToSquared(p.v)>.25)continue
      stats.near++
      delta.copy(p.v).applyMatrix4(d.root.matrix).sub(q)
      if(occ(v,q,v.w,v.l)<.044&&stats.hits.length<12)stats.hits.push([id,step,p.personKey,v.identity])
     }
    }
    for(const v of f.vehicles){
     if(v.leg!==v._qaLeg&&v._qaLeg!=null){city.arrivals++;stats.arrivals++}
     v._qaLeg=v.leg
    }
    city.blocked+=cast.filter(p=>p.status==='Пропускает транспорт').length
    stats.doors+=d.carGates.filter(g=>g.open>.95).length
   }
   stats.cars+=movers;stats.cities.push(city)
   d.root.visible=false
   if(!existed)drop(d)
  }
  return stats
 },[ticks,ids])
 console.log(JSON.stringify(results))
 assert.equal(results.stopped,6)
 assert.equal(results.resumed,6)
 assert.equal(results.cleared,2)
 assert(!results.hits.length&&results.tests>0&&results.doors>0&&results.near>0)
 assert(results.worst<.32)
 assert.deepEqual(results.shutters,[])
 assert.deepEqual(results.stuck,[])
}).catch(e=>{console.error(e);process.exitCode=1})
