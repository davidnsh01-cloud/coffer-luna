// Open the actual public shortcut, including on a clean profile with no
// mayor, no launch site and the small-screen controls. Only test saves.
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
  const shot=async label=>{if(out)await page.screenshot({path:path.join(out,mode+'-show-'+label+'.jpg'),quality:91})}
  await page.goto(url.href,{timeout:90000})
  await page.waitForSelector('#sfsLaunchBtn',{timeout:90000})
  assert.match(await page.locator('#bayLabel').innerText(),/Рассвет/)
  // Freeze only the outer world clock. Run the same timed mission bank
  // and UI dispatcher, skipping rendering between the sampled events.
  const funds=await page.evaluate(()=>{
   const raf=requestAnimationFrame
   window.requestAnimationFrame=f=>f===frame?0:raf(f)
   window.wallet=()=>Object.values(s.towns).map(t=>[t.id,t.cash,t.xp])
   return wallet()
  })
  await shot('hangar')
  await hit('#sfsLaunchBtn')
  assert.equal(await page.evaluate(()=>activeMission()?.sub),'pad')
  await page.evaluate(()=>{window.cameraNode=document.getElementById('flight3dCanvas');window.demoTick=()=>missionFrame(performance.now()+200,.12)})
  await hit('#autoBtn')
  await page.evaluate(()=>{demoTick();syncFlightControls(activeMission())})
  assert.equal(await page.locator('#warpLbl').innerText(),'Ускорить')
  const clipped=await page.evaluate(()=>{
   const els=[...document.querySelectorAll('#sfsTopLeftBtns button,#sfsWarpCtrl button')].filter(e=>e.offsetWidth)
   return els.filter(e=>{
    const b=e.getBoundingClientRect()
    return b.left<0||b.right>innerWidth||document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('button')!==e
   }).map(e=>e.id||e.textContent)
  })
  assert.deepEqual(clipped,[])
  await hit('#warpLbl')
  assert.equal(await page.evaluate(()=>reelPace),true)
  await shot('go')
  if(mobile)await hit('#flightPhoto')
  else await page.keyboard.press('h')
  assert.equal(await page.locator('#autoBtn').isVisible(),false)
  async function advance(to){
   const result=await page.evaluate(to=>{
    const t=testFlightTown,m=t.mission,state={towns:[t]},start=m.phase
    let frames=0
    while(m.phase===start&&!(to==='orbit'&&m.milestones.leo)&&!(to==='entry'&&m.chute===3)&&frames++<5000){
     const dt=1/(frames%4===0?18:43)
     Space.runFlights(state,dt*demoRate(m))
    }
    demoTick()
    return {phase:m.phase,frames,body:m.body,h:m.height,T:fmtTime(m.time),same:window.cameraNode===document.getElementById('flight3dCanvas'),cargo:m.cargo,shield:m.shieldLeft,events:m.milestones,v:m.impactSpeed,why:m.reason}
   },to)
   console.log(to,result)
   assert.ok(result.frames<5000)
   assert.ok(result.T.split(':').length<=3)
   if(to!=='done')assert.ok(result.same)
   await shot(to)
   return result
  }
  const orbit=await advance('orbit')
  assert.ok(orbit.events.leo&&orbit.events.fairing>21500)
  if(mobile)await page.touchscreen.tap(150,381)
  else await page.keyboard.press('h')
  assert.equal(await page.locator('#autoBtn').isVisible(),true)
  const landed=await advance('landed')
  assert.ok(landed.body==='moon'&&landed.phase==='landed'&&landed.v<3)
  await hit('#earthView')
  await page.evaluate(()=>demoTick());await shot('home')
  await hit('#flightPhoto');await page.evaluate(()=>demoTick());await shot('photo')
  if(mobile)await page.touchscreen.tap(150,381)
  else await page.keyboard.press('h')
  await hit('#surfaceDock button.action')
  assert.equal((await advance('loaded')).cargo,6)
  await hit('#surfaceDock button.action')
  const entry=await advance('entry')
  assert.ok(entry.events.capsule&&entry.events.drogue>entry.events.canopy&&entry.shield>0)
  assert.equal((await advance('done')).phase,'done')
  assert.match(await page.locator('#flightReceipt').innerText(),/Экипаж вернулся/)
  assert.deepEqual(await page.evaluate(()=>wallet()),funds)
  assert.deepEqual(await page.evaluate(()=>testFlightTown.minerals),[6,0])
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
