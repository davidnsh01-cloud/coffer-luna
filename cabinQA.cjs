const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(10026,true,13)
 const shot=async name=>{if(out)await save(mode+'-'+name+'.jpg',1)}
 const step=async(n=1)=>page.evaluate(n=>{for(let j=0;j<n;j++)StreetPlay.step(1/48);tickCity(1)},n)
 await page.evaluate(()=>{auto=false;document.body.classList.remove('filming');setAsideHidden(true);tickCity(1)})
 await page.locator('#streetEnter')[mobile?'tap':'click']()
 await page.evaluate(()=>tickCity(4,42))
 if(!mobile){
  const locked=await page.evaluate(()=>document.pointerLockElement?.id)
  const yaw=await page.evaluate(()=>StreetPlay.state.player.yaw)
  if(locked){
   await page.mouse.move(620,318)
   await page.mouse.move(820,318,{steps:5})
   const now=await page.evaluate(()=>StreetPlay.state.player.yaw)
   assert.ok(Math.abs(yaw-now)>.01)
   await page.keyboard.press('Tab')
   await page.waitForFunction(()=>!document.pointerLockElement)
   await page.evaluate(y=>{StreetPlay.state.player.yaw=y;StreetPlay.state.player.pitch=-.158},yaw)
  }
  console.log('capture',locked)
 }
 await step(2);await shot('parked')
 // At the open door, verify that no painted triangles replace the seats.
 const inspect=await page.evaluate(()=>{
  const l=StreetPlay.state,c=scene.getObjectByName('tourCar')
  const result={near:$('#walkAct').dataset.prompt,seat:0,skin:0,blue:0,tint:MayorDesk.paint,opening:0}
  const paint=new T.Color(MayorDesk.paint),leather=new T.Color(0xbd7450),coat=new T.Color(MayorDesk.dye)
  for(const m of c.children)if(m.geometry?.attributes.color){
   const g=m.geometry.attributes,shade=new T.Color()
   for(let i=0;i<g.position.count;i++){
    shade.fromBufferAttribute(g.color,i)
    const equal=c=>Math.abs(c.r-shade.r)+Math.abs(c.g-shade.g)+Math.abs(c.b-shade.b)<.00003
    if(equal(leather))result.seat++
    if(equal(coat))result.skin++
    if(equal(paint)){
     result.blue++
     const x=g.position.getX(i),y=g.position.getY(i),z=g.position.getZ(i)
     if(Math.abs(x)<.084&&y>.059&&y<.126&&z>-.12&&z<.065)result.opening++
    }
   }
  }
  return result
 })
 console.log(inspect);assert.ok(inspect.seat>=48&&inspect.blue>100);assert.equal(inspect.opening,0)
 const action=async()=>{if(mobile&&await page.locator('#walkAct').isVisible())await page.locator('#walkAct').tap();else await page.keyboard.press('e')}
 await page.keyboard.down('w');await step(52);await page.keyboard.up('w')
 assert.equal(await page.locator('#walkAct').isVisible(),true)
 await action();await step(12);await shot('entrance')
 await step(16);await shot('door')
 await step(28);await shot('wheel')
 assert.ok(await page.evaluate(()=>StreetPlay.state.driving))
 if(mobile){
  await page.locator('#walkMayor').tap()
  await page.locator('[data-cd="car"]').tap()
  await page.locator('[data-cd="windows"]').tap()
 }else await page.keyboard.press('n')
 await step(30)
 const data=await page.evaluate(()=>{
  let total=0,hidden=0;scene.getObjectByName('tourCar').traverse(m=>{if(m.material?.uniforms?.inside){total++;hidden+=+!m.visible}})
  StreetPlay.state.glance=-1.42;StreetPlay.state.seatPitch=-.23
  return {total,hidden}
 })
 console.log('windows',data);assert.ok(data.total>=6&&data.hidden===2)
 await step();await shot('side')
 await page.keyboard.press('n');await step(30)
 await page.evaluate(()=>{const l=StreetPlay.state;l.glance=0;l.seatPitch=0})
 const before=await page.evaluate(()=>me().mayor.fuel)
 await page.keyboard.down('w');await step(55);await page.keyboard.up('w')
 await page.keyboard.down('Space');await step(43);await page.keyboard.up('Space')
 await action();await step(61)
 const result=await page.evaluate(()=>({fuel:me().mayor.fuel,odometer:me().mayor.odometer,driving:StreetPlay.state.driving}))
 console.log('car',result);assert.ok(!result.driving&&result.fuel<before&&result.odometer>0)
 await shot('return')
},{mobile,width:mobile?390:1280,height:mobile?844:768,game,out}).catch(e=>{console.error(e);process.exitCode=1})
