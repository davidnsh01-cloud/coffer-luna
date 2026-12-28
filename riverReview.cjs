// Design review only. Run node riverReview.cjs <output directory> <city ID> <label>.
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

 await page.evaluate(focus=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)

 const d=current()
 for(const c of d.c.near)if(c.r>=0)district(c).born=0
 const deck=d.bridges.slice().sort(([a,b],[u,v])=>u.distanceTo(v)-a.distanceTo(b))[0]
 const pos=focus!=null?d.cadastralLots[focus].v:mix(deck[0],deck[1],.5)
 center.copy(globalPoint(currentCell,pos))
 const aim=V(.26,0,1).normalize().transformDirection(d.root.matrix)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(pos,.1).applyMatrix4(d.root.matrix)
 zoom=goal=focus!=null?640:720;directorTilt=.116;d.born=d.bldBorn=0
 for(let i=0;i<5;i++){dirty=true;frame(previous+32)}
 window.info=[title(d.c.id),d.bridges.length]
 },process.argv[5]?+process.argv[5]:null)
 for(const phase of ['day']){
 const [info,data]=await page.evaluate(phase=>{
 let best=-10,time=0
 for(let j=0;j<720;j+=3){
  s.solarSeconds=j;updateSun()
  const score=phase==='day'?currentCell.v.dot(solarRay):-Math.abs(sunlight(center)-.085)
  if(score>best){best=score;time=j}
 }
 s.solarSeconds=time;updateSun()
 for(let i=0;i<6;i++){dirty=true;frame(previous+34)}
 return [window.info,cv.toDataURL()]
 },phase)
 console.log(phase,info);fs.writeFileSync(process.argv[2]+'/Layout-'+process.argv[4]+'-'+process.argv[3]+'-'+phase+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 }finally{await browser.close()}
})()
