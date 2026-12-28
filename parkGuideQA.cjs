// The trajectory preview and low-speed bicycle must agree. Distances
// describe path length to the first blocked pose, not distance to a point.
const assert=require('node:assert/strict')
const D=require('./src/chassis.js'),I=require('./src/impact.js'),G=require('./src/parkGuide.js')
const {car,meters:m}=D,local=x=>x/m,units={car,local},collide=I.hull(car)
const near=(a,b,t=.001)=>assert(Math.abs(a-b)<t,a+' vs '+b)
const d={contact(x,z,q){q.y=0;q.kind='road'},inside(){return true},barrier(x,z,yaw,old){
 const hit=this.obstacle&&collide(this.obstacle,x,z,Math.sin(yaw),Math.cos(yaw),old)
 this.barrier.contact=hit
 return hit?'solid':''
}}
const prev={km:42}
for(const steer of [-.461,-.177,-1e-11,0,.177,.461])for(const yaw of [-1.8,.7,0,2.4]){
 const c={x:4,z:-1.1,yaw},initial={...c}
 const trip={district:d,car:c,speed:local(-1),steer,mileage:0,advance:0}
 trip.chassis=D.create(d,c)
 for(let i=0;i<240;i++){
  trip.speed=local(-1)
  D.step(trip,1/120,0,steer/(.625/(1+.0026+.018)),false,false)
 }
 const p=G.pose(initial,steer,car,-trip.advance)
 near(c.x,p.x);near(c.z,p.z);near(c.yaw,p.yaw)
}
const c={x:0,z:0,yaw:0}
for(const t of [.03,.23,.46,.62,1.23,2.95,4.79]){
 d.obstacle={x:0,z:-local(t)-car.l/2-.04,w:.34,h:.04,ux:0,uz:1,r:.4}
 d.barrier.contact=prev
 const q=G.trace(d,c,0,units)
 assert.equal(q.hazard,'solid')
 assert.equal(d.barrier.contact,prev)
 assert(q.gap<=t+.00001&&q.gap>t-.016)
 near(-q.points.at(-1).z,local(q.gap))
}
d.obstacle=null
const left=G.trace(d,c,.5,units),right=G.trace(d,c,-.5,units)
assert.equal(left.gap,null)
const tail=p=>p.x-car.l/2*Math.sin(p.yaw)
for(let j=1;j<left.points.length;j++){
 const x=tail(left.points[j])
 assert(x>0);near(x,-tail(right.points[j]))
}
// Front corner swings right during a left turn in reverse.
d.obstacle={x:-car.w/2-local(.42),z:car.l/2-local(1.1),r:.015}
assert(G.trace(d,c,.57,units).gap<1.5)
assert.equal(G.trace(d,c,0,units).gap,null)
d.inside=(x,z)=>z>local(-1.2)
const edge=G.trace(d,c,0,units)
assert(edge.edge&&edge.gap===null&&edge.points.at(-1).z>local(-1.2))
console.log('Reverse path, steering, front swing, 7 bumper distances, boundary and contact preservation OK')
