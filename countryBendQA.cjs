// Measure both lanes through the urban transition and along every bend.
// One actual pair per link, using the direction in which the game builds it.
// The normal suite exercises the tightest real bends. --range permits
// a world sweep without painting all 23,754 districts in one session.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const cases=[38071,215069,174153,190105,107039,38179,4083,38097,201075,114139,124079,
 201198,193147,38109,174090,190216,60164,4019,190070,59035,22056,131013,
 55041,135057,3060,67002,64073,63129,79147]
const args=process.argv.slice(2)
const range=args[0]==='--range'
const offset=+args[1],count=+args[2]
if(range)assert(Number.isSafeInteger(offset)&&offset>=0&&Number.isSafeInteger(count)&&count>0)
run(async({page})=>{
 const places=range?await page.evaluate(([i,n])=>land.slice(i,i+n).map(c=>c.id),[offset,count]):args.length?args[0].split(',').map(Number):cases
 assert(places.length&&places.every(Number.isSafeInteger))
 const results=await page.evaluate(([ids,selected])=>{
  const stats={cities:0,links:0,ends:0,bends:0,samples:0,checked:0,min:1,angle:0,advance:1,rate:0,out:0,centre:1,negative:0,off:0,turns:0,missing:[],errors:[]}
  const delta=V(),corner=V(),vSide=V()
  const W=.164,L=.36,R=.5*Math.sqrt(W*W+L*L)
  function margin(p,q){
   stats.checked++
   delta.subVectors(p,q)
   let g=-1
   for(const axis of [p.f,p.r,q.f,q.r]){
    const x=Math.abs(axis.dot(p.f))+Math.abs(axis.dot(q.f))
    const z=Math.abs(axis.dot(p.r))+Math.abs(axis.dot(q.r))
    const a=Math.abs(delta.dot(axis))-(x*L+z*W)*.5
    if(a>g)g=a
   }
   return g
  }
  function profile(p,dir,m,k,at){
   for(const l of [-L*.5,L*.5]){
    for(const w of [-W*.5,W*.5]){
     corner.copy(p).addScaledVector(p.f,l).addScaledVector(p.r,w)
     let dist=Infinity,side=0
     // Only the three-dimensional centre line chooses a segment.
     // Remove height along the local normal before measuring width.
     let j=k
     while(j>0&&m.dist[j]>at-.7)j--
     for(;j<m.dirs.length&&m.dist[j]<at+.7;j++){
      delta.subVectors(corner,m.pts[j])
      const d=m.dirs[j],u=Math.max(0,Math.min(m.segLen[j],delta.dot(d)))
      delta.addScaledVector(d,-u)
      const n=delta.lengthSq()
      if(n<dist){
       dist=n
       vSide.crossVectors(m.pts[j],d).normalize()
       side=-vSide.dot(delta)*dir
      }
     }
     if(side>laneOuter){laneOuter=side;lateral=at}
     if(side<centre){centre=side;inside=at}
    }
   }
  }
  let laneOuter,lateral,centre,inside
  function inspect(c,j,e,i,m){
   const periods=[],begin=m.ruralStart,end=m.ruralEnd
   const step=roadUnit(Math.min(c.step,e.step)),half=roadHalf(step,2)
   const puts=(from,to)=>{
    const a=periods.at(-1)
    if(a&&a[1]>=from)a[1]=Math.max(to,a[1])
    else periods.push([from,to])
   }
   puts(Math.max(m.throats[0]-.268,begin-1.43),begin+1.69)
   for(let k=1;k<m.dirs.length;k++){
    const s=m.dist[k]
    if(s<begin+.155||s>end-.155||m.dirs[k].dot(m.dirs[k-1])>.99875)continue
    stats.bends++
    puts(s-.52,s+.52)
   }
   puts(end-1.69,Math.min(end+1.43,m.throats[1]+.268))
   let gap=1,peak=0,min=1,rate=0,angleAt=0,failAt=0,closest,lowAt=0,rateAt=0
   laneOuter=lateral=inside=0;centre=1
   const car={meta:m,l:L,w:W,dir:1,step}
   let k=0
   for(const [from,to] of periods){
    const left=[],right=[]
    let first=0
    const n=Math.max(1,Math.ceil((to-from)/.026)),inc=(to-from)/n
    for(let r=0;r<=n;r++){
     const at=from+inc*r
     while(k<m.dirs.length-1&&m.dist[k+1]<at)k++
     for(const dir of [-1,1]){
      car.dir=dir
      const p=lanePose(car,null,at)
      if(!Number.isFinite(p.x+p.y+p.z+p.f.x+p.f.y+p.f.z))throw Error('Invalid pose '+c.c.id)
      stats.samples++
      p.at=at
      const queue=dir>0?left:right,other=dir>0?right:left
      if(queue.length){
       const u=queue.at(-1)
       const a=Math.acos(Math.max(-1,Math.min(1,p.f.dot(u.f))))
       const size=delta.subVectors(p,u).length()
       const moving=size>.002?delta.dot(p.f)*dir/size:1
       if(a>peak){peak=a;angleAt=at;failAt=dir}
       if(size/inc>rate){rate=size/inc;rateAt=at}
       if(moving<min){min=moving;lowAt=at}
      }
      const city=at<begin+1.78||at>end-1.78
      if(!city)profile(p,dir,m,k,at)
      queue.push(p)
      if(at<=m.throats[0]+.57||at>=m.throats[1]-.57)continue
      while(first<other.length&&other[first].at<at-1.05)first++
      for(let x=first;x<other.length;x++){
       const q=other[x]
       if(q.at<=m.throats[0]+.57||q.at>=m.throats[1]-.57||p.distanceToSquared(q)>(2*R+.05)**2)continue
       const g=margin(p,q)
       if(g<gap){gap=g;closest=[p.at,q.at,dir]}
      }
     }
    }
   }
   // A coarse frame step can miss two bumpers just touching.
   // Resample the actual minimum with independent entry times.
   if(gap<.014){
    const [a,b,dir]=closest
    const around=(at,sign)=>{
     const out=[]
     for(let i=-14;i<=14;i++){
      const s=at+i*.002
      if(s<=m.throats[0]+.57||s>=m.throats[1]-.57)continue
      car.dir=sign
      const p=lanePose(car,null,s)
      p.at=s;out.push(p)
      stats.samples++
     }
     return out
    }
    const left=around(a,dir),right=around(b,-dir)
    for(const p of left)for(const q of right){
     const g=margin(p,q)
     if(g<gap){gap=g;closest=[p.at,q.at,dir]}
    }
   }
   stats.min=Math.min(stats.min,gap)
   stats.angle=Math.max(stats.angle,peak)
   stats.advance=Math.min(stats.advance,min)
   stats.rate=Math.max(stats.rate,rate)
   stats.out=Math.max(stats.out,laneOuter-half)
   stats.centre=Math.min(stats.centre,centre)
   if(gap<0)stats.negative++
   if(laneOuter>half+.008||centre<-.008)stats.off++
   if(peak>.235||min<-.005||rate>2.5)stats.turns++
   const rel=v=>Math.abs(v-begin)<Math.abs(end-v)?v-begin:end-v
   const t=gap<0?closest[0]:peak>.235?angleAt:min<-.005?lowAt:rate>2.5?rateAt:laneOuter>half+.008?lateral:inside
   if((gap<0||peak>.235||min<-.005||rate>2.5||laneOuter>half+.008||centre<-.008)&&stats.errors.length<100){
    const round=x=>+x.toFixed(5)
    stats.errors.push({from:c.c.id,to:e.c.id,at:round(rel(t)),
     gap:round(gap),peak:round(peak),min:round(min),rate:round(rate),
     over:round(laneOuter-half),centre:round(centre),dir:gap<0?closest[2]:failAt})
   }
  }
  // With --range, count each permanent link once in its canonical
  // direction, even if the opposite city belongs to a different batch.
  const visited=new Set()
  for(const id of ids){
   const c=district(byId.get(id))
   stats.cities++
   for(const [j,path] of c.exits.entries()){
    if(!path?.length||c.shortcuts?.has(j))continue
    stats.ends++
    const other=c.c.near[j]
    if(!selected&&other.id<id)continue
    const key=[id,other.id].sort().join(',')
    if(visited.has(key))continue
    visited.add(key)
    const e=district(other),i=e.c.near.indexOf(c.c)
    const arg=other.id>id?[c,j,e,i]:[e,i,c,j]
    const m=linkTrack(...arg)
    if(!m)stats.missing.push(key)
    else{stats.links++;inspect(...arg,m)}
    drop(e)
   }
   drop(c)
  }
  return stats
 },[places,!range])
 console.log(JSON.stringify(results))
 assert.equal(results.cities,places.length)
 if(!args.length)assert(results.links>=cases.length&&results.bends&&results.checked>1000)
 assert.deepEqual(results.missing,[])
 assert.deepEqual(results.errors,[])
}).catch(e=>{console.error(e);process.exitCode=1})
