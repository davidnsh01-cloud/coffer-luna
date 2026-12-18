const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1080,height:720}}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto(pathToFileURL('Coffer-Selene.html').href)
await page.waitForSelector('nav svg',{timeout:25000})
await page.evaluate(async()=>{
activate(byId.get(0));center.copy(currentCell.v);bearing=0;await act('claim',null,0);flight=null;center.copy(currentCell.v);zoom=goal=205;dirty=true;setAsideHidden(true)})
await page.waitForFunction(()=>current()?.fleet&&new Set(worldVehicles.map(v=>v.lk)).size>=6&&worldVehicles.some(v=>v.meta.ids.includes(0)),null,{timeout:15000})

const report=await page.evaluate(()=>{
let report={cities:0,active:0,overlaps:0,steps:0,stops:0,completed:0,peak:0,meters:0,walks:0,unexplained:0,buildings:0,clipped:0,},worst=[]
for(let group of groups){
let city=group[(group[0].r*17)%group.length]
for(let tile of [...cache.values()])drop(tile)
hour=4;rate=1;let town=city.id,d=district(city);d.root.visible=true
activate(city);spawnPeople();let first=people.length;spawnPeople()
if(people.length!==first||people.length!==cur().pop)throw Error('population mismatch '+town)
let overlaps=0,samples=0,stops=0,completed=0,peak=0,meters=0
for(let p of d.lots)if(p.k){
report.buildings++
let size=d.step*(p.k===1?.32:.38)*p.setback,angle=p.front?Math.atan2(p.front.x-p.v.x,p.front.z-p.v.z):-city.i*2.4
for(let [u,neighbors] of d._roadAdj)for(let [v,lv] of neighbors){
if(u.num>v.num)continue
let dx=v.x-u.x,dz=v.z-u.z,t=Math.max(0,Math.min(1,((p.v.x-u.x)*dx+(p.v.z-u.z)*dz)/(dx*dx+dz*dz)))
let x=p.v.x-u.x-t*dx,z=p.v.z-u.z-t*dz,length=Math.hypot(x,z)
if(length>size*1.42+d.step*.15)continue
let projection=(Math.abs(x*Math.cos(angle)-z*Math.sin(angle))+Math.abs(x*Math.sin(angle)+z*Math.cos(angle)))/(length||1)
if(length<projection*size+d.step*[0,.083,.124,.1465][lv])report.clipped++}}
for(let i=0;i<800;i++){
simTime+=.1;hour=(hour+.05)%24;solarRay.copy(city.v).applyAxisAngle(up,(12-hour)*pi/12);animateWorldTraffic(.1,false);driveFleet(d,.1,false)
walkCity(d,people,avatar,vehicles,-1)
for(let p of people){
if(p.carIdx>=0)continue
if(p.last&&!p.visible){report.walks++
if(!p.agenda.some(k=>p.last.distanceTo(d.lots[k].v)<1.15))report.unexplained++}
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
assert.equal(report.cities,216);assert.equal(report.active,216);assert(report.completed>0&&report.walks>0);assert.equal(report.overlaps,0);assert.equal(report.clipped,0);assert.equal(report.unexplained,0)
assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
