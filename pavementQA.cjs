// Probe both shoulders of a walking resident at the curved joins of
// the rendered sidewalk. This also exercises the city/road width taper.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
// Use "count offset catalog" for a complete sweep in batches.
const [arg='35',offset='0',mode='sample']=process.argv.slice(2)
run(async({page})=>{
 const report=await page.evaluate(([arg,start,mode])=>{
  const target=[14046,156007,101018,25095,120138,170016,128031,110085,62032,
   153056,114076,208057,43,127057,132013,17107,109063,156095,113025,139211,
   38052,68047,201168,124107,6198,4032,193143,69274,60163,43001,10026,55060,3000,0,86019]
  const ids=arg.includes(',')?arg.split(',').map(Number):mode==='catalog'?land.slice(start,start+(+arg)).map(c=>c.id):
   Array.from({length:+arg},(_,n)=>target[n+start]??land[((n+start)*117+19)%land.length].id)
  const stats={towns:0,arcs:0,through:0,checks:0,soft:0,hard:0,clear:0,issues:{},bad:[],failures:[],separated:0,round:0}
  for(const id of ids){
   if(mode==='field'){
    s=E.fresh();s.epoch=175
    const t=s.towns[id]=E.councilTown(s,id),net=E.network(t)
    const k=t.lots.findIndex(([b],j)=>!b&&net.access[j]&&E.serviceFit(t,j)&&!t.sites?.[j]&&!t.fields?.[j]&&!t.zones?.[j])
    if(k<0)throw Error('No test site in '+id)
    t.lots[k]=[26,1+id%4];Regional.sync()
   }
   const d=district(byId.get(id)),geo=d.pavement.geometry
   // Opposing bends need a continuous common sidewalk. Check both
   // centres in rendered space, even when one is a highway entrance.
   if([127057,132013,17107,109063,139211].includes(id)){
    // Node numbers from the old compact towns may now point at unused
    // parcels. Probe every pair of non-linked bends on live pavement.
    const bends=[...new Set(d.footways.arcs.map(a=>a.v))]
    let probes=0
    for(const [i,a] of bends.entries())for(const b of bends.slice(i+1)){
     if(d.footways.segments.some(q=>q.a===a&&q.b===b||q.a===b&&q.b===a))continue
     if(a.distanceTo(b)<.79)throw Error('Pinched passage in '+[id,a.num,b.num])
     probes++
    }
    if(!probes)throw Error('No opposing bends in '+id)
    stats.separated++
   }
   if(id===113025||id===156095){
    const [a,b,c]= (id===113025?[75,106,135]:[69,70,85]).map(i=>renderedAxis(d,d.nodes.find(v=>v.num===i)))
    if(segPointDist(a.x,a.z,b.x,b.z,c.x,c.z)<.563)throw Error('Folded approach in '+id)
   }
   const P=geo.attributes.position.array,U=geo.attributes.street.array
   const grid=new Map(),key=(x,z)=>x*65536+z
   stats.towns++
   for(let i=0;i<P.length;i+=9){
    if(U[i+2]!==2&&U[i+2]!==3&&U[i+2]!==5)continue
    const h=P[i+1]-.075+(P[i]*P[i]+P[i+2]*P[i+2])/(2*R)
    if(h<.00045||h-deckLift(d,P[i],P[i+2])<.00045)continue
    const top=U[i+2]===5||h-deckLift(d,P[i],P[i+2])>StreetGrade.walk-.001
    const a=Math.floor(2*Math.min(P[i],P[i+3],P[i+6])),b=Math.floor(2*Math.max(P[i],P[i+3],P[i+6]))
    const c=Math.floor(2*Math.min(P[i+2],P[i+5],P[i+8])),e=Math.floor(2*Math.max(P[i+2],P[i+5],P[i+8]))
    for(let j=a;j<=b;j++)for(let z=c;z<=e;z++){
     const k=key(j,z)
     if(!grid.has(k))grid.set(k,[])
     grid.get(k).push(top?i+1:-i-1)
    }
   }
   function hit(x,z){
    let best=0
    for(const ix of grid.get(key(Math.floor(2*x),Math.floor(2*z)))||[]){
     const i=Math.abs(ix)-1
     const a=P[i]-x,b=P[i+2]-z,c=P[i+3]-x,e=P[i+5]-z,f=P[i+6]-x,g=P[i+8]-z
     const u=a*e-b*c,v=c*g-e*f,w=f*b-g*a
     if(Math.abs(u+v+w)<1e-9)continue
     if(Math.min(u,v,w)>=-1e-7||Math.max(u,v,w)<=1e-7){
      if(ix>0)return 2
      best=1
     }
    }
    return best
   }
   for(const arc of d.footways.arcs){
    const {v,p,q,n,m,tip,steps,keyA,keyB}=arc
    const urban=d.markedBends.has(v),high=keyA.startsWith('exit')||keyB.startsWith('exit')
    const kind=high?(urban?'avenue':'rural'):(urban?'urban':'fork')
    if(arc.round){
     stats.round++
     if(Footways.radial(arc,0).x.distanceTo(p)>1e-5||Footways.radial(arc,1).x.distanceTo(q)>1e-5)
      throw Error('End of kerb missed the approach at '+[id,v.num])
    }
    stats.arcs++
    if(urban)stats.through++
    let lowest=2,where
    for(let j=0;j<steps;j++){
     const t=(j+.5)/steps,knot=arc.round?Footways.radial(arc,t):null,x=knot?knot.x:mix(mix(p,tip,t),mix(tip,q,t),t)
     const normal=knot?knot.n:mix(n,m,t).normalize()
     for(const side of [0,-1,1]){
      const r=d.step*walkRatio*.5+.044*side,u=x.x+r*normal.x,z=x.z+r*normal.z
      stats.checks++
      const state=hit(u,z)
      if(state<lowest){lowest=state;where=[j,side,+u.toFixed(5),+z.toFixed(5)]}
     }
    }
    if(lowest===2){stats.clear++;continue}
    const problem=kind+(lowest?' base':' gap')
    stats.issues[problem]=(stats.issues[problem]||0)+1
    if(lowest)stats.soft++;else stats.hard++
    const row=[id,v.num,problem,keyA,keyB,...where]
    if(stats.bad.length<25)stats.bad.push(row)
    // A raised footpath can intentionally meet flush paving at a
    // fork. Neither shoulder may ever fall through both mesh layers.
    if(!lowest&&stats.failures.length<25)stats.failures.push(row)
   }
   drop(d)
  }
  return stats
 },[arg,+offset,mode])
 console.log(JSON.stringify(report))
 assert.ok(report.towns&&report.checks&&report.clear)
 if(!process.argv[2])assert.ok(report.round>0&&report.separated===5)
 assert.equal(report.hard,0)
 assert.deepEqual(report.failures,[])
}).catch(e=>{console.error(e);process.exitCode=1})