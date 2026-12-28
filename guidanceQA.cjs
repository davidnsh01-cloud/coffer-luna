// Flight cadence is different in Solo, LAN and the VAB simulator.
const S=require('./src/space.js'),assert=require('node:assert/strict')
function loop(cfg,intervals,save){
 let s={towns:[{lots:[[29,1]],mission:S.createMission(cfg),xp:0}]}
 let times=[],i=0
 for(const phase of ['out','drill','back']){
  for(let t=0;t<3700;){
   let dt=intervals[i++%intervals.length]
   S.runFlights(s,dt);t+=dt
   if(save&&i%997===0)s=JSON.parse(JSON.stringify(s))
   if(s.towns[0].mission.phase!==phase)break
  }
  let m=s.towns[0].mission
  if(phase==='out'){
   assert.equal(m.phase,'landed',m.reason);assert(m.milestones.liftoff&&m.milestones.leo&&m.milestones.moonSoi)
   times.push([m.time,m.impactSpeed,m.stageIdx]);m.phase='drill';m.age=0
  }else if(phase==='drill'){
   assert.equal(m.phase,'loaded');S.launchReturn(m)
  }else{
   assert.equal(m.phase,'done',m.reason);assert(m.chute===3&&m.milestones.drogue>m.milestones.canopy)
   times.push([m.time,m.impactSpeed,m.stageIdx])
   assert.equal(s.towns[0].xp,35)
   S.runFlights(s,1);assert.equal(s.towns[0].xp,35)
  }
 }
 return times
}
for(const p of S.PRESETS){
 const a=loop(p.cfg,[1/60],false),b=loop(p.cfg,[.1,.317,.018,.162,.02,1.5,.04],true)
 console.log(p.name,a)
 assert.deepEqual(a,b)
}
console.log('Guidance and return matched for all presets')
