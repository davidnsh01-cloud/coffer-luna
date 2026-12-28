// node incidentQA.cjs <output directory> <city ID> fire test|take|route|sample
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const mode=process.argv[5],follow=mode==='route'||mode==='sample',issues=[]
 const page=await browser.newPage({viewport:follow?{width:1280,height:800}:{width:720,height:600}})
 page.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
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
 const dir=process.argv[2]+'/call-'+process.argv[3],record=mode==='take'||follow
 fs.mkdirSync(dir,{recursive:true})
 if(record&&fs.existsSync(dir+'/0000.jpg'))throw Error('Choose a fresh output directory')
 console.log(await page.evaluate(({follow,sample})=>{
  const fps=follow?30:24
  const d=current()
  rate=1
  for(let j=0;j<85;j++)animatePeople(.05)
  rate=0
  if(d.fleet.vehicles.some(v=>v.depot!=null&&!v.visitPose))throw Error('Unexpected dispatch')
  for(let j=0;j<120;j++){
   E.advance(s)
   if(cur().fire?.station===info[1])break
  }
  const f=cur().fire
  if(!f||f.station!==info[1])throw Error('No event for station '+info[1])
  const net=E.network(cur())
  if(!net.access[f.lot]||!net.access[f.station])throw Error('Disconnected')
  spawnPeople()
  const id=f.station;let v=d.fleet.vehicles.find(x=>x.identity==='fire/'+id+'/'+f.bay)
  if(!v?.visitPose||!d.fireDoors.get(id)?.[f.bay]?.parent?.parent||v.address!==f.lot)throw Error('Unroutable '+JSON.stringify([f,v?.address]))
  const initial=v.visitPose.local.clone()
  let tick=0,phase='station',closed=0,water=false,events=[],seen=new Set()
  function camera(idx){
   const q=d.ps[idx],pos=q._spot||q.v
   center.copy(globalPoint(currentCell,pos))
   const aim=q.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,.43)
   right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
   directorAnchor=surface(pos,idx===id?q.h*.45:q.h*.56).applyMatrix4(d.root.matrix)
   zoom=goal=idx===id?3950:Math.min(3210,4900/(q.h+.42));directorTilt=.211
  }
  // Stay with the same vehicle for the whole call. Frame the bays at
  // either end and ease toward the street before the first steering lock.
  const from=d.ps[id],to=d.ps[f.lot]
  const heading=p=>Math.atan2(p.facePoint.x-p._spot.x,p.facePoint.z-p._spot.z)
  const a0=heading(from)+.48,a1=heading(to)+.43
  const turn=Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0))
  const focus=initial.clone()
  let yaw=a0,level=from.h*.45,focusZoom=3840,tilt=.18,lastPose
  function rideAlong(){
   const car=(v.pose||v.visitPose)?.local
   if(!car)throw Error('Engine disappeared at '+tick)
   if(lastPose&&lastPose.distanceTo(car)>.125)throw Error('Instant move at '+tick)
   lastPose=car
   const length=v.meta.totalLen,pos=v.leg?v.s:length-v.s,gap=length-pos
   const home=1-smooth(.35,Math.min(4,length*.45),pos)
   const scene=1-smooth(.45,Math.min(4,length*.45),gap)
   const aiming=car.clone().lerp(from._spot,.78*home).lerp(to._spot,.637*scene)
   aiming.y=0
   focus.lerp(aiming,tick===1?1:.114)
   const change=a0+turn*smooth(0,1,pos/length)-yaw
   yaw+=Math.max(-.012,Math.min(.012,.079*change))
   center.copy(globalPoint(currentCell,focus))
   const dir=V(Math.sin(yaw),0,Math.cos(yaw)).transformDirection(d.root.matrix)
   right.crossVectors(center,dir).normalize();previousNormal.copy(center);lastBearing=bearing
   level+=.101*(.164+home*(from.h*.45-.164)+scene*(to.h*.5-.164)-level)
   tilt+=.097*(-.198+.357*home+.348*scene-tilt)
   focusZoom+=.098*(2910+home*930+scene*(Math.min(3620,5540/(to.h+.74))-2910)-focusZoom)
   zoom=goal=focusZoom;directorTilt=tilt
   directorAnchor=surface(focus,level).applyMatrix4(d.root.matrix)
  }
  camera(id)
  window.fireFrame=rec=>{
   rate=1
   for(let j=0;j<(follow?1:2);j++){
    animatePeople(1/fps);tick++
    if(tick%(fps*48)===0){
     E.advance(s);spawnPeople()
     v=d.fleet.vehicles.find(x=>x.identity==='fire/'+id+'/'+f.bay)
     if(!v)throw Error('Lost engine on day boundary')
    }
   }
   rate=0
   if(v.shutter>.95)seen.add('open')
   if(phase==='station'&&v.leg&&v.s>v.meta.dist[1]+.45){phase='drive';events.push(['out',tick])}
   if(phase==='drive'&&v.meta.totalLen-v.s<1.55){phase='scene';camera(f.lot);events.push(['near',tick])}
   if(v.attack!=null&&v.attack>1.7&&d.incident?.team?.[0]?.stream.count===13){
    if(!water){
     const parked=v.visitPose,stop=v.meta.pts[0]
     if(!stop.emergency||!parked||parked.back||Math.hypot(parked.local.x-stop.x,parked.local.z-stop.z)>.002)
      throw Error('Response truck must remain visible at the incident')
     if(parked.local.y<surface(stop,StreetGrade.road+deckLift(d,stop.x,stop.z)).y)throw Error('Fire crew below the street')
     const team=d.incident.team
     if(team.length!==2||team[0].g.position.distanceTo(team[1].g.position)<.152)throw Error('Firefighters overlap')
     const axis=stop.emergency.axis,side=V(axis.z,0,-axis.x)
     for(const member of team){
      const delta=member.g.position.clone().sub(parked.local)
      if(Math.abs(delta.dot(side))<.274||delta.dot(axis)<-.156)throw Error('Crew inside truck or garage')
      if(member.stream.count!==13)throw Error('Missing water jet')
     }
     events.push(['water',tick])
    }
    water=true
   }
   if(phase==='scene'&&!cur().fire&&!v.leg&&v.s>1.1){
    if(!water||d.incident||cur().lastFire?.remote)throw Error('No active suppression')
    phase='back';events.push(['out cold',tick])
   }
   if(phase==='back'&&v.meta.totalLen-v.s<v.meta.segLen.at(-1)+1.09){phase='parking';camera(id);events.push(['return',tick])}
   if(phase==='parking'&&v.visitPose){
    if(v.visitPose.local.distanceTo(initial)>.01)throw Error('Missed stall')
    if(v.shutter<.01)closed++
   }
   if(tick>200*fps)throw Error('Timeout '+JSON.stringify([events,phase,v.leg,v.s,v.wait,v.stuck,v.mission,cur().fire]))
   if(closed>(follow?56:7)){
    if(!seen.has('open')||!water)throw Error('Missed door or water')
    return {done:true,events,seconds:tick/fps,fps}
   }
   if(follow){
    rideAlong()
    if(sample&&tick!==1&&tick%45!==0&&closed!==46&&!events.some(e=>e[1]===tick))return null
   }else if(!rec){
    if(!water||!v.attack||v.attack<3.6||seen.has('scene'))return null
    seen.add('scene')
   }else if(phase==='drive'||phase==='back'||tick<20)return null
   dirty=true;frame(previous+1000/fps)
   return {tick,phase,jpg:cv.toDataURL('image/jpeg',follow?.974:.94).split(',')[1]}
  }
  return [info,f]
 },{follow,sample:mode==='sample'}))
 for(let k=0;k<(follow?6001:900);k++){
  const r=await page.evaluate(rec=>{let r;do r=fireFrame(rec);while(!r);return r},record)
  if(r.done){if(issues.length)throw Error(issues[0]);console.log(k,r);return}
  if(k%60===0)console.log(k,r.phase,r.tick)
   const file=record?String(k).padStart(4,'0'):'incident-'+process.argv[3]
   fs.writeFileSync(dir+'/'+file+'.jpg',Buffer.from(r.jpg,'base64'))
 }
 throw Error('Long wait')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
