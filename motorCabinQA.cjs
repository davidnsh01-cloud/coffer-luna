const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html',city='10026']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(+city,true,9)
 const shot=async name=>{if(out)await save(mode+'-'+name+'.jpg',1)}
 const place=await page.evaluate(()=>{
  const d=current(),l=d.fleet,t=cur()
  const real=l.vehicles.filter(v=>v.kind==='car'&&v.ownerIdx>=0)
  const v=real.find(v=>v.meta.totalLen>4)||real[0]||l.vehicles.find(v=>v.kind==='car')
  if(!v)return {cars:0,pop:t.pop}
  const n=v.ownerIdx>=0?v.ownerIdx:l.people.findIndex(p=>!p.child)
  const p=l.people[n]
  if(v.ownerIdx>=0&&(p.look!==v.driverLook||p.personKey!==v.driverKey||p.carIdx!==l.vehicles.indexOf(v)))throw Error('Broken resident link')
  if(!v.driverLook){v.driverLook=p.look;v.driverKey=p.personKey}
  StreetPlay.open()
  tickCity(4)
  const sceneState=StreetPlay.state
  sceneState.car=null
  v.wait=0;v.speed=0;v.s=v.meta.totalLen*.47;v.pose=lanePose(v,d,v.s);v.parked=false
  const set=(dist,angle)=>{
   const {local:pt,yaw}=v.pose
   const cam=V(Math.sin(yaw+angle),0,Math.cos(yaw+angle)).multiplyScalar(dist).add(pt)
   sceneState.player={x:cam.x,z:cam.z,yaw:yaw+angle+pi,pitch:-Math.atan((.134-.092)/dist)}
   sceneState.walkY=null
   tickCity(3,30)
  }
  window.testCab=(name,dist,angle)=>{
   v.finish={name,paint:'#2b6170',roof:'#2b6170'}
   set(dist,angle)
   const key=Array.from(passengerBatches.keys()).find(k=>k.startsWith(name+'-')&&passengerBatches.get(k).meshes[4]?.count)
   if(!key)throw Error('No close view for '+name+' '+[...passengerBatches.keys()]+' ready='+sceneState.ready)
   const b=passengerBatches.get(key),[g,h]=b.meshes.slice(3)
   const check=h.userData.colours[0],tone=new T.Color(p.look.skin)
   const n=Array.from({length:h.count},(_,i)=>i).find(j=>Math.abs(tone.r-check.getX(j))<.0001&&Math.abs(tone.b-check.getZ(j))<.0001)
   return {key,index:n,panes:g.count,drivers:h.count,panesTransparent:g.material.transparent,
    triangles:b.meshes.reduce((a,m)=>a+m.geometry.index.count/3,0),gl:renderer.getContext().getError()}
  }
  return {population:t.pop,drivers:real.length,cars:l.vehicles.filter(v=>v.kind==='car').length,actual:v.ownerIdx>=0,driver:v.driverKey}
 })
 console.log('traffic',place)
 assert.ok(place.cars>0)
 for(const [key,dist,angle] of [['A',.42,.79],['B',.279,.82],['C',.307,1.44],['taxi1',.372,1.04]]){
  const d=await page.evaluate(args=>testCab(...args),[key,dist*(mobile?1.16:1),angle])
  console.log(d);assert.ok(d.index>=0&&d.drivers>0&&d.panes>=d.drivers&&d.panesTransparent&&d.triangles>740&&!d.gl)
  await shot(key)
 }
},{mobile,width:mobile?390:1280,height:mobile?844:768,game,out}).catch(e=>{console.error(e);process.exitCode=1})
