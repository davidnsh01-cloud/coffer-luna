// Rotate, discard the chart canvas and resume the page. The static field
// must survive independently, including on a high-DPI touch viewport.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
run(async({page,init})=>{
 await init(10026,false,14)
 await page.evaluate(async()=>{
  document.body.classList.remove('filming')
  auto=false;flight=null;zoom=goal=.025
  await $('#sky').decode()
  window.firstGalaxy=$('#sky')
  tickCity(3)
 })
 for(const [width,height] of [[390,844],[844,390],[320,568],[1280,720],[390,844]]){
  await page.setViewportSize({width,height})
  const result=await page.evaluate(()=>{
   chart.clearRect(0,0,skyChart.width,skyChart.height)
   window.dispatchEvent(new Event('pageshow'))
   tickCity(3)
   const image=$('#sky'),box=image.getBoundingClientRect(),bar=$('footer').getBoundingClientRect()
   const within=[...$('footer').querySelectorAll('button,#depth')].every(e=>{
    const r=e.getBoundingClientRect()
    return r.width>0&&r.left>=bar.left-1&&r.right<=bar.right+1&&r.bottom<=bar.bottom+.5
   })
   const sample=document.createElement('canvas')
   sample.width=sample.height=128
   const ctx=sample.getContext('2d')
   ctx.drawImage(image,0,0,128,128)
   const blue=ctx.getImageData(0,0,128,128).data.filter((_,i)=>i%4===2)
   return {field:image===firstGalaxy&&image.naturalWidth>1200&&getComputedStyle(image).display!=='none',
    full:box.left<=0&&box.top<=0&&box.right>=innerWidth&&box.bottom>=innerHeight,stars:Math.max(...blue)-Math.min(...blue),
    controls:within&&$('#badge').offsetWidth>0&&bar.bottom<=innerHeight&&bar.left>=0&&bar.right<=innerWidth,
    taps:chartHits.length,atlas:document.body.classList.contains('atlas'),menu:$('nav').offsetWidth}
  })
  assert.ok(result.field&&result.full&&result.stars>55&&result.controls&&result.taps&&result.atlas&&!result.menu,JSON.stringify({width,height,result}))
 }
 const labels=page.locator('#orbitLabels')
 for(const visible of [false,true]){
  await labels.tap()
  assert.equal(await labels.getAttribute('aria-pressed'),String(visible))
  assert.ok(await page.evaluate(()=>{tickCity(2);return chartHits.length>0}))
 }
 await page.evaluate(()=>{zoom=goal=304;tickCity(4)})
 assert.ok(await page.evaluate(()=>!document.body.classList.contains('atlas')&&$('#orbitLabels').offsetWidth===0&&$('nav').offsetWidth>0))
 console.log('Galaxy, labels, city controls and chart recovery OK')
},{width:390,height:844,mobile:true,density:2}).catch(error=>{console.error(error);process.exitCode=1})
