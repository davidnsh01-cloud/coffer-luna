// A real river detour in Аквалуг. Use the same motion, doors and
// transactions as a player. Only the aim and the clock are scripted.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(164016,true,13)
 await page.evaluate(()=>{document.body.classList.remove('filming');if(dlg.open)dlg.close();setAsideHidden(true)})
 const use=s=>page.locator(s)[mobile?'tap':'click']({timeout:8000})
 const cd=k=>use('[data-cd="'+k+'"]')
 const act=()=>mobile?use('#walkAct'):page.keyboard.press('e')
 const shot=async name=>{if(out)await page.screenshot({path:out+'/'+mode+'-market-'+name+'.jpg',quality:92})}
 await use('#streetEnter')
 await page.evaluate(()=>{for(let i=0;i<50&&!StreetPlay.state?.ready;i++)tickCity();tickCity(6)})
 if(mobile){await use('#walkTown');await cd('places')}else await page.keyboard.press('y')
 await page.locator('.cdFind').fill('№ 14')
 await cd('go13')
 const before=await page.evaluate(()=>{
  const l=StreetPlay.state
  function distance(){
   // A late scenery update can replace the collision map while a path
   // is being evaluated. Wait for a route on that exact map.
   for(let i=0;i<600;i++){
    const g=l.guidance
    if(g?.map===l.district&&!l.district.changed()){
     if(g.failed)throw Error('No crossing to the market')
     if(g.path?.length&&!g.work)return g.metres
    }
    StreetPlay.step(.04)
   }
   throw Error('Market directions did not settle')
  }
  const first=distance(),old=l.district
  // Reproduce late delivery of the same bridge guards. The player and
  // obstructions stay in place, but a new contact index must be used.
  l.d.bridgeGuards=Array.from(l.d.bridgeGuards||[])
  tickCity(4)
  const route=distance()
  return {first,route,rebuilt:l.district!==old,wallet:me().mayor.wallet}
 })
 assert.ok(before.rebuilt&&before.first>300&&before.route>300,JSON.stringify(before))
 await shot('start')
 const middle=await page.evaluate(run.walkRoute,{bridge:true,traffic:true})
 assert.equal(middle.stop,'bridge',JSON.stringify(middle))
 await page.evaluate(()=>tickCity(3));await shot('bridge')
 const end=await page.evaluate(run.walkRoute,{traffic:true})
 const trip={total:middle.metres+end.metres,water:middle.overWater+end.overWater,pavement:middle.kerb+end.kerb}
 console.log({before,trip,stop:end.stop})
 assert.ok(trip.total>300&&trip.water>70&&trip.pavement>40)
 assert.equal(await page.evaluate(()=>{tickCity(4);return Rooms.near(StreetPlay.state)?.index}),13)
 await shot('arrive');await act()
 const hall=await page.evaluate(()=>{
  for(let i=0;i<68&&!Rooms.active;i++)StreetPlay.step(.045)
  tickCity(5)
  const {g,k,spec,K}=Rooms.active
  return {index:g.index,k,layout:spec.layout,wing:spec.wing,jobs:K.points.filter(q=>q.role==='job').length}
 })
 console.log(hall)
 assert.deepEqual(hall,{index:13,k:11,layout:5,wing:false,jobs:2})
 await page.waitForFunction(()=>+getComputedStyle($('#thresholdShade')).opacity<.01,null,{timeout:3500})
 await shot('inside')
 const visit=async left=>{
  const target=await page.evaluate(left=>{
   const r=Rooms.active,p=r.p
   const o=r.K.points.find(a=>left?a.role==='job'&&a.x<r.spec.cx:a.label==='Узнать условия поставки')
   const go=(x,z)=>{
    const send=type=>document.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',bubbles:true}))
    send('keydown')
    for(let j=0;j<150&&Math.hypot(p.x-x,p.z-z)>.145;j++){
     p.yaw=Math.atan2(x-p.x,z-p.z);StreetPlay.step(.04)
    }
    send('keyup')
    for(let j=0;j<9;j++)StreetPlay.step(.04)
    if(Math.hypot(p.x-x,p.z-z)>.21)throw Error('Market aisle blocked')
   }
   const aisle=r.spec.depth-1.71
   go(p.x,aisle);go(o.x,aisle);go(o.x,o.z+.93)
   p.yaw=Math.atan2(o.x-p.x,o.z-p.z);p.pitch=-.36
   tickCity(5)
   return {label:r.target?.label,visible:r.target===o,solid:!Rooms.canStand(r,o.x,o.z-.265)}
  },left)
  console.log(target)
  assert.ok(target.visible&&target.solid)
  await shot(left?'fruit':'bread')
  await act()
 }
 await visit(false)
 assert.equal(await page.locator('#roomTitle').innerText(),'Хлеб для магазина')
 const details=await page.locator('#roomContent').innerText()
 assert.match(details,/Самовывоз|нужен склад/)
 assert.ok(await page.locator('#roomContent').evaluate(q=>q.scrollHeight<=q.clientHeight+1),'the full quote fits on the screen')
 await shot('prices');await use('#roomClose')
 await visit(true)
 await shot('work')
 const gauge=page.locator('dialog .cdGauge[role=progressbar]')
 assert.equal(await gauge.evaluate(q=>q.firstElementChild.getBoundingClientRect().width),0)
 await cd('step2')
 for(let i=0;i<3;i++){
  assert.equal(await gauge.getAttribute('aria-valuenow'),String(i))
  await cd('step'+i)
 }
 await page.waitForSelector('[data-cd=finished]',{timeout:5000})
 assert.equal(await gauge.getAttribute('aria-valuenow'),'3')
 const after=await page.evaluate(()=>me().mayor.wallet)
 console.log({after})
 assert.equal(after,before.wallet+11)
 await shot('paid');await cd('finished')
 assert.ok(await page.evaluate(()=>!dlg.open&&Rooms.active.g.index===13))
},{width:mobile?844:1280,height:mobile?390:750,mobile,game}).catch(e=>{console.error(e);process.exitCode=1})
