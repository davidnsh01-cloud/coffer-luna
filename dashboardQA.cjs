const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
const sizes=mobile?[[390,844],[360,640],[320,568],[844,390],[667,375]]:[[1366,768],[1100,685],[1000,600],[1536,905]]
run(async({page,init})=>{
 await init(125140,false,14)
 const press=async sel=>page.locator(sel)[mobile?'tap':'click']({timeout:6000})
 const close=()=>press('dialog.civic .cdHead .close')
 const errors=[]
 async function check(kind,w,h,take=true){
  await page.setViewportSize({width:w,height:h})
  await page.waitForTimeout(180)
  const list=await page.evaluate(kind=>{
   tickCity(2,280)
   const items=kind==='street'?'#streetHud>button,#walkMap,#walkTown,#walkPad,#walkSpeed':kind==='panel'?'#gridDesk':kind==='sheet'?'dialog[open]':kind==='cityHall'?'aside,nav,#clock,header button,#mode':'#badge,#clock,#mode,header button,#streetGuide,#cityPulse,#onboardCard,#mobile,#streetEnter,#civicLaunch,footer,nav,header>div:first-of-type'
   const views=Array.from(document.querySelectorAll(items)).filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden')
   const name=v=>v.id||v.nodeName
   const fail=[]
   for(const [i,e] of views.entries()){
    const r=e.getBoundingClientRect()
    if(r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1)fail.push([name(e),'viewport',Math.round(r.right),Math.round(r.bottom)])
    if(e.clientWidth&&e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).overflowX!=='hidden')fail.push([name(e),'overflow',e.scrollWidth-e.clientWidth])
    for(const f of views.slice(i+1)){
     const a=f.getBoundingClientRect()
     const x=Math.min(r.right,a.right)-Math.max(r.left,a.left),y=Math.min(r.bottom,a.bottom)-Math.max(r.top,a.top)
     if(x>1&&y>1)fail.push([name(e),name(f),Math.round(x),Math.round(y)])
    }
   }
   return fail
  },kind)
  if(list.length)errors.push([kind,w,h,...list])
  if(out&&take){
   fs.mkdirSync(out,{recursive:true});await page.waitForTimeout(234)
   await page.screenshot({path:out+'/'+mode+'-'+w+'-'+kind+'.jpg',quality:93})
  }
 }
 const tour=async kind=>{
  for(const [w,h] of sizes)await check(kind,w,h)
  await page.setViewportSize({width:sizes[0][0],height:sizes[0][1]})
  await page.waitForTimeout(210)
  await page.evaluate(()=>{tickCity(2,260)})
 }
 await page.evaluate(()=>{document.body.classList.remove('filming');setAsideHidden(true);if(dlg.open)dlg.close();tickCity(2)})
 await tour('start')
 if(mobile)await press('#onboardCard .obHead span')
 await press('#onboardCard .obAct')
 assert.ok(await page.locator('[data-cd=accept]').isVisible())
 assert.equal(await page.evaluate(()=>!!me()),false)
 await close()
 await press('#civicLaunch');await check('sheet',...sizes[0])
 await press('[data-cd=accept]')
 assert.equal(await page.evaluate(()=>me().mayor.wallet),56)
 await close()
 await page.evaluate(()=>{setAsideHidden(true);tickCity(4,240)})
 assert.ok(await page.evaluate(()=>current().pavement.material.opacity>.9),'street still visible after taking office')
 await tour('town')
 assert.ok(await page.locator('#mobile').isVisible(),'City summary stays available when the street HUD replaces the tutorial')
 await press('#time');await check('sheet',...sizes[0])
 assert.ok(await page.locator('.cdWeather').isVisible())
 const was=await page.evaluate(()=>WorldAudio.isMuted())
 await press('[data-cd=volume]')
 assert.notEqual(await page.evaluate(()=>WorldAudio.isMuted()),was)
 await press('[data-cd=volume]');await close()
 await press('#cityHall');await tour('cityHall')
 await page.evaluate(()=>{setAsideHidden(true);tickCity(3)})
 await press('#powerNav')
 await check('panel',...sizes[0])
 await press('#gdUtilities')
 assert.equal(await page.locator('#civicTitle').textContent(),'Подземные сети')
 await close()
 await page.evaluate(()=>{setAsideHidden(true);flight=null;StreetPlay.open()
  for(let n=0;n<55&&!StreetPlay.state.ready;n++)tickCity(1)
  tickCity(3)
 })
 await tour('street')
 await press('#walkTown')
 assert.ok(await page.locator('[data-cd=backToGame]').isVisible())
 await press('[data-cd=backToGame]')
 console.log('layout',JSON.stringify(errors))
 assert.deepEqual(errors,[])
 console.log('Dashboard, map, weather, street controls and utilities passed',mode)
},{mobile,game,width:sizes[0][0],height:sizes[0][1]}).catch(e=>{console.error(e.stack);process.exitCode=1})
