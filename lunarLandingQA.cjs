// Launch input tests cover the pad. Render again when gravity changes,
// all the way down to the surface and back through atmospheric entry.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 const use=loc=>loc.first()[mobile?'tap':'click']({timeout:16000})
 const hit=selector=>use(page.locator(selector))
 const shot=async label=>{
  if(!out)return
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:path.join(out,mode+'-lunar-'+label+'.jpg'),quality:90})
 }
 await init(47084)
 await page.evaluate(()=>{document.body.classList.remove('filming');panel();setAsideHidden(true);tickCity(2)})
 if(!await page.locator('nav .spaceNav').isVisible())await hit('#navMore')
 await hit('nav .spaceNav')
 await hit('#newSpaceport')
 // Simulate a queued ResizeObserver callback from the editor. The
 // dialog stays open across launch, but its old canvas is now gone.
 const lastPaint=await page.evaluateHandle(()=>flightPage.renderVab)
 await hit('#sfsLaunchBtn')
 const lateDraws=await lastPaint.evaluate(paint=>{
  const saved=Vab3D.render
  let calls=0
  try{
   Vab3D.render=()=>{calls++;return true}
   paint()
   return calls
  }finally{Vab3D.render=saved}
 })
 await lastPaint.dispose()
 assert.equal(lateDraws,0,'Retired hangar still drawing after launch')
 await hit(mobile?'#padIgnition':'#autoBtn')
 if(!await page.evaluate(()=>cur().mission.auto))await hit('#autoBtn')
 const at=async stop=>{
  const state=await page.evaluate(stop=>{
   const m=cur().mission
   const ready=()=>({
    encounter:m.body==='moon',
    terrain:m.sub==='descent'&&m.height<1200,
    lift:m.phase==='back'&&m.body==='moon'&&m.height>90,
    earth:m.phase==='back'&&m.body==='earth',
    chute:m.chute===3
   })[stop]||m.phase===stop
   for(let i=0;i<5600&&E.flightLive(m)&&!ready();i++)E.runFlights(s,.5)
   if(!ready())throw Error('Missed '+stop+' at '+m.phase+' '+m.body+' '+m.sub)
   tickCity(4)
   const c=document.querySelector('#flight3dCanvas')
   if(stop!=='done'&&(spaceView!=='3d'||!c||c.hidden||c.width<230||c.getBoundingClientRect().height<100))throw Error('No 3D surface for '+stop)
   return {body:m.body,phase:m.phase,alt:Math.round(m.height),impact:m.impactSpeed,cargo:m.cargo,minerals:cur().minerals}
  },stop)
  console.log(stop,JSON.stringify(state))
  await shot(stop)
  return state
 }
 assert.equal((await at('encounter')).body,'moon')
 assert.ok((await at('terrain')).alt>0)
 assert.ok((await at('landed')).impact<5)
 const gaps=await page.evaluate(()=>{
  // Inspect the actual scene used by WebGL, including the active stage's
  // centre of mass and transforms. Cast vertically onto the visible soil.
  const T=THREE,original=T.Scene.prototype.updateMatrixWorld
  let soil,feet=[]
  T.Scene.prototype.updateMatrixWorld=function(...args){
   original.apply(this,args)
   const mesh=this.getObjectByName('Local terrain')
   if(mesh?.parent.visible){
    soil=mesh;feet=[]
    this.traverseVisible(o=>{if(o.name==='Landing foot')feet.push(o)})
   }
  }
  try{tickCity(2)}finally{T.Scene.prototype.updateMatrixWorld=original}
  if(!soil?.receiveShadow||!feet.length)throw Error('Expected a rendered landing site')
  return feet.map(o=>{
   if(!o.castShadow)throw Error('No leg shadow')
   const pos=o.getWorldPosition(new T.Vector3())
   const hit=new T.Raycaster(pos,new T.Vector3(0,-1,0)).intersectObject(soil,false)[0]
   if(!hit)throw Error('No ground under foot')
   return +(hit.distance-o.geometry.parameters.height/2).toFixed(5)
  })
 })
 assert.equal(gaps.length,4)
 assert.ok(gaps.every(delta=>Math.abs(delta)<.01),JSON.stringify(gaps))
 console.log('Foot clearance, m',gaps)
 const before=await page.evaluate(()=>cur().cash)
 await use(page.getByRole('button',{name:/3D-колония/}))
 await hit('#colFoundBtn')
 const site=await page.evaluate(async()=>{
  const free=cur().cash
  if(!await act('colony','build',{body:'moon',kind:'drill',gx:-1,gz:0}))throw Error('Cannot build drill')
  if(!await send({op:'tick',id}))throw Error('Cannot advance colony')
  const cv=document.querySelector('#colonyCanvas')
  if(!await send({op:'tick',id}))throw Error('Second day failed')
  return [free,cur().cash,document.querySelector('.colCash')?.textContent,
   s.colonies.moon.storage.ore,document.querySelector('.colSupply')?.textContent,cv===document.querySelector('#colonyCanvas')]
 })
 assert.equal(site[0],before)
 assert.equal(site[2],site[1]+' ◈')
 assert.equal(site[3],8)
 assert.match(site[4],/8 руды/)
 assert(site[5],'A stock update replaced the colony renderer')
 await page.keyboard.press('Escape')
 await page.waitForSelector('dialog[open]',{state:'hidden'})
 if(!await page.locator('nav .spaceNav').isVisible())await hit('#navMore')
 await hit('nav .spaceNav')
 await use(page.getByRole('button',{name:/Добыть руду/}))
 assert.equal((await at('loaded')).cargo,6)
 await use(page.getByRole('button',{name:/к Селене|на Селену/}))
 await at('lift')
 await at('earth')
 await at('chute')
 const landed=await at('done')
 assert(landed.impact<10)
 assert.equal(landed.minerals[0],6)
 const cash=await page.evaluate(()=>cur().cash)
 const prior=await page.evaluate(()=>JSON.stringify(vabCfg.bp))
 await hit('#sfsPresetBtn')
 await use(page.getByRole('button',{name:/Орбитальный тест/}))
 const draft=await page.evaluate(()=>JSON.stringify(vabCfg.bp))
 assert.notEqual(prior,draft)
 await hit('#flightTrade')
 assert.equal(await page.evaluate(()=>JSON.stringify(vabCfg.bp)),draft,'Selling cargo erased the new blueprint')
 assert.deepEqual(await page.evaluate(()=>[cur().cash,cur().minerals[0],!!document.querySelector('#flightTrade')]),[cash+330,0,false])
 assert.ok(await page.evaluate(()=>!!E.act(s,uid,{id,op:'expedition',n:'use',k:0})))
 assert.equal(await page.evaluate(()=>cur().cash),cash+330)
 console.log('Lunar surface and six ore units returned',mode)
},{mobile,width:mobile?844:1270,height:mobile?390:800,game}).catch(e=>{console.error(e);process.exitCode=1})
