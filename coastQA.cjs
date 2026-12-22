const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:940,height:720}})
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-320))})
 await p.goto(pathToFileURL('Coffer-Selene.html').href)
 await p.waitForSelector('nav svg',{timeout:45000})
 await p.evaluate(()=>{rate=0;flight=null;center.copy(byId.get(0).v);activate(byId.get(0));zoom=goal=160;dirty=true})
 const click=sel=>p.locator(sel).click({timeout:12000})
 async function shot(name){
 await p.waitForFunction(()=>!flight&&current()?.buildings,null,{timeout:30000})
 await p.waitForTimeout(1200)
 console.log(name,await p.evaluate(()=>[id,nameOf(id),zoom,shoreIndex(currentCell),lakeIndex(currentCell),cur().beach]),errors)
 if(process.env.SHOT)await p.screenshot({path:'../'+name+'.jpg'})
 }
 for(const n of ['lake','river']){
 await click('#home');await click('#view_'+n);await shot(n)
 }
 await p.evaluate(async()=>{await act('claim','village',0);rebuild();panel();setAsideHidden(false)})
 for(const n of [1,2]){
 await click('#waterMenu');await click('#beachBuild')
 await shot('beach'+n)
 assert.equal(await p.evaluate(()=>cur().beach),n)
 await p.evaluate(()=>setAsideHidden(false))
 }
 await p.evaluate(async()=>{let t=cur();if(!E.stats(t,s).levels[5])await act('build',E.suggestLot(t,5),5);panel();setAsideHidden(false)})
 await click('#waterMenu');await click('#beachBuild');await shot('promenade')
 await p.evaluate(async()=>{cur().peak=1000;let n=E.suggestLot(cur(),28);if(!await act('build',n,28))throw Error('port');waterView(currentCell,'port')})
 await shot('dock')
 const channels=await p.evaluate(()=>{
 const rivers=land.filter(c=>c.river)
 return [rivers.length,rivers.filter(c=>c.river.mouth).length,rivers.every(c=>c.river.mouth||c.down.river?.start===c.river.end)]
 })
 console.log('segments, mouths, connected',channels)
 assert(channels[1]>0&&channels[2])
 await p.setViewportSize({width:390,height:844})
 await click('#help');await click('#playGuide')
 await p.waitForSelector('.playRoute');assert(await p.locator('.playRoute').count()>=6)
 await p.locator('.playRoute').filter({hasText:'Поля и дороги'}).click()
 await p.waitForSelector('#plantFields',{timeout:8000})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
