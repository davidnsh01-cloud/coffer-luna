// Run through the public controls. Deterministic frame intervals test the
// summary maths, including an interval longer than the simulation clamp.
// This is a functional test. It does not measure an actual phone's GPU.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const mobile=process.argv[2]!=='desktop'
run(async({page,init})=>{
 const tap=sel=>mobile?page.locator(sel).tap({timeout:8000}):page.locator(sel).click({timeout:8000})
 const start='[data-cd="frameTime"]'
 await init(10026,false,14)
 await page.evaluate(()=>{auto=false;document.body.classList.remove('filming');StreetPlay.open();tickCity(7,39)})
 await tap('#walkTown')
 await tap(start)
 await page.evaluate(()=>tickCity(5,30))
 assert.match(await page.locator('#walkPlace').innerText(),/Замер/)
 const before=await page.evaluate(()=>StreetPlay.state.measure.elapsed)
 assert.equal(before,120)
 await tap('#walkTown')
 const pause=await page.evaluate(()=>{
  tickCity(2,5000)
  return StreetPlay.state.measure
 })
 assert.equal(pause.elapsed,before)
 assert.equal(pause.last,null)
 await tap(start)
 assert.equal(await page.evaluate(()=>StreetPlay.state.measure),null)
 await tap('#walkTown')
 await tap(start)
 const stats=await page.evaluate(()=>{
  const sample=StreetPlay.sampleFrame
  // Crossing 16384 ms from this fractional timestamp used to produce
  // an extra sample. Repeated or stale callbacks must not move time back.
  let time=13050.005
  sample(time);sample(time-10);sample(time)
  for(let i=0;i<695;i++)sample(time+=20)
  for(let i=0;i<20;i++)sample(time+=45)
  sample(time+=200)
  if(StreetPlay.state.measure.running)throw Error('Missed the 15 second boundary')
  tickCity(4,50)
  return StreetPlay.state.measure
 })
 const {running,fps,p95,slow,samples}=stats
 assert.deepEqual({running,fps,p95,slow,samples},{running:false,fps:48,p95:20,slow:1,samples:716})
 assert.match(await page.locator('#walkPlace').innerText(),/48 кадр/)
 await tap('#walkTown')
 const text=await page.locator('dialog[open]').innerText()
 for(const phrase of ['95% кадров','до 20 мс','1 из 716','Повторить замер'])assert(text.includes(phrase),phrase)
 await tap(start)
 assert(await page.evaluate(()=>StreetPlay.state.measure.running))
 console.log({mobile,stats,pause:pause.elapsed})
},{mobile,width:mobile?852:1200,height:mobile?332:700}).catch(e=>{console.error(e);process.exitCode=1})
