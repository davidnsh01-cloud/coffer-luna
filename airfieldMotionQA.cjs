// Gate, wheels, boarding and towing across complete cycles on both apron types.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [device='desktop',times='48']=process.argv.slice(2)
run(async({page,init})=>{
 await init(10026)
 const report=await page.evaluate(fps=>{
  const stats={remote:0,shuttle:0,handling:0,open:0,travel:0,shuttleSpeed:0,shuttleAngle:0,frames:0,visits:0,styles:[],maxStep:0,maxTurn:0,maxTug:0,maxVelocity:0,minGround:10,minRoll:99,legs:0,boarding:0,issues:{}}
  const saved=s
  let town,t
  const issue=(label,x)=>{
   const row=stats.issues[label]??={count:0}
   row.count++
   row.first??=[town,+t.toFixed(3),x]
  }
  zoom=1610
  for(town of [10026,69141,76076,0,10027,86019,13030,55060]){
   s=E.fresh()
   for(const d of cache.values())drop(d)
   const home=s.towns[town]=E.councilTown(s,town),net=E.network(home)
   const i=home.lots.findIndex(([k],i)=>!k&&net.access[i]&&!home.sites?.[i]&&!home.fields?.[i]&&!home.zones?.[i])
   home.lots[i]=[26,1+stats.visits%4]
   Regional.sync()
   const d=district(byId.get(town)),field=Regional.airport(town)
   const a=field.runway,e=district(field.c)
   const line=field.field.lines[0],start=line.offset
   stats.styles.push([cafeStyle(e.c),a.L,a.offset])
   stats.visits++
   let prior=null,prevTug=V(),previousVel=V(),point=V(),min=Infinity,max=-Infinity,run=0
   const baggage=[0,0,0]
   const visited=new Set(),oldBus=V(),oldQ=new T.Quaternion()
   let travel=0
   for(let frame=-6*fps;frame<=(AirTiming.off+6)*fps;frame++){
    t=frame/fps
    Airfield.animate(e,start+t)
    const o=a.now
    stats.frames++
    if(a.busOpen>.02&&a.shuttleAt>.001)issue('doors open on road',a.shuttleAt)
    if(a.platformOpen>.02&&a.shuttleAt<.999)issue('doors moving away from stop',a.shuttleAt)
    if(a.platformOpen>.9)stats.remote++
    if(a.busOpen>.9)stats.open++
    if(frame%4===0)for(const child of a.root.children){
     if(child.name==='airport staff'&&child.count>child.instanceMatrix.count)issue('staff batch overflow',child.count)
    }
    if(a.belt.visible){
     if(o.stage!=='boarding'||o.x!==a.parkX)issue('equipment blocks aircraft')
     stats.handling++
     a.suitcases(t,(p,i,q)=>{
      if(!Number.isFinite(p.x+p.y+p.z))issue('lost bag')
      if(q>.01&&q<.99){
       if(a.hatch.position.y<.112||a.belt.scale.z<.88)issue('stopped belt during transfer')
       baggage[i]+=1/fps
      }
     })
    }
    if(prior){
     const movement=a.bus.position.distanceTo(oldBus),yaw=a.bus.quaternion.angleTo(oldQ)
     travel+=movement
     stats.shuttleSpeed=Math.max(stats.shuttleSpeed,movement*fps)
     stats.shuttleAngle=Math.max(stats.shuttleAngle,yaw*fps)
     if(yaw*fps>3.65||movement*fps>2.76)issue('shuttle jump',[yaw*fps,movement*fps])
     if(movement>.001)stats.shuttle++
    }
    if(a.bus.position.x>a.back-.385&&Math.abs(a.bus.position.z-a.parkZ)<a.span)issue('shuttle entered terminal',a.bus.position.x)
    oldBus.copy(a.bus.position);oldQ.copy(a.bus.quaternion)
    if(a.now.t>AirTiming.push&&a.belt.visible)issue('late cargo')
    if(t>19&&t<25){
     for(const g of a.root.children)if(g.name==='airport staff'&&g.count>g.instanceMatrix.count)issue('lost passengers',g.count)
    }
    if(o.stage!=='cruise')visited.add(o.stage)
    const m=o.stage
    if(Math.abs(t-o.t)>.0001)issue('shifted schedule',o.t)
    if(!Number.isFinite(o.x+o.y+o.z+o.yaw+o.gear+o.pitch))issue('nan')
    if(o.gate>.5&&m!=='boarding')issue('boarding in motion',m)
    if(o.gate>.999){
     const pos=a.plane.localToWorld(a.entrance.position.clone())
     const stair=a.stairs.localToWorld(V(0,.207,0))
     const dist=pos.distanceTo(stair)
     if(dist>.106)issue('steps misaligned',dist)
     stats.boarding++
    }
    if(t>AirTiming.push+.01&&t<AirTiming.release-.01){
     const hitch=a.tug.localToWorld(V(0,.063,.337))
     const gear=a.plane.localToWorld(V(0,.061,.511))
     const span=hitch.distanceTo(gear)
     if(span>.029||o.steps>.001)issue('tow lost',span)
    }
    if(o.y<.02&&o.gear<.998)issue('gear retracted',o.gear)
    if(o.y<.001){
     const main=point.set(.164,.052,-.124).applyQuaternion(a.plane.quaternion).add(a.plane.position)
     if(Math.abs(main.y-.057-o.y)>.0001)issue('pivot shifted',main.y)
     if(m==='takeoff'&&o.pitch>.001&&o.pitch<.137)stats.rotate=(stats.rotate||0)+1
     for(const [x,z] of [[0,.511],[-.164,-.124],[.164,-.124]]){
      const v=point.set(x,.05,z).applyQuaternion(a.plane.quaternion).add(a.plane.position)
      stats.minGround=Math.min(stats.minGround,v.y-.05)
      if(v.y-.05<-.012)issue('wheel below runway',v.y)
      const p=a.point(v.x,v.z)
      if(!a.near(p,.001))issue('wheel off site',[v.x,v.z])
     }
    }
    if(m==='landing'){
     min=Math.min(min,o.z);max=Math.max(max,o.z)
     if(Math.abs(o.x)+Math.abs(o.yaw)>.00001)issue('touchdown oblique')
    }
    if(m==='takeoff'){
     run=Math.max(run,Math.abs(o.z-(a.short?a.offset+.911:3.035-a.L)))
     if(Math.abs(o.x)>.00001)issue('takeoff outside centre')
    }
    if(prior){
     const v=V(o.x-prior.x,o.y-prior.y,o.z-prior.z).multiplyScalar(fps)
     const speed=v.length(),delta=Math.acos(Math.max(-1,Math.min(1,Math.cos(o.yaw-prior.yaw))))
     const tug=prevTug.distanceTo(a.tug.position)*fps
     stats.maxTug=Math.max(stats.maxTug,tug)
     stats.maxStep=Math.max(stats.maxStep,speed/fps)
     stats.maxVelocity=Math.max(stats.maxVelocity,speed)
     stats.maxTurn=Math.max(stats.maxTurn,delta*fps)
     if(tug>2.1)issue('tug jump',tug)
     if(delta*fps>2.567)issue('aircraft turn',delta*fps)
     if(speed>9.8||speed>2.7&&['pushback','exit','release','taxi'].includes(m))issue('taxi jump',speed)
     if(t>17.51&&t<AirTiming.push-.01&&speed>.004)issue('rolling at gate',speed)
     if(Math.abs(v.x*Math.cos((o.yaw+prior.yaw)/2)-v.z*Math.sin((o.yaw+prior.yaw)/2))>.086)issue('side slip',speed)
     if(t>-5.7&&v.distanceTo(previousVel)>1.58)issue('abrupt velocity',v.distanceTo(previousVel))
     previousVel.copy(v)
    }
    prevTug.copy(a.tug.position);prior=o
   }
   for(const stage of ['approach','landing','exit','boarding','pushback','release','takeoff','climb'])if(!visited.has(stage))issue('missed stage',stage)
   if(baggage.some(t=>t<3))issue('rushed case',baggage)
   stats.minBaggage=Math.min(stats.minBaggage||100,...baggage)
   stats.minRoll=Math.min(stats.minRoll,max-min,run)
   if(run<4||max-min<3.7)issue('insufficient roll',[run,max-min])
   a.root.traverse(m=>{
    if(m.isInstancedMesh&&m.count>m.instanceMatrix.count)issue('crew overflow',m.count)
   })
   if(travel<1)issue("idle shuttle",travel)
   stats.travel+=travel
   const flight=Regional.phase(line,start+AirTiming.off+3)
   if(flight.wait||flight.fraction<=0)issue('map stayed at airport')
   stats.legs++
  }
  s=saved;Regional.sync()
  return stats
 },+times)
 console.log(JSON.stringify(report))
 assert.deepEqual(report.issues,{})
 assert.ok(report.remote>0&&report.rotate>report.visits*Number(times)*.65)
},{mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
