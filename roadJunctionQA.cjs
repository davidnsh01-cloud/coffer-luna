// The two cadastral edges 0–20–21 form a single approach in town 21016.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL('Selene.html').href)
  await page.waitForSelector('nav svg',{timeout:35000})
  await page.evaluate(async()=>{
   activate(byId.get(21016));center.copy(currentCell.v);bearing=0
   await act('claim',null,0);flight=null;zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
  })
  await page.waitForFunction(()=>current()?.fleet)
  const result=await page.evaluate(()=>{
   const d=current(),[v,u]=d.nodes,w=d.nodes[21]
   const center=i=>d.roadCenters.get(d.nodes[i])
   for(const [a,b] of [[0,20],[12,13],[18,19],[45,46],[90,41]]){
    if(!center(a)||center(a)!==center(b))throw Error('Disconnected visual join '+a+'-'+b)
    if(!d._roadAdj.get(d.nodes[a]).some(([p])=>p===d.nodes[b]))throw Error('Missing traffic edge')
   }
   for(const attr of ['position','street']){
    if(!d.pavement.geometry.attributes[attr].array.every(Number.isFinite))throw Error('Invalid '+attr)
   }
   const path=buildPathMeta([u,v,w],{[E.link(1,0)]:3,[E.link(0,21)]:3})
   const lane=sidewalk(path,d.step,1)
   const margins=[]
   for(let i=0;i<=lane.n;i++){
    const x=lane.x[i],z=lane.z[i]
    if(Math.hypot(x-v.x,z-v.z)>d.step*.27)continue
    const dist=Math.min(...[u,w].map(p=>segPointDist(v.x,v.z,p.x,p.z,x,z)))
    margins.push(dist-roadHalf(d.step,3))
   }
   return {samples:margins.length,min:Math.min(...margins),max:Math.max(...margins),width:d.step*walkRatio}
  })
  console.log(result)
  assert(result.samples>3&&result.min>.035&&result.max<result.width-.035)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
