// Contact response on both sides, at different compass headings.
// Frame pacing in the live scene is checked in tunnelSlideQA.cjs. The district is flat and has the same colliders as town.
const assert=require('node:assert/strict')
const D=require('./src/chassis.js'),I=require('./src/impact.js')
const {meters:m,car}=D,collide=I.hull(car),dt=1/120
const rad=a=>a*Math.PI/180,close=(a,b,e=1e-7)=>assert(Math.abs(a-b)<e,a+' vs '+b)
function rig(angle,kph=86.4,heading=0,clearance=.16){
 const turn=rad(heading),sx=Math.sin(turn),cz=Math.cos(turn)
 const theta=rad(angle),sign=Math.sign(angle)||1,gear=Math.sign(kph)||1
 const reach=.5*(Math.abs(Math.sin(theta))*car.l+Math.abs(Math.cos(theta))*car.w)
 const edge=sign*(reach+clearance/m+.05)
 const box={x:cz*edge,z:-sx*edge,w:.05,h:30,r:30.1,ux:sx,uz:cz}
 const obstacles=[box]
 const district={contact(x,z,q){q.kind='road';q.y=0},barrier(x,z,yaw,old){
  this.barrier.contact=null
  for(const o of obstacles){
   const hit=collide(o,x,z,Math.sin(yaw),Math.cos(yaw),old)
   if(hit){this.barrier.contact=hit;return o.person?'traffic':'solid'}
  }
  return ''
 }}
 const c={x:0,z:0,yaw:turn+gear*theta}
 const s={district,car:c,speed:kph/(3.6*m),steer:0,mileage:0,advance:0}
 const f=s.chassis=D.create(district,c)
 const tick=(throttle=0,steer=0)=>{
  const x=c.x,z=c.z,distance=f.distance
  D.step(s,dt,throttle,steer,false,false)
  close(f.distance-distance,Math.hypot(x-c.x,z-c.z)*m)
  close(s.mileage*m,f.distance)
  // Test without the outward-motion exception, including after a slide.
  for(const o of obstacles)assert(!collide(o,c.x,c.z,Math.sin(c.yaw),Math.cos(c.yaw)))
  assert(Number.isFinite(f.lat+f.omega+c.yaw+f.distance))
  if(f.gliding)assert(f.distance>distance)
 }
 const contact=()=>{
  for(let i=0;i<200;i++){tick();if(f.hit)return f.strike}
  throw Error('No contact at '+angle+'°')
 }
 return {s,f,c,contact,obstacles,tick,turn}
}
let count=0
for(const a of [1,3,5,9,15,20,26,29])for(const speed of [43,86.4,115,140])for(const heading of [0,27,92,192,240]){
 const l=rig(a,speed,heading),r=rig(-a,speed,heading)
 const left=l.contact(),right=r.contact()
 assert(left.x===-right.x&&left.km===right.km&&left.km>=0)
 assert(l.f.gliding&&r.f.gliding&&l.f.omega<0&&r.f.omega>0)
 for(let i=0;i<180;i++){l.tick();r.tick()}
 close(l.s.speed,r.s.speed);close(l.f.distance,r.f.distance)
 close(l.c.yaw-l.turn,r.turn-r.c.yaw)
 assert(l.s.speed*m*3.6>speed*(a<=5?.85:.49))
 assert(Math.abs(l.c.yaw-l.turn)<rad(24))
 count+=2
}
const head=rig(90,140,0,1.26),hit=head.contact()
assert.equal(hit.km,140);assert.equal(head.s.speed,0)
assert(head.f.distance>1.252&&head.f.distance<1.26)
for(let i=0;i<60;i++)head.tick(-1)
assert(head.s.speed<0&&!head.f.hit)
const rear=rig(-7,-18)
assert(rear.contact().km<=0&&rear.f.gliding&&rear.s.speed<0)
const pedestrian=rig(90)
pedestrian.obstacles[0].person=true
assert(!pedestrian.contact()&&!pedestrian.f.gliding&&pedestrian.s.speed===0)
// A first glancing event and a second obstacle within the same second.
const corner=rig(8)
corner.obstacles.push({x:0,z:.56,w:2,h:.03,r:2.1,ux:0,uz:1})
assert(corner.contact().km<13&&corner.f.gliding)
let second
for(let j=0;j<48;j++){
 corner.tick()
 if(!corner.s.speed){second=corner.f.strike;break}
}
assert(second?.km>50&&second.nz>950)
for(const speed of [-18,4,21,53,88,138])for(const steer of [-1,0,1])for(const side of [-1,1]){
 const q=rig(side*5,speed,0,.013)
 q.contact()
 for(let i=0;i<100;i++)q.tick(Math.sign(speed),steer)
}
console.log(count,'mirrored approaches, 36 steering cases, corner, head-on, reverse, pedestrian OK')
