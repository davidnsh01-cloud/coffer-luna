// Verify the hinge and glass tracks on real plans, then walk the full
// home entrance and reverse trip using the live pedestrian controller.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(10026)
 if(process.argv.includes('--work')){
  const towns=await page.evaluate(workplaces)
  console.log(JSON.stringify(towns))
  assert.equal(new Set(towns.map(t=>t.urban)).size,3)
  for(const row of towns){
   assert.deepEqual(row.fail,[])
   assert.deepEqual(row.noVisitor,[])
   assert.ok(row.departures>=32&&row.maxJump<.034)
  }
  return
 }
 const report=await page.evaluate(()=>{
  const stats={plans:0,by:{},visits:0,leaves:0,maxJump:0,errors:[],observed:[],contacts:[]}
  function error(...a){if(stats.errors.length<12)stats.errors.push(a)}
  for(let style=0;style<3;style++){
   const c=land.find(c=>cafeStyle(c)===style&&!c.snow)
   for(let k=1;k<E.types.length;k++)if(!isPark(k)){
    for(let l=1;l<=4;l++){
     const i=1,tile={c,works:[],lots:[{},{k}],flues:[],step:3.06},p=new T.Group()
     building(tile,p,k,l,i)
     const model=tile.works[0]?.model,g=tile.lots[i].entryPlan
     if(!g||!model.entrance||g.dz<.7||!Number.isFinite(g.x+g.z+g.sill+g.depth)){
      error('missing threshold',k,l,style,g);continue
     }
     const job=model.dispatch?.(7,{})||{}
     const moved=model.joints.some(j=>{
      const a=j.fn(new T.Matrix4(),7,job,12,false,0),b=j.fn(new T.Matrix4(),7,job,12,false,1)
      return a.elements.every(Number.isFinite)&&b.elements.every(Number.isFinite)&&a.elements.some((v,i)=>Math.abs(v-b.elements[i])>.05)
     })
     if(!moved)error('unresponsive leaf',k,l,style)
     stats.by[k]=(stats.by[k]||0)+1
     stats.plans++
    }
   }
  }
  const d=current(),fleet=d.fleet
  worldVehicles=[]
  for(const x of cache.values())if(x.fleet)x.fleet.vehicles=[]
  const addresses=new Set()
  for(const u of fleet.people){
   if(addresses.size>=4)break
   const i=u.home,lot=d.lots[i],meta=u.paths[2]?._meta
   const m=u.paths[0]?._meta
   if(!lot?.entryPlan||!meta?.gates?.[1]||!m?.gates?.[0]||meta.totalLen<1||m.totalLen<1||addresses.has(i))continue
   addresses.add(i)
   const gate=meta.gates[1],site=d.works.find(t=>t.index===i),start=Thresholds.path(d,lot,gate)
   cameraAt(d,gate.point,{aim:gate.dir,z:3020,tilt:.33,angle:.268,anchor:.189})
   tickCity(2)
   const visiting={...u,lastSeen:simTime,showStreet:true,v:V(),shuttle:null,passage:null,stroll:0,carIdx:-1,indoor:null,
    initialized:true,phaseId:2,enRoute:true,visible:true,pass:0,queueBack:0,clearance:null,finished:-1,shiftOff:20-solarHour(d.c.v)}
   const lane=sidewalk(meta,d.step,u.sideSign)
   const s0=visiting.simS=lane.length-.28
   const q=sidewalkPoint(lane,s0)
   visiting.v.copy(surface(V(q.x,0,q.z),q.height))
   let entry=0,show=0,hide=0,cross=0,closed=0
   for(let j=0;j<380;j++){
    simTime+=.05;frameTick++;resetTraffic()
    const prev=visiting.v.clone(),before=visiting.visible
    walkCity(d,[visiting],fleet.avatar,[],-1)
    Industry.update(d,zoom,simTime,true,cur())
    if(visiting.grip?.contact&&visiting.grip.index!=null){
     const m=new T.Matrix4()
     fleet.avatar.getMatrixAt(visiting.grip.index,m)
     const miss=V().setFromMatrixPosition(m).distanceTo(visiting.grip.target)
     stats.contacts.push([i,visiting.passage.outward,+miss.toFixed(6),+site.entry.toFixed(3)])
    }
    const at=visiting.v
    if(visiting.visible&&before)stats.maxJump=Math.max(stats.maxJump,at.distanceTo(prev))
    if(site.entry>.99)entry++
    if(visiting.passage&&visiting.visible){
     show++
     if(at.distanceTo(start.at(-2))<.025&&site.entry>.87)cross++
    }
    if(visiting.indoor===i&&!visiting.visible&&!hide){
     if(at.distanceTo(start.at(-1))>.022||!entry||!cross)error('vanished before sill',i,at.distanceTo(start.at(-1)),cross,entry)
     hide=j;stats.visits++
    }
    if(hide&&j>hide+17&&!closed){
     if(site.entry>.01)error('not closed',i,site.entry)
     closed=j;visiting.shiftOff=7-solarHour(d.c.v)
    }
    if(closed&&visiting.enRoute&&visiting.visible&&visiting.simS>.16){
     stats.leaves++;break
    }
   }
   if(!hide||!closed)error('stuck',i,visiting.status,show)
   stats.observed.push([i,entry,show,hide,cross])
  }
  return stats
 })
 console.log(JSON.stringify(report))
 assert.deepEqual(report.errors,[])
 assert.equal(report.contacts.length,8)
 assert.ok(report.contacts.every(([i,outward,miss,entry])=>miss<.009&&entry<.12))
 assert.ok(report.plans>=336&&report.visits===4&&report.leaves===4&&report.maxJump<.034)
},{mobile:process.argv.includes('--mobile')}).catch(e=>{console.error(e);process.exitCode=1})

