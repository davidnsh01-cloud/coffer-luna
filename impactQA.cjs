// Rigid contact, permanent crush and the save/repair contract are independent
// of the renderer and the number of display frames.
const assert=require('node:assert/strict')
const C=require('./src/impact.js'),P=require('./src/chassis.js'),E=require('./economy.js')
const car=P.car,w=car.w*.5,l=car.l*.5,contact=C.hull(car)
const event=(hit,speed=22,yaw=0,side=0,spin=0)=>C.event(hit,car,P.meters,yaw,speed,side,spin)
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' ≠ '+y)
const obstacle=(x,z,r=.009)=>({x,z,r})
const face=(x,z,w,h,angle=0)=>({x,z,w,h,r:Math.hypot(w,h),ux:Math.sin(angle),uz:Math.cos(angle)})
const stop=o=>contact(o,0,0,0,1)
const wall=stop(face(0,l+.019,.51,.02))
near(wall.x,0);near(wall.z,1);near(wall.width,1)
const partial=stop(face(w,l+.019,w*.7,.02))
near(partial.x,.65);near(partial.width,.35)
const oblique=stop(face(0,l+.02+.04,.42,.02,.62))
near(Math.abs(oblique.x),1);near(oblique.z,1)
assert(event(oblique).km<event(wall).km)
const rear=stop(obstacle(.017,-l-.008))
near(rear.nz,-1);near(rear.z,-1)
assert.equal(event(rear,-6).km,-21)
assert(!stop(obstacle(0,l+.011)))
const post=stop(obstacle(w*.91,l+.008))
near(post.x,.91);near(post.z,1)
assert(!contact(obstacle(w*.91,l+.006),0,0,0,1,{x:0,z:.002,yaw:0}))
const corner=stop(obstacle(w+.003,l+.004))
near(corner.nx,.6);near(corner.nz,.8)
const side=stop(obstacle(w+.003,0))
near(side.nx,1);near(side.z,0)
assert.equal(event(side).km,0)
assert.equal(event(side,22,0,7).km,25)
const trunk={r:.07,short:.014,sn:0,cs:1,x:0,z:l+.0141}
assert(!stop(trunk))
near(stop({...trunk,z:l+.012}).z,1)
assert(event({...wall,vz:12/P.meters}).km===36)
assert(event({...wall,vz:-40/P.meters}).km===108)
assert(event({...wall,vz:-40/P.meters},0).km===0)
assert(event(post,22,0,0,1.5).km<event(post).km)
for(let j=0;j<90;j++){
 const yaw=j*.102,s=Math.sin(yaw),c=Math.cos(yaw)
 const x=c*w*.91+s*(l+.008),z=c*(l+.008)-s*w*.91
 const a=contact(obstacle(x,z),0,0,s,c)
 near(a.x,.91);near(a.z,1)
 assert.deepEqual(event(a,22,yaw),event(post))
 const b=contact(face(s*(l+.019),c*(l+.019),.4,.02,yaw),0,0,s,c)
 near(b.x,0);near(b.z,1);near(b.width,1)
}
// A contact from the last millimetre of a turn should survive quantisation.
let valid=0
for(let j=0;j<1200;j++){
 const yaw=j*.048
 const x=.14*Math.cos(yaw),z=.17*Math.sin(yaw)
 const o=j%2?face(x,z,.026,.069,2.2*yaw):{x,z,r:.054,short:.024,cs:Math.cos(yaw),sn:Math.sin(yaw)}
 const h=stop(o)
 if(!h)continue
 const n=event(h,22)
 if(n.km>=13){assert(E.life.impact(n),JSON.stringify(n));valid++}
}
assert(valid>110)
// Integrate a genuine collision at 120 Hz, stop, reverse and brake through both directions.
const district={contact(x,z,q){q.y=0;q.kind='road'},barrier(x,z,yaw,old){
 const b=contact(obstacle(.032,.38),x,z,Math.sin(yaw),Math.cos(yaw),old)
 this.barrier.contact=b
 return b?'solid':''
}}
const model={car:{x:0,z:0,yaw:0},district,speed:20/P.meters,steer:0,advance:0,mileage:0}
model.chassis=P.create(district,model.car)
const tick=(axis,brake=false)=>P.step(model,1/120,axis,0,brake,false)
for(let j=0;j<40&&!model.chassis.hit;j++)tick(1)
const crash=model.chassis.strike
assert(crash&&crash.km>61&&crash.x>352&&crash.z===1000)
assert(model.speed===0&&model.chassis.pitchV<0)
for(let j=0;j<36;j++)tick(-1)
assert(model.speed<0&&!model.chassis.hit)
for(const sign of [1,-1]){
 model.car.z=-10;model.speed=sign*4/P.meters
 let zero=0
 for(let i=0;i<150&&model.speed*sign>=0;i++){
  tick(-sign)
  if(model.speed===0)zero++
 }
 assert(zero>=21&&zero<=25&&model.speed*sign<0)
 for(let j=0;j<120;j++)tick(0,true)
 assert(model.speed===0)
}
function crush(hits,x=.097,y=.073,z=.224){
 const p={x:0,y:0,z:0}
 C.field(car,P.meters,hits)(x,y,z,p)
 return p
}
const left={...event(post),loss:30,full:30},right={...left,x:-left.x}
assert(crush([left]).z<-.025)
assert(crush([left]).z<crush([{...left,km:24}]).z)
assert.equal(crush([right]).z,0)
assert.equal(crush([left],.107,.083,-.208).z,0)
assert.equal(crush([left],.041,.092,.05).z,0)
assert(crush([{...event(side,14,0,13),loss:13,full:13}],.107,.076,0).x<-.005)
const m={bodywork:{front:23,rear:5,revision:17}}
assert.equal(E.life.condition(m).hits.length,2)
const checkpoint=JSON.stringify(m)
for(const item of [null,[],true,{...left,km:9},{...left,x:2000},{...left,nz:0},{...left,nz:-1000},{...left,width:-1},{...left,z:0},{...left,x:.5}]){
 assert(!E.life.dent(m,item))
 assert.equal(JSON.stringify(m),checkpoint)
}
for(let j=0;j<46;j++)E.life.dent(m,{...left,km:13,x:j*41-975})
const d=E.life.condition(m)
assert(d.hits.length<=16&&d.wear===74&&d.rear===5)
assert.equal(d.hits.reduce((n,h)=>n+h.loss,0),d.wear)
assert.deepEqual(E.life.condition(JSON.parse(JSON.stringify(m))),d)
console.log({valid,crash,front:crush([left]),stored:d.hits.length})
