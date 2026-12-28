// Exercise the garages that lost their crews when a corner was merged
// or a household used a different underground garage than the fire bay.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(10026)
 const result=await page.evaluate(()=>{
  const saved=s,stats={builds:0,trucks:0,calls:0,relocated:0,errors:[]}
  const reset=()=>{for(const d of cache.values())drop(d)}
  const fixtures=[[117074,197],[3237,382],[3237,222],[10026,158],[86019,510],
   [86019,161],[89096,251],[80114,74],[9009,73],[9009,343]]
  for(const [id,i] of fixtures){
   reset()
   s=E.fresh();s.epoch=175
   const act=(op,n,k)=>{
    const error=E.act(s,'chief',{op,id,n,k})
    if(error)throw Error([id,i,op,error])
   }
   act('claim')
   const t=s.towns[id]
   t.cash=2e6;t.peak=77000
   const check=(ok,why,...args)=>{if(!ok)stats.errors.push([id,i,why,...args])}
   const verify=(alarm,count)=>{
    reset()
    Regional.sync()
    const d=district(byId.get(id)),lot=d.lots[i]
    if(!alarm&&lot.movedFrom!=null)stats.relocated++
    check(lot.k===14&&lot._spotSetback===1,'site',lot.k,lot._spotSetback)
    check(lot.frontA!==lot.frontB&&lotRoadAnchor(d,lot,d._roadAdj)?.edge,'no frontage')
    drain(planFleet(d,t))
    const trucks=d.fleet.vehicles.filter(v=>v.depot===i)
    check(trucks.length===count,'trucks',trucks.length)
    if(alarm){
     const truck=trucks.find(v=>v.bay===alarm.bay)
     check(truck?.address===alarm.lot,'address',alarm.lot,truck?.address)
     stats.calls++
    }else stats.builds++
    for(const v of trucks){
     const [back,out]=v.loops
     const bay=out.pts[0]
     check(bay.retail?.fire&&bay.garage===lot,'wrong door',v.bay)
     check(back.pts.at(-1).distanceTo(bay)<1e-6,'missed stall',v.bay)
     check(out.pts.at(-1).emergency&&out.totalLen>1&&Number.isFinite(out.totalLen),'arrival',v.bay)
     stats.trucks++
    }
   }
   // The small starter layout leaves parcel 73 on the undeveloped
   // edge of 9009. Connect its original address via normal player actions.
   if(id===9009&&i===73&&!E.network(t).access[i]){
    const lots=E.streetGraph(E.groundMap(t)).lots
    act('road',[lots[0][0],lots[i][0]],2)
    act('road',lots[i].slice(0,2),2)
    check(E.network(t).access[i],'road did not reach the site')
   }
   act('build',i,14)
   verify(null,1)
   act('build',i,14)
   act('build',i,14)
   verify(null,2)
   // Draw the address and bay from the simulation, never force a destination.
   for(let j=0;j<160&&t.fire?.station!==i;j++)E.advance(s)
   if(t.fire?.station===i)verify(t.fire,2)
  }
  reset();s=saved;Regional.sync()
  return stats
 })
 console.log(JSON.stringify(result))
 assert.deepEqual(result.errors,[])
 assert.equal(result.builds,20)
 assert.ok(result.calls>0&&result.relocated>0)
},{mobile:process.argv.includes('mobile')}).catch(e=>{console.error(e);process.exitCode=1})
