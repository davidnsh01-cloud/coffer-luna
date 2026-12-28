const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const result=await page.evaluate(()=>{
 const ids=[10026,201026,21016,...Array.from({length:33},(_,i)=>land[(i*673+201)%land.length].id)]
 let joined=0,checked=0,affected=0,fronts=0,miss=[],styles={}
 for(const id of ids){
  const c=byId.get(id),existing=cache.has(id),d=district(c),adj=d._roadAdj
  styles[d.cityStyle]=(styles[d.cityStyle]||0)+1
  const nodes=[...adj.keys()].filter(v=>adj.get(v).length>=2&&adj.get(v).every(([,lv])=>lv>=2))
  let found=false
  for(const [i,v] of nodes.entries())for(const w of nodes.slice(i+1)){
   if(v.distanceTo(w)>=d.step*.205||adj.get(v).some(([p])=>p===w))continue
   // A short two-edge chain already has a connecting street.
   if(adj.get(v).some(([p])=>adj.get(w).some(([q])=>p===q)))continue
   checked++
   if(d.roadCenters.get(v)===d.roadCenters.get(w)){joined++;found=true}
   else miss.push([id,v.num,w.num])
  }
  if(found)affected++
  for(const p of d.ps)if(p.k&&p.front){
   if(!Number.isFinite(p._spotSetback))throw Error('lot '+id)
   fronts++
  }
  if(!d.pavement.geometry.attributes.position.array.every(Number.isFinite))throw Error('pavement '+id)
  if(!existing)drop(d)
 }
 return {cities:ids.length,styles,affected,checked,joined,fronts,miss}
 })
 console.log(JSON.stringify(result))
 assert.equal(result.miss.length,0)
 assert.ok(result.joined>=3)
 }finally{await browser.close()}
})()
