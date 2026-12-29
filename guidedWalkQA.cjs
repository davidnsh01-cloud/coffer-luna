// Select a destination as a visitor. Take every step through the live
// street collision solver. Only the aim and the forward key are scripted.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode!=='desktop'
run(async({page,init})=>{
 await init(47084,false,13)
 await page.evaluate(()=>{document.body.classList.remove('filming');if(dlg.open)dlg.close();setAsideHidden(true)})
 const use=async sel=>{
  const el=page.locator(sel)
  if(mobile)await el.tap({timeout:6000});else await el.click({timeout:6000})
 }
 const cd=key=>use('[data-cd="'+key+'"]')
 const shot=async name=>{
  if(out)await page.screenshot({path:out+'/'+mode+'-way-'+name+'.jpg',quality:92})
 }
 const check=async()=>{
  const result=await page.evaluate(()=>{
   const chip=$('#walkRoute'),r=chip.getBoundingClientRect(),faults=[]
   for(const el of document.querySelectorAll('#streetHud button,#walkTown,#walkMap,#walkKeys')){
    if(!el.getClientRects().length||el===chip||getComputedStyle(el).visibility!=='visible')continue
    const q=el.getBoundingClientRect()
    if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)faults.push(el.id)
   }
   if(r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight||!r.width)faults.push('edge')
   if(chip.scrollWidth>chip.clientWidth+1)faults.push('overflow')
   return {text:chip.innerText,faults}
  })
  console.log(result)
  assert.deepEqual(result.faults,[])
 }
 await use('#streetEnter')
 await page.evaluate(()=>{for(let i=0;i<30&&!StreetPlay.state?.ready;i++)tickCity();tickCity(5)})
 async function open(){
  if(mobile){await use('#walkTown');await cd('places')}
  else await page.keyboard.press('y')
 }
 await open()
 await cd('category1');await page.locator('.cdFind').fill('Пека')
 assert.equal(await page.locator('.cdPlaces .cdLine').count(),1)
 await page.locator('.cdFind').fill('№ 16')
 assert.match(await page.locator('.cdPlaces').innerText(),/Испечь хлеб/,'preview has a starter road')
 await shot('search');await cd('go15')
 const plan=await page.evaluate(()=>{
  const l=StreetPlay.state
  for(let i=0;i<300&&!l.guidance?.path;i++)StreetPlay.step(.045)
  tickCity(3)
  const t=l.guidance,path=[l.player,...t.path]
  return {metres:t.metres,door:t.door,walkable:path.slice(1).every((p,i)=>ShoreTrip.clear(l.district,path[i],p,l.car)),mouse:document.body.classList.contains('mouseHeld')}
 })
 console.log(plan)
 assert.ok(plan.door&&plan.walkable&&plan.metres>80)
 assert.equal(plan.mouse,!mobile)
 await check();await shot('start')
 const walk=await page.evaluate(run.walkRoute)
 console.log(walk)
 assert.ok(walk.metres>80&&walk.n<2600)
 const near=await page.evaluate(()=>{tickCity(6);return Rooms.near(StreetPlay.state)?.index})
 assert.equal(near,15)
 await check();await shot('arrive')
 if(mobile)await use('#walkAct');else await page.keyboard.press('e')
 await page.evaluate(()=>{for(let i=0;i<68&&!Rooms.active;i++)StreetPlay.step(.045);tickCity(3)})
 assert.equal(await page.evaluate(()=>Rooms.active?.g.index),15)
 await page.waitForFunction(()=>+getComputedStyle($('#thresholdShade')).opacity<.01,null,{timeout:3500})
 await shot('inside')
 await page.evaluate(()=>{Rooms.leave();tickCity(8)})
 assert.equal(await page.evaluate(()=>MayorDesk.task==null&&$('#walkRoute').hidden),true,'visit completes a local pin')
 await open();await cd('go5');await page.evaluate(()=>tickCity(10))
 if(mobile)await use('#walkRoute');else await page.keyboard.press('y')
 await cd('finishRoute')
 assert.ok(await page.evaluate(()=>{tickCity(8);return !StreetPlay.state.guidance&&$('#walkRoute').hidden}))
 // Take the town and remove the bakery's actual frontage through the game.
 // An absent assignment before adoption and a disconnected lot must differ.
 const results=await page.evaluate(async()=>{
  const ok=await act('claim',null,0)
  const t=cur(),vs=E.streetGraph(E.groundMap(t)).lots[15]
  const before=E.network(t).gates[15]
  const steps=[]
  for(const [j,a] of vs.entries()){
   const b=vs[(j+1)%vs.length]
   if(cur().roads[E.link(a,b)])steps.push(!!await act('road',[a,b],0))
  }
  for(let i=0;i<70;i++)tickCity()
  return {ok,before,steps,gate:E.network(cur()).gates[15],active:StreetPlay.state?.ready,id}
 })
 console.log('Removed access road',results)
 assert.ok(results.ok&&results.active&&results.before>=0&&results.steps.length&&results.steps.every(Boolean))
 assert.equal(results.gate,-1)
 await open()
 await page.locator('.cdFind').fill('№ 16')
 assert.match(await page.locator('.cdPlaces').innerText(),/Нет подъезда/)
 await shot('disconnected')
},{width:mobile?844:1280,height:mobile?390:768,mobile,game}).catch(e=>{console.error(e);process.exitCode=1})
