// Test the same fixed-step gearbox, personal ledger and commands as the browser.
const assert=require('node:assert/strict'),physics=require('./src/chassis.js')
const E=require('./economy.js'),T=require('./src/three.js'),geo=require('./src/geo.js')
function straight(damage,kind='road'){
 const district={contact(x,z,q){q.y=0;q.kind=kind},barrier(){return ''}}
 const car={x:0,z:0,yaw:0}
 const chassis=physics.create(district,car),s={car,chassis,district,damage,speed:0,steer:0,advance:0,mileage:0}
 const tick=(gas,brake)=>physics.step(s,1/120,gas,0,brake,false)
 const kmh=()=>s.speed*physics.meters*3.6
 let zeroTo100=0,changes=0
 for(let j=0;j<120*25;j++){
  const range=chassis.range||0
  tick(1,false)
  if(chassis.range!==range)changes++
  if(!zeroTo100&&kmh()>=100)zeroTo100=(j+1)/120
  assert(Number.isFinite(chassis.rpm)&&chassis.rpm>=810&&chassis.rpm<=5650)
  assert(kmh()<=140.41)
 }
 const top=kmh(),start=s.mileage
 for(let j=0;j<120*6;j++)tick(0,true)
 assert.equal(s.speed,0)
 return {top,zeroTo100,changes,braking:(s.mileage-start)*physics.meters}
}
const fast=straight(0),limp=straight(100),sand=straight(0,'sand')
assert(fast.top>139&&fast.changes===4&&fast.zeroTo100>5&&fast.zeroTo100<16)
assert(fast.braking>55&&fast.braking<85)
assert(limp.top>50&&limp.top<60&&sand.top<limp.top)
console.log({fast,limp,sand})
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
const id=10026,u='road'
let s=E.fresh()
const act=(op,n,k,city=id)=>E.act(s,u,{op,id:city,n,k})
assert(!act('claim'))
const person=()=>s.players[u].mayor,body=()=>E.life.condition(person())
const cash=s.towns[id].cash,wallet=person().wallet,fuel=person().fuel
assert.equal(body().wear,0)
for(const n of [NaN,'57',0,12,-24,91.1,142,1e9,null])assert(act('mayorImpact',n,0))
assert(act('mayorImpact',110,0,10027))
assert(!act('mayorImpact',80,0))
assert(body().front>20&&body().rear===0)
const first=body()
assert(act('mayorImpact',80,0))
assert.deepEqual(body(),first)
s=JSON.parse(JSON.stringify(s));E.migrateWorld(s)
assert.deepEqual(body(),first)
assert(!act('mayorImpact',-20,1))
assert(body().rear>0)
assert.equal(person().wallet,wallet)
assert.equal(person().fuel,fuel)
const cost=body().cost
assert(!act('mayorRepair','workshop',2))
assert.equal(person().wallet,wallet-cost)
assert(act('mayorRepair','workshop',2))
assert.equal(person().wallet,wallet-cost)
assert.equal(body().wear,0)
assert(!act('mayorImpact',140,3))
assert(!act('mayorImpact',104,4))
assert.equal(body().wear,100)
assert.equal(body().cost,12)
person().wallet=0
assert(act('mayorRepair','workshop',5))
assert(act('mayorRepair','bogus',5))
assert(!act('mayorRepair','tools',5))
assert.equal(body().wear,76)
assert(act('mayorRepair','tools',6))
assert.equal(person().wallet,0)
assert.equal(s.towns[id].cash,cash)
E.advance(s)
assert(!act('mayorRepair','tools',6))
assert.equal(body().wear,52)
console.log('Garage, budget isolation, old saves, cooldown and replay OK')
