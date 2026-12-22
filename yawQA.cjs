const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
let browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await browser.newPage({viewport:{width:960,height:740},hasTouch:true}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
await p.goto(pathToFileURL('Selene.html').href)
await p.waitForSelector('nav svg',{timeout:35000})
await p.evaluate(()=>{lastActivity=performance.now();setAsideHidden(true);zoom=goal=1;dirty=true})
let drag=async()=>{await p.mouse.move(480,320);await p.mouse.down({button:'right'});await p.mouse.move(660,320,{steps:3});await p.mouse.up({button:'right'})}
let state=()=>p.evaluate(()=>({c:center.toArray(),b:bearing,ang:chartAngle,z:goal,open:dlg.open}))
let a=await state();await drag();let b=await state()
assert(Math.abs(b.c[1]-a.c[1])<1e-6&&Math.abs(b.ang-a.ang)>1&&!b.open)
await p.evaluate(()=>{center.copy(byId.get(0).v);activate(byId.get(0));zoom=goal=270;dirty=true;camera()})
a=await state();await drag();b=await state()
console.log(a,b)
assert.deepEqual(a.c,b.c);assert(Math.abs(b.b-a.b)>1&&!b.open)
await p.keyboard.press('e');await p.keyboard.press('q');assert(Math.abs((await state()).b-b.b)<1e-6)
let cdp=await p.context().newCDPSession(p)
let touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
await touch('touchStart',[[380,320],[580,320]])
await touch('touchMove',[[400,260],[560,380]])
await touch('touchEnd',[])
let c=await state();console.log(c)
assert(Math.abs(c.b-b.b-.6435)<.02&&!c.open)
assert(Math.abs(c.z-270)<.1)
await touch('touchStart',[[380,320],[580,320]])
await touch('touchMove',[[340,320],[620,320]])
await touch('touchEnd',[])
let d=await state()
assert(Math.abs(d.b-c.b)<1e-6&&Math.abs(d.z-378)<.1)
await p.keyboard.press('Home')
assert((await state()).z<1)
await p.evaluate(()=>{zoom=goal=.02;camera()})
let start=await state()
await drag()
assert(Math.abs((await state()).ang-start.ang)>1)
// A wheel-only round trip must not rectify the tilted camera or teleport Luna.
const drift=await p.evaluate(()=>{
 const q=cam.quaternion.clone(),oldTime=systemTime
 let maxRoll=0
 function sample(z){
  zoom=goal=z;camera();turnMoon(0);drawAtlas()
  maxRoll=Math.max(maxRoll,cam.quaternion.angleTo(q),globeToMap.clone().multiply(q).angleTo(mapFrame))
  return luna.position.clone().project(atlasCam)
 }
 camera();q.copy(cam.quaternion)
 const a=sample(.150001),b=sample(.149999)
 for(const z of [.14,.08,.045,.008,.045,.08,.14,.21,.65])sample(z)
 return {maxRoll,jump:Math.hypot(a.x-b.x,a.y-b.y),time:systemTime-oldTime}
})
console.log(drift)
assert(drift.maxRoll<.00001&&drift.jump<.001&&drift.time===0)
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
