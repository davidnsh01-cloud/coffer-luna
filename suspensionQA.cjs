// Deterministic, independent of WebGL and host tick cadence.
const assert=require('node:assert/strict'),S=require('./src/space.js')
const moon=S.MOON,copy=m=>JSON.parse(JSON.stringify(m))
const near=(got,want,tol=1e-8)=>assert.ok(Math.abs(got-want)<tol,got+' vs '+want+' ± '+tol)
const state=m=>({towns:[{mission:m,lots:[[29,1]],xp:0,minerals:[0,0]}]})
function drop(v=1.3,angle=0,slip=0,part=3,pitch=false){
 const m=S.createMission(S.PRESETS[part].cfg,false),a=angle*Math.PI/360
 const height=angle?.66:.031,y=moon.r+height,s=Math.sin(a),c=Math.cos(a)
 Object.assign(m,{body:'moon',sub:'descent',stageIdx:m.stages.length-1,sas:'off',y,height,
  q:pitch?[s,0,0,c]:[0,0,s,c],angle:Math.PI/2+a*2,wz:moon.omega,
  vx:-moon.omega*y+slip,vy:-v,legsOpen:m.hasLegs,deployment:m.hasLegs?1:0})
 S.computeInertia(m)
 return m
}
function settle(m,dt=[1/120],save=false){
 let world=state(m),trace=[]
 for(let j=0;j<3400&&m.phase==='out';j++){
  S.runFlights(world,dt[j%dt.length])
  const g=m.gear
  if(!g)continue
  if(m.sub==='contact'){
   assert.ok(!m.milestones.landed&&m.burn===0&&m.warp===1)
   assert.ok(!world.towns[0].xp&&!m.cargo)
   S.pilot(m,{throttle:1,warp:100,legs:false,stage:true})
   assert.ok(!m.throttle&&m.warp===1&&m.stageIdx===m.stages.length-1)
   if(save&&g.elapsed>.09&&g.elapsed<.8){world=copy(world);m=world.towns[0].mission}
  }
  const {stroke,load}=S.instruments(m)
  assert.ok(g.pads.every(f=>f.load>=0&&f.stroke>=0&&f.stroke<=g.travel))
  near(Math.hypot(...m.q),1)
  trace.push({t:g.elapsed,stroke,load,n:g.touching,v:m.vy})
 }
 return {m,trace}
}
{
 const {m,trace}=settle(drop()),g=m.gear
 assert.equal(m.phase,'landed',m.reason)
 assert.ok(g.elapsed>1.1&&g.elapsed<6&&g.touching===4)
 assert.ok(g.peak>.14&&g.peak<.30&&g.maxG>.5&&g.maxG<2)
 assert.ok(trace.some(f=>f.t<.42&&f.stroke>.14)&&trace.some(f=>f.v>.22))
 assert.ok(trace.some(f=>f.t>.6&&f.stroke<.047))
 assert.ok(g.pads.every(p=>p.stroke>.025&&p.stroke<.10&&p.load>0))
 near(m.gForce,.165,.004)
 near(Math.hypot(...S.groundVelocity(m)),0)
 const resumed=settle(drop(),[.09,.011,.042,.105,.017],true).m
 // All hidden state, including dampers, is in the mission JSON.
 assert.deepEqual(copy(resumed),copy(m))
 const before=copy(m),s=state(m),lon=()=>Math.atan2(m.y,m.x)-S.lunarBody(m.time).angle,a=lon()
 m.phase='drill';m.age=0;m.ore=0
 S.runFlights(s,4.5)
 assert.equal(m.phase,'drill');assert.equal(m.cargo,0)
 const partial=copy(m)
 assert.ok(m.gear.h<before.gear.h&&m.massNow>before.massNow)
 S.runFlights(s,5.5)
 assert.ok(m.gear.h<partial.gear.h&&m.massNow>partial.massNow)
 near(before.gear.h-m.gear.h,m.cargo*.06*m.gForce*S.G0/(4*78),.000003)
 const again=copy(partial)
 S.runFlights(state(again),5.5)
 assert.deepEqual(copy(again),copy(m))
 assert.equal(m.phase,'loaded');assert.ok(m.cargo>0)
 near(lon(),a)
 const start=copy(m)
 S.launchReturn(m)
 for(const k of ['x','y','z','vx','vy','vz'])near(m[k],start[k])
 S.runFlights(s,.065)
 assert.ok(m.gear.lifting&&m.gear.pads[0].stroke<before.gear.pads[0].stroke)
 S.runFlights(s,.56)
 assert.ok(m.gear.released&&m.gear.pads.every(f=>!f.stroke)&&m.height>.4)
 console.log('Compression',g.peak.toFixed(4),'m · static',(-before.gear.h).toFixed(4),'m · settled',g.elapsed.toFixed(2),'s')
}
for(const [a,pitch] of [[4,false],[-4,false],[4,true]]){
 const {m,trace}=settle(drop(.89,a,.11,3,pitch))
 assert.equal(m.phase,'landed',m.reason)
 assert.ok(trace.some(f=>f.n===1)&&trace.some(f=>f.n===4))
 const p=m.gear.pads.map(o=>o.peak)
 const [lo,hi]=pitch?[3,2]:a>0?[1,0]:[0,1]
 if(pitch)assert.ok(p[hi]>p[lo]+.04)
 else assert.ok(p[lo]>p[hi]+.04)
}
{
 const light=settle(drop(.52)).m,heavy=settle(drop(.52,0,0,2)).m
 assert.ok(heavy.gear.peak>light.gear.peak+.024)
 assert.ok(-heavy.gear.h> -light.gear.h)
 assert.ok(settle(drop(2)).m.gear.peak>light.gear.peak)
}
for(const m of [drop(7),drop(1.5,0,5),drop(2,57),drop(20)]){
 settle(m)
 assert.equal(m.phase,'lost');assert.ok(!m.milestones.landed&&m.reason&&m.cargo===0)
}
const quick=drop(5)
S.motion(quick,.85)
assert.ok(quick.phase==='lost'&&quick.gear.peak===S.LEG_STROKE)
console.log('Staggered contact on two axes, friction, overload, cargo, liftoff and mid-stroke restore passed')
