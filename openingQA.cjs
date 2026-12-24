const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1610,height:1000}})
await p.goto(pathToFileURL('Selene.html').href)
await p.waitForSelector('nav svg',{timeout:35000})
await p.evaluate(()=>act('claim',null,0))
// An afternoon and a midnight in the selected town.
for(let clock of [470,0]){
await p.evaluate(clock=>{s.epoch=511;s.solarSeconds=clock;localStorage.setItem(key,JSON.stringify(s))},clock)
for(let viewport of [{width:1610,height:1000},{width:390,height:844}]){
await p.setViewportSize(viewport)
await p.reload()
await p.waitForSelector('nav svg',{timeout:35000})
for(let reset of [false,true]){
if(reset){
await p.evaluate(()=>{zoom=goal=.12;chartAngle=0;chartPitch=0;dirty=true})
await p.keyboard.press('Home')}
await p.waitForFunction(()=>zoom>.3&&scale*R>60&&mapFrame.w!==1&&chartHits.length,null,{timeout:10000})
let pose=await p.evaluate(()=>{
let v=solarRay.clone().applyQuaternion(cam.quaternion.clone().invert()),star=chartHits.find(q=>q.b.star)
// Whatever lies over the star's disk, other than the scene itself, is interface.
let over=star?[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>document.elementFromPoint(star.x+x*star.r,star.y+y*star.r)).filter(e=>e&&e!==cv&&e!==document.body&&e!==document.documentElement).map(e=>e.id||e.tagName):[]
return {x:v.x,y:v.y,z:v.z,home:id===me().ids[0],radius:scale*R,facing:currentCell.v.dot(center),star:star&&{x:star.x,y:star.y,r:star.r},over}})
console.log(clock,viewport.width,reset,pose)
// The selected town is on the visible disk, clear of the limb.
assert(pose.home&&pose.facing>=.5&&pose.radius>viewport.width*.1)
// The star sits up and to the right, never so far behind the viewer that it could not share the frame with the day side.
assert(pose.x>0&&pose.y>0&&pose.z<.55)
// The drawn star is whole, on screen and clear of the interface.
assert(pose.star&&pose.star.x-pose.star.r>0&&pose.star.x+pose.star.r<viewport.width&&pose.star.y-pose.star.r>0&&pose.star.y+pose.star.r<viewport.height&&!pose.over.length)
}}}
}finally{await b.close()}
})()
