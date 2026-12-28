// Traverse actual intercity links in both directions with changing frame intervals.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [count='14',salt='0',targets='']=process.argv.slice(2)
run(async({page})=>{
 const stats=await page.evaluate(([count,salt,pairs])=>{
  // 10001 crosses several close chords at speed. 212048 used to
  // approach the border on the same side as its neighbour.
  // 38098 and 47091 check the first and last curves beside a gate.
  const fixed=pairs||[[10001,10005],[212048,212072],[38098,38123],[47091,47099],[114176,114189],[1013,1015]]
  if(pairs)count=pairs.length
  const stats={links:0,probes:0,turns:0,seams:0,jerks:[],stall:[],worst:0,peak:0,fixed:0,high:0}
  const dir=(q,p)=>Math.acos(Math.max(-1,Math.min(1,p.f.dot(q.f))))
  for(let i=0;i<count;i++){
   for(const d of cache.values())drop(d)
   const a=fixed[i]?byId.get(fixed[i][0]):land[(i*71+salt+178)%land.length]
   const d=district(a)
   const b=fixed[i]?byId.get(fixed[i][1]):a.near.find((x,j)=>x.r>=0&&d.exits[j])
   if(!b)continue
   const e=district(b)
   trafficRevision++;syncWorldTraffic()
   if(!worldVehicles.length)continue
   if(fixed[i])stats.fixed++
   stats.links++
   for(const v of worldVehicles.slice(0,2)){
    const m=v.meta
    for(const dt of [.048,.238]){
     v.s=v.dir>0?.001:m.totalLen-.001
     v.pose=lanePose(v,null,v.s)
     let previous=v.pose
     for(let n=0;n<12000;n++){
      const speed=Math.min(worldLimit(v),StreetMotion.worldSpeed(v))
      stats.peak=Math.max(stats.peak,speed)
      const remaining=v.dir>0?m.totalLen-v.s:v.s
      if(remaining<.001)break
      const delta=StreetMotion.travel(v,null,Math.min(remaining,dt*speed),dt)
      if(delta<.00001||n===11999){stats.stall.push([v.key,v.s,dt]);break}
      const s=v.s+v.dir*delta
      const next=lanePose(v,null,s),turn=dir(next,previous)
      if((s-m.seam)*(v.s-m.seam)<=0)stats.seams++
      stats.probes++
      if(turn>.05)stats.turns++
      if(turn>3.8*dt+.055||next.distanceTo(previous)>dt*3.6+.024){
       if(stats.jerks.length<24)stats.jerks.push([v.key,+v.s.toFixed(3),+s.toFixed(3),dt,+turn.toFixed(3),+next.distanceTo(previous).toFixed(3)])
       stats.high++
      }
      stats.worst=Math.max(stats.worst,turn/dt)
      v.s=s;previous=v.pose=next
     }
    }
   }
  }
  return stats
 },[+count,+salt,targets?targets.split(',').map(p=>p.split('/').map(Number)):null])
 console.log(JSON.stringify(stats))
 assert.equal(stats.fixed,targets?targets.split(',').length:Math.min(+count,6))
 assert(stats.links&&stats.probes&&stats.seams>=stats.links*4&&stats.peak>2)
 assert.equal(stats.high,0)
 assert.deepEqual(stats.stall,[])
}).catch(e=>{console.error(e);process.exitCode=1})