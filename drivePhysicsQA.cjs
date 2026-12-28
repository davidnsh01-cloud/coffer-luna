// The vehicle solver has no DOM dependency. Units are district units and
// seconds on input. Compare paths, not frame counts or the appearance of a HUD.
const assert=require('node:assert/strict'),engine=require('./src/chassis.js')
const h=1/120
function drive(surface='road',grade=0,stop=Infinity){
 const district={
  contact(x,z,t){
   t.kind=typeof surface==='function'?surface(x,z):surface
   t.y=grade*z+(t.kind==='curb'?.016:0)
   t.edge=0
  },
  barrier(x,z){return z>=stop?'solid':''}
 }
 const car={x:0,z:0,yaw:0}
 const s={district,car,chassis:engine.create(district,car),mileage:0,advance:0,steer:0,speed:0}
 s.go=(ticks,gas=1,turn=0,brake=false,lock=false)=>{
  let high=0,peak=0,slide=0,maxSpin=0,hit=false
  for(let i=0;i<ticks;i++){
   engine.step(s,h,gas,turn,brake,lock)
   const c=s.chassis
   for(const n of [s.speed,s.steer,s.car.x,s.car.z,s.car.yaw,c.roll,c.pitch,c.y,c.lat,c.omega])assert.ok(Number.isFinite(n))
   high=Math.max(high,c.y)
   peak=Math.max(peak,Math.abs(c.pitch),Math.abs(c.roll))
   maxSpin=Math.max(maxSpin,Math.abs(c.omega));slide=Math.max(c.skid,slide)
   if(c.hit)hit=true
  }
  return {high,peak,slide,hit,maxSpin}
 }
 return s
}
const left=drive(),right=drive(),back=drive()
left.go(132,1,1);right.go(132,1,-1);back.go(91,-1,1)
assert.ok(left.car.x>.14&&left.car.yaw>.3&&left.steer>.34)
assert.ok(right.car.x<-.14&&right.car.yaw<-.3&&right.steer<-.34)
assert.ok(back.speed<0&&back.car.z<0&&back.car.yaw<0)
assert.ok(Math.abs(left.car.x+right.car.x)+Math.abs(left.car.z-right.car.z)<1e-8)
const speeds={}
for(const kind of Object.keys(engine.grip)){
 const s=drive(kind)
 s.go(720)
 speeds[kind]=+(s.speed*engine.meters*3.6).toFixed(1)
 const start=s.mileage
 s.go(650,0,0,true)
 assert.equal(s.speed,0)
 assert.ok(s.mileage>start&&(s.mileage-start)*engine.meters<52.5)
}
assert.ok(speeds.road>speeds.dirt&&speeds.dirt>speeds.grass&&speeds.grass>speeds.forest&&speeds.forest>speeds.sand)
const curb=drive((x,z)=>z<.43?'road':z<.69?'curb':'grass')
const crossing=curb.go(314)
assert.ok(crossing.peak>.038&&crossing.high>.005&&curb.mileage>1.4&&!crossing.hit)
assert.equal(curb.chassis.surface,'grass')
const flat=drive(),rise=drive('road',.12)
flat.go(180);rise.go(180);assert.ok(flat.speed>rise.speed)
const wall=drive('road',0,1.272)
assert.ok(wall.go(291).hit);assert.ok(wall.car.z<1.272&&wall.car.z>1.25)
wall.go(96,-1);assert.ok(wall.speed<-.07&&wall.car.z<1.211)
const drift=drive(),turn=drive()
for(const s of [drift,turn])s.go(265)
const braked=drift.go(105,0,1,false,true),normal=turn.go(105,0,1)
console.log({speeds,crossing,braked,normal,drift:drift.car,turn:turn.car})
assert.ok(braked.slide>.12&&braked.maxSpin>normal.maxSpin&&drift.speed<turn.speed)
const shift=drive()
shift.go(111)
let stopped=false
for(let j=0;j<240;j++){
 shift.go(1,-1)
 if(!shift.speed)stopped=true
}
assert.ok(stopped&&shift.speed<0)

// Driving on a level planet should give the same acceleration and side
// force on opposite sides of a tangent plane. Mesh pitch stays local.
function globe(x,z,radius){
 const d={radius,barrier:()=>'',contact(x,z,q){q.y=radius?-(x*x+z*z)/(2*radius):0;q.kind='road'}}
 const c={x,z,yaw:.39},f=engine.create(d,c)
 const s={district:d,car:c,chassis:f,speed:1.12,mileage:0,advance:0,steer:0}
 for(let i=0;i<180;i++)engine.step(s,h,1,0,false,false)
 assert(Math.abs(f.grade-f.levelPitch)<1e-10&&Math.abs(f.bank-f.levelRoll)<1e-10)
 return [s.speed,f.lat,f.omega]
}
const flatRun=globe(0,0,0)
for(const side of [1,-1]){
 const here=globe(34*side,-56*side,4900)
 here.forEach((v,k)=>assert(Math.abs(v-flatRun[k])<1e-9))
}
console.log('Vehicle dynamics passed')
