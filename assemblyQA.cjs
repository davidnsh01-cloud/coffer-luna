// Exercise every physical item in a launchable blueprint, including parts
// the six starter plans don't use. Only the engine and the editor are loaded.
const assert=require('node:assert/strict')
const S=require('./src/space.js'),A=require('./src/assembly.js'),P=S.PART_BY_ID
const copy=v=>JSON.parse(JSON.stringify(v)),used=new Set()
function close(a,b,e=1e-7){assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<e,a+' != '+b)}
function fit(bp,k,opts){
 const was=copy(bp),p=A.plan(bp,k,opts)
 assert.deepEqual(bp,was)
 assert.ok(p.bp,k+' · '+p.error)
 return p.bp
}
function stack(codes){
 let bp=A.fresh()
 for(const k of codes.split(' '))bp=fit(bp,k,P[k].isChute?{where:'above'}:{})
 return bp
}
function verify(bp){
 const d=S.design({bp})
 assert.ok(d.valid,bp.map(p=>p[0]).join('/')+' · '+d.errors.join(' · '))
 assert.deepEqual(d.badPorts,[])
 assert.deepEqual(d.overlapIdx,[])
 assert.deepEqual(d.disconnectedIdx,[])
 assert.ok(d.liftoffTwr>=1.01&&d.totalDv>0)
 assert.ok(S.bounds(bp))
 close(d.totalMass,bp.reduce((n,[k])=>n+P[k].dry+P[k].fuel,0))
 close(d.cost,bp.reduce((n,[k])=>n+P[k].cost,0))
 close(d.fuel,bp.reduce((n,[k])=>n+P[k].fuel,0))
 const m=S.createMission({bp},true)
 close(S.computeInertia(m).mass,d.totalMass)
 close(S.dvRemaining(m),d.totalDv)
 const stable=S.design(copy(d.cfg))
 close(stable.totalDv,d.totalDv)
 close(stable.cost,d.cost)
 for(const [k] of bp)used.add(k)
 return d
}
for(const preset of S.PRESETS)verify(preset.cfg.bp)
for(const i of [1,3]){
 const bp=A.steps(i).flatMap(x=>x.parts)
 const d=verify(bp)
 close(d.cost,S.design(S.PRESETS[i].cfg).cost)
 assert.deepEqual(bp.map(String).sort(),S.PRESETS[i].cfg.bp.map(String).sort())
}
for(const sequence of [
 'chute shield t_trim e_transfer t_3s e_3s',
 'chute shield fairing_l t_short e_4v t_6s e_6s',
 'chute_xl shield_plus t_6s e_6s sep_6 t_6l e_6s',
 'chute shield t_3s ad_32 e_main',
 'chute shield t_short ad_43 e_3s',
 'chute shield t_short ad_42 e_main',
 'chute shield t_6s ad_64 e_4s'
])verify(stack(sequence))
const base=stack('chute shield t_atlas e_4s')
verify(fit(base,'srb',{where:'side',sym:2}))
verify(fit(base,'sidepair',{where:'side',sym:4}))
for(const [k,cone,engine] of [['t_3s','cone_3','e_3s'],['t_hd','cone_4','e_4s']]){
 let bp=fit(base,'sep_r',{where:'side',sym:2,dir:1})
 bp=fit(bp,k,{where:'side',at:bp.findIndex(p=>p[0]==='sep_r'),sym:2})
 const at=bp.findIndex(p=>p[0]===k)
 bp=fit(bp,engine,{at,where:'below',sym:2})
 const nose=fit(bp,cone,{at,where:'above',sym:2})
 verify(nose)
 assert.ok(S.createMission({bp:nose}).dragRef<S.createMission({bp}).dragRef)
 assert.deepEqual(A.remove(nose,at,2).bp,base)
}
assert.deepEqual(S.PARTS.filter(d=>!used.has(d.id)),[])
assert.equal(used.size,S.PARTS.length)

