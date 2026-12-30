// Compare acceleration, not pictures: coasting in a strong field reads
// zero proper g. Both frames must describe the same inertial trajectory.
const assert=require('node:assert/strict'),S=require('./src/space.js')
const E=S.EARTH,L=S.MOON
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
function coast(body,h){
 const m=S.createMission(S.PRESETS[3].cfg,false)
 Object.assign(m,{body:body.id,sub:'loi',stageIdx:m.stages.length-1,sas:'off',y:body.r+h,height:h})
 S.computeInertia(m);return m
}
{
 const t=4000,u=S.lunarBody(t)
 for(const z of [0,1000,300000]){
  const x=-140000,y=95000
  const earth=S.gravityAt(E,u.x+x,u.y+y,z,t),local=S.gravityAt(L,x,y,z,t)
  for(let k=0;k<3;k++)near(local[k]-[u.x,u.y,0][k]*L.omega**2,earth[k],1e-12)
 }
 const out=coast(E,50000)
 Object.assign(out,{time:t,x:u.x,y:u.y,z:L.soi*1.12,vx:u.vx,vy:u.vy})
 S.motion(out,.1)
 assert.equal(out.body,'earth','Must include out-of-plane distance')
 out.z=L.soi*.94
 S.motion(out,.1)
 assert.equal(out.body,'moon')
 near(out.z,L.soi*.94,.002)
 near(out.gForce,0)
}
for(const body of S.PLANETS){
 const t=714,p=S.planetPos(body.id,t),r=body.soi*1.012
 const a=S.gravityAt(body,0,0,r,t),b=S.gravityAt(S.SUN,p.x,p.y,r,t)
 for(let k=0;k<3;k++)near(a[k]-[p.x,p.y,0][k]*body.omega**2,b[k],1e-12)
}
// Three consecutive inclined orbits in a central field.
{
 const b=S.MARS,m=coast(b,68000)
 const r=m.y,speed=Math.sqrt(b.mu/r),period=2*Math.PI*r/speed
 m.vz=speed*.6;m.vx=speed*.8
 for(let i=0;i<3600;i++){
  S.motion(m,period/1200)
  near(m.gForce,0)
  assert.ok(S.instruments(m).coast)
 }
 near(m.x,0,.001);near(m.z,0,.001);near(m.y,r,.001)
 const orbit=S.orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r,m.z,m.vz)
 near(orbit.e,0,1e-9);near(orbit.period,period,.0001)
 near(orbit.hMag,r*speed,.01)
 near(S.instruments(m).gravity,b.mu/r**2)
}
// Unpowered tumble on all three axes through the largest warp steps.
{
 const m=coast(S.MARS,68000)
 Object.assign(m,{wx:.31,wy:.94,wz:-.41,vx:Math.sqrt(S.MARS.mu/m.y)})
 const momentum=()=>S.qRot(m.q,m.wx*m.moi,m.wy*m.rollI,m.wz*m.moi)
 const energy=()=>.5*(m.moi*(m.wx**2+m.wz**2)+m.rollI*m.wy**2)
 const h=momentum(),e=energy(),gas=m.rcs.kg
 for(let i=0;i<2000;i++){
  S.motion(m,1.6)
  const j=momentum()
  for(let k=0;k<3;k++)near(j[k],h[k],1e-9)
  near(energy(),e,1e-9);near(Math.hypot(...m.q),1,1e-12)
 }
 assert.equal(m.rcs.kg,gas)
}
// Conservation of the Jacobi constant in the rotating lunar system.
{
 const m=coast(E,70000),r=m.y
 m.vx=Math.sqrt(E.mu/r)
 const jacobi=()=>{
  const o=S.lunarBody(m.time),w=L.omega
  return w*w*(m.x*m.x+m.y*m.y)+2*E.mu/Math.hypot(m.x,m.y)+2*L.mu/Math.hypot(m.x-o.x,m.y-o.y)
   -(m.vx+w*m.y)**2-(m.vy-w*m.x)**2
 }
 const initial=jacobi()
 for(let i=0;i<3000;i++){
  S.motion(m,1.6)
  assert.equal(m.gForce,0);assert.ok(S.instruments(m).gravity>5)
 }
 near(jacobi()/initial,1,1e-9)
 console.log('Earth-Moon Jacobi relative drift',Math.abs(jacobi()/initial-1))
}
{
 const m=coast(L,23000),other=structuredClone(m),mass=S.massOf(m)
 const isp=m.stages[m.stageIdx].isp,dt=.12
 Object.assign(m,{throttle:1,engineOn:true,actualBurn:1})
 S.motion(m,dt);S.motion(other,dt)
 const dv=Math.hypot(m.vx-other.vx,m.vy-other.vy,m.vz-other.vz)
 near(dv,S.G0*isp*Math.log(mass/S.massOf(m)),1e-6)
 near(dv/dt,m.gForce*S.G0,1e-5)
 assert.ok(m.gForce>0&&!S.instruments(m).coast)
}
{
 const m=coast(L,450)
 m.vx=-L.omega*m.y
 near(S.instruments(m).groundSpeed,0)
 m.vz=4;m.vy=-3
 near(S.instruments(m).groundSpeed,5)
}
for(const preset of S.PRESETS){
 const m=S.createMission(preset.cfg,false)
 assert.equal(S.instruments(m).fuelPct,100)
 Object.assign(m,{sub:'ascent',y:E.r+45000,height:45000,vx:113,vy:318,vz:-31})
 for(const action of [S.jettison,S.stageRocket]){
  const before=S.massOf(m),prior={vx:m.vx,vy:m.vy,vz:m.vz},start=m.debris.length
  if(!action(m))continue
  assert.equal(S.instruments(m).fuelPct,100)
  const batch=m.debris.slice(start)
  near(batch.reduce((s,d)=>s+d.mass,S.massOf(m)),before)
  for(const k of ['vx','vy','vz']){
   const old=m[k],p=batch.reduce((s,d)=>s+d.mass*d[k],S.massOf(m)*old)
   near(p,before*prior[k],1e-6)
  }
 }
}
{
 const m=coast(E,2420)
 Object.assign(m,{phase:'back',sub:'chute',stageIdx:m.stages.length,capsule:true,chute:2,vy:-39})
 m.payloadDry=2.5
 let highest=0,last=0
 for(let j=0;j<80;j++){
  S.motion(m,.05)
  assert.ok(m.inflation>=last&&m.inflation-last<.006)
  highest=Math.max(highest,m.gForce);last=m.inflation
 }
 near(last,.32);assert.ok(highest>1&&highest<3.2)
}
console.log('3D gravity, frame continuity, free fall, variable mass, separation momentum and canopy load passed')
