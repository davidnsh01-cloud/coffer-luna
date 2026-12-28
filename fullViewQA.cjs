// Exercise a normal launch, unsupported Fullscreen and a second, clean
// Home Screen profile. All requests are fulfilled with the built files.
const {chromium,webkit,devices}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict')
const origin='https://selene.test/coffer-luna/',out=process.argv[2],safari=process.argv[3]==='webkit'
;(async()=>{
 const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const errors=[],files=['Selene.html','selene.webmanifest','selene-180.png','selene-192.png','selene-512.png']
 async function launch(app=false){
  const page=await browser.newPage({...(safari?devices['iPhone 13 landscape']:{}),deviceScaleFactor:1,viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.setDefaultTimeout(30000)
  await page.route(origin+'**',r=>{
   const f=r.request().url().slice(origin.length)
   return files.includes(f)?r.fulfill({path:f}):r.abort()
  })
  if(app)await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
  await page.goto(origin+'Selene.html',{timeout:60000})
  await page.waitForSelector('nav svg',{state:'attached',timeout:50000})
  return page
 }
 const tap=(p,id)=>p.locator('[data-cd="'+id+'"]').tap()
 try{
  let page=await launch()
  const config=await page.evaluate(async()=>{
   const u=$('link[rel=manifest]').href
   const manifest=await (await fetch(u)).json()
   const icons=[$('link[rel=apple-touch-icon]').href,...manifest.icons.map(i=>new URL(i.src,u).href)]
   const sizes=await Promise.all(icons.map(async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth}))
   return {start:new URL(manifest.start_url,u).href,mode:manifest.display,scope:new URL(manifest.scope,u).href,sizes}
  })
  assert.deepEqual(config,{start:origin+'Selene.html',mode:'standalone',scope:origin,sizes:[180,192,512]})
  if(!safari){
   await page.locator('#time').tap()
   await tap(page,'fullscreen')
   await page.waitForFunction(()=>!!document.fullscreenElement&&!document.querySelector('dialog[open]'))
   await page.locator('#time').tap();await tap(page,'fullscreen')
   await page.waitForFunction(()=>!document.fullscreenElement)
  }
  await page.evaluate(async()=>{
   activate(byId.get(10026))
   await act('claim',null,0)
   MayorDesk.accident({km:54,x:-768,z:1000,nx:0,nz:1000,width:32})
   Object.defineProperty(document,'fullscreenEnabled',{value:false})
   Object.defineProperty(document,'webkitFullscreenEnabled',{value:false})
   Object.defineProperty(navigator,'platform',{value:'iPhone'})
  })
  await page.waitForFunction(()=>MayorDesk.wear>0)
  await page.locator('#time').tap()
  await tap(page,'install')
  assert((await page.locator('.cdInstall').innerText()).includes('Safari'))
  if(out&&out!=='-')await page.screenshot({path:out+'/fullscreen.png'})
  const [download]=await Promise.all([page.waitForEvent('download'),tap(page,'saveCopy')])
  const copy=fs.readFileSync(await download.path())
  const expected=JSON.parse(copy).world.players.me.mayor
  assert.equal(expected.bodywork.hits[0].x,-768)
  assert.equal(await page.locator('[data-cd=loadCopy]').count(),0)
  await page.context().close()
  page=await launch(true)
  assert(await page.evaluate(()=>FullView.app()&&$('#walkScreen').hidden))
  await page.locator('#time').tap()
  assert.equal(await page.locator('[data-cd=fullscreen]').count(),0)
  await tap(page,'install')
  const file=buffer=>page.locator('.cdTransfer input').setInputFiles({name:'SELENE.json',mimeType:'application/json',buffer})
  await file(Buffer.from('{"__proto__":{},"format":"selene.solo.1"}'))
  assert.equal(await page.locator('[data-cd=loadCopy]').isVisible(),false)
  assert(!(await page.evaluate(()=>me()?.ids?.length)))
  await file(copy)
  await page.waitForFunction(()=>!$('.cdTransfer button.cdSoft').disabled)
  const message=await page.locator('.cdTransfer p').textContent()
  assert(await page.locator('[data-cd=loadCopy]').isVisible(),message)
  // A different tab claimed a city while the picker was open.
  await page.evaluate(()=>localStorage.setItem(key,JSON.stringify({players:{me:{ids:[5]}}})))
  await tap(page,'loadCopy')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(key)).players.me.ids[0]),5)
  await page.evaluate(()=>localStorage.removeItem(key))
  await Promise.all([page.waitForEvent('load',{timeout:50000}),tap(page,'loadCopy')])
  await page.waitForSelector('nav svg',{state:'attached',timeout:50000})
  assert.deepEqual(await page.evaluate(()=>[me()?.ids,me()?.mayor?.bodywork,me()?.mayor?.wallet]),[[10026],expected.bodywork,expected.wallet])
  assert.deepEqual(errors,[])
  console.log(safari?'WebKit':'Fullscreen enter/exit','iPhone help, app assets, separate worlds, validated restore, overwrite guard OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
