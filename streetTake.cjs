const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:540,height:960}})
page.on('pageerror',e=>console.error(e.message))
await page.goto(pathToFileURL('Selene.html').href)
await page.waitForSelector('nav svg',{timeout:35000})
await page.evaluate(async()=>{
activate(byId.get(0));center.copy(currentCell.v);bearing=0;await act('claim',null,0);flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0;for(let j=0;j<720;j+=30){s.solarSeconds=j;updateSun();if(sunlight(center)>.89)break}document.body.classList.add('filming')})
await page.waitForFunction(()=>current()?.fleet)
await page.evaluate(()=>{let d=current(),n=cur().lots.findIndex(([k])=>k===1);center.copy(globalPoint(currentCell,d.ps[n]._spot||d.ps[n].v));zoom=goal=1480;dirty=true})
await page.waitForTimeout(2300)
await page.evaluate(()=>{
 const orig=requestAnimationFrame
 window.requestAnimationFrame=fn=>fn===frame?0:orig(fn)
 let d=current(),home=cur().lots.findIndex(([k])=>k===1),park=cur().lots.findIndex(([k])=>isPark(k))
 let loc=n=>globalPoint(currentCell,d.ps[n]._spot||d.ps[n].v)
 window.a0=loc(park<0?home:park);window.a1=loc(home)
 directorTilt=.27;rate=1;hour=10
})
await page.waitForTimeout(400)
const fs=require('fs')
const output=fs.mkdtempSync('..'+require('path').sep+'selene-street-')
console.log(output)
for(let n=0;n<120;n++){
 const data=await page.evaluate(n=>{
 let t=n/119,u=t*t*(3-2*t)
 center.copy(window.a0).lerp(window.a1,u*.75).normalize()
 bearing=.32*u
 zoom=goal=3500*Math.pow(.31,u);dirty=true
 frame(previous+1000/24)
 return cv.toDataURL('image/jpeg',.96).split(',')[1]
 },n)
 fs.writeFileSync(output+'/'+String(n).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
}
}finally{await browser.close()}
})()