const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1080,height:720}}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto(pathToFileURL('Selene.html').href)
await page.waitForSelector('nav svg',{timeout:25000})
await page.evaluate(async()=>{
activate(byId.get(0));center.copy(currentCell.v);bearing=0;await act('claim',null,0);flight=null;center.copy(currentCell.v);zoom=goal=205;dirty=true;setAsideHidden(true)})
await page.waitForFunction(()=>current()?.fleet&&new Set(worldVehicles.map(v=>v.lk)).size>=6&&worldVehicles.some(v=>v.meta.ids.includes(0)),null,{timeout:15000})

const report=await page.evaluate(()=>{
let report={cities:0,active:0,overlaps:0,steps:0,stops:0,completed:0,peak:0,meters:0,walks:0,unexplained:0,atDoors:0,boarded:0,misses:[],buildings:0,clipped:0,},worst=[]
for(let group of groups){
let city=group[(group[0].r*17)%group.length]
for(let tile of [...cache.values()])drop(tile)
hour=4;rate=1;let town=city.id,d=district(city);d.root.visible=true
activate(city);spawnPeople();let first=people.length;spawnPeople()
if(people.length!==first||people.length!==cur().pop)throw Error('population mismatch '+town)
let overlaps=0,samples=0,stops=0,completed=0,peak=0,meters=0
// Test the actual oriented foundation against the painted kerbs, including
// the smooth parts of the highways. A logical lot need not be its location.
const lines=[]
for(const [a,b,main] of d.edges)if(!main){
 const key=E.link(a.num,b.num),level=d._streets[key]
 if(level&&!d._ruralHwEdges.has(key))lines.push([renderedAxis(d,a),renderedAxis(d,b),level>1?roadHalf(d.step,level)/d.step+walkRatio:.112])
}
for(const path of [...d.turns.values(),...d.smoothHighways])if(path)for(let j=1;j<path.length;j++){
 lines.push([path[j-1],path[j],roadHalf(d.step,3)/d.step+walkRatio])
}
for(const p of d.lots)if(p.k){
 report.buildings++
 const v=p._spot||p.v,z=p.facePoint.clone().sub(v).setY(0).normalize()
 const r=V(z.z,0,-z.x),size=d.step*plotScale(p.k)*(p._spotSetback??p.setback??p.fit??1)
 const reach=1.415*size+d.step*(roadHalf(d.step,3)/d.step+walkRatio)
 for(const [a,b,w] of lines){
  if(Math.abs(a.x-v.x)>reach+Math.abs(a.x-b.x)||Math.abs(a.z-v.z)>reach+Math.abs(a.z-b.z))continue
  const dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz
  if(len<1e-12)continue
  const u=Math.min(1,Math.max(0,((v.x-a.x)*dx+(v.z-a.z)*dz)/len))
  const x=v.x-a.x-u*dx,y=v.z-a.z-u*dz,l=Math.hypot(x,y)
  const edge=size*(Math.abs(x*z.x+y*z.z)+Math.abs(x*r.x+y*r.z))/(l||1)
  if(l<edge+w*d.step)report.clipped++
 }
}
for(let i=0;i<800;i++){
simTime+=.1;hour=(hour+.05)%24;solarRay.copy(city.v).applyAxisAngle(up,(12-hour)*pi/12);animateWorldTraffic(.1,false);driveFleet(d,.1,false);MotorAccess.update(d,.1)
walkCity(d,people,avatar,vehicles,-1)
for(let p of people){
if(p.carIdx>=0)continue
if(p.last&&!p.visible){
 report.walks++
 const ride=p.shuttle?.phase==='ride'&&p.status==='В автобусе'
 const stop=ride&&d.lots[p.shuttle.start]
 if(stop&&p.last.distanceTo(StreetMotion.waitPoint(d,stop,people.indexOf(p)))<.16)report.boarded++
 else{
  const distance=pt=>Math.hypot(p.last.x-pt.x,p.last.z-pt.z)
  const atDoor=p.agenda.some(k=>{
   const g=districtGate(d,d.lots[k])
   return g&&distance(g.point)<.127
  })
  // A walker may already have taken a seat in a park or a café.
  const seated=p.agenda.some(k=>{
   const lot=d.lots[k]
    if(isPark(lot.k)){
     const g=Parkland.layout(d,lot),dx=p.last.x-g.c.x,dz=p.last.z-g.c.z
     return Math.hypot(dx,dz)<=g.size*Parkland.at(g.rim,Math.atan2(dx,dz)-g.yaw)+.025
    }
    return lot.k===5&&distance(lot._spot||lot.v)<1.15
  })
  if(atDoor)report.atDoors++
  if(!(atDoor||seated)||p.status==='Пропускает транспорт'){
   report.unexplained++
   if(report.misses.length<10)report.misses.push([town,people.indexOf(p),i,p.status,p.agenda,p.shuttle?.phase])
  }
 }
}
p.last=p.visible?p.v.clone():null}
let cars=vehicles.concat(worldVehicles.filter(v=>v.meta.ids.includes(town))).filter(v=>v.pose)
peak=Math.max(peak,cars.length)
for(let [j,v] of cars.entries()){
let p=v.pose;samples++;meters+=v.speed*.06
if(v.lastLeg!=null&&v.lastLeg!==(v.leg??v.dir))completed++
v.lastLeg=v.leg??v.dir
v.stopped=v.speed<.02?(v.stopped||0)+1:0
if(v.stopped===90)stops++
for(let k=0;k<j;k++){
let w=cars[k],q=w.pose;if(p.distanceToSquared(q)>.5)continue
let delta=V().subVectors(p,q)
if([p.f,p.r,q.f,q.r].every(axis=>2*Math.abs(axis.dot(delta))<v.l*Math.abs(axis.dot(p.f))+v.w*Math.abs(axis.dot(p.r))+w.l*Math.abs(axis.dot(q.f))+w.w*Math.abs(axis.dot(q.r))))overlaps++}}}

report.cities++;report.overlaps+=overlaps;report.steps+=samples;report.stops+=stops;report.completed+=completed;report.peak=Math.max(report.peak,peak);report.meters+=Math.round(meters)
if(peak)report.active++
if(stops)worst.push([town,stops])}
return {...report,worst:worst.sort((a,b)=>b[1]-a[1]).slice(0,6)}})
console.log(report)
assert.equal(report.cities,216);assert.equal(report.active,216);assert(report.completed>0&&report.atDoors>0&&report.walks>=report.atDoors);assert.equal(report.overlaps,0);assert.equal(report.clipped,0);assert.equal(report.unexplained,0)
assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
