// Use real controls in a fresh Playwright context. Graphics preferences
// are local to the browser and must not enter economic state or input.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,device]=process.argv.slice(2),mobile=device==='mobile'
run(async({page})=>{
 const press=sel=>mobile?page.locator(sel).tap():page.locator(sel).click()
 const shot=async n=>{if(out&&out!=='-')await page.screenshot({path:out+'/'+n+'.jpg',quality:94})}
 const ready=async()=>{
  await page.waitForSelector('#streetEnter',{timeout:50000})
  await press('#streetEnter')
  await page.waitForFunction(()=>StreetPlay.state?.ready,null,{timeout:60000})
 }
 const get=()=>page.evaluate(()=>{
  const st=StreetPlay.state
  const controls=[...document.querySelectorAll('#streetHud>button,#walkTown,#walkMap,#walkSpeed,#walkPad')].filter(e=>e.getClientRects().length)
  const clashes=[]
  for(const [i,a] of controls.entries()){
   const r=a.getBoundingClientRect()
   if(r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)clashes.push(a.id)
   for(const b of controls.slice(i+1)){
    const q=b.getBoundingClientRect()
    if(Math.min(r.right,q.right)>Math.max(r.left,q.left)+1&&Math.min(r.bottom,q.bottom)>Math.max(r.top,q.top)+1)clashes.push([a.id,b.id])
   }
  }
  return {mode:StreetLens.label,lens:StreetLens.active,lite:StreetLens.lite,dpr:renderer.getPixelRatio(),clashes,ready:st.ready,id:st.id,gl:renderer.getContext().getError()}
 })
 await ready()
 const auto=await get()
 console.log('auto',auto)
 assert.ok(!auto.lite&&!auto.clashes.length&&auto.gl===0)
 if(mobile)await press('#walkQuality')
 else await page.keyboard.press('KeyG')
 await page.waitForTimeout(220)
 const lite=await get()
 console.log('lite',lite)
 assert.ok(lite.lite&&!lite.lens&&lite.dpr<=1&&!lite.clashes.length&&lite.id===auto.id)
 await shot('lite')
 await page.reload()
 await ready()
 assert.ok((await get()).lite)
 await page.evaluate(()=>{
  const raf=requestAnimationFrame
  window.requestAnimationFrame=fn=>fn===frame?0:raf(fn)
  window.tripTick=ms=>{for(let j=0;j<ms/50;j++)frame(previous+50)}
 })
 const tick=ms=>page.evaluate(ms=>tripTick(ms),ms)
 await page.keyboard.down('KeyW');await tick(1200);await page.keyboard.up('KeyW')
 await page.keyboard.press('KeyE');await tick(1250)
 assert.ok(await page.evaluate(()=>StreetPlay.state.driving),'driver seated')
 await page.keyboard.down('KeyW');await tick(950)
 const driven=await page.evaluate(()=>StreetPlay.state.mileage)
 assert.ok(driven>.22,'car moves after reload: '+driven)
 if(!mobile&&await page.evaluate(()=>!!document.pointerLockElement))await page.keyboard.press('Tab')
 await press('#walkQuality');await tick(450)
 await page.keyboard.up('KeyW')
 const after=await get()
 console.log('auto restored',after)
 assert.ok(!after.lite&&after.lens===!mobile&&!after.clashes.length&&after.gl===0)
 assert.ok(await page.evaluate(()=>StreetPlay.state.driving&&StreetPlay.state.mileage>=0))
 assert.ok(await page.evaluate(()=>StreetPlay.state.mileage)>=driven,'switching graphics preserves travel')
 await shot('cabin')
 if(mobile){
  await page.setViewportSize({width:844,height:390})
  await page.waitForTimeout(260);await tick(100)
  const landscape=await get()
  console.log('landscape',landscape)
  assert.ok(!landscape.clashes.length)
  await shot('landscape')
 }
 await press('#walkLeave');await tick(100)
 await press('#help');await press('#qualityMode')
 assert.ok(await page.evaluate(()=>StreetLens.lite&&document.getElementById('qualityMode').textContent.includes('Лёгкая')))
 console.log('Graphics controls passed',mobile?'touch':'desktop')
},{mobile,...mobile?{}:{width:1366,height:768}}).catch(e=>{console.error(e);process.exitCode=1})
