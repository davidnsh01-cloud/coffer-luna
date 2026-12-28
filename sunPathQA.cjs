// Fixed camera, live shader and real controls in the standalone game.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [out,device,game]=process.argv.slice(2),mobile=device==='mobile'
run(async({page})=>{
 const save=async tag=>{if(out&&out!=='-')await page.screenshot({path:out+'/'+tag+'.jpg',quality:95})}
 await page.evaluate(()=>{
  rate=0;auto=false;flight=null;orbitRate=1;lastActivity=Infinity
  const raf=requestAnimationFrame
  window.requestAnimationFrame=f=>f===frame?0:raf(f)
 })
 await page.waitForTimeout(240)
 const first=await page.evaluate(()=>{
  const cell=byId.get(10026)
  activate(cell);setAsideHidden(true)
  zoom=goal=1.06;s.solarSeconds=21
  center.copy(cell.v);right.crossVectors(up,center).normalize()
  previousNormal.copy(center);lastBearing=bearing=0
  window.stepSky=dt=>{
   if(dt)advanceSky(dt-.05)
   dirty=true;frame(previous+50)
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   const data=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
   const r=scale*R*w/innerWidth,A=solarRay.dot(right),B=solarRay.dot(north),C=solarRay.dot(center)
   let red=0,blue=0,samples=0,total=0,n=0
   for(let x=0;x<w;x+=2)for(let y=0;y<h;y+=2){
    const a=(x-dx*w/innerWidth)/r,b=(y-h+dy*h/innerHeight)/r
    if(a*a+b*b>.76)continue
    const mu=a*A+b*B+C*Math.sqrt(1-a*a-b*b),p=(y*w+x)*4
    total+=data[p]*.21+data[p+1]*.72+data[p+2]*.07;n++
    if(Math.abs(mu)<.023){samples++;red+=data[p];blue+=data[p+2]}
   }
   return {angle:C,red:Math.round(red/samples),blue:Math.round(blue/samples),
    samples,mean:Math.round(total/n),tour:dayTour,secs:s.solarSeconds,hour,
    center:center.toArray(),ray:solarRay.toArray(),watt:sun.intensity}
  }
  stepSky();return stepSky()
 })
 assert.ok(Math.abs(first.angle)<.01)
 const click=()=>mobile?page.tap('#dayTour'):page.click('#dayTour')
 const button=await page.locator('#dayTour').boundingBox()
 const viewport=page.viewportSize()
 assert.ok(button&&button.x>=0&&button.x+button.width<=viewport.width&&button.y>0)
 await save('live')
 await click()
 const [dark,back,bright,done]=await page.evaluate(()=>[6,6,6,6.01].map(stepSky))
 for(const sample of [first,back,done]){
  assert.ok(sample.samples>80&&sample.blue>sample.red+5,'warm contour '+JSON.stringify(sample))
 }
 for(const sample of [dark,back,bright,done]){
  assert.deepEqual(sample.center,first.center)
  assert.equal(sample.secs,first.secs)
  assert.equal(sample.hour,first.hour)
 }
 assert.ok(dark.angle<-.88&&bright.angle>.88)
 assert.ok(dark.mean<bright.mean*.32&&bright.mean>68)
 assert.equal(dark.watt,0)
 assert.ok(bright.watt>2)
 assert.equal(done.tour,null)
 assert.deepEqual(done.ray,first.ray)
 await click()
 await page.evaluate(()=>stepSky(9))
 await page.waitForTimeout(365)
 assert.deepEqual(await page.locator('#labels,#pilots').evaluateAll(els=>els.map(el=>getComputedStyle(el).opacity)),['0','0'])
 await save('tour')
 await click()
 assert.deepEqual((await page.evaluate(()=>stepSky())).ray,first.ray)
 assert.equal(await page.evaluate(()=>document.body.classList.contains('sunTour')),false)
 await click()
 const tests=await page.evaluate(()=>{
  const result={}
  zoom=goal=2.6
  const close=stepSky(1)
  result.left=dayTour===null&&dayButton.hidden&&close.secs===21
  const sun0=solarRay.clone()
  result.zoomError=0
  for(let z of [.014,1,12,380,1250]){
   zoom=goal=z;camera();turnMoon(0)
   result.zoomError=Math.max(result.zoomError,solarRay.distanceTo(sun0))
  }
  s.solarSeconds=719.96;rate=1;frame(previous+100)
  const reload=E.migrateWorld(JSON.parse(JSON.stringify(s)))
  result.saved=reload.solarSeconds
  delete reload.solarSeconds
  const legacy=E.migrateWorld(reload)
  result.legacy=legacy.solarSeconds===undefined
  const ray=solarRay.clone()
  ephemeris.at(719.96)
  result.oldPhase=ray.distanceTo(solarRay)
  updateSun()
  result.continuity=s.solarSeconds>720&&ephemeris.seconds===s.solarSeconds
  rate=0;zoom=goal=.05;orbitRate=1
  camera();updateSun();lastSkyTime=worldSeconds()
  const baseline=mapFrame.clone()
  orbitRate=720;advanceSky(.152);idleOrbit(previous,.152);camera();updateSun()
  result.inertial=baseline.angleTo(mapFrame)
  zoom=goal=.26;advanceSky(0);idleOrbit(previous,0);camera();updateSun()
  result.returned=baseline.angleTo(mapFrame)
  result.normal=orbitRate===1&&atlasPreview===null
  serverHour=23.75;received=performance.now()
  result.midnight=syncedSeconds(received+2400)-syncedSeconds(received)
  return result
 })
 assert.ok(tests.left&&tests.continuity&&tests.normal)
 assert.ok(tests.saved>720&&tests.legacy&&tests.oldPhase<.001)
 assert.ok(tests.zoomError<1e-8&&tests.inertial<1e-6&&tests.returned<1e-6,JSON.stringify(tests))
 assert.ok(Math.abs(tests.midnight-2.4)<1e-8)
 console.log(mobile?'touch':'desktop','terminator R/B',first.red,first.blue,back.red,back.blue,'night/day',dark.mean,bright.mean,tests)
},{mobile,width:mobile?390:1366,height:mobile?844:814,game}).catch(e=>{console.error(e);process.exitCode=1})
