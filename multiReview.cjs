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
 const d0=current(),mock=Object.create(d0);mock.addPavement=()=>{}
 for(const c of choices){
 const p=c.p,facePoint=projectFront(p.v,p.frontA,p.frontB,-d0.c.i*2.404-E.layout(d0.c.id)*.35)
 c.space=retailBay(mock,{...p,facePoint,_spotSetback:1})?.slots.length||0
 }
 choices.sort((a,b)=>(b.i===101)-(a.i===101)||b.space-a.space||a.p.v.length()-b.p.v.length())
 let i=-1
 for(const c of choices)if(await act('build',c.i,11)){i=c.i;if(current().ps[i].bay?.slots.length>1)break;if(c.space<2)break}
 if(i<0)throw Error('Cannot build market')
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
 const aim=q.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,.48)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(pos,q.h*.45).applyMatrix4(d.root.matrix)
 zoom=goal=1960;directorTilt=.116;d.born=d.bldBorn=0
 for(let i=0;i<5;i++){dirty=true;frame(previous+32)}
 dirty=true;frame(previous+1270)
 if(d.popBorn)throw Error('Upgrade animation incomplete')
 window.info=[title(d.c.id),i,cur().lots[i],heights,cafeStyle(d.c)]
 })

 const data=await page.evaluate(()=>{
 const d=current(),slots=d.ps[info[1]].bay?.slots||[],buyers=d.fleet.vehicles.filter(x=>x.customer&&slots.includes(x.loops[0].garages[1])),v=buyers[0]
 if(buyers.length<2)throw Error('buyers '+buyers.length+' slots '+slots.length+' '+info+' '+d.ps.map((p,i)=>p.bay?i+'='+p.bay.slots.length:'').filter(Boolean))
 const shots=[],log=[info,buyers.length]
 rate=1
 for(let j=0;j<2000;j++){
 animatePeople(.05)
 if(j%100===0)log.push([j,...buyers.map(x=>x.leg+'-'+x.s.toFixed(1))])
 const stage=buyers.every(x=>x.visitPose)?1:!v.leg&&v.s>v.meta.totalLen-.62?0:v.leg&&v.s>v.meta.dist[1]+.32?2:-1
 if(stage===shots.length){
 if(stage===1)for(const x of buyers){
 const p=x.visitPose.local,q=x.loops[0].garages[1].stall
 if(Math.hypot(p.x-q.x,p.z-q.z)>.01)throw Error('Missed stall')
 }
 rate=0;dirty=true;frame(previous+34);rate=1
 shots.push(cv.toDataURL())
 if(stage===2)break
 }
 }
 return {shots,log}
 })
 console.log(data.log)
 data.shots.forEach((img,i)=>fs.writeFileSync(process.argv[2]+'/Layout-multi-'+process.argv[3]+'-'+i+'.png',Buffer.from(img.split(',')[1],'base64')))
 if(data.shots.length!==3)throw Error('Incomplete visit')
 }finally{await browser.close()}
})()
