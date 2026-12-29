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
 const back=async()=>{
  await page.locator('#walkLeave').click()
  await page.evaluate(()=>{setAsideHidden(true);tickCity()})
  assert.ok(!await page.evaluate(()=>StreetPlay.state||document.pointerLockElement))
 }
 await page.evaluate(()=>{document.body.classList.remove('filming');mayorTab=0;setAsideHidden(false);panel()})
 await enter('#openStreet')
 await wait(true)
 await testMove(true)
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
 await page.keyboard.press('Tab')
 await wait(false)
 await testMove(false)
 await back()
 console.log(JSON.stringify({hybrid,mayor:true,tab:true,noButtons:true,denied:true}))
},{width:1280,height:740,mobile:hybrid})
