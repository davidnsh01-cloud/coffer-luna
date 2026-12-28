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
let rays=0,covered=0,buried=0,long=0
for(let d of cache.values()){
d.root.updateMatrixWorld(true)
let down=d.c.v.clone().negate(),ray=new T.Raycaster()
for(let path of d.exits)if(path)for(let i=1;i<path.length;i++){
let a=path[i-1],b=path[i],n=Math.ceil(a.distanceTo(b)/2)
if(n<4)continue
long++
for(let j=1;j<n;j++){
let pt=surface(mix(a,b,j/n),4).applyMatrix4(d.root.matrix)
ray.set(pt,down);rays++
let hits=ray.intersectObjects([d.pavement,...(d.shortcuts?.values()||[])],false),terrain=ray.intersectObject(d.range,false)[0]
// After lowering the kerb, compare the mesh itself to the ground.
const road=hits[0]?.distance
if(road<4-StreetGrade.road+.004)covered++
if(terrain&&terrain.distance<road-.0005)buried++}}}
return {rays,covered,buried,long}})
console.log(result)
await page.evaluate(()=>{spaceProgram(true);document.querySelector('#sfsLaunchBtn').click();spaceView='map'})
await page.waitForTimeout(1200)
let verify=await page.evaluate(()=>{
let m=activeMission()
for(let i=0;i<3600;i++)Space.motion(m,.05)
let pad=[m.x,m.y,m.vx,m.vy,m.sub];let fuel=m.fuel
pilotCmd({engineOn:true,throttleSet:.15});for(let i=0;i<50;i++)Space.motion(m,.04)
let held=m.sub==='pad'&&m.fuel<fuel
pilotCmd({throttleSet:1});for(let i=0;i<120;i++)Space.motion(m,.04)
return {pad,held,sub:m.sub,height:m.height,speed:m.speed,relative:m.x-Space.EARTH.r*(m.time-m.liftTime)*m.spin}})
console.log(verify,errors)
assert(verify.held&&verify.height>0&&Math.abs(verify.relative)<2)
assert.equal(result.rays,result.covered);assert.equal(result.buried,0)
assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
