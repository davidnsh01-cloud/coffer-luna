// Advance the real neighbourhoods together, including intercity feeder
// roads, emergency/parked vehicles and the currently invisible towns.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
// Fixed frame offsets reproduce a particular trip without having to
// build all the unrelated towns that happened to precede it in a sweep.
const replay={
 park:[201160,'desktop','fast',0,[[25111,3]],207],
 doors:[201160,'desktop','fast',0,[[201160,0],[124027,12],[63050,6]]],
 bend:[165011,'mobile','fast',3,[[114130,9],[139309,4]]],
 merge:[133046,'mobile','fast',1,[[2080,10],[9089,11]]],
 buyers:[7006,'mobile','normal',4,[[2070,6],[79126,21],[3218,17],[202009,28]]]
}
const preset=process.argv[2]==='--replay'?replay[process.argv[3]]:null
if(process.argv[2]==='--replay')assert.ok(preset,'Use park, doors, bend, merge or buyers')
const [seconds='117',ids='55060,10026,86019,21037,13030,3000',device='desktop',stress='normal',phase,arrival]=preset?
 [preset[5]??185,preset[4].map(([id])=>id).join(','),...preset.slice(1,4)]:process.argv.slice(2)
const indices=preset?.[4].map(([,i])=>i)
const places=ids.split(',').map(Number)
run(async({page,init})=>{
 await init(preset?.[0]??places[0])
 const report=await page.evaluate(([seconds,places,stress,phase,arrival,indices])=>{
  const stats={pairs:0,links:0,near:0,carPairs:0,carSamples:0,rural:0,gate:0,seen:0,visits:0,red:0,waits:0,hits:[],jerks:[],stuck:[],phases:[],towns:[],skipped:[],
   crossed:0,far:0,invisible:0,bumpers:[],lost:[],depth:1,distant:1}
  const before=new Map(),trace=new Map(),delta=V(),point=V()
  const walk=stats.walk={samples:0,parkQueue:0,leftPark:0,near:0,gap:1,changes:0,stride:0,wait:0,yielding:0}
  if(places.at(-1)<0){
   const n=-places.pop()
   for(let j=0;j<n;j++){
    const id=land[Math.floor((j+.701)*land.length/n)].id
    if(!places.includes(id))places.push(id)
   }
  }
  const high=stress==='fast'
  zoom=goal=217
  function collection(d){
   d.root.visible=true
   if(!d.fleet)drain(planFleet(d,townOf(d.c.id)))
   d.pendingCrowd=false
  }
  for(const [index,cid] of places.entries()){
   const n=indices?.[index]??index
   const c=byId.get(cid)
   if(!c)throw Error('not found '+cid)
   for(const d of cache.values())drop(d)
   // Replay the same rush hour at several frame phases. Closed
   // parking bays on opposite sides must be able to merge in order.
   if(phase!=null){
    savedLinks.clear();savedFleet.clear();savedWalkers.clear()
    simTime=.32+(n%3)*.16;frameTick=17+n*8
    for(let j=0;j<phase;j++){
     const start=simTime
     while(simTime<start+171){
      simTime+=2*(frameTick%19===1?.119:frameTick%3?.048:.024)
      frameTick++
     }
    }
   }
   // Fleets bind before the first tick. Match the solar time left by
   // the previous pair in the long sweep so the first trip also agrees.
   if(indices&&n>0){
    const i=n-1
    let clock=.32+i%3*.16,tick=17+i*8
    const leap=()=>{clock+=2*(tick%19===1?.119:tick%3?.048:.024);tick++}
    for(let j=0;j<phase;j++){const end=clock+171;while(clock<end)leap()}
    const start=clock
    let last=0
    while(clock<start+seconds){
     last=+(clock-start).toFixed(2)
     if(high)leap();else clock+=.048
    }
    rate=high?4:1;s.solarSeconds=(235+last*1.94+phase*102)%720;updateSun()
   }
   // Park approach 709 with the last seconds of dusk leaves two
   // drivers yielding to a single walker in 120227. The first leg
   // is selected while binding the fleet, before its first tick.
   if(arrival!=null){
    simTime=.48;frameTick=73
    s.solarSeconds=arrival;updateSun()
   }
   activate(c);center.copy(c.v)
   const d=district(c)
   collection(d)
   bindFleet(d)
   for(const [j,tail] of d.exits.entries()){
    if(!tail||c.near[j].r<0)continue
    const e=district(c.near[j])
    collection(e)
    trafficRevision++;syncWorldTraffic()
    if(worldVehicles.length)break
    drop(e)
   }
   if(!worldVehicles.length){stats.skipped.push(cid);continue}
   const pair=Array.from(cache.values()).filter(d=>d.root.visible&&d.fleet)
   bindFleet(d)
   const locals=pair.flatMap(g=>g.fleet.vehicles)
   const all=worldVehicles.concat(locals)
   before.clear();trace.clear();stats.pairs++;stats.links+=worldVehicles.length
   stats.towns.push([cid,worldVehicles.length,locals.length,pair.reduce((p,g)=>p+g.fleet.people.length,0)])
   const origin=simTime
   while(simTime<origin+seconds){
    const step=+(simTime-origin).toFixed(2)
    rate=high?4:1
    const dt=high?(frameTick%19===1?.119:frameTick%3?.048:.024):.048
    frameTick++
    s.solarSeconds=(235+step*1.94+(phase??n)*102)%720
    updateSun();animatePeople(dt)
    if(pair.some(g=>g.fleet.vehicles.some(v=>!all.includes(v)))||worldVehicles.some(v=>!all.includes(v)))throw Error('fleet changed')
    const occupied=[]
    const pedestrians=[]
    for(const tile of pair)for(const p of tile.fleet.people)if(p.visible)pedestrians.push([p,point.copy(p.v).applyMatrix4(tile.root.matrix).clone()])
    // A blocked resident must remain on the pavement while yielding.
    for(const tile of pair)for(const p of tile.fleet.people){
     if(!p.visible&&p.status==='Пропускает транспорт'&&trace.get(p)?.tick===frameTick-1){
      stats.invisible++
      if(stats.lost.length<15)stats.lost.push([cid,step,p.serial,p.simS,tile.c.id,p.phaseId])
     }
    }
    // Track the same resident around corners, during a crossing and
    // through changes of activity. Walking in place counts as a wait.
    for(const [i,[p,x]] of pedestrians.entries()){
     const o=trace.get(p)
     const prev=o?.tick===frameTick-1?o:null
     walk.samples++
     if(p.exitPark!=null){
      const wait=simTime-p.exitAt
      walk.parkQueue=Math.max(walk.parkQueue,wait)
      if(wait>24&&(prev?.parkTime??0)<=24&&stats.stuck.length<17)stats.stuck.push([cid,step,p.serial,'park gate',p.exitPark])
     }else if(prev?.park!=null&&p.enRoute)walk.leftPark++
     if(p.status==='Пропускает транспорт')walk.yielding++
     const queued=p.enRoute&&p.simS>=0&&prev?.on&&prev.leg===p.phaseId&&Math.abs(p.simS-prev.s)<.05
     let since=queued?prev.since:step
     if(prev){
      const stride=x.distanceTo(prev.x)
      if(p.phaseId!==prev.leg)walk.changes++
      walk.stride=Math.max(walk.stride,stride)
      if(!(stride<=.06)&&stats.jerks.length<12)stats.jerks.push([cid,step,p.serial,p.status,stride])
      if(p.seatedAt!=null&&p.seatedAt===prev.seat&&p.place!==prev.place)throw Error('reassigned a seat')
      if(queued){
       walk.wait=Math.max(walk.wait,step-since)
       if(step-since>24&&prev.age<=24&&stats.stuck.length<17)stats.stuck.push([cid,step,p.serial,p.status,p.simS])
      }
     }
     trace.set(p,{tick:frameTick,x,park:p.exitPark,parkTime:p.exitPark!=null?simTime-p.exitAt:0,on:p.enRoute,leg:p.phaseId,s:queued?prev.s:p.simS,since,age:step-since,seat:p.seatedAt,place:p.place})
     for(let j=0;j<i;j++){
      const [u,y]=pedestrians[j],sq=x.distanceToSquared(y)
      if(sq>.0225)continue
      walk.near++
      walk.gap=Math.min(walk.gap,Math.sqrt(sq))
      if(sq<.01&&stats.hits.length<12)stats.hits.push([cid,step,p.serial,u.serial,Math.sqrt(sq)])
     }
    }
    for(const v of all){
     const q=v.pose||v.visitPose,last=before.get(v)
     if(!q){
      if(last?.active){
       stats.visits++
       // This is the last rendered position, not a sample taken at
       // the nominal endpoint after the car has already been hidden.
       const m=last.route
       if(m?.pts.at(-1)?.portal?.depth){
        const depth=(last.q.mouth??-2)-Math.min(.231,v.l*.5)
        stats.crossed++
        stats.depth=Math.min(stats.depth,depth)
        if(v.key){stats.far++;stats.distant=Math.min(stats.distant,depth)}
        if((depth<-.02||!Number.isFinite(depth))&&stats.bumpers.length<25)stats.bumpers.push([cid,step,v.key||v.identity,depth,v.l,last.s,m.totalLen,last.q.sill])
       }
      }
      before.delete(v);continue
     }
     const id=v.key||v.identity
     const wait=last?.active&&v.pose&&!(v.wait>0)&&v.attack==null&&Math.abs(last.s-v.s)<.00001?last.wait+(high?dt*2:dt):0
     if(wait>23&&(last.wait||0)<=23&&stats.stuck.length<17)stats.stuck.push([cid,step,id,v.s,v.hold,v.stuck,Math.min(pedestrianRoom(v),99),Math.min(drivewayRoom(v),99)])
     if(wait>1)stats.waits++
     if(q.sill)stats.gate++
     if(v.key)stats.rural++
     if(v.pose&&last?.active&&last.leg===v.leg){
      const angle=Math.acos(Math.min(1,Math.max(-1,q.f.dot(last.f))))
      const elapsed=dt*(high?2:1)
      if((angle>elapsed*3.8+.055||last.q.distanceTo(q)>elapsed*3.6+.024)&&stats.jerks.length<12)stats.jerks.push([cid,step,id,Math.round(1000*angle)/1000,last.s,v.s,elapsed])
      const signal=v.pose?signalRoom(v,v.meta.stops||[],v.key?v.dir:1):Infinity
      if(signal<.002)stats.red++
     }
     before.set(v,{f:q.f,q,s:v.s,leg:v.leg,wait,active:!!v.pose,
      route:v.key?(v.dir>0?v.meta.feeds?.[1]:v.meta.feeds?.[0])?.in:v.meta})
     stats.carSamples++
     for(const [u,h] of occupied){
      if(q.distanceToSquared(h)>.3)continue
      stats.carPairs++
      delta.copy(q).sub(h)
      let hit=true
      for(const dir of [q.f,q.r,h.f,h.r]){
       const span=v.l*Math.abs(dir.dot(q.f))+v.w*Math.abs(dir.dot(q.r))+u.l*Math.abs(dir.dot(h.f))+u.w*Math.abs(dir.dot(h.r))
       if(2*Math.abs(delta.dot(dir))>span-.0004){hit=false;break}
      }
      if(hit&&stats.hits.length<12)stats.hits.push([cid,step,id,u.key||u.identity])
     }
     occupied.push([v,q])
     for(const [p,loc] of pedestrians){
      if(q.distanceToSquared(loc)>.26)continue
      stats.near++
      delta.copy(loc).sub(q)
      const margin=Math.max(Math.abs(delta.dot(q.f))-v.l*.5,Math.abs(delta.dot(q.r))-v.w*.5)
      if(margin<.044&&stats.hits.length<12)stats.hits.push([cid,step,id,p.personKey,margin])
     }
    }
   }
  }
  return stats
 },[+seconds,places,stress,phase==null?null:Number(phase),arrival==null?null:Number(arrival),indices])
 console.log(JSON.stringify(report))
 assert.ok(report.links>0&&report.carSamples&&report.near&&report.rural&&report.gate)
 assert.ok(report.walk.samples&&report.walk.near)
 if(preset)assert.equal(report.pairs,places.length)
 assert.deepEqual(report.hits,[])
 assert.deepEqual(report.jerks,[])
 assert.deepEqual(report.lost,[])
 assert.deepEqual(report.bumpers,[])
 assert.deepEqual(report.stuck,[])
},{mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})