// Check the final triangle stream, after node merging, turn fillets and bridge lifts.
// node streetSurfaceQA.cjs 64 [output] [id,id,...]
// For a full pass use "count skip catalog offset" on consecutive batches.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [amount='48',out,list,offset=0]=process.argv.slice(2)
run(async({page,init,save})=>{
 const stats=await page.evaluate(([n,list,offset])=>{
  // Dead ends that used to produce a second rounded cap in a through lane.
  const ends=[79128,82015,36084,72158,25111,74062,11004,124027,144114,190217,95160,63050,96050,177052,69074,187012,159069,208065,79005,102034,93107,38112,142029,96029]
  const ids=list==='catalog'?land.slice(offset,offset+n).map(c=>c.id):list?list.split(',').map(Number):[...new Set([55060,0,10026,55036,21037,3000,76076,89094,89096,148000,38227,86019,...ends,...Array.from({length:n},(_,i)=>land[Math.floor((i+.438)*land.length/n)].id)])].slice(0,n)
  const stats={cities:ids.length,length:0,samples:0,clips:0,hard:0,joins:0,err:0,blocked:0,worst:[],links:[],missing:0,gates:0,share:0,locks:0,paths:0,turned:0,gaps:[],aprons:0,cracks:[],tips:0,strays:[]}
  for(const id of ids){
   const d=district(byId.get(id)),geo=d.pavement.geometry
   const P=geo.attributes.position.array,U=geo.attributes.street.array
   const g=new Map()
   // Two facing T junctions less than half a block apart share a
   // continuous brick apron. Probe the final triangles, including the seam.
   const degree=new Map()
   if(d.cityStyle==='C'&&d.footways){
    const roads=d.footways.segments
    for(const {a,b} of roads)for(const p of [a,b])degree.set(p,(degree.get(p)||0)+1)
    function edge(i,j,x,z){
     return (P[i]-x)*(P[j+2]-z)-(P[i+2]-z)*(P[j]-x)
    }
    function brick(x,z){
     for(let i=0;i<P.length;i+=9)if(U[i+2]===4){
      const a=edge(i,i+3,x,z),b=edge(i+3,i+6,x,z),c=edge(i+6,i,x,z)
      if(Math.abs(a+b+c)<1e-9)continue
      if(Math.min(a,b,c)>=-1e-6||Math.max(a,b,c)<=1e-6)return true
     }
     return false
    }
    for(const {a,b,dir,half,key} of roads){
     if(degree.get(a)<3||degree.get(b)<3||a.distanceTo(b)>=d.step*.54)continue
     if(!Number.isFinite(half)||!(half>0))continue
     stats.aprons++
     let gap=false
     for(const part of [.392,.46,.5,.54,.608])for(const side of [-.58,0,.58]){
      const v=mix(a,b,part)
      if(!brick(v.x+dir.z*half*side,v.z-dir.x*half*side))gap=true
     }
     if(gap)stats.cracks.push([id,key])
    }
   }
   if(d.sideLinks?.length)stats.links.push({id,x:d.sideLinks[0].x,z:d.sideLinks[0].z})
   function add(a,b,h,type){
    if(!a||!b||a===b||a.distanceTo(b)<.00001)return
    stats.length+=a.distanceTo(b)
    const seg={a,b,h,type}
    for(let x=Math.floor(Math.min(a.x,b.x)-h);x<=Math.max(a.x,b.x)+h;x++)
    for(let z=Math.floor(Math.min(a.z,b.z)-h);z<=Math.max(a.z,b.z)+h;z++){
     const key=x*65536+z
     if(!g.has(key))g.set(key,[])
     g.get(key).push(seg)
    }
   }
   for(const [a,ls] of d._roadAdj)for(const [b,lv,key] of ls)
    if(a.num<b.num&&lv>=2&&!d._ruralHwEdges.has(key))add(renderedAxis(d,a),renderedAxis(d,b),roadHalf(d.step,lv),key)
   for(const [k,path] of d.exits.entries())if(path&&!d.shortcuts?.has(k)){
    stats.joins++
    for(let i=1;i<path.length;i++)add(path[i-1],path[i],roadHalf(d.step,2),'rural'+k+'/'+i)
   }
   // Kerbs can clear both traffic lanes and still wrap around a dead
   // end in the middle of another carriageway. Allow the intentional
   // meeting of adjacent segments and explicit links only.
   const tips=new Map()
   function put(p,q,h){
    let v=tips.get(p)
    if(!v){v={h,other:new Set()};tips.set(p,v)}
    v.h=Math.max(v.h,h);v.other.add(q)
   }
   for(const {a,b,half:h}of d.footways.segments){
    put(a,b,h);put(b,a,h)
   }
   const side=d.sideLinks||[]
   let close=null
   for(const [p,{h,other}] of tips)if(p.num!=null&&p.num>=0&&!side.includes(p)){
    stats.tips++
    const x=Math.floor(p.x),z=Math.floor(p.z)
    for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
     for(const r of g.get(i*65536+j)||[]){
      if(r.a===p||r.b===p||other.has(r.a)||other.has(r.b)||side.includes(r.a)||side.includes(r.b))continue
      if(p.distanceToSquared(r.a)<1e-6||p.distanceToSquared(r.b)<1e-6)continue
      if(r.type.startsWith('rural')){
       const start=d.exits[+r.type.slice(5).split('/')[0]][0]
       if(start.distanceTo(p)<1e-5)continue
      }
      const dist=segPointDist(r.a.x,r.a.z,r.b.x,r.b.z,p.x,p.z),gap=dist-h-r.h
      if(gap>-.012||close&&gap>=close[3])continue
      close=[id,p.num,r.type,+gap.toFixed(3),+p.x.toFixed(2),+p.z.toFixed(2),other.size]
     }
    }
   }
   if(close)stats.strays.push(close)
   let worst=0,problem
   for(let i=0;i<P.length;i+=9){
    if(U[i+2]!==2&&U[i+2]!==3&&U[i+2]!==5)continue
    const h=P[i+1]-.075+(P[i]*P[i]+P[i+2]*P[i+2])/(2*R)-deckLift(d,P[i],P[i+2])
    if(h<StreetGrade.walk-.001||h>StreetGrade.lip+.001)continue
    for(let j=0;j<4;j++){
     const x=j===3?(P[i]+P[i+3]+P[i+6])/3:P[i+j*3],z=j===3?(P[i+2]+P[i+5]+P[i+8])/3:P[i+j*3+2]
     stats.samples++
     let delta=0,entry
     for(const s of g.get(Math.floor(x)*65536+Math.floor(z))||[]){
      const overlap=s.h-segPointDist(s.a.x,s.a.z,s.b.x,s.b.z,x,z)
      if(delta<overlap){entry=s;delta=overlap}
     }
     if(delta<.041)continue
     stats.clips++
     if(delta>.119)stats.hard++
     if(entry.h-delta<.152)stats.blocked++
     if(delta>worst){
      worst=delta
      problem={id,x,z,depth:+delta.toFixed(3),road:entry.type}
     }
    }
   }
   if(problem)stats.worst.push(problem)
   for(const p of d.ps)if(p.k){
    if(p.front&&p.frontA&&p.frontB){
     const a=p.frontA,b=p.frontB,q=p.walkEnd||p.facePoint||p.front
     stats.paths++
     if(p.walkEnd)stats.turned++
     const gap=segPointDist(a.x,a.z,b.x,b.z,q.x,q.z)
     if(!(gap<=d.step*.063))stats.gaps.push([id,p.k,+gap.toFixed(3)])
    }
    if(p.carGate)stats.gates++
    else if(p.parkingHost?.carGate){stats.share++;if(!p.frontA||p.frontA===p.frontB)stats.locks++}
    else stats.missing++
   }
   drop(d)
  }
  stats.worst.sort((a,b)=>b.depth-a.depth);stats.worst.length=Math.min(stats.worst.length,24)
  return stats
 },[+amount,list,+offset])
 console.log(JSON.stringify(stats))
 if(out&&out!=='skip'&&(stats.links.length||stats.worst.length)){
  const cases=stats.links.concat(stats.worst)
  await init(cases[0].id,false)
  for(const p of cases.slice(0,8)){
   await page.evaluate(({x,z,id})=>{
    const c=byId.get(id)
    activate(c);flight=null;center.copy(c.v);zoom=goal=287;dirty=true;tickCity(4)
    const d=district(c)
    d.root.visible=true
    cameraAt(d,V(x,0,z),{z:3460,angle:.11,tilt:.06,anchor:.09})
    tickCity(11)
    for(const t of cache.values())t.born=t.bldBorn=0
   },p)
   await save(p.id+'.png',4)
  }
 }
 assert(stats.samples>0)
 assert.equal(stats.blocked,0)
 assert.equal(stats.missing,0)
 assert.deepEqual(stats.gaps,[])
 assert.deepEqual(stats.cracks,[])
 assert.deepEqual(stats.strays,[])
},{out}).catch(e=>{console.error(e);process.exitCode=1})