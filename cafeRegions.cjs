const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const result=await page.evaluate(()=>{


 return [10026,21016,201026,55036,209043,0,154059,109014,86074,13030].map(id=>{
 const c=byId.get(id),d=district(c)
 return [id,title(id),c.r,cityStyle(c.r),nationalStyle(c).style,d.ps.filter(p=>p.k===5&&p.front).length]
 })
 })
 console.log(result)
 }finally{await browser.close()}
})()
