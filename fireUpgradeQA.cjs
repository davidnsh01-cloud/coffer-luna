// Design review only. Run node fireUpgradeQA.cjs <output directory> <city ID> <label>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
if(['drive','take'].includes(process.argv[5])){
 if(process.argv[5]==='drive')process.argv[5]='test'
 require('./incidentQA.cjs')
 return
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:720,height:600}})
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
 choices.sort((a,b)=>a.p.v.length()-b.p.v.length())
 let i=-1
 for(const c of choices)if(await act('build',c.i,14)){i=c.i;break}
 if(i<0)throw Error('Cannot build fire')
 const heights=[]
 for(let level=1;level<=4;level++){
  if(level>1&&!await act('build',i,14))throw Error('Upgrade rejected '+level)
  const q=current().ps[i]
  const [k,l]=cur().lots[i]
  if(k!==14||l!==level||!Number.isFinite(q.h)||q.h<=(heights.at(-1)||0))throw Error('Model mismatch '+[i,l,q.h])
  heights.push(q.h)
  lot(i)
  if(!dlg.textContent.includes(fireStages[cafeStyle(currentCell)][l-1])||dlg.textContent.includes('Улучшить до')!==(l<4))throw Error('Level UI '+l)
  dlg.close()
 }
 hideMark();flight=null;selected=-1
 const d=current(),q=d.ps[i],pos=q._spot
 center.copy(globalPoint(currentCell,pos))
 const aim=q.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,.43)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(pos,q.h*.45).applyMatrix4(d.root.matrix)
 zoom=goal=4010;directorTilt=.181;d.born=d.bldBorn=0
 for(let i=0;i<5;i++){dirty=true;frame(previous+32)}
 dirty=true;frame(previous+1270)
 if(d.popBorn)throw Error('Upgrade animation incomplete')
 window.info=[title(d.c.id),i,cur().lots[i],heights,cafeStyle(d.c),d.fleet?.vehicles.filter(v=>v.station===14).map(v=>v.identity)]
 })
 for(const phase of ['day','night']){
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
