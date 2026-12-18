const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage(),errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto(pathToFileURL('Coffer-Selene.html').href)
await page.waitForSelector('nav svg')
const report=await page.evaluate(()=>{
let tunnels=0,rejected=0,blocked=[],checked=0
const sites=land.filter((c,i)=>c.massif>.42&&i%13===0).slice(0,140)
for(let c of sites){
let d=district(c),candidate=ridgeCrossing(d)
if(d.pass){
tunnels++
if(!d.bore||d.pass.mouths.length!==2)throw Error('portals '+c.id)
}else if(candidate){
rejected++
let probe=new T.Mesh(d.range.geometry,d.range.material),ray=new T.Raycaster()
for(let i=1;i<16;i++){
let pt=surface(mix(candidate.a,candidate.b,i/16),35)
ray.set(pt,V(0,-1,0));checked++
let hit=ray.intersectObject(probe,false)[0]
if(hit&&hit.distance<34.96){blocked.push(c.id);break}}}
drop(d)}
return {sites:sites.length,tunnels,rejected,checked,blocked}})
console.log(report)
assert(report.tunnels>0&&report.rejected>report.tunnels)
assert.deepEqual(report.blocked,[])
assert.deepEqual(errors,[])
}finally{await browser.close()}})()
