// A parked customer must follow the heading that collision tests see.
// Exercise both a three-place and a four-place shop in the standalone game.
// --through keeps the neighbouring town and intercity traffic active while
// the third shopper in Amurgradsk reverses into a busy lane.
// --together asks every driver to leave on exactly the same tick.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const mobile=process.argv[2]==='mobile'
async function check(city,index){
 await run(async({page,init})=>{
  await init(city)
  const info=await page.evaluate(async ([index,together,through])=>{
   cur().cash=5000
   if(through){cur().peak=77000;s.pool=500}
   for(let i=0;i<4;i++)if(!await act('build',index,11))throw Error('market upgrade')
   const d=current(),site=d.ps[index]
   let all=d.fleet.vehicles
   if(through){
    const load=e=>{
     if(!e.buildings)buildModels(e)
     if(e._needsSync)drain(prepareTile(e.c,2,e))
     e.born=e.bldBorn=0
     if(e.popRing)e.popRing.visible=false
     e.root.updateMatrixWorld()
    }
    const b=site.bay.mouth
    for(const [j,a] of d.poly.entries()){
     const c=d.poly[(j+1)%d.poly.length],n=d.c.near[j]
     if(n?.r>=0&&segPointDist(a.x,a.z,c.x,c.z,b.x,b.z)<5)load(district(n))
    }
    load(d)
    simTime=d.c.id===13030?1.49:.32
   }
   const cars=all.filter(x=>x.customer&&x.identity.startsWith('buyer/'+index+'/'))
   const stats={city:d.c.id,index,bays:site.bay?.slots.length,arrivals:0,departures:0,changes:0,max:0,
    through:0,motionless:0,noses:0,backed:0,peak:0,drift:0,nearest:10,tick:0,events:[]}
   if(cars.length!==stats.bays||cars.length<3)throw Error('expected a full bay '+JSON.stringify(stats))
   const depart=new Map(),seen=new Set(),gone=new Set(),before=new Map(),pauses=new Map()
   for(const c of cars){
    const m=c.loops[1],at=steeringTrack(d,m)
    if(m.garages[0]!==site.bay||c.loops[0].garages[1]!==site.bay)throw Error('Independent driveway at '+c.identity)
    if(!at.shift||at.shift>=m.dist[2]||Math.abs(at.shift-m.dist[1])>1e-6)throw Error('No reverse to lane '+c.identity)
    const entry=lanePose({meta:m,l:c.l},d,at.shift)
    const axis=renderedAxis(d,m.pts[2]).clone().sub(m.pts[1]).normalize()
    const side=entry.local.clone().sub(m.pts[1]).dot(V(-axis.z,0,axis.x))
    if(side<c.w/2||entry.f.dot(axis.transformDirection(d.root.matrix))<.998)throw Error('Invalid merge '+c.identity)
    depart.set(c,at.shift)
   }
   function separation(a,b){
    const p=a.pose||a.visitPose,q=b.pose||b.visitPose
    if(!p||!q||p.distanceToSquared(q)>.52)return
    const delta=p.clone().sub(q)
    const gap=Math.max(...[p.f,p.r,q.f,q.r].map(axis=>{
     const r=(u,s)=>Math.abs(axis.dot(s.f))*u.l*.5+Math.abs(axis.dot(s.r))*u.w*.5
     return Math.abs(delta.dot(axis))-r(a,p)-r(b,q)
    }))
    stats.nearest=Math.min(gap,stats.nearest)
    if(gap<-.00001)throw Error('overlap '+[a.identity,b.identity,stats.tick])
   }
   const dt=1/30
   rate=1
   let release=false
   const wait=new Map()
   for(let tick=1;tick<=5400;tick++){
    if(through&&tick===(d.c.id===13030?(together?198:489):1994)){
     // The camera reaches the shop as customers approach. This brings
     // the intercity road across the opposite boundary into the scene.
     const {center,mouth,axis,side}=site.bay
     flight=null;hour=5
     cameraAt(d,mix(center,mouth,.476),{aim:axis,angle:side*.38,z:3600,tilt:.272,anchor:.08,night:false})
     tickCity(4)
     if(d.c.id===13030){
      const e=district(byId.get(13045))
      if(!e.fleet)drain(planFleet(e,townOf(e.c.id)))
      e.root.visible=true
      trafficRevision++;syncWorldTraffic()
     }
     rate=1
     stats.intercity=worldVehicles.length
    }
    animatePeople(dt)
    // Switching LOD can rebuild the local roster. Follow the same
    // identities, including the cars already waiting in stalls.
    if(d.fleet.vehicles!==all){
     all=d.fleet.vehicles
     for(const [i,c] of cars.entries()){
      const next=all.find(v=>v.identity===c.identity)
      if(!next)throw Error('lost driver '+c.identity)
      if(next!==c){
       for(const m of [before,pauses,wait])if(m.has(c)){m.set(next,m.get(c));m.delete(c)}
       for(const set of [seen,gone])if(set.delete(c))set.add(next)
       depart.delete(c)
       depart.set(next,steeringTrack(d,next.loops[1]).shift)
       cars[i]=next
      }
     }
    }
    if(together&&!release){
     release=cars.every(c=>c.visitPose)
     for(const c of cars)if(c.visitPose)c.wait=release?0:2
     if(release)stats.together=tick
    }
    const backing=cars.filter(c=>c.leg&&c.pose&&c.s<depart.get(c)+site.bay.half+c.l*.55)
    if(backing.length>1)throw Error('Two drivers backing through one exit '+tick)
    for(const c of cars){
     const q=c.pose||c.visitPose,last=before.get(c)
     for(const other of all)if(other!==c)separation(c,other)
     if(through&&q){
      for(const u of worldVehicles)if(u.pose&&u.pose.distanceToSquared(q)<1.36){
       stats.through++
       separation(c,u)
      }
      if(c.pose&&last&&c.leg===1&&seen.has(c)&&!gone.has(c)){
       const w=wait.get(c)
       // Detect the tiny back-and-forth movements that used to reset the
       // per-frame "stuck" flag without ever completing a manoeuvre.
       if(!w||Math.abs(c.s-w.s)>.065)wait.set(c,{s:c.s,tick})
       else stats.motionless=Math.max(stats.motionless,tick-w.tick)
      }
     }
     if(c.visitPose&&!seen.has(c)){
      if(c.visitPose.local.distanceTo(c.loops[1].pts[0])>.142)throw Error('missed stall')
      seen.add(c);stats.arrivals++;stats.events.push(['in',tick,cars.indexOf(c)])
     }
     if(c.leg&&c.pose&&seen.has(c)&&!gone.has(c)){
      const stop=depart.get(c)
      if(c.pose.backing)stats.backed++
      if(Math.abs(stop-c.s)<.00001&&c.speed===0)pauses.set(c,(pauses.get(c)||0)+1)
      if(last){
       const theta=Math.acos(Math.min(1,Math.max(-1,q.f.dot(last.f))))
       stats.peak=Math.max(stats.peak,theta)
       const travel=q.clone().sub(last)
       if(Math.abs(c.s-stop)>.017&&c.s<stop&&travel.length()>.001){
        const drift=Math.acos(Math.max(-1,Math.min(1,-travel.normalize().dot(q.f))))
        stats.drift=Math.max(drift,drift)
        stats.noses++
       }
      }
      if(c.s>c.meta.dist[1]+.71){
       if((pauses.get(c)||0)<6)throw Error('No gear change '+[c.identity,pauses.get(c),c.s,stop])
       gone.add(c);stats.departures++;stats.events.push(['out',tick,cars.indexOf(c)])
      }
     }
     if(q)before.set(c,q)
     else before.delete(c)
    }
    stats.max=Math.max(stats.max,cars.filter(x=>x.visitPose).length)
    stats.tick=tick
    if(gone.size===cars.length)break
   }
   stats.changes=pauses.size
   return stats
  },[index,process.argv.includes('--together'),process.argv.includes('--through')])
  console.log(JSON.stringify(info))
  for(const n of ['arrivals','departures','max','changes'])assert.equal(info[n],info.bays,n)
  if(process.argv.includes('--together'))assert.ok(info.together<info.tick)
  if(process.argv.includes('--through'))assert.ok(info.through>12&&info.motionless<360)
  assert.ok(info.noses>50&&info.backed>70&&info.peak<.113&&info.drift<.095)
 },{mobile})
}
;(async()=>{await check(13030,248);await check(10026,525)})().catch(e=>{console.error(e);process.exitCode=1})