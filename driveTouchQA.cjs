// Exercise real touch input, including pointer cancellation and viewport
// changes. The player gets into the car by tapping the normal action button.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(10026,true,14)
 await page.evaluate(()=>{auto=false;document.body.classList.remove('filming');StreetPlay.open();tickCity(5,37)})
 const session=await page.context().newCDPSession(page)
 const touch=(type,...points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))})
 const tap=sel=>page.locator(sel).tap({timeout:6000})
 const frame=()=>page.evaluate(()=>tickCity(2,30))
 const move=n=>page.evaluate(n=>{
  for(let i=0;i<n;i++)StreetPlay.step(1/60)
  const l=StreetPlay.state,u=StreetUnits.metres
  return {walk:l.forward*u,drive:l.driving,speed:l.speed*u,steer:l.steer,brake:l.chassis.brake}
 },n)
 const mid=async sel=>{
  const b=await page.locator(sel).boundingBox()
  assert(b,'missing '+sel)
  return [b.x+b.width/2,b.y+b.height/2]
 }
 const issues=[]
 async function check(width,height){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  await frame()
  const result=await page.evaluate(()=>{
   const faults=[],driving=StreetPlay.state.driving
   const rect=id=>document.getElementById(id).getBoundingClientRect()
   const all=Array.from(document.querySelectorAll('#streetHud>button,#walkTown,#walkPad,#walkMap,#walkSpeed,#walkInfo')).filter(b=>b.id&&b.getClientRects().length)
   for(const id of driving?['walkScreen','driveForward','driveBack','driveLeft','driveRight','walkHealth']:['walkPad','walkJump','walkScreen']){
    if(!all.find(b=>b.id===id))faults.push('hidden '+id)
   }
   if(driving){
    const exit=rect('walkAct'),down=rect('driveBack'),up=rect('driveForward')
    if(exit.width&&exit.left<innerWidth*.54)faults.push('exit over instruments')
    if(down.right>=up.left||up.left<innerWidth/2||down.height<55)faults.push('directions')
   }
   if(driving&&(rect('walkPad').width||rect('walkJump').width))faults.push('walking controls in car')
   for(const [i,b] of all.entries()){
    const {top,bottom,left,right,width,height}=rect(b.id)
    if(left<-.5||top<-.5||right>innerWidth+.5||bottom>innerHeight+.5)faults.push('bounds '+b.id)
    if(!['walkSpeed','walkInfo'].includes(b.id)){
     const hit=document.elementFromPoint(left+width/2,top+height/2)
     if(!b.contains(hit))faults.push('covered '+b.id+' by '+hit?.id)
    }
    for(const t of all.slice(i+1)){
     const r=rect(t.id)
     if(Math.min(r.bottom,bottom)-Math.max(r.top,top)>1&&Math.min(r.right,right)-Math.max(r.left,left)>1)faults.push(b.id+' x '+t.id)
    }
   }
   return faults
  })
  if(result.length)issues.push([width,height,result])
 }
 assert(await page.locator('#walkRotate').isVisible())
 const [x,y]=await mid('#walkPad'),r=(await page.locator('#walkPad').boundingBox()).width*.342
 await touch('touchStart',[x,y])
 await touch('touchMove',[x,y-r*.5])
 const slow=await move(28)
 await touch('touchMove',[x,y-r])
 const fast=await move(26)
 await touch('touchCancel')
 assert(Math.abs((await move(35)).walk)<.01)
 console.log('Walking m/s',slow.walk,fast.walk)
 assert(slow.walk>.7&&slow.walk<1.4&&fast.walk>4.8)
 const sizes=[[320,568],[360,780],[390,844],[480,320],[568,320],[667,251],[854,275],[932,430],[667,375],[740,360],[812,330],[768,1024],[1024,768],[844,390]]
 for(const size of sizes)await check(...size)
 assert(!await page.locator('#walkRotate').isVisible())
 await tap('#walkReset');await frame()
 const [a,b]=await mid('#walkPad')
 const edge=(await page.locator('#walkPad').boundingBox()).width*.342
 await touch('touchStart',[a,b-edge*.75]);await move(68);await touch('touchEnd')
 await move(28);await frame()
 await tap('#walkAct')
 assert((await move(79)).drive)
 for(const size of sizes)await check(...size)
 console.log('Screen conflicts',JSON.stringify(issues))
 await tap('#walkTown')
 await tap('[data-cd=ink-night]')
 const feet=page.getByRole('slider',{name:'Шаги'})
 await feet.focus();await feet.press('End');await feet.press('ArrowLeft')
 await page.evaluate(()=>dlg.close());await tap('#walkTown')
 assert.equal(await feet.inputValue(),'99')
 assert.deepEqual(await page.evaluate(()=>[document.documentElement.dataset.ink,localStorage.getItem('cw-ui-ink'),JSON.parse(localStorage.getItem('cw-street-levels')).feet]),['night','night',99])
 await tap('[data-cd=ink-dawn]');await tap('[data-cd=backToGame]')
 assert.equal(await page.locator('#driveMode,#driveGas,#walkBrake').count(),0)
 // Use actual touch events. Lift between strokes, turn the view through
 // two full circles each way and check that a swipe never becomes an exit.
 const view=()=>page.evaluate(()=>{
  StreetPlay.step(.016)
  const s=StreetPlay.state,inv=s.d.root.matrix.clone().invert()
  const v=StreetPlay.localEye().getWorldDirection(V()).transformDirection(inv)
  return Math.atan2(v.x,v.z)
 })
 const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
 for(const dir of [1,-1]){
  let prev=await view(),sum=0
  for(let i=0;i<6;i++){
   const x=420-dir*155
   await touch('touchStart',[x,176])
   for(let k=1;k<=3;k++){
    await touch('touchMove',[x+k*dir*103,176])
    const a=await view();sum-=dir*turn(prev,a);prev=a
   }
   await touch('touchEnd')
  }
  await move(96)
  assert(sum>4*Math.PI&&Math.abs(turn(prev,await view()))<.025,'Touch rotation '+sum)
 }
 await touch('touchStart',[370,176])
 await touch('touchMove',[487,187])
 await touch('touchEnd')
 assert(Math.abs(await page.evaluate(()=>StreetPlay.state.glance))>.6)
 for(let i=0;i<2;i++)await page.touchscreen.tap(424,178)
 assert.deepEqual(await page.evaluate(()=>{const s=StreetPlay.state;return [s.driving,s.glance,s.seatPitch]}),[true,0,0])
 const up=await mid('#driveForward'),down=await mid('#driveBack')
 async function change(direction,from){
  await touch('touchStart',direction)
  const samples=await page.evaluate(from=>{
   const speeds=[],l=StreetPlay.state
   for(let i=0;i<140;i++){
    StreetPlay.step(1/120)
    speeds.push(l.speed*StreetUnits.metres)
    if(l.speed*from<0)break
   }
   return speeds
  },from)
  const zero=samples.filter(v=>v===0)
  assert(zero.length>=20&&zero.length<26&&samples[0]*from>0&&samples.at(-1)*from<0,JSON.stringify(samples))
  await move(24);await frame()
  assert(!await page.locator('#walkAct').isVisible())
  await touch('touchEnd')
 }
 await touch('touchStart',await mid('#driveRight'),up)
 const launch=await move(25)
 assert(launch.speed>.35&&launch.steer<-.02)
 const left=await mid('#driveLeft'),right=await mid('#driveRight')
 const active=()=>page.evaluate(()=>Array.from(document.querySelectorAll('.driveKey.down'),b=>b.id))
 await touch('touchMove',left,down)
 // The steering rack has a 2.9 rad/s slew limit even when the thumb
 // crosses instantly. Allow enough time for both front wheels to turn.
 const switched=await move(14)
 assert.deepEqual(await active(),['driveLeft','driveBack'])
 assert(switched.speed<launch.speed&&switched.steer>0&&switched.brake,JSON.stringify({launch,switched}))
 await touch('touchMove',[(left[0]+right[0])/2,left[1]],[up[0],up[1]-125])
 assert.deepEqual(await active(),[])
 assert(!(await move(1)).brake)
 // Each finger stays in its original pair, even if the thumbs cross.
 await touch('touchMove',up,left)
 assert.deepEqual(await active(),[])
 await touch('touchMove',right,up)
 assert.deepEqual(await active(),['driveRight','driveForward'])
 await move(12);await touch('touchCancel')
 assert.deepEqual(await active(),[])
 await change(down,1)
 assert.equal(await page.locator('#walkSpeed b').textContent(),'R')
 await change(up,-1)
 assert.equal(await page.locator('#walkSpeed b').textContent(),'D1')
 // Lifting the brake at zero cancels the pending reverse. A new tap
 // when parked goes straight into reverse, without an extra selector.
 await touch('touchStart',down)
 await page.evaluate(()=>{for(let i=0;i<90&&StreetPlay.state.speed;i++)StreetPlay.step(1/120)})
 assert.equal((await move(1)).speed,0)
 await touch('touchEnd')
 assert.equal((await move(26)).speed,0)
 await touch('touchStart',await mid('#driveLeft'),down)
 const reverse=await move(25)
 await touch('touchEnd')
 assert(reverse.speed<-.35&&reverse.steer>.02)
 await touch('touchStart',up,down)
 const stopped=await move(45)
 assert(stopped.brake&&stopped.speed===0)
 await touch('touchEnd')
 await touch('touchStart',await mid('#driveRight'),up)
 const forward=await move(25)
 assert(!forward.brake&&forward.speed>.35&&forward.steer<-.02)
 await frame()
 assert.equal(await page.locator('#walkSpeed b').textContent(),'D1')
 // The HUD frame above also advances acceleration. Measure coasting
 // from the last actual throttle sample immediately before rotation.
 const underPower=await move(0)
 await page.setViewportSize({width:390,height:844})
 await page.waitForFunction(()=>!document.querySelector('.driveKey.down'),null,{timeout:5000})
 await touch('touchCancel')
 const neutral=await move(48)
 assert(neutral.speed<underPower.speed&&Math.abs(neutral.steer)<.04,JSON.stringify({underPower,neutral}))
 assert.equal(await page.locator('.driveKey.down').count(),0)
 assert.deepEqual(issues,[])
 console.log('Touch OK',sizes.length,'viewports, reverse, brake, steering, rotation and sound controls')
},{mobile:true,width:390,height:844}).catch(e=>{console.error(e);process.exitCode=1})
