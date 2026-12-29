const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(125140,true,13)
 const use=async(sel,position)=>{
  const a=typeof sel==='string'?page.locator(sel):sel
  try{await a[mobile?'tap':'click']({timeout:5500,position})}
  catch(error){console.log(String(sel),await page.evaluate(()=>[dlg.open,dlg.innerText.slice(-210),StreetPlay.state?.message,$('#walkRoute').textContent]));throw error}
 }
 const cd=k=>use('dialog [data-cd="'+k+'"]'),back=()=>use('dialog .cdHead button:first-child'),close=()=>use('dialog .cdHead .close')
 const photo=async key=>{
  if(!out)return
  fs.mkdirSync(out,{recursive:true})
  await page.waitForTimeout(275)
  await page.screenshot({path:out+'/'+mode+'-'+key+'.jpg',quality:95})
 }
 const street=async(i=-1)=>page.evaluate(i=>{
  for(let n=0;n<90;n++){
   const l=StreetPlay.state
   if(!l)return 'map'
   if(!l.ready||l.d!==current()||current().inProgress||n%12===0)tickCity(1)
   else StreetPlay.step(.052)
   if(l.ready&&(i===-1||Rooms.active?.g.index===i)&&l.d===current()&&!current().inProgress){
    StreetPlay.step(.18);tickCity(3)
    return i===-1?'ready':Rooms.active?.spec.address
   }
  }
  return StreetPlay.state?.message
 },i)
 await page.evaluate(()=>{document.body.classList.remove('filming');setAsideHidden(true);if(dlg.open)dlg.close();tickCity(3)})
 // Drive from the normal spawn. Seed only the final approach to each
 // destination so the test stays independent of traffic lights and traffic.
 await use('#civicLaunch');await cd('trade');await cd('build33');await cd('construct')
 const i=await page.evaluate(()=>+Object.keys(cur().properties)[0])
 if(await page.locator('[data-cd="power"]').count())await cd('power')
 await cd('stock');await cd('pickup0');assert.equal(await street(),'ready')
 const step=async(n=1)=>page.evaluate(n=>{for(let j=0;j<n;j++)StreetPlay.step(1/48);tickCity(1)},n)
 const press=async(k,n)=>{await page.keyboard.down(k);await step(n);await page.keyboard.up(k)}
 // A mouse click in pointer lock goes to the scene. Use the keyboard
 // action on desktop, and the actual button on phones.
 const board=()=>mobile?use('#walkAct'):page.keyboard.press('e')
 await press('w',52)
 await board();await step(64)
 assert.ok(await page.evaluate(()=>StreetPlay.state.driving))
 await press('w',48);await press('Space',46)
 const path=await page.evaluate(()=>{
  const l=StreetPlay.state,q=MayorDesk.trail(l,l.car),{path,metres}=q||{}
  if(!path)return {district:l.district.roads.length,goal:MayorDesk.task}
  const v=[]
  for(let i=1;i<path.length;i++){
   const p=path[i-1],t=path[i]
   if(p===t)continue
   const r=l.district.roads.some(e=>[p,t].every(b=>segPointDist(e.a.x,e.a.z,e.b.x,e.b.z,b.x,b.z)<.0001))
   if(!r)v.push(i)
  }
  return {metres,count:path.length,v,goal:MayorDesk.task}
 })
 console.log('route',path)
 assert.ok(path.metres>0&&path.count>=2)
 assert.deepEqual(path.v,[])
 await photo('navigate')
 const arrive=async action=>{
  const pos=await page.evaluate(()=>{
   const l=StreetPlay.state,pt=MayorDesk.trail(l,l.car).path.at(-1),e=pt.e
   for(const m of [0,.18,-.18,.47,-.47,.73,-.73]){
    const c={x:pt.x+e.ux*m,z:pt.z+e.uz*m,yaw:Math.atan2(e.ux,e.uz)}
    if(!l.district.wheel(c.x,c.z,c.yaw))continue
    Object.assign(l.car,c);l.speed=0;l.chassis=DrivePhysics.create(l.district,l.car)
    l.mapTime=l.hudAt=-1
    for(let n=0;n<5;n++)StreetPlay.step(.052)
    tickCity(3)
    return {pos:c,off:pt.off,button:$('#walkRoute').textContent}
   }
  })
  console.log(action,pos)
  assert.ok(pos)
  if(mobile)await use('#walkRoute')
  else await page.keyboard.press('y')
  await photo(action);await cd(action)
 }
 await arrive('pickup')
 const before=await page.evaluate(()=>{const p=me().mayor,saved=JSON.parse(localStorage.getItem(key)).players[uid].mayor;return [p.cargo,saved.cargo,p.fuel,p.odometer,saved.fuel]})
 assert.deepEqual(before[0],before[1]);assert.equal(before[0].qty,6)
 assert.ok(before[2]<30&&before[3]>0,JSON.stringify(before))
 assert.equal(before[4],before[2]);assert.equal(Math.round(before[2]*10000)+before[3],300000)
 // Reload an actual serialized offline save and claim a second town.
 const other=await page.evaluate(async()=>{
  StreetPlay.close()
  s=E.migrateWorld(JSON.parse(localStorage.getItem(key)))
  const ok=await send({op:'claim',id:125141,n:0,k:0})
  activate(byId.get(125141));center.copy(currentCell.v);flight=null;zoom=goal=304
  tickCity(2)
  const away=[id,ok,me().ids,me().mayor.cargo,MayorDesk.task,me().mayor.fuel,me().mayor.odometer]
  activate(byId.get(125140));center.copy(currentCell.v);flight=null;zoom=goal=304
  for(let n=0;n<45;n++){tickCity(1);if(current()?.fleet&&!current().inProgress)break}
  StreetPlay.open()
  return away
 })
 console.log('other town',other)
 assert.equal(other[0],125141);assert.ok(other[1]);assert.deepEqual(other[3],before[0])
 assert.equal(other[4].id,125140)
 assert.equal(other[5],before[2]);assert.equal(other[6],before[3])
 assert.equal(await street(),'ready')
 await press('w',52);await board();await step(64)
 assert.ok(await page.evaluate(()=>StreetPlay.state.driving))
 await arrive('unload')
 const shop=await page.evaluate(i=>{
  const f=cur().properties[i]
  return [me().mayor.cargo,f.stock[0],f.queue.length,MayorDesk.task]
 },i)
 console.log('stock',shop)
 assert.ok(!shop[0]&&shop[1]===6&&shop[2]>0&&!shop[3])
},{mobile,out,game}).catch(e=>{console.error(e.stack);process.exitCode=1})
