// Launch a real rehearsal and inspect the GL surface through capture,
// descent, suspension travel and takeoff. No town or save is imported.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const [mode='mobile',out,source]=process.argv.slice(2)
async function main(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const mobile=mode!=='desktop'
  if(out)fs.mkdirSync(out,{recursive:true})
  const u=source?new URL(source):pathToFileURL(path.resolve('Selene.html'))
  u.searchParams.set('hangar','1')
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1196,height:738},isMobile:mobile,hasTouch:mobile})
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('error',m.text().slice(0,280))}})
  const hit=sel=>p.locator(sel).first()[mobile?'tap':'click']({timeout:30000})
  await p.goto(u.href,{timeout:100000});await p.waitForSelector('#sfsPresetBtn',{timeout:80000})
  await hit('#sfsPresetBtn');await hit('#sfsPresetPop button:has-text("Дальний рейс")')
  if(mobile)await hit('#bayDataBtn')
  assert.match(await p.locator('#sfsTargetBtn').innerText(),/Охрия/)
  await hit('#bayAuto')
  await p.evaluate(()=>{
   const before=THREE.Scene.prototype.onBeforeRender
   THREE.Scene.prototype.onBeforeRender=function(gl,scene,c,...rest){
    if(c.far===260000)window.planetScene=this
    return before?.call(this,gl,scene,c,...rest)
   }
   const raf=requestAnimationFrame
   window.requestAnimationFrame=f=>f===frame?0:raf(f)
  })
  await hit('#sfsLaunchBtn');await p.waitForSelector('#flight3dCanvas',{timeout:50000})
  assert.deepEqual(await p.evaluate(()=>[activeMission().auto,activeMission().target]),[true,'mars'])
  await hit('#warpLbl')
  let rl=0
  for(const [name,b,sub,h] of [
   ['wait','earth','leo'],['coast','sun','coast_moon'],['brake','mars','loi'],['down','mars','descent',5100],['dome','mars','descent',2310],['approach','mars','descent',630],['close','mars','descent',45],['pad','mars','descent',2],['leg','mars','contact'],['leave','mars','moon_ascent',null],['return','sun','coast_earth'],['chute','earth','chute']
  ]){
   if(name==='pad')await hit('#flightPads')
   const state=await p.evaluate(([name,b,sub,h])=>{
    const m=activeMission(),session={towns:[testFlightTown]}
    if(name==='leave'){
     for(let i=0;i<100&&m.phase==='out';i++)Space.runFlights(session,.13)
     if(m.phase!=='landed')throw Error('Failed to settle '+m.phase)
     Space.launchReturn(m)
     Space.runFlights(session,15)
    }
    const dt=.035
    let i=0
    while((m.body!==b||m.sub!==sub||h&&m.height>h)&&i<15000&&['out','back'].includes(m.phase)){
     advanceRehearsal(session,m,dt);i++
    }
    flightPage.metaAt=0
    syncFlightControls(m)
    for(let j=0;j<3;j++)paintFlightDeck(m,.1)
    if(b==='mars'){
     const soil=planetScene.getObjectByName('Local terrain')
     if(!soil?.visible||!soil.receiveShadow)throw Error('No planetary ground')
     if(window.surfaceId&&window.surfaceId!==soil.id)throw Error('Ground swapped in flight')
     window.surfaceId=soil.id
     if(name==='leg'){
      if(!Flight3D.gearView())throw Error('Gear camera disabled')
      const gaps=[]
      planetScene.traverseVisible(o=>{
       if(o.name!=='Landing foot')return
       const pos=o.getWorldPosition(new THREE.Vector3())
       const hit=new THREE.Raycaster(pos,new THREE.Vector3(0,-1,0)).intersectObject(soil,false)[0]
       gaps.push(hit?Math.abs(hit.distance-o.geometry.parameters.height/2):99)
      })
      if(gaps.length!==4||Math.max(...gaps)>.003)throw Error('Air gap '+gaps)
     }
    }
    return [m.body,m.sub,+(m.height||0).toFixed(1),m.time|0,+(i*dt).toFixed(1),document.querySelector('#sfsMetaTL').innerText.split('\n')[0],m.phase,m.reason]
   },[name,b,sub,h])
   console.log(name,state.join(' '));rl+=state[4]
   if(out)await p.screenshot({path:path.join(out,mode+'-'+name+'.jpg'),quality:92})
   assert.deepEqual(state.slice(0,2),[b,sub]);assert.ok(!h||state[2]<=h)
   if(name==='wait')assert.match(state[5],/Окно/)
   if(name==='return')assert.match(state[5],/Коррекция/)
  }
  assert.deepEqual(errors,[])
  console.log('Flight live demo',rl)
 }finally{await browser.close()}
}
main().catch(e=>{console.log(e);process.exitCode=1})
