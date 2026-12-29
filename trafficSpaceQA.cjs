// Reproduce an invisible impact in Reintown with actual streamed feeders.
// Pass the original standalone page as argument to reproduce the old failure.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(1031,false,13)
 const result=await page.evaluate(()=>{
  StreetPlay.open();tickCity(5,50)
  const s=StreetPlay.state,d=s.d,a=s.district,inv=d.root.matrix.clone().invert()
  const vehicles=worldVehicles
  // Leave the player, current scene and colliders intact. Isolate one
  // intercity car at a time to tell a stale projection from real traffic.
  const count={examined:0,foreign:0,inRoad:0,falseHits:0,signal:0,real:0,missed:0,ghostFeet:0,wait:0,passes:0,atLight:0,crashes:0,hits:0}
  // Exercise the same suspension, swept hull and damage contact as in
  // first person. Start 5.6 m back at 45 km/h, keeping the other vehicle
  // at the sampled position, and compare with that lane when empty.
  function drive(u,yaw){
   const car={x:u.x-.5*Math.sin(yaw),z:u.z-.5*Math.cos(yaw),yaw}
   if(!a.wheel(car.x,car.z,yaw))return 'start'
   const sim={car,district:a,speed:12.5/StreetUnits.metres,steer:0,damage:0,advance:0,mileage:0,chassis:DrivePhysics.create(a,car)}
   for(let step=0;step<112;step++){
    DrivePhysics.step(sim,1/120,0,0,false,false)
    if(sim.chassis.hit)return sim.chassis.strike?sim.chassis.hit:'blocked'
   }
   return sim.chassis.distance>10?'clear':'slow'
  }
  const links=[[1045,1056],[1025,1031],[1031,1040],[1031,1056]]
  for(const [i,j] of links){
   const left=streetEdgeTile(byId.get(i),false),right=streetEdgeTile(byId.get(j),false)
   const meta=linkTrack(left,left.c.near.indexOf(right.c),right,right.c.near.indexOf(left.c))
   if(!meta)throw Error('Missing link '+i+' '+j)
   const step=roadUnit(Math.min(left.step,right.step))
   for(const dir of [-1,1]){
    const v={...cityCar,kind:'car',dir,meta,step,speed:.74}
    for(let t=.05;t<meta.totalLen;t+=.165){
     const p=lanePose(v,null,t)
     count.examined++
     if(!p.local||p.distanceToSquared(target)>6400)continue
     const u=p.local,q=p.clone().applyMatrix4(inv),foreign=q.distanceTo(u)>1
     if(foreign)count.foreign++
     const spot=a.near(u.x,u.z)
     if(!spot||spot.dist>spot.r.half+.05||!a.inside(u.x,u.z))continue
     const yaw=Math.atan2(spot.r.ux,spot.r.uz)
     worldVehicles=[];a.traffic()
     if(!a.wheel(u.x,u.z,yaw)||!a.foot(u.x,u.z))continue
     const clear=(foreign||count.hits<12)&&drive(u,yaw)==='clear'
     v.s=t;v.pose=p;v.wait=0
     worldVehicles=[v];a.traffic()
     const car=a.barrier(u.x,u.z,yaw),foot=a.foot(u.x,u.z)
     if(foreign){
      count.inRoad++
      const light=d.signalLamps.some(l=>Math.hypot(l.base.x-u.x,l.base.z-u.z)<.63)
      if(light)count.signal++
      if(clear){
       count.passes++
       if(light)count.atLight++
       if(drive(u,yaw)!=='clear')count.crashes++
      }
      if(car)count.falseHits++
      if(!foot)count.ghostFeet++
     }else{
      count.real++
      if(clear&&drive(u,yaw)==='traffic')count.hits++
      if(car!=='traffic'||foot)count.missed++
      v.wait=1.6;a.traffic()
      if(!a.wheel(u.x,u.z,yaw)||!a.foot(u.x,u.z))count.wait++
     }
    }
   }
  }
  worldVehicles=vehicles;a.traffic()
  return count
 })
 console.log(JSON.stringify(result))
 assert.ok(result.real>10&&result.inRoad>4&&result.signal>0)
 assert.ok(result.passes>3&&result.atLight>0&&result.hits>=10)
 for(const key of ['falseHits','missed','ghostFeet','wait','crashes'])assert.equal(result[key],0,key)
},{game:process.argv[2]||'Selene.html'}).catch(e=>{console.error(e);process.exitCode=1})
