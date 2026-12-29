const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [mode='desktop',out]=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await page.evaluate(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(a,...args){
   if(a instanceof AudioDestinationNode&&!window.testPeak){
    const an=window.testPeak=this.context.createAnalyser()
    an.fftSize=4096
    connect.call(this,an)
   }
   return connect.call(this,a,...args)
  }
 })
 await init(10026,true,12)
 await page.evaluate(()=>{
  auto=false;document.body.classList.remove('filming');setAsideHidden(true);tickCity()
  // A touch press need not be a user activation until its release.
  Object.defineProperty(navigator,'userActivation',{configurable:true,get:()=>({hasBeenActive:!!window.testGesture})})
  window.addEventListener('pointerup',()=>window.testGesture=true,{capture:true,once:true})
 })
 await page.locator('#streetEnter')[mobile?'tap':'click']()
 const tick=async(duration)=>page.evaluate(async n=>{
  const state=StreetPlay.state
  for(let i=0;i<n;i++){
   for(let j=0;j<4;j++)StreetPlay.step(.025)
   WorldAudio.update(1580,.94,false,false)
   await new Promise(g=>setTimeout(g,38))
  }
  const levels=new Float32Array(4096)
  window.testPeak.getFloatTimeDomainData(levels)
  const {channels,events,rpm,surface,through}=WorldAudio.state
  return {events,through,rpm,surface,peak:Math.max(...levels.map(Math.abs)),tracks:Object.fromEntries(Array.from(channels,([name,t])=>[name,t.vol]))}
 },duration)
 await page.evaluate(()=>tickCity(6))
 await page.waitForFunction(()=>['grove','drizzle','shore','ignition','motor','streets','coast','throttle','roadSounds'].every(k=>WorldAudio.state?.samples[k]),null,{polling:80,timeout:10000})
 const start=await tick(6)
 assert.equal(await page.evaluate(()=>WorldAudio.status),'running')
 assert.ok(start.peak>.0001&&start.tracks.grove>0&&!start.events.starter,'No outdoor audio before the first key')
 await page.evaluate(()=>window.testPeak.context.suspend())
 assert.equal(await page.evaluate(()=>WorldAudio.status),'suspended')
 await page.keyboard.down('w')
 await page.waitForFunction(()=>WorldAudio.status==='running')
 const steps=await tick(10)
 await page.keyboard.up('w')
 await tick(3)
 console.log('on foot',steps)
 assert(['road','curb','grass','sand','forest','snow','dirt'].includes(steps.surface))
 assert(steps.events.step>0&&steps.peak>0&&steps.peak<.9&&start.tracks.grove>0)
 await page.keyboard.press('e')
 const car=await tick(16)
 console.log('in car',car)
 assert(car.rpm>600&&car.events.starter===1&&car.peak>0&&car.tracks.motor>0)
 await page.keyboard.press('n')
 const open=await tick(6)
 assert(open.through>car.through&&open.events.glass===1)
 await page.keyboard.down('w')
 const drive=await tick(7)
 await page.keyboard.up('w')
 console.log('moving',drive)
 assert(drive.rpm>car.rpm&&drive.tracks.rolling>0&&drive.peak<.91)
 await page.evaluate(()=>{
  globalThis.seleneWeatherCue={mode:'rain',weight:1,snap:true}
  tickCity(3)
 })
 const wet=await tick(4)
 assert(wet.tracks.drizzle>0)
 await page.evaluate(()=>WorldAudio.toggleMute())
 const muted=await tick(13)
 assert(muted.peak<.0003)
 await page.evaluate(()=>{WorldAudio.toggleMute();StreetPlay.close();WorldAudio.play('till');StreetPlay.visit(1);tickCity(12,36)})
 const inside=await tick(9)
 console.log('inside',inside)
 assert(inside.events.door>0&&inside.through<.14&&inside.events.till===1)
 assert(!inside.tracks.motor)
},{mobile,width:mobile?390:1180,height:mobile?842:688,out}).catch(e=>{console.error(e);process.exitCode=1})
