// Exercise the actual marked bay, neighbourhood garage fallback, resident
// traffic and a complete return without touching the player's browser.
const assert=require('node:assert/strict')
const run=require('./transitHarness.cjs')
run(async({init,page})=>{
 await init(10026)
 const routes=await page.evaluate(()=>{
  const rows=[]
  for(const id of [10026,3287,38041]){
   if(currentCell.id!==id){activate(byId.get(id));center.copy(currentCell.v);flight=null}
   const t=townOf(id),net=E.network(t)
   const i=t.lots.findIndex(([k],n)=>!k&&net.access[n]&&E.serviceFit(t,n)&&!t.fields?.[n]&&!t.zones?.[n]&&!t.sites?.[n])
   t.lots[i]=[32,4];s.towns[id]=t;rebuild()
   const d=district(currentCell)
   if(!d.buildings)buildModels(d)
   if(!d.fleet)drain(planFleet(d,t))
   bindFleet(d);zoom=goal=400
   const f=d.fleet,v=f.vehicles.find(v=>v.station===32)
   if(!v||passengerLook(v).name!=='service0')throw Error('No patrol in '+id)
   const start=v.leg,location=d.ps[i],bay=location.patrol,steps=[0,0]
   const row={id,i,apron:!!bay,public:!v.customer,steps,turns:0,start:v.leg,seconds:0,parked:false}
   if(bay&&!v.visitPose)throw Error('No car on marked stall '+id)
   for(let j=1;j<=5400&&row.turns<2;j++){
    const dt=1/24,last=v.leg
    simTime+=dt;passengerLights.count=0
    resetTraffic();driveFleet(d,dt,false);MotorAccess.update(d,dt)
    walkCity(d,f.people,f.avatar,f.vehicles,false)
    if(v.pose)steps[v.leg]++
    if(last!==v.leg)row.turns++
    row.seconds=j*dt
   }
   row.parked=!!v.visitPose;row.return=v.leg===start
   if(bay&&v.visitPose)row.gap=Math.hypot(bay.stall.x-v.visitPose.local.x,bay.stall.z-v.visitPose.local.z)
   rows.push(row)
  }
  return rows
 })
 console.log(JSON.stringify(routes))
 assert(routes.some(r=>r.apron)&&routes.some(r=>r.public))
 for(const row of routes){
  assert(row.turns===2&&row.return&&row.steps.every(n=>n>30))
  if(row.apron)assert(row.parked&&row.gap<.014)
 }
}).catch(e=>{console.error(e);process.exitCode=1})
