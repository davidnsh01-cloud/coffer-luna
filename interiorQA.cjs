// Real input, real standalone scene, synthetic district on an isolated profile.
// Usage: node interiorQA.cjs [Selene.html|-] [mobile] [directory for screenshots]
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [file,mode,out]=process.argv.slice(2),mobile=mode==='mobile'
const game=file&&file!=='-'?file:'Selene.html'
function ascend(){
 const r=Rooms.active,result=[],p=r.p
 const {rightEdge:R,mid:M,foot,returnZ:back,H}=r.spec
 let maxDelta=0,last=(r.level-1)*H+r.eye.position.y
 function walk(x,z,n){
  for(let j=0;j<340&&Math.hypot(x-p.x,z-p.z)>.057;j++){
   p.yaw=Math.atan2(x-p.x,z-p.z)
   StreetPlay.step(1/60)
   const y=(r.level-1)*H+r.eye.position.y
   maxDelta=Math.max(maxDelta,Math.abs(y-last));last=y
  }
  result.push([+Math.hypot(x-p.x,z-p.z).toFixed(3),r.level,n,+last.toFixed(3)])
 }
 const front=foot+.79,a=R+.608,b=M+.609,rear=back-.666
 // Hold W throughout, including both return landings. No position warp.
 walk(a,front,1);walk(a,rear,1);walk(b,rear,2);walk(b,front,2)
 walk(b,rear,2);walk(a,rear,1);walk(a,front,1)
 p.forward=p.strafe=0
 return {result,maxDelta}
}
function target({role,far}){
 const r=Rooms.active
 const o=r.K.points.find(o=>o.role===role)
 if(!o)throw Error('missing action '+role)
 for(let i=0;i<24;i++)for(let d=far||1.019;d<o.r;d+=.117){
  const a=i*Math.PI/12
  const x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d
  if(!Rooms.canStand(r,x,z))continue
  Object.assign(r.p,{x,z,yaw:Math.atan2(o.x-x,o.z-z),pitch:Math.atan2(o.y-1.6,d),forward:0,strafe:0})
  if(Rooms.nearby(r)!==o)continue
  tickCity(2,1000/48,0)
  return $('#walkAct').textContent
 }
 throw Error('no clear view '+role)
}
function surveyInteriors(sweep=false){
 const cases=[],bad=[],seen=new Set()
 let triangles=0,items=0,plans=0
 const issue=(...q)=>{if(bad.length<18)bad.push(q)}
 const s=StreetPlay.state
 const host=Rooms.active
 for(let k=1;k<E.types.length;k++)if(!isPark(k))for(const l of [1,4]){
  const trim={4:[0,3,4,6,8],7:[0,2,2,3,4],8:[0,2,2,3,4],9:[0,2,3,4,6],13:[0,2,3,4,4],16:[0,1,2,3,4]}[k]
  const floors=RoomPlans.storeys(k,l,2,trim?{floors:trim[l]}:{double:l>1})
  const levels=new Set([1,Math.ceil(floors/2),floors])
  if(k===27)for(const v of [2,3,4,5,6])levels.add(v)
  for(const n of levels)for(const key of sweep||k===11&&n===1?[38,39,40,41,42,43]:k===4||k===19?[41,43]:[1,9,16].includes(k)?[40,41]:[41]){
   const spec={...host.spec,...RoomPlans.plan(k,l,floors,n,key),id:s.id,time:0,post:()=>{},bulbs:new Map()}
   plans++
   const K=RoomPlans.build(spec)
   if(k===11&&n===1){
    const stalls=K.points.filter(o=>o.role==='job'&&o.x<spec.cx||o.label==='Узнать условия поставки')
    if(spec.wing||stalls.length!==2)issue(k,l,n,key,'market',spec.layout)
    for(const o of stalls)if(Rooms.canStand({spec,K},o.x,o.z-.284))issue(k,l,n,key,'stall collision')
   }
   if(spec.wing){
    if(spec.divider-spec.wingLeft<1.88||spec.layout===5&&spec.wingRight-spec.divider<1.88)issue(k,l,n,key,'door jamb')
   }
   K.update(.018,.9)
   if(K.lamps.length>8)issue(k,l,n,'lighting budget',K.lamps.length)
   seen.add(k)
   const room={spec,K,p:{x:spec.cx,z:spec.depth-.938,yaw:Math.PI,pitch:0}}
   if(!Rooms.canStand(room,room.p.x,room.p.z))issue(k,l,n,'spawn')
   let tri=0
   K.scene.traverse(o=>{
    if(!o.geometry)return
    const g=o.geometry
    tri+=(g.index?.count||g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)
    if(!o.matrixWorld.elements.every(Number.isFinite))issue(k,l,n,'matrix',o.name)
    if(o.isInstancedMesh&&!o.instanceMatrix.array.every(Number.isFinite))issue(k,l,n,'instance',o.name)
   })
   triangles=Math.max(triangles,tri)
   // Walkable connected component at 18 cm resolution. A reachable point
   // must also win the actual interaction selector with a clear sight line.
   const startX=room.p.x,startZ=room.p.z,step=.18
   const pending=new Set(K.points),queue=[[0,0]],visited=new Set([0])
   const reached=[false,false],stairs=[false,false]
   for(let j=0;j<queue.length;j++){
    const [i,h]=queue[j],x=startX+i*step,z=startZ+h*step
    if(z<spec.hall-.45&&x<spec.rightEdge-.18)reached[Number(x>spec.divider)]=true
    if(spec.stairs&&x>spec.rightEdge+.1&&z<spec.returnZ-.301&&z>spec.returnZ-1)stairs[Number(x>spec.mid)]=true
    for(const o of pending){
     const a=o.x-x,b=o.z-z,d=Math.hypot(a,b)
     if(d>=o.r-.037||d<.267)continue
     Object.assign(room.p,{x,z,yaw:Math.atan2(a,b),pitch:Math.atan2(o.y-1.6,d)})
     if(Rooms.nearby(room)===o)pending.delete(o)
    }
    for(const [a,b] of [[i-1,h],[i+1,h],[i,h-1],[i,h+1]]){
     const key=a*512+b
     if(visited.has(key))continue
     visited.add(key)
     if(Rooms.canStand(room,startX+a*step,startZ+b*step))queue.push([a,b])
    }
   }
   if(!reached.every(Boolean))issue(k,l,n,key,spec.layout,'passage',reached)
   if(spec.stairs&&(!stairs[0]&&n<floors||!stairs[1]&&n>1))issue(k,l,n,'stair',stairs)
   for(const p of pending)issue(k,l,n,key,spec.layout,'use',typeof p.label==='function'?p.label():p.label,p.x,p.z)
   items+=K.points.length
   cases.push([k,l,n,floors,spec.kind,queue.length,K.points.length])
   K.dispose()
   if(K.scene.children.length||K.solid.length||K.points.length||K.ticks.length)issue(k,l,n,'retained')
  }
 }
 return {kinds:seen.size,plans,items,triangles,bad}
}
run(async({page,init})=>{
 await init(49030,true,14)
 const tap=async sel=>{
  const b=page.locator(sel).first()
  if(mobile)await b.tap({timeout:5000});else await b.click({timeout:5000})
 }
 const tick=async(n=2,step=1000/32)=>page.evaluate(([n,step])=>tickCity(n,step,0),[n,step])
 const snapshot=async tag=>{
  if(out)await page.screenshot({path:out+'/'+mode+'-'+tag+'.jpg',quality:92})
 }
 const press=async()=>mobile?tap('#walkAct'):page.keyboard.press('e')
 const point=async role=>page.evaluate(target,{role})
 const mem=()=>page.evaluate(()=>({...renderer.info.memory,gl:renderer.getContext().getError()}))
 await page.evaluate(()=>{
  document.body.classList.remove('filming')
  flight=null;lastActivity=Infinity;rate=0;auto=false;hideMark();dlg.close();selected=-1
  const t=cur()
  t.lots[0]=[1,3];t.lots[1]=[27,3];t.lots[2]=[24,2];t.lots[4]=[4,3]
  // The test tower, machinery and office also need wind capacity.
  for(const lot of t.lots)if(lot[0]===3)lot[1]=4
  if(!E.electricity(t,s).served[0])throw Error('The lighting fixture needs a powered home')
  rebuild()
  const d=current();d.born=d.bldBorn=0;setAsideHidden(true)
  cameraAt(d,d.lots[0].v,{angle:.49,z:1580})
  directorTilt=0;directorAnchor=null
  captureTime(false);tickCity(6,1000/48,0)
  lot(0)
 })
 await snapshot('card')
 await tap('dialog button:has-text("Войти в здание")')
 await tick(11)
 const room=await page.evaluate(()=>({
  floor:Rooms.active?.level,n:Rooms.active?.floors,k:Rooms.active?.k,
  gate:Rooms.active?.g.index,eye:Rooms.active?.eye.position.y,on:Rooms.active?.spec.on,
  outside:StreetPlay.state.player,city:currentCell.id
 }))
 console.log('entry',room)
 assert.equal(room.floor,1);assert.equal(room.n,2);assert.equal(room.k,1);assert.equal(room.gate,0)
 assert.ok(Math.abs(room.eye-1.60)<.001)
 await snapshot('home')
 const gl=await mem()
 assert.equal(gl.gl,0)
 if(!mobile){
  const report=await page.evaluate(surveyInteriors,process.env.SELENE_LAYOUT_SWEEP==='1')
  console.log(JSON.stringify(report))
  assert.equal(report.kinds,36);assert.ok(report.plans>130);assert.ok(report.items>1600)
  assert.deepEqual(report.bad,[])
 }
 if(mobile){
  const forward=page.locator('#walkPad')
  const b=await forward.boundingBox(),cx=b.x+.5*b.width,cy=b.y+.5*b.height
  const session=await page.context().newCDPSession(page)
  const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  const p=await page.evaluate(()=>({...Rooms.active.p}))
  await touch('touchStart',cx,cy)
  await touch('touchMove',cx,cy-b.width*.369)
  await tick(6);await touch('touchEnd')
  await touch('touchStart',174,414);await touch('touchMove',270,458);await touch('touchEnd')
  const delta=await page.evaluate(({x,z,yaw})=>{const p=Rooms.active.p;return [Math.hypot(p.x-x,p.z-z),Math.abs(yaw-p.yaw)]},p)
  assert.ok(delta[0]>.1&&delta[1]>.15,JSON.stringify(delta))
 }else{
  await page.keyboard.down('w')
  const trip=await page.evaluate(ascend)
  await page.keyboard.up('w')
  console.log('stairs',JSON.stringify(trip))
  assert.ok(trip.result.every(([d,level,n])=>d<.073&&level===n)&&trip.maxDelta<.052)
 }
 await point('coffee');await snapshot('coffee');await press()
 await tick(21,140)
 const ready=await page.evaluate(()=>$('#walkAct').textContent)
 assert.match(ready,/Взять кофе/)
 await press();await tick(3)
 assert.ok(await page.evaluate(()=>Rooms.active.cup?.grip.visible))
 await tick(8,95);await snapshot('sip')
 await tick(24,96)
 assert.ok(await page.evaluate(()=>!Rooms.active.cup.grip.visible))
 await point('seat');await press();await tick()
 assert.ok(await page.evaluate(()=>Rooms.active.eye.position.y<1.3))
 await press();await tick()
 assert.ok(await page.evaluate(()=>!Rooms.active.sitting))
 await point('paper');await press()
 assert.ok(await page.evaluate(()=>!$('#roomPanel').hidden&&$('#roomContent').textContent.includes('Жителей')))
 await snapshot('paper')
 await tap('#roomClose');await tick()
 await point('door');await press();await tick(8,95)
 assert.ok(await page.evaluate(()=>{const r=Rooms.active,o=r.K.points.find(o=>o.role==='door');return !Rooms.canStand(r,o.x,o.z)}))
 await press();await tick(9,95)
 assert.ok(await page.evaluate(()=>{const r=Rooms.active,o=r.K.points.find(o=>o.role==='door');return Rooms.canStand(r,o.x,o.z)}))
 const night=await page.evaluate(()=>{
  const r=Rooms.active,original=r.views.slice()
  const read=()=>{
   let total=0,count=0
   for(const t of r.views){
    const w=t.width,h=t.height,buf=new Uint8Array(w*h*4)
    renderer.readRenderTargetPixels(t,0,0,w,h,buf)
    for(let i=0;i<buf.length;i+=16){total+=buf[i]+buf[i+1]+buf[i+2];count+=3}
   }
   return total/count
  }
  const day=read()
  captureTime(true);tickCity(4,1000/48,0)
  const dusk=read()
  const panes=r.K.panes.every(p=>p.uniforms.exposure.value<.07)
  return {day,dusk,panes,same:original.every((v,i)=>v===r.views[i]),error:renderer.getContext().getError()}
 })
 console.log('windows',night)
 assert.ok(night.error===0&&night.same&&night.panes&&night.day>night.dusk*1.4,JSON.stringify(night))
 if(mobile)await tap('#roomLight');else await page.keyboard.press('l')
 await tick(6,98)
 assert.ok(await page.evaluate(()=>Rooms.active.K.lamps.every(l=>l.light.intensity<.01)))
 await snapshot('unlit')
 await point('lamp');await press();await tick(7,88)
 assert.ok(await page.evaluate(()=>{
  const lamps=Rooms.active.K.lamps
  return lamps.filter(l=>l.light.intensity>.15).length===1&&!lamps.find(l=>l.light.intensity>.15).pendant
 }))
 await snapshot('lamp')
 await press();await tick(6,98)
 assert.ok(await page.evaluate(()=>Rooms.active.K.lamps.every(l=>l.light.intensity<.01)))
 // Visiting from the property card gives the desktop player mouse
 // look. Release it explicitly before clicking the floor controls.
 if(!mobile&&await page.evaluate(()=>document.body.classList.contains('mouseHeld'))){
  await page.keyboard.press('Tab')
  await page.waitForFunction(()=>!document.pointerLockElement&&!document.body.classList.contains('mouseHeld'))
 }
 await tap('#walkCam');await snapshot('floors')
 await tap('#roomContent button')
 await tick()
 assert.equal(await page.evaluate(()=>Rooms.active?.level),2)
 await snapshot('office')
 if(mobile)await tap('#walkReset');else await page.keyboard.press('Escape')
 await tick(3)
 assert.ok(await page.evaluate(()=>!Rooms.active&&!!StreetPlay.eye()&&!$('#streetHud').classList.contains('inside')))
 const before=await mem()
 await page.evaluate(()=>{
  const s=StreetPlay.state
  s.player.yaw+=Math.PI
  tickCity(3,1000/32,0)
 })
 const button=await page.evaluate(()=>[$('#walkAct').hidden,$('#walkAct').textContent])
 console.log('door',button)
 assert.ok(!button[0]&&button[1].includes('Войти'))
 await snapshot('street')
 const clock=await page.evaluate(()=>simTime)
 await press();await tick(7,45)
 const opening=await page.evaluate(()=>[current().lots[0].leafOpen,simTime,!!Rooms.active])
 assert.ok(opening[0]>.76&&!opening[2]&&opening[1]===clock,JSON.stringify(opening))
 assert.ok(await page.evaluate(()=>!$('#walkInfo').hidden&&$('#walkInfo').textContent.includes('№ 1')))
 await tick(4,45)
 assert.equal(await page.evaluate(()=>Rooms.active?.g.index),0)
 await tap('#walkReset');await tick(14,40)
 assert.ok(await page.evaluate(()=>!StreetPlay.state.door&&current().lots[0].leafOpen<.01))
 const {visits,warming}=await page.evaluate(async()=>{
  captureTime(false)
  // A neighbouring tile may replace its countryRing while we are inside.
  // Let the background queue finish before measuring the street on exit.
  // Track every room's own disposals even during the warm-up visits.
  async function finishExit(){
   for(let i=0;i<96;i++){
    streetLinks()
    processJob()
    if(activeJob){
     drain(activeJob.iter);activeJob=null
    }else if(jobsQueue.length)await new Promise(resolve=>setTimeout(resolve,25))
    else{
     tickCity(1,1000/30,0)
     if(!activeJob&&!jobsQueue.length)return
    }
   }
   throw Error('Street streaming did not finish')
  }
  const ranges=()=>Array.from(cache.values(),t=>t.range?.geometry.id).join('/')
  const visits=[]
  let warming=0
  for(let cycle=0;cycle<8;cycle++){
   const start=ranges()
   const row=[]
   for(const i of [2,12,14,0]){
    StreetPlay.visit(i);tickCity(6,1000/30,0)
    const r=Rooms.active,kit=r.K,views=r.views
    const sample=[r.k,renderer.info.render.calls,renderer.info.render.triangles,kit.lamps.length]
    const owned=new Set([...Object.values(kit.unit),...views])
    kit.scene.traverse(o=>{
     if(o.name?.startsWith('interior-')){owned.add(o);owned.add(o.geometry);if(!o.material.userData.sharedFinish)owned.add(o.material)}
     if(o.name==='face'||o.name==='tailoring')owned.add(o.geometry)
     if(o.userData?.repaint){owned.add(o.material);owned.add(o.material.map)}
    })
    for(const o of owned)o.addEventListener('dispose',()=>owned.delete(o))
    Rooms.leave()
    if(owned.size)throw Error('Missing dispose on '+[...owned].map(o=>o.name||o.type||o.constructor.name).join('/'))
    tickCity(2,1000/30,0)
    if(views.length||kit.scene.children.length||kit.points.length||kit.ticks.length||kit.solid.length)throw Error('retained floor')
    await finishExit()
    sample.push(renderer.info.memory.geometries,renderer.info.memory.textures)
    row.push(sample)
   }
   // The warm-up condition depends only on terrain identity, never on
   // the counters being tested. Require four consecutive comparable
   // passes and fail if the surrounding districts keep rebuilding.
   if(start!==ranges()){visits.length=0;warming=cycle+1;continue}
   visits.push(row)
   if(visits.length===4)return {visits,warming}
  }
  throw Error('Terrain kept changing during interior memory check')
 })
 const after=await mem()
 console.log('round trips',JSON.stringify({before,warming,visits,after}))
 for(const visitsByPass of visits)assert.deepEqual(visitsByPass.map(q=>q[0]),[24,5,11,1])
 for(let i=2;i<visits.length;i++)for(let j=0;j<visits[i].length;j++){
  // As before, warm the outdoor view at every address once, then
  // compare the same address in each consecutive measured round.
  const a=visits[i-1][j],b=visits[i][j]
  assert.ok(b[4]<=a[4]&&b[5]<=a[5],JSON.stringify({a,b}))
 }
 assert.ok(after.gl===0)
 await page.evaluate(()=>{StreetPlay.visit(1);tickCity(6,1000/30,0)})
 await tap('#walkCam');await snapshot('tower')
 assert.ok(await page.evaluate(()=>{
  const b=$('#roomClose').getBoundingClientRect(),p=$('#roomPanel section').getBoundingClientRect()
  return b.height>25&&b.bottom<=Math.min(innerHeight,p.bottom)&&b.top>=$('#roomContent').getBoundingClientRect().bottom-1
 }))
 await tap('#roomContent button');await tick()
 assert.ok(await page.evaluate(()=>Rooms.active.level===Rooms.active.floors&&Rooms.active.level>10))
 await snapshot('highest')
 await point('talk');await press();await tick()
 assert.ok(await page.evaluate(()=>!$('#walkInfo').hidden))
 // Named destinations are visible on small touchscreens without hover.
 const go=async(level,title)=>{
  await tap('#walkCam')
  const button='#roomContent button:has(b:text-is("'+level+'"))'
  assert.equal(await page.locator(button+' span').textContent(),title)
  await tap(button);await tick(5,40)
  assert.equal(await page.evaluate(()=>Rooms.active?.level),level)
 }
 await go(2,'Галерея')
 await snapshot('gallery')
 await point('sculpture');await press();await tick(9,70)
 assert.equal(await page.evaluate(()=>Rooms.active.K.points.find(o=>o.role==='sculpture').label()),'Остановить скульптуру')
 await snapshot('rings')
 await go(5,'Зимний сад')
 await point('blossom');await press();await tick(12,65)
 const lamp=await page.evaluate(()=>Rooms.active.K.lamps.find(l=>l.light.distance===3.856).light.color)
 assert.ok(lamp.b>lamp.g)
 await snapshot('orchid')
 await go(6,'Кофейня')
 assert.ok(await page.evaluate(()=>Rooms.active.K.points.some(o=>o.role==='coffee')))
 await go(3,'Читальный зал')
 await snapshot('study')
 await tap('#walkLeave');await tick()
 assert.ok(await page.evaluate(()=>!Rooms.active&&!StreetPlay.state&&$('#streetHud').hidden))
 console.log('Verified interiors',mobile?'mobile':'desktop')
},{game,mobile,width:mobile?390:1152,height:mobile?844:648}).catch(e=>{console.error(e.stack);process.exitCode=1})
