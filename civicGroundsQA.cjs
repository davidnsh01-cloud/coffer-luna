// Planning regressions, independent of the presentation camera and player data.
// Run with 216 for one capital per region in addition to constrained fixtures.
const assert=require('node:assert/strict')
const run=require('./transitHarness.cjs')
const N=Number(process.argv[2]||8)
if(!Number.isInteger(N)||N<0||N>216)throw Error('Expected a capital count between 0 and 216')
run(async({init,page})=>{
 await init(10026,false)
 const audit=await page.evaluate(n=>{
  const cases=[10026,55060,3000,43021,117074,148034,86019,13030,0,89094,95160,25111,55036,69110,69109,25110,55041,9089,33077,114130,139309,55030,4000]
  const ids=[...new Set([...cases,...Array.from({length:n},(_,i)=>i*1000)])].filter(id=>byId.has(id))
  const totals={towns:ids.length,sites:0,paths:0,parks:0,was:0,now:0,pads:0,garages:0,shared:0,minDepth:1,minPad:2}
  function check(id,withPad){
   const t=townOf(id)
   let size
   if(withPad){
    const net=E.network(t),g=streetMap(T,E,byId.get(id))
    size=Math.max(...g.lots.map(p=>p.v.length()))
    const i=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&E.spaceportAllowed(t,i,g,size)&&
     E.serviceFit(t,i)&&!t.fields?.[i]&&!t.zones?.[i]&&!t.sites?.[i])
    if(i<0)throw Error('No vacant serviced outlying lot '+id)
    t.lots[i]=[29,1];s.towns[id]=t
    if(cache.has(id))drop(cache.get(id))
   }
   const d=district(byId.get(id)),gates=new Set(d.carGates)
   for(const [i,p] of d.ps.entries()){
    if(!p.k&&!t.lots[i]?.[0])continue
    const fail=what=>{throw Error(what+' in '+id+'/'+i+' (type '+p.k+')')}
    if(p.k!==t.lots[i][0]||p._spotSetback<.9999)fail('Building shrank or changed address')
    if(!gates.has(p.carGate||p.parkingHost?.carGate))fail('No garage host')
    if(!withPad)totals.sites++
    if(p.front&&p.frontA&&p.frontB&&p.facePoint){
     const gate=districtGate(d,p)
     if(gate?.x){
      const join=gate.point.clone().addScaledVector(gate.dir,gate.run)
      if(!p.walkGate||p.walkGate.distanceTo(join)>.0001)fail('Walk misses side door')
     }
     const a=p.walkGate||p._spot||p.v,b=p.walkEnd||p.facePoint
     for(let j=0;j<=4;j++){
      const v=mix(a,b,j*.25)
      if(d.naturalSpace(v.x,v.z,.02))fail('Walk open to planting')
     }
     if(!withPad)totals.paths++
    }
    if(isPark(p.k)){
     const a=Parkland.layout(d,p),now=a.area*a.size*a.size
     if(!(a.legacy>0&&now>a.legacy))fail('No larger park')
     if(!withPad){totals.parks++;totals.was+=a.legacy;totals.now+=now}
    }
    if(withPad&&p.k===29){
     const geometry={lots:d.ps.map(q=>({v:q._spot||q.v})),step:d.step}
     if(!E.spaceportAllowed(t,i,geometry,size)||!(p.civicScale>=1.67))fail('Undersized or misplaced pad')
     totals.minPad=Math.min(totals.minPad,p.civicScale)
     totals.pads++
    }
   }
   for(const g of gates){
    if(!shoreClear(d,g.entrance.x,g.entrance.z,.201))throw Error('Flooded entrance '+id+'/'+g.index)
    totals.minDepth=Math.min(totals.minDepth,g.depth)
    if(!withPad){totals.garages++;if(g.shared)totals.shared++}
   }
   if(d!==current()&&cache.has(id))drop(d)
  }
  for(const id of ids){check(id,false);check(id,true)}
  totals.ratio=totals.now/totals.was
  return totals
 },N)
 console.log(JSON.stringify(audit))
 assert(audit.towns>=N&&audit.towns>=20)
 assert.equal(audit.pads,audit.towns)
 assert(audit.minDepth>=.56&&audit.minPad>=1.67)
 assert(audit.parks>0&&audit.ratio>2&&audit.ratio<3)
 assert(audit.shared>0&&audit.garages>audit.shared)
}).catch(e=>{console.error(e);process.exitCode=1})
