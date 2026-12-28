// Same survey lot, ordinary builder, local sunlight and visitors.
const run=require('./transitHarness.cjs')
const [out,id='10026',idx='55',cases='6.1,30.3,31.4',game]=process.argv.slice(2)
run(async({page,init,save})=>{
 await init(+id)
 for(let option of cases.split(',')){
  const [k,l]=option.split('.').map(Number)
  const a=await page.evaluate(([i,k,l])=>{
   const town=cur()
   town.lots[i]=[k,l]
   rebuild()
   const d=current(),lot=d.ps[i],v=lot._spot||lot.v
   if(!d.buildings)buildModels(d)
   if(!d.fleet)drain(planFleet(d,town))
   bindFleet(d)
   const aim=lot.facePoint.clone().sub(v).normalize()
   cameraAt(d,v,{angle:.44,aim,z:2380,tilt:.245,anchor:.21})
   for(let m=0;m<72;m++){
    const h=solarHour(center)
    if(h>=15.35&&h<15.7)break
    s.solarSeconds+=8;updateSun()
   }
   if(d.fleet)for(const p of d.fleet.people){
    p.lastSeen=simTime
   }
   tickCity(6)
   return [d.c.id,i,lot.k,lot.h,cafeStyle(d.c),lot.green?.area,lot.green?.radius.slice(0,3)]
  },[+idx,k,l])
  console.log(a)
  const key=[id,idx,k,l].join('-')
  await save(key+'.jpg',3)
  if(l===4||k===30){
   await page.evaluate(()=>captureTime(true))
   await save(key+'-night.jpg',4)
  }
 }
},{out,width:1056,height:858,game}).catch(e=>{console.error(e);process.exitCode=1})
