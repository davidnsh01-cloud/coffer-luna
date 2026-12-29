// Test the actual mayor panel as well as the quick entry, including laptops
// with a touchscreen and browser shells that deny the Pointer Lock API.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const hybrid=process.argv[2]==='hybrid'
run(async({page,init})=>{
 await init(47084,true)
 const enter=async selector=>{
  await page.locator(selector).click({timeout:16000})
  await page.evaluate(()=>{for(let i=0;i<15&&!StreetPlay.state?.ready;i++)tickCity()})
  assert.ok(await page.evaluate(()=>StreetPlay.state?.ready))
 }
 const wait=async locked=>page.waitForFunction(locked=>
  (document.pointerLockElement?.id==='streetLook')===locked&&document.body.classList.contains('mouseHeld')===locked,locked,{timeout:6500})
 const yaw=()=>page.evaluate(()=>StreetPlay.state.player.yaw)
 const testMove=async locked=>{
  await page.mouse.move(505,331)
  const a=await yaw()
  await page.mouse.move(695,366,{steps:3})
  const delta=Math.abs((await yaw())-a)
  assert.ok(locked?delta>.23:delta<.0001,'Unexpected mouse motion '+delta)
 }
 // Sample the actual lens. One short drag cannot detect a hard stop at
 // a quarter turn, a viewport-width limit or a spring pulling the view back.
 const spins=async mode=>{
  const out=await page.evaluate(()=>{
   const s=StreetPlay.state,look=$('#streetLook')
   const inv=s.d.root.matrix.clone().invert()
   const yaw=()=>{
    const v=StreetPlay.localEye().getWorldDirection(V()).transformDirection(inv)
    return Math.atan2(v.x,v.z)
   }
   const diff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
   StreetPlay.step(.02)
   const result=[]
   for(const dir of [1,-1]){
    let prev=yaw(),sum=0,smallest=10
    for(let i=0;i<65;i++){
     look.dispatchEvent(new MouseEvent('mousemove',{movementX:132*dir,bubbles:true}))
     StreetPlay.step(.016)
     const at=yaw(),turn=-dir*diff(prev,at)
     smallest=Math.min(smallest,turn);sum+=turn;prev=at
    }
    for(let i=0;i<45;i++)StreetPlay.step(.05)
    result.push([sum,smallest,Math.abs(diff(prev,yaw()))])
   }
   return result
  })
  for(const [angle,min,drift] of out)assert.ok(angle>6*Math.PI&&min>.27&&drift<.02,mode+' '+JSON.stringify(out))
 }
 const back=async()=>{
  await page.locator('#walkLeave').click()
  await page.evaluate(()=>{setAsideHidden(true);tickCity()})
  assert.ok(!await page.evaluate(()=>StreetPlay.state||document.pointerLockElement))
 }
 await page.evaluate(()=>{document.body.classList.remove('filming');mayorTab=0;setAsideHidden(false);panel()})
 await enter('#openStreet')
 await wait(true)
 await testMove(true)
 await spins('street')
 await page.evaluate(()=>{
  const {car:c,player:p}=StreetPlay.state
  p.x=c.x+.177*Math.cos(c.yaw);p.z=c.z-.177*Math.sin(c.yaw);p.yaw=c.yaw-Math.PI/2
 })
 await page.keyboard.press('e')
 assert.ok(await page.evaluate(()=>{for(let i=0;i<37;i++)StreetPlay.step(.033);return StreetPlay.state.driving}))
 await spins('driver')
 await page.keyboard.press('v')
 await spins('chase')
 await page.mouse.move(822,322)
 await page.keyboard.press('c')
 assert.equal(await page.evaluate(()=>StreetPlay.state.glance),0)
 await page.keyboard.press('v')
 await page.keyboard.press('e')
 assert.ok(await page.evaluate(()=>{for(let i=0;i<37;i++)StreetPlay.step(.033);return !StreetPlay.state.driving}))
 await page.keyboard.press('Tab')
 await wait(false)
 await testMove(false)
 await page.keyboard.press('Tab')
 await wait(true)
 await testMove(true)
 await page.keyboard.press('Tab')
 await wait(false)
 await back()
 await page.evaluate(()=>{
  Object.defineProperty($('#streetLook'),'requestPointerLock',{value:()=>Promise.reject(new Error('denied'))})
 })
 await enter('#streetEnter')
 assert.ok(await page.evaluate(()=>!document.pointerLockElement&&document.body.classList.contains('mouseHeld')))
 await testMove(true)
 const coast=()=>page.evaluate(()=>{
  const p=StreetPlay.state.player,a=p.yaw
  for(let i=0;i<94;i++)StreetPlay.step(.05)
  return p.yaw-a
 })
 for(const x of [1279,0]){
  await page.mouse.move(x,342)
  assert.ok((x?-1:1)*(await coast())>4*Math.PI,'Edge blocked')
  await page.mouse.move(x?1275:4,342)
  assert.ok(Math.abs(await coast())<1e-6,'Edge did not stop')
 }
 await page.mouse.move(0,342)
 await page.keyboard.press('Tab')
 await wait(false)
 assert.equal(await coast(),0)
 await testMove(false)
 await back()
 console.log(JSON.stringify({hybrid,mayor:true,tab:true,noButtons:true,denied:true,edge:true,spinsPerDirection:3}))
},{width:1280,height:740,mobile:hybrid})
