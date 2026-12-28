const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const result=await page.evaluate(()=>{
 let turns=0,samples=0,curb=0,meet=0,worst=0
 // Include the original ten sites and a distributed sample of starter towns.
 const ids=new Set([10026,0,21016,201026,89094,38227,148000,89088,89095,67077])
 for(let j=0;j<20;j++)ids.add(land[Math.floor(land.length*(j+.5)/20)].id)
 for(const id of ids){
 const d=district(byId.get(id))
 for(const [v,arc] of d.turns){
 const [[u,l],[w]]=d._roadAdj.get(v),[a,b,c]=[u,v,w].map(x=>d.roadCenters.get(x))
 if(a.distanceTo(b)<.85||b.distanceTo(c)<.85)continue
 const angle=a.clone().sub(b).normalize().dot(c.clone().sub(b).normalize())
 if(angle>0.15||angle<-.95)continue
 const path=curvedTrip(d,[u,v,w]),m=buildPathMeta(path,d._streets),rev=buildPathMeta(path.slice().reverse(),d._streets)
 const x={meta:m,l:.29,w:.14},y={...x,meta:rev}
 const mid=(m.dist[1]+m.dist.at(-2))/2
 turns++
 for(let j=-12;j<=12;j++){
 const s=mid+j*.035,p=lanePose(x,d,s)
 samples++
 let margin=-1
 for(const f of [-1,1])for(const r of [-1,1]){
 const t=p.yaw,X=p.local.x+Math.sin(t)*f*.145+Math.cos(t)*r*.07,Z=p.local.z+Math.cos(t)*f*.145-Math.sin(t)*r*.07
 margin=Math.max(margin,Math.min(segPointDist(a.x,a.z,b.x,b.z,X,Z),segPointDist(b.x,b.z,c.x,c.z,X,Z))-roadHalf(d.step,l))
 }
 if(margin>.002)curb++
 worst=Math.max(worst,margin)
 occupancy.clear();x.pose=p;occupy(x,p)
 for(let k=-6;k<=6;k++)if(blocked(y,lanePose(y,d,m.totalLen-s+k*.055))){meet++;break}
 }
 }
 }
 return {turns,samples,curb,meet,worst}
 })
 console.log(result)
 assert.ok(result.turns>400&&!result.curb&&!result.meet)
 }finally{await browser.close()}
})()
