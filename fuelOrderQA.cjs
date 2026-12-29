// Wind-powered fuel station, a paid three-pack load and a forecourt
// whose pump lies beyond the service radius of the nearest road axis.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(47084,true,13)
 await page.evaluate(async()=>{
  document.body.classList.remove('filming');setAsideHidden(true)
  if(!await act('build',6,34))throw Error('station')
 })
 await page.waitForFunction(()=>current().buildings&&!current().inProgress&&cur().properties[6])
 const use=sel=>page.locator(sel)[mobile?'tap':'click']({timeout:9000})
 const cd=k=>use('[data-cd="'+k+'"]')
 const shot=async n=>{if(out)await page.screenshot({path:out+'/'+mode+'-delivery-'+n+'.jpg',quality:92})}
 const settle=async(n=8)=>page.evaluate(n=>{for(let j=0;j<n;j++)StreetPlay.step(.04);tickCity(3)},n)
 await page.evaluate(()=>{tickCity(6);MayorOnboarding.update()})
 assert.match(await page.locator('#onboardCard .obHead').textContent(),/Первая продажа/)
 await use('#civicLaunch');await cd('firstSale');await cd('pack3x3')
 assert.match(await page.locator('[data-cd=pickup3]').innerText(),/Итог\s+\+5/)
 assert.match(await page.locator('[data-cd=order3]').innerText(),/Итог\s+\+2/)
 if(mobile)for(const [width,height] of [[320,568],[390,844],[568,320],[667,375],[844,390]]){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>tickCity(1))
  const box=await page.evaluate(()=>{
   const d=dlg.getBoundingClientRect(),b=dlg.querySelector('[data-cd=order3]'),r=b.getBoundingClientRect()
   return {over:Math.max(0,r.bottom-d.bottom),overflow:Math.max(0,dlg.scrollWidth-dlg.clientWidth),color:getComputedStyle(b.querySelector('span')).color}
  })
  console.log('Order layout',width,height,box)
  assert.ok(box.over<2&&box.overflow<=1&&box.color==='rgb(44, 34, 57)')
 }
 await shot('quote')
 await cd('pickup3')
 await page.evaluate(()=>{for(let j=0;j<80&&!StreetPlay.state?.ready;j++)tickCity()})
 await settle()
 const label=()=>page.locator('#walkRoute').innerText()
 assert.match(await label(),/машин[еы]/i)
 await shot('foot')
 await page.keyboard.down('w');await settle(27);await page.keyboard.up('w')
 if(mobile)await use('#walkAct');else await page.keyboard.press('e')
 await settle(34)
 const state=await page.evaluate(()=>{
  const l=StreetPlay.state
  const chip=$('#walkRoute'),r=chip.getBoundingClientRect()
  const overlaps=[]
  for(const b of document.querySelectorAll('#streetHud button,#walkMap,#walkTown,#walkSpeed')){
   if(b===chip||!b.getClientRects().length||getComputedStyle(b).visibility==='hidden')continue
   const a=b.getBoundingClientRect()
   if(Math.min(r.right,a.right)>Math.max(r.left,a.left)+1&&Math.min(r.bottom,a.bottom)>Math.max(r.top,a.top)+1)overlaps.push(b.id)
  }
  const text=chip.querySelector('small')
  return {label:chip.innerText,metres:l.guidance?.metres,active:l.driving,turn:l.guidance?.key,overlaps,overflow:text.scrollWidth>text.clientWidth+1}
 })
 console.log(state)
 assert.ok(state.active&&state.metres>350&&state.turn==='left')
 assert.deepEqual(state.overlaps,[]);assert.ok(!state.overflow)
 // Inspect actual geometry at the widths where the HUD changes.
 const sizes=mobile?[[320,568],[360,640],[390,844],[568,320],[640,360],[667,375],[732,412],[812,375],[844,390],[915,412],[1024,768]]:[[745,600],[830,600],[926,625],[1000,600],[1090,644],[1091,660],[1140,620],[1200,710],[1280,720],[1366,768],[1440,880],[1920,1080]]
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height})
  const faults=await page.evaluate(()=>{
   tickCity(1)
   const list=['walkTown','walkQuality','walkRoute','walkMap','walkMayor','walkSpeed','walkHealth','walkScreen','walkLeave','walkCam','walkReset','walkAct','walkKeys','driveForward','driveBack','driveLeft','driveRight']
   const visible=list.map(id=>document.getElementById(id)).filter(el=>el?.offsetWidth&&el.offsetHeight&&getComputedStyle(el).visibility==='visible')
   const results=[]
   for(const [i,a] of visible.entries()){
    const rr=a.getBoundingClientRect()
    if(rr.top<-.5||rr.left<-.5||rr.bottom>innerHeight+.5||rr.right>innerWidth+.5)results.push(a.id+' off edge')
    for(const b of visible.slice(i+1)){
     const r=b.getBoundingClientRect()
     const dx=Math.min(rr.right,r.right)-Math.max(rr.left,r.left),dy=Math.min(rr.bottom,r.bottom)-Math.max(rr.top,r.top)
     if(dx>1&&dy>1)results.push(a.id+'/'+b.id+':'+Math.round(dx)+'x'+Math.round(dy))
    }
   }
   const label=document.querySelector('#walkRoute small')
   if(label?.scrollWidth>label.clientWidth+1)results.push('truncated '+label.textContent)
   const speed=document.querySelector('#walkSpeed strong')
   if(speed?.offsetWidth){
    const value=speed.textContent;speed.textContent='135'
    const icon=document.querySelector('#walkSpeed svg').getBoundingClientRect()
    const range=document.createRange();range.selectNodeContents(speed)
    const rect=range.getBoundingClientRect()
    if(icon.right>rect.left+1)results.push('horn overlaps speed '+Math.round(icon.right-rect.left))
    speed.textContent=value
   }
   return results
  })
  assert.deepEqual(faults,[],`HUD ${width} × ${height} · `+faults.join(', '))
 }
 await shot('road')
 if(mobile)await use('#walkSpeed');else await page.keyboard.press('h')
 assert.ok(await page.evaluate(()=>StreetPlay.state.askUntil>StreetPlay.state.elapsed))
 const nav=()=>mobile?use('#walkRoute'):page.keyboard.press('y')
 await page.evaluate(()=>{
  const l=StreetPlay.state,pt=MayorDesk.trail(l,l.car).path.at(-1),e=pt.e
  Object.assign(l.car,{x:pt.x,z:pt.z,yaw:Math.atan2(e.ux,e.uz)})
  l.speed=0;l.chassis=DrivePhysics.create(l.district,l.car)
 })
 await settle()
 assert.match(await label(),/Забрать/)
 await nav();await cd('pickup')
 await settle()
 const bill=await page.evaluate(()=>({qty:me().mayor.cargo.qty,balance:me().mayor.wallet,index:MayorDesk.task.i}))
 assert.deepEqual(bill,{qty:15,balance:4,index:6})
 await page.evaluate(()=>{
  const l=StreetPlay.state
  Object.assign(l.car,{x:2.9278757086,z:16.0473092201,yaw:-.72354108})
  l.speed=0;l.chassis=DrivePhysics.create(l.district,l.car)
 })
 await settle()
 const route=await page.evaluate(()=>{
  const l=StreetPlay.state,t=l.guidance,p=t.path?.at(-1)
  const distance=a=>Math.hypot(a.x-t.marker.x,a.z-t.marker.z)*StreetUnits.metres
  return {active:t.active,approach:t.approach,cue:t.title,from:distance(l.car),end:p&&distance(p)}
 })
 console.log(route)
 assert.ok(route.approach&&!route.active&&route.from>12&&route.end<12)
 await shot('pump')
 // Drive the last turn and brake without editing the car position.
 await page.keyboard.down('d');await page.keyboard.down('w')
 await settle(30);await page.keyboard.up('w');await page.keyboard.up('d')
 await page.keyboard.down('Space');await settle(35);await page.keyboard.up('Space')
 assert.ok(await page.evaluate(()=>StreetPlay.state.guidance.active))
 assert.match(await label(),/Разгрузить/)
 await shot('parked')
 await nav();await cd('unload')
 assert.deepEqual(await page.evaluate(()=>[me().mayor.wallet,cur().properties[6].stock[3],!!me().mayor.cargo]),[4,15,false])
 await cd('checkout')
 for(let n=0;n<3;n++)await cd('serve')
 assert.deepEqual(await page.evaluate(()=>[me().mayor.wallet,cur().properties[6].stock[3],cur().properties[6].sales]),[15,0,3])
 await shot('paid')
 await page.evaluate(()=>{MayorOnboarding.update()})
 assert.doesNotMatch(await page.locator('#onboardCard .obHead').textContent(),/Первая продажа/)
 console.log('Three fills, 5 net, seat and pump guidance passed',mode)
},{mobile,game,width:mobile?844:1366,height:mobile?390:768}).catch(e=>{console.error(e);process.exitCode=1})
