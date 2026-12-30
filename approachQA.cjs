// Phone shortcut, one real time approach, replay, and the sandbox handoff.
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const [mode='mobile',out,source]=process.argv.slice(2),mobile=mode!=='desktop'
const url=source?new URL(source):pathToFileURL(path.resolve('Selene.html'))
url.searchParams.set('hangar','approach')
async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:mobile?{width:Number(mode)||375,height:812}:{width:1318,height:788},isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,540))})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,380))}})
  const hit=sel=>page.locator(sel).first()[mobile?'tap':'click']({timeout:20000})
  const shot=async label=>{if(out)await page.screenshot({path:path.join(out,mode+'-watch-'+label+'.jpg'),quality:91})}
  await page.goto(url.href,{timeout:90000})
  await page.waitForSelector('#watchPlay',{timeout:90000})
  assert.equal(await page.locator('#watchTitle').innerText(),'Подлёт к Лунаре')
  const wallet=await page.evaluate(()=>{
   window.sample=[]
   const render=Flight3D.render
   Flight3D.render=(m,cv,dt)=>{
    if(flightPage.approachTick)sample.push({t:m.time,dir:m.gimbal,stage:m.stageIdx,power:m.burn,rcs:m.rcs?.flash[2],gas:m.rcs?.kg,w:m.wz,
     close:Flight3D.engineView(),released:m.milestones.landerSeparation||0,v:m.speed})
    return render(m,cv,dt)
   }
   window.money=()=>JSON.stringify(Object.values(s.towns).map(t=>[t.id,t.cash,t.xp]))
   if(testFlightTown.mission)throw Error('Live flight changed on entry')
   return money()
  })
  const visible=async()=>page.evaluate(()=>[...document.querySelectorAll('#watchMenu button')].every(b=>{
   const r=b.getBoundingClientRect()
   return r.x>=0&&r.y>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1&&r.height>=36
  }))
  assert.ok(await visible())
  await shot('ready')
  await hit('#watchPlay')
  await page.waitForFunction(()=>sample.some(x=>x.close&&x.dir>.035),null,{timeout:30000})
  await shot('joint')
  await hit('#flight3dCanvas')
  await page.waitForSelector('#watchMenu:not([hidden])')
  assert.equal(await page.locator('#watchTitle').innerText(),'Полёт на паузе')
  await hit('#watchPlay')
  await page.waitForFunction(()=>sample.some(x=>x.released),null,{timeout:60000})
  await shot('release')
  await page.waitForFunction(()=>document.querySelector('#watchPlay')?.textContent==='Повторить',null,{timeout:80000})
  await shot('end')
  const log=await page.evaluate(()=>sample)
  assert.ok(log[0].stage===2&&log.at(-1).stage===3&&log[0].v<20)
  const elapsed=log.at(-1).t-log[0].t
  assert.ok(elapsed>15&&elapsed<19)
  assert.ok(log.some(x=>x.close&&x.dir>.036)&&log.some(x=>x.close&&x.dir<-.1))
  assert.ok(log.every(x=>x.stage===2||!x.power))
  const lander=log.filter(x=>x.stage===3)
  assert.ok(lander.some(x=>x.rcs<0)&&lander.some(x=>x.rcs>0))
  assert.ok(lander.some(x=>Math.abs(x.w)>.17)&&Math.abs(lander.at(-1).w)<.024)
  assert.ok(lander.at(-1).gas<lander[0].gas&&lander.at(-1).gas>0)
  assert.ok(await visible())
  await hit('#watchPlay')
  await page.waitForFunction(time=>sample.at(-1).t<time-8,log.at(-1).t)
  await hit('#flight3dCanvas')
  await hit('#watchFly')
  await page.waitForSelector('#autoBtn')
  const resume=await page.evaluate(()=>{
   const m=activeMission()
   return {free:flightPage.sandbox,stage:m.stageIdx,body:m.body,at:m.time,auto:m.auto,cash:money()}
  })
  assert.ok(resume.free&&resume.auto&&resume.stage===2&&resume.body==='moon')
  assert.ok(Math.abs(resume.at-log[0].t)<6)
  assert.equal(resume.cash,wallet)
  assert.deepEqual(errors,[])
  console.log(mode,'approach',elapsed.toFixed(2),'seconds',log.length,'frames, repeat and handoff OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
