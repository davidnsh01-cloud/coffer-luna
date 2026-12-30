// Route the same vehicle through both planetary frames. Keep all burns,
// attitude changes and the ore in the simulation, including JSON reloads.
const S=require('./src/space.js'),A=require('./src/assembly.js')
const assert=require('node:assert/strict')
const plan=S.PRESETS.find(p=>p.target==='mars')
const copy=m=>JSON.parse(JSON.stringify(m))
const trial=A.forecast(plan.cfg,plan.target)
while(!trial.next()){}
assert.equal(trial.reason,'')
assert.equal(trial.m.phase,'done')
assert.ok(trial.m.cargo>0)
const offsets=process.argv.includes('--matrix')?
 [0,.1,2,26,41,75,145,205,310,357,400,533,622,724,844,905,1082,1177,1283,1517]:[75,844]
let minimum=Infinity,maximum=0,gas=Infinity
for(const [ix,delay] of offsets.entries()){
 const ore=ix%2,empty=ix%4===2
 const town={mission:S.createMission(plan.cfg,false,'mars'),lots:[[29,1]],xp:0,minerals:[0,0]}
 const session={towns:[town]},changes=[]
 let m=town.mission,was='',pass=false,coast=false,chute=false,adjusted=false,gear=false
 S.runFlights(session,delay)
 S.pilot(m,{auto:true})
 for(let j=0;j<54000&&m.phase!=='lost'&&m.phase!=='done';j++){
  S.runFlights(session,Math.min((j%9===0?.036:j%4===1?.076:.32),88/m.warp))
  assert.ok(Number.isFinite(m.x+m.y+m.z+m.massNow+m.rcs.kg))
  if(m.body!==was){
   changes.push(m.body)
   was=m.body
   m=town.mission=copy(m)
  }
  if(m.body==='sun'&&m.gForce===0&&S.instruments(m).coast)coast=true
  if(m.phase==='back'&&m.body==='sun'&&m.burn&&!adjusted){
   m=town.mission=copy(m)
   assert.ok(m.inward.adjust.step>0&&m.gForce>0)
   adjusted=true
  }
  if(m.sub==='contact'&&!gear){
   gear=true
   m=town.mission=copy(m)
   assert.equal(m.body,'mars')
  }
  if(m.phase==='landed'){
   pass=true
   assert.ok(m.gear.settled&&m.gear.touching===4)
   assert.ok(m.gear.peak>.18&&m.gear.peak<m.gear.travel)
   assert.ok(m.impactSpeed<2)
   minimum=Math.min(minimum,m.impactSpeed);maximum=Math.max(maximum,m.impactSpeed)
   if(empty)S.launchReturn(m)
   else Object.assign(m,{phase:'drill',sub:'drill',age:0,progress:0,ore})
  }
  if(m.phase==='loaded')S.launchReturn(m)
  if(m.chute>=2){
   chute=true
   assert.ok(m.gForce<3.4)
  }
 }
 assert.equal(m.phase,'done',delay+' s on pad, '+(m.reason||m.sub))
 assert.deepEqual(changes,['earth','sun','mars','sun','earth'])
 assert.ok(pass&&gear&&coast&&chute&&m.impactSpeed<=8)
 const checks=m.milestones
 assert.ok(checks.tli&&checks.marsSoi&&checks.marsOrbit&&checks.landed&&checks.tei&&checks.reentry)
 assert.ok(!checks.moonOrbit&&!checks.moonSoi)
 assert.ok(m.inward.trimmed&&m.outward.trimmed&&m.inward.adjust.dv<=.1)
 assert.ok(m.inward.adjust.step===0||!adjusted)
 assert.ok(m.rcs.kg>0&&town.xp===35)
 assert.equal(town.minerals[ore],empty?0:m.capacity)
 S.runFlights(session,15)
 assert.equal(town.minerals[ore],m.cargo)
 assert.equal(town.xp,35)
 gas=Math.min(gas,m.rcs.kg)
}
console.log('Ochria forecast and',offsets.length,'round trips, touchdown',minimum,maximum,'minimum RCS (kg)',gas)
