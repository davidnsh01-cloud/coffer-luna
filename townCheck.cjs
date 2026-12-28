// Design review only. Run node townCheck.cjs <output directory> <city ID> <label>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:960}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async idArg=>{
 s.epoch=1504;activate(byId.get(idArg));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')},+process.argv[3])
 await page.waitForFunction(()=>current()?.fleet)

 for(const kind of [1,5,2]){ await page.evaluate(kind=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)

 const d=current()
 for(const c of d.c.near)if(c.r>=0)district(c).born=0
 const i=d.ps.findIndex(p=>p.k===kind&&p.front)
 const q=d.ps[i],pos=q._spot
 if(cur().lots[i][0]!==kind||(kind!==2&&cur().lots[i][1]!==1)||!(q.h>0))throw Error('Unexpected starter model '+kind)
 if(kind!==2&&q.h>1.5*d.step*.24*1.12)throw Error('Unexpected upper storey')
 center.copy(globalPoint(currentCell,pos))
 const aim=q.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,.48)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(pos,q.h*.45).applyMatrix4(d.root.matrix)
 zoom=goal=kind===2?1420:3000;directorTilt=.116;d.born=d.bldBorn=0
 for(let i=0;i<5;i++){dirty=true;frame(previous+32)}
 window.info=[title(d.c.id),i,cur().lots[i],q.h]
 },kind)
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
 console.log(phase,info);fs.writeFileSync(process.argv[2]+'/Layout-'+process.argv[4]+kind+'-'+process.argv[3]+'-'+phase+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 } }finally{await browser.close()}
})()
