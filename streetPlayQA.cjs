// From a clean local profile, without city ownership, all the way back to the map.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,device]=process.argv.slice(2),mobile=device==='mobile'
run(async({page})=>{
 const shot=async name=>{if(out&&out!=='-')await page.screenshot({path:out+'/'+name+'.jpg',quality:90})}
 const hit=async sel=>{const l=page.locator(sel);await l.waitFor({timeout:7000});if(mobile)await l.tap({timeout:4200});else await l.click({timeout:4200})}
 await page.waitForSelector('#streetEnter',{timeout:30000})
 const before=await page.evaluate(()=>({id,zoom,owned:!!me(),normal:center.toArray(),fog:scene.fog?.density??0}))
 await shot('00-globe')
 await hit('#streetEnter')
 await page.waitForFunction(()=>StreetPlay.state?.ready,null,{timeout:45000})
 const seat=await page.evaluate(()=>{
  const raf=requestAnimationFrame
  window.requestAnimationFrame=fn=>fn===frame?0:raf(fn)
  window.walkSteps=n=>{for(let i=0;i<n;i++)frame(previous+100)}
  rate=1
  const s=StreetPlay.state
  return {id:s.id,roads:s.district.roads.length,car:s.car,cross:s.car&&s.district.onCrossing(s.car.x,s.car.z),span:s.span,eye:StreetPlay.eye().isPerspectiveCamera}
 })
 console.log({before,seat})
 assert.ok(seat.eye&&seat.car&&!seat.cross&&seat.roads>0)
 assert.equal(seat.id,before.id)
 const tick=async n=>page.evaluate(n=>walkSteps(n),n)
 const client=await page.context().newCDPSession(page)
 const hold=async(code,n)=>{
  if(mobile){
   const drive=await page.evaluate(()=>StreetPlay.state.driving)
   const keys=!drive?['walkPad']:code==='Space'?['driveForward','driveBack']:[code==='KeyS'?'driveBack':'driveForward']
   const points=[]
   for(const key of keys){
    const box=await page.locator('#'+key).boundingBox()
    if(!box)throw Error('Missing '+code)
    points.push({x:box.x+box.width/2,y:box.y+box.height*(drive?.5:.245),id:points.length+1})
   }
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points})
   await tick(n)
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }else{
   await page.keyboard.down(code)
   await tick(n)
   await page.keyboard.up(code)
  }
 }
 const state=()=>page.evaluate(()=>{
  const x=StreetPlay.state
  return {travel:x.travel*DrivePhysics.meters,mileage:x.mileage*DrivePhysics.meters,speed:x.speed*DrivePhysics.meters,driving:x.driving,car:x.car,player:x.player,turn:x.steer,transition:!!x.transition,near:!$('#walkAct').hidden,gl:renderer.getContext().getError(),zoom}
 })
 await tick(3);await shot('01-start')
 const p=(await state()).player
 if(!mobile){
  await page.waitForFunction(()=>document.pointerLockElement?.id==='streetLook',null,{timeout:5000})
  await page.mouse.move(490,300);await page.mouse.move(683,385);await tick(1)
  assert.ok(Math.abs((await state()).player.yaw-p.yaw)>.2)
  await page.keyboard.press('r');await tick(2)
 }
 await hold('KeyW',12);await tick(1)
 const walk=await state()
 assert.ok(walk.travel>1.8&&walk.near,'Reach the car '+JSON.stringify(walk))
 await shot('02-car')
 const action=async()=>{if(mobile)await hit('#walkAct');else await page.keyboard.press('KeyE')}
 await action();await tick(5)
 assert.ok((await state()).transition)
 await shot('03-door');await tick(7)
 assert.ok((await state()).driving)
 await shot('04-seat')
 await hold('KeyW',18)
 const road=await state()
 console.log({walk,road})
 assert.ok(road.mileage>6.975&&road.speed>3.3&&road.driving&&road.gl===0)
 await shot('05-drive')
 if(!mobile){
  await page.keyboard.press('e');await tick(1)
  assert.ok((await state()).driving&&!(await state()).transition)
  await page.keyboard.press('v');await tick(2)
  assert.ok(await page.evaluate(()=>StreetPlay.state.chase))
  await shot('06-trailing')
 }
 await hold('Space',9);await tick(3)
 assert.equal((await state()).speed,0)
 await hold('KeyS',4)
 assert.ok((await state()).speed<0)
 await hold('Space',6);await tick(3)
 await action();await tick(13)
 const outside=await state()
 assert.ok(!outside.driving&&!outside.transition&&outside.gl===0)
 await shot('07-exit')
 if(!mobile&&await page.evaluate(()=>!!document.pointerLockElement)){
  await page.keyboard.press('Tab')
  await page.waitForFunction(()=>!document.pointerLockElement)
 }
 await hit('#walkReset');await tick(3)
 assert.equal((await state()).mileage,0)
 if(mobile)await hit('#walkLeave')
 else await page.keyboard.press('Escape')
 await tick(2)
 const after=await page.evaluate(()=>({id,zoom,owned:!!me(),normal:center.toArray(),open:!!StreetPlay.eye(),hud:!$('#streetHud').hidden,fog:scene.fog?.density??0}))
 console.log({after})
 assert.equal(after.id,before.id);assert.equal(after.owned,before.owned)
 assert.ok(Math.abs(before.zoom-after.zoom)<1e-5&&!after.open&&!after.hud&&after.fog===before.fog&&after.fog===0)
 assert.ok(after.normal.every((v,i)=>Math.abs(v-before.normal[i])<.0005))
 await shot('08-map')
 await hit('#streetEnter');await tick(3)
 assert.ok(await page.evaluate(()=>StreetPlay.state.ready))
 if(!mobile){
  await page.keyboard.press('Tab')
  await page.waitForFunction(()=>!document.pointerLockElement)
 }
 await hit('#walkLeave');await tick(1)
 console.log('Street alpha passed',mobile?'touch':'keyboard')
},{mobile,...mobile?{}:{width:1366,height:768}}).catch(e=>{console.error(e);process.exitCode=1})