// Optional longer scenario. Follow one complete arrival and departure
// for every employer in three city styles. Start just before the gate.
function workplaces(){
 const results=[]
 for(const city of [10026,3287,38041]){
  if(currentCell.id!==city){activate(byId.get(city));center.copy(currentCell.v);flight=null}
  const t=townOf(city),net=E.network(t),geometry=streetMap(T,E,byId.get(city))
  const clear=i=>net.access[i]&&E.serviceFit(t,i)&&!t.fields?.[i]&&!t.sites?.[i]&&!t.zones?.[i]
  const work=new Map()
  const types=E.types.flatMap((row,k)=>!isPark(k)&&row[2]?[k]:[])
  const level=cafeStyle(currentCell)===1?1:4
  for(const k of [29,...types.filter(k=>k!==29)]){
   const i=t.lots.findIndex(([k2],i)=>k===k2&&net.access[i]&&!E.closed(t,i))
   const at=i>=0?i:t.lots.findIndex(([k2],i)=>!k2&&clear(i)&&(k!==29||E.spaceportAllowed(t,i,geometry)))
   if(at<0)throw Error(`no site in ${city} for type ${k}`)
   t.lots[at]=[k,level]
   work.set(at,k)
  }
  const houses=t.lots.flatMap(([k],i)=>E.types[k][3]&&net.access[i]?[i]:[])
  s.towns[city]=t
  const jobs=[...work.keys()]
  // Keep the same weekday for each employee. A day off would substitute
  // a park visit for the entrance under test.
  t.families=Array.from({length:Math.max(jobs.length*8,t.pop)},(_,i)=>({
   age:25,edu:2,origin:city,identity:i*7+(t.day%7===6?2:1),
   home:houses[(i+Math.floor(i/jobs.length))%houses.length],job:jobs[i%jobs.length]
  }))
  t.pop=t.families.length
  rebuild()
  const d=current()
  if(!d.buildings)buildModels(d);if(!d.fleet)drain(planFleet(d,t))
  bindFleet(d)
  const f=d.fleet,report={id:city,urban:cafeStyle(d.c),level,covered:[],fail:[],noVisitor:[],unpowered:0,departures:0,worst:0,maxJump:0}
  worldVehicles=[]
  for(const q of cache.values())if(q.fleet)q.fleet.vehicles=[]
  // Keep the actual planner, sidewalk lane and visit controller. Isolate one
  // worker at a time to tell gate problems from vehicle delays.
  const previous=f.people
  f.people=[]
  for(const [i,k] of work){
   const person=previous.find(p=>p.agenda[1]===i&&p.paths[0]?._meta?.totalLen>.8&&p.paths[1]?._meta?.totalLen>.15)
   if(!person){report.noVisitor.push(k);continue}
   const meta=person.paths[0]._meta,gate=meta.gates?.[1],site=d.works.find(w=>w.index===i),q=d.lots[i]
   if(!gate||!site||!q.entryPlan){report.fail.push([k,i,'missing site']);continue}
   cameraAt(d,gate.point,{aim:gate.dir,z:1900,tilt:.29,angle:.376,anchor:.163})
   tickCity(2)
   const lane=sidewalk(meta,d.step,person.sideSign),ss=lane.length-.235
   const at=sidewalkPoint(lane,ss)
   const u={...person,carIdx:-1,visible:true,initialized:true,enRoute:true,showStreet:true,
    lastSeen:simTime,v:surface(V(at.x,0,at.z),at.height),simS:ss,walkLane:lane,phaseId:0,finished:-1,shiftOff:8-solarHour(d.c.v),
    shuttle:null,parkTrip:null,passage:null,stroll:0,indoor:null,pass:0,queueBack:0,clearance:null,walkSpeed:.176}
   const door=Thresholds.path(d,q,gate)
   const cut=d.power?.served[i]===false
   // Normal commuters can leave this door open on the camera warm-up frame.
   // Let that visit finish. Test the next visitor from a genuinely closed leaf.
   if(cut&&site.entry>.001){
    simTime=Math.max(simTime,q.visitorUntil||0)
    for(let step=0;step<5;step++){simTime+=.18;frameTick++;Industry.update(d,zoom,simTime,true,t)}
    if(site.entry>.001)report.fail.push([k,i,'door failed to close before test'])
   }
   const from=site.joints.map(matrix=>matrix.clone())
   if(cut)report.unpowered++
   let left=0,leaving=0,inside=0,show=0,near=0,opened=0,closed=0
   for(let j=0;j<670;j++){
    simTime+=.05;frameTick++;resetTraffic()
    const was=u.v.clone(),enabled=u.visible
    walkCity(d,[u],f.avatar,[],-1)
    Industry.update(d,zoom,simTime,true,t)
    if(u.visible&&enabled)report.maxJump=Math.max(report.maxJump,u.v.distanceTo(was))
    if(site.entry>.9){
     if(!opened&&cut){
      // A blackout must not lock people inside or restart production.
      const changed=site.model.joints.filter(j=>!site.joints[j.index].equals(from[j.index]))
      if(!changed.some(j=>j.leaf)||changed.some(j=>!j.leaf))report.fail.push([k,i,'mechanism',changed.map(j=>j.role)])
     }
     opened++
    }
    if(u.passage&&u.visible){
     show++
     if(u.v.distanceTo(door.at(-2))<.027&&site.entry>.73)near++
    }
    if(closed){
     if(u.passage?.outward&&u.visible&&u.v.distanceTo(door.at(-2))<.027&&site.entry>.73)leaving++
     if(leaving&&u.visible&&u.enRoute&&u.simS>.1){report.departures++;left=j;break}
    }
    if(!u.visible&&!inside){
     if(u.indoor!==i||u.v.distanceTo(door.at(-1))>.022||!near||!opened){
      report.fail.push([k,i,'early',j,show,near,opened,u.indoor,+u.v.distanceTo(door.at(-1)).toFixed(3),site.entry]);break
     }
     inside=j
    }
    if(inside&&!closed&&j>inside+18&&site.entry<.01){
     closed=j;report.worst=Math.max(report.worst,j*.05)
     u.shiftOff=16-solarHour(d.c.v)
    }
   }
   if(left)report.covered.push(k)
   else if(!report.fail.some(r=>r[0]===k))report.fail.push([k,i,'stuck',u.status,show,opened,near,inside,closed,leaving,u.phaseId,u.simS])
  }
  results.push(report)
 }
 return results
}
