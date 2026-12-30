// Measure body-frame impulses and free spin separately from camera and AP.
const assert=require('node:assert/strict'),S=require('./src/space.js')
const near=(x,y,e=1e-9)=>assert.ok(Math.abs(x-y)<e,x+' vs '+y)
const axes=[['pitchIn','wx','x'],['rollIn','wy','y'],['turn','wz','z']]
const clone=x=>JSON.parse(JSON.stringify(x))
const dt=1/60
function coast(changes={}){
 const m=S.createMission(S.PRESETS[3].cfg,false)
 Object.assign(m,{body:'moon',y:S.MOON.r+28000,stageIdx:2,sub:'loi',sas:'off',fairingOpen:true,
  engineOn:false,throttle:0,actualBurn:0,...changes})
 S.computeInertia(m)
 return m
}
function advance(m,n){
 for(let i=0;i<n;i++)S.motion(m,dt)
 return m
}
const reference=advance(coast(),1)
for(const [i,[control,speed,duty]] of axes.entries())for(const sign of [-1,1]){
 const m=coast({[control]:sign}),r=m.rcs
 const mass=S.massOf(m),{roll,span,force}=r.mount
 const inertia=i===1?m.rollI:m.moi,arm=i===1?roll:span
 S.motion(m,dt)
 assert.equal(r.flash[i],sign)
 assert.equal(r.pulses,1)
 assert.equal(m.burn,0)
 assert.ok(m[speed]*sign>0&&Math.abs(r[duty])<=1)
 const kns=r[duty]*force*dt
 near(m[speed]*inertia+r.wheel[i],kns*arm)
 near(r.spent,Math.abs(kns)*2000/(S.RCS_ISP*S.G0))
 near(1000*(mass-S.massOf(m)),r.spent)
 for(const key of ['vx','vy','vz','x','y','z'])near(m[key],reference[key])
 near(m.q[i],Math.sin(m[speed]*dt/4))
 // A new frame from JSON must integrate identically during a live pulse.
 const resume=clone(m)
 advance(m,65);advance(resume,65)
 assert.deepEqual(clone(m),clone(resume))
 assert.ok(m[speed]*sign>.026&&r.kg>0)
 near(Math.hypot(...m.q),1)
}
// Taking the wheel during a coast cancels warp, not angular momentum.
{
 const m=coast({auto:true,wz:.16,warp:48,bankWarp:48,bank:.72})
 m.rcs.heading=1.286;m.angle=2
 const q=m.q.slice(),gas=m.rcs.kg
 S.pilot(m,{turn:-1})
 assert.ok(!m.auto&&m.warp===1&&m.turn===-1)
 near(m.angle,1.286);near(m.wz,.16);near(m.bank,.015)
 near(m.rcs.kg,gas);assert.deepEqual(m.q,q)
 S.pilot(m,{auto:true});S.pilot(m,{turn:0})
 assert.ok(m.auto&&m.turn===0)
}
// A last fraction of a pulse must not magically sustain a commanded slew.
{
 const m=coast({turn:1}),r=m.rcs
 r.kg=.00021;r.spent=r.maxKg-r.kg
 r.wheel[2]=-S.WHEEL_LIMIT
 const impulse=r.kg*S.RCS_ISP*S.G0/2000
 S.motion(m,dt)
 near(m.wz*m.moi,impulse*r.mount.span)
 near(r.kg,0)
 const w=m.wz
 advance(m,150)
 near(m.wz,w)
 assert.deepEqual(r.flash,[0,0,0])
 assert.equal(r.pulses,1)
 near(r.spent,r.maxKg)
}
// Free asymmetric rates must not damp out or gain energy without external torque.
{
 const m=coast({wx:.72,wy:1.02,wz:-.35})
 const energy=()=>m.moi*(m.wx*m.wx+m.wz*m.wz)+m.rollI*m.wy*m.wy
 const angular=()=>S.qRot(m.q,m.moi*m.wx,m.rollI*m.wy,m.moi*m.wz)
 const initial=energy(),L=angular()
 advance(m,2100)
 near(energy(),initial,1e-7)
 near(Math.hypot(...m.q),1)
 near(Math.hypot(...angular().map((v,i)=>v-L[i]))/Math.hypot(...L),0,.001)
 assert.equal(m.rcs.spent,0)
}
// A pointing command cannot overwrite orientation or arrest inertia.
{
 const m=coast({sas:'radial_in'})
 const seen=new Set()
 for(let i=0;i<1100;i++){
  const q=m.q
  S.motion(m,dt)
  const arc=2*Math.acos(Math.min(1,Math.abs(q.reduce((k,v,j)=>k+v*m.q[j],0))))
  assert.ok(arc<(i?.016:.001))
  seen.add(m.rcs.flash[2])
 }
 assert.ok(seen.has(-1)&&seen.has(1))
 assert.ok(S.qRot(m.q,0,1,0)[1]<-.9999&&Math.abs(m.wz)<.003)
}
// Staging preserves attitude, rate and remaining gas. Only the usable geometry changes.
{
 const m=advance(coast({turn:-1}),56),r=m.rcs
 const {kg,mount}=r,q=m.q.slice(),w=m.wz
 S.stageRocket(m)
 assert.equal(m.stageIdx,3)
 assert.ok(r.mount.span<mount.span&&r.mount.span>0)
 assert.deepEqual(m.q,q);near(m.wz,w);near(r.kg,kg)
 assert.deepEqual(r.flash,[0,0,0])
 m.turn=m.cmdYaw=0;r.wheel[2]=.89*S.WHEEL_LIMIT
 S.motion(m,dt)
 near(m.wz,w)
}
console.log('Attitude: 3 axes, paired impulses, propellant limit, free spin, recovery, save and staging passed')
