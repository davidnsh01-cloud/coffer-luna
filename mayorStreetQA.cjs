// Real notebook controls, actual funds and stock. The shop runs in the same
// isolated Chrome context as the street, never against a user's profile.
const run=require('./transitHarness.cjs'), assert=require('node:assert/strict'),fs=require('node:fs')
const [mode='desktop',out,game='Selene.html',stage='all']=process.argv.slice(2)
const mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(125140,false,13)
 const say=(k,...v)=>console.log(k,...v)
 const use=async s=>{
  const el=page.locator(s)
  try{if(mobile)await el.tap({timeout:4000});else await el.click({timeout:4000})}
  catch(e){say('State at '+s,await page.evaluate(()=>[dlg?.open,dlg?.innerText.slice(0,390)]));throw e}
 }
 const cd=k=>use('dialog [data-cd="'+k+'"]')
 const photo=async name=>{
  if(!out)return
  fs.mkdirSync(out,{recursive:true})
  await page.waitForTimeout(230)
  await page.screenshot({path:out+'/'+mode+'-'+name+'.jpg',quality:94})
 }
 const frame=async(n=1)=>page.evaluate(n=>tickCity(n),n)
 const ready=async()=>page.evaluate(()=>{
  let d
  for(let n=0;n<65;n++){
   tickCity(1)
   d=current()
   if(d?.fleet&&d?.buildings&&!d.inProgress&&d.signature===signature(cur())){tickCity(2);return true}
  }
  return !!(d?.fleet&&d?.buildings&&!d.inProgress)
 })
 const goInside=async i=>page.evaluate(i=>{
  if(!StreetPlay.state)StreetPlay.visit(i)
  else if(!Rooms.active)StreetPlay.state.address=i
  for(let n=0;n<80;n++){
   if(!StreetPlay.state?.ready)tickCity(1)
   else StreetPlay.step(.055)
   if(Rooms.active)break
  }
  const r=Rooms.active
  return r?[r.g.index,r.spec.style,r.spec.custom?.items.length]:StreetPlay.state?.message
 },i)
 await page.evaluate(()=>{document.body.classList.remove('filming');setAsideHidden(true);if(dlg.open)dlg.close();tickCity(1);window.report=()=>({wallet:me().mayor.wallet,city:id,stock:Object.values(cur().properties).map(f=>[f.kind,f.stock,f.queue?.length,f.sales]),txt:dlg.querySelector('.warning')?.innerText})})
 await photo('entry')
 await use('#civicLaunch');await photo('welcome')
 await cd('accept')
 say('profile',await page.evaluate(()=>report()))
 assert.equal(await page.evaluate(()=>me().mayor.wallet),56)
 await photo('main')
 await cd('pipe');await photo('services')
 await cd('service2')
 await photo('pipes')
 assert.equal(await page.evaluate(()=>$('#civicTitle').innerText),'Подземные сети')
 await cd('trade');await cd('build33');await photo('sites');await cd('construct')
 const i=await page.evaluate(()=>Number(Object.keys(cur().properties)[0]))
 await photo('shop')
 assert.ok(i>=0)
 if(await page.locator('[data-cd="power"]').count())await cd('power')
 await cd('stock');await cd('order0');await cd('order1')
 await photo('stock')
 const first=await page.evaluate(i=>cur().properties[i].queue[0],i)
 say('orders',i,first,await page.evaluate(()=>report()))
 assert.ok(first)
 await cd('cashier');await photo('cashier');await cd('serve')
 assert.equal(await page.evaluate(i=>cur().properties[i].sales,i),1)
 await use('dialog .cdHead button:first-child')
 await cd('design');await photo('designer')
 await cd('lamp');await use('[data-cell="0-4"]')
 await cd('tab1');await use('[data-cell="2-2"]')
 await cd('apply')
 assert.equal(await page.evaluate(i=>cur().properties[i].plan.items.length,i),4)
 say('saved',await page.evaluate(()=>report()))
 if(stage==='ui')return
 await use('dialog .cdHead .close')
 assert.ok(await ready())
 say('newModel',await page.evaluate(i=>{
  const d=current(),p=d.lots[i],w=d.works.find(w=>w.index===i)
  if(!w)return ['no work',p.k]
  let front=V(0,0,1).transformDirection(w.base).transformDirection(d.root.matrix)
  center.copy(globalPoint(d.c,p.v));right.crossVectors(center,front).normalize()
  previousNormal.copy(center);lastBearing=bearing;directorTilt=.12
  directorAnchor=surface(p.v,.12).applyMatrix4(d.root.matrix)
  zoom=goal=2010;d.born=d.bldBorn=0;tickCity(2)
  return [p.k,w.model.parts.length,!!p.entryPlan,!!d.fleet,cur().properties[i].plan]
 },i))
 if(out)await save(mode+'-front.jpg')
 await page.evaluate(()=>{directorAnchor=null;directorTilt=0;tickCity(1)})
 const shop=await goInside(i)
 say('inside',shop);assert.equal(shop[0],i)
 await frame(1);await photo('inside')
 const line=await page.evaluate(()=>{
  const r=Rooms.active,K=r.K,x=r.p
  const result={initial:{x:x.x,z:x.z},reg:K.points.filter(p=>p.role==='till').map(p=>[p.x,p.z,p.role]),show:!!K.line,s:r.spec.powered}
  Object.assign(x,{x:1.63,z:.916,pitch:-.13,yaw:Math.PI*.67})
  let dx=K.line?.x,dz=K.line?.z
  for(let n=0;n<350&&!K.line?.waiting;n++){
   StreetPlay.step(.05)
   K.update(.05,.8)
  }
  return {...result,after:[K.line?.x,K.line?.z,K.line?.waiting,K.line?.person?.identity]}
 })
 say('visit',line)
 await frame(1);await photo('client')
 assert.ok(line.after[2])
 const check=await page.evaluate(async i=>{
  const r=Rooms.active,b=cur().properties[i],q=b.queue[0],old=cur().wallets[q.n]??(12+q.n%9),qty=b.stock[q.g]
  await MayorDesk.ring(i)
  return {orders:b.sales,qty:qty-b.stock[q.g],spend:old-cur().wallets[q.n],bill:q.bill}
 },i)
 say('ring',check)
 assert.equal(check.orders,2);assert.equal(check.qty,1);assert.equal(check.spend,check.bill)
 await page.evaluate(()=>{Rooms.leave();StreetPlay.close();tickCity(2)})
 const j=await page.evaluate(()=>cur().lots.findIndex(v=>v[0]===18))
 const bakery=await goInside(j)
 say('bakery',bakery);assert.equal(bakery[0],j)
 await frame(2);await use('#walkMayor')
 await cd('jobs');await cd('work'+j);await photo('job')
 for(let j=0;j<4;j++)await cd('step'+j)
 await cd('finished')
 assert.equal(await page.evaluate(()=>me().mayor.shifts),1)
 await page.evaluate(()=>{Rooms.leave();StreetPlay.close();tickCity(2)})
 say('passed',mode)
},{mobile,width:mobile?390:1280,height:mobile?844:768,out,game}).catch(e=>{console.error(e);process.exitCode=1})
