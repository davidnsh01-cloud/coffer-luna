// Start from the guide, open a shop, handle the stock and ring up the
// first two people. A player can stand much closer to a customer than
// the normal pathfinding clearance. This must not stop the entire queue.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(47084,true,13)
 const use=s=>page.locator(s)[mobile?'tap':'click']({timeout:8600})
 const cd=k=>use('[data-cd="'+k+'"]')
 const photo=async k=>{if(out)await page.screenshot({path:out+'/'+mode+'-store-'+k+'.jpg',quality:93})}
 const action=async()=>{
  if(mobile)await use('#walkAct')
  else await page.keyboard.press('e')
  await page.evaluate(()=>{for(let n=0;n<6;n++)StreetPlay.step(.04);tickCity(2)})
 }
 if(mobile)await page.setViewportSize({width:390,height:844})
 await page.evaluate(async()=>{
  document.body.classList.remove('filming');setAsideHidden(true);if(dlg.open)dlg.close()
  if(!await act('build',21,33))throw Error('shop')
  tickCity(5)
 })
 await page.waitForFunction(()=>cur().properties[21]&&!current().inProgress)
 await use('#help');await photo('help')
 const keys=await page.locator('.quickGuide').innerText()
 assert.equal(keys.includes('WASD'),!mobile)
 const tip=page.locator('.quickGuide details').nth(1)
 await use('.quickGuide details:nth-of-type(2) summary')
 assert.match(await tip.innerText(),/закажи товар/)
 await use('#playGuide')
 assert.match(await page.locator('button.playRoute:has-text("Первая улица")').innerText(),/1\/5/)
 await use('button.playRoute:has-text("Первая продажа")')
 await use('dialog .cdHead button:first-child')
 assert.equal(await page.locator('[data-cd=stock].cdPrimary').count(),1)
 assert.equal(await page.locator('[data-cd=checkout].cdPrimary').count(),0)
 await cd('stock');await cd('manual');await cd('pack0x2');await cd('order0')
 await photo('order')
 const before=await page.evaluate(()=>[me().mayor.wallet,cur().properties[21].boxed[0]])
 assert.equal(before[1],12)
 if(mobile)await page.setViewportSize({width:852,height:393})
 await cd('arrived')
 const sign=()=>page.locator('#walkPlace').textContent()
 await page.evaluate(()=>{
  for(let j=0;j<120&&!Rooms.active;j++){StreetPlay.step(.052);tickCity(1)}
  if(!Rooms.active)throw Error(StreetPlay.state?.message)
  for(let n=0;n<26;n++)StreetPlay.step(.1)
  tickCity(2)
 })
 const hatch=await sign()
 const face=(role,stop=9)=>page.evaluate(({role,stop})=>{
  const r=Rooms.active,t=r.K.points.find(p=>p.role===role)
  for(let i=0;i<99;i++){
   const dx=t.x-r.p.x,dz=t.z-r.p.z
   Rooms.aim(r.p.yaw-Math.atan2(dx,dz),r.p.pitch+.225)
   if(Math.hypot(dx,dz)<stop)break
   Rooms.step(StreetPlay.state,.04,key=>+(key==='KeyW'))
  }
  for(let n=0;n<9;n++)StreetPlay.step(.05)
  tickCity(2)
  return r.target?.role
 },{role,stop})
 assert.equal(await face('box'),'box')
 await photo('hatch');await action()
 const shelf=await sign()
 assert.equal(await face('stock',1.57),'stock')
 await photo('carry');await action()
 const till=await sign()
 const waiting=await page.evaluate(()=>{
  const r=Rooms.active,K=r.K
  window.shopStep=()=>{StreetPlay.step(.05);K.update(.05,.9)}
  for(let i=0;i<360&&!K.line.waiting;i++)shopStep()
  tickCity(3)
  return [K.line.waiting,K.line.phase,cur().properties[21].queue.length]
 })
 assert.ok(waiting[0]&&waiting[2]>1,JSON.stringify(waiting))
 // Looking over a customer's shoulder used to reveal bare patches.
 // Compare the real instanced hair surface and head in the same local
 // coordinate frame, independent of which resident is first in line.
 const coverage=await page.evaluate(()=>{
  let head,hair
  Rooms.active.K.scene.traverse(o=>{
   if(!o.isInstancedMesh||!o.count)return
   if(o.name==='face')head=o
   if(o.name==='hair')hair=o
  })
  const m=new T.Matrix4(),a=new T.Matrix4()
  head.getMatrixAt(0,m);hair.getMatrixAt(0,a)
  a.invert().multiply(m)
  const mesh=new T.Mesh(hair.geometry,hair.material),face=head.geometry.attributes.position
  const ray=new T.Raycaster(),vertex=V(),normal=V(0,0,1)
  let tested=0,bare=0
  for(let i=0;i<face.count;i++){
   vertex.fromBufferAttribute(face,i)
   if(vertex.y<0||vertex.z>Math.min(-2.45,1.1*vertex.y-12.2))continue
   vertex.applyMatrix4(a)
   ray.set(V(vertex.x,vertex.y,-50),normal)
   const hit=ray.intersectObject(mesh,false)[0]
   if(!hit||hit.point.z>=vertex.z)bare++
   tested++
  }
  return {tested,bare}
 })
 console.log('Back of head',coverage)
 if(mobile)await use('#walkMap');else await page.keyboard.press('m')
 await page.locator('#roomPanel.blueprint').waitFor({state:'visible'})
 const plan=await page.locator('#roomPanel').innerText()
 await photo('plan')
 if(mobile)await use('#roomClose');else await page.keyboard.press('m')
 // Approach from the customer side using ordinary collision resolution.
 const approach=await page.evaluate(()=>{
  const r=Rooms.active,{line:a,register:k}=r.K,p=r.p
  for(let n=0;n<110;n++){
   Rooms.aim(p.yaw-Math.atan2(a.x-p.x,a.z-p.z),p.pitch+.21)
   Rooms.step(StreetPlay.state,.04,k=>+(k==='KeyW'))
   if(Math.hypot(a.x-p.x,a.z-p.z)<.425)break
  }
  Rooms.aim(p.yaw-Math.atan2(k.x-p.x,k.z-p.z),0)
  for(let n=0;n<9;n++)shopStep()
  tickCity(2)
  return {d:Math.hypot(a.x-p.x,a.z-p.z),role:r.target?.role,walkable:Rooms.canStand(r,p.x,p.z)}
 })
 console.log('At till',before,waiting,approach,hatch,shelf,till)
 assert.ok(approach.d<.535&&approach.d>.37&&approach.walkable)
 assert.equal(approach.role,'till')
 await photo('shoulder')
 assert.ok(coverage.tested>350&&coverage.bare===0)
 await action()
 const next=await page.evaluate(()=>{
  const r=Rooms.active,a=r.K.line,p=r.p
  let left=false,min=10,walkable=true,steps=0
  for(;steps<540;steps++){
   shopStep()
   if(!a.person){left=true;continue}
   min=Math.min(min,Math.hypot(a.x-p.x,a.z-p.z))
   if(!Rooms.canStand(r,p.x,p.z))walkable=false
   if(left&&a.waiting)break
  }
  return {left,min,walkable,phase:a.phase,wait:a.waiting,steps,wallet:me().mayor.wallet,sales:cur().properties[21].sales}
 })
 console.log('Next customer',next)
 assert.ok(next.left&&next.min>.37&&next.walkable&&next.wait)
 assert.equal(next.sales,1)
 assert.equal(next.wallet,before[0]+2)
 assert.match(hatch,/Коробк/)
 assert.match(shelf,/Стеллаж/)
 assert.match(till,/касс/iu)
 assert.match(plan,/За кассу/)
 const clerk=await page.evaluate(()=>{
  const r=Rooms.active,k=r.K.register
  const x=k.x+1.08,z=k.z
  if(!Rooms.canStand(r,x,z))return false
  Object.assign(r.p,{x,z,yaw:-Math.PI*.5,pitch:-.31})
  for(let j=0;j<36;j++)shopStep()
  tickCity(2)
  return r.target?.role
 })
 assert.equal(clerk,'till')
 await photo('cashier');await action()
 assert.deepEqual(await page.evaluate(()=>{const f=cur().properties[21];return [me().mayor.wallet,f.sales,f.stock[0],f.boxed[0]]}),[before[0]+4,2,4,6])
 console.log('Two purchases, queue released and guidance verified',mode)
},{mobile,out,game}).catch(e=>{console.error(e.stack);process.exitCode=1})
