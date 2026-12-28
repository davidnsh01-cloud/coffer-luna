// Trace journeys in the built game. Measure where pedestrians cross a
// painted road, including both approaches to a shared T junction.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [count='12',device='desktop',shift='.34']=process.argv.slice(2)
run(async({page,init})=>{
 await init(10026)
 const report=await page.evaluate(([count,shift])=>{
  const ids=new Set([10026,55060,3000,13030,21037,76076,10027,95045,0,21016,89094,148000,38227,13052,15012,90110,205057,47095,129191,23043,6125,158014,79011,102009,...Array.from({length:count},(_,i)=>land[Math.floor(land.length*(i+shift)/count)].id)])
  const stats={cities:0,walks:0,paved:0,intended:0,marked:0,controlled:0,alternative:0,max:0,ratio:0,stage:{},distant:[],displaced:[],lost:[],stale:[],examples:[],cycles:0}
  const tally=key=>stats.stage[key]=(stats.stage[key]||0)+1
  for(const id of ids){
   const existing=cache.has(id),d=district(byId.get(id))
   if(!d.fleet)drain(planFleet(d,townOf(id)))
   const tested=new Set(),segments=d.footways?.segments||[]
   const cell=(x,z)=>Math.floor(x/3)*16384+Math.floor(z/3),matrix=new Map()
   for(const edge of segments){
    const {a,b}=edge
    for(let i=Math.floor(Math.min(a.x,b.x)/3);i<=Math.floor(Math.max(a.x,b.x)/3);i++)
     for(let j=Math.floor(Math.min(a.z,b.z)/3);j<=Math.floor(Math.max(a.z,b.z)/3);j++){
      const key=i*16384+j
      if(!matrix.has(key))matrix.set(key,[])
      matrix.get(key).push(edge)
     }
   }
   let success=0,all=0
   for(const person of d.fleet.people)for(const [leg,trip] of person.paths.entries()){
    const m=trip._meta
    if(!m?.totalLen||tested.has(m))continue
    tested.add(m)
    const a=person.agenda[leg],b=person.agenda[leg+1],log=[id,a,b]
    const l=sidewalk(m,d.step,person.sideSign)
    all++;stats.walks++
    if(!m.pavement){tally('no frontage');continue}
    stats.intended++
    if(!l.paved){
     stats.alternative++
     const {from,to,layout}=m.pavement
     const found=[from,to].map(u=>layout.graph.entries.has(u))
     const reason=found.includes(false)?'unmarked road':'disconnected'
     tally(reason);(stats.isolated??={})[id]=1+((stats.isolated||{})[id]||0)
     if(stats.lost.length<5)stats.lost.push([...log,reason,m.keys.slice(0,12)])
     continue
    }
    success++;stats.paved++
    if(!l.length||!Number.isFinite(l.length))throw Error('Invalid walk '+log)
    const ratio=l.length/m.totalLen
    if(ratio>2&&stats.distant.length<10)stats.distant.push([...log,+ratio.toFixed(2),+l.length.toFixed(2)])
    stats.ratio+=ratio;stats.max=Math.max(stats.max,ratio)
    stats.marked+=l.marks.length;stats.controlled+=l.crossings.length
    if(l.signals!==d.controls||l.crossings.some(t=>!t.head||!t.ctl||t.mid<=t.at))stats.stale.push(log)
    for(const g of l.crossings){
     // Run a slow walker at four points of each actual signal cycle,
     // including the final second before the cars get their green.
     const time=simTime,c=g.ctl,axis=g.head.axis,split=c.mode===2?8:6
     const phase=(axis?0:split+2)-c.id*2.37+16*Math.ceil(c.id*2.37/16)
     const seconds=axis?split:12-split
     const resident={walkSpeed:.159},attempt=at=>{
      simTime=phase+at
      return StreetMotion.walkTo(d,resident,m,l,g.at,g.at+.004)>g.at
     }
     try{
      if(attempt(.2)||attempt(seconds+.12)||!attempt(seconds+1.05)||attempt(15)){
       throw Error('Unsafe pedestrian phase '+[id,c.id,axis,g.mid,g.at,g.w])
      }
      stats.cycles++
     }finally{simTime=time}
    }
    for(let i=1;i<=l.n;i++){
     const x=l.x[i],z=l.z[i],px=l.x[i-1],pz=l.z[i-1]
     if(!(l.dist[i]>l.dist[i-1]))throw Error('Backwards walk '+log)
     for(const {a,b,key,dir,marks} of matrix.get(cell(x,z))||[]){
      const p=(px-a.x)*dir.z-(pz-a.z)*dir.x,q=(x-a.x)*dir.z-(z-a.z)*dir.x
      if(p*q>0||Math.abs(p-q)<.001)continue
      const t=p/(p-q)
      const u=(px+(x-px)*t-a.x)*dir.x+(pz+(z-pz)*t-a.z)*dir.z
      if(u<.04||u>a.distanceTo(b)-.04)continue
      const error=Math.min(Infinity,...marks.map(([s])=>Math.abs(s-u)))
      if(error>.097){
       tally('unexpected')
       if(stats.displaced.length<10)stats.displaced.push([...log,key,+u.toFixed(3),+error.toFixed(3),i,l.n])
      }else tally('on stripes')
     }
    }
   }
   if(stats.examples.length<8)stats.examples.push([id,all,success])
   stats.cities++
   if(!existing)drop(d)
  }
  stats.ratio/=stats.paved||1
  return stats
 },[+count,+shift])
 console.log(JSON.stringify(report))
 assert.ok(report.paved&&report.controlled)
 assert.equal(report.cycles,report.controlled)
 assert.deepEqual(report.stale,[])
 assert.deepEqual(report.displaced,[])
 assert.equal(report.paved,report.intended)
},{mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
