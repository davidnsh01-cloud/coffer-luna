// A delivery to the freight terminal in 47084. The light truck is just
// touching the left rear quarter. The oncoming car is at the front bumper.
const run=require('./transitHarness.cjs'), assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(47084,true,13)
 await page.evaluate(async()=>{if(!await act('build',6,34))throw Error('fuel')});await page.waitForFunction(()=>current().buildings&&!current().inProgress)
 const stats=await page.evaluate(()=>{
  StreetPlay.open();tickCity(6)
  const l=StreetPlay.state,d=l.d,origin=d.root.matrix,inv=origin.clone().invert()
  const player={x:11.238738910999468,z:2.2084376295822024,yaw:.45388396400012215}
  Object.assign(l.car,player)
  l.driving=true;l.speed=0;l.chassis=DrivePhysics.create(l.district,l.car)
  for(let j=0;j<5;j++)StreetPlay.step(.034)
  const links=new Map()
  for(const id of [47072,47081]){
   const a=streetEdgeTile(byId.get(id),false)
   const meta=linkTrack(a,a.c.near.indexOf(d.c),d,d.c.near.indexOf(a.c))
   if(!meta)throw Error('unavailable feeder '+id)
   links.set(id,{meta,step:roadUnit(Math.min(a.step,d.step))})
  }
  function vehicle(link,s,dir,kind,index){
   const truck=kind==='truck'
   const v={...cityCar,...links.get(link),l:truck?.36:.366,w:truck?.164:.161,dir,kind,key:link+'/47084:'+index,s,speed:0,wait:0}
   v.pose=lanePose(v,null,s);v.pose.s=s
   return v
  }
  const cars=[vehicle(47072,102.49806398499372,-1,'truck',0),vehicle(47072,103.05751944455189,-1,'car',2),vehicle(47081,112.5294991706256,1,'truck',3)]
  const originals=cars.map(v=>v.s)
  const point=v=>v.pose.clone().applyMatrix4(inv)
  function reset(){
   occupancy.clear();priorityGrid.clear();reverseLane.clear();drivewayUse.clear()
   StreetPlay.reserve()
   for(const v of cars)occupy(v,v.pose)
  }
  reset()
  const user=[...occupancy.values()].flat().find(([v])=>v.identity==='local-tour')[0]
  function gap(a,b){
   const p=a.pose,q=b.pose,r=p.clone().sub(q)
   return Math.max(...[p.f,p.r,q.f,q.r].map(x=>Math.abs(r.dot(x))-
    (a.l*Math.abs(x.dot(p.f))+a.w*Math.abs(x.dot(p.r))+b.l*Math.abs(x.dot(q.f))+b.w*Math.abs(x.dot(q.r)))/2))
  }
  const initial=cars.map(v=>[point(v).x,point(v).z,gap(v,user)])
  const checkpoints=cars.map(v=>[.008,-.008].map(ds=>{
   v.reverseLeft=ds<0?.1:0
   const result=blocked(v,lanePose(v,null,v.s+ds*v.dir))
   v.reverseLeft=0
   return result
  }))
  const key=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyH'}))
  key('keydown');key('keyup')
  reset()
  const front=cars[1]
  blocked(front,lanePose(front,null,front.s+.008*front.dir))
  const signal=[user.requesting,front.reverseLeft>0]
  const dt=1/30
  let minGap=Math.min(...cars.map(v=>gap(v,user))),biggest=0
  for(let i=0;i<30*8;i++){
   simTime+=dt;reset()
   for(const v of cars){
    const s=v.s
    v.yieldBypass=(v.stuck||0)>1.6
    const move=StreetMotion.travel(v,null,.26*dt,dt)
    advanceLane(v,null,move,dt)
    if(Math.abs(s-v.s)>.0001)v.stuck=0
    else v.stuck=(v.stuck||0)+dt
    biggest=Math.max(biggest,Math.abs(s-v.s))
    for(const other of [user,...cars])if(other!==v)minGap=Math.min(minGap,gap(v,other))
   }
  }
  return {initial,signal,checkpoints,minGap,biggest,travel:cars.map((v,i)=>(v.s-originals[i])*v.dir),final:cars.map(v=>gap(v,user))}
 })
 console.log(JSON.stringify(stats))
 assert.ok(stats.initial.every(a=>a[2]>-.0001&&a[2]<.02),'replay must start at the three bumpers')
 assert.deepEqual(stats.checkpoints,[[false,true],[true,false],[true,false]])
 assert.deepEqual(stats.signal,[true,true])
 assert.ok(stats.minGap>-.0001&&stats.biggest<.035,'no overlap or teleport')
 assert.ok(stats.travel[0]>.25&&stats.travel[1]<-.15&&stats.travel[2]<-.15,'make space on three sides')
},{game:process.argv[2]||'Selene.html'}).catch(e=>{console.error(e);process.exitCode=1})
