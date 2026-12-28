const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const result=await page.evaluate(()=>{
 const riverIds=[38227,89094,89088,89095,201188,67077,195025]
 let maxError=0,wetSamples=0,gaps=0,bridges=0
 for(const id of riverIds){
  const c=byId.get(id),d=district(c),next=district(c.down)
  const a=d.mouth.geometry.attributes.position,b=next.mouth.geometry.attributes.position
  if(c.river.source){
   const colors=d.mouth.geometry.attributes.color
   if(a.count<=48*24)throw Error('Missing spring pool '+id)
   for(let i=0;i<72;i++)if(colors.getW(i)!==1)throw Error('Transparent source '+id)
  }
  // The final six vertices per strip share the same world seam in both local frames.
  for(let j=0;j<4;j++)for(const [last,first] of [[2,0],[5,1]]){
   const u=V().fromBufferAttribute(a,47*24+j*6+last).applyMatrix4(d.root.matrix)
   const v=V().fromBufferAttribute(b,j*6+first).applyMatrix4(next.root.matrix)
   maxError=Math.max(maxError,u.distanceTo(v))
  }
  bridges+=d.bridges.length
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
 }
 return {rivers:riverIds.length,maxError,bridges,wetSamples,gaps}
 })
 console.log(result)
 assert.ok(result.maxError<.001&&result.wetSamples>0&&result.gaps===0)
 }finally{await browser.close()}
})()
