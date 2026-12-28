// Survey wheel travel against yaw on whole live routes, including the last turn into a gate.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [arg='10026,3000,21016,89094,89096,55060,86019,13030,38227,99111,0,76076,148000,55036,69251,69110,69186,69170,69203,69135,69109,3324,38195,201117']=process.argv.slice(2)
run(async({page})=>{
 const report=await page.evaluate(ids=>{
  const report={towns:0,sampled:0,paths:0,groups:{},bad:[],peak:{}}
  for(const id of ids){
   for(const d of cache.values())drop(d)
   const c=byId.get(id)
   activate(c);center.copy(c.v)
   const d=district(c)
   d.root.visible=true
   if(!d.fleet)drain(planFleet(d,townOf(id)))
   d.pendingCrowd=false;bindFleet(d)
   report.towns++
   for(const car of d.fleet.vehicles)for(const meta of car.loops){
    const returning=car.depot!=null&&meta.pts.at(-1).retail?.fire
    const v={l:car.l,w:car.w,meta}
    let prev=lanePose(v,d,0),gear=returning?StreetMotion.dockShift(meta):meta.egress?.change
    report.paths++
    for(let i=1,n=Math.ceil(meta.totalLen/.019);i<=n;i++){
     // The simulation stops exactly here for a gear change. Measure each
     // direction so reversing over the same patch does not cancel distance.
     let s=meta.totalLen*i/n
     if(gear&&s>=gear){if(s-gear>1e-7)i--;s=gear;gear=0}
     const p=lanePose(v,d,s),q=prev;prev=p
     const dist=q.distanceTo(p),turn=Math.acos(Math.max(-1,Math.min(1,p.f.dot(q.f))))
     report.sampled++
     if(turn<.0015)continue
     const a=p.clone().sub(q),e=p.f.clone().add(q.f).normalize()
     const slip=1-Math.abs(e.dot(a)/(dist||.00001))
     const ratio=turn/Math.max(.000001,dist)
     const driveway=meta.drives[0]&&s<meta.dist[1]+.42||meta.drives.at(-1)&&s>meta.dist.at(-2)-.42
     const type=returning?'depot':q.backing||p.backing?'reverse':driveway?'apron':'city'
     const g=report.groups[type]??={arcs:0,worst:0,slip:0,pivots:0,sharp:0,steering:0}
     g.arcs++
     if(Math.abs(p.steer||0)>.01)g.steering++
     if(ratio>g.worst){g.worst=ratio;report.peak[type]=[id,car.identity,v.l,+s.toFixed(3),meta.totalLen.toFixed(2),turn,dist,slip]}
     if(slip>.111)g.slip++
     if(ratio>8)g.sharp++
     if(ratio>12||turn>.29||slip>.5){
      g.pivots++
      if(report.bad.length<10)report.bad.push([id,car.identity,v.l,+s.toFixed(3),+meta.totalLen.toFixed(2),+turn.toFixed(4),+dist.toFixed(4),+slip.toFixed(3),type])
     }
    }
   }
  }
  return report
 },arg.split(',').map(Number))
 console.log(JSON.stringify(report))
 assert(report.paths&&report.towns)
 assert.deepEqual(report.bad,[])
 assert(report.groups.city.steering>0)
 assert(Object.values(report.groups).every(row=>row.slip===0))
 if(!process.argv[2])assert(report.groups.depot?.arcs>0&&report.groups.reverse?.steering>0)
}).catch(e=>{console.error(e);process.exitCode=1})
