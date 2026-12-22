const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const E=require('./economy.js')
const legacy=E.fresh()
legacy.towns[0]={cash:100,day:3,coffer:{vault:75,debt:10,port:{old:2}}}
legacy.market={old:12}
E.migrateWorld(legacy)
E.migrateWorld(legacy)
assert.equal(legacy.towns[0].cash,124)
assert.equal(legacy.towns[0].treasury.vault,75)
assert.equal(legacy.towns[0].treasury.debt,10)
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1100,height:780},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,300))})
 await p.goto(pathToFileURL('Selene.html').href)
 await p.waitForSelector('nav svg',{timeout:45000})
 assert.equal(await p.title(),'Selene')
 const click=sel=>p.locator(sel).click({timeout:8000})
 await click('.studioNav')
 await click('dialog button.action')
 assert(await p.locator('nav').isHidden())
 assert(await p.locator('#view').isVisible())
 await p.keyboard.press('Escape')
 await p.setViewportSize({width:390,height:844})
 await click('.studioNav')
 await click('dialog button:has-text("9∶16")')
 await p.touchscreen.tap(185,350)
 await p.touchscreen.tap(185,350)
 await p.waitForSelector('nav',{timeout:5000})
 const start=await p.evaluate(()=>{
  rate=0
  const err=E.act(s,uid,{op:'claim',id:0,k:0})
  if(err)throw Error(err)
  activate(byId.get(0))
  panel()
  return cur().cash
 })
 await click('.reserveNav')
 await click('dialog button:has-text("Отложить")')
 await p.waitForSelector('dialog button:has-text("Вернуть")',{timeout:5000})
 assert.equal(await p.evaluate(()=>cur().cash),start-100)
 await click('dialog button:has-text("Вернуть")')
 await p.waitForFunction(v=>cur().cash===v,start)
 assert.deepEqual(errors,[])
 console.log('PASS standalone')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
