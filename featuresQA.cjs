const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const T=require('./src/three.js'),g=require('./src/geo.js'),E=require('./economy.js')

;(async()=>{
// 1. Node colony economy assertions
const {byId}=g(T)
E.configure(id=>g.streetMap(T,E,byId.get(id)),byId)
const s=E.fresh()
assert.equal(E.act(s,'u1',{op:'claim',id:0,k:0}),'')
s.towns[0].cash=2000
assert.equal(E.act(s,'u1',{op:'colony',id:0,n:'found',k:'moon'}),'')
assert.equal(Object.keys(s.colonies).length,1)
for(const [idx,kind] of ['drill','isru','reactor','port'].entries()){
  assert.equal(E.act(s,'u1',{op:'colony',id:0,n:'build',k:{body:'moon',gx:-2+idx,gz:2,kind}}),'')
}
const st=E.colonyStats(s.colonies.moon,'moon')
assert(st.power>=0&&st.crew===6&&st.mineRate===4&&st.fuelRate===5&&st.hasPort)
const cashBefore=s.towns[0].cash
for(let d=0;d<4;d++)E.advance(s)
assert(s.towns[0].cash>cashBefore||s.colonies.moon.totalShipped>0,'expected colony production/autoship')
assert.equal(E.act(s,'u1',{op:'colony',id:0,n:'remove',k:{body:'moon',gx:-2,gz:2}}),'')
let centralRes=s.towns[0].lots.findIndex(([k],i)=>k===0&&!E.spaceportAllowed(s.towns[0],i))
assert(centralRes>=0,'expected spaceport rejection near housing')
assert.match(E.act(s,'u1',{op:'build',id:0,n:centralRes,k:29}),/за городом/)
// Simulate legacy central save WITH active mission and verify fast free relocation
s.towns[0].lots[centralRes]=[29,1]
s.towns[0].mission={phase:'out'}
assert.equal(E.spaceportAllowed(s.towns[0],centralRes),false)
const tRel0=Date.now()
assert.equal(E.act(s,'u1',{op:'relocate_pad',id:0}),'')
assert(Date.now()-tRel0<250,'relocate_pad took too long: '+(Date.now()-tRel0)+'ms')
let newPad=s.towns[0].lots.findIndex(([k])=>k===29)
assert(newPad>=0&&newPad!==centralRes,'expected relocated pad')
assert.equal(E.spaceportAllowed(s.towns[0],newPad),true,'relocated pad must be on outskirts')
assert.equal(E.network(s.towns[0]).access[newPad],true,'relocated pad must have road access')
// Verify 1-click small park -> Large Park / Botanical Garden conversion + Lv 4
let smPark=s.towns[0].lots.findIndex(([k])=>k===6)
if(smPark>=0){s.towns[0].cash=5000;assert.equal(E.act(s,'u1',{op:'convert_park',id:0,n:smPark,k:30}),'');assert.equal(s.towns[0].lots[smPark][0],30)}
// Verify Large Park (k=30) & Botanical Garden (k=31) construction, upgrades & coverage
let pLots=s.towns[0].lots.map(([k],i)=>!k&&E.network(s.towns[0]).access[i]&&E.streetGraph(E.groundMap(s.towns[0])).fit[i]>=.35?i:-1).filter(i=>i>=0)
assert(pLots.length>=2,'expected accessible lots for parks')
s.towns[0].cash=5000
assert.equal(E.act(s,'u1',{op:'build',id:0,n:pLots[0],k:30}),'')
assert.equal(E.act(s,'u1',{op:'build',id:0,n:pLots[1],k:31}),'')
for(let u=0;u<3;u++)assert.equal(E.act(s,'u1',{op:'build',id:0,n:pLots[0],k:30}),'')
assert.equal(s.towns[0].lots[pLots[0]][1],4,'expected Large Park Lv4')
let stP=E.stats(s.towns[0],s)
assert(stP.levels[30]>=4&&stP.levels[31]>=1&&E.network(s.towns[0]).park.some(Boolean),'expected park levels & coverage')
console.log('Node colony, multi-parks & suburban spaceport OK', {power:st.power, shipped:s.colonies.moon.totalShipped, storage:s.colonies.moon.storage, blockedLot:centralRes, newPad, parks:[stP.levels[6],stP.levels[30],stP.levels[31]]})

if(process.argv.includes('--node-only'))return
let chromium
try{({chromium}=require('playwright-core'))}catch{console.log('playwright-core not installed; skipping headless Playwright stage');return}
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(pathToFileURL('Selene.html').href)
  await page.waitForSelector('nav svg',{timeout:25000})

  // Check onboarding step 1 + sound button + orbital clouds
  const ob1=await page.locator('#onboardCard').innerText()
  assert(ob1.includes('Шаг 1/4'), 'Expected onboarding step 1, got: '+ob1)
  const sndText0=await page.locator('#soundBtn').getAttribute('aria-label')
  await page.click('#soundBtn')
  const sndText1=await page.locator('#soundBtn').getAttribute('aria-label')
  assert.notEqual(sndText0,sndText1)
  await page.click('#soundBtn')

  if(process.env.QA_SHOTS_DIR){
    await page.waitForTimeout(700)
    await page.screenshot({path:path.join(process.env.QA_SHOTS_DIR,'1_planet_clouds.png')})
  }

  // Claim a city, build, verify onboarding step advances and city FX work
  await page.evaluate(async()=>{
    activate(byId.get(0));center.copy(currentCell.v);bearing=0
    await act('claim',null,0);s.towns[0].cash=3000
    flight=null;zoom=goal=220;hour=21.5;dirty=true
  })
  // The renderer builds a newly claimed district across multiple frames.
  // Wait for its first populated frame before checking the lamps and street view.
  await page.waitForFunction(()=>{
    const d=current()
    return d?.c?.id===0&&!d.inProgress&&!!d.buildings?.visible&&!!d._fx?.group&&!!d.fleet
  },null,{timeout:45000})
  await page.evaluate(()=>{MayorOnboarding.tick(zoom);animatePeople(.05)})
  const fxCheck=await page.evaluate(()=>{
    let d=current()
    return {
      hasFx:!!d?._fx?.group,
      lamps:d?._fx?.lampPole?.count||0,
      weatherCanvasW:document.querySelector('#weatherFx')?.width||0,
      mutedToggleWork:typeof WorldAudio.isMuted()==='boolean'
    }
  })
  assert(fxCheck.hasFx&&fxCheck.lamps>0&&fxCheck.weatherCanvasW>0)

  // Enable street-cam on first citizen
  await page.evaluate(()=>{
    if(!people.length)spawnPeople()
    follow(0,true);animateCamera(performance.now(),.05);animatePeople(.05);frame(performance.now()+50)
  })
  await page.waitForTimeout(350)
  const badgeStreet=await page.locator('#badge').innerText()
  assert(badgeStreet.includes('Вид с улицы'), 'Expected street cam badge, got: '+badgeStreet)
  if(process.env.QA_SHOTS_DIR){
    await page.screenshot({path:path.join(process.env.QA_SHOTS_DIR,'2_city_living_streetcam.png')})
  }
  await page.keyboard.press('Escape')

  // Open 3D Colony modal, build modules, ship cargo, take screenshot & verify clean dispose
  await page.evaluate(()=>{openColony('moon')})
  await page.waitForSelector('#colonyCanvas',{timeout:10000})
  await page.click('#colFoundBtn')
  await page.waitForSelector('#colShipBtn',{timeout:10000})
  await page.evaluate(async()=>{
    await act('colony','build',{body:'moon',gx:-1,gz:1,kind:'drill'})
    await act('colony','build',{body:'moon',gx:1,gz:1,kind:'isru'})
    await act('colony','build',{body:'moon',gx:0,gz:-2,kind:'port'})
    await act('colony','build',{body:'moon',gx:-2,gz:0,kind:'reactor'})
    openColony('moon')
  })
  await page.waitForTimeout(500)
  if(process.env.QA_SHOTS_DIR){
    await page.screenshot({path:path.join(process.env.QA_SHOTS_DIR,'3_colony_3d_moon.png')})
  }
  const modCount=await page.evaluate(()=>s.colonies?.moon?.modules?.length||0)
  assert.equal(modCount,6)
  await page.click('dialog .close')
  await page.waitForTimeout(200)
  assert.equal(await page.locator('#colonyCanvas').count(),0)

  console.log('Browser features QA OK', {fxCheck, badgeStreet, modCount, errors})
  assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
