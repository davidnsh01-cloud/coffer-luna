const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1610,height:1000}})
// A phone on its side has no icons in the bottom bar, so the page is ready when the scene has been drawn.
const ready=()=>p.waitForFunction(()=>typeof chartHits!=='undefined'&&zoom>.3&&scale*R>50&&mapFrame.w!==1&&chartHits.length,null,{timeout:35000})
const windows=[{width:1610,height:1000},{width:390,height:844},{width:844,height:390}]
await p.goto(pathToFileURL('Selene.html').href)
await ready()
// Before a town is claimed the selected town wears its label. It has to be whole, on the disk and not under the interface.
for(let viewport of windows){
await p.setViewportSize(viewport)
await p.reload()
await ready()
await p.waitForFunction(()=>document.querySelector('#labels .pin'),null,{timeout:10000})
let label=await p.evaluate(()=>{
let pin=document.querySelector('#labels .pin'),box=pin.getBoundingClientRect(),[x,y]=screenPos(currentCell.v)
let under=[[box.left+3,box.top+3],[box.right-3,box.top+3],[box.left+3,box.bottom-3],[box.right-3,box.bottom-3],[x,y]].map(([a,c])=>document.elementFromPoint(a,c)).filter(e=>e&&e!==cv&&e!==pin&&e!==document.body&&e!==document.documentElement&&!e.closest('#labels')&&e.tagName!=='CANVAS').map(e=>e.id||e.tagName)
return {name:pin.textContent===nameOf(id),whole:box.left>=0&&box.top>=0&&box.right<=innerWidth&&box.bottom<=innerHeight,onDisk:Math.hypot(x-dx,y-dy)<scale*R*.93,under}})
console.log('label',viewport.width,label)
assert(label.name&&label.whole&&label.onDisk&&!label.under.length)}
await p.evaluate(()=>act('claim',null,0))
// An afternoon, the first night of a new game (01:06 in the town) and midnight in the selected town.
for(let clock of [470,0,690]){
await p.evaluate(clock=>{s.epoch=511;s.solarSeconds=clock;localStorage.setItem(key,JSON.stringify(s))},clock)
for(let viewport of windows){
await p.setViewportSize(viewport)
await p.reload()
await ready()
for(let reset of [false,true]){
if(reset){
await p.evaluate(()=>{zoom=goal=.12;chartAngle=0;chartPitch=0;dirty=true})
await p.keyboard.press('Home')}
await ready()
let pose=await p.evaluate(()=>{
let v=solarRay.clone().applyQuaternion(cam.quaternion.clone().invert()),star=chartHits.find(q=>q.b.star)
// Whatever lies over the star's disk, other than the scene itself, is interface.
let over=star?[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>document.elementFromPoint(star.x+x*star.r,star.y+y*star.r)).filter(e=>e&&e!==cv&&e!==document.body&&e!==document.documentElement).map(e=>e.id||e.tagName):[]
return {x:v.x,y:v.y,z:v.z,lit:(1+v.z)/2,home:id===me().ids[0],radius:scale*R,facing:currentCell.v.dot(center),star:star&&{x:star.x,y:star.y,r:star.r},over}})
console.log(clock,viewport.width,reset,pose)
// The selected town is on the visible disk, far enough from the limb for its label to be drawn (0.42).
assert(pose.home&&pose.facing>=.44&&pose.radius>Math.min(viewport.width,viewport.height)*.15)
// The star sits up and to the right, never so far behind the viewer that it could not share the frame with the day side,
// and never so far behind the planet that the disk is mostly night: two fifths are lit, a third at midnight.
assert(pose.x>0&&pose.y>0&&pose.z<.55&&pose.lit>=(clock===690?.32:.4))
// The drawn star is whole, on screen, clear of the interface and large enough to show its surface.
assert(pose.star&&pose.star.r>=24&&pose.star.x-pose.star.r>0&&pose.star.x+pose.star.r<viewport.width&&pose.star.y-pose.star.r>0&&pose.star.y+pose.star.r<viewport.height&&!pose.over.length)
}}}
}finally{await b.close()}
})()
