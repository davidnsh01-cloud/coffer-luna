const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const result=await page.evaluate(()=>{


 const rivers=land.filter(c=>c.river),examples=[],ids=new Set([154059,209043])
 for(let i=0;i<159;i++)ids.add(rivers[Math.floor(i*rivers.length/159)].id)
 const stats=[];let bridges=0,cities=0,hits=0,n=0,invalid=0
 for(const id of ids){
  const had=cache.has(id),d=district(byId.get(id))
  let along=0,wet=0,junction=0
  for(const [a,b] of d.bridges){
   const len=a.distanceTo(b),n=Math.ceil(len/.25)
   for(let j=0;j<n;j++){
    const v=mix(a,b,(j+.5)/n)
    if(waterGap(d,v.x,v.z)>=0)continue
    let best=Infinity,cos=0
    for(const {a:u,dx,dz} of d.waterSegments||[]){
     const dist=segPointDist(u.x,u.z,u.x+dx,u.z+dz,v.x,v.z)
     if(dist<best){best=dist;cos=Math.abs((b.x-a.x)*dx+(b.z-a.z)*dz)/(len*Math.hypot(dx,dz))}
    }
    wet+=len/n;if(cos>.866)along+=len/n
   }
  }
  for(const [u,links] of d._roadAdj)if(links.length>=3){
   const v=d.roadCenters.get(u)||u
   if(waterGap(d,v.x,v.z)<0)junction++
  }
  stats.push({id,name:title(id),along,wet,junction,bridges:d.bridges.length})
  bridges+=d.bridges.length
  if(d.bridges.length)cities++
  for(const [a,b] of d.bridges)if(!(a.distanceTo(b)>0)||!Number.isFinite(a.x+b.z))invalid++
  for(const [v,links] of d._roadAdj){
   if(links.length<2)continue
   const p=d.roadCenters.get(v)||v
   const dot=links.length>2?0:links[0][0].clone().sub(v).normalize().dot(links[1][0].clone().sub(v).normalize())
   if(dot<-.65)continue
   const dist=Math.min(...d.bridges.map(([a,b])=>segPointDist(a.x,a.z,b.x,b.z,p.x,p.z)))
   if(dist<1.3)examples.push({id,title:title(id),degree:links.length,x:p.x,z:p.z,dist,gap:waterGap(d,p.x,p.z)})
  }
  for(const p of d.ps)if(p.k&&p._spot){
   n++
   if(waterGap(d,p._spot.x,p._spot.z)<Math.SQRT2*d.step*plotScale(p.k)*p._spotSetback)hits++
  }
  if(!had){dispose(d.root);cache.delete(id)}
 }
 return {stats,coast:land.filter(c=>title(c.id).startsWith('Амурград')).map(c=>[c.id,title(c.id)]),total:ids.size,bridges,cities,hits,n,invalid,examples:examples.sort((a,b)=>a.gap-b.gap)}
 })
 require('fs').writeFileSync(process.argv[2],JSON.stringify(result))
 console.log({total:result.total,hits:result.hits,invalid:result.invalid,first:result.stats[0],along:result.stats.reduce((v,p)=>v+p.along,0),junctions:result.stats.reduce((v,p)=>v+p.junction,0)})
 assert.equal(result.invalid,0)
 assert.equal(result.hits,0)
 assert.equal(result.stats[0].along,0)
 assert.equal(result.stats[0].junction,0)
 assert.equal(result.stats.reduce((v,p)=>v+p.junction,0),0)
 }finally{await browser.close()}
})()
