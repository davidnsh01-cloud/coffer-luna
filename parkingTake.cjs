// node parkingTake.cjs <frame folder or test> 13030 248 or 10026 525. 24 simulation steps/s, capture every third step.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:960,height:640}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async idArg=>{
 activate(byId.get(idArg));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')},+process.argv[3])
 await page.waitForFunction(()=>current()?.fleet)

 await page.evaluate(i=>window.parcel=i,+process.argv[4]);await page.evaluate(async()=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)

 // Isolated single-player test. Only the budget is seeded.
 cur().cash=5000
 const i=window.parcel
 if(!await act('build',i,11))throw Error('build')
 const heights=[]
 for(let level=1;level<=4;level++){
  if(level>1&&!await act('build',i,11))throw Error('Upgrade rejected '+level)
  const q=current().ps[i]
  const [k,l]=cur().lots[i]
  if(k!==11||l!==level||!Number.isFinite(q.h)||q.h<=(heights.at(-1)||0))throw Error('Model mismatch '+[i,l,q.h])
  heights.push(q.h)
  lot(i)
  if(!dlg.textContent.includes(shopStages[cafeStyle(currentCell)][l-1])||dlg.textContent.includes('Улучшить до')!==(l<4))throw Error('Level UI '+l)
  dlg.close()
 }
 hideMark();flight=null;selected=-1
 const d=current(),q=d.ps[i],pos=q._spot
 center.copy(globalPoint(currentCell,pos))
 const aim=q.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,q.bay.side*.28)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(q.bay.center.clone().lerp(q.bay.mouth,.39),.18).applyMatrix4(d.root.matrix)
 zoom=goal=2150;directorTilt=.116;d.born=d.bldBorn=0
 for(let i=0;i<5;i++){dirty=true;frame(previous+32)}
 dirty=true;frame(previous+1270)
 if(d.popBorn)throw Error('Upgrade animation incomplete')
 window.info=[title(d.c.id),i,cur().lots[i],heights,cafeStyle(d.c)]
 })


 await page.evaluate(()=>{
 const d=current(),slots=d.ps[parcel].bay.slots,all=d.fleet.vehicles,cars=all.filter(x=>x.customer&&x.identity.startsWith('buyer/'+parcel+'/'))
 if(cars.length!==slots.length)throw Error('cars '+cars.length+' slots '+slots.length+' '+all.filter(x=>x.customer).map(x=>x.identity))
 const seen=new Set(),gone=new Set(),log=[],hits=new Set()
 let max=0,tick=0,start=-1
 function overlap(a,b){
  const p=a.pose||a.visitPose,q=b.pose||b.visitPose
  if(!p||!q||p.local.distanceTo(q.local)>.62)return false
  for(const v of [p,q])for(const angle of [v.yaw,v.yaw+Math.PI/2]){
   const extent=(car,r)=>(Math.abs(Math.cos(angle-r.yaw))*car.l+Math.abs(Math.sin(angle-r.yaw))*car.w)/2
   if(Math.abs((p.local.x-q.local.x)*Math.sin(angle)+(p.local.z-q.local.z)*Math.cos(angle))>=extent(a,p)+extent(b,q))return false
  }
  return true
 }
 window.advance=()=>{
 rate=1
 for(let j=0;j<3;j++){
 animatePeople(1/24);tick++
 for(const x of cars){
 if(!x.leg&&x.s>x.meta.totalLen-x.meta.segLen.at(-1)-1.25&&start<0)start=tick
 if(x.visitPose&&!seen.has(x)){
 seen.add(x);log.push(['in',cars.indexOf(x),tick])
 if(x.visitPose.local.distanceTo(x.loops[0].garages[1].stall)>.16)throw Error('stall')
 }
 if(seen.has(x)&&x.leg&&x.s>x.meta.dist[1]+.7&&!gone.has(x)){gone.add(x);log.push(['out',cars.indexOf(x),tick])}
 for(const y of all)if(y!==x&&overlap(x,y))hits.add(x.identity+' '+y.identity)
 }
 max=Math.max(max,cars.filter(x=>x.visitPose).length)
 }
 rate=0
 return {tick,start,max,log,hits:[...hits],done:gone.size===cars.length}
 }
 })
 const output=process.argv[2],record=output!=='test'
 if(record)fs.mkdirSync(output,{recursive:true})
 let n=0
 const result=await page.evaluate(()=>{let r;do r=advance();while(r.start<0&&r.tick<2400);return [info,r]})
 console.log(result)
 for(;;){
 const [r,img]=await page.evaluate(rec=>{
 const r=advance()
 if(rec){dirty=true;frame(previous+42)}
 return [r,rec?cv.toDataURL('image/jpeg',.94).split(',')[1]:null]
 },record)
 if(img)fs.writeFileSync(output+'/'+String(n++).padStart(4,'0')+'.jpg',Buffer.from(img,'base64'))
 if(r.done||r.tick>4000){console.log(JSON.stringify(r));if(!r.done||r.hits.length||r.max!==r.log.length/2)throw Error('Incomplete or unsafe parking');break}
 }
 }finally{await browser.close()}
})()
