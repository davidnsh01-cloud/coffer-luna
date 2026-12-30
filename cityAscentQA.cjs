// Live GL frames from the interactive city rehearsal. The camera and
// controls are the game's. Only the outer display clock is stepped.
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const [mode='mobile',out,source]=process.argv.slice(2),mobile=mode!=='desktop'
const filming=mode==='--city-launch',fps=48
const url=source&&source!=='local'?new URL(source):pathToFileURL(path.resolve('Selene.html'))
url.searchParams.set('hangar','launch')
async function check(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:filming?{width:720,height:1280}:mobile?{width:390,height:844}:{width:992,height:590},isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  const hit=selector=>page.locator(selector).first()[mobile?'tap':'click']({timeout:23000})
  if(filming)fs.mkdirSync(out)
  else if(out)fs.mkdirSync(out,{recursive:true})
  const shot=async label=>{if(out&&!filming)await page.screenshot({path:path.join(out,mode+'-launch-'+label+'.jpg'),quality:93})}
  await page.goto(url.href,{timeout:90000})
  await page.waitForSelector('#watchPlay',{timeout:90000})
  await page.waitForFunction(()=>LaunchGround.current?.root?.visible,null,{timeout:45000})
  const start=await page.evaluate(()=>{
   const port=LaunchGround.current
   const raf=requestAnimationFrame
   window.requestAnimationFrame=fn=>fn===frame?0:raf(fn)
   const update=THREE.Scene.prototype.onBeforeRender
   THREE.Scene.prototype.onBeforeRender=function(r,s,c,...rest){
    if(c.far===260000){window.rig=c;window.stageScene=this}
    return update?.call(this,r,s,c,...rest)
   }
   const render=Flight3D.render
   window.budget=()=>JSON.stringify(Object.values(s.towns).map(t=>[t.id,t.cash,t.lots,t.electric,t.roads,t.xp]))
   window.flightLog=[]
   window.atTime=0
   Flight3D.render=(m,cv,dt)=>{
    const ok=render(m,cv,dt)
    if(!ok||!flightPage.approachTick||!window.rig)return ok
    const vehicle=stageScene.getObjectByName('SELENE • Vehicle')
    const globe=stageScene.children.find(o=>o.userData?.isSelene)
    const pos=vehicle.getWorldPosition(new T.Vector3()).project(rig)
    const axis=rig.getWorldDirection(new T.Vector3()),to=globe.position.clone().sub(rig.position)
    const size=Math.min(.999999,globe.scale.x/to.length())
    const limb=axis.clone().applyAxisAngle(new T.Vector3().crossVectors(axis,to).normalize(),axis.angleTo(to)-Math.asin(size)).add(rig.position).project(rig)
    const parts=m.payloadParts.concat(...m.stages.slice(m.stageIdx).map(s=>s.parts))
     const tip=m.fairingOpen?Math.min(...parts.map(p=>p[2])):Space.extent(parts).top
     const top=new T.Vector3(0,(m.comY-tip)*Space.CELL_M,0)
    top.applyQuaternion(vehicle.parent.quaternion).project(rig)
    const y=v=>(1-v.y)*.5
    const place=LaunchGround.current
    flightLog.push({t:m.time,alt:m.height,sub:m.sub,vr:(m.x*m.vx+m.y*m.vy)/Math.hypot(m.x,m.y),k:m.stageIdx,real:atTime,display:dt,y:y(pos),top:y(top),limb:y(limb),
     pitch:-Math.asin(axis.y),size,city:place?.n,visible:globe.visible,gas:m.rcs?.kg,stageScene:stageScene.id})
    return ok
   }
   window.nextBatch=h=>{
    for(let i=0;i<55&&(!flightLog.length||flightLog.at(-1).alt<h);i++){
     const dt=mobileMode?[.051,.062,.089,.043,.077,.112,.051][flightLog.length%7]:.060
     atTime+=dt
     flightPage.approachTick(dt)
     if(!document.querySelector('#watchMenu').hidden)break
    }
    return flightLog.at(-1)?.alt||0
   }
   return {id:port.t.id,site:port.n,buildings:port.t.lots.filter(([k])=>k&&k!==29).length,city:port.links.some(l=>l.tag==='city'),
    streets:port.links.some(l=>l.tag==='streets'),name:port.root.name,cash:budget(),test:port.d.rehearsal!=null,live:cache.get(port.t.id)===port.d}
  })
  await page.evaluate(v=>window.mobileMode=v,mobile)
  console.log('site',start.id,start.site,start.buildings,start.name)
  assert.ok(start.city&&start.streets&&start.buildings>0&&start.site>=0&&start.test&&!start.live)
  await shot('ready');await hit('#watchPlay')
  if(filming){
   // An uninterrupted recording of the public launch link, including
   // its real time warp. Repaint only its two DOM readouts over the GL
   // canvas so the graphics driver can hand us a full frame in one call.
   await page.evaluate(fps=>{
    const source=document.querySelector('#flight3dCanvas')
    const meter=document.querySelector('#watchMeter')
    const frame=document.createElement('canvas'),c=frame.getContext('2d',{alpha:false})
    frame.width=720;frame.height=1280
    window.takeOne=n=>{
     atTime=(n+1)/fps
     window.cineMS=atTime*1000
     flightPage.approachTick(1/fps)
     if(source.width!==720||source.height!==1280||flightLog.length!==n+1)throw Error('Missing launch frame '+n)
     c.drawImage(source,0,0)
     c.fillStyle='#061328df';c.strokeStyle='#d8efff52';c.lineWidth=1.5
     c.beginPath();c.roundRect(143,1090,434,72,26);c.fill();c.stroke()
     c.font='bold 24px "Segoe UI",sans-serif';c.fillStyle='#a5eadf'
     c.textAlign='left';c.fillText(meter.firstChild.textContent,172,1134)
     c.fillStyle='#f8fcff';c.textAlign='right';c.fillText(meter.children[1].textContent,548,1134)
     return [frame.toDataURL('image/jpeg',.967).split(',')[1],!document.querySelector('#watchMenu').hidden]
    }
   },fps)
   for(let n=0;n<fps*135;n++){
    const [data,done]=await page.evaluate(n=>takeOne(n),n)
    assert.ok(data.length>2600)
    fs.writeFileSync(path.join(out,String(n).padStart(5,'0')+'.jpg'),Buffer.from(data,'base64'))
    if(n%(4*fps)===0||done)console.log('Frame',n,await page.evaluate(()=>flightLog.at(-1).alt))
    if(done)break
   }
  }else for(const h of [55,155,720,1750,3550,4000,4750,5400,7500,11500,15000,19500,23800,33500,54500,70500,110000,155000,200000,265000,300000]){
   let altitude=0
   for(let i=0;i<12&&altitude<h;i++)altitude=await page.evaluate(v=>nextBatch(v),h)
   assert.ok(altitude>=h,'Stopped at '+altitude+' expected '+h)
   await shot(h)
  }
  const rows=await page.evaluate(()=>flightLog)
  if(out)fs.writeFileSync(path.join(out,filming?'launch.json':mode+'-city.json'),JSON.stringify(rows))
  assert.ok(rows.length>100&&rows[0].alt<20&&rows.at(-1).alt>=300000)
  assert.deepEqual([...new Set(rows.map(r=>r.stageScene))].length,1)
  assert.ok(rows.some(r=>r.alt>3900&&r.alt<4150&&r.city===start.site))
  assert.ok(rows.at(-1).gas>0&&rows.some(r=>r.alt>190000&&r.alt<210000))
  for(const [lo,hi] of [[0,750],[750,1750],[1750,5900],[5900,23800],[23800,75000],[75000,300000]]){
   const section=rows.filter(r=>r.alt>=lo&&r.alt<hi)
   const delta=(fn,s=1)=>{let best=Infinity,max=0
    for(const r of section){
     const x=s*fn(r)
     best=Math.min(best,x);max=Math.max(max,x-best)
    }
    return +max.toFixed(5)}
   const separation=lo===5900||lo===23800
   assert.ok(section.length>22&&section.every(r=>r.alt<210||r.visible),'Missing globe from '+lo)
   assert.ok(delta(r=>r.y)<(separation?.023:.003),'Vehicle dropped in frame from '+lo)
   if(lo===0)assert.ok(delta(r=>r.top)<.002,'Nose reversed above launch pad')
   else{
    assert.ok(delta(r=>r.size)<.0004,'Planet grew on ascent from '+lo)
    assert.ok(delta(r=>r.limb,-1)<.004,'Horizon rose from '+lo)
    assert.ok(delta(r=>r.limb-r.y,-1)<(separation?.023:.003),'Ground caught up with vehicle from '+lo)
   }
   console.log(lo,hi,section.length,'reverse centre, nose, limb, size, distance',delta(r=>r.y),delta(r=>r.top),delta(r=>r.limb,-1),delta(r=>r.size),delta(r=>r.limb-r.y,-1))
  }
  await page.waitForSelector('#watchMenu:not([hidden])')
  assert.equal(await page.evaluate(()=>budget()),start.cash)
  if(!filming){
   // Jump between the rehearsal links without a reload. Preparation
   // of the second scene must not dispose the first one's city data.
   for(const phase of ['approach','launch']){
    await hit('#watchChange')
    const changed=await page.evaluate(()=>{
     for(let i=0;i<210&&document.querySelector('#watchActions').hidden;i++)flightPage.approachTick(.016)
     return [flightPage.phase,document.querySelector('#watchTitle').textContent]
    })
    assert.deepEqual(changed,[phase,phase==='approach'?'Подлёт к Лунаре':'Старт из города'])
   }
  }
  await hit('#watchPlay')
  await page.evaluate(()=>{flightLog.length=0;nextBatch(6)})
  assert.equal(await page.evaluate(()=>LaunchGround.current?.n),start.site)
  await hit('#flight3dCanvas');await hit('#watchFly')
  await page.waitForSelector('#autoBtn')
  const after=await page.evaluate(()=>[activeMission().homeId,activeMission().launchSite,budget(),flightPage.sandbox,activeMission().height])
  assert.deepEqual(after.slice(0,4),[start.id,start.site,start.cash,true])
  assert.ok(after[4]<50)
  if(!filming){
   const first=await page.evaluate(()=>{
    const m=activeMission(),session={towns:[testFlightTown]}
    while(m.warp===1&&m.time<120)Space.runFlights(session,.05)
    syncFlightControls(m);paintFlightDeck(m,.033)
    return [m.auto,m.warp,m.burn,m.rcs.kg]
   })
   assert.ok(first[0]&&first[1]>1&&!first[2])
   await hit('#autoBtn')
   assert.deepEqual(await page.evaluate(()=>[activeMission().warp,activeMission().auto]),[1,false])
   if(mobile){
    const b=await page.locator('#turnL').boundingBox()
    await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
    await page.mouse.down()
   }else await page.keyboard.down('a')
   const correction=await page.evaluate(()=>{
    const m=activeMission()
    Space.runFlights({towns:[testFlightTown]},.4)
    paintFlightDeck(m,.05)
    return [m.turn,m.wz,m.rcs.kg,m.rcs.flash[2],m.burn]
   })
   if(mobile)await page.mouse.up()
   else await page.keyboard.up('a')
   assert.ok(correction[0]===1&&correction[1]>0&&correction[2]<first[3]&&correction[3]===1&&!correction[4],JSON.stringify(correction))
   assert.equal(await page.evaluate(()=>activeMission().turn),0)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
