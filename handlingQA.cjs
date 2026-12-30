const assert=require('node:assert/strict'),S=require('./src/space.js')
function trial(preset,hz){
 const m=S.createMission(preset.cfg,false),s={towns:[{mission:m,lots:[]}]}
 const tick=n=>{for(let i=0;i<n;i++)S.runFlights(s,1/hz)}
 m.throttle=1;m.engineOn=true
 tick(hz/10)
 assert(m.actualBurn>0&&m.actualBurn<.4)
 tick(hz*.9+hz)
 assert.equal(m.sub,'ascent')
 m.turn=1;tick(hz)
 const turn=(m.angle-Math.PI/2)*180/Math.PI
 assert(turn>1&&turn<20)
 m.turn=0;tick(hz*4)
 assert(Math.abs(m.wz)<.04)
 assert.equal(m.rcs.spent,0,'A gentle turn under full thrust should not use the RCS reserve')
 return [turn,m.height,m.massNow,m.time]
}
for(let p of S.PRESETS){
 const a=trial(p,60)
 for(let hz of [20,30,120]){
 const b=trial(p,hz)
 a.forEach((n,i)=>assert(Math.abs(n-b[i])<1e-5,p.name+' '+hz+' '+a+' '+b))}
 console.log(p.name,a.map(v=>v.toFixed(2)))
}
