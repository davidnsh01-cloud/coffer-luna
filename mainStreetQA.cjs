// Disposable high-budget city. Run the production simulation for fuel,
 // occupancy and purchasing, using deterministic local streets throughout.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html',city='125140']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(+city,true,13)
 const shot=async name=>{if(out)await save(mode+'-'+name+'.jpg',1)}
 const hit=async sel=>page.locator(sel)[mobile?'tap':'click']({timeout:4500})
 const cd=k=>hit('dialog [data-cd="'+k+'"]')
 const setup=await page.evaluate(async()=>{
  const ids=window.corner={},t=cur()
  t.cash=2e5;me().mayor.wallet=8e3
  const a=()=>E.stats(t,s),ok=window.order=(op,n,k)=>{
   const msg=E.act(s,uid,{id,op,n,k})
   if(msg)throw Error(JSON.stringify([op,n,k,msg]))
  }
  const wind=t.lots.findIndex(([k])=>k===3)
  while(t.lots[wind][1]<4)ok('build',wind,3)
  for(const k of [34,35,36,37,38,39,33]){
   const pick=E.life.suggest(t,k,a())[0]
   if(!pick)throw Error('No site '+k)
   const i=ids[k]=pick.i
   ok('build',i,k)
   const q=E.wirePlan(t,s,i)
   if(q?.keys.length)ok('feeder',i,'tap')
  }
  for(let n=1;n<=3;n++)for(const k of [34,35])ok('build',ids[k],k)
  t.families.forEach((p,i)=>{t.wallets[i]=40})
  E.advance(s)
  ok('mayorOrder',ids[34],{g:3,mode:'pickup',from:ids[35]})
  ok('mayorOrder',ids[34],{g:3,mode:'unload'})
  for(let j=0;j<2;j++)ok('mayorOrder',ids[34],{g:3,mode:'courier'})
  ok('mayorOrder',ids[33],{g:0,mode:'courier'})
  auto=false;rate=0;setAsideHidden(true);drop(current());district(currentCell)
  zoom=goal=777;dirty=true
  if(dlg.open)dlg.close()
  let d
  for(let j=0;j<90;j++){
   tickCity(1);d=current()
   if(d?.fleet&&d?.buildings&&!d.inProgress&&d.signature===signature(cur()))break
  }
  tickCity(3)
  const lot=d.lots[ids[34]],f=t.properties[ids[34]],station=d.works.find(w=>w.index===ids[34])
  return {ids,city:id,buildings:d.works.filter(w=>Object.values(ids).includes(w.index)).length,queue:f.queue.map(q=>[q.n,q.key]),step:d.step,
   size:d.step*.24*lot._spotSetback,base:station?.base.elements.slice(0,3),street:lot.facePoint?.distanceTo(lot._spot||lot.v),pop:t.pop,
   bay:lot.bay?.depth,drivers:d.fleet.vehicles.filter(v=>v.site===ids[34]).map(v=>[v.guestIdx,v.meta.totalLen,v.driverKey]),candidates:f.queue.map(q=>{const p=d.fleet.people[q.n];return [p?.home,!!d.lots[p?.home]?.carGate,p?.carIdx,p?.retailIdx]})}
 })
 console.log('worksites',setup)
 assert.equal(setup.buildings,7)
 assert.ok(setup.queue.length>0)
 const point=async(k,night=false,zoom=2380)=>page.evaluate(([k,night,zoom])=>{
  const d=current(),i=corner[k],p=d.lots[i],c=p._spot||p.v,f=p.facePoint.clone().sub(c)
  cameraAt(d,c,{angle:.46,tilt:.53,z:zoom,anchor:k===35?.41:.197,night,aim:f})
  tickCity(3)
 },[k,night,zoom])
 for(const k of [34,35,36,39,33,37,38]){
  await point(k,false,mobile?2410:5320)
  await shot('place'+k)
 }
 await point(34,true,mobile?2480:4980);await shot('lights')
 const report=await page.evaluate(()=>{
  captureTime(false)
  const d=current(),i=corner[34],p=d.lots[i],v=d.fleet.vehicles.find(v=>v.site===i)
  const t=cur(),f=t.properties[i],buyer=f.queue[0],client=t.families[buyer.n]
  const fuel=client.vehicle?.fuel
  order('mayorServe',i,buyer.key)
  if(client.vehicle.fuel!==fuel+5)throw Error('Missing sale')
  document.body.classList.remove('filming')
  StreetPlay.open();tickCity(6)
  const l=StreetPlay.state,fields=l.district.fixtures.filter(x=>x.site?.i===i),pumps=fields.filter(x=>x.kind==='dispenser')
  const c=p._spot||p.v,axis=p.facePoint.clone().sub(c).setY(0).normalize(),size=d.step*.24*(p._spotSetback??p.fit)
  const r=V(axis.z,0,-axis.x),yaw=Math.atan2(-axis.x,-axis.z)
  const candidates=[]
  for(let x=-.8;x<=.8;x+=.05)for(let z=.37;z<1;z+=.083){
   const a=c.clone().addScaledVector(r,size*x).addScaledVector(axis,size*z)
   if(!l.district.wheel(a.x,a.z,yaw))continue
   const edge=Math.min(...pumps.map(o=>Math.hypot(a.x-o.x,a.z-o.z)))*StreetUnits.metres
   if(edge>4)continue
   candidates.push({x:a.x,z:a.z,yaw,edge,side:x})
  }
  candidates.sort((a,b)=>Math.abs(a.edge-2.45)-Math.abs(b.edge-2.45))
  const check=p.bay?.slots[0].stall
  const reach=candidates.filter(q=>{
   for(let n=0;n<36;n++){
    const x=q.x+axis.x*n*.033,z=q.z+axis.z*n*.033
    if(!l.district.wheel(x,z,yaw))return false
   }
   return true
  })
  const at=reach.find(q=>q.side>.04&&q.side<.38)||reach[0]
  if(at){l.car=at;l.chassis=DrivePhysics.create(l.district,at);l.driving=true;l.speed=0;l.steer=0;l.ready=true;tickCity(3)}
  return {city:d.c.id,gl:renderer.getContext().getError(),pumpCount:pumps.length,routes:reach.length,fixtures:fields.length,bay:check?.toArray(),clear:check&&l.district.wheel(check.x,check.z,yaw),cash:me().mayor.wallet,litres:me().mayor.fuel,stock:f.stock[3],choice:candidates.length,
   placed:at?.edge,sale:f.sales,slots:!!v,retail:v?.guestIdx}
 })
 console.log('fuel',report);assert.ok(!report.gl&&report.pumpCount>=4&&report.sale===1&&report.routes>0&&report.slots&&report.placed<4)
 await shot('driver')
 await hit('#walkMayor');await cd('car');await cd('fill')
 const after=await page.evaluate(()=>({litres:me().mayor.fuel,cash:me().mayor.wallet,stock:cur().properties[corner[34]].stock[3]}))
 assert.equal(after.litres,report.litres+5);assert.equal(after.cash,report.cash-2);assert.equal(after.stock,report.stock-5)
 console.log('Player at pump',after)
 // Walk up to a physical dispenser. A paused or abandoned order must not
 // move petrol or money. A five-litre cutoff is not a second transaction.
 await hit('dialog .cdHead .close')
 const feet=await page.evaluate(()=>{
  const l=StreetPlay.state,i=corner[34],v=cur().properties[i],buyer=v.queue[0]
  if(!buyer)throw Error('Missing driver')
  l.driving=false;l.transition=null;l.speed=0;l.until=0
  for(const f of l.district.fixtures.filter(f=>f.site?.i===i&&f.kind==='dispenser')){
   for(const metres of [1.78,1.39,2.16])for(const dir of [0,.43,-.43,1.57,-1.57,Math.PI]){
    const a=Math.atan2(f.ux,f.uz)+dir,dist=StreetUnits.local(metres)
    const x=f.x+Math.sin(a)*dist,z=f.z+Math.cos(a)*dist
    if(!l.district.foot(x,z,l.car))continue
    Object.assign(l.player,{x,z,yaw:a+Math.PI,pitch:-.177})
    tickCity(4)
    const handle=MayorDesk.nozzle(l)
    if(!handle||handle.i!==i||$('#walkAct').hidden||!$('#walkAct').textContent.includes('Колонка'))continue
    return {metres,prompt:$('#walkAct').textContent,buyer,litres:cur().families[buyer.n].vehicle.fuel}
   }
  }
 })
 console.log('on foot',feet)
 assert.ok(feet&&feet.metres<2.43)
 await shot('nozzle')
 const serve=async()=>{if(mobile)await hit('#walkAct');else await page.keyboard.press('e');await cd('pump')}
 const stock=()=>page.evaluate(()=>cur().properties[corner[34]].stock[3])
 await serve()
 await page.waitForTimeout(403);await cd('pump')
 assert.equal(await stock(),after.stock)
 assert.equal(await page.locator('[data-cd=pump]').textContent(),'Продолжить')
 await hit('dialog .cdHead .close')
 await serve()
 await page.waitForFunction(()=>document.querySelector('[data-cd="pump"]')?.textContent.startsWith('Принять'),null,{timeout:7000})
 assert.equal(await stock(),after.stock)
 if(out)await page.screenshot({path:require('node:path').join(out,mode+'-meter.jpg'),quality:95})
 await cd('pump')
 const done=await page.evaluate(n=>[cur().properties[corner[34]].sales,cur().families[n].vehicle.fuel,cur().properties[corner[34]].queue.length],feet.buyer.n)
 assert.equal(await stock(),after.stock-5)
 assert.deepEqual(done,[2,feet.litres+5,0])
 console.log('Pump cutoff, cancellation, driver and stock reconciled',done)
},{mobile,width:mobile?390:1280,height:mobile?844:796,game,out}).catch(e=>{console.error(e);process.exitCode=1})
