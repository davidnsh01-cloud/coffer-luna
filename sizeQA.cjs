const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const result=await page.evaluate(extra=>{


 const rows=[];let flipped=0,invalid=0
 for(const id of new Set([10026,21016,201026,55036,209043,0,154059,109014,86074,13030,...land.filter(c=>c.river).slice(0,15).map(c=>c.id),...Array.from({length:extra},(_,i)=>land[(i*223+17)%land.length].id)])){
  const d=district(byId.get(id))
  for(const p of d.ps){
   let bad=false
   for(let j=0;j<p.cell.length;j++){
    const a=p.cell[j],b=p.cell[(j+1)%p.cell.length],c=p.cell[(j+2)%p.cell.length]
    if((b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x)<-1e-6)bad=true
   }
   if(bad)flipped++
   if(!insideLot(p,p.v))invalid++
  }
  for(const [i,p] of d.ps.entries())if(p.k){
   const errors=[],unit=p.facePoint.clone().sub(p._spot).normalize()
   if(townOf(id).lots[i][0]!==p.k)errors.push('type')
   for(const a of [-1,1])for(const b of [-1,1]){
    const corner=p._spot.clone().addScaledVector(unit,a*.24*d.step).addScaledVector(V(unit.z,0,-unit.x),b*.24*d.step)
    if(!insideLot(p,corner))errors.push('corner')
   }
   if(p.movedFrom!=null){
    if(!p.front||!d._roadAdj.has(p.gate))errors.push('gate')
    for(let j=0;j<=10;j++){
     const v=mix(p._spot,p.front,j/10)
     if(!shoreClear(d,v.x,v.z,d.step*.07))errors.push('wet')
    }
   }
   rows.push({id,i,k:p.k,errors,moved:p.movedFrom,step:d.step,size:plotScale(p.k)*p._spotSetback,style:E.layout(id),gap:waterGap(d,p._spot.x,p._spot.z),edges:p.cell.map((x,j)=>+x.distanceTo(p.cell[(j+1)%p.cell.length]).toFixed(2))})
  }
  drop(d)
 }
 return {rows,flipped,invalid}
 },Number(process.argv[3]||0))
 const {rows,flipped,invalid}=result
 if(process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify(rows))
 const common=rows.filter(p=>Math.abs(p.size-.24)<1e-6).length
 const small=rows.filter(p=>p.size<.2).length
 console.log({count:rows.length,common,small,flipped,invalid})
 assert.equal(flipped,0)
 assert.equal(invalid,0)
 assert.ok(rows.every(p=>p.size>0 && p.size<=.240001))
 const bad=rows.filter(p=>p.errors.length||p.size<.24)
 console.log({cities:new Set(rows.map(p=>p.id)).size,moved:rows.filter(p=>p.moved!=null).length,bad:bad.length},bad.slice(0,6).map(p=>[p.id,p.i,p.errors,p.size]))
 assert.equal(bad.length,0)
 }finally{await browser.close()}
})()
