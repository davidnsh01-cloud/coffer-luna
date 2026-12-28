// Build and upgrade a real school. Follow a pupil boarding, arriving and the bus returning.
// node schoolBusQA.cjs <output directory> 86019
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
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>8&&solarHour(center)<10)break}
 document.body.classList.add('filming')},+process.argv[3])
 await page.waitForFunction(()=>current()?.fleet)

 await page.evaluate(async()=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)

 // Isolated single-player test. Only the budget is seeded.
 cur().cash=5000
 // This village starts at 29. Grow it through normal simulation until
 // a school is unlocked and the first older pupil has a study day.
 if(currentCell.id===86019){for(let i=0;i<5;i++)E.advance(s);rebuild();dirty=true;frame(previous+32)}
 const net=E.network(cur()),choices=current().ps.map((p,i)=>({p,i})).filter(({p,i})=>!p.k&&p.front&&net.access[i]&&!cur().fields?.[i]&&!cur().sites?.[i])
 // A staffed starter village has its first occupied home at lot 0.
 // Use an accessible vacant plot beyond normal walking distance.
 const pinned=currentCell.id===86019
 choices.sort((a,b)=>a.p.v.length()-b.p.v.length())
 let i=-1
 for(const c of choices)if((!pinned||c.i===18)&&await act('build',c.i,8)){i=c.i;break}
 if(i<0)throw Error('Cannot build school')
 const heights=[]
 for(let level=1;level<=4;level++){
  if(level>1&&!await act('build',i,8))throw Error('Upgrade rejected '+level)
  const q=current().ps[i]
  const [k,l]=cur().lots[i]
  if(k!==8||l!==level||!Number.isFinite(q.h)||q.h<=(heights.at(-1)||0))throw Error('Model mismatch '+[i,l,q.h])
  heights.push(q.h)
  lot(i)
  if(!dlg.textContent.includes(schoolStages[cafeStyle(currentCell)][l-1])||dlg.textContent.includes('Улучшить до')!==(l<4))throw Error('Level UI '+l)
  dlg.close()
 }
 hideMark();flight=null;selected=-1
 const d=current(),q=d.ps[i],pos=q._spot
 center.copy(globalPoint(currentCell,pos))
 const aim=q.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,.43)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(pos.clone().lerp(q.facePoint,.38),q.h*.28).applyMatrix4(d.root.matrix)
 zoom=goal=2180;directorTilt=.181;d.born=d.bldBorn=0
 for(let i=0;i<5;i++){dirty=true;frame(previous+32)}
 dirty=true;frame(previous+1270)
 if(d.popBorn)throw Error('Upgrade animation incomplete')
 window.info=[title(d.c.id),i,cur().lots[i],heights,cafeStyle(d.c),d.fleet.people.filter(p=>p.pupil).length,d.fleet?.vehicles.filter(v=>v.schoolBus).map(v=>v.identity)]
 })

 const result=await page.evaluate(()=>{
 const d=current(),bus=d.fleet.vehicles.find(b=>b.schoolBus&&b.identity.split('/')[2]==info[1])
 if(!bus)throw Error('No school bus '+info)
 // A cancelled delivery waiting behind a shutter used to hold the shared
 // exit forever after construction. The door, pose and queue must all
 // belong to the new district, including the last trip of an older buyer.
 for(const v of d.fleet.vehicles){
  for(const g of [v.meta.pts[0].portal,v.meta.pts.at(-1).portal,v.pose?.garage,v.indoor?.gate]){
   if(g?.index!=null&&g!==d.ps[g.index]?.carGate)throw Error('Detached garage '+v.identity)
  }
  if(v.garageRequest&&v.garageRequest!==v.meta.garages[v.dir<0?1:0])throw Error('Stale exit '+v.identity)
 }
 if(d.c.id===86019&&bus.identity!=='school/0/18/0')throw Error('Changed route '+bus.identity)
 const pupil=d.fleet.people.find(p=>p.shuttle&&bus.identity.startsWith(p.shuttle.prefix))
 if(!pupil)throw Error('School changed while the child waited at the stop')
 let ride=false,returnLeg=false,arrival=false,img,entered=false,inside=false,walked=0,alight=null
 const school=d.works.find(w=>w.index===info[1])
 rate=1
 for(let j=0;j<3600;j++){
  animatePeople(.05)
  if(pupil.visible&&pupil.shuttle.phase==='exit'){
   alight??=bus.loops[0].pts.at(-1).portal.entrance.distanceTo(pupil.v)
   walked=Math.max(walked,pupil.shuttle.dist)
  }
  Industry.update(d,zoom,simTime,true,cur())
  const walk=pupil.passage
  if(ride&&pupil.visible&&walk?.i===info[1]&&!walk.outward&&walk.sill.distanceTo(pupil.v)<.027&&school.entry>.8)entered=true
  if(entered&&pupil.indoor===info[1]&&!pupil.visible&&school.entry<.01)inside=true
  if(pupil.shuttle.phase==='ride'&&bus.pose)ride=true
  if(!img&&ride&&!bus.leg&&bus.pose&&bus.meta.totalLen-bus.s<bus.meta.segLen.at(-1)+.18){
   rate=0;dirty=true;frame(previous+35);img=cv.toDataURL();rate=1
  }
  // The driver can finish the return journey before a pupil has
  // reached a distant entrance on foot. Check both milestones.
  if(ride&&bus.leg===1)returnLeg=true
  if(returnLeg&&pupil.shuttle.phase==='done')arrival=true
  if(arrival&&inside&&!bus.leg&&bus.s===0){
   if(d.c.id===86019&&(!(walked>4.5)||alight==null||alight>.18))throw Error('Incomplete school walk '+[alight,walked])
   return {ride,returnLeg,arrival,walked,alight,entered,inside,img,seconds:j*.05,route:bus.identity}
  }
 }
 throw Error([ride,arrival,entered,inside,pupil.status,pupil.shuttle.phase,bus.leg,bus.s])
 })
 const {img,...stats}=result
 console.log(stats)
 fs.writeFileSync(process.argv[2]+'/SchoolBus.png',Buffer.from(img.split(',')[1],'base64'))
 }finally{await browser.close()}
})()
