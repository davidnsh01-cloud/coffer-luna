const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 const result=await page.evaluate(()=>{
 const ids=[0,10026,201026,21016,...land.filter(c=>lakeIndex(c)>=0).slice(0,20).map(c=>c.id)]
 let extras=[],lakes=[],tiny=[],hits=[],count=0,plants=0
 for(const id of ids){
  const c=byId.get(id),existing=cache.has(id),d=district(c),l=d.lake
  extras.push([id,d.farmLinks.length,d.footpaths.length]);if(!l&&lakeIndex(c)>=0)lakes.push(['missing',id,d.city[0].length(),d.poly[0].length(),d.ps.length,Math.max(...d.ps.map(p=>Math.max(...p.cell.map(x=>p.v.distanceTo(x)))))])
  if(l)lakes.push([id,Math.round(l.rx),Math.round(l.rz),d.bridges.length])
  for(const [i,p] of d.ps.entries())if(p.k){
   count++
   const q=p._spot,r=plotScale(p.k)*d.step*p._spotSetback
   if(p._spotSetback<.25)tiny.push([id,i,+p._spotSetback.toFixed(2)])
   if(l&&!shoreClear(d,q.x,q.z,0))hits.push([id,i,'lake'])
   const y=p.facePoint?Math.atan2(p.facePoint.x-q.x,p.facePoint.z-q.z):-c.i*2.4
   for(const a of [-1,1])for(const b of [-1,1]){
    let x=q.x+r*(a*Math.cos(y)+b*Math.sin(y)),z=q.z+r*(b*Math.cos(y)-a*Math.sin(y))
    for(const [v,links] of d._roadAdj)for(const [w,lv] of links)if(v.num<w.num){
     const u=d.roadCenters.get(v),t=d.roadCenters.get(w)
     if(segPointDist(u.x,u.z,t.x,t.z,x,z)<d.step*(lv>1?roadHalf(d.step,lv)/d.step+walkRatio:.112)-.001)hits.push([id,i,'road'])
    }
    if(!insideLot(p,{x,z}))hits.push([id,i,'lot'])
   }
  }
  if(l&&!d.buildings){
   d.buildings=group(d.root)
   growGardens(d)
   for(const m of d.gardens.children){
    if(m.userData.soil)continue
    for(let i=0;i<m.count;i++){
     const a=m.instanceMatrix.array,k=i*16
     if(!shoreClear(d,a[k+12],a[k+14],Math.hypot(a[k],a[k+2])))hits.push([id,i,'wet plant'])
     plants++
    }
   }
   dispose(d.buildings);d.buildings=null;d.gardens=null
  }
  if(!existing)drop(d)
 }
 return {cities:ids.length,buildings:count,lakes:lakes.length,plants,paths:extras.reduce((n,e)=>n+e[2],0),tiny,hits:hits.slice(0,8),nHits:hits.length}
 })
 console.log(JSON.stringify(result))
 assert.equal(result.nHits,0)
 assert.ok(result.plants>0&&result.paths>0)
 const link=await page.evaluate(()=>{

for(const id of [0,10026,21016,201026]){
 const c=byId.get(id),d=district(c),t=townOf(id)
 for(const [j,p] of d.ps.entries())if(p.k===2&&p.front){
 const a=p.cell.find((v,i)=>mix(v,p.cell[(i+1)%p.cell.length],.5).distanceTo(p.front)<.001),b=p.cell[(p.cell.indexOf(a)+1)%p.cell.length]
 if(!a||!b||[a,b].some(v=>d.highways.some(path=>path.includes(v))))continue
 const roads={...d._streets}
 for(const v of [a,b])for(const [w] of d._roadAdj.get(v)||[])if(w!==a&&w!==b)delete roads[E.link(v.num,w.num)]
 const dt=E.groundMap(t,streetMap(T,E,c))
 dt.starterRound=t.council?.round;dt.starter=roads
 dt.root=group(scene);dt.root.visible=false
 fitRiver(dt,t);drain(paint(dt,{...t,roads:null}))
 const ok=dt.farmLinks.some(([v,q])=>[a.num,b.num].includes(v.num)&&dt.smoothHighways.some(path=>path.some((x,i)=>i&&segPointDist(path[i-1].x,path[i-1].z,x.x,x.z,q.x,q.z)<.001)))
 dispose(dt.root)
 if(ok)return [id,j,a.num,b.num,ok]
 }}

 return false
 })
 console.log('Isolated farm fixture',link)
 assert.ok(link)
 }finally{await browser.close()}
})()
