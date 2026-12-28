// Design review only. Run node parkingReview.cjs <output directory> <city ID> <label>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:960}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async idArg=>{
 activate(byId.get(idArg));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')},+process.argv[3])
 await page.waitForFunction(()=>current()?.fleet)

 await page.evaluate(async()=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)

 // Isolated single-player test. Only the budget is seeded.
 cur().cash=5000
 const net=E.network(cur()),choices=current().ps.map((p,i)=>({p,i})).filter(({p,i})=>!p.k&&p.front&&net.access[i]&&!cur().fields?.[i]&&!cur().sites?.[i])

 const d=current(),result=[]
 for(const {i} of choices){
 const ps=d.ps.map((p,j)=>({...p,k:j===i?11:p.k}))
 const mock=Object.assign(Object.create(d),{ps,lots:ps})
 indexPavement(mock,cur())
 const b=ps[i].bay
 if(b?.slots.length>=3)result.push([i,b.slots.length,b.side])
 }
 return result
 }).then(x=>console.log(process.argv[3],JSON.stringify(x)))
 }finally{await browser.close()}
})()
