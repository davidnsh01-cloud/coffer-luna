const run=require('./transitHarness.cjs')
const [out,game]=process.argv.slice(2)
run(async({page,init,save})=>{
 await init(10026)
 const v=await page.evaluate(()=>{
  const d=current()
  cameraAt(d,V(),{night:true,z:1440});tickCity(3)
  const lights=d._fx.lampLocalPts,people=d.fleet.people
  const near=(v,p,r)=>((v.x-p.x)**2+(v.z-p.z)**2)<r*r
  const targets=lights.map((p,i)=>[i,people.filter(v=>v.visible&&v.v&&near(v.v,p,1.22)).length*2+lights.filter(q=>near(q,p,3.92)).length])
  const [i]=targets.sort((a,b)=>b[1]-a[1])[0]
  window.reviewLights=(k,n,z,a,tilt=.42)=>{
   let p=lights[k]
   cameraAt(d,V(p.x,0,p.z),{night:n,z,angle:a,tilt,anchor:.242});tickCity(4)
  }
  return [i,lights.length]
 })
 console.log(v)
 for(const [k,n,z,a,name] of [[v[0],true,2390,.48,'avenue'],[v[0],true,5240,2.21,'lantern'],[v[0],false,5240,2.21,'lantern-day'],[v[0],false,1340,.48,'day'],[v[0],true,1340,.48,'night'],[4,true,3800,3.57,'lamps']]){
  await page.evaluate(args=>reviewLights(...args),[k,n,z,a])
  await save(name+'.jpg',3)
  if(name==='day'){
   await page.evaluate(()=>{
    for(let j=0;j<720;j++){
     s.solarSeconds=j;updateSun()
     if(solarHour(center)>15&&center.dot(solarRay)>.255&&center.dot(solarRay)<.276)break
    }
   })
   await save('dusk.jpg',4)
  }
 }
},{out,game,width:1400,height:880}).catch(e=>{console.error(e);process.exitCode=1})
