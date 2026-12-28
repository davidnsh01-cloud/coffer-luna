// Design review only. Run node layoutReview.cjs <output directory> <city ID> <label>.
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
 const lots=d.ps.filter(p=>p.k&&p.front)
 const score=p=>d.ps.filter(b=>b.k&&b.v.distanceTo(p.v)<6).length
 const q=d.ps[focus??({154059:6,82241:46})[d.c.id]]||lots.sort((a,b)=>score(b)-score(a)).find(p=>p.movedFrom!=null)||lots[0],pos=q._spot
 center.copy(globalPoint(currentCell,pos))
 const aim=q.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,.43)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(pos,q.h*.32).applyMatrix4(d.root.matrix)
 zoom=goal=900;directorTilt=.116;d.born=d.bldBorn=0
 for(let i=0;i<4;i++){dirty=true;frame(previous+32)}
 const cast=[],places=[]
 for(const v of d.fleet.vehicles){
  if(cast.length>=7)break
  for(let s=.5;s<v.meta.totalLen-.5;s+=.32){
   const sp=samplePath(v.meta,s)
   if(sp.drive)continue
   const p=lanePose(v,d,s).local
   if(p.distanceTo(q.front)>3.25||places.some(b=>b.distanceTo(p)<.95))continue
   places.push(p);cast.push({...v,pose:null,s,ownerIdx:-1,parked:false,wait:0});break
  }
 }
 // Review-only starting positions on real street segments.
 const template=d.fleet.vehicles.find(v=>v.kind==='car')||d.fleet.vehicles[0]
 const edges=[]
 for(const [a,links] of d._roadAdj)for(const [b,lv] of links){
  const distance=mix(a,b,.5).distanceTo(q.front)
  if(lv>=2&&a.distanceTo(b)>1.65&&distance<4.6)edges.push({a,b,distance})
 }
 for(const {a,b} of edges.sort((u,v)=>u.distance-v.distance)){
  if(cast.length>=7||!template)break
  const meta=buildPathMeta([a,b],d._streets),s=meta.totalLen*.5
  const v={...template,kind:'car',meta,loops:[meta],leg:0,s,ownerIdx:-1,pose:null,wait:0,parked:false,identity:'review-'+cast.length,finish:null,w:.14,l:.29,h:.09,dir:1}
  const p=lanePose(v,d,s).local
  if(places.some(b=>b.distanceTo(p)<1.1))continue
  cast.push(v);places.push(p)
 }
 d.fleet.vehicles=cast
 const walkers=[]
 for(const p of d.fleet.people){
  if(walkers.length>=14)break
  if(p.carIdx>=0||p.shuttle)continue
  for(let j=0;j<p.paths.length;j++){
   const meta=p.paths[j]._meta
   if(meta.totalLen<1)continue
   const lane=sidewalk(meta,d.step,p.sideSign)
   for(let t=.5;t<lane.length-.4;t+=.28){
    const u=sidewalkPoint(lane,t),pt=V(u.x,0,u.z)
    if(pt.distanceTo(q.front)>3.1||places.some(b=>b.distanceTo(pt)<.43))continue
    places.push(pt);walkers.push(p)
    Object.assign(p,{visible:true,enRoute:true,phaseId:j,simS:t,initialized:true,showStreet:true})
    break
   }
   if(p.enRoute)break
  }
 }
 window.info=[title(d.c.id),cafeStyle(d.c),d.ps.indexOf(q),cast.length,walkers.length]
 },process.argv[5]?+process.argv[5]:null)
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
