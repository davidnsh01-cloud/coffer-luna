// Fixed-step tests for the attitude controller and two-stage lunar approach.
const assert=require('node:assert/strict'),S=require('./src/space.js')
const pi=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const local=(m,a)=>wrap(a-Math.atan2(m.y,m.x)-(S.lunarTransfer(m)?.roll||0))
const body=m=>local(m,2*Math.atan2(m.q[2],m.q[3])+pi/2)
const deg=a=>Math.round(a*180/pi*1000)/1000
const state=m=>({towns:[{lots:[],mission:m}]})
const clone=v=>JSON.parse(JSON.stringify(v))

// Check the integrated impulse, not only the commanded nozzle angle.
// In vacuum, subtract free fall from the very same starting conditions.
for(const [turn,pitchIn] of [[1,0],[-1,0],[0,1],[0,-1],[1,1]]){
 const m=S.createMission(S.PRESETS[3].cfg,false)
 Object.assign(m,{body:'moon',y:S.MOON.r+28000,stageIdx:2,sub:'loi',sas:'off',turn,pitchIn,
  throttle:1,engineOn:true,actualBurn:1})
 S.computeInertia(m)
 const s=state(m)
 let max=0
 for(let i=0;i<26;i++){
  const coast=clone(m)
  coast.throttle=0;coast.engineOn=false
  S.motion(coast,1/60);S.runFlights(s,1/60)
  const dv=[m.vx-coast.vx,m.vy-coast.vy,m.vz-coast.vz]
  const axis=S.thrustAxis(m)
  const dot=dv.reduce((r,a,k)=>r+a*axis[k],0)/Math.hypot(...dv)
  assert.ok(dot>.99999999,'Mismatch between engine thrust and the integrated acceleration')
  const magnitude=Math.hypot(m.gimbal,m.gimbalPitch)
  assert.ok(magnitude<=S.TVC_LIMIT+1e-9)
  if(i===0){
   if(turn)assert.ok(turn*m.gimbal<0&&turn*m.wz>0)
   if(pitchIn)assert.ok(pitchIn*m.gimbalPitch<0&&pitchIn*m.wx>0)
  }
  max=Math.max(max,magnitude)
 }
 assert.ok(max>.022)
 m.engineOn=false;m.turn=m.pitchIn=m.throttle=0
 S.runFlights(s,1.5)
 assert.ok(Math.hypot(m.gimbal,m.gimbalPitch)<.0001)
}

for(const [i,preset] of S.PRESETS.entries()){
 const m=S.createMission(preset.cfg,true),s=state(m)
 let peak=0,rollStep=null,held=0,cutoff,drift,sep,rate=0,coast=0,insertion=0
 for(let tick=0;tick<48000&&m.phase==='out';tick++){
  const was=m.body,before=body(m),beforeWarp=m.warp,lastQ=m.q
  S.runFlights(s,.05)
  if(m.body==='earth'&&m.height>30000&&m.height<70000){
   const dot=lastQ.reduce((a,v,j)=>a+v*m.q[j],0)
   insertion=Math.max(insertion,2*Math.acos(Math.min(1,Math.abs(dot))))
  }
  if(m.body!=='moon')continue
  if(was!==m.body){
   rollStep=Math.abs(wrap(body(m)-before))
   assert.ok(rollStep<.002,'Camera reference jumped during handoff')
  }
  if(m.burn){
   const a=S.thrustAxis(m)
   const radial=(a[0]*m.x+a[1]*m.y)/Math.hypot(m.x,m.y)
   assert.ok(radial>-.001,'Burning downwards during approach')
  }
  if(m.sub!=='descent'||m.height<=4000)continue
  if(beforeWarp===1&&m.warp===1)rate=Math.max(rate,Math.abs(wrap(body(m)-before))/.05)
  if(m.burn)peak=Math.max(peak,Math.abs(m.gimbal))
  if(!m.milestones.brakeEnd)continue
  if(!cutoff){
   cutoff=m.time;held=m.stageIdx
   drift=Math.abs(m.x*m.vy-m.y*m.vx)/Math.hypot(m.x,m.y)
   assert.ok(drift<.23&&m.x*m.vx+m.y*m.vy<0)
  }
  if(m.time-cutoff<9){
   assert.equal(m.warp,1)
   assert.equal(m.burn,0)
   coast++
   if(m.stageIdx>held&&!sep){
    sep=m.time
    assert.ok(m.debris.some(d=>d.age<=.051))
    assert.ok(sep-cutoff>=.69&&sep-cutoff<=.76)
   }
  }
 }
 assert.ok(insertion>0&&insertion<.035,'Insertion jump '+deg(insertion)+' deg')
 assert.ok(m.rcs.kg>0&&m.rcs.kg<m.rcs.maxKg)
 assert.ok(rollStep!=null&&cutoff&&peak>.035&&peak<=S.TVC_LIMIT+.00001)
 assert.ok(coast>=178)
 assert.ok(rate<.56,'Lunar attitude rate '+deg(rate)+' deg/s')
 if(held<m.stages.length-1)assert.ok(sep)
 if(i===3)assert.ok(held===2&&sep&&peak>.09)
 assert.ok(m.phase==='landed'&&m.impactSpeed<2)
 console.log(preset.name,'insertion',deg(insertion),'deg, handoff',deg(rollStep),'deg; peak joint',deg(peak),'deg; coast',coast,'steps; touchdown',m.impactSpeed.toFixed(2),'m/s')
}

