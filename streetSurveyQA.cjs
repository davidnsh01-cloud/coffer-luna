// Street survey. Check the visual network as geometry and exercise the
// same plot card, rooms, minimap and vehicle that are present in the build.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const [mode='desktop',out,city=125140,game='Selene.html']=process.argv.slice(2)
const mobile=mode!=='desktop',land=mode==='landscape'
const width=land?740:mobile?360:1440,height=land?360:mobile?800:856
run(async({page,init,save})=>{
 const hit=async s=>page.locator(s).first()[mobile?'tap':'click']({timeout:7500})
 const tick=async(n=3)=>page.evaluate(n=>tickCity(n,1000/30),n)
 const shot=async(tag,withHUD=false)=>{
  if(!out)return
  const name=mode+'-'+city+'-'+tag+'.jpg'
  if(!withHUD)return save(name)
  fs.mkdirSync(out,{recursive:true});await page.screenshot({path:out+'/'+name,quality:95})
 }
 await init(+city,true,13)
 const data=await page.evaluate(()=>{
  document.body.classList.remove('filming')
  flight=null;lastActivity=Infinity;rate=0;auto=false;hideMark();dlg.close();selected=-1;setAsideHidden(true)
  const d=current(),g=d.gridArt,M=StreetUnits.metres
  d.born=d.bldBorn=0
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),orient=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)
  let clearance=1e3,minRange=1e3,angle=180,cross=0,mastsInRoad=0
  for(const [i,a] of g.visible.entries()){
   for(let k=0;k<i;k++)minRange=Math.min(minRange,M*dist(a.p,g.visible[k].p))
   for(const [u,v] of d.edges){
    const k=d._streets[E.link(u.num,v.num)]
    if(!k)continue
    const p=d.roadCenters.get(u)||u,q=d.roadCenters.get(v)||v
    if(dist(p,q)<.01)continue
    const r=segPointDist(p.x,p.z,q.x,q.z,a.p.x,a.p.z)-roadHalf(d.step,k)
    clearance=Math.min(clearance,r*M);if(a.big&&r*M<6.99)mastsInRoad++
   }
   for(const x of a.ends)for(const y of a.ends)if(x!==y){
    const [v,u]=[x,y].map(b=>b.p.clone().sub(a.p).setY(0).normalize())
    angle=Math.min(angle,Math.acos(Math.min(1,Math.max(-1,u.dot(v))))*180/Math.PI)
   }
  }
  for(const [i,[a,b]] of g.spans.entries())for(let j=0;j<i;j++){
   const [p,q]=g.spans[j]
   if([p,q].some(t=>t===a||t===b))continue
   if(orient(a.p,b.p,p.p)*orient(a.p,b.p,q.p)<0&&orient(p.p,q.p,a.p)*orient(p.p,q.p,b.p)<0)cross++
  }
  const wind=d.works.find(w=>w.model.k===3)
  const f=wind?.model.joints.find(j=>j.role==='wind rotor')
  const rotation=f?.fn(new T.Matrix4(),1,wind,13).clone()
  const shift=rotation?.elements[0]-f?.fn(new T.Matrix4(),1.8,wind,13).elements[0]
  const hub=rotation?V().setFromMatrixPosition(rotation).applyMatrix4(wind.base):V()
  window.hubAt=hub
  const anchor=g.visible.slice().sort((a,b)=>b.ends.length-a.ends.length||a.p.length()-b.p.length())[0]
  cameraAt(d,anchor.p,{z:1516,tilt:-.24,anchor:.26,angle:.86})
  tickCity(3)
  return {id:d.c.id,name:nameOf(d.c.id),poles:g.poles,towers:g.towers,cables:g.underground.length,spans:g.spans.length,edges:g.edges.length,
   crossing:cross,angle,clearance,minRange,mastsInRoad,turn:shift,hubHeight:(hub.y-surface(hub,0).y)*M,
   plot:d.works.find(w=>d.lots[w.index].k===1)?.index}
 })
 console.log('survey',JSON.stringify(data))
 assert.equal(data.edges,data.cables+data.spans)
 assert(data.poles>=data.towers&&data.spans>0)
 assert(data.minRange>10.59&&data.angle>58.65&&data.crossing===0&&data.clearance>.4&&!data.mastsInRoad)
 assert.ok(data.hubHeight>22&&data.hubHeight<51&&Math.abs(data.turn)>.00001)
 await shot('wires')
 await page.evaluate(()=>{
  const d=current(),p=window.hubAt
  const wind=d.works.find(w=>w.model.k===3)
  const f=V(0,0,1).transformDirection(wind.base)
  cameraAt(d,p,{z:innerWidth<innerHeight?605:948,tilt:.438,anchor:p.y*.556,angle:.39,aim:f})
 })
 await shot('wind')
 assert(Number.isInteger(data.plot))
 await page.evaluate(i=>{directorTilt=0;directorAnchor=null;lot(i);tickCity(4)},data.plot)
 await shot('address',true)
 const card=await page.evaluate(()=>{
  const el=$('.lotStats')
  const width=el.closest('dialog').clientWidth
  if(el.closest('dialog').scrollWidth>width+1)throw Error('parcel scrolls horizontally')
  return [...el.children].map(v=>parseInt(v.querySelector('b').textContent))
 })
 await hit('.lotEnter');await tick(18)
 const room=await page.evaluate(()=>[Rooms.active.floors,Rooms.active.spec.area])
 assert.deepEqual(card.slice(1),room)
 await shot('house',true)
 if(!mobile){
  // A trusted desktop entry captures the pointer. M must release it
  // for the plan. Tab gives access to the same map by mouse.
  await page.keyboard.press('m');await tick(2)
  assert(await page.locator('#roomPanel').isVisible())
  await page.waitForFunction(()=>!document.pointerLockElement&&!document.body.classList.contains('mouseHeld'))
  await hit('#roomClose')
  // Closing an overlay entered from free look restores that exact intent.
  await page.waitForFunction(()=>document.pointerLockElement===$('#streetLook')&&document.body.classList.contains('mouseHeld'))
  await page.keyboard.press('Tab')
  await page.waitForFunction(()=>!document.pointerLockElement&&!document.body.classList.contains('mouseHeld'))
 }
 await hit('#walkMap');await tick(2)
 await shot('blueprint',true)
 assert(await page.evaluate(()=>{
  const p=$('#roomPanel section').getBoundingClientRect(),b=$('#roomClose').getBoundingClientRect()
  return b.bottom<=innerHeight&&p.top>=0&&p.left>=0&&p.right<=innerWidth&&$('.planRooms .current')&&$('#roomContent').scrollWidth<=$('#roomContent').clientWidth+1
 }))
 await hit('#roomClose')
 if(!mobile){
  await tick(2)
  assert.ok(await page.evaluate(()=>!document.pointerLockElement&&!document.body.classList.contains('mouseHeld')),'Tab keeps the cursor free across the plan')
 }
 await hit('#walkReset');await tick(8)
 await hit('#walkReset');await tick(5)
 const info=await page.evaluate(()=>{
  const s=StreetPlay.state,c=s.car,M=StreetUnits.metres
  if(!c)throw Error('No drivable street')
  const a=c.yaw
  for(const k of [1,-1])for(const t of [.76,.51,1.11,.98])for(const range of (innerWidth<innerHeight?[8.15,7.6,8.9]:[4.5,5.1,5.46])){
   const dx=Math.sin(a+k*t),dz=Math.cos(a+k*t)
   const x=c.x+range*dx/M,z=c.z+range*dz/M
   if(!s.district.foot(x,z,c))continue
   Object.assign(s.player,{x,z,yaw:Math.atan2(-dx,-dz),pitch:-Math.atan(.933/range)})
   s.walkY=null;s.until=0;s.mapTime=-1
   tickCity(6)
   function buffers(objects){
    let triangles=0,components=0,expanded=0,bytes=0
    for(const mesh of objects){
     const g=mesh.geometry
     if(!g?.index||!g.attributes.color)continue
     const stride=Object.values(g.attributes).reduce((s,t)=>s+t.itemSize*t.array.BYTES_PER_ELEMENT,0)
     const n=g.attributes.position.count
     triangles+=g.index.count/3;components+=n;expanded+=g.index.count*stride
     bytes+=n*stride+g.index.array.byteLength
    }
    return {triangles,components,expanded,bytes}
   }
   const parts=[]
   scene.getObjectByName('tourCar').traverse(o=>parts.push(o))
   const fleet=makePassenger('B',true)
   return {camera:true,gl:renderer.getContext().getError(),interactions:s.district.fixtures.length,
    player:buffers(parts),traffic:buffers(fleet.meshes)}
  }
  return {camera:false}
 })
 console.log('car',info);assert(info.camera&&!info.gl)
 for(const model of [info.player,info.traffic])assert(model.triangles>1100&&model.bytes<model.expanded*.72)
 await shot('car')
 await page.evaluate(()=>{captureTime(true);tickCity(6)})
 await shot('night')
 await hit('#walkLeave');await tick()
 assert(await page.evaluate(()=>!StreetPlay.state&&!Rooms.active&&renderer.getContext().getError()===0))
 console.log('District and layout verified',mode,city)
},{mobile,width,height,out,game}).catch(e=>{console.error(e);process.exitCode=1})
