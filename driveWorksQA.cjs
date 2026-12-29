// A railway opened on either side of this pass used to turn the road
// under the moving car into a kerb. Model the two simultaneous build events
// locally with the same synchronisation path as the room server.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const game=process.argv[2]||'Selene.html'
const crossing=dt=>run(async({page,init})=>{
 await init(148050,true,13)
 await page.evaluate(()=>{
  const ids=[148050,148034],owners=[uid,'test-construction']
  s.pool=300
  const err=E.act(s,owners[1],{op:'claim',id:ids[1],k:0})
  if(err)throw Error(err)
  for(const i of ids){s.towns[i].cash=2e6;s.towns[i].peak=77000}
  syncRoutes();auto=false;StreetPlay.open();tickCity(6,40)
  const l=StreetPlay.state,d=l.d,p=d.pass
  if(!p||!l.ready)throw Error('Missing initial pass')
  const a=p.mid.clone().addScaledVector(p.axis,p.lo+.82)
  const car={x:a.x-p.axis.z*.14,z:a.z+p.axis.x*.14,yaw:Math.atan2(p.axis.x,p.axis.z)}
  Object.assign(l,{car,driving:true,chase:false,speed:1.12,carry:0,steer:0,seatPitch:0,glance:0,prior:null})
  l.chassis=DrivePhysics.create(l.district,car)
  const other=district(byId.get(ids[1]))
  window.worksCheck={ids,owners,d,p,both:[p,other.pass]}
  tickCity(2,35)
 })
 await page.keyboard.down('KeyW')
 try{
  const report=await page.evaluate(dt=>{
   const {ids,owners,d,p,both}=worksCheck
   const l=StreetPlay.state,gl=renderer.getContext()
   let worst=0,angle=1,frames=0,previousEye,previousHeading
   let oldTile,previousSeat,seatError=0,atRebuild=0,top=0
   for(;frames<200;frames++){
    if(frames===14){
     for(const [idx,id]of ids.entries()){
      const err=E.act(s,owners[idx],{op:'build',id,n:idx?5:7,k:25})
      if(err)throw Error('Station '+id+' '+err)
     }
     syncRoutes();dirty=true
    }
    rate=0;frame(previous+dt)
    const c=l.car,eye=StreetPlay.localEye(),tile=l.d
    const offset=(c.x-p.mid.x)*p.axis.x+(c.z-p.mid.z)*p.axis.z
    if(!eye||!l.ready||!l.driving||l.chassis.hit||!tile.pass||!tile.bore?.visible||
       !tile.root.visible||!tile.pavement.visible||!tile.pavement.geometry.drawRange.count||
       l.district.contact(c.x,c.z).kind!=='road'||gl.getError())throw Error('Lost road or tunnel on frame '+frames)
    if(offset<p.hi-.58&&l.roof<.9)throw Error('Lost cover under the arch')
    const heading=eye.getWorldDirection(V())
    // At 109 km/h the car itself travels two metres in 66 ms.
    // Compare against the interpolated cabin rather than the next physics step.
    const v=l.drawCar,seat=eye.position.clone().sub(V(v.x,v.y,v.z).applyMatrix4(tile.root.matrix))
    top=Math.max(top,l.speed*StreetUnits.metres*3.6)
    if(previousEye){
     const step=eye.position.distanceTo(previousEye)
     if(l.d!==d&&oldTile)atRebuild=step
     seatError=Math.max(seatError,seat.distanceTo(previousSeat)*StreetUnits.metres)
     worst=Math.max(worst,step)
     angle=Math.min(angle,heading.dot(previousHeading))
    }
    previousSeat=seat;oldTile=l.d===d
    previousEye=eye.position.clone();previousHeading=heading
    if(offset>p.hi+.22)break
   }
   let tested=0,rail=0,cut=-Infinity
   for(const [i,id]of ids.entries()){
    const tile=district(byId.get(id)),pass=both[i],index=streetDistrict(tile)
    if(!tile.bore||!tile.pass||!tile.grading?.length||!tile.rail?.length)throw Error('Missing station or tunnel '+id)
    for(let t=pass.lo;t<pass.hi;t+=.2)for(const r of [0,-.14,.14]){
     const x=pass.mid.x+t*pass.axis.x-r*pass.axis.z,z=pass.mid.z+t*pass.axis.z+r*pass.axis.x
     if(index.walls(x,z,.078)||index.contact(x,z).kind!=='road')throw Error('Shifted lane '+id)
     tested++
    }
    const ground=groundSampler(tile)
    for(const track of tile.rail)for(const [a,b]of track.pieces)for(let t=a+.18;t<b-.18;t+=.17){
     const q=track.position(t)
     cut=Math.max(cut,ground(q.x,q.z)-q.y);rail++
    }
   }
   return {dt,top,seatError,atRebuild,replaced:l.d!==d,frames,worst,angle,tested,rail,cut,gl:gl.getError()}
  },dt)
  console.log(JSON.stringify(report))
  assert(report.replaced&&report.frames>20&&report.frames<200)
  assert(report.tested>400&&report.rail>300&&report.cut<0)
  assert(report.top>100&&report.atRebuild>0&&report.atRebuild<.15)
  assert(report.worst<.15*dt/50&&report.angle>.999&&report.gl===0)
  assert(report.seatError<.06,'camera jumped more than 6 cm relative to the cabin')
 }finally{await page.keyboard.up('KeyW')}
},{game,width:912,height:512})
crossing(50).then(()=>crossing(66)).catch(e=>{console.error(e);process.exitCode=1})
