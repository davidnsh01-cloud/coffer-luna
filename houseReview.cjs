// Design review only. Run node houseReview.cjs <existing output directory>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:940,height:940}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async()=>{
 activate(byId.get(10026));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')})
 await page.waitForFunction(()=>current()?.fleet)

 await page.waitForTimeout(1900)
 await page.evaluate(()=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)
 const d=current(),base=customHouse
 const lot=d.ps.filter(p=>p.k===1&&p.front&&p._spotSetback>.84&&d.ps.indexOf(p)%3!==1&&d.ps.indexOf(p)%4!==1).sort((a,b)=>b._spotSetback-a._spotSetback)[0]
 window.lotIndex=d.ps.indexOf(lot)
 customHouse=(p,l,i,c)=>base(p,l,i,c,i===window.lotIndex?window.design:cafeStyle(c))
 })
 for(const name of ['warm','A','B','C','night']){
 const data=await page.evaluate(name=>{
 const d=current()
 const q=d.ps[window.lotIndex],pos=q._spot
 window.design=Math.max(0,'ABC'.indexOf(name))
 rebuild(-1,true)
 if(name==='street')for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(sunlight(currentCell.v)>.89)break}
 if(name==='night')for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(sunlight(currentCell.v)<.04)break}
 center.copy(globalPoint(currentCell,pos))
 const aim=q.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,name==='rear'?2.59:.46)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(pos,q.h*.47).applyMatrix4(d.root.matrix)
 zoom=goal=name==='street'?2160:4380;directorTilt=.24;d.born=d.bldBorn=0
 for(let i=0;i<10;i++){dirty=true;frame(previous+32)}
 return [q.h,cv.toDataURL()]
 },name)
 if(name==='warm')continue;console.log(name,data[0]);fs.writeFileSync(process.argv[2]+'/HouseGlass-'+name+'.png',Buffer.from(data[1].split(',')[1],'base64'))
 }
 }finally{await browser.close()}
})()
