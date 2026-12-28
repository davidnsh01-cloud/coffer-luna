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
const stats=await page.evaluate(()=>{
 const d=current(),f=d.fleet,links=worldVehicles.slice()
 let local=0,through=0,remote=0,fast=0
 const check=(v,g,advance)=>{
  const stop=g.at-g.dir*(v.l*.52+.035)*g.scale
  if(stop<1.6||stop>v.meta.totalLen-1.6)return false
  v.s=stop-g.dir*.68;v.speed=.79;v.dir=g.dir;v.pose=null;v.wait=0;v.ownerIdx=-1;v.parked=false
  const phase=g.head.axis?10:1
  const clock=t=>simTime=16000+t-g.ctl.id*2.37
  for(let i=0;i<80;i++){
   clock(phase+i*.05)
   resetTraffic();advance()
   if((v.s-stop)*g.dir>.0001)throw Error('Crossed red '+g.ctl.id)
  }
  if(Math.abs(v.s-stop)>.025)throw Error('Missed stop '+[v.s,stop,g.dir,g.ctl.id])
  for(let i=0;i<14;i++){
   clock((g.head.axis?0:10)+i*.05)
   resetTraffic();advance()
  }
  if((v.s-stop)*g.dir<.14)throw Error('Did not restart '+g.ctl.id)
  return true
 }
 const localFleet=f.vehicles.slice()
 // Place a pedestrian inside the braking corridor on a real road, then clear it.
 const car={...localFleet[0],pose:null,stuck:0,reverseLeft:0,pauseUntil:0,speed:.7}
 const path=car.loops.find(m=>m.totalLen>3)
 car.meta=path;car.s=path.totalLen*.5
 const walker=f.people[0]
 f.people=[walker];f.vehicles=[car]
 walker.visible=walker.enRoute=true;walker.v.copy(lanePose(car,d,car.s+.23).local)
 const initial=car.s
 for(let i=0;i<80;i++){
  resetTraffic();advanceLane(car,d,.035,.05);simTime+=.05
  if(car.s!==initial)throw Error('Entered pedestrian space')
 }
 walker.visible=false
 resetTraffic();advanceLane(car,d,.035,.05)
 if(car.s<=initial)throw Error('Failed to resume after crossing')
 for(const tile of cache.values())for(const p of tile.fleet?.people||[])p.visible=false
 worldVehicles=[]
 for(const v of localFleet)for(const m of v.loops){
  for(const g of localStops(d,m)){
   const car={...v,meta:m,leg:0,loops:[m],stuck:0}
   f.vehicles=[car]
   if(check(car,g,()=>driveFleet(d,.05,false)))local++
  }
 }
 f.vehicles=[]
 for(const v of links){
  const m=v.meta
  if(m.ruralEnd-m.ruralStart>8){
   fast=Math.max(fast,worldLimit({...v,s:(m.ruralStart+m.ruralEnd)/2}))
   if(worldLimit({...v,s:m.ruralStart})>.82)throw Error('Fast approach')
  }
  if(through>=50)continue
  for(const g of m.stops){
   if(g.dir!==v.dir)continue
   const car={...v,stuck:0}
   worldVehicles=[car]
   if(check(car,g,()=>animateWorldTraffic(.05,false))){through++;if(v.dir<0)remote++}
  }
 }
 return {local,through,remote,fast}
})
console.log(stats)
assert(stats.local&&stats.through&&stats.remote&&stats.fast>2)
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
