// Touch the actual controls, including a vertical swipe through each sheet.
// Pointer drags start on a real catalogue card and end on a projected 3D socket.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='mobile',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(10026,true,13)
 await page.evaluate(()=>{document.body.classList.remove('filming');spaceProgram(true);tickCity(2)})
 const use=loc=>loc.first()[mobile?'tap':'click']({timeout:5000})
 const click=sel=>use(page.locator(sel))
 const settle=async(n=7,dt=.1)=>page.evaluate(({n,dt})=>{for(let i=0;i<n;i++)flightPage.renderVab(dt)},{n,dt})
 const shot=async tag=>{if(out)await page.screenshot({path:require('node:path').join(out,'dnd-'+mode+'-'+tag+'.jpg'),quality:90})}
 const bp=()=>page.evaluate(()=>vabCfg.bp.map(p=>p[0]))
 const cdp=mobile&&await page.context().newCDPSession(page)
 const touch=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p.x,y:p.y,id:1,radiusX:4,radiusY:4}]:[]})
 async function swipe(sel){
  const panel=page.locator(sel)
  const box=await panel.boundingBox()
  assert.ok(box,'Open '+sel)
  const x=box.x+box.width*.68,y=box.y+box.height*.84
  const data=()=>panel.evaluate(p=>[p.scrollTop,p.scrollHeight-p.clientHeight])
  const [start,max]=await data()
  assert.ok(max>12,sel+' has no lower content '+max)
  await touch('touchStart',{x,y})
  for(let i=1;i<=14;i++)await touch('touchMove',{x,y:y-box.height*.69*i/14})
  await touch('touchEnd')
  await page.waitForFunction(({sel,start})=>document.querySelector(sel).scrollTop>start+8,{sel,start},{timeout:5200})
  console.log(sel,Math.round(start),'→',(await data()).map(Math.round))
 }
 if(mobile){
  const phone=page.viewportSize()
  await page.setViewportSize({width:780,height:360})
  await settle()
  const before=await bp()
  for(const [key,sel] of [['#sfsPresetBtn','#sfsPresetPop'],['#bayDataBtn','#bayReview'],['#sfsDrawerBtn','#sfsPartList']]){
   await click(key)
   await swipe(sel)
   assert.deepEqual(await bp(),before)
  }
  await click('#sfsDrawerBtn')
  await page.setViewportSize(phone)
  await settle()
 }
 await click('#sfsPresetBtn')
 await use(page.locator('#sfsPresetPop button').filter({hasText:'Очистить'}))
 const seq=['chute','shield','t_md','e_tiny','t_hd','e_heavy','fin']
 for(const part of seq){
  await settle()
  const target=await page.evaluate(part=>{
   const frame=document.getElementById('bayFrame').getBoundingClientRect(),el=document.getElementById('vab3dCanvas')
   const x=frame.x+frame.width*.5,spots=[]
   for(let y=69;y<innerHeight-76;y+=3){
    const i=Vab3D.hitPart(x,y,el,vabCfg.bp)
    if(i>=0)spots.push({i,key:vabCfg.bp[i][0],x,y})
   }
   const a=spots.at(0),b=spots.at(-1),t=spots.filter(x=>x.key==='t_hd')
   return part==='fin'?{...t[Math.floor(t.length*.63)],x:x+20}:part==='chute'?a:b
  },part)
  if(!target)throw Error('Could not pick target for '+part)
  if(mobile)await click('#sfsDrawerBtn')
  if(mobile)assert.ok(await page.locator('#sfsPartList').isVisible(),'First tap missed before '+part)
  const loc=page.locator('[data-part="'+part+'"]')
  await loc.scrollIntoViewIfNeeded()
  const r=await loc.boundingBox(),a={x:r.x+35,y:r.y+r.height*.5}
  if(mobile)await touch('touchStart',a)
  else{await page.mouse.move(a.x,a.y);await page.mouse.down()}
  for(let i=1;i<=13;i++){
   const p={x:a.x+(target.x-a.x)*Math.min(i/7,1),y:a.y+(target.y-a.y)*Math.min(1,Math.max(0,i-4)/8)}
   if(mobile)await touch('touchMove',p)
   else await page.mouse.move(p.x,p.y)
   await settle(1,1/45)
  }
  await shot('ghost-'+part)
  if(mobile)await touch('touchEnd')
  else await page.mouse.up()
  await settle()
  console.log(part,target,await bp())
  await shot('add-'+part)
  assert((await bp()).includes(part),'Drop failed: '+part)
 }
 const design=await page.evaluate(()=>E.design(vabCfg))
 console.log(design.errors,design.valid,design.cfg.bp)
 assert(design.valid)
 if(mobile){
  await click('#sfsCloseBtn')
  await page.evaluate(()=>{auto=false;if(dlg.open)dlg.close();StreetPlay.open();tickCity(6)})
  await page.setViewportSize({width:780,height:360})
  await click('#walkTown')
  await click('[data-cd="places"]')
  await click('[data-cd="cities"]')
  await swipe('dialog.civic[open]')
 }
},{game,mobile,width:mobile?390:1280,height:mobile?844:800}).catch(e=>{console.error(e);process.exitCode=1})