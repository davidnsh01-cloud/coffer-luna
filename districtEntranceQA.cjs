// Check real pedestrian commutes at working lots. The graph endpoints stay
// at the original terrain centres and the visible feet stop at an entrance.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL('Selene.html').href)
  await page.waitForSelector('nav svg',{timeout:55000})
  const result=await page.evaluate(()=>{
   const ids=new Set([10026,3000,13030,21037,76076,10027,95045,0,21016,89094,148000,38227,...Array.from({length:16},(_,i)=>land[Math.floor(land.length*(i+.34)/16)].id)])
   const stats={cities:0,walks:0,doors:0,parks:0,angled:0,failures:[],kinds:{}}
   for(const id of ids){
    const existing=cache.has(id),d=district(byId.get(id))
    if(!d.fleet)drain(planFleet(d,townOf(id)))
    const tested=new Set()
    for(const person of d.fleet.people)for(const [leg,trip] of person.paths.entries()){
     const meta=trip._meta
     if(!meta?.gates||tested.has(meta))continue
     tested.add(meta)
     stats.walks++
     for(let side=0;side<=1;side++){
      const gate=meta.gates[side]
      if(!gate)continue
      const idx=person.agenda[leg+side],lot=d.lots[idx],base=lot._spot||lot.v
      const k=lot.k,front=lot.front,p=meta.pts.at(side?-1:0)
      const check=(value,why,n)=>{if(!value&&stats.failures.length<10&&!stats.failures.some(f=>f[0]===id&&f[1]===idx))stats.failures.push([id,idx,k,leg,side,why,n])}
      // Most walks keep the registered lot centre. A shared walk between
      // opposite lots starts on the café terrace or park promenade.
      const same=lot.front?.distanceToSquared?.(d.lots[person.agenda[leg+1-side]].front||base)<.00001
      const direct=same||!lot._spot||meta.pts.length<2
      const logical=!direct?base:k===5?cafePoint(d,lot,0,.68):isPark(k)?parkPoint(d,lot,0):base
      check(p.distanceTo(logical)<.0001,'changed original route',[p.distanceTo(base),p.distanceTo(logical),meta.pts.length])
      if(front&&Math.abs((front.x-base.x)*gate.dir.z-(front.z-base.z)*gate.dir.x)>.15)stats.angled++
      stats.kinds[k]=(stats.kinds[k]||0)+1
      stats.doors++
      const porch=!!front&&!!doorDepth[k],park=isPark(k)
      // Parks have a public promenade around the fountain. The front
      // pavers span radii .578–.837 with a straight walk to the gate.
      if(park){
       const entry=parkPoint(d,lot,0)
       check(entry.distanceTo(gate.point)<1e-4,'missed promenade')
       stats.parks++
      }
      for(const sign of [-1,1]){
       const lane=sidewalk(meta,d.step,sign),s=side?lane.length:0,end=sidewalkPoint(lane,s)
       check(Math.hypot(gate.point.x-end.x,gate.point.z-end.z)<1e-4,'missed entry')
       check(Math.abs(end.height-gate.floor)<.002,'wrong walk surface',end.height)
       let prev=-1
       for(let j=0;j<=10;j++){
        const dist=gate.size*.078*j
        if(dist>=lane.length*.43)break
        const at=sidewalkPoint(lane,side?s-dist:dist)
        const x=((at.x-base.x)*gate.dir.z-(at.z-base.z)*gate.dir.x)/gate.size
        const z=((at.x-base.x)*gate.dir.x+(at.z-base.z)*gate.dir.z)/gate.size
        check(Number.isFinite(x+z+at.height+at.tx+at.tz),'invalid point')
        check(z>(park?.703:porch?doorDepth[k][0]-.012:1),'walk through yard',[x,z])
        if(park&&z<.939)check(Math.abs(x)<.144,'left park paving',[x,z])
        check(z>=prev-.18||z>1.07,'backtracking at door',[x,z,prev])
        if(porch&&z<.94)check(Math.abs(x-gate.x)<.131,'left paving',[x,z])
        prev=z
       }
      }
     }
    }
    stats.cities++
    if(!existing)drop(d)
   }
   // Exercise every new building even when the default city has no
   // vacancy there. Approach each entrance from the left and right.
   stats.cases=0
   const kinds=Array.from(new Set([...Object.keys(Industry.stages),...Object.keys(doorDepth)].map(Number))).filter(k=>!isPark(k))
   for(const k of kinds)for(const yaw of [0,.271,1.119,2.888])for(const shift of [-.84,.84]){
    const d={step:3.065},origin=V(-2.184,0,2.71)
    const dir=V(Math.sin(yaw),0,Math.cos(yaw))
    const face=origin.clone().addScaledVector(dir,d.step*.54)
    const front=face.clone().addScaledVector(V(dir.z,0,-dir.x),shift)
    const a=front.clone().addScaledVector(dir,2.1)
    const lot={_spot:origin,front,facePoint:face,k},g=districtGate(d,lot)
    if(!g)throw Error('Missing gate '+k)
    for(const atEnd of [false,true])for(const sign of [-1,1]){
     const pts=[origin,front,a]
     const m=buildPathMeta(atEnd?pts.reverse():pts,{})
     m.gates=atEnd?[null,g]:[g,null]
     const original=m.totalLen,lane=sidewalk(m,d.step,sign)
     if(m.totalLen!==original||m.pts[atEnd?2:0]!==origin)throw Error('Trip overwritten '+k)
     const publicHall=!!doorDepth[k]
     for(let h=0;h<20;h++){
      const q=h*.035,v=sidewalkPoint(lane,atEnd?lane.length-q:q)
      const z=((v.x-origin.x)*dir.x+(v.z-origin.z)*dir.z)/g.size
      const x=((v.x-origin.x)*dir.z-(v.z-origin.z)*dir.x)/g.size
      if(!Number.isFinite(z+x+v.height)||z<=(publicHall?doorDepth[k][0]-.012:1)||publicHall&&z<.948&&Math.abs(x-g.x)>.13)throw Error('Obstructed approach '+[k,atEnd,sign,x,z])
      if(h===0&&Math.abs(v.height-g.floor)>.002)throw Error('Floating visitor '+k)
     }
     stats.cases++
    }
   }
   return stats
  })
  console.log(JSON.stringify(result))
  if(errors.length||result.failures.length||result.doors<40||!result.angled||!result.parks)throw Error('Workplace approach failed '+errors.join(' '))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
