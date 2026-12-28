// Measure the same survey, live Fleet routes and personal clearance as play.
// Give a dozen neighbours a shared visit, then end their shifts together.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const mobile=process.argv.includes('--mobile')
run(async({page,init})=>{
 await init(10026)
 const stats=await page.evaluate(()=>{
  const stats={parks:0,shapes:0,checks:0,errors:[],guests:0,wait:0,left:0,area:[1000,0],gap:1,still:0,sitting:0,benches:0,chats:0,resumed:0,cases:[]}
  const ids=[10026,3000,43021,117074,55060,148034,86019,13030,0,89094,95160,25111,55036]
  // Small starter towns have fewer parks. Keep all legacy addresses,
  // then sample established cities across the planet at the same density.
  const hubs=land.filter(c=>!ids.includes(c.id)&&E.hub(c.id))
  for(let i=0;i<14;i++)ids.push(hubs[Math.floor((i+.5)*hubs.length/14)].id)
  function problem(...s){if(stats.errors.length<8)stats.errors.push(s)}
  for(const id of ids){
   const d=district(byId.get(id)),t=townOf(id)
   for(const [i,p] of d.ps.entries())if(isPark(p.k)){
    const g=Parkland.layout(d,p)
    stats.parks++
    if(Math.max(...g.radius)-Math.min(...g.radius)>.128)stats.shapes++
    stats.area=[Math.min(g.area,stats.area[0]),Math.max(g.area,stats.area[1])]
    for(let j=0;j<160;j++){
     const a=j*Math.PI/80,r=Parkland.at(g.radius,a)
     const v=parkPoint(d,p,a,.06),w=parkPoint(d,p,a,-.06)
     stats.checks++
     if(!insideLot(p,v)||!shoreClear(d,v.x,v.z,.021)||v.distanceTo(w)<.1199||r<.76||
       r>Parkland.at(g.rim,a)-.041||!Number.isFinite(v.y))problem(id,i,j,r,Parkland.at(g.rim,a))
     if(p.carGate){
      const {mouth,entrance,axis,depth}=p.carGate,end=entrance.clone().addScaledVector(axis,depth)
      if(segPointDist(mouth.x,mouth.z,end.x,end.z,v.x,v.z)<.157)problem('garage',id,i,j)
     }
    }
   }
   if(d!==current()&&cache.has(id))drop(d)
  }
  const d=current()
  if(!d.buildings)buildModels(d)
  if(!d.fleet)drain(planFleet(d,cur()))
  bindFleet(d)
  // Open the real cards. The address in the title and the animated
  // mechanism on the parcel must refer to the same kind of park.
  const roles={fountain:null,play:'swing',stream:'fish',carousel:'roundabout'}
  const examples=[[6,'play'],[29,'stream'],[43,'carousel'],[79,'fountain']]
  for(const [index,form] of examples){
   const q=d.works.find(x=>x.index===index)?.model
   lot(index)
   if(!dlg.textContent.includes(Parkland.stages(d.c.id,index)[0])||!q||
    (roles[form]&&!q.joints.some(j=>j.role===roles[form])))problem('site or card',index,form)
   dlg.close();hideMark();selected=-1
  }
  stats.designs=0
  for(let v=0;v<3;v++)for(let level=1;level<=4;level++){
   const c=land.find(c=>cafeStyle(c)===v)
   for(const [form,role] of Object.entries(roles)){
    const p=new T.Group(),r={works:[],c,flues:[],lots:[{},{}],step:d.step}
    p.commons={form,variant:'garden',commons:true}
    const h=building(r,p,6,level,1)
    const model=r.works[0]?.model,j=model?.joints.find(q=>q.role===role)
    if(!(h>.57)||model.parts.some(part=>part.local.elements.some(x=>!Number.isFinite(x))))problem('shape',form,v,level)
    if(role){
     const a=j?.fn(new T.Matrix4(),4,{}),b=j?.fn(new T.Matrix4(),6.1,{})
     if(!a||!b||a.equals(b))problem('static',form,v,level)
    }
    stats.designs++
   }
  }
  const fleet=d.fleet,origin=solarHour(d.c.v)
  for(const idx of [55,6,29]){
   const lot=d.ps[idx],p=fleet.people.find(q=>q.agenda[2]===idx&&q.paths[2]?._meta?.totalLen>.52)
   if(!p)continue
   const cases=Array.from({length:12},(_,i)=>({...p,v:V(),serial:i,personKey:'visit/'+i,
    initialized:true,visible:false,enRoute:false,seatedAt:null,shuttle:null,shiftOff:16-origin,
    phaseId:1,finished:1,carIdx:-1,showStreet:true,pupil:false,lastSeen:simTime,meetSlot:i<2?i:undefined,
    walkSpeed:.16+i*.003}))
   // Exercise park/botanical attendance caps separately from the square.
   const k=lot.k
   lot.k=idx===6?6:idx===55?30:31
   cases.length=lot.k===6?8:12
   const trace=new Map(),talking=new Map(),resumed=new Set()
   const arrived=new Set(),left=new Set(),guests=new Set()
   let last=0,wait=0,halt=0
   stats.benches+=lot.green?.seats?.length||0
   for(let j=0;j<1770;j++){
    if(j===680)for(const u of cases)u.shiftOff=20-origin
    simTime+=.05;frameTick++
    walkCity(d,cases,fleet.avatar,[],-1,null)
    for(const [i,u] of cases.entries()){
     if(!u.visible)continue
     if(j<680&&u.stroll)arrived.add(i)
      if(u.sit>.91&&j<680){
       const seat=u.parkTrip?.seat
       if(!seat||seat.guest!==u)problem('unreserved seat',idx,i)
       else{
        const g=lot.green,at=parkPoint(d,lot,seat.a,(seat.r-Parkland.at(g.radius,seat.a))*g.size)
        if(u.v.distanceTo(at)>.065)problem('missed seat',idx,i,u.v.distanceTo(at))
        if(!guests.has(i)){stats.sitting++;guests.add(i)}
       }
      }
     if(j>=680&&(u.enRoute||u.finished===2)){left.add(i);continue}
     if(u.exitPark!=null)wait=Math.max(wait,simTime-u.exitAt)
     if(j<680&&u.status==='Беседует в парке'&&!talking.has(i))talking.set(i,u.v.clone())
     if(j<680&&u.status==='Гуляет по аллее'){
      if(talking.has(i)&&talking.get(i).distanceTo(u.v)>.33)resumed.add(i)
      const prev=trace.get(i)
      if(!prev||prev.v.distanceTo(u.v)>.062)trace.set(i,{v:u.v.clone(),at:simTime})
      else halt=Math.max(halt,simTime-prev.at)
     }else trace.delete(i)
     for(let m=0;m<i;m++)if(cases[m].visible)stats.gap=Math.min(stats.gap,cases[m].v.distanceTo(u.v))
    }
    if(j>=680&&left.size===cases.length){last=(j-680)/20;break}
   }
   stats.guests+=arrived.size;stats.left+=left.size
   stats.chats+=talking.size;stats.resumed+=resumed.size
   stats.wait=Math.max(stats.wait,wait);stats.still=Math.max(stats.still,halt)
   if(left.size!==arrived.size||arrived.size!==cases.length)problem(idx,[...arrived].filter(i=>!left.has(i)),arrived.size)
   stats.cases.push([idx,arrived.size,left.size,last,wait,halt])
   lot.k=k
  }
  return stats
 })
 console.log(JSON.stringify(stats))
 assert.equal(stats.designs,48)
 assert.ok(stats.parks>=68&&stats.shapes>stats.parks*.85)
 assert.equal(stats.errors.length,0)
 assert.ok(stats.chats>=4&&stats.resumed===stats.chats)
 assert.ok(stats.benches>=6&&stats.sitting>=6)
 assert.ok(stats.gap>.107&&stats.guests>=20&&stats.left===stats.guests&&stats.wait<12&&stats.still<6)
},{mobile}).catch(e=>{console.error(e);process.exitCode=1})
