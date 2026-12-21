const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('street.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [width,actions] of [[412,'around home shift farm well annex reserve wait shop wait wait home classroom food food food food food'],[390,'direct home imports well home shop wait wait home wait hall food food food food food'],[1366,'around home farm well annex wait shop wait home path hall food food food food food']]){
 const p=await browser.newPage({viewport:{width,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url)
 const click=id=>p.locator('#'+id).click({timeout:10000})
 await click('direct');await click('cancel')
 await click('around');await click('confirm');await click('undo')
 for(const id of actions.split(' ')){
 const s=await p.evaluate(()=>current())
 if(s.stable===3)break
 console.log(width,s.week,s.money,id)
 if(id==='food'&&s.food===12){await click('wait');await click('confirm');continue}
 assert(await p.locator("#"+id).isEnabled(),id);await click(id);await click('confirm')
 if(s.week===4)await p.reload()
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 }
 const s=await p.evaluate(()=>current())
 assert.equal(s.stable,3)
 assert.equal(s.families,3)
 assert.deepEqual(errors,[])
 console.log(s.week,s.money,s.food)
 await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
