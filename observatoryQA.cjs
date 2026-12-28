const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await b.newPage({viewport:{width:1050,height:780}}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await page.goto(pathToFileURL('Selene.html').href)
await page.waitForSelector('nav svg')
const result=await page.evaluate(async()=>{
activate(byId.get(0));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
flight=null;zoom=goal=.00034;dirty=true
let next=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
await next()
// The default view rotates with the home globe. Lock a real camera in
// inertial space so even Earth's own orbit is measurable in pixels.
const savedFrame=directorSky
directorSky=mapFrame.clone()
await next()
let points=()=>chartHits.filter(q=>!q.b.star).map(q=>[q.b.id,q.x,q.y])
let from=points()
document.querySelector('#badge').click()
for(let i=0;i<25;i++)turnMoon(.1)
await next()
let to=points()
directorSky=savedFrame
document.querySelector('#badge').click()
let stopped=systemTime
await next()
let frozen=systemTime===stopped
document.querySelector('#badge').click()
let m=Space.createMission([1,1,0],true)
testFlightTown.mission={...m,body:'moon',x:76000,y:0,z:0}
logEncounters(1e6)
let sandbox=surveyLog().size
testFlightTown.mission=null
let t=s.towns[0];t.mission=m
for(let i=0;i<2400&&m.phase==='out';i++){
 Space.runFlights({towns:[t]},1.5)
 logEncounters(1e6+600*(i+1))}
let unlocked=surveyLog().has('moon')
t.mission=null
return {from,to,frozen,sandbox,unlocked}
})
console.log(result)
assert.equal(result.sandbox,0);assert(result.unlocked);assert(result.frozen)
assert.equal(result.from.length,8)
for(let [id,x,y] of result.from){
let q=result.to.find(r=>r[0]===id)
assert(q&&Math.hypot(q[1]-x,q[2]-y)>.01,id)}
await page.click('#scopeBtn')
for(let i=0;i<8;i++){
 await page.selectOption('#targetBody',String(i))
 assert.equal(await page.locator('#ocular canvas').evaluate(c=>c.width),i?112:640)}
await page.reload();await page.waitForSelector('nav svg')
assert(await page.evaluate(()=>surveyLog().has('moon')))
assert.deepEqual(errors,[])
}finally{await b.close()}})()