// After waiting on the pad the same rocket can meet Lunara on a steep
// inbound leg. The thrust line must stay above the rotating horizon
// while the ship turns from retrograde to tangential braking.
// Different arrival windows with both primaries pulling on the craft.
// Keep the original cases too, including saves en route before v3.
for(const [i,delay,legacy] of [[1,41,true],[1,62.38,true],[2,1417,true],[2,41],[2,62.38],[3,1417]]){
 const m=S.createMission(S.PRESETS[i].cfg,false),s=state(m)
 if(legacy)delete m.physics
 S.runFlights(s,delay)
 assert.equal(m.sub,'pad')
 S.pilot(m,{auto:true})
 let lowest=1,steep=false,hot=0,offset=false
 for(let n=0;n<48000&&m.phase==='out';n++){
  S.runFlights(s,.05)
  if(m.body==='moon'&&!legacy&&!offset){
   // The new transfer targets a higher periapsis. Simulate a 48 m/s
   // transverse capture error to exercise the same steep branch.
   const radius=Math.hypot(m.x,m.y)
   m.vx-=48*m.y/radius;m.vy+=48*m.x/radius
   offset=true
  }
  if(m.body!=='moon'||m.sub!=='descent'||m.milestones.brakeEnd!=null)continue
  const r=Math.hypot(m.x,m.y)
  if((m.x*m.vx+m.y*m.vy)/r<-50)steep=true
  if(!m.burn)continue
  const a=S.thrustAxis(m)
  lowest=Math.min(lowest,(a[0]*m.x+a[1]*m.y)/r)
  hot++
 }
 assert.ok(steep&&hot>100&&m.milestones.landerSeparation)
 assert.ok(lowest>=0,'Downward thrust after waiting '+delay+' s on pad')
 assert.ok(m.phase==='landed'&&m.impactSpeed<2)
 console.log('Delayed launch',delay,'s, minimum thrust elevation',deg(Math.asin(lowest)),'deg')
}

// Extended release exercise. Vary frame timing, reload during contact
// and drilling, then return with both cargo types in a throwaway town.
if(process.argv.includes('--matrix')){
 const offsets=[0,.35,2.8,8.6,19.4,41,62.38,156,541,1417]
 let completed=0,min=Infinity,max=0,maxG=0
 for(const preset of S.PRESETS)for(const [n,delay] of offsets.entries()){
  let m=S.createMission(preset.cfg,false)
  const ore=n%2,town={lots:[[29,1]],xp:0,minerals:[0,0],mission:m},s={towns:[town]}
  S.runFlights(s,delay)
  assert.equal(m.sub,'pad')
  S.pilot(m,{auto:true})
  let reload=false,weightless=false,returned=false
  for(let i=0;i<56000&&m.phase==='out';i++){
   S.runFlights(s,i%8===0?.078:i%7===1?.032:1/(14+(i*17+n)%54))
   if(i===1550||(!reload&&m.gear?.elapsed>.09)){
    m=town.mission=clone(m)
    if(m.gear)reload=true
   }
   if(m.sub==='coast_moon'&&m.gForce===0&&S.instruments(m).coast)weightless=true
   if(m.body==='earth'&&((m.height>3700&&m.height<4800)||(m.height>180000&&m.height<230000))){
    assert.ok(m.x*m.vx+m.y*m.vy>0,'Lost altitude in ascent')
   }
  }
  assert.equal(m.phase,'landed',preset.name+' '+delay+' '+m.reason)
  assert.ok(weightless&&reload&&m.gear.settled)
  assert.ok(m.gear.touching>=3&&m.gear.peak<m.gear.travel&&m.impactSpeed<2)
  assert.ok(m.gear.bare===!m.hasLegs)
  const last=m.stages.at(-1)
  assert.equal(S.instruments(m).fuelPct,Math.round(100*last.fuel/last.maxFuel))
  min=Math.min(min,m.impactSpeed);max=Math.max(max,m.impactSpeed)
  const dv=m.dvLeft
  m.phase='drill';m.age=0;m.ore=ore
  S.runFlights(s,4)
  assert.equal(m.phase,'drill')
  m=town.mission=clone(m)
  S.runFlights(s,11)
  assert.equal(m.phase,'loaded')
  assert.ok(m.dvLeft<=dv+.00001)
  const cargo=m.cargo
  S.launchReturn(m)
  for(let k=0;k<30000&&m.phase==='back';k++){
   S.runFlights(s,.083)
   if(m.chute>=2){
    returned=true;maxG=Math.max(maxG,m.gForce)
    assert.ok(m.gForce<3.4,'Canopy load '+m.gForce)
   }
  }
  assert.equal(m.phase,'done',preset.name+' '+delay+' '+m.reason)
  assert.ok(returned&&m.rcs.kg>0&&m.impactSpeed<=8)
  assert.equal(town.minerals[ore],cargo)
  assert.equal(town.xp,35)
  S.runFlights(s,60)
  assert.equal(town.minerals[ore],cargo)
  assert.equal(town.xp,35)
  completed++
  if(n===offsets.length-1)console.log(preset.name,'10 round trips')
 }
 console.log(completed,'missions, touchdown range',min,max,'peak canopy g',maxG)
}
