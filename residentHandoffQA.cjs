// Resident handoff when a new set of journeys replaces a district's fleet.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [ids='55060,10026,3000,86019,21037',device='desktop',schedule='day']=process.argv.slice(2)
const plans=ids.split(',').map(Number)
run(async({page,init})=>{
 await init(plans[0])
 const summary=await page.evaluate(([plans,schedule])=>{
  const stats={routes:0,cases:[],kept:0,loaded:0,standing:0,bus:0,seat:0,alone:0,warp:0,miss:0,slips:0,phase:0,arrived:0,gap:1,stride:0,examples:[],gone:[]}
  function residents(d){
   return new Map(d.fleet.people.filter(p=>p.visible).map(p=>[p.personKey,p]))
  }
  for(const cid of plans){
   for(const d of cache.values())drop(d)
   const c=byId.get(cid)
   activate(c);center.copy(c.v)
   const d=district(c),t=townOf(cid)
   d.root.visible=true
   drain(planFleet(d,t))
   d.pendingCrowd=false
   zoom=goal=275
   const start=simTime
   let total=0,changes=0
   for(let i=1;i<=1344;i++){
    frameTick++
    rate=4
    s.solarSeconds=(301+(simTime-start)*2.79)%720
    updateSun();animatePeople(.0625)
    if(i%84)continue
    changes++
    const a=residents(d)
    // Alternate a normal refresh and a new day's destinations. Keep
    // land use fixed to isolate the change in the public timetable.
    if(schedule==='day'&&i%168===0)t.day++
    drain(planFleet(d,t))
    // A retained journey can move the destination of the previous leg or
    // the start of the next one. Check the actual lots at both ends.
    for(const p of d.fleet.people)for(const [j,path] of p.paths.entries()){
     const plan=path._meta.pavement
     if(!plan)continue
     stats.routes++
     if(plan.from!==d.lots[p.agenda[j]]||plan.to!==d.lots[p.agenda[j+1]])
      throw Error(`stale address in ${cid}, step ${i}, person ${p.personKey}, leg ${j}`)
    }
    const b=residents(d)
    if(a.size&&a.values().next().value===b.values().next().value)throw Error("roster did not change")
    total+=a.size
    for(const [key,p] of a){
     const q=b.get(key)
     stats.loaded++
     if(p.shuttle)stats.bus++
     if(p.seatedAt!=null)stats.seat++
     if(!p.enRoute)stats.standing++
     if(!q){
      // An arrival can legitimately go indoors on this very frame.
      if(!p.enRoute&&p.simS>=0&&p.walkLane&&p.walkLane.length-p.simS<.001){stats.arrived++;continue}
      stats.miss++
      const z=d.fleet.people.find(x=>x.personKey===key)||{}
      if(stats.gone.length<12)stats.gone.push([cid,i,p.serial,p.status,p.simS,p.place,p.enRoute,p.phaseId,p.seatedAt,p.carIdx,p.agenda,p.stroll,p.shiftOff,z.agenda,z.status,z.stroll,z.visible,z.phaseId,z.simS,z.carIdx,z.shiftOff,z.seatedAt,z.visit,z.shuttle?.phase])
      continue
     }
     stats.kept++
     const gap=q.v.distanceTo(p.v)
     stats.stride=Math.max(stats.stride,gap)
     if(q.phaseId!==p.phaseId)stats.phase++
     if(gap>.022)stats.slips++
     if(!(gap<.06)){
      stats.warp++
      if(stats.examples.length<12)stats.examples.push([cid,i,p.serial,p.status,p.simS,p.enRoute,q.status,q.simS,gap,p.carIdx,q.carIdx,p.seatedAt,p.agenda,q.agenda])
     }
    }
    for(const p of b.values()){
     if(!a.has(p.personKey))stats.alone++
     for(const q of b.values())if(p!==q)stats.gap=Math.min(stats.gap,p.v.distanceTo(q.v))
    }
   }
   stats.cases.push([cid,total,changes])
  }
  return stats
 },[plans,schedule])
 console.log(JSON.stringify(summary))
 assert.ok(summary.kept&&summary.seat&&summary.routes)
 assert.ok(summary.gap>.10)
 assert.equal(summary.warp,0)
 assert(summary.stride<.00001)
 assert.equal(summary.miss,0)
},{mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})