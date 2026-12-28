// Real keys or taps with a controlled presentation clock. The eye is read
// from rendered world space above the physical floor, independently of the jump state.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,mode,game]=process.argv.slice(2),mobile=mode==='mobile'
run(async({page})=>{
 await initWalk()
 async function initWalk(){
  await page.waitForSelector('#streetEnter',{timeout:60000})
  if(mobile)await page.locator('#streetEnter').tap()
  else await page.locator('#streetEnter').click()
  await page.waitForFunction(()=>StreetPlay.state?.ready,null,{timeout:60000})
  await page.evaluate(()=>{
   const raf=requestAnimationFrame
   window.requestAnimationFrame=fn=>fn===frame?0:raf(fn)
   auto=false;rate=0
   window.advanceWalk=(n,hz=60)=>{
    const s=StreetPlay.state
    let max=-1,jumps=0,flight=0
    for(let i=0;i<n;i++){
     const before=!!s.jump
     frame(previous+1000/hz)
     const ground=s.district.floor(s.player.x,s.player.z).applyMatrix4(s.d.root.matrixWorld)
     const direction=V(0,1,0).transformDirection(s.d.root.matrixWorld)
     const lift=StreetPlay.eye().position.clone().sub(ground).dot(direction)*7.5-StreetUnits.eye
     if(s.jump)flight++
     if(before&&!s.jump)jumps++
     max=Math.max(max,lift)
    }
    return {max,jumps,flight,air:!!s.jump,drive:s.driving,travel:s.travel}
   }
   advanceWalk(4)
  })
 }
 const advance=(n,hz)=>page.evaluate(([n,hz])=>advanceWalk(n,hz),[n,hz])
 const jump=()=>mobile?page.locator('#walkJump').tap():page.keyboard.down('Space')
 const stop=async()=>{if(!mobile)await page.keyboard.up('Space')}
 for(const hz of [24,30,60]){
  await jump()
  const sample=await advance(hz*2,hz)
  console.log(hz,sample)
  assert.ok(Math.abs(sample.max-6.02**2/(2*9.81))<.01)
  assert.equal(sample.jumps,1);assert.ok(!sample.air)
  assert.ok(Math.abs(sample.flight/hz-12.04/9.81)<1/hz+.002)
  await stop()
 }
 await page.keyboard.down('w')
 await advance(12)
 await jump()
 const run=await advance(17)
 assert.ok(run.air&&run.travel>.08)
 if(out&&out!=='-')await page.screenshot({path:out+'/jump.jpg',quality:95})
 await stop();await jump();await stop()
 const land=await advance(64)
 await page.keyboard.up('w')
 assert.ok(land.jumps===1&&!land.air&&land.travel>run.travel+.079)
 await page.keyboard.press('r')
 await advance(12)
 await jump();await advance(6);await page.keyboard.press('r');await stop()
 assert.ok(!(await advance(6)).air)
 if(mobile){
  for(const [width,height] of [[320,680],[390,844],[844,390]]){
   await page.setViewportSize({width,height})
   await advance(5)
   const clash=await page.evaluate(()=>{
    const a=document.querySelector('#walkJump').getBoundingClientRect()
    const items=[...document.querySelectorAll('#walkPad,#driveForward,#driveBack,#walkScreen,#walkAct,#walkMap,#walkQuality,#walkInfo,#walkLeave,#walkReset')]
    return !a.height||a.left<0||a.right>innerWidth||a.bottom>innerHeight||items.some(i=>{
     const b=i.getBoundingClientRect()
     return b.width&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
    })
   })
   assert.equal(clash,false)
  }
 }
 console.log('jump passed',mode)
},{mobile,out,game}).catch(e=>{console.error(e);process.exitCode=1})