// Refit a real historical diameter change. The original is immutable.
// The tank and its mounting blocks stay together across the inserted cone.
const old=[['pod',-1,0],['t_md',-1,2],['e_tiny',-1,5],['sep_4',-2,6],['t_xl',-2,7],['e_heavy',-2,12]]
const original=copy(old)
assert.match(S.design({bp:old}).error,/переход/)
const fixed=A.repair(old)
verify(fixed)
assert.deepEqual(old,original)
assert.equal(fixed.filter(p=>p[0]==='ad_24').length,1)
assert.ok(fixed.some(p=>p[0]==='sep_2'))
assert.deepEqual(A.repair(fixed),fixed)
const missing=[['pod',-1,0],['t_6s',-3,2],['e_6s',-3,8]]
assert.equal(verify(A.repair(missing)).cfg.bp.length,5)
assert.equal(A.plan(A.fresh(),'t_6s',{assist:false}).bp,undefined)
assert.equal(A.plan(A.fresh(),'t_6s').added.join(','),'ad_24,ad_46')
assert.ok(A.plan(A.fresh(),'__proto__').error)
assert.ok(A.plan(A.fresh(),'legs',{where:'side'}).error)
assert.ok(A.plan(A.fresh(),'t_md',{dir:7}).error)
assert.ok(!S.bounds([['pod',-1,0,NaN]]))
assert.ok(!S.bounds([['pod',-1.25,0]]))
assert.ok(!S.bounds([['pod',-1,0],['t_sm',-1,63]]))
assert.ok(!S.bounds(Array(81).fill(['pod',-1,0])))
assert.ok(!S.design({bp:[...base,['t_sm',-1,0]]}).valid)
assert.ok(!S.design({bp:[...base,['fin',8,1,8]]}).valid)
const asymmetric=fit(base,'srb',{where:'side',sym:1})
assert.match(S.design({bp:asymmetric}).errors.join(),/симметрию/)
const small=fit(stack('chute shield t_hd e_4s'),'srb_l',{where:'side',sym:2})
assert.match(S.design({bp:small}).error,/раньше ускорителей/)
verify(A.repair(small))
const early=A.fresh()
assert.ok(A.plan(early,'pod',{where:'above'}).error)
assert.ok(A.plan(stack('shield'),'chute',{where:'below'}).error)
const hero=S.PRESETS[3].cfg
const edited=fit(hero.bp,'t_6s',{where:'above',at:hero.bp.findIndex(p=>p[0]==='t_6l')})
assert.equal(verify(edited).fins,2.7)
assert.deepEqual(A.remove(edited,edited.findIndex(p=>p[0]==='t_6s')).bp,hero.bp)
const wrongShell=copy(hero.bp)
wrongShell.find(p=>p[0]==='fairing_stage')[0]='fairing_l'
assert.ok(S.design({bp:wrongShell}).errors.some(e=>e.includes('обтекатель')))
const noFin=S.createMission({bp:hero.bp.filter(([id])=>!P[id].fin)})
const normal=S.createMission(hero)
assert.ok(normal.finArm>0&&normal.finArea>0&&normal.dragRef>noFin.dragRef)
assert.ok(!S.jettison(normal)&&!S.stageRocket(normal)&&!S.recover(normal))
// The mass and stream that actually left each engine must agree with
// the tank readings, even while the rocket is still clamped to its pad.
for(const i of [2,3]){
 let m=S.createMission(S.PRESETS[i].cfg,false)
 m.engineOn=true;m.throttle=1
 for(let k=0;k<95;k++){
  const a=m.stages[0],b=m.stages[1],p=a.parallel
  const last=[p.left,p.core]
  S.motion(m,1/60)
  close(last[0]-p.left,p.booster*m.boostBurn/(60*p.isp*S.G0))
  close(last[1]-p.core,b.thrust*m.mainBurn/(60*b.isp*S.G0))
  close(p.left+p.core,a.fuel)
  close(S.computeInertia(m).mass,S.massOf(m))
 }
 assert.ok(m.milestones.liftoff)
 const before=copy(m.stages[0].parallel)
 m.throttle=0;m.engineOn=false
 S.motion(m,.04)
 if(before.solid)assert.ok(m.boostBurn>.99&&before.left>m.stages[0].parallel.left)
 else close(m.boostBurn,0)
 close(m.mainBurn,0)
 m=copy(m)
 const dry=S.massOf(m),st=m.stages[0],axial=m.stages[1].fuel+st.parallel.core
 assert.ok(S.stageRocket(m))
 close(dry-S.massOf(m),st.parallel.left+st.dry)
 close(m.stages[1].fuel,axial)
 assert.equal(m.debris.length,st.boosters)
 close(S.computeInertia(m).mass,S.massOf(m))
 assert.ok(m.debris.every(o=>o.parts.length>1))
}
// The forecast uses only a disposable town. Test both a full crew
// return with cargo and a legal but short-range launch that runs dry.
for(const [cfg,success] of [[hero,true],[{bp:stack('chute shield t_trim e_main')},false]]){
 const saved=copy(cfg),trial=A.forecast(cfg)
 let steps=0
 while(!trial.next())assert.ok(++steps<8801)
 assert.deepEqual(cfg,saved)
 assert.equal(trial.m.phase,success?'done':'lost')
 if(success){
  assert.equal(trial.m.cargo,6)
  assert.ok(trial.m.milestones.landingSpeed<3&&trial.m.impactSpeed<8)
 }else assert.ok(trial.reason&&trial.m.fuel===0)
}
// Exercise the automatic pressure gate, two shells and their release
// altitude. A second command cannot discard the same shell twice.
const airborne=S.createMission(hero)
for(let n=0;n<2200&&!airborne.fairingOpen;n++)S.motion(airborne,.05)
assert.ok(airborne.milestones.fairing>21500&&airborne.qDyn<24000)
assert.equal(airborne.debris.length,2)
assert.equal(airborne.debris[0].age,0)
assert.ok(!S.jettison(airborne))
assert.deepEqual(airborne.debris.map(p=>p.half),[-1,1])
const ms=S.createMission(hero)
S.motion(ms,.1)
const mass=S.massOf(ms),ref=ms.dragRef
assert.ok(S.jettison(ms))
close(mass-S.massOf(ms),P.fairing_stage.shell)
assert.ok(ms.dragRef>ref)
close(S.computeInertia(ms).mass,S.massOf(ms))
// Same re-entry state and speed, opposite capsule attitudes.
function entry(q){
 const m=S.createMission(hero,false)
 Object.assign(m,{phase:'back',sub:'reentry',x:0,y:S.EARTH.r+10200,vy:-2520,q,sas:'off',age:90})
 m.milestones.liftoff=true
 assert.ok(S.recover(m))
 assert.deepEqual(m.payloadParts.map(p=>p[0]).sort(),['chute_xl','pod','shield_plus'])
 S.motion(m,.038)
 return m
}
const shielded=entry([0,0,0,1]),nose=entry([0,0,1,0])
assert.ok(shielded.shieldLeft<nose.shieldLeft&&shielded.cabinHeat<nose.cabinHeat*.2)
assert.ok(!S.recover(shielded))
const legacy=copy(S.createMission(S.PRESETS[0].cfg))
delete legacy.model;delete legacy.shieldLeft;delete legacy.cabinHeat
S.runFlights({towns:[{mission:legacy,lots:[]}]},6)
assert.ok(Number.isFinite(legacy.height)&&legacy.height>1&&Number.isFinite(legacy.dvLeft))
console.log('Catalogue',used.size,'parts,',S.PRESETS.length,'presets. Ports, mass, fuel, staging, thermal protection and refits passed.')
