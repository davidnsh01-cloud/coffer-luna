const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,city='55060',how='review']=process.argv.slice(2)
run(async({page,init,save})=>{
 await init(+city)
 // A starter town has no prebuilt emergency depot. Add it normally
 // before checking the fire crew parking and the return run.
 if(+city===55060)await page.evaluate(async()=>{
  if(cur().lots.some(([k])=>k===14))return
  cur().cash+=650
  const q=E.life.suggest(cur(),14,E.stats(cur(),s))
  for(const {i} of q){
   if(!await act('build',i,14))continue
   if(!E.stats(cur(),s).electric.served[i])await act('feeder',i,'tap')
   for(let n=0;n<40;n++){tickCity(1);if(current()?.fleet?.vehicles?.some(v=>v.station===14))return}
   break
  }
  throw Error('No functioning fire depot')
 })
 const stats=await page.evaluate(()=>{
  const d=current(),f=d.fleet,sites=d.carGates
  const report={count:sites.length,own:0,emergency:0,visits:0,wheelSteps:0,kerbFaults:[],shared:0,small:0,large:0,missing:[],outside:[],blocked:[],choices:[],legs:0}
  for(const [i,p] of d.ps.entries())if(p.k){
   if(p.carGate)report.own++
   else if(p.parkingHost?.carGate)report.shared++
   else report.missing.push(i)
  }
  for(const g of sites){
   const {axis,depth,entrance,mouth,stall,edge,curb,h,index}=g
   if(Math.abs(stall.distanceTo(mouth)-curb-.316)>1e-4||
      segPointDist(edge.A.x,edge.A.z,edge.B.x,edge.B.z,mouth.x,mouth.z)>.001||
      !insideLot(g.lot,entrance)||!shoreClear(d,entrance.x,entrance.z,.18)||curb<h+.08)report.outside.push(index)
   if(depth<.25)report.small++
   if(depth>.4)report.large++
  }
  for(const v of f.vehicles)for(const m of v.loops){
   report.legs++
   for(const a of [0,m.pts.length-1]){
    const q=m.pts[a]
    if(q.retail){report.visits++;continue}
    const at=lanePose({...v,meta:m},d,a?m.totalLen:0)
    // A fire engine stops in front of the gate to unload the crew.
    // Verify both the arrival and the beginning of its return trip.
    if(q.emergency){
     const dest=d.lots[v.address],g=dest?.carGate||dest?.parkingHost?.carGate
     if(v.station!==14||!g||g.lot!==q.garage||q.emergency.axis.dot(g.axis)>-.999||
        g.entrance.clone().addScaledVector(g.axis,-.226).distanceTo(q)>1e-5||
        Math.hypot(at.local.x-q.x,at.local.z-q.z)>.001||
        at.local.y<surface(q,StreetGrade.road+deckLift(d,q.x,q.z)).y||at.mouth!=null)report.blocked.push([v.identity,'apron',a])
     report.emergency++
     continue
    }
    if(!q.portal||q.portal.stall.distanceTo(q)>.0001){report.missing.push(v.identity);continue}
    if(q.portal.depth&&(at.garage!==q.portal||at.local.y<surface(at.local,StreetGrade.road+.013+deckLift(d,at.local.x,at.local.z)).y||
     at.local.y>surface(at.local,StreetGrade.road+.019+deckLift(d,at.local.x,at.local.z)).y||at.mouth-Math.min(.24,v.l*.5)<.049||
     at.mouth-Math.min(.24,v.l*.5)>.085))report.blocked.push(v.identity)
    // Match the visual rear bumper to the mouth of the visible ramp, in both
    // directions. Neither an axle nor the roof may sink through the pavement.
    for(let j=0;j<=57;j++){
     const gap=j*.01,p=lanePose({...v,meta:m},d,a?m.totalLen-gap:gap)
     const g=q.portal
     if(!g.depth)continue
     report.wheelSteps++
     const depth=p.local.clone().sub(g.entrance).dot(g.axis)
     const ground=surface(p.local,StreetGrade.road+.001+deckLift(d,p.local.x,p.local.z))
     if(!Number.isFinite(p.mouth)||Math.abs(depth-p.mouth)>1e-5||
      p.local.y<ground.y-.001||p.local.y>ground.y+.017||
      depth>-.05&&Math.abs(p.local.clone().sub(g.entrance).dot(g.edge.u))>.025){
      if(report.kerbFaults.length<6)report.kerbFaults.push([v.identity,g.index,v.l,depth,p.mouth,gap,p.local.y-ground.y])
     }
    }
   }
  }
  window.showGate=(i,night=false,z=3770,angle=.35,tilt=.16)=>{
   const g=d.carGates[i],mid=(g.lot._spot||g.lot.v).clone().lerp(g.entrance,.45)
   cameraAt(d,mid,{night,z,angle,tilt,aim:g.axis.clone().negate(),anchor:.24})
   tickCity(3)
   return [g.index,g.lot.k,g.depth,g.side]
  }
  for(const k of [1,9,5,4,11,8,7,6,14,2,13,3,10]){
   const kinds=sites.filter(g=>g.lot.k===k)
   if(!kinds.length)continue
   const g=kinds.sort((a,b)=>b.depth-a.depth)[0]
   report.choices.push([sites.indexOf(g),k,g.depth])
  }
  for(const g of sites.filter(g=>g.depth<.21).slice(0,3))report.choices.push([sites.indexOf(g),g.lot.k,g.depth])
  return report
 })
 console.log(JSON.stringify(stats))
 if(out&&out!=='check')for(const [i,k,depth] of stats.choices){
  await page.evaluate(i=>showGate(i),i)
  await save(city+'-'+i+'-'+k+'.png')
 }
 assert(!stats.missing.length&&!stats.outside.length&&!stats.blocked.length)
 assert(stats.count&&stats.legs&&stats.wheelSteps)
 if(+city===55060)assert(stats.emergency>=2&&stats.emergency%2===0)
 assert.deepEqual(stats.kerbFaults,[])
},{out,mobile:how==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
