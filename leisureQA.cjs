// Exercise actual scheduled free time and the bird response to a player.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html',city='10026']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(+city,true,16.33)
 const info=await page.evaluate(()=>{
  const d=current(),f=d.fleet,r=f.people
  StreetPlay.open();tickCity(6)
  window.weekend={d,f,r}
  const count={}
  for(const p of r)if(isPark(cur().lots[p.agenda[2]][0]))count[p.agenda[2]]=(count[p.agenda[2]]||0)+1
  return [r.length,zoom,count,r.filter(p=>p.visible&&p.parkTrip).map(p=>[p.serial,p.park,p.pose,p.parkTrip.kind])]
 })
 console.log('crowd',info)
 const views=await page.evaluate(()=>{
  const {d,f,r}=weekend
  window.atBench=(p,side=2.4,front=1.9)=>{
   const a=StreetPlay.state,b=a.player,g=p.parkTrip.garden,unit=StreetUnits.local(1)
   const th=p.heading??Math.atan2(g.c.x-p.v.x,g.c.z-p.v.z)+(p.parkTrip.seat?0:Math.PI)
   const axis=V(Math.sin(th),0,Math.cos(th))
   const cam=p.v.clone().addScaledVector(axis,front*unit).addScaledVector(V(axis.z,0,-axis.x),side*unit)
   const aim=p.v.clone().addScaledVector(axis,(p.pose==='seed'?.726:.09)*unit)
   Object.assign(b,{x:cam.x,z:cam.z,yaw:Math.atan2(aim.x-cam.x,aim.z-cam.z),pitch:p.pose==='seed'?-.311:-.229})
   return {ok:a.district.foot(b.x,b.z,a.car),who:p.serial,at:p.v.toArray(),where:p.park,heading:p.heading,angle:th,act:p.pose,left:p.benchUntil-simTime}
  }
  const rec={}
  for(let i=0;i<380;i++){
   simTime+=.05;frameTick++;walkCity(d,r,f.avatar,f.vehicles,-1,null)
   for(const p of r)if(p.visible&&p.parkTrip&&p.pose&&!rec[p.pose]&&p.benchUntil-simTime>3.5)rec[p.pose]={who:p.serial,i}
   if(rec.seed&&rec.paper&&rec.journal)break
  }
  return [rec,r.filter(p=>p.visible&&p.parkTrip).map(p=>[p.serial,p.park,p.pose,p.parkTrip.kind])]
 })
 console.log('seen',views)
 for(const k of ['paper','journal','seed']){
  const pos=await page.evaluate(k=>{
   const {d,f,r}=weekend
   const sample=()=>r.find(p=>p.visible&&p.parkTrip&&p.pose===k&&p.benchUntil-simTime>3.6)
   for(let i=0;i<625&&!sample();i++){simTime+=.05;frameTick++;walkCity(d,r,f.avatar,f.vehicles,-1,null)}
   const p=weekend.p=sample();if(!p)return
   let pos
   for(const fr of (p.pose==='seed'?[1.81,2.69,1.33,3.4]:[1.778,1.454,2.12]))for(const s of (p.pose==='seed'?[2.49,-2.655,1.89,-1.96]:[.46,-.379,.88,-.847])){
    pos=atBench(p,s,fr)
    if(pos.ok)return {...pos,s,fr}
   }
   return pos
  },k)
  console.log('candidate',pos)
  if(!pos)continue
  const drawn=await page.evaluate(()=>{
   tickCity(3,41)
   const {p,f}=weekend
   return [p.pose,p.status,p.heading,p.flock,Object.fromEntries([...f.avatar.props||[]].map(([k,m])=>[k,m.count]))]
  })
  if(out)await save('leisure-'+mode+'-'+k+'.jpg',2)
  console.log('drawn',drawn)
  assert(drawn[4][k==='seed'?'pigeon':k]>0,k+' missing from draw')
  if(k==='seed'){
   const flight=await page.evaluate(()=>{
    const {d,f,r,p}=weekend
    const from=p.flock.escape
    atBench(p,0,1.51)
    for(let i=0;i<13;i++){tickCity(1,50,1)}
    return [from,p.flock.escape,f.avatar.props.get('wing')?.count,renderer.getContext().getError()]
   })
   if(out)await save('leisure-'+mode+'-wings.jpg')
   console.log('flight',flight);assert(flight[1]>flight[0]&&flight[2]>=8&&!flight[3])
  }
 }
 assert(views[0].seed&&views[0].paper&&views[0].journal)
},{mobile,width:mobile?390:1120,height:mobile?844:676,out,game}).catch(e=>{console.error(e);process.exitCode=1})
