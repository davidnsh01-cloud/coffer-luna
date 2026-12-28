// Jump onto the actual mesh, drive into a solid city object and repair
// the same car. Keep the whole visit in an isolated test profile.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,mode]=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(10026,true,14)
 const shot=async name=>{if(out&&out!=='-')await page.screenshot({path:out+'/'+name+'.png'})}
 const walk=(n)=>page.evaluate(n=>{for(let i=0;i<n;i++)StreetPlay.step(1/60)},n)
 const draw=()=>page.evaluate(()=>tickCity(2,35))
 const key=page.keyboard
 await page.evaluate(()=>{
  auto=false;document.body.classList.remove('filming');StreetPlay.open();tickCity(5,35)
  window.stage=()=>{
   const l=StreetPlay.state,c=l.car,p=l.player
   const height=(l.walkY-l.district.floor(p.x,p.z).y)*StreetUnits.metres
   return {step:l.travel,drive:l.driving,on:l.onCar,height,air:!!l.jump,gap:Math.hypot(p.x-c.x,p.z-c.z)*StreetUnits.metres}
  }
  const l=StreetPlay.state
  l.player.yaw=Math.atan2(l.car.x-l.player.x,l.car.z-l.player.z)
 })
 // A landing 12 cm from a side panel overlaps the shoulder padding.
 // Walking out must be possible without opening a route through the car.
 const clearance=await page.evaluate(()=>{
  const {district:d,car:c}=StreetPlay.state
  for(const sign of [-1,1]){
   const point=r=>{
    const distance=sign*(StreetUnits.car.w*.5+StreetUnits.local(r))
    return {x:c.x+distance*Math.cos(c.yaw),z:c.z-distance*Math.sin(c.yaw)}
   }
   const a=point(.12),b=point(.14),inside=point(.08)
   if(d.foot(a.x,a.z,null)&&d.foot(b.x,b.z,null))
    return [d.foot(b.x,b.z,c),d.foot(b.x,b.z,c,a),d.foot(inside.x,inside.z,c,a)]
  }
 })
 assert.deepEqual(clearance,[false,true,false])
 await key.down('Shift');await key.down('w')
 await page.evaluate(()=>{
  for(let i=0;i<60&&stage().gap>4.31;i++)StreetPlay.step(1/60)
 })
 await key.press('Space');await walk(48);await key.up('w');await key.up('Shift')
 await walk(35);await draw()
 const roof=await page.evaluate(()=>stage())
 console.log('Landing',roof)
 assert(!roof.air&&roof.on&&roof.height>1.24&&roof.height<1.65)
 await shot('on-roof')
 await key.press('Space');await walk(88)
 assert(await page.evaluate(()=>stage().on&&!stage().air))
 await key.down('s');await walk(58);await key.up('s');await walk(55)
 const ground=await page.evaluate(()=>stage())
 assert(!ground.air&&!ground.on&&Math.abs(ground.height)<.12)
 await key.press('r');await key.down('w');await walk(58);await key.up('w');await walk(15)
 await key.press('e');await walk(72);await draw()
 assert(await page.evaluate(()=>stage().drive))
 const before=await page.evaluate(()=>{
  const l=StreetPlay.state,d=l.district
  // Search for a real solid approach in this town. Never stub contact,
  // damage, the audio events, the economic engine or the rendered mesh.
  function approach(){
   for(const p of d.sites)for(let n=0;n<16;n++){
    const yaw=n*Math.PI/8,sn=Math.sin(yaw),cs=Math.cos(yaw)
    let previous=''
    for(let offset=.03;offset<1.79;offset+=.025){
     const x=p.x-sn*offset,z=p.z-cs*offset,hit=d.barrier(x,z,yaw)
     if(previous==='solid'&&!hit&&d.inside(x,z)&&d.wheel(x-sn*.075,z-cs*.075,yaw)){
      return {x:x-sn*.058,z:z-cs*.058,yaw}
     }
     previous=hit
    }
   }
  }
  const pos=approach()
  if(!pos)throw Error('No suitable building approach')
  Object.assign(l.car,pos)
  l.chassis=DrivePhysics.create(d,l.car);l.chase=true;l.rearYaw=null
  window.panel=()=>scene.getObjectByName('tourCar').children.filter(o=>o.isMesh&&o.geometry.attributes.position.count>200).flatMap(o=>Array.from(o.geometry.attributes.position.array))
  window.pristine=panel()
  window.damageSnapshot=()=>{
   const panelNow=panel(),l=StreetPlay.state,m=me().mayor
   return {shape:panelNow.reduce((v,n,i)=>v+(n!==pristine[i]),0),wear:MayorDesk.wear,speed:l.speed,coins:m.wallet,cash:cur().cash,health:$('#walkHealth span').textContent,rev:MayorDesk.damage().revision}
  }
  l.speed=StreetUnits.local(22)
  return damageSnapshot()
 })
 await walk(13);await draw()
 const hit=await page.evaluate(()=>damageSnapshot())
 console.log('Collision',hit)
 assert.equal(hit.rev,1);assert(hit.wear>=20&&hit.speed===0&&hit.shape>50)
 assert.equal(hit.cash,before.cash);assert.equal(hit.coins,before.coins)
 assert.equal(hit.health,100-hit.wear+'%')
 await shot('impact')
 await walk(75)
 assert.equal(await page.evaluate(()=>damageSnapshot().rev),1)
 await page.evaluate(()=>{StreetPlay.unlock();tickCity(1)})
 await page.locator('#walkHealth').click({timeout:5000})
 await page.locator('[data-cd=repair]').waitFor()
 await shot('repair')
 const point=await page.evaluate(()=>MayorDesk.damage().hits.at(-1))
 assert(Math.max(Math.abs(point.x),Math.abs(point.z))===1000)
 const positions=await page.evaluate(()=>panel())
 await page.locator('[data-cd=inspectHit]').click({timeout:5000})
 await page.locator('.cdPreview').waitFor()
 await shot('body-view')
 const read=()=>page.evaluate(()=>{
  const canvas=$('.cdPreview'),a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
  let lit=0,hash=0
  for(let i=0;i<a.length;i+=4){
   if(a[i+3]>128)lit++
   hash=Math.imul(hash^a[i+1],16777619)
  }
  return {lit,hash,gl:renderer.getContext().getError()}
 })
 const first=await read()
 assert(first.lit>5000&&first.gl===0,JSON.stringify(first))
 await page.locator('[data-cd=zoomHit]').click()
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
 await shot('damage-detail')
 assert((await read()).lit>first.lit)
 await page.locator('.cdSpin:not(.left):not(.zoom)').click()
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
 assert.notEqual((await read()).hash,first.hash)
 await page.locator('.cdHead button').first().click()
 assert(await page.evaluate(a=>panel().every((x,i)=>a[i]===x),positions))
 await page.locator('[data-cd=repair]').waitFor()
 console.log('Contact and 3D inspection',point,first)
 await page.locator('[data-cd=repair]').click()
 await page.waitForFunction(()=>MayorDesk.wear===0,null,{timeout:3500})
 await page.evaluate(()=>{dlg.close();tickCity(2)})
 const done=await page.evaluate(()=>damageSnapshot())
 assert.equal(done.shape,0)
 assert.equal(done.coins,before.coins-Math.ceil(hit.wear*.12));assert.equal(done.cash,before.cash)
 assert.equal(done.health,'100%')
 console.log('After service',done)
 // Open the same panel before the next update finishes. The driver
 // should be able to use free tools without closing and reopening it.
 await page.evaluate(()=>{
  lock=true
  try{
   MayorDesk.accident(-22);MayorDesk.car()
   if(!dlg.querySelector('.cdBodywork[data-waiting]'))throw Error('pending impact not shown')
  }finally{lock=false}
 })
 await page.locator('[data-cd=tools]').click({timeout:6000})
 await page.waitForFunction(()=>MayorDesk.wear===0,null,{timeout:3500})
 const free=await page.evaluate(()=>damageSnapshot())
 assert.equal(free.coins,done.coins);assert.equal(free.cash,done.cash);assert.equal(free.rev,4)
 console.log('Tools OK')
},{mobile,width:mobile?844:1180,height:mobile?390:720}).catch(e=>{console.error(e);process.exitCode=1})
