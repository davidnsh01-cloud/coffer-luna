// Test pedestrian directions with the real layouts, parked player car,
// doors and bridges. No transient traffic is injected into these routes.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const full=process.argv.includes('--full')
const ids=[1031,164044,10026,47084,89078,55060,72078,125140,89083,89095,164070,84009,77018,200083,148080,184028,38227,89094,190223,200017,6104,22078,31041,39152,43052,164003,164016,192049,209061,209130,1025,1045,1056,117074,3237,86019,1131,7001,1040,123004]
const bridges={164070:[15],6104:[27],164016:[2,5,11,12,13]}
run(async({page,init})=>{
 await init(1031,false,13)
 const totals={towns:0},issues=[]
 for(const id of full?ids:Object.keys(bridges).map(Number)){
  const row=await page.evaluate(({id,cross})=>{
   const c=byId.get(id),known=cache.has(id),d=streetEdgeTile(c,true)
   const district=streetDistrict(d),slot=district.start()
   if(!slot)throw Error('No spawn '+id)
   const l={id,d,district,ready:true,driving:false,elapsed:1,...slot}
   const stats={places:0,entrances:0,checked:0,river:0,steps:0}
   const bad=[]
   for(const {i,k} of district.sites){
    l.player={...slot.player}
    const pin={q:{id,kind:'pin',i},v:d.lots[i].v}
    let n=0,g
    do{
     l.elapsed+=.033
     Wayfinder.advance(l,pin,()=>{throw Error('Expected walking mode')},0,false)
     n++;g=l.guidance
    }while(n<1700&&g.work)
    stats.places++
    if(!g.path&&!g.active&&g.title!=='К двери'){
     bad.push({i,k,why:g.title})
     continue
    }
    let a=slot.player,onDeck=false
    for(const b of g.path||[]){
     const count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/StreetUnits.local(.20)))
     for(let j=1;j<=count;j++){
      const x=a.x+(b.x-a.x)*j/count,z=a.z+(b.z-a.z)*j/count
      if(!district.standingSpace(x,z,slot.car)){bad.push({i,k,x,z,why:'clearance'});break}
      if(waterGap(d,x,z)<0&&district.contact(x,z).kind==='curb')onDeck=true
      stats.steps++
     }
     stats.checked++
     a=b
    }
    if(cross?.includes(i)){
     if(!onDeck)bad.push({i,k,why:'missed bridge sidewalk'})
     stats.river++
    }
    if(g.door){
     const p=l.player={...a,yaw:Math.atan2(g.marker.x-a.x,g.marker.z-a.z)}
     if(Rooms.near(l)?.index!==i)bad.push({i,k,why:'door',x:p.x,z:p.z})
     stats.entrances++
    }
   }
   if(!known)drop(d)
   return {stats,bad}
  },{id,cross:bridges[id]})
  if(row.bad.length)console.log('City',id,row.bad.slice(0,8))
  issues.push(...row.bad)
  for(const [k,n] of Object.entries(row.stats))totals[k]=(totals[k]||0)+n
  totals.towns++
 }
 console.log('Walking routes',totals,'issues',issues.length)
 assert.ok(totals.places>100&&totals.entrances>80&&totals.river===7)
 assert.equal(issues.length,0)
},{game:process.argv.find(x=>/\.html$/i.test(x))||'Selene.html'}).catch(e=>{console.error(e);process.exitCode=1})
