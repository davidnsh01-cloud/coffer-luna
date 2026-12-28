const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const stats=await page.evaluate(()=>{
  let farms=0,planted=0,segments=0,bad=0,area=0
  const ids=new Set([86019,154059,13030,21016,55036,...land.filter(c=>c.river).slice(0,25).map(c=>c.id)])
  for(const id of ids){
   const d=district(byId.get(id))
   for(const p of d.ps)if(p.k===2){
    const a=p._spot,f=p.facePoint.clone().sub(a).normalize()
    const size=d.step*plotScale(2)*p._spotSetback
    const rows=farmRowPlan(d,p,a,Math.atan2(f.x,f.z),size,size*1.08)
    farms++
    if(rows.length)planted++
    for(const row of rows){
     segments++
     area+=row.n*.2*.278
     for(let j=0;j<=row.n;j++)for(const side of [-1,1]){
      const q=a.clone().addScaledVector(f,size*(row.z+.2*j-.1*row.n)).addScaledVector(V(f.z,0,-f.x),size*(row.x+.139*side))
      if(!insideLot(p,q)||!d.clearSpace(q.x,q.z,0)||!Number.isFinite(row.y+row.tilt))bad++
     }
    }
   }
   drop(d)
  }
  return {cities:ids.size,farms,planted,segments,bad,meanExtraArea:area/farms}
 })
 console.log(stats)
 assert.equal(stats.bad,0)
 assert.ok(stats.planted>stats.farms*.8)
 }finally{await browser.close()}
})()
