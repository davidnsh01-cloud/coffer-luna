// In-world complement to metricScaleQA. Sample the rendered town with
// the player collider on the stairs and the actual terrain beyond the toe.
// No game saves are opened. Pass an optional release HTML and city IDs.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const game=process.argv[2]&&process.argv[2]!=='-'?process.argv[2]:'Selene.html'
const requested=process.argv.slice(3).map(Number)
const ids=requested.length?requested:[21037,10026,3000,49030,55060,86019,13030,76076,95045,10027]
function inspect(){
 auto=false
 const d=current(),M=StreetUnits.metres
 d.born=d.bldBorn=0
 StreetPlay.open()
 tickCity(9,1000/60,0)
 const district=StreetPlay.state.district
 const row={city:d.c.id,sites:0,steps:0,samples:0,footings:0,maxError:0,minRise:Infinity,maxRise:-Infinity,issues:[]}
 d.lots.forEach((lot,index)=>{
  const b=lot.stoop
  if(!b)return
  row.sites++
  row.steps+=b.steps.length
  const side=V(b.f.z,0,-b.f.x)
  const at=(s,x)=>b.origin.clone().addScaledVector(b.f,s/M).addScaledVector(side,x/M)
  const issue=(reason,...detail)=>row.issues.push([index,lot.k,reason,...detail])
  for(const x of [0,-.16,.16]){
   for(const step of b.steps){
    const c=at((step.from+step.to)*.5,x)
    const hit=district.contact(c.x,c.z),error=Math.abs(hit.y-step.y)*M
    row.samples++
    row.maxError=Math.max(row.maxError,error)
    if(!(error<=.012))issue('surface',x,error)
    if(district.walls(c.x,c.z,.227/M))issue('blocked',x,step.to)
   }
   const toe=at(b.reach+.042,x),foot=b.steps.at(-1),hit=district.contact(toe.x,toe.z)
   const rise=(foot.y-hit.y)*M
   row.footings++
   row.minRise=Math.min(row.minRise,rise)
   row.maxRise=Math.max(row.maxRise,rise)
   if(!(foot.bottom<=hit.y+.0005&&rise>.02&&rise<=.19))issue('footing',x,rise,(foot.bottom-hit.y)*M,hit.kind)
  }
 })
 return row
}
run(async({page,init})=>{
 const total={towns:0,sites:0,steps:0,samples:0,footings:0,issues:[]}
 for(const id of ids){
  assert.ok(Number.isInteger(id)&&id>=0)
  if(total.towns){
   await page.reload()
   await page.waitForSelector('nav svg',{state:'attached',timeout:70000})
  }
  await init(id,true,14)
  const row=await page.evaluate(inspect)
  console.log(JSON.stringify(row,(_,v)=>typeof v==='number'?+v.toFixed(5):v))
  assert.equal(row.city,id)
  assert.ok(row.sites>0&&row.steps>=row.sites&&row.samples===3*row.steps)
  for(const k of ['sites','steps','samples','footings'])total[k]+=row[k]
  total.towns++
  total.issues.push(...row.issues.map(issue=>[id,...issue]))
 }
 console.log(JSON.stringify(total))
 assert.deepEqual(total.issues,[])
},{game,width:900,height:600}).catch(e=>{console.error(e);process.exitCode=1})
