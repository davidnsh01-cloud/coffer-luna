// Real builds, paid intercity service, controls, projected extents and reload.
// node journeyQA.cjs <out> [desktop|mobile] [city]
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),path=require('node:path')
const [out,device='desktop',town='10026']=process.argv.slice(2),mobile=device==='mobile'
run(async({page,init})=>{
 await init(+town)
 const test=await page.evaluate(async()=>{
  const home=id,a=currentCell,b=a.near.find(c=>c.r===a.r&&c.r>=0)||a.near.find(c=>c.r>=0)
  const error=E.act(s,'qa-neighbour',{id:b.id,op:'claim',k:0})
  if(error)throw Error(error)
  const ready=target=>{
   const t=s.towns[target]
   t.cash=2e6;t.peak=77000
   const net=E.network(t)
   return t.lots.map(([k],i)=>!k&&net.access[i]&&E.serviceFit(t,i)&&!t.sites?.[i]&&!t.fields?.[i]&&!t.zones?.[i]?i:-1).filter(i=>i>=0)
  }
  const [ri,ai]=ready(id),[rj,aj]=ready(b.id)
  for(const [i,k] of [[ri,25],[ai,26]])if(!await act('build',i,k))throw Error('failed to build '+k)
  for(const [i,k] of [[rj,25],[aj,26]]){
   const msg=E.act(s,'qa-neighbour',{op:'build',n:i,k,id:b.id})
   if(msg)throw Error(msg)
  }
  s.pool=300
  if(!await act('freight',b.id,0))throw Error('freight rejected '+$('#note').textContent)
  document.body.classList.remove('filming')
  dlg.close();setAsideHidden(true);flight=null
  const d=district(a),e=district(b)
  for(const tile of [d,e]){
   if(!tile.buildings)buildModels(tile)
   tile.born=tile.bldBorn=0
  }
  const train=Regional.stop(d,ri)?.lines[0],plane=Regional.airport(id)?.field?.lines[0]
  if(!train||!plane)throw Error('missing routes')
  if(train.source!=='cargo'||train.b.id!==b.id||plane.b.id!==b.id)throw Error('bad connection')
  const airport=Regional.airport(id)
  if(!airport.runway)throw Error('missing runway')
  simTime=plane.offset+23;hour=12
  panel();tickCity(3)
  if(!d.routes?.some(m=>m.visible&&m.material.opacity>.86))throw Error('Missing trade route on the map')
  window.qTest={d,e,ri,ai,train,plane,airport,home}
  return {home,peer:b.id,ri,ai,rj,aj,rail:train.uid,air:plane.uid,host:airport.c.id,step:d.step,street:airport.runway.feed.dist,runway:airport.runway.L*2,
   stats:[d,e].map(g=>[g.rail.length,g.airport?.L||0]),
   lines:airways.map(o=>[o.mode,o.service?.source])}
 })
 console.log(JSON.stringify(test))
 const press=el=>mobile?el.tap({timeout:6000}):el.click({timeout:6000})
 const button=title=>page.locator('dialog button').filter({hasText:title}).first()
 const snap=async name=>{
  if(!out)return
  const f=path.join(out,name+'.png')
  await page.screenshot({path:f})
 }
 const land=()=>page.evaluate(()=>{
  if(!flight)throw Error('no flight')
  flight.t=previous-flight.duration
  tickCity(3)
  if(dlg.open)throw Error('menu did not close')
  return {zoom,id,select:currentCell.id}
 })
 await press(page.locator('#mobile'));await snap('menu')
 await press(page.locator('#departures'))
 await snap('service')
 await press(button('Показать взлётную'))
 console.log('overview',await land())
 const strip=await page.evaluate(()=>{
  const {airport}=qTest
  const p=airport.runway
  const ends=[p.point(0,-p.L),p.point(0,p.L)].map(v=>screenPos(globalPoint(airport.c,v)).slice(0,2))
  return {ends,w:innerWidth,h:innerHeight,visible:!!p.root?.visible}
 })
 console.log('strip',strip)
 await snap('strip')
 assert.ok(strip.visible)
 await page.evaluate(()=>{
  const {airport}=qTest
  if(!Departures.pick(district(airport.c),airport.runway.pos))throw Error('picking strip')
 })
 await press(button('К самолёту'))
 console.log('terminal',await land());await snap('gate')
 const radar=await page.evaluate(()=>{
  const v=qTest.airport.runway.radar.getWorldPosition(V()).project(cam)
  const x=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2
  const hidden=Array.from(document.querySelectorAll('nav,#clock,header,#streetGuide,#cityPulse')).some(el=>{
   const r=el.getBoundingClientRect()
   return r.width&&r.height&&x>r.left&&x<r.right&&y>r.top&&y<r.bottom
  })
  return {x,y,hidden,visible:x>8&&x<innerWidth-8&&y>42&&y<innerHeight-58}
 })
 assert(radar.visible&&!radar.hidden,'control tower clipped '+JSON.stringify(radar))
 await page.evaluate(()=>{
  const {airport}=qTest
  Departures.pick(district(airport.c),airport.runway.pos)
 })
 await press(button('Вернуться к регистрации'))
 const checkin=await land();assert.equal(checkin.id,test.home)
 await page.evaluate(()=>{lot(qTest.ri)})
 await press(button('К другой платформе'))
 const other=await land()
 await snap('other')
 assert.equal(other.id,test.peer)
 await page.evaluate(()=>{
  const {train}=qTest
  simTime=train.offset+train.period/2+3;rate=0
  lot(train.b.i)
 })
 await press(button('Следовать за поездом'))
 await land()
 const platform=await page.evaluate(()=>{
  const {train}=qTest
  // The train is waiting. The camera can still turn toward the open
  // side of the station at a bounded rate, avoiding the ticket hall.
  let spin=0
  for(let i=0;i<122;i++){
   const b=bearing
   Departures.update(.05);camera()
   spin=Math.max(spin,Math.abs(bearing-b)/.05)
  }
  tickCity(3)
  const leg=train.parts.at(-1)
  const d=district(leg.c),r=d.rail.find(q=>q.leg.line.uid===train.uid)
  if(!d.routes?.length||d.routes.some(m=>m.visible||m.material.opacity>.002))
   throw Error('Trade route painted through the station at street level')
  const c=r.coaches.filter(p=>p.visible)
  const projected=c.map(p=>screenPos(globalPoint(d.c,p.position)))
  return {count:c.length,span:projected.length===2?Math.hypot(projected[0][0]-projected[1][0],projected[0][1]-projected[1][1]):0,
   label:Departures.caption(),spin,z:zoom}
 })
 console.log('stop',platform)
 assert.equal(platform.count,2)
 assert.ok(platform.label.includes('Посадка')&&platform.span>28&&platform.spin<.62)
 await snap('arrival')
 const bore=await page.evaluate(()=>{
  const {train}=qTest,hold=simTime,old=bearing
  const origin=train.offset+train.period*.5
  let longest=0,best
  for(let j=1;j<240;j++){
   const now=origin+train.period*.5*j/240
   const leg=train.parts.find(k=>k.hi>Regional.phase(train,now).fraction*train.length)||train.parts.at(-1)
   const d=district(leg.c),r=d.rail.find(q=>q.leg.line.uid===train.uid),s=Railway.ride(r,now).s
   for(const z of r.tunnels){
    const depth=Math.min(s-z.a,z.b-s)
    if(depth>longest){longest=depth;best=now}
   }
  }
  if(longest<.7)return null
  window.returnToPlatform=()=>{simTime=hold;bearing=old;for(let i=0;i<12;i++)Departures.update(.05);tickCity(4)}
  simTime=best
  for(let i=0;i<22;i++){Departures.update(.05);camera()}
  tickCity(6)
  const path=document.querySelector('#tunnelGuide')
  if(!path||path.style.display==='none')throw Error('missing tunnel guide')
  const p=path.lastChild.firstChild.getBoundingClientRect()
  return {x:p.x+p.width/2,y:p.y+p.height/2,w:innerWidth,h:innerHeight,
   length:path.querySelector('path').getTotalLength(),opacity:+path.style.opacity,text:Departures.caption()}
 })
 if(bore){
  console.log('bore',bore)
  assert.ok(bore.opacity>.9&&bore.length>22&&Math.abs(bore.x-bore.w/2)<12&&Math.abs(bore.y-bore.h/2)<16)
  await snap('tunnel')
  await page.evaluate(()=>returnToPlatform())
 }
 const journey=await page.evaluate(()=>{
  const {train,home}=qTest
  const start=simTime,station=train.b
  tickCity(3)
  if(simTime!==start)throw Error('pause ignored')
  let worst=0,seen=new Set(),missing=0
  for(let j=0;j<52;j++){
   simTime=train.offset+train.period*.5+3+train.period*.5*j/51
   // Sample the entire trip and allow the follow camera to catch up.
   for(let i=0;i<5;i++)Departures.update(.052)
   tickCity(1)
   if(j===0||j===51)tickCity(2)
   const time=Regional.time()
   const leg=train.parts.find(k=>k.hi>Regional.phase(train,time).fraction*train.length)||train.parts.at(-1)
   const d=district(leg.c),r=d.rail.find(z=>z.leg.line.uid===train.uid)
   const ride=Railway.ride(r,time),pos=globalPoint(d.c,Railway.lane(r,ride.s,ride.dir))
   seen.add(id)
   worst=Math.max(worst,R*center.angleTo(pos))
   if(!r.root?.visible||!d.root.visible)missing++
  }
  return {worst,seen:[...seen],missing,id,home}
 })
 console.log('journey',journey)
 await snap('home')
 assert.equal(journey.id,test.home)
 assert.ok(journey.worst<.18&&!journey.missing)
 await page.keyboard.press('Escape')
 assert.ok(await page.evaluate(()=>{
  const overlay=document.querySelector('#tunnelGuide')
  return !Departures.caption()&&!document.body.classList.contains('trainRide')&&(!overlay||!overlay.getClientRects().length)
 }))
 // Advance public service availability while the panel is already open.
 // The closure and removal below are transient server state, not saved edits.
 const refresh=await page.evaluate(()=>{
  const {ri,ai,home,plane}=qTest,t=s.towns[home],peer=s.towns[plane.b.id]
  const open=()=>{
   panel()
   document.getElementById('departures').click()
  }
  const present=text=>Array.from(dlg.querySelectorAll('button')).find(b=>b.textContent.includes(text))
  const update=()=>{Regional.sync();Departures.update(.02)}
  open()
  if(!present('Следовать за поездом')||!present('К аэропорту назначения'))throw Error('regular service missing')
  const lost=present('К аэропорту назначения')
  peer.lots[plane.b.i]=[0,0];Regional.sync()
  // A click can arrive just after the new state but before the next frame.
  lost.click()
  if(!dlg.open||present('К аэропорту назначения'))throw Error('stale airport controls')
  t.business??={}
  t.business[ri]={until:t.day+2};t.business[ai]={until:t.day+2}
  update()
  if(present('Следовать за поездом')||!dlg.innerText.includes('Временно закрыто'))throw Error('closures not shown')
  t.business[ri].until=t.day;t.business[ai].until=t.day
  update()
  if(!present('Следовать за поездом'))throw Error('missing reopened service')
  present('Следовать за поездом').click()
  if(dlg.open||!document.body.classList.contains('trainRide'))throw Error('lost reopened train')
  t.lots[ri]=[0,0]
  update()
  if(Departures.caption()||document.body.classList.contains('trainRide'))throw Error('following deleted line')
  return Regional.lines.map(l=>l.uid)
 })
 assert(!refresh.includes(test.rail)&&!refresh.includes(test.air))
 await page.reload()
 await page.waitForSelector('nav svg',{state:'attached',timeout:55000})
 const restored=await page.evaluate(home=>{
  const q=Regional.info({c:{id:home}})
  if(!q)throw Error('lost services after reload')
  const d=district(byId.get(home))
  const site=Regional.airport(home)
  if(!site?.runway)throw Error('lost airport')
  return {links:Regional.lines.map(l=>l.uid),cash:s.towns[home].cash,field:site.runway.L*2,host:site.c.id,rail:d.rail.length}
 },test.home)
 console.log('reload',restored)
 assert.ok(restored.links.includes(test.rail)&&restored.links.includes(test.air)&&restored.rail)
 assert.equal(restored.host,test.host)
 assert.equal(restored.field,test.runway)
 for(const [x,y] of strip.ends)assert.ok(x>=8&&x<strip.w-8&&y>=56&&y<strip.h-58,'ends clipped')
},{out,mobile}).catch(e=>{console.error(e);process.exitCode=1})
