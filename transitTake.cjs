// Silent QA footage. Use the game clock, real assets, isolated local claims
// and the normal renderer. --sample writes only the framing checks.
const run=require('./transitHarness.cjs'),fs=require('node:fs'),path=require('node:path')
const [out,subject='rail',city='3000',lot='162',end='216',...extra]=process.argv.slice(3)
if(!out)throw Error('Choose a fresh output folder')
const sample=extra.includes('--sample'),night=subject==='lights'||extra.includes('--night')
const movie=extra.includes('--video')&&!sample
const fps=movie||extra.includes('--24')?24:30,dir=path.resolve(out)
if(movie&&fs.existsSync(path.join(dir,subject+'.mp4')))throw Error('Choose a new clip name')
fs.mkdirSync(dir,{recursive:true})
if(fs.existsSync(path.join(dir,'00000.jpg')))throw Error('Choose a new take folder')
run(async({page,init})=>{
 await init(+city,true,subject==='schoolRun'?8:null)
 const data=await page.evaluate(async({subject,i,k,night,sample,fps})=>{
  const a=currentCell,t=cur()
  t.cash=2e6;t.peak=77000;s.pool=500
  const load=d=>{
   if(!d.buildings)buildModels(d)
   if(d._needsSync)drain(prepareTile(d.c,2,d))
   d.born=d.bldBorn=d.popBorn=0
   if(d.popRing)d.popRing.visible=false // finish the temporary construction highlight too
   d.popGroup?.scale.setScalar(1)
   d.root.updateMatrixWorld()
  }
  const live=subject==='promenade'||subject==='street'||subject==='garage'||subject==='campus'||subject==='front'||subject==='parking'||['schoolRun','carnival','swings','rill','knock','lights','cafe','bench','precinct'].includes(subject)
  const finish=(meta,pose,verify=()=>{})=>{
   const {start,length}=meta
   flight=null;captureTime(night)
   const day=meta.solar??s.solarSeconds
   simTime=start;hour=5
   pose(0)
   tickCity(4)
   let last=-1
   window.nextScene=(n,sample,clear)=>{
    const u=n/fps
    hour=5
    if(sample&&!live)simTime=start+u-1/fps
    // Parking events can begin and end between two framing shots.
    // Record arrivals, overlaps in dwell time and completed reversals
    // at the same step as the uncut take.
    if(sample&&live)steer(subject==='parking'||subject==='garage'?()=>verify(simTime-start):null,n-last-1)
    last=n
    s.solarSeconds=(day+u-1/fps+720)%720
    pose(u)
    tickCity(1,1000/fps,1)
    if(Math.abs(simTime-(start+u))>.003&&n>0)throw Error('Time step at frame '+n+' / '+[simTime,start+u])
    if(clear)verify(u)
    return cv.toDataURL('image/jpeg',.974).split(',')[1]
   }
   simTime=start-1/fps
   return {...meta,fps,dims:[cv.width,cv.height],name:title(a.id),night}
  }
  const set=(d,v,aim,angle,z,tilt,anchor)=>cameraAt(d,v,{aim,angle,z,tilt,anchor,night:null})
  const build=async(n,type,level)=>{
   for(let l=cur().lots[n][0]===type?cur().lots[n][1]:0;l<level;l++){
    if(!await act('build',n,type))throw Error('failed to build '+[n,type,l,$('#note').textContent])
   }
  }
  const steer=(f,n)=>{
   for(let j=0;j<n;j++){
    rate=1;animatePeople(1/fps)
    if(subject==='schoolRun'&&sample)Industry.update(current(),zoom,simTime,true,cur())
    if(f)f()
   }
  }
  // District review. No placeholder geometry or separate actor tracks:
  // use ordinary addresses and the same service and pedestrian routes as play.
  if(['carnival','swings','rill','cafe','baker','precinct','pad','station','bench'].includes(subject)){
   const type=({carnival:6,swings:6,rill:6,cafe:5,baker:18,precinct:32,pad:29,station:25,bench:31})[subject]
   if(subject==='bench'){
    if(!cur().lots[i][0])await build(i,6,1)
    if(cur().lots[i][0]===6&&!await act('convert_park',i,31))throw Error('No garden conversion')
   }
   if(subject!=='cafe')await build(i,type,k)
   const d=current();load(d)
   if(!d.fleet)drain(planFleet(d,cur()))
   bindFleet(d)
   const lot=d.ps[i],v=lot._spot||lot.v,aim=lot.facePoint.clone().sub(v).setY(0).normalize()
   const scale=d.step*plotScale(type)*(lot.civicScale||1),right=V(aim.z,0,-aim.x)
   if(type!==lot.k)throw Error('Wrong district building')
   const local=(x,z)=>v.clone().addScaledVector(aim,z*scale).addScaledVector(right,x*scale)
   const shop=d.works.find(w=>w.index===i)
   const meta={start:simTime,length:8,lot:i,type,scale,checks:[0,1,2,3.4,4.7,5.8,6.7,7.9]}
   zoom=goal=365;tickCity(2)
   if(type===6){
    const role={carnival:'roundabout',swings:'swing',rill:'fish'}[subject]
    const target=shop.model.joints.find(q=>q.role===role)
    if(!target)throw Error('No '+role+' at '+i)
    const stats=window.eventLog={role,moved:0}
    let previous
    const tent=subject==='carnival',water=subject==='rill'
    const direction=tent?1:-1
    meta.start=simTime+(tent?(32-((simTime+shop.phase)%27))%27:0)
    return finish(meta,u=>{
     const fade=smooth(0,3.36,u)-.63*smooth(6,8,u)
     const a=water?.997-.92*smooth(0,8,u):(-.895+1.67*smooth(0,8,u))*direction
     const point=mix(v,local(tent?0:water?0:.135,water?.071:.016),fade)
     set(d,point,aim,a,3010+fade*(tent?4470:water?6060:8030),.304+fade*(water?.022:tent?.16:.19),.229+fade*(tent?.212:water?-.02:.074))
    },u=>{
     const m=shop.joints[target.index]
     if(previous&&m.elements.some((x,i)=>Math.abs(previous[i]-x)>.00012))stats.moved++
     previous=m.elements.slice()
     if(u>7.85&&!stats.moved)throw Error('Missing ride motion')
    })
   }
   if(subject==='station'){
    const r=d.rail.find(r=>r.stop?.i===i&&r.leg.first)
    if(!r)throw Error('No departure')
    const {line}=r.leg
    Object.assign(meta,{start:line.period+line.offset-2.2,route:r.len,portals:r.tunnels?.length,length:16,checks:[0,1.4,2.3,4.1,6.7,9,10.8,12.61,14.39,15.9]})
    const stats=window.eventLog={halt:false,clear:false,door:false,travel:0}
    return finish(meta,u=>{
     const ride=Railway.ride(r,meta.start+u)
     const at=r.position(Math.max(0,ride.s)),f=smooth(9.49,16,u),dock=smooth(0,3.48,u)-smooth(8.37,12.4,u)
     const point=mix(v,at,.19+.79*f)
     set(d,point,aim,-.612+.891*smooth(0,16,u),2780+1460*dock-1430*f,.331+.185*f,.395-.179*f)
    },u=>{
     const q=r.now
     if(q?.active){
      if(q.leg.wait)stats.halt=true
      if(q.door>.88)stats.door=true
      if(u>9)stats.travel=Math.max(stats.travel,q.s)
      if(u>11&&q.s>1.6)stats.clear=true
     }
     if(u>15.8&&(!stats.halt||!stats.clear||!stats.door))throw Error('No station sequence '+JSON.stringify(stats))
    })
   }
   if(subject==='bench'){
    let guest
    const here=()=>d.fleet.people.filter(p=>p.visible&&p.seatedAt===i&&p.stroll&&!p.enRoute)
    captureTime(night)
    for(let n=0;n<240;n++){
     const h=solarHour(d.c.v)
     if(h>=16.28&&h<16.45)break
     s.solarSeconds=(s.solarSeconds+3)%720;updateSun()
    }
    for(let n=0;n<2300&&!guest;n++){
     steer(null,2)
     if(n<10)continue
     guest=here().find(p=>p.parkTrip?.seat&&(p.sit||0)<.58&&p.v.distanceTo(parkPoint(d,lot,p.parkTrip.to))<.52)
    }
    if(!guest)throw Error('No approaching guest '+JSON.stringify([i,here().map(p=>p.status)]))
    const g=lot.green,seat=guest.parkTrip.seat,point=parkPoint(d,lot,seat.a,(seat.r-Parkland.at(g.radius,seat.a))*g.size)
    const front=g.c.clone().sub(point).setY(0).normalize()
    const stats=window.eventLog={rest:0,walking:0}
    Object.assign(meta,{start:simTime,solar:s.solarSeconds,length:11,guests:here().length,actor:guest.name,checks:[0,.92,2.15,3.6,4.5,5.9,7,8.7,9.6,10.87]})
    return finish(meta,u=>{
     const n=smooth(0,4.54,u)-smooth(6.04,11,u)
     const p=mix(g.c,point,.59+.39*n)
     set(d,p,front,-.536+.418*smooth(0,11,u),2740+5820*n,.432-.184*n,.178-.093*n+point.y-surface(point).y)
    },u=>{
     if(guest.sit>.92)stats.rest++
     if(guest.status==='Гуляет по аллее')stats.walking++
     if(u>10.78&&!stats.rest)throw Error('No one sat down')
    })
   }
   if(subject==='pad'){
    for(const c of a.near)if(c.r>=0)load(district(c))
    if(!lot.publicLand||!shop?.model?.joints.length)throw Error('no rocket')
    return finish(meta,u=>{
     const p=smooth(0,8,u)
     set(d,local(-.028,.03),aim,.685-1.261*p,(1785+188*Math.sin(p*Math.PI))/scale,.393-.237*p,lot.h*.467)
    },()=>{if(!d.root.visible)throw Error('Pad culled')})
   }
   if(subject==='cafe'){
    const seated=()=>d.fleet.people.filter(p=>p.visible&&p.seatedAt===i&&p.sit>.9)
    for(let n=0;n<275&&seated().length<3;n++)steer(null,3)
    meta.start=simTime;meta.guests=seated().length
    if(!meta.guests)throw Error('Empty terrace')
    return finish(meta,u=>{
     const p=smooth(0,5,u)
     set(d,local(0,.333+p*.441),aim,-.574+.701*smooth(0,8,u),5580+p*6620,.355-p*.16,.391-.209*p)
    },()=>{window.eventLog=seated().map(p=>p.place)})
   }
   if(subject==='baker'){
    meta.start=33-shop.phase
    return finish(meta,u=>{
     const p=smooth(0,4.8,u)
     set(d,local(-.062-.217*p,.253+.261*p),aim,.512-.762*smooth(0,8,u),5360+p*6750,.363-.177*p,.391-.206*p)
    },()=>{window.eventLog=shop.model.joints.map(j=>j.role)})
   }
   const car=d.fleet.vehicles.find(q=>q.station===32)
   if(!car?.visitPose||!lot.patrol)throw Error('No car on apron')
   const stats=window.eventLog={departed:false,street:false}
   Object.assign(meta,{start:simTime,length:12,checks:[0,1.7,3.8,4.81,5.9,7.15,8.21,9.4,10.8,11.9]})
   const gate=lot.patrol.mouth,side=Math.sign(renderedAxis(d,car.meta.pts[2]).clone().sub(gate).dot(right))
   return finish(meta,u=>{
    const p=smooth(1.73,7.55,u)
    const point=mix(local(.18,.47),car.pose?.local||gate,.09+.88*p)
    set(d,point,aim,-.54*side+.473*side*smooth(0,12,u),3510+2420*p,.246-.244*p,.39-.299*p)
   },u=>{
    if(car.pose&&car.s>.031)stats.departed=true
    if(car.pose&&car.s>1.135)stats.street=true
    if(u>11.82&&!stats.street)throw Error('Car did not reach the road')
   })
  }
  if(subject==='lights'){
   const d=current()
   cameraAt(d,V(),{night:true,z:1544});tickCity(2)
   const s=d._fx.lampLocalPts[i],p=V(s.x,s.y-.34,s.z)
   const meta={start:simTime,length:8,checks:[0,1,1.66,2.8,4.1,5.32,6.76,7.83]}
   const stats=window.eventLog={people:0,cars:0}
   return finish(meta,u=>set(d,p,V(0,0,1),.05+.48*smooth(0,8,u),7380-1940*smooth(3.64,8,u),.458,.096),u=>{
    const f=d.fleet
    if(f.people.some(v=>v.visible&&v.v.distanceToSquared(p)<1.34))stats.people++
    if(f.vehicles.some(v=>v.pose&&v.pose.local.distanceToSquared(p)<1.53))stats.cars++
    if(u>7.8&&(!stats.cars||!stats.people))throw Error('No lamplight crossing')
   })
  }
  if(subject==='schoolRun'){
   const solar=s.solarSeconds
   await build(i,8,k)
   const d=current()
   load(d)
   zoom=goal=450;tickCity(3)
   const f=d.fleet,bus=f.vehicles.find(b=>b.schoolBus&&+b.identity.split('/')[2]===i)
   const child=bus&&f.people.find(p=>p.shuttle&&bus.identity.startsWith(p.shuttle.prefix))
   if(!child)throw Error('No pupil for '+bus?.identity)
   for(let j=0;j<152*fps;j++){
    steer(null,1)
    if(child.shuttle.phase==='ride'&&bus.pose&&bus.leg===0&&bus.meta.totalLen-bus.s<1.72)break
   }
   if(!bus.pose||bus.leg)throw Error('School bus missed')
   const lot=d.ps[i],g=districtGate(d,lot),site=d.works.find(w=>w.index===i)
   const route=Thresholds.path(d,lot,g),end=route.at(-2)
   const bay=bus.meta.pts.at(-1).portal,door=bay.entrance
   const angle=Math.atan2(-bay.axis.x*g.dir.z+bay.axis.z*g.dir.x,-g.dir.dot(bay.axis))
   const meta={solar,start:simTime,length:46.2,who:child.name,route:bus.identity,angle,checks:[0,1.9,3.72,4.69,5.45,7,9.25,12,15,18,19.5,21,24.5,28,32,34,36,37.6,39,41,42.6,43.6,44.72,46.13]}
   const stats=window.eventLog={ride:true,walk:false,through:false,shut:false}
   let last=-1,aim=mix(bus.pose.local,door,.32)
   return finish(meta,u=>{
    const t=smooth(4.9,33,u),stop=smooth(37.4,43.7,u)
    const follow=child.visible?child.v:stats.walk?end:bus.pose?.local||door
    const target=stats.walk?mix(follow,end,.07+.93*stop):mix(follow,door,.31*(1-smooth(1.25,4.93,u)))
    aim.lerp(target,1-Math.exp(-4.4*(u-last)));last=u
    const lens=4210+3070*smooth(1,5.84,u)-2400*smooth(12.2,17.9,u)+1240*smooth(20,23.76,u)+1800*stop
    set(d,aim,g.dir,angle*(1-t)+.141*t-.318*(1-smooth(1.55,6,u)),lens,.28+.144*Math.sin(t*pi)+.076*stop,.119+.057*stop)
   },u=>{
    if(child.passage&&child.visible)stats.walk=true
    if(stats.walk&&child.indoor===i&&!child.visible)stats.through=true
    if(stats.through&&site.entry<.03)stats.shut=true
    if(u>46.06&&(!stats.walk||!stats.through||!stats.shut))throw Error('Missed arrival '+JSON.stringify(stats))
   })
  }
  if(subject==='knock'){
   const d=current(),people=d.fleet.people
   zoom=goal=349;tickCity(2)
   let walker,lot,n
   for(let j=0;j<3500&&!walker;j++){
    steer(null,2)
    for(const p of people){
     if(!p.visible||!p.enRoute||p.carIdx>=0||!p.walkLane||p.simS<0||p.passage)continue
     const idx=p.agenda[p.phaseId+1],gap=p.walkLane.length-p.simS
     if(d.ps[idx]?.k!==1||i>=0&&i!==idx||gap>.81||gap<.463)continue
     walker=p;n=idx;lot=d.ps[n];break
    }
   }
   if(!walker)throw Error('No pedestrian approach')
   const g=districtGate(d,lot),site=d.works.find(x=>x.index===n)
   const start=simTime,meta={start,length:8.53,who:walker.name,lot:n,checks:[0,1.03,2.3,2.78,3.57,4.25,5.04,6.21,7.31,8.43]}
   const stats=window.eventLog={open:false,through:false,shut:false}
   const a=walker.v.clone(),end=g.point.clone().addScaledVector(g.dir,.034)
   return finish(meta,u=>{
    const p=smooth(0,4.38,u)
    set(d,mix(a,end,.41+.59*p),g.dir,.562-.517*smooth(0,9.5,u),5830+p*3930,.212,.169+.036*p)
   },u=>{
    if(site.entry>.84)stats.open=true
    if(!walker.visible&&walker.indoor===n)stats.through=true
    if(stats.through&&site.entry<.03)stats.shut=true
    if(u>8.36&&(!stats.open||!stats.through||!stats.shut))throw Error('No complete threshold crossing '+JSON.stringify(stats))
   })
  }
  if(subject==='promenade'){
   const type=k===3?30:31
   if(t.lots[i][0]===0)await build(i,6,1)
   if(t.lots[i][0]===6&&!await act('convert_park',i,type))throw Error('No park conversion')
   if(t.lots[i][0]!==type)throw Error('Choose a small park')
   await build(i,type,k)
   const d=current()
   load(d)
   if(!d.fleet)drain(planFleet(d,cur()))
   bindFleet(d)
   const p=d.ps[i],g=Parkland.layout(d,p),v=g.c,aim=p.facePoint.clone().sub(v).setY(0).normalize()
   const view=u=>set(d,v,aim,.498-.043*u,2325+470*Math.sin(u/12*Math.PI)**2,.224,.236)
   captureTime(night);view(0)
   for(let j=0;!night&&j<240;j++){
    const h=solarHour(d.c.v)
    if(h>=16.23&&h<16.36)break
    s.solarSeconds=(s.solarSeconds+3)%720;updateSun()
   }
   tickCity(4)
   const here=()=>d.fleet.people.filter(p=>p.visible&&p.seatedAt===i&&p.stroll&&!p.enRoute)
   const count=d.fleet.people.filter(p=>p.agenda[2]===i).length
   for(let m=0;m<177&&(m<7||here().length<Math.min(5,count));m++)steer(null,fps)
   const meta={start:simTime,length:12,solar:s.solarSeconds,count,lot:i,guests:here().length,checks:[0,1,2,3.4,4.6,6.1,8,9,10,11.8]}
   const initial=new Map(here().map(p=>[p,p.v.clone()]))
   return finish(meta,view,u=>{
    const set=here()
    if(u>11.7){
     const moved=set.filter(p=>initial.has(p)&&p.v.distanceTo(initial.get(p))>.25).length
     window.eventLog={end:set.length,moved,active:set.map(p=>p.status)}
     if(!moved)throw Error('No walkers on the path '+JSON.stringify([meta,d.fleet.people.filter(p=>p.agenda[2]===i).map(p=>[p.status,p.finished,p.visible,p.stroll,p.carIdx])]))
    }
   })
  }
  if(subject==='estuary'){
   const d=current()
   if(!d.c.river?.mouth)throw Error('Select a river mouth')
   for(const n of d.c.near)if(n.r>=0)load(district(n))
   load(d)
   const line=d.waterLine,v=line[48],dir=line[45].clone().sub(v).setY(0).normalize()
   const meta={start:simTime,length:10,checks:[0,1,2,3,4.1,5.2,6.3,7.4,8.5,9.8]}
   return finish(meta,u=>{
    const f=Math.sin(u/10*Math.PI)**2,theta=smooth(0,10,u)
    const z=316+574*f
    set(d,v,dir,-.48+1.19*theta,z,.081+.36*f,.082)
   },()=>{if(!d.root.visible||!d.mouth.visible)throw Error('Mouth dropped')})
  }
  if(['court','garden','wind'].includes(subject)){
   const court=subject==='court',garden=subject==='garden',type=court?8:garden?2:3
   const net=E.network(t),spot=p=>p._spot||p.v,block=current()
   if(i<0){
    const opts=t.lots.flatMap(([b],n)=>{
     const p=block.ps[n]
     if((b&&b!==type)||!net.access[n]||!p?.frontA||!p.facePoint||t.sites?.[n]||t.fields?.[n]||!E.serviceFit(t,n))return []
     const a=p.facePoint.clone().sub(spot(p)).normalize()
     const clear=block.ps.filter(q=>q.k&&q!==p&&spot(q).clone().sub(spot(p)).dot(a)>.1)
     const near=Math.min(18,...clear.map(q=>spot(q).distanceTo(spot(p))))
     return [{n,score:(b===type?3:0)+near}]
    }).sort((a,b)=>b.score-a.score)
    if(!opts.length)throw Error('No accessible lot')
    i=opts[0].n
   }
   await build(i,type,k||4)
   const d=current()
   load(d)
   const p=d.ps[i],v=spot(p),site=d.works.find(w=>w.index===i)
   if(!site?.model.joints.length)throw Error('No motion')
   const aim=p.facePoint.clone().sub(v).setY(0).normalize(),right=V(aim.z,0,-aim.x)
   const size=d.step*plotScale(type)*(p._spotSetback??p.setback??p.fit??1)
   const length=court?16.31:garden?26.75:7.37
   const start=(court?32.84:garden?72:48)-site.phase
   const meta={start,length,lot:i,type,level:k,style:site.model.v,checks:
    court?[0,.72,1.9,2.41,2.81,3.154,3.39,3.72,4.75,5.2,6.66,7.21,10.57,11.35,13.43,16.26]:
    garden?[0,.74,1.48,2.71,3.86,4.33,6.12,7.04,8.17,10,11,12.7,14.23,15.13,16.65,17.6,18.34,19.17,20,23.24,26.51]:[0,2,4,7]}
   return finish(meta,u=>{
    const focus=smooth(.1,1.8,u)-smooth(length-2.1,length-.1,u)
    const x=court?.116:garden?-.04:0,z=court?.298:garden?.32:.023
    const target=v.clone().addScaledVector(aim,z*size).addScaledVector(right,x*size)
    const zoom=court?7650+3370*focus:garden?6630+3330*focus:3220
    const a=(u/length-.5)*(court?.64:garden?-.7:1.64)
    set(d,target,aim,a,zoom,court?.192:garden?.154:.216,(court?.223:garden?.274:.918)*size+.036)
   },u=>{
    if(site.sleeping||!d.root.visible||!site.joints.every(m=>m.elements.every(Number.isFinite)))throw Error('Lost activity at '+u)
    if(u>=length-.3)window.eventLog=Array.from(new Set(site.model.joints.map(j=>j.role)))
   })
  }
  if(subject==='front'){
   // A separate local claim for each shot. Use the actual parcel,
   // country, building levels and pedestrian network. Only camera
   // position and the local time of day are chosen for the take.
   const configs={
    1:[4660,.495,.307],2:[4290,.461,.318],4:[3010,-.503,.149],5:[3810,.397,.18],
    7:[3830,-.412,.198],8:[3920,.558,.223],9:[2680,.332,.177],11:[4360,-.419,.262],
    13:[3580,.543,.241],14:[4120,.396,.232],16:[3430,-.546,.26]
   }
   const [lens,cam,tilt]=configs[k]||[]
   if(!lens)throw Error('No review angle for '+k)
   const level=4
   if(t.lots[i]?.[0]&&t.lots[i][0]!==k&&!await act('remove',i))throw Error('Cannot clear test parcel')
   await build(i,k,level)
   const d=current()
   load(d)
   const b=d.ps[i],v=b._spot||b.v
   if(!b.facePoint||b.k!==k||cur().lots[i][1]!==level)throw Error('Construction incomplete')
   const target=d.works.find(w=>w.index===i),aim=b.facePoint.clone().sub(v).setY(0).normalize()
   if(!target?.model.joints.length)throw Error('No actors')
   // Frame the entrance, courtyard or roof from the same game camera.
   // Ease into street scale while the underlying scene runs continuously.
   const size=d.step*plotScale(k)*(b._spotSetback??b.setback??b.fit??1)
   const [x,z,alt,close,angle,high]={
    1:[.162,.706,.398,10090,-.17,.337],2:[.02,.581,.357,10400,-.118,.235],
    11:[.038,.744,.341,9220,.177,.274],5:[.055,.691,.527,9380,-.069,.29],
    7:[b.bay?-.301:.36,.641,.317,8940,.067,.304],14:[.218,.557,.402,7870,.162,.215],
    8:[.136,.56,.294,9090,.053,.304],4:[-.301,.381,b.h*.137/size,6980,-.342,.287],
    16:[-.105,-.135,b.h/size-.127,8000,.128,-.159],
    13:[0,.568,.321,7980,-.083,.262],9:[.096,.583,b.h*.338/size,6220,.169,.136]
   }[k]
   const point=v.clone().addScaledVector(aim,z*size).addScaledVector(V(aim.z,0,-aim.x),x*size)
   const length=k===2||k===8||k===4||k===14?6.6:5.6
   const start=simTime,meta={start,length,type:k,style:cafeStyle(d.c),lot:i,level,checks:[0,.365*length,.67*length,length-.08]}
   const changed=new Set()
   let prior=[]
   return finish(meta,u=>{
    const f=u/length,near=smooth(.066,.737,f),arc=.884*near+.116*f
    const zoom=lens*Math.pow(close/lens,near)
    set(d,mix(v,point,near),aim,cam*(1-arc)+angle*arc,zoom,tilt*(1-arc)+high*arc,
     b.h*(k===2?.32:.424)*(1-near)+(.039+alt*size)*near)
   },u=>{
    if(target.sleeping||!d.root.visible)throw Error('Culled hero building at '+u)
    target.joints.forEach((m,j)=>{
     if(prior[j]&&m.elements.some((e,l)=>Math.abs(e-prior[j][l])>.000001))changed.add(target.model.joints[j].role)
     prior[j]=m.elements.slice()
    })
    if(u>=length-.12)window.eventLog=Array.from(changed)
   })
  }
  if(subject==='campus'){
   const d=current(),net=E.network(t),spot=p=>p._spot||p.v
   const candidates=t.lots.flatMap(([type],n)=>{
    const p=d.ps[n]
    if(type&&![1,8,9,13].includes(type)||!p?.frontA||!net.access[n]||!E.serviceFit(t,n)||t.fields?.[n]||t.sites?.[n])return []
    return [{n,type,p,v:spot(p),front:(p.facePoint||projectFront(p.v,p.frontA,p.frontB,Math.atan2(p.frontB.x-p.frontA.x,p.frontB.z-p.frontA.z))).clone().sub(spot(p)).setY(0).normalize()}]
   })
   const rank=[],used=new Set()
   for(const a of candidates.filter(s=>!s.type||s.type===8)){
    for(const b of candidates.filter(s=>s!==a&&(!s.type||s.type===13))){
     const far=b.v.distanceTo(a.v)
     if(far>1.84*d.step||far<d.step*.54||a.front.dot(b.front)<-.324)continue
     const toward=a.front.clone().add(b.front).normalize(),right=V(toward.z,0,-toward.x)
     const line=mix(a.v,b.v,.5)
     const next=candidates.filter(s=>s!==a&&s!==b&&[1,9,0].includes(s.type)&&s.v.distanceTo(line)<2.32*d.step)
     const z=site=>site.v.clone().sub(line).dot(toward)
     const merit=s=>Math.abs(s.v.distanceTo(line)/d.step-1.26)+Math.abs(.48-z(s)/d.step)*.25+.32*(1-s.front.dot(toward))-(s.type?.23:0)
     const c=next.filter(s=>s.type===1||!s.type).sort((x,y)=>merit(x)-merit(y))[0]
     const h=next.filter(s=>s!==c&&(s.type===9||!s.type)&&z(s)<.42*d.step).sort((x,y)=>merit(x)-merit(y))[0]
     if(!c||!h)continue
     const region=[a.n,b.n].sort((x,y)=>x-y).join('/')
     if(used.has(region))continue
     used.add(region)
     const occupied=d.ps.filter(p=>p.k&&spot(p).distanceTo(line)<d.step*2.41).length
     const score=.179*occupied-Math.abs(far/d.step-.839)*2.32+a.front.dot(b.front)*1.26-.55*(merit(c)+merit(h))-Math.abs(z(a)-z(b))*.305
     rank.push({a,b,c,h,score,occupied})
    }
   }
   const row=rank.sort((a,b)=>b.score-a.score)[k]
   if(!row)throw Error('No four close school, university, house, apartment sites, '+rank.length)
   const selections=[row.a,row.b,row.c,row.h],kinds=[8,13,1,9]
   for(const [j,p] of selections.entries())await build(p.n,kinds[j],i)
   const live=current()
   load(live)
   const sites=selections.map(p=>live.ps[p.n]),point=mix(spot(sites[0]),spot(sites[1]),.5)
   const facing=sites.map(p=>p.facePoint.clone().sub(spot(p)).setY(0).normalize())
   const aim=facing[0].clone().add(facing[1]).normalize()
   const mid=mix(point,mix(spot(sites[2]),spot(sites[3]),.5),.38)
   const area=Math.max(...sites.map(p=>spot(p).distanceTo(mid)))
   const size=sites.map((p,j)=>[p.k,p.h,live.step*plotScale(p.k)*(p._spotSetback??p.setback??p.fit??1)])
   const wide=Math.min(2100,17200/(2*area+1.82))
   const tight=Math.min(2820,14932/(spot(sites[0]).distanceTo(spot(sites[1]))+2.18))
   const meta={start:simTime,length:14.58,level:i,plots:selections.map(p=>p.n),kinds,size,region:cafeStyle(live.c),wide,tight,occupied:row.occupied,checks:[0,2,5.2,7.5,10.7,14.36]}
   return finish(meta,u=>{
    const pull=.5-.5*Math.cos(u*pi/7.29)
    const angle=-.597+.137*u-.00336*u*u
    set(live,mix(mid,point,pull),aim,angle,wide+(tight-wide)*pull,.134+.146*pull,.487+.173*pull)
   },()=>{
    if(sites.some((p,j)=>p.k!==kinds[j]))throw Error('missing campus')
   })
  }
  if(subject==='garage'){
   const d=current(),f=d.fleet,seen=new Set()
   zoom=goal=335;tickCity(1)
   let skip=k
   const seek=()=>{
    for(let j=0;j<5220;j++){
     for(const v of f.vehicles){
      const gap=v.meta.totalLen-v.s
      if(!v.pose||i===-2&&v.kind!=='car'||v.l>.48||v.leg<0||v.speed<.05||gap<1.889||gap>2.36)continue
      const g=v.meta.pts.at(-1).portal
      if(!g||i>0&&g.lot.k!==i||i===-1&&g.depth>.19||seen.has(g)||v.depot!=null)continue
      seen.add(g)
      if(skip-->0)continue
      return [v,g]
     }
     steer(null,2)
    }
   }
   const [v,g]=seek()||[]
   if(!g)throw Error('No car at the door')
   const loop=v.leg,trip=v.meta,start=simTime,aim=g.axis.clone().negate()
   const s=v.pose.local.clone(),dest=g.entrance.clone().addScaledVector(aim,.184)
   const side=Math.sign(s.clone().sub(dest).dot(V(aim.z,0,-aim.x)))
   const meta={start,length:v.kind==='service'?18.51:11.87,driver:v.identity,loop,kind:v.kind,destination:g.index,building:g.lot.k,depth:g.depth,side,
    checks:[0,.85,1.45,2,2.68,3.21,3.864,4.23,4.91,5.77,6.39,7.17,7.91,8.72,9.6,10.08,10.52,10.94,11.72]}
   if(v.kind==='service')meta.checks.push(12.3,12.88,13.93,14.31,14.95,15.8,16.9,18.38)
   let parked=false,open=false,exited=false,covered=false,closed=false
   return finish(meta,u=>{
    const ease=smooth(0,4.45,u)
    const at=mix(s,dest,.453+.547*ease)
    const angle=side*.36-.51*side*smooth(0,meta.length,u)
    set(d,at,aim,angle,3060+2110*ease+2240*smooth(6.53,8.5,u)-3260*smooth(10.72,meta.length,u),.096+.103*smooth(6.22,8.5,u),.193)
   },u=>{
    if(!g.origin)throw Error('Garage missing')
    if(g.open>.8)open=true
    if(v.meta===trip&&v.pose?.mouth>v.l/2-.009)covered=true
    if(v.meta!==trip){
     if(!parked&&g.open>.001)throw Error('handoff through open door')
     parked=true
     if(g.open<.12)closed=true
     if(v.pose&&v.s>1.18)exited=true
    }
    if(u>meta.length-.21&&(!parked||!open||!covered||!closed))throw Error('incomplete arrival '+[v.identity,parked,open,covered,closed,g.open])
    window.eventLog={parked,open,covered,closed,exited}
   })
  }
  if(subject==='parking'){
   await build(i,11,4)
   const d=current(),bay=d.ps[i].bay
   if(!bay||bay.slots.length<3)throw Error('A three or four place site is required')
   // The curb can be only one lane away from the district boundary.
   // Wait for the adjacent real grass and roads before recording.
   for(const [j,a] of d.poly.entries()){
    const b=d.poly[(j+1)%d.poly.length],next=d.c.near[j],m=bay.mouth
    if(next?.r>=0&&segPointDist(a.x,a.z,b.x,b.z,m.x,m.z)<5)load(district(next))
   }
   load(d)
   let roster=d.fleet.vehicles
   const cars=roster.filter(v=>v.customer&&v.identity.startsWith('buyer/'+i+'/'))
   if(cars.length!==bay.slots.length)throw Error('Missing drivers')
   const count=cars.length,aim=bay.axis,side=bay.side
   const duration=count===4?82.5:59
   const at=mix(bay.center,bay.mouth,.476)
   steer(null,k)
   const meta={start:simTime,length:duration,lot:i,count,checks:Array.from({length:32},(_,n)=>n*(duration-.1)/31)}
   const entered=new Set(),left=new Set(),reversed=new Set(),events=[]
   let max=0
   return finish(meta,u=>{
    const angle=side*(.38-.454*smooth(3,duration-4,u))
    const lens=3600+555*Math.sin(Math.PI*u/duration)
    set(d,at,aim,angle,lens,.272,.08)
   },u=>{
    // A level-of-detail rebuild replaces the roster, even in one take.
    // Keep the initial buyer order and reject a missing identity.
    if(roster!==d.fleet.vehicles){
     roster=d.fleet.vehicles
     for(const [n,c] of cars.entries()){
      const live=roster.find(v=>v.identity===c.identity)
      if(!live?.customer)throw Error('lost driver '+c.identity)
      cars[n]=live
     }
    }
    for(const [n,c] of cars.entries()){
     if(c.visitPose&&!entered.has(n)){entered.add(n);events.push(['park',n,u])}
     if(c.pose?.backing&&entered.has(n))reversed.add(n)
     if(c.leg&&c.pose&&!left.has(n)&&entered.has(n)&&c.s>c.meta.dist[1]+.71){
      left.add(n);events.push(['out',n,u])
     }
    }
    max=Math.max(max,cars.filter(v=>v.visitPose).length)
    window.eventLog={max,reversed:reversed.size,events}
    if(!sample&&u>duration-.07&&Math.min(max,reversed.size,left.size)<count)
     throw Error('Parking scene incomplete '+JSON.stringify(window.eventLog))
   })
  }
  if(subject==='street'){
   const d=current(),f=d.fleet
   zoom=goal=335;tickCity(1)
   const nodes=[...new Set(d.controls.values())]
   if(!nodes.length)throw Error('No signals')
   const ranks=[]
   const score=()=>{
    for(const c of nodes){
     const cars=f.vehicles.filter(v=>v.pose?.local.distanceTo(c.v)<1.93)
     const walkers=f.people.filter(p=>p.visible&&p.v.distanceTo(c.v)<1.93)
     ranks.push({at:simTime,id:c.id,score:Math.min(7,cars.length)*2+Math.min(9,walkers.length)*1.15+Math.min(3,cars.filter(v=>v.speed>.14).length)*1.47})
    }
   }
   const start=simTime
   if(i<0){
    for(let j=0;j<90;j++){steer(null,8);score()}
    const best=ranks.sort((a,b)=>b.score-a.score).filter((r,j,l)=>j===l.findIndex(q=>q.id===r.id))[k]
    return {rank:best,top:ranks.slice(0,2),checks:[],length:0}
   }
   const c=nodes.find(c=>c.id===i)
   if(!c)throw Error('No junction '+i)
   steer(null,k)
   const meta={start:simTime,length:18.63,signal:c.id,checks:[0,.85,2,3.2,4.5,5.7,7.52,8.3,10,11.4,12.85,13.61,14.6,15.75,17,18.53]}
   const aim=c.heads[0]?.dir||V(.96,0,.28)
   const motorists=new Set(),walkers=new Set()
   return finish(meta,u=>{
    set(d,c.v,aim,.26+.48*smooth(0,meta.length,u),2800+252*Math.sin(.33*u),.16,.11)
   },u=>{
    for(const v of f.vehicles)if(v.pose&&v.pose.local.distanceTo(c.v)<2.33)motorists.add(v)
    for(const p of f.people)if(p.visible&&p.v.distanceTo(c.v)<2.33)walkers.add(p)
    window.eventLog={motorists:motorists.size,walkers:walkers.size}
   })
  }
  if(subject==='rail'){
   const b=a.near.find(c=>c.r===a.r&&c.r>=0)||a.near.find(c=>c.r>=0)
   const who='qa-neighbour'
   const error=E.act(s,who,{id:b.id,op:'claim',k:0})
   if(error)throw Error(error)
   const other=s.towns[b.id]
   other.cash=2e6;other.peak=77000
   await build(i,25,4)
   for(let l=0;l<4;l++){
    const error=E.act(s,who,{op:'build',id:b.id,n:k,k:25})
    if(error)throw Error(error)
   }
   if(!await act('freight',b.id,0))throw Error('no freight agreement')
   const d=district(a),e=district(b)
   for(const o of [d,e])load(o)
   const line=Regional.stop(d,i).lines[0]
   const x=d.rail.find(r=>r.leg.line===line),y=e.rail.find(r=>r.leg.line===line)
   if(!x||!y||line.source!=='cargo')throw Error('missing physical railway')
   const start=line.offset+line.period,half=line.period*.5
   const axis=x.end.heading.clone().negate().transformDirection(d.root.matrix)
   const otherAxis=y.end.heading.clone().negate().transformDirection(e.root.matrix)
   const turn=Math.atan2(axis.clone().cross(otherAxis).dot(a.v),axis.dot(otherAxis))
   const yaw=turn<0?turn+2*pi:turn
   const meta={start,length:half+7.156,half,other:title(b.id),sites:[i,k],tunnels:[x.tunnels,y.tunnels],yaw,
    checks:[0,3.24,6.9,7.8,8.86,10,12.88,half*.385,half*.55,half*.74,half-3.8,half-1.56,half-.33,half+3,half+6.7]}
   return finish(meta,u=>{
    const from=Railway.ride(x,start+u),to=Railway.ride(y,start+u)
    const r=from.active?x:y,w=from.active?d:e,ride=from.active?from:to
    const at=r.position(ride.s)
    const look=axis.clone().transformDirection(w.root.matrix.clone().invert())
    const off=smooth(5,11,u),land=smooth(half-6,half+.5,u)
    const pull=off-land
    const zoom=4220-1520*pull+270*Math.sin(u*.227)
    const tilt=.19+.097*pull+.051*Math.cos(u*.339)
    const angle=1.24-.307*Math.cos(smooth(1,10.89,u)*pi)+(yaw-2.57)*smooth(9,half-8,u)
      +(1.124+.32*smooth(half-2,half+6,u))*land
    const ground=surface(at,.0)
    const height=at.y-ground.y+.172+.147*(1-pull)
    set(w,at,look,angle,zoom,tilt,height)
   },u=>{
    const active=[x,y].filter(r=>r.root?.parent.visible&&r.now?.active)
    if(active.length!==1||!active[0].coaches.some(c=>c.visible))throw Error('lost train at '+u)
   })
  }
  // A regional line has one train through the platform.
  if(subject==='line'){
   const net=E.network(t)
   const n=i<0?t.lots.findIndex(([b],h)=>!b&&net.access[h]&&E.serviceFit(t,h)&&!t.sites?.[h]&&!t.fields?.[h]&&!t.zones?.[h]):i
   await build(n,25,1)
   const l=Regional.stop(current(),n).lines.find(l=>l.source==='regional')
   const call=l.calls[k],d=district(call.stop.c)
   activate(d.c);load(d)
   const sections=d.rail.filter(q=>q.stop===call.stop)
   const r=sections[0]
   const aim=r.halt?r.end.heading.clone().applyAxisAngle(up,r.halt.side*Math.PI/2):r.end.heading.clone().negate()
   const start=l.offset+call.eta-2.93
   const meta={start,length:13.371,stations:l.stops.map(p=>nameOf(p.id)),station:k,
    checks:[0,1.43,2.71,4.98,5.61,7.97,9.18,11.47,12.57,13.31]}
   return finish(meta,u=>{
    const ride=sections.map(r=>Railway.ride(r,start+u)),j=ride.findIndex(q=>q.active)
    if(j<0)throw Error('lost train')
    const at=sections[j].position(ride[j].s)
    const dest=r.position(0),pull=1-smooth(.19,2.91,ride[j].s)
    const anchor=at.clone().lerp(dest,.12*pull)
    set(d,anchor,aim,(r.halt?2.56:-2.67)+.49*smooth(0,13.37,u),2030+1670*pull,.258,.247+anchor.y-surface(anchor,0).y)
   },u=>{
    const active=sections.filter(r=>r.root?.parent.visible&&r.now?.active)
    if(active.length!==1||!active[0].coaches.some(c=>c.visible))throw Error('missing carriage '+u)
   })
  }
  if(['air','bus','bags','liftoff'].includes(subject)){
   const net=E.network(t)
   const n=i<0?t.lots.findIndex(([b],h)=>!b&&net.access[h]&&E.serviceFit(t,h)&&!t.sites?.[h]&&!t.fields?.[h]&&!t.zones?.[h]):i
   await build(n,26,k||4)
   const q=Regional.airport(t.id),d=district(q.c),p=d.airport
   if(!p?.station.lines.length)throw Error('missing service')
   load(d);load(current());if(!p.root)Apron.create(d,p)
   for(const c of d.c.near){
    if(c.r<0)continue
    const v=localPoint(d.c,c.v)
    if(v.distanceTo(p.pos)<v.length()*.91)load(district(c))
   }
   if(subject==='bags'||subject==='liftoff'){
    const near=subject==='bags'
    const line=p.station.lines[0],offset=near?17.191:AirTiming.off-6.407
    const start=line.period+line.offset+offset
    const meta={start,length:near?25.95:7.477,host:d.c.id,
      checks:near?[0,3,5.5,7.1,8.95,11.2,13.1,15.98,18.1,20.1,23.8,25.82]:[0,1.45,3,4,4.9,5.3,6,6.7,7.18,7.42]}
    return finish(meta,u=>{
     const o=Airfield.motion(p,u+offset)
     if(near){
      const h=smooth(1,8.9,u)-smooth(18,25,u)
      const q=p.point(o.x+.052+.599*h,o.z+.195+.12*h)
      set(d,q,p.zaxis,.46+.34*Math.sin(.147*u),2620+1220*h,.251,.216)
     }else{
      const h=smooth(0,6,u)
      const q=p.point(o.x,o.z+(p.short?-1:1)*(.38+h*.31))
      set(d,q,p.xaxis,.691-.796*h,2150-470*h,.196-.095*h,.245+o.y*.91)
     }
    },u=>{if(!d.root.visible||!p.plane.visible)throw Error('lost aircraft at '+u)})
   }
   const b=subject==='bus',offset=b?4.253:-1.09
   const line=p.station.lines[0],start=line.offset+line.period+offset
   const meta={start,length:b?50.435:64.77,strip:p.L*2,host:d.c.id,n,feed:p.feed.dist,
    checks:(b?[0,1.25,2.3,3.4,4.3,6.35,8.36,10.76,11.5,13.35,16,20.2,24.3,27,28.7,30.62,31.2,33.8,39.5,45.7,49.82]:[0,1.22,3.1,6,7,8.7,12,15.7,18.56,21.38,22.57,24.6,27.5,30.6,33.5,37.7,40.8,42.6,45.44,47.88,48.5,54.11,56.3,60,61.7,63.88,64.45])}
   return finish(meta,u=>{
    const time=u+offset,o=Airfield.motion(p,time)
    if(b){
     p.transfer(time)
     const bus=p.bus.position
     set(d,p.point(bus.x,bus.z),p.xaxis,pi-.413+.029*u,4070,.151,.182)
     return
    }
    const gate=smooth(12.72,18.745,time)-smooth(43.12,48.74,time)
    const low=smooth(50,55.75,time)-smooth(55.9,60.45,time)
    const touchdown=1-smooth(0,5,time),climb=smooth(58.36,62.8,time)
    const z=1220+1728*gate+449*low-505*climb+160*touchdown
    const tilt=.271+.071*gate+.043*Math.sin(time*.427)
    const angle=.791-.45*smooth(1,10,time)-1.14*smooth(13,20,time)
      +1.496*smooth(21,31.19,time)+.35*smooth(32.3,38,time)-1.435*smooth(38.5,45.36,time)
    const origin=p.point(o.x-.174*gate,o.z+.541*touchdown+1.55*climb)
    set(d,origin,p.xaxis,angle,z,tilt,.239+.56*o.y)
   },u=>{
    if(!d.root.visible||(!b&&!p.plane.visible))throw Error('lost field at '+u)
   })
  }
  throw Error('Unknown scene '+subject)
 },{subject,i:+lot,k:+end,sample,night,fps})
 console.log(JSON.stringify(data))
 const frames=Math.floor(data.length*fps)
 const keys=sample?data.checks.map(t=>Math.round(t*fps)):Array.from({length:frames},(_,n)=>n)
 const dest=path.join(dir,subject+'.mp4')
 const stream=movie?require('node:child_process').spawn(process.env.SELENE_FFMPEG||'ffmpeg',[
  '-nostdin','-loglevel','error','-n','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
  '-vf','scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p',
  '-an','-c:v','libx264','-preset','fast','-crf','16','-threads','3','-movflags','+faststart',
  '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',dest
 ],{stdio:['pipe','ignore','inherit'],windowsHide:true}):null
 const finished=movie&&new Promise((resolve,reject)=>{
  stream.once('error',reject)
  stream.once('close',code=>code?reject(Error('encoder '+code)):resolve())
 })
 try{
  for(const [j,n] of keys.entries()){
   const image=await page.evaluate(args=>nextScene(...args),[n,sample,true])
   const data=Buffer.from(image,'base64')
   if(!stream)fs.writeFileSync(path.join(dir,String(sample?j:n).padStart(5,'0')+'.jpg'),data)
   else if(!stream.stdin.write(data))await require('node:events').once(stream.stdin,'drain')
  }
 }finally{
  if(stream){stream.stdin.end();await finished}
 }
 console.log('Verified '+keys.length+' frames',await page.evaluate(()=>window.eventLog||''))
},{width:movie?1152:1280,height:movie?720:800}).catch(e=>{console.error(e);process.exitCode=1})
