// Rebuilding a town may free one building's plot for a new one. A guest
// at the old cafe must not be inherited by the new police parking bay.
const assert=require('node:assert/strict')
const run=require('./transitHarness.cjs')
run(async({init,page})=>{
 await init(10026)
 const result=await page.evaluate(async()=>{
  const d0=current(),index=27
  const source=d0.ps.findIndex(p=>p.movedFrom===index&&p.k===5)
  if(source<0)throw Error('Expected displaced cafe at lot '+index)
  const old=d0.ps[source]._spot.clone()
  const affected=d0.fleet.people.filter(p=>p.visible&&p.v.distanceTo(old)<.86).map(p=>p.personKey)
  cur().cash=2e6;cur().peak=78000
  for(let j=0;j<4;j++)if(!await act('build',index,32))throw Error('Cannot upgrade police station')
  const d=current()
  if(!d.buildings)buildModels(d)
  if(!d.fleet)drain(planFleet(d,cur()))
  bindFleet(d)
  const f=d.fleet,car=f.vehicles.find(v=>v.site===index&&v.station===32)
  const point=d.ps[index].patrol?.stall
  if(!car?.visitPose||!point)throw Error('No car on new apron')
  const data={source,moved:d.ps[source]._spot.distanceTo(old),guests:affected.length,
   found:f.people.filter(p=>affected.includes(p.personKey)).length,overlap:0,street:null}
  zoom=goal=1410;tickCity(2)
  for(let j=0;j<432;j++){
   if(car.visitPose)for(const p of f.people){
    if(p.visible&&Math.hypot(p.v.x-point.x,p.v.z-point.z)<.132)data.overlap++
   }
   if(car.pose&&car.s>1.25){data.street=j/24;break}
   rate=1;animatePeople(1/24)
  }
  return data
 })
 console.log(JSON.stringify(result))
 assert(result.guests>0&&result.moved>1)
 assert.equal(result.found,result.guests)
 assert.equal(result.overlap,0)
 assert(result.street>4&&result.street<18)
}).catch(e=>{console.error(e);process.exitCode=1})
