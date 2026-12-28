// Validate the actual mesh and the wheel sampler independently. By default
// cover the three raised bridge ramps, narrow portals and rejected passes.
// --all [index [count]] walks the atlas in bounded, disposable batches.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const whole=process.argv[2]==='--all'
const start=whole?+(process.argv[3]||0):0,limit=whole?+(process.argv[4]||1e6):1e6
const fixed=[38227,89094,190223,200017,148080,184028,58045,148050,148034,67018,84009,77018,200083,150063,178143,125059,123024,175024,152106,10028,10026,10039]
run(async({page,init})=>{
 await init(10026,true,13)
 const ids=whole?await page.evaluate(()=>land.map(c=>c.id)):fixed
 assert(Number.isInteger(start)&&start>=0&&start<ids.length&&Number.isInteger(limit)&&limit>0)
 const totals={cities:0,roads:0,samples:0,tunnels:0,clearance:0,errors:0}
 const until=Math.min(start+limit,ids.length)
 const included=new Set(ids.slice(start,until)),raised=new Set()
 for(let k=start;k<until;k+=100){
  const batch=await page.evaluate(ids=>{
   const faults=[],bridges=[],totals={cities:0,roads:0,samples:0,tunnels:0,clearance:0,errors:0}
   const mark=(id,kind,...data)=>{
    if(!faults.some(f=>f[0]===id&&f[1]===kind))faults.push([id,kind,...data])
   }
   for(const id of ids){
    const c=byId.get(id),known=cache.has(id),d=district(c),p=d.pass
    const test=streetDistrict(d),soil=groundSampler(d)
    const wet=!!(d.channel||d.lake)
    let found=false
    for(const [j,tail] of d.exits.entries())if(tail&&tail.length>1){
     totals.roads++
     const neighbour=c.near[j],edge=tail.at(-1),i=neighbour.near.indexOf(c)
     if(i<0)mark(id,'topology',j)
     else{
      const other=sharedGate(neighbour,i)
      const matrix=new T.Matrix4().makeBasis(neighbour.east,neighbour.v,neighbour.south).setPosition(neighbour.origin)
      const gap=surface(edge,.006).applyMatrix4(d.root.matrix).distanceTo(surface(other,.006).applyMatrix4(matrix))
      if(gap>.015)mark(id,'gap',j,gap)
      // The deck must be either level with its neighbour or elevated
      // by the same amount on both sides. Include the two tyre tracks.
      const h=deckLift(d,edge.x,edge.z),v=edge.clone().sub(tail.at(-2)).normalize()
      if(h>.002)bridges.push([id,neighbour.id])
      if(Math.min(Math.abs(h),Math.abs(h-.32))>.001)mark(id,'ramp',j,h)
      for(const r of [-.16,.16]){
       const x=edge.x+v.z*r,z=edge.z-v.x*r
       if(Math.abs(deckLift(d,x,z)-h)>.002)mark(id,'bank',j,r,h,deckLift(d,x,z))
      }
     }
     const slot=p?tail.indexOf(p.a):-1
     if(slot>=0&&tail[slot+1]===p.b){
      found=true;totals.tunnels++
      for(let s=p.lo+.04;s<p.hi;s+=.107){
       for(const r of [-.16,0,.16]){
        totals.clearance++
        const x=p.mid.x+s*p.axis.x+r*p.axis.z,z=p.mid.z+s*p.axis.z-r*p.axis.x
        const q=test.contact(x,z)
        if(test.walls(x,z,.08)||q.kind!=='road'||Math.abs(q.y-surface({x,z},StreetGrade.road).y)>.003)mark(id,'blocked',j,s,r,q.kind)
       }
      }
     }
     for(let m=1;m<tail.length;m++){
      const a=tail[m-1],b=tail[m],axis=b.clone().sub(a),length=axis.length()
      if(length<.001)continue
      axis.normalize()
      const n=Math.ceil(length/.19)
      for(let t=0;t<n;t++){
       const at=mix(a,b,(t+.5)/n)
       for(const r of [0,-.15,.15,.266,-.266]){
        const x=at.x+axis.z*r,z=at.z-axis.x*r
        const well=test.terrain.height(x,z,{}),target=surface({x,z},StreetGrade.road+(wet?deckLift(d,x,z):0)).y
        const depth=well.y-target
        if(well.natural&&soil(x,z)>target+.00012&&!MountainRoad.cleared(p,x,z))mark(id,'rock',j,m,x,z,soil(x,z)-target)
        if(depth<-.005&&m>1&&t<n-1&&!MountainRoad.cleared(p,x,z))mark(id,'low',j,m,x,z,depth)
        if(!r&&test.contact(x,z).kind!=='road')mark(id,'surface',j,m,x,z,test.contact(x,z).kind)
        if(wet&&Math.abs(r)<.2&&Math.abs(depth)>.075&&!well.natural)mark(id,'deck',j,m,x,z,depth)
        totals.samples++
       }
      }
     }
    }
    if(p&&!found)mark(id,'detached')
    if([148050,67018,58045,148080,184028].includes(id)&&(!p||!d.bore))mark(id,'portal')
    if(!known)drop(d)
    totals.cities++
   }
   totals.errors=faults.length
   return {totals,faults,bridges}
  },ids.slice(k,Math.min(k+100,until)))
  for(const field of Object.keys(totals))totals[field]+=batch.totals[field]
  for(const [a,b]of batch.bridges)raised.add(a+'/'+b)
  for(const issue of batch.faults)console.log('FAULT',JSON.stringify(issue))
  console.log('CHECKED',start+totals.cities,JSON.stringify(totals))
 }
 for(const k of raised){
  const [a,b]=k.split('/').map(Number)
  if(!included.has(b)){console.log('LINK',k);continue}
  if(raised.has(b+'/'+a))continue
  totals.errors++
  console.log('FAULT',JSON.stringify([a,'height',b]))
 }
 console.log('BRIDGES',raised.size)
 assert.equal(totals.cities,until-start)
 assert.equal(totals.errors,0)
 if(!whole)assert(totals.samples>10000&&totals.clearance>600)
},{width:740,height:418}).catch(e=>{console.error(e);process.exitCode=1})
