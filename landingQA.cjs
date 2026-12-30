// Inspect the real GL scene through all former terrain cutovers and the
// first compression, rebound and static load. No imported game state.
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const [mode='mobile',out,source]=process.argv.slice(2),mobile=mode!=='desktop'
const filming=mode==='--landing',fps=48
const url=source?new URL(source):pathToFileURL(path.resolve('Selene.html'))
url.searchParams.set('hangar','landing')
async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 if(filming)fs.mkdirSync(out)
 else if(out)fs.mkdirSync(out,{recursive:true})
 const viewport=filming?{width:720,height:1280}:mode==='wide'?{width:844,height:390}:mobile?{width:Number(mode)||375,height:812}:{width:1064,height:658}
 const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,400))}})
 const hit=sel=>page.locator(sel).first()[mobile?'tap':'click']({timeout:20000})
 const shot=async label=>{if(out&&!filming)await page.screenshot({path:path.join(out,mode+'-contact-'+label+'.jpg'),quality:92})}
 const layout=()=>page.evaluate(()=>{
  const r=[...document.querySelectorAll('#watchMenu button')].map(b=>b.getBoundingClientRect())
  return r.every((a,i)=>a.height>=36&&a.x>=0&&a.y>=0&&a.right<=innerWidth+1&&a.bottom<=innerHeight+1&&
    r.every((b,j)=>i===j||a.x>=b.right||a.right<=b.x||a.bottom<=b.y||a.y>=b.bottom))
 })
 await page.goto(url.href,{timeout:90000})
 await page.waitForSelector('#watchPlay',{timeout:90000})
 assert.equal(await page.locator('#watchTitle').innerText(),'Касание Луны')
 assert.ok(await layout())
 const budget=await page.evaluate(filming=>{
  const raf=requestAnimationFrame
  window.requestAnimationFrame=f=>f===frame?0:raf(f)
  window.cash=()=>JSON.stringify(Object.values(s.towns).map(t=>[t.id,t.cash,t.xp]))
  const render=Flight3D.render,before=THREE.Scene.prototype.onBeforeRender
  THREE.Scene.prototype.onBeforeRender=function(gl,scene,c,...rest){
   if(c.far===260000){window.lunarScene=this;window.eye=c}
   return before?.call(this,gl,scene,c,...rest)
  }
  window.track=[]
  Flight3D.render=(m,cv,dt)=>{
   const ok=render(m,cv,dt),T=THREE
   if(!flightPage?.approachTick||!window.lunarScene)return ok
   const soil=lunarScene.getObjectByName('Local terrain'),feet=[]
   if(!soil||!soil.visible||!soil.parent.parent.visible||!soil.receiveShadow)throw Error('Lost regolith')
   const g=m.gear
   if(!filming&&g&&g.touching&&(!track.some(r=>r.feet.length)||track.length%4===0||g.settled)){
    lunarScene.traverseVisible(o=>{
     if(o.name!=='Landing foot')return
     const pos=o.getWorldPosition(new T.Vector3())
     const hit=new T.Raycaster(pos,new T.Vector3(0,-1,0)).intersectObject(soil,false)[0]
     const coord=pos.clone().project(eye)
     feet.push({gap:hit?hit.distance-o.geometry.parameters.height/2:99,
      x:coord.x,y:coord.y,stroke:g.pads[feet.length].stroke})
    })
   }
   const gear=g?.pads?.map(o=>o.stroke)||[]
   track.push({t:m.time,h:m.height,soil:soil.id,phase:m.phase,stage:m.stageIdx,burn:m.burn,
    eye:eye.position.toArray(),target:eye.quaternion.toArray(),radar:g?.h??m.height,
    u:Space.instruments(m),travel:gear,g:g?.elapsed||0,feet,loaded:g?.touching||0,first:g?.first||0,
    hit:m.impactSpeed,top:g?.peak,open:m.legsOpen,label:document.querySelector('#watchMeter')?.textContent,
    meter:document.querySelector('#watchMeter')?.getBoundingClientRect().bottom})
   return ok
  }
  window.advance=(h,sec=0)=>{
   for(let i=0;i<45;i++){
    if(!document.getElementById('watchMenu').hidden)break
    const last=track.at(-1)
    if(last&&(sec?last.g>=sec:last.h<=h))break
    const dt=last?.h>2200&&last?.h<5120?1/48:last?.h<3?.058:last?.h<24?.11:.21
    flightPage.approachTick(dt)
   }
   return track.at(-1)
  }
  return cash()
 },filming)
 await shot('ready');await hit('#watchPlay')
 if(filming){
  // Use the game's continuous landing camera and playback clock.
  // Only the display cadence is fixed. Leave the UI out of the GL take.
  const take=[]
  for(let n=0;n<fps*70;n++){
   const frame=await page.evaluate(([n,fps])=>{
    window.cineMS=1000*n/fps
    const cv=document.getElementById('flight3dCanvas'),count=track.length
    flightPage.approachTick(1/fps)
    if(track.length!==count+1||cv.width!==720||cv.height!==1280)throw Error('Capture interrupted')
    return {row:track.at(-1),jpg:cv.toDataURL('image/jpeg',.97).split(',')[1]}
   },[n,fps])
   assert.ok(frame.jpg.length>4000)
   take.push(frame.row)
   fs.writeFileSync(path.join(out,String(n).padStart(5,'0')+'.jpg'),Buffer.from(frame.jpg,'base64'))
   if(n%96===0)console.log(n,frame.row.h.toFixed(2),'m')
   if(frame.row.phase==='landed')break
  }
  const end=take.at(-1)
  assert.ok(take[0].h>8000&&end.phase==='landed'&&end.loaded===4&&end.hit<2)
  assert.ok(take.every(f=>f.soil===end.soil)&&!errors.length)
  fs.writeFileSync(path.join(out,'landing.json'),JSON.stringify({fps,frames:take}))
  console.log(take.length,'frames ·',end.hit.toFixed(3),'m/s ·',end.top.toFixed(4),'m')
  return
 }
 const to=async(h,sec=0)=>{
  let r
  for(let i=0;i<18;i++){
   r=await page.evaluate(a=>advance(...a),[h,sec])
   if(r?.phase==='landed'||(sec?r?.g>=sec:r?.h<=h))return r
  }
  throw Error('Failed to reach '+h+' m, '+sec+' s: '+JSON.stringify(r))
 }
 const first=await to(7480)
 assert.ok(first.h>6800&&first.burn)
 await shot('orbit')
 await hit('#flight3dCanvas');await page.waitForSelector('#watchMenu:not([hidden])')
 assert.equal(await page.locator('#watchTitle').innerText(),'Полёт на паузе')
 await hit('#watchPlay')
 for(const h of [4580,3700,2030,1799,1200,625,87,20,5,.25]){
  const a=await to(h)
  assert.equal(a.soil,first.soil)
  if(h===2030||h===625||h===5||h===.25)await shot(h)
 }
 await to(0,.27);await shot('peak')
 await to(0,.85);await shot('rebound')
 const end=await to(0,20)
 assert.equal(end.phase,'landed')
 assert.ok(end.hit>1&&end.hit<2&&end.loaded===4&&end.g>1)
 await shot('rest')
 assert.equal(await page.locator('#watchPlay').innerText(),'Повторить')
 assert.ok(await layout())
 const history=await page.evaluate(()=>track)
 if(out)fs.writeFileSync(path.join(out,mode+'-contact.json'),JSON.stringify(history))
 assert.ok(history.every(r=>r.soil===first.soil&&r.meter<=viewport.height+1))
 assert.ok(history.some(r=>r.loaded===4&&r.label.includes('см')&&r.u.stroke>.17))
 const deploy=history.filter(r=>r.h>=2220&&r.h<=4850)
 assert.ok(deploy.length>86&&deploy.some(r=>r.open)&&deploy.some(r=>!r.open))
 const jump=Math.max(...deploy.slice(1).map((r,i)=>Math.hypot(...r.eye.map((v,j)=>v-deploy[i].eye[j]))))
 assert.ok(jump<.25,'Deployment camera jump '+jump)
 const observed=history.flatMap(r=>r.feet).filter(o=>o.stroke>0)
 const error=Math.max(...observed.map(o=>Math.abs(o.gap)))
 assert.ok(observed.length>16&&error<.006,'Pad clearance '+error)
 assert.ok(observed.some(f=>Math.abs(f.x)<.96&&Math.abs(f.y)<.94))
 const low=Math.min(...history.filter(r=>r.g>.6&&r.g<1.5).map(r=>r.u.stroke))
 assert.ok(low<end.u.stroke&&end.u.stroke<end.top*.6)
 assert.equal(await page.evaluate(()=>cash()),budget)
 await hit('#watchPlay')
 await page.evaluate(()=>advance(7760))
 await hit('#flight3dCanvas');await hit('#watchFly')
 await page.waitForSelector('#autoBtn')
 const check=await page.evaluate(()=>[flightPage.sandbox,activeMission()?.height,!!activeMission()?.auto,cash()])
 assert.ok(check[0]&&check[1]>6000&&check[2]&&check[3]===budget)
 // The live camera and the manual gear command are separate controls.
 await page.evaluate(()=>{
  const m=activeMission(),s={towns:[testFlightTown]}
  for(let k=0;k<4000&&m.height>18;k++)Space.runFlights(s,.05)
  window.liveTick=()=>{missionFrame(performance.now()+200,.03);syncFlightControls(activeMission())}
  liveTick()
 })
 const pads=page.locator('#flightPads')
 assert.ok(await pads.isVisible())
 assert.equal(await pads.getAttribute('aria-pressed'),'false')
 await shot('panels')
 if(mobile)await hit('#flightPads')
 else await page.keyboard.press('v')
 await page.evaluate(()=>liveTick())
 assert.equal(await pads.getAttribute('aria-pressed'),'true')
 assert.ok(await page.evaluate(()=>activeMission().legsOpen&&Flight3D.gearView()))
 await shot('zoom')
 await page.evaluate(()=>{
  const m=activeMission(),s={towns:[testFlightTown]}
  for(let k=0;k<6000&&(m.gear?.elapsed||0)<.25;k++)Space.runFlights(s,.01)
  liveTick()
 })
 const hud=await page.locator('#sfsMetaTL').innerText()
 assert.match(hud,/Опоры 4\/4/);assert.ok(hud.includes('см')&&hud.includes('м/с²'))
 const fuel=await page.evaluate(()=>[
  document.querySelector('#sfsMetaTR b').textContent,
  document.querySelector('.sfsFuelItem b').textContent])
 assert.equal(parseInt(fuel[0]),parseInt(fuel[1]))
 assert.ok(parseInt(fuel[0])>60)
 await shot('load')
 assert.equal(await page.evaluate(()=>cash()),budget)
 assert.deepEqual(errors,[])
 console.log(mode,'landing',history.length,'frames',end.top.toFixed(4),'m, foot gap',error.toFixed(5),'m, replay and handoff OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
