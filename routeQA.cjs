const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const result=await page.evaluate(()=>{
 const pick=(xs,n)=>Array.from({length:n},(_,i)=>xs[Math.floor(i*xs.length/n)].id)
 const ids=new Set([89094,89096,148000,38227,0,10026,178074,39011,...pick(land.filter(c=>c.river),80),...pick(land.filter(c=>lakeIndex(c)>=0),60),...pick(land,60)])
 let total={dry:0,raised:0,passes:0,minGap:Infinity,cities:0,traffic:0,bridges:0,sites:0,wetSamples:0,gaps:0,samples:0,off:0,opp:0},errors=[]
 for(const id of ids){
 const existing=cache.has(id),d=district(byId.get(id))
 if(!d.fleet)drain(planFleet(d,townOf(id)))
 for(const g of d.rampGates){
  // A shared channel can cross the same border as the road. In that
  // case the gate is on deck level, including the entire shoulder.
  total[g.raised?'raised':'dry']++
  const expect=g.raised?.32:0
  for(let i=0;i<24;i++){
   const theta=i*Math.PI/12
   const level=deckLift(d,g.x+g.radius*Math.cos(theta),g.z+g.radius*Math.sin(theta))
   if(Math.abs(level-expect)>1e-6)throw Error('Boundary height '+[id,expect,level])
  }
 }
 if(id===89096&&!d.rampGates.length)throw Error('Missing approach regression case')
 if(d.bridges.length&&!d.bridgeShade)throw Error('Missing deck shadow '+id)
 for(const [a,links] of d._roadAdj)for(const [b,lv,key] of links){
  if(lv<2||a.num>=b.num||a.distanceTo(b)<1.5)continue
  const streets={[key]:lv}
  const f=sidewalk(buildPathMeta([a,b],streets),d.step,1)
  const r=sidewalk(buildPathMeta([b,a],streets),d.step,-1)
  const x=sidewalkPoint(f,f.length/2),y=sidewalkPoint(r,r.length/2)
  const gap=Math.hypot(x.x-y.x,x.z-y.z)
  if(!(gap>.143))throw Error('Passing clearance '+id+' '+gap)
  total.minGap=Math.min(total.minGap,gap);total.passes++
 }
 let wetSamples=0,gaps=0
 const road=(a,b)=>{
   if(a===b||a.distanceTo(b)<1e-6)return
   const n=Math.ceil(a.distanceTo(b)/.13)
   for(let j=0;j<=n;j++){
    const p=mix(a,b,j/n)
    if(!Number.isFinite(p.x+p.z))throw Error("Invalid road sample")
    if(waterGap(d,p.x,p.z)>0)continue
    wetSamples++
    if(!d.bridges.some(([u,v])=>segPointDist(u.x,u.z,v.x,v.z,p.x,p.z)<.014))gaps++
   }
  }
  for(const [v,links] of d._roadAdj)for(const [u] of links)if(u.num>v.num)road(d.roadCenters.get(v),d.roadCenters.get(u))
  for(const path of d.exits)if(path)for(let i=1;i<path.length;i++)road(path[i-1],path[i])
 const segments=[]
for(const [a,links] of d._roadAdj)for(const [b,lv] of links)if(a.num<b.num){
const u=d.roadCenters.get(a),v=d.roadCenters.get(b)
if(u!==v)segments.push([u,v,roadHalf(d.step,lv)])
}
let samples=0,opp=0,off=0,worst=0,rows=[]
for(const v of d.fleet.vehicles)for(const m of v.loops)for(let s=.05;s<m.totalLen;s+=.07){
let sp=samplePath(m,s)
if(sp.drive)continue
let p=lanePose({...v,meta:m},d,s).local,t=laneSample(d,m,s),a=laneSample(d,m,s-.07),b=laneSample(d,m,s+.07)
let margin=Math.min(...segments.map(([u,w,h])=>segPointDist(u.x,u.z,w.x,w.z,p.x,p.z)-h))
let lateral=(p.z-t.z)*(b.x-a.x)-(p.x-t.x)*(b.z-a.z)
samples++
if(!Number.isFinite(lateral+margin+v.w))throw Error("Invalid pose "+id)
if(lateral<-.00001){
 opp++
 if(rows.length<3)rows.push([v.identity,s,'opposite',lateral,t.x,t.z,p.x,p.z,sp.segIdx,
  m.pts.slice(Math.max(0,sp.segIdx-1),sp.segIdx+3).map(q=>{
   const r=renderedAxis(d,q)
   return [q.num,r.x,r.z,d.markedBends?.get(r)]
  })])
}
if(margin+v.w/2>.002){off++;worst=Math.max(worst,margin+v.w/2);if(rows.length<3)rows.push([v.identity,s,t.x,t.z,margin])}
}

 total.cities++;if(samples)total.traffic++;if(d.bridges.length)total.sites++
 total.bridges+=d.bridges.length
 for(const [k,v] of Object.entries({wetSamples,gaps,samples,off,opp}))total[k]+=v
 if(off||opp||gaps)errors.push({id,gaps,off,opp,worst,rows:rows.slice(0,1)})
 if(!existing)drop(d)
 }
 // The river fitter steers the natural seams away from road
 // crossings. Also force a confluence *after* the unmodified sample,
 // and verify the full width from both districts at the same border.
 const up=byId.get(89094),down=up.down
 const joint=globalPoint(up,sharedGate(up,up.near.indexOf(down)))
 riverSeams.set(up.id,joint)
 for(const c of [up,down]){
  if(cache.has(c.id))drop(cache.get(c.id))
  const d=district(c),point=localPoint(c,joint)
  const g=d.rampGates.find(p=>p.raised&&Math.hypot(p.x-point.x,p.z-point.z)<.01)
  if(!g)throw Error('Missing shared deck at '+c.id)
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12
   const level=deckLift(d,g.x+g.radius*Math.cos(a),g.z+g.radius*Math.sin(a))
   if(Math.abs(level-.32)>1e-6)throw Error('Bridge footway at '+c.id+' / '+level)
  }
  total.sharedFixture=(total.sharedFixture||0)+1
  drop(d)
 }
 return {total,errors}
 })
 console.log(JSON.stringify(result))
 const t=result.total
 assert.ok(t.dry>0&&t.sharedFixture===2)
 assert.ok(t.traffic>100&&t.wetSamples>0&&!result.errors.length)
 }finally{await browser.close()}
})()
