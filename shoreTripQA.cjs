// A guest starts from Help, uses the actual door and pedals, then follows
// the foot route with forward input and the live collider. Only aim is
// scripted. Inspect the PNG in the temporary browser profile.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='mobile',out,city=mode==='mobile'?'89083':'10026']=process.argv.slice(2)
const mobile=mode==='mobile',mayor=process.argv[5]==='mayor'
run(async({page,init})=>{
 const tap=sel=>mobile?page.locator(sel).tap({timeout:7000}):page.locator(sel).click({timeout:7000})
 const shot=async name=>{
  if(out&&out!=='-')await page.screenshot({path:require('node:path').join(out,'shore-'+mode+'-'+name+'.png')})
 }
 await init(+city,mayor,14)
 const before=await page.evaluate(()=>{
  auto=false;document.body.classList.remove('filming');tickCity(2,22)
  return {id,owned:me()?.ids?.length||0,cash:cur().cash}
 })
 await tap('#help');await tap('#playGuide')
 assert(await page.locator('#shoreWalk').isVisible())
 await tap('#shoreWalk')
 if(!mobile){
  await page.waitForFunction(()=>document.pointerLockElement?.id==='streetLook',null,{timeout:6000})
  await page.keyboard.press('Tab')
  await page.waitForFunction(()=>!document.pointerLockElement)
 }
 const enter=await page.evaluate(()=>{
  const l=StreetPlay.state
  for(let i=0;i<90&&!l.ready;i++)tickCity(1,40)
  if(!l.ready)throw Error('Town not ready')
  window.settleRoute=()=>{
   for(let i=0;i<300&&(!l.shore.goal||l.shore.work||!l.shore.path||l.shore.drive!==l.driving);i++)StreetPlay.step(.035)
   tickCity(3,60)
   return {town:l.id,from:l.before.id,drive:l.driving,meters:l.shore.metres,
    road:!!l.shore.solver,count:l.shore.path?.length,stage:l.shore.label,ready:!!l.shore.goal&&!l.shore.lost,
    len:l.shore.goal&&waterGap(l.d,l.shore.goal.x,l.shore.goal.z,1)}
  }
  return settleRoute()
 })
 console.log('Route',enter)
 assert(enter.ready&&!enter.drive&&enter.len>.1&&enter.len<.33&&enter.meters>0)
 await shot('start')
 if(mobile){
  for(const [width,height] of [[390,844],[667,251],[854,275],[844,390]]){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>{tickCity(2,42)})
   const conflicts=await page.evaluate(()=>{
    const route=$('#walkRoute'),a=route.getBoundingClientRect(),faults=[]
    for(const t of document.querySelectorAll('#streetHud>button,#walkTown,#walkMap,#walkPad')){
     if(t===route||!t.getClientRects().length)continue
     const b=t.getBoundingClientRect()
     if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)faults.push(t.id)
    }
    if(a.left<0||a.right>innerWidth||a.top<0||a.bottom>innerHeight)faults.push('bounds')
    return faults
   })
   assert.deepEqual(conflicts,[],width+'x'+height+' '+conflicts)
  }
 }
 await tap('#walkRoute');await tap('[data-cd=routeBack]')
 const hold=async(key,n,ms)=>{
  await page.keyboard.down(key);await page.evaluate(([n,ms])=>tickCity(n,ms),[n,ms]);await page.keyboard.up(key)
 }
 await hold('w',11,100);await page.evaluate(()=>tickCity(3,90))
 await tap('#walkAct')
 const drive=await page.evaluate(()=>{tickCity(17,83);return settleRoute()})
 console.log('Car',drive)
 assert(drive.drive&&drive.road&&drive.ready)
 if(mayor){
  // A temporary trip must never swallow the empty-tank recovery button.
  const litres=await page.evaluate(()=>{
   const m=me().mayor,litres=m.fuel
   m.fuel=0;tickCity(6,80)
   return litres
  })
  assert.match(await page.locator('#walkRoute').innerText(),/Бак пуст/)
  await tap('#walkRoute')
  assert.match(await page.locator('dialog[open]').innerText(),/Канистра/)
  await page.evaluate(litres=>{me().mayor.fuel=litres;dlg.close();tickCity(7,80)},litres)
  assert(await page.evaluate(()=>StreetPlay.state.shore?.goal&&!MayorDesk.empty()))
  assert.doesNotMatch(await page.locator('#walkRoute').innerText(),/Бак пуст/)
  console.log('Canister takes priority without discarding the trip')
 }
 await hold('w',6,80);await hold('Space',7,80)
 await page.evaluate(()=>tickCity(4,75))
 await shot('drive')
 await tap('#walkAct')
 const route=await page.evaluate(()=>{tickCity(17,83);return settleRoute()})
 assert(!route.drive&&route.ready&&route.count>0)
 const session=await page.context().newCDPSession(page)
 if(mobile){
  const {x,y,width}=await page.locator('#walkPad').boundingBox()
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+.23*width}]})
 }else await page.keyboard.down('w')
 const result=await page.evaluate(()=>{
  const l=StreetPlay.state,p=l.player
  const start=l.travel
  let moves=0
  for(let i=0;i<4700&&!l.shore.arrived;i++){
   const t=l.shore
   if(t.lost)throw Error('No foot path')
   if(t.work){ShoreTrip.update(l);continue}
   const q=t.path[0]
   p.yaw=Math.atan2(q.x-p.x,q.z-p.z)
   StreetPlay.step(.05);moves++
  }
  return {moves,walk:(l.travel-start)*StreetUnits.metres,wet:waterGap(l.d,p.x,p.z,2),
   arrived:l.shore.arrived,inside:l.district.inside(p.x,p.z),gl:renderer.getContext().getError()}
 })
 if(mobile)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 else await page.keyboard.up('w')
 console.log('On foot',result)
 assert(result.arrived&&result.inside&&result.walk>5&&result.gl===0&&result.wet>.047&&result.wet<.47)
 await page.evaluate(()=>tickCity(6,45))
 await shot('bank')
 await tap('#walkRoute')
 const picture=async()=>{
  await page.evaluate(()=>tickCity(2,32))
  await page.waitForFunction(()=>document.querySelector('.cdShoreCard img')?.naturalWidth>0,null,{timeout:8000})
 }
 await picture();await shot('card')
 const link=page.locator('.cdShoreCard a')
 const [file]=await Promise.all([page.waitForEvent('download',{timeout:8000}),tap('.cdShoreCard a')])
 assert(/^SELENE-\d+-\d{4}\.png$/.test(file.suggestedFilename()))
 const name=await file.path()
 const raw=require('node:fs').readFileSync(name)
 assert(raw.length>23000&&raw.toString('ascii',1,4)==='PNG')
 if(out&&out!=='-')await file.saveAs(require('node:path').join(out,'postcard-'+mode+'.png'))
 const old=await link.getAttribute('href')
 await tap('[data-cd=retake]');await page.evaluate(()=>{StreetPlay.state.player.yaw+=.5;tickCity(2,40)})
 await tap('#walkRoute');await picture()
 assert.notEqual(await link.getAttribute('href'),old)
 await tap('[data-cd=routeEnd]')
 await page.evaluate(()=>tickCity(4,51))
 assert(await page.evaluate(()=>!StreetPlay.state.shore&&!scene.getObjectByName('shoreTrail')?.visible))
 await tap('#walkLeave')
 const after=await page.evaluate(()=>({id,owned:me()?.ids?.length||0,cash:cur().cash}))
 assert.deepEqual(after,before)
 console.log('Walk, drive, PNG',raw.length,'bytes, retake and return OK')
},{mobile,width:mobile?844:1130,height:mobile?390:678}).catch(e=>{console.error(e);process.exitCode=1})
