// Exercise normal delivery and resident hand-off with real gates and mesh transforms.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const id=+(process.argv[2]||55060)
run(async({page,init})=>{
 await init(id)
 const report=await page.evaluate(()=>{
  const d=current(),f=d.fleet,tested=new Set()
  const trials=f.vehicles.flatMap(v=>v.loops.map(m=>[v,m,m.pts.at(-1).portal]))
  for(const q of cache.values())if(q.fleet){
   q.fleet.people.forEach(p=>p.visible=false)
   q.fleet.vehicles=[]
  }
  worldVehicles.length=0;zoom=goal=400
  const out={n:0,frames:0,closed:0,deep:0,short:0,still:0,minHold:99,minClose:99,issues:[]}
  for(const [source,m,g] of trials){
   if(!g?.depth||tested.has(g)||source.depot!=null)continue
   tested.add(g)
   const v={...source,dir:1,s:m.totalLen-.81,meta:m,loops:[m,m],leg:0,pose:null,wait:0,speed:.37,customer:false,ownerIdx:-1,
    stuck:0,merge:null,turnIn:null,garageRequest:null,schoolBus:false,visitPose:null,parked:false,reverseLeft:0}
   f.vehicles=[v];v.pose=lanePose(v,d,v.s);v.pose.s=v.s
   let hold=0,closing=0,at=null,passed=false,age=0
   const dt=1/48
   function err(f){if(out.issues.length<5)out.issues.push([g.index,age,f,g.open,v.s,m.totalLen])}
   for(let j=0;j<440;j++){
    simTime+=dt;age+=dt
    resetTraffic();driveFleet(d,dt,false);MotorAccess.update(d,dt)
    out.frames++
    if(v.leg){
     if(g.open>1e-5||!at)err('removed before door closed')
     else out.closed++
     passed=true;break
    }
    const p=v.pose
    if(!p||p.local.y<surface(p.local,StreetGrade.road+deckLift(d,p.local.x,p.local.z)).y)err('lost vehicle')
    if(!v.indoor)continue
    if(!at)at=p.clone()
    if(v.speed||p.distanceTo(at)>1e-6||p.mouth<Math.min(.24,v.l*.5)+.048)err('not parked')
    if(drivewayUse.get(g.lot)?.v!==v)err('released reservation')
    if(g.open>.999)hold+=dt
    else if(g.open>.001)closing+=dt
    else out.still++
   }
   out.minHold=Math.min(out.minHold,hold);out.minClose=Math.min(out.minClose,closing)
   if(!passed||hold<1||closing<.94)err('incomplete cycle')
   out.n++;if(g.depth<.26)out.short++;else out.deep++
  }
  return out
 })
 console.log(JSON.stringify(report))
 assert.deepEqual(report.issues,[])
 assert(report.still>=report.n&&report.n>1&&report.closed===report.n)
}).catch(e=>{console.error(e);process.exitCode=1})
