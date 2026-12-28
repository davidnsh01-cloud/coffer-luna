// One municipality's small airfield may use a neighbouring district.
// A claim, construction or a second airport must not produce two strips.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(10026)
 const data=await page.evaluate(()=>{
  const before=s
  const report=[]
  for(const c of land.slice().sort((a,b)=>E.capacity(a.id)-E.capacity(b.id)).slice(0,30)){
   for(const d of cache.values())drop(d)
   s=E.fresh();s.epoch=175
   const t=s.towns[c.id]=E.councilTown(s,c.id),net=E.network(t)
   const k=t.lots.findIndex(([b],i)=>!b&&net.access[i]&&!t.sites?.[i]&&!t.fields?.[i]&&!t.zones?.[i])
   if(k<0)continue
   t.lots[k]=[26,2]
   // Larger districts can now fit even a compact strip. Exercise the
   // reservation path deterministically for a council with a local
   // siting restriction. Survey every candidate host without changes.
   const survey=Airfield.survey
   Airfield.survey=(d,...args)=>d.c!==c&&survey(d,...args)
   function field(){
    Regional.sync()
    district(c)
    const here=Regional.airport(c.id).c,d=district(here)
    if(!d.airport||d.airport.station.id!==c.id)throw Error('missing strip for '+c.id)
    return here
   }
   const first=field()
   if(first===c)throw Error('Did not book a neighbouring district')
   const station=Regional.airport(c.id).field
   const firstKey=station.key
   for(const d of cache.values())drop(d)
   if(first!==field())throw Error('airfield disappeared on tile reload')
   s.towns[first.id]=E.councilTown(s,first.id)
   const after=field()
   const retained=!!cache.get(first.id)?.airport
   const restored=s
   s=E.fresh();Regional.sync()
   s=JSON.parse(JSON.stringify(restored))
   const again=field()
   report.push({origin:c.id,first:first.id,after:after.id,reloaded:again.id,retained,sameStation:firstKey===Regional.airport(c.id).field.key})
   Airfield.survey=survey
   if(report.length>=4)break
  }
  s=before;Regional.sync()
  return report
 })
 console.log(JSON.stringify(data))
 assert.equal(data.length,4)
 for(const v of data){
  assert.notEqual(v.first,v.after)
  assert.equal(v.after,v.reloaded)
  assert.equal(v.retained,false)
  assert.ok(v.sameStation)
 }
},{mobile:process.argv[2]==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
