const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
let errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL('Coffer-Selene.html').href)
await p.waitForSelector('#cityHall')
await p.evaluate(async()=>{activate(byId.get(0));center.copy(currentCell.v);zoom=goal=270;flight=null;rate=0;await act('claim',null,0);for(let i=0;i<6;i++)await act('tick');panel();dirty=true;setAsideHidden(false)})
let tap=x=>p.locator(x).first().tap({timeout:8000})
await p.waitForFunction(()=>current()?.fleet)
await tap('#busOpen')
await p.screenshot({path:'../bus.png'})
await tap('#launchBus')
await tap('dialog .close')
await tap('#finishDay')
await p.waitForFunction(()=>cur().lines[0].riders>0&&vehicles.some(v=>v.kind==='bus'),null,{timeout:9000})
let result=await p.evaluate(()=>{let bus=vehicles.find(v=>v.kind==='bus');let start=bus.s,max=0,states=new Set()
let riders=people.filter(p=>p.shuttle)
for(let p of riders)p.shiftOff=8-solarHour(currentCell.v)
rate=1
for(let i=0;i<2400;i++){
animatePeople(.08);max=Math.max(max,bus.s)
for(let p of riders){states.add(p.shuttle.phase);if(!Number.isFinite(p.v.x+p.v.y+p.v.z))throw Error('Bad passenger position')}
if(states.has('done')&&states.has('ride'))break}
rate=0;return [start,max,cur().lines[0].riders,bus.wait,bus.meta.totalLen,[...states]]})
console.log(result,errors)
assert(result[5].includes('ride')&&result[5].includes('done'));assert.notEqual(result[0],result[1]);assert(!errors.length)
}finally{await b.close()}})()
