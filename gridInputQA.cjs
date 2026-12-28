const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs')
const [mode,out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile',id=10025
run(async({page,init,save})=>{
 const shot=async n=>{if(out){fs.mkdirSync(out,{recursive:true});await page.screenshot({path:path.join(out,n+'-'+mode+'.jpg'),quality:94})}}
 const hit=async s=>page.locator(s).first()[mobile?'tap':'click']({timeout:18000})
 const tap=(x,y)=>mobile?page.touchscreen.tap(x,y):page.mouse.click(x,y)
 const frame=async (n=1)=>page.evaluate(n=>{if(flight){flight.t=0;flight.duration=1}tickCity(n)},n)
 await init(id,true,14)
 let sample=await page.evaluate(async()=>{
  document.body.classList.remove('filming')
  const t=cur(),net=E.network(t),pow=E.electricity(t,s),d=current()
  const list=d.lots.flatMap((l,i)=>!t.lots[i][0]&&net.access[i]&&E.serviceFit(t,i)&&l.cell.every(u=>pow.circuit[u.num]==null)?[i]:[]).sort((i,j)=>d.lots[i].v.length()-d.lots[j].v.length())
  const n=list[0]
  if(!await act('build',n,1))throw Error('real build failed '+n)
  window.testLot=n
  panel();setAsideHidden(true);tickCity(3)
  let cost=E.wirePlan(t,s,n).cost
  return {n,cash:t.cash,h:E.stats(t,s).health,cost,wind:pow.winds.length}
 })
 console.log(sample)
 if(mobile){
  assert.equal(await page.locator('nav button:visible').count(),5)
  await hit('#navMore');assert.equal(await page.locator('nav button:visible').count(),11)
 }
 await hit('#powerNav');await frame()
 await shot('network')
 await hit('#gridLocate');await frame(3)
 await shot('offer')
 await hit('#gridApply');await frame()
 const check=()=>page.evaluate(()=>{let a=E.stats(cur(),s);return {served:a.electric.served[testLot],h:a.health,cash:cur().cash,spans:current().gridArt?.spanCount,poles:current().gridArt?.poles,towers:current().gridArt?.towers,stations:current().gridArt?.stations}})
 let done=await check()
 assert.equal(done.served,true);assert.equal(done.cash,sample.cash-sample.cost);assert(done.h>sample.h&&done.spans>0&&done.poles>done.towers&&done.stations>0)
 await hit('[data-mode=cut]');await frame(2)
 const xy=await page.evaluate(()=>{
  const {nodes,grid}=GridDesk.active,f=grid.point[testLot]
  const pick=Object.keys(cur().electric.lines).map(k=>k.split('/').map(Number)).find(a=>a.includes(f))
  return [0,1].map(j=>pick.reduce((sum,i)=>sum+nodes[i][j]/2,0))
 })
 await tap(...xy);await frame()
 await hit('#gridApply');await frame()
 assert.equal((await check()).served,false)
 await hit('[data-mode=tap]');await frame()
 const pos=await page.evaluate(()=>{
  const d=current(),v=surface(d.lots[testLot]._spot||d.lots[testLot].v,.15).applyMatrix4(d.root.matrix).project(cam)
  return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
 })
 await tap(...pos);await frame()
 assert.equal(await page.evaluate(()=>GridDesk.active.lot),sample.n)
 await hit('#gridApply');await frame()
 assert.equal((await check()).served,true)
 await hit('#gdBottom button:first-child');await shot('balance');await hit('dialog .close')
 // Place a new span by picking two actual cadastral nodes, not a building.
 await hit('[data-mode=pair]');await frame(2)
 const manual=await page.evaluate(()=>{
  const a=GridDesk.active,{grid,nodes}=a
  const screen=i=>{
   const [x,y]=nodes[i]
   return document.elementFromPoint(x,y)===cv&&x>28&&x<innerWidth-28&&y>88&&y<innerHeight-70
  }
  for(const i of grid.live)if(screen(i)){
   for(const j of nodes.keys())if(grid.circuit[j]==null&&screen(j)){
    const distance=Math.hypot(nodes[i][0]-nodes[j][0],nodes[i][1]-nodes[j][1])
    if(distance<32||distance>168)continue
    const q=E.wirePlan(cur(),s,[i,j],'pair',grid)
    if(q?.cost&&q.keys.length<=3&&q.keys.length===q.path.length-1)return {i,j,a:nodes[i],b:nodes[j],keys:q.keys,price:q.cost,before:cur().cash}
   }
  }
 })
 assert(manual)
 await tap(...manual.a);await frame();assert.equal(await page.evaluate(()=>GridDesk.active.first),manual.i)
 await tap(...manual.b);await frame();assert.equal(await page.evaluate(()=>GridDesk.active.end),manual.j)
 await shot('manual');await hit('#gridApply');await frame(3)
 const delta=await page.evaluate(q=>({cash:cur().cash,ok:q.keys.every(k=>cur().electric.lines[k])}),manual)
 assert(delta.ok&&delta.cash===manual.before-manual.price)
 console.log('Manual branch',manual.i,manual.j,manual.price)
 await hit('.gdClose');await frame()
 assert.equal(await page.locator('#gridDesk').count(),0)
 await hit('#streetEnter');await frame(6)
 assert(await page.evaluate(()=>!!StreetPlay.state?.ready&&current().pavement.material.opacity>.99))
 await shot('foot')
 assert(await page.evaluate(()=>current().gridArt.batches.some(batch=>batch.transformer.count>0)),'no street transformer')
 if(mobile){
  const cdp=await page.context().newCDPSession(page)
  const pad=await page.locator('#walkPad').boundingBox()
  const x=pad.x+pad.width/2,y=pad.y+pad.height/2,r=pad.width*.342
  const touch=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id:id+1}))})
  const metrics=()=>page.evaluate(()=>{const s=StreetPlay.state;return [s.forward,s.strafe,s.player.yaw,s.speed,s.steer]})
  await touch('touchStart',[x,y]);await frame()
  await touch('touchMove',[x,y-.5*r]);await frame(5);const slow=await metrics()
  await touch('touchStart',[x,y-r],[225,284])
  await touch('touchMove',[x,y-r],[279,279]);await frame(5);const fast=await metrics()
  assert(fast[0]>slow[0]*1.4&&slow[0]>.006);assert(Math.abs(fast[2]-slow[2])>.1)
  await touch('touchCancel');await frame(10)
  assert(Math.abs((await metrics())[0])<.003)
  await page.evaluate(()=>{const s=StreetPlay.state;s.player.x=s.car.x+Math.cos(s.car.yaw)*.201;s.player.z=s.car.z-Math.sin(s.car.yaw)*.201;tickCity(2)})
  await tap(221,324);await frame(28)
  assert(await page.evaluate(()=>!!StreetPlay.state.driving))
  const center=async sel=>{const b=await page.locator(sel).boundingBox();return [b.x+b.width/2,b.y+b.height/2]}
  await touch('touchStart',await center('#driveRight'),await center('#driveForward'));await frame(8)
  const car=await metrics()
  assert(car[4]<-.022&&car[3]>0)
  await touch('touchEnd');await shot('car')
  console.log({slow,fast,car})
 }
 console.log('Grid input OK',mode,done)
},{mobile,width:mobile?390:1360,height:mobile?844:830,game,out}).catch(err=>{console.error(err);process.exitCode=1})
