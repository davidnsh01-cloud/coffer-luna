const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const result=await page.evaluate(()=>{

 const rivers=land.filter(c=>c.river)
 const ids=[209043,...rivers.filter(c=>c.river.mouth).slice(0,10).map(c=>c.id),...rivers.filter(c=>!c.river.mouth).slice(0,18).map(c=>c.id)]
 let hits=[],small=[],n=0,bridges=0
 for(const id of ids){
  const d=district(byId.get(id))
  bridges+=d.bridges.length
  for(const [i,p] of d.ps.entries())if(p.k&&p._spot){
   const q=p._spot,r=d.step*plotScale(p.k)*p._spotSetback
   n++
   const yaw=Math.atan2(p.facePoint.x-q.x,p.facePoint.z-q.z)
   let gap=Infinity
   for(const a of [-1,0,1])for(const b of [-1,0,1])gap=Math.min(gap,waterGap(d,q.x+r*(a*Math.cos(yaw)+b*Math.sin(yaw)),q.z+r*(b*Math.cos(yaw)-a*Math.sin(yaw))))
   if(gap<0)hits.push([id,i,p.k,+gap.toFixed(2)])
   if(p._spotSetback<.35)small.push([id,i,p.k,+p._spotSetback.toFixed(2)])
  }
 }
 return {n,bridges,hits:hits.slice(0,12),collisions:hits.length,small:small.slice(0,8),tiny:small.length}
 })
 console.log(JSON.stringify(result));assert.ok(result.n>0&&result.bridges>0);assert.equal(result.collisions,0)
 }finally{await browser.close()}
})()
