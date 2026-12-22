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
let result=await page.evaluate(()=>{
const d=current(),t=cur(),reference=streetMap(T,E,d.c)
let eq=JSON.stringify(E.streetGraph(d))===JSON.stringify(E.streetGraph(reference))
let tracks=new Set(worldVehicles.map(v=>v.meta)),off=0,legs=0
const segments=[]
for(let [n,adj] of d._roadAdj)for(let [m] of adj)segments.push([n,m])
for(let p of d.lots)if(p.k&&p.front)segments.push([p.v,p.front])
for(let pts of d.turns.values())for(let j=1;j<pts.length;j++)segments.push([pts[j-1],pts[j]])
for(let v of vehicles)for(let m of v.loops){
legs++
for(let j=1;j<m.pts.length;j++){
let a=m.pts[j-1],b=m.pts[j]
for(let f of [.1,.5,.9]){
let p=mix(a,b,f)
if(!segments.some(([u,w])=>segPointDist(u.x,u.z,w.x,w.z,p.x,p.z)<.005))off++}}}
let focus=worldVehicles.find(v=>v.meta.ids.includes(0)),seams=0,turns=0,worst=0
let lanes=new Map();for(let v of worldVehicles){let lane=v.lk+v.dir,n=lanes.get(lane)||0;lanes.set(lane,n+1);v.s=v.meta.seam-v.dir*(.02+n*1.6);v.wait=0;v.speed=v.baseSpeed}
let before=worldVehicles.map(v=>[v,v.dir,sampleWorldPath(v.meta,v.s)])
for(let step=0;step<100;step++)animateWorldTraffic(.032,false)
for(let [v,dir,p] of before){
let q=sampleWorldPath(v.meta,v.s)
worst=Math.max(worst,Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z))
if(dir!==v.dir)turns++
if((v.s-v.meta.seam)*dir>0)seams++}
let next=cache.get(focus.meta.ids.find(id=>id!==0))
let old=d.fleet,initial=focus.s
activate(next.c);animatePeople(.05);activate(d.c);animatePeople(.05)
let stable=worldVehicles.includes(focus)&&focus.s!==initial&&d.fleet===old
let preserved=vehicles[0],pos=preserved?.s
E.advance(s);spawnPeople()
let day=vehicles.some(v=>v.identity===preserved?.identity&&v.s===pos)
let oldS=focus.s;rebuild();syncWorldTraffic();let rebuilt=worldVehicles.some(v=>v.key===focus.key&&v.s===oldS)
return {eq,rebuilt,off,legs,tracks:tracks.size,seams,turns,worst,stable,day,workerFailed,count:before.length}})
console.log(result)
const close=await page.evaluate(()=>{
 const d=current()
 zoom=goal=1500
 let peopleParts=0,carParts=0,planted=0;const lastFoot=new Map()
 for(let i=0;i<50;i++){
  animatePeople(.05)
  const {avatar,body}=d.fleet
  for(const p of d.fleet.people){
   if(!p.visible||!p.enRoute)continue
   const f=p.leftFoot?.support?p.leftFoot:p.rightFoot
   if(!f?.support)continue
   const prev=lastFoot.get(p)
   if(prev?.f===f&&p.v.distanceTo(prev.pos)>.001){
    if(prev.x!==f.x||prev.z!==f.z)throw Error('Foot drift')
    planted++
   }
   lastFoot.set(p,{f,x:f.x,z:f.z,pos:p.v.clone()})
  }
  for(let m of [avatar,body,worldCarBody,wheels,contact]){
   if(m.count>m.instanceMatrix.count||!m.instanceMatrix.array.subarray(0,m.count*16).every(Number.isFinite))throw Error('Invalid street batch')
  }
  peopleParts=Math.max(peopleParts,avatar.count)
  carParts=Math.max(carParts,body.count)
 }
 return {peopleParts,carParts,planted}
})
console.log(close)
assert(close.planted>0&&close.peopleParts>=15&&close.carParts>=13)
await page.evaluate(()=>{
 rate=0
 const i=people.findIndex(p=>p.visible)
 if(i<0)throw Error('No walking resident')
 follow(i,false)
 openStudio()
})
await page.getByRole('button',{name:'Крупный план жителя'}).click({timeout:10000})
await page.waitForFunction(()=>zoom>6000)
await page.keyboard.press('Escape')
assert(await page.evaluate(()=>directorTilt===0&&goal===1600))
assert(!result.workerFailed&&result.eq&&result.rebuilt&&result.day&&result.stable)
assert(result.legs>0&&result.off===0&&result.tracks>0&&result.seams===result.count&&!result.turns&&result.worst<9.2)
assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
