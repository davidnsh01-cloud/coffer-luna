// Deterministic small survey, including both hemispheres and polar towns.
// Use actual road and terrain data. Live buildings and moving actors are
// covered separately by the end-to-end shoreTripQA test.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(89083,false,13)
 const result=await page.evaluate(n=>{
  const ids=new Set([89083,10037,38227,125146])
  for(const f of [c=>c.river&&!c.snow,c=>c.hasLake&&!c.snow,c=>c.snow&&(c.river||c.hasLake)]){
   const ready=land.filter(f)
   for(let i=0;i<n;i++)ids.add(ready[Math.floor((i+.33)*ready.length/n)].id)
  }
  const failures=[],sample=[]
  for(const id of ids){
   const known=cache.has(id),tile=district(byId.get(id))
   try{
    const d=streetDistrict(tile),home=d.start()
    if(!home){failures.push([id,'spawn']);continue}
    const begin=performance.now(),iter=ShoreTrip.walk(tile,d,home.player,home.car)
    let c=0,step
    do{c++;step=iter.next()}while(!step.done&&c<1200)
    const ms=Math.round(performance.now()-begin)
    const path=step.value
    if(!path?.length){failures.push([id,'path',c,!!tile.lake,!!tile.channel]);continue}
    const pos=path.at(-1),gap=waterGap(tile,pos.x,pos.z,.55)
    if(gap<.13||gap>.321||!d.walkable(pos.x,pos.z,home.car))failures.push([id,'dry end',gap])
    let length=0
    for(let i=1;i<path.length;i++){
     if(!ShoreTrip.clear(d,path[i-1],path[i],home.car))failures.push([id,'segment',i])
     length+=Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z)
    }
    const t={id,goal:pos}
    if(home.car)ShoreTrip.update({id,d:tile,district:d,car:home.car,driving:true,elapsed:1,shore:t})
    if(t.pull){
     const slot=t.path.at(-1),{x,z,yaw}=slot
     const door=StreetUnits.car.w/2+StreetUnits.local(1.03)
     if(![-door,door].some(n=>d.foot(x+Math.cos(yaw)*n,z-Math.sin(yaw)*n,slot)))
      failures.push([id,'blocked doors'])
     if(!d.inside(x,z)||!d.wheel(x,z,yaw)||d.onCrossing(x,z)||waterGap(tile,x,z,.5)<.46)
      failures.push([id,'unsafe suggested stop'])
    }
    if(id===194064&&(t.pull||t.path||t.label!=='Дальше пешком'))
     failures.push([id,'car starts beside the bank',t.label])
    sample.push({id,lake:!!tile.lake,snow:!!tile.c.snow,m:Math.round(length*StreetUnits.metres),c,ms,road:!!t.path,parking:!!t.pull,walkOnly:!t.path&&t.label==='Дальше пешком'})
   }finally{if(!known)drop(tile)}
  }
  return {sample,failures}
 },Number(process.argv[2]||8))
 const {sample,failures}=result
 console.log('Water walks',sample.length,'lakes',sample.filter(a=>a.lake).length,'snow',sample.filter(a=>a.snow).length,'with driving leg',sample.filter(a=>a.road).length,'with suggested stop',sample.filter(a=>a.parking).length)
 assert(sample.some(a=>a.parking))
 console.log('Walk from parked car',sample.filter(a=>a.walkOnly).map(a=>a.id))
 console.log('Max expansions',8*Math.max(...sample.map(a=>a.c)),'slowest',sample.sort((a,b)=>b.ms-a.ms).slice(0,2),'metres',Math.min(...sample.map(a=>a.m)),Math.max(...sample.map(a=>a.m)))
 console.log('Faults',JSON.stringify(failures))
 assert.deepEqual(failures,[])
},{mobile:true,width:810,height:388}).catch(e=>{console.error(e);process.exitCode=1})
