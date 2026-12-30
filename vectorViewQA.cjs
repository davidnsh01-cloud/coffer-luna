// Verify actual control events, joints and screen coordinates during lunar capture.
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const [mode='mobile',out,source]=process.argv.slice(2),mobile=mode!=='desktop'
const url=source?new URL(source):pathToFileURL(path.resolve('Selene.html'))
url.searchParams.set('hangar','1')
async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:mobile?{width:Number(mode)||375,height:812}:{width:1318,height:788},isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,540))})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,380))}})
  const hit=sel=>page.locator(sel).first()[mobile?'tap':'click']({timeout:20000})
  const shot=async label=>{if(out)await page.screenshot({path:path.join(out,mode+'-approach-'+label+'.jpg'),quality:91})}
  await page.goto(url.href,{timeout:90000})
  await page.waitForSelector('#sfsLaunchBtn',{timeout:90000})
  assert.match(await page.locator('#bayLabel').innerText(),/Рассвет/)
  await page.evaluate(()=>{
   const raf=requestAnimationFrame
   window.requestAnimationFrame=f=>f===frame?0:raf(f)
   const update=THREE.PerspectiveCamera.prototype.updateMatrixWorld
   THREE.PerspectiveCamera.prototype.updateMatrixWorld=function(...args){
    const ok=update.apply(this,args)
    if(this.far===260000)window.ext=this
    return ok
   }
   const fire=RocketArt.fireJets
   RocketArt.fireJets=(ports,...args)=>{fire(ports,...args);window.valves=ports}
   const steer=RocketArt.steer
   RocketArt.steer=(eg,...args)=>{steer(eg,...args);window.bells?.push(eg)}
  })
  await hit('#sfsLaunchBtn')
  await hit('#autoBtn')
  const initial=await page.evaluate(()=>{
   const m=activeMission(),cv=document.getElementById('flight3dCanvas')
   const world={towns:[testFlightTown]}
   let cost=0
   window.go=pred=>{
    while(pred()&&m.phase==='out'&&cost++<44000)Space.runFlights(world,.05)
    if(cost>=44000||m.phase!=='out')throw Error(m.phase+' / '+m.time+' / '+m.sub)
   }
   window.draw=(dt=.05)=>{
    window.bells=[]
    syncFlightControls(m)
    paintFlightDeck(m,dt)
    if(!bells.length||cv.hidden)throw Error('Flight canvas not rendered')
    const eg=bells.find(e=>e.key.startsWith('e_'))
    let group=eg.pivot
    while(group.name!=='SELENE • Vehicle')group=group.parent
    // The jettisoned halves are no longer the tip of the craft.
    const stack=[...m.payloadParts,...m.stages.slice(m.stageIdx).flatMap(s=>s.parts)]
    const shape=Space.extent(stack)
    if(m.fairingOpen)shape.top=Math.min(...stack.map(p=>p[2]))
    return [shape.top,(shape.top+shape.bottom)*.5,shape.bottom].map(y=>{
     const p=group.localToWorld(new THREE.Vector3(0,((shape.top+shape.bottom)*.5-y)*Space.CELL_M,0)).project(ext)
     return [p.x,p.y]
    })
   }
   go(()=>m.time<38)
   draw()
   return {n:bells.length,distinct:new Set(bells.map(e=>e.pivot)).size,
    hot:bells.filter(e=>e.flames[0].fg.visible).length,
    resting:bells.filter(e=>!e.flames[0].fg.visible&&!e.pivot.rotation.x&&!e.pivot.rotation.z).length}
  })
  assert.deepEqual(initial,{n:15,distinct:15,hot:11,resting:4})
  const transition=await page.evaluate(()=>{
   const m=activeMission()
   go(()=>!Space.lunarTransfer(m))
   const step=()=>Space.runFlights({towns:[testFlightTown]},.05)
   while(m.body==='earth'&&Space.lunarTransfer(m)?.range>Space.MOON.soi+600)step()
   Flight3D.resetCamera()
   let before=draw()
   while(m.body==='earth'){
    step()
    const after=draw()
    if(m.body==='moon'){
     const jumps=after.map(([x,y],i)=>Math.hypot(x-before[i][0],y-before[i][1]))
     return {jumps,after,stage:m.stageIdx}
    }
    before=after
   }
  })
  assert.equal(transition.stage,2)
  assert.ok(Math.max(...transition.jumps)<.01,JSON.stringify(transition))
  assert.ok(transition.after.flat().every(x=>Math.abs(x)<.99))
  await shot('arrive')
  await page.evaluate(()=>{
   const m=activeMission()
   go(()=>m.sub!=='descent'||m.speed>11)
   draw()
  })
  const toggle=()=>mobile?hit('#flightNozzles'):page.keyboard.press('n')
  await toggle()
  const servo=async peak=>page.evaluate(peak=>{
   const m=activeMission()
   if(peak)go(()=>Math.abs(m.gimbal)<.105)
   draw()
   const live=bells.filter(e=>e.flames[0].fg.visible)
   const part=e=>e.pivot.localToWorld(new THREE.Vector3()).project(ext)
   const radius=e=>e.pivot.localToWorld(e.flames[0].fg.position.clone()).project(ext)
   return {
    active:Flight3D.engineView(),angle:m.gimbal,stage:m.stageIdx,count:live.length,
    mount:live.map(e=>part(e).x),rim:live.map(e=>radius(e).x),
    fixed:bells.flatMap(e=>e.rams.map(({bar,rest,start})=>{
     const anchor=new THREE.Vector3(0,-rest*.5,0).applyMatrix4(bar.matrix).applyQuaternion(e.pivot.quaternion)
     return anchor.distanceTo(start)
    })),
    joint:live.map(e=>e.pivot.rotation.z),
    lit:live.every(e=>e.flames[0].fg.visible&&e.flames[0].fg.parent===e.pivot)
   }
  },peak)
  const a=await servo(false)
  await shot('before')
  const b=await servo(true)
  await shot('tilt')
  assert.ok(a.active&&b.active&&b.lit&&b.count===2&&b.stage===2)
  assert.ok(Math.max(...b.fixed)<1e-6)
  for(let i=0;i<2;i++){
   assert.ok(Math.abs(a.mount[i]-b.mount[i])<.001)
   assert.ok(Math.abs(a.rim[i]-b.rim[i])>.024,'No visible nozzle movement')
   assert.ok(Math.abs(b.joint[i])>.09&&Math.abs(b.joint[i])<=Math.PI/24)
   assert.ok(Math.abs(b.joint[i]-b.angle)<.024,'The joint must track the signed command, including countersteer')
  }
  await toggle()
  const release=await page.evaluate(()=>{
   const m=activeMission(),s={towns:[testFlightTown]}
   go(()=>!m.milestones.brakeEnd)
   if(Flight3D.engineView())throw Error('Engine view did not close')
   Flight3D.resetCamera()
   let nose=draw()[0],jump=0
   while(m.stageIdx===2&&m.time-m.milestones.brakeEnd<2){
    Space.runFlights(s,.05)
    const next=draw()[0]
    jump=Math.max(jump,Math.hypot(next[0]-nose[0],next[1]-nose[1]))
    nose=next
   }
   return {stage:m.stageIdx,jump,count:bells.length,lit:bells.some(e=>e.flames[0].fg.visible)}
  })
  assert.equal(release.stage,3)
  assert.ok(!release.lit&&release.count===4&&release.jump<.04,JSON.stringify(release))
  await shot('release')
  for(const sign of [-1,1]){
   const live=await page.evaluate(sign=>{
    const m=activeMission()
    go(()=>m.time-m.milestones.landerSeparation<(sign<0?2.55:4.55)||
     m.rcs.flash[2]!==sign||m.rcs.hold[2]<.1)
    draw()
    // Subtract the exhaust momentum at the actual outlet position.
    // A lit sprite alone does not prove the ports produce a couple.
    const force=new THREE.Vector3(),moment=new THREE.Vector3(),width=[]
    const active=valves.filter(j=>j.out.visible)
    for(const {out,jet} of active){
     const d=new THREE.Vector3(0,1,0).applyQuaternion(out.quaternion)
     force.sub(d);moment.sub(new THREE.Vector3().crossVectors(out.position,d))
     const a=out.localToWorld(new THREE.Vector3()).project(ext)
     const b=out.localToWorld(new THREE.Vector3(0,jet.scale.y,0)).project(ext)
     width.push(Math.hypot(b.x-a.x,b.y-a.y)*jet.material.uniforms.strength.value)
    }
    return {n:active.length,force:force.length(),span:moment.z,arm:m.rcs.mount.span,width,at:m.time-m.milestones.landerSeparation,w:m.wz,burn:m.burn}
   },sign)
   assert.ok(live.n===2&&live.at<7&&live.w<0&&live.burn===0,JSON.stringify(live))
   assert.ok(live.force<1e-6&&Math.abs(live.span-sign*live.arm)<1e-6)
   assert.ok(Math.min(...live.width)>.04,'Both opposed plumes must read in frame')
   await shot(sign===-1?'jets':'brake')
  }
  assert.deepEqual(errors,[])
  console.log(mode,{initial,transition,release,tilt:b.joint,offset:b.rim.map((x,i)=>x-a.rim[i])})
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
