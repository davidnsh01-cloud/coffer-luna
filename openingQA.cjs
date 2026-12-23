const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1610,height:1000}})
await p.goto(pathToFileURL('Selene.html').href)
await p.waitForSelector('nav svg',{timeout:35000})
await p.evaluate(async()=>{await act('claim',null,0);s.epoch=511;s.solarSeconds=470;localStorage.setItem(key,JSON.stringify(s))})
for(let viewport of [{width:1610,height:1000},{width:390,height:844}]){
await p.setViewportSize(viewport)
await p.reload()
await p.waitForSelector('nav svg',{timeout:35000})
for(let reset of [false,true]){
if(reset){
await p.evaluate(()=>{zoom=goal=.12;chartAngle=0;chartPitch=0;dirty=true})
await p.keyboard.press('Home')}
await p.waitForFunction(()=>zoom>.3&&scale*R>60&&mapFrame.w!==1,null,{timeout:10000})
let pose=await p.evaluate(()=>{
let v=solarRay.clone().applyQuaternion(cam.quaternion.clone().invert())
return {x:v.x,y:v.y,z:v.z,home:id===me().ids[0],radius:scale*R}})
console.log(viewport.width,reset,pose)
// The star sits up and to the right, and about level with the planet in depth, so the terminator crosses the disk.
assert(pose.home&&pose.x>0&&pose.y>0&&pose.z>-.2&&pose.z<.5&&pose.radius>viewport.width*.1)
}}
}finally{await b.close()}
})()
