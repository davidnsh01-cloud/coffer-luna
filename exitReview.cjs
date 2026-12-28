// Design review only. Run node seriesReview.cjs <existing output directory>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:560,height:560}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async()=>{
 activate(byId.get(154059));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')})
 await page.waitForFunction(()=>current()?.fleet)

 await page.waitForTimeout(1900)
 await page.evaluate(()=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)

 })
 page.on('console',m=>{if(m.text().startsWith('tail'))console.log(m.text())});const image=await page.evaluate(()=>{
 const d=current(),sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 sheet.width=1680;sheet.height=560
 let i=0
 for(const t of d.exits){
 if(!t?.length)continue
 const pos=t[0];console.log('tail',pos.num,JSON.stringify(t.slice(0,10).map(v=>[(v.x-pos.x)/d.step,(v.z-pos.z)/d.step].map(x=>+x.toFixed(2)))),JSON.stringify([...d._roadAdj.get(d.nodes[pos.num])||[]].map(([v])=>[(v.x-pos.x)/d.step,(v.z-pos.z)/d.step].map(x=>+x.toFixed(2)))))
 center.copy(globalPoint(currentCell,pos))
 previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(pos,.04).applyMatrix4(d.root.matrix)
 zoom=goal=2250;directorTilt=.12;d.born=d.bldBorn=0
 for(let j=0;j<3;j++){dirty=true;frame(previous+32)}
 ctx.drawImage(cv,i*560,0,560,560)
 if(++i===3)break
 }
 return sheet.toDataURL().split(',')[1]
 })
 fs.writeFileSync(process.argv[2]+'/Exits.png',Buffer.from(image,'base64'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
