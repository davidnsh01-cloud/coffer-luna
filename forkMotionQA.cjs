// Follow the real intercity link in both directions across the municipal
// tangent. A harmless-looking overlap in plan can make a vehicle back up
// while the route clock keeps advancing. Include long vans on both lanes.
const run=require('./transitHarness.cjs')
const assert=require('node:assert/strict')
const cases=[
 122012,124052,154041,39082,96025,79128,73019,
 80028,98056,190043,129017,135135,148022,135030,47074,90128,
 94046,104071,68399,74077,55112,6084,159048,
 114130,114170,200058,142002,19012,132040,121124,163056,152083
]
// For an exhaustive pass use --range <first offset> <number of towns>.
const range=process.argv[2]==='--range'
const offset=Number(process.argv[3]),count=Number(process.argv[4])
if(range)assert(Number.isSafeInteger(offset)&&offset>=0&&Number.isSafeInteger(count)&&count>0)
run(async({page})=>{
 const ids=range?await page.evaluate(([offset,count])=>land.slice(offset,offset+count).map(c=>c.id),[offset,count]):
   process.argv[2]?process.argv[2].split(',').map(Number):cases
 assert(ids.length>0&&ids.every(Number.isSafeInteger))
 const result=await page.evaluate(ids=>{
  const stats={cities:0,links:0,short:0,curves:0,samples:0,turn:0,clearance:1,errors:[]}
  const delta=V()
  for(const id of ids){
   const d=district(byId.get(id))
   stats.cities++
   for(const [j,exit] of d.exits.entries()){
    if(!exit?.length)continue
    const e=district(d.c.near[j]),key=e.c.near.indexOf(d.c)
    const road=linkTrack(d,j,e,key)
    if(!road)throw Error('Missing connection '+id+' / '+e.c.id)
    stats.links++
    if(exit[0].distanceTo(exit[1])<1)stats.short++
    const tests=[road]
    // The enlarged town footprints can route around every pinched exit
    // in the original sample. Also test the spline on an independent copy
    // of an actual short approach, with the same signals and street ends.
    if(!stats.extra&&exit[0].distanceTo(exit[1])<1&&!road.ramps?.length){
     const test={...road,feeds:road.feeds.map((q,i)=>({...q,tight:i===0}))}
     StreetMotion.splice(test,roadUnit(Math.min(d.step,e.step)))
     if(test.ramps.length){tests.push(test);stats.extra=id}
    }
    for(const m of tests){
    if(m.ramps?.length)stats.curves++
    const other=[]
    let gap=1
    for(const dir of [-1,1]){
     const car={meta:m,l:.36,w:.164,step:roadUnit(Math.min(d.step,e.step)),dir}
     let prev,peak=0,min=1,rate=0
     for(let i=-55;i<=65;i++){
      const s=m.ruralStart+.026*i
      if(s<m.throats[0]-.268||s>m.totalLen)continue
      const p=lanePose(car,null,s)
      if(!Number.isFinite(p.x+p.y+p.z+p.f.x+p.f.y+p.f.z))throw Error('Invalid pose '+id)
      stats.samples++
      if(prev){
       const turn=Math.acos(Math.max(-1,Math.min(1,p.f.dot(prev.f))))
       const run=delta.subVectors(p,prev).length()
       peak=Math.max(peak,turn)
       rate=Math.max(rate,run/.026)
       if(run>.002)min=Math.min(min,dir*delta.dot(p.f)/run)
      }
      prev=p
      // Only the single-file private drive may share its centre line.
      if(s<=m.throats[0]+.57||s>=m.throats[1]-.57)continue
      if(dir<0){other.push(p);continue}
      for(const q of other){
       if(p.distanceToSquared(q)>.32)continue
       delta.subVectors(p,q)
       let margin=-1
       for(const axis of [p.f,p.r,q.f,q.r]){
        const along=Math.abs(axis.dot(p.f))+Math.abs(axis.dot(q.f))
        const across=Math.abs(axis.dot(p.r))+Math.abs(axis.dot(q.r))
        margin=Math.max(margin,Math.abs(axis.dot(delta))-.18*along-.082*across)
       }
       gap=Math.min(gap,margin)
      }
     }
     stats.turn=Math.max(stats.turn,peak)
     stats.clearance=Math.min(stats.clearance,gap)
     if(peak>.235||min<0||rate>2.5||gap<0)
      stats.errors.push({id,j,dir,peak,min,rate,gap,peer:e.c.id})
    }
    }
    drop(e)
   }
   drop(d)
  }
  return stats
 },ids)
 console.log(JSON.stringify(result))
 assert.ok(result.samples>0&&result.cities===ids.length)
 if(ids===cases)assert.ok(result.short>0&&result.curves>0)
 assert.deepEqual(result.errors,[])
}).catch(e=>{console.error(e);process.exitCode=1})