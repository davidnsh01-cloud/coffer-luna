// Verify the generated bridge spans, not a separate road approximation.
// --all covers every district eligible for a river or lake. Optional
// positions refer to that filtered list, so batches can run independently.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const all=process.argv[2]==='--all'
const start=+(process.argv[3]||0),limit=+(process.argv[4]||1e6)
run(async({page,init})=>{
 await init(89083,false,13)
 const ids=all?await page.evaluate(()=>land.filter(c=>c.river||c.hasLake).map(c=>c.id)):
  [89083,89078,89095,164070,84009,77018,200083,148080,184028,38227,89094,190223,200017,6104,22078,31041,39152,43052,164003,164016,164044,192049,209061,209130]
 const totals={towns:0,spans:0,posts:0,segments:0,checks:0,lanes:0,faults:0}
 assert(Number.isInteger(start)&&Number.isInteger(limit)&&start>=0&&limit>0&&start<ids.length)
 const end=Math.min(ids.length,start+limit)
 console.log('SELECT',ids.length,start,end)
 for(let i=start;i<end;i+=80){
  const group=await page.evaluate(ids=>{
   const counts={towns:0,spans:0,posts:0,segments:0,checks:0,lanes:0,faults:0},issues=[]
   for(const id of ids){
    const c=byId.get(id),known=cache.has(id),d=district(c),guards=d.bridgeGuards
    counts.towns++
    const mark=(reason,...detail)=>{
     if(!issues.some(f=>f[0]===id&&f[1]===reason))issues.push([id,reason,...detail])
    }
    if(!guards)throw Error('Missing bridge geometry '+id)
    counts.spans+=d.bridges.length
    if(guards.length){
     const test=streetDistrict(d),lanes=[]
     // Use the painted rural carriageway and active paved city axes.
     for(const [j,tail] of d.exits.entries())if(tail)
      for(let k=1;k<tail.length;k++)lanes.push([tail[k-1],tail[k],.16,'exit'+j])
     for(const r of d.footways?.segments||[])if(!r.key.startsWith('exit'))
      lanes.push([r.a,r.b,Math.min(.16,r.half*.48),r.key])
     for(const g of guards){
      const {x,z,w,h,ux,uz}=g
      if(w===h)counts.posts++;else counts.segments++
      if(!(w>0&&h>0&&Math.abs(Math.hypot(ux,uz)-1)<1e-5))mark('size',g)
      const yaw=Math.atan2(ux,uz),steps=Math.max(1,Math.ceil(h*2/.14))
      for(let k=0;k<steps;k++){
       const a=((2*k+1)/steps-1)*h,px=x+a*ux,pz=z+a*uz
       counts.checks++
       if(!test.walls(px,pz,.018)||test.foot(px,pz)||test.wheel(px,pz,yaw))
        mark('open',g,k)
      }
      // Bound the travelled strip by both wheel tracks and the car's
      // half-width. A separating axis in either basis means a clear lane.
      const ex=Math.abs(ux)*h+Math.abs(uz)*w,ez=Math.abs(uz)*h+Math.abs(ux)*w
      for(const [a,b,r,key]of lanes){
       const half=r+.084
       if(Math.min(a.x,b.x)-x>ex+half||x-Math.max(a.x,b.x)>ex+half||
          Math.min(a.z,b.z)-z>ez+half||z-Math.max(a.z,b.z)>ez+half)continue
       const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)
       if(l<.02)continue
       counts.lanes++
       const u=dx/l,v=dz/l,p=x-a.x-dx*.5,q=z-a.z-dz*.5
       const co=Math.abs(u*ux+v*uz),si=Math.abs(u*uz-v*ux)
       if(Math.abs(p*u+q*v)>=l*.5+h*co+w*si||Math.abs(p*v-q*u)>=half+h*si+w*co||
          Math.abs(p*ux+q*uz)>=h+l*.5*co+half*si||Math.abs(p*uz-q*ux)>=w+l*.5*si+half*co)continue
       mark('lane',key,Math.abs(p*v-q*u)-h*si-w*co,half,g)
      }
     }
    }
    if(!known)drop(d)
   }
   counts.faults=issues.length
   return {counts,issues}
  },ids.slice(i,Math.min(i+80,end)))
  for(const k of Object.keys(totals))totals[k]+=group.counts[k]
  for(const fault of group.issues)console.log('FAULT',JSON.stringify(fault))
  console.log('GUARDS',start+totals.towns,JSON.stringify(totals))
 }
 assert.equal(totals.towns,end-start)
 assert.equal(totals.faults,0)
 if(!all)assert(totals.checks>500&&totals.posts>20&&totals.lanes>10)
},{width:736,height:414}).catch(e=>{console.error(e);process.exitCode=1})
