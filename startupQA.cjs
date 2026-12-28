// Cold, disposable Chrome session. Wall-clock metrics are diagnostics, not pass/fail targets.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const [mode='desktop',game='Selene.html',out]=process.argv.slice(2),mobile=mode==='mobile'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile})
  const errors=[];page.on('pageerror',e=>errors.push(e.message.slice(0,147)))
  await page.addInitScript(()=>{
   window.sample={ts:[],long:[],start:performance.now(),times:{}}
   function frame(){sample.ts.push(performance.now());requestAnimationFrame(frame)}
   requestAnimationFrame(frame)
   try{new PerformanceObserver(list=>list.getEntries().forEach(v=>sample.long.push([Math.round(v.startTime),Math.round(v.duration)]))).observe({type:'longtask'})}catch{}
  })
  const stamp=key=>page.evaluate(k=>{sample.times[k]=performance.now()},key)
  await page.goto(pathToFileURL(path.resolve(game)).href,{waitUntil:'domcontentloaded',timeout:90000})
  await stamp('dom')
  if(out)fs.mkdirSync(out,{recursive:true})
  if(out&&await page.locator('#dawn').isVisible())await page.screenshot({path:path.join(out,mode+'-load.jpg'),quality:91})
  await page.waitForFunction(()=>document.querySelector('#streetEnter')?.offsetWidth&&!document.querySelector('#dawn')?.offsetWidth,null,{timeout:90000})
  await stamp('usable')
  if(out)await page.screenshot({path:path.join(out,mode+'-home.jpg'),quality:91})
  await stamp('click')
  await page.locator('#streetEnter')[mobile?'tap':'click']()
  await page.waitForFunction(()=>StreetPlay.state?.ready,null,{timeout:90000})
  await stamp('walk')
  await page.evaluate(async()=>{for(let i=0;i<70;i++)await new Promise(requestAnimationFrame)})
  await stamp('done')
  const data=await page.evaluate(()=>{
   const {ts,long,times}=sample
   const stats=since=>{
    const spans=ts.map((t,i)=>i&&t>since?t-Math.max(since,ts[i-1]):0).filter(x=>x>0).sort((a,b)=>a-b)
    return {frames:spans.length,median:Math.round(spans[Math.floor(spans.length/2)]),p95:Math.round(spans[Math.floor(spans.length*.95)]),max:Math.round(Math.max(...spans)),over100:spans.filter(x=>x>100).length}
   }
   return {times:Object.fromEntries(Object.entries(times).map(([k,t])=>[k,Math.round(t)])),firstStreet:Math.round(times.walk-times.click),boot:stats(0),street:stats(times.walk),long:long.filter(x=>x[1]>=130).slice(0,12),geom:renderer.info.memory.geometries,textures:renderer.info.memory.textures,gl:renderer.getContext().getError()}
  })
  console.log(JSON.stringify({mode,...data,errors}))
  if(out)await page.screenshot({path:path.join(out,mode+'-start.jpg'),quality:91})
  assert.equal(data.gl,0);assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})