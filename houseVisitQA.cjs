// A desktop owner and a touch visitor on an isolated loopback server.
// Test the rendered apartment, not just the serialized plan.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core')
const {once}=require('node:events'),net=require('node:net'),{spawn}=require('node:child_process'),assert=require('node:assert/strict')
const town=125140,errors=[],out=process.argv[2]
let browser,server
async function localWorld(){
 const probe=net.createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening')
 const {port}=probe.address();await new Promise(ok=>probe.close(ok))
 fs.mkdirSync('.qa',{recursive:true})
 const dir=fs.mkdtempSync(path.resolve('.qa','house-'))
 for(const src of ['src','Selene.html','economy.js','neighbors.json','server.cjs'])fs.cpSync(src,path.join(dir,src),{recursive:true})
 server=spawn(process.execPath,['server.cjs'],{cwd:dir,windowsHide:true,env:{...process.env,HOST:'127.0.0.1',PORT:String(port)}})
 return await new Promise((ok,no)=>{
  const timer=setTimeout(()=>no(Error('Test server was silent')),35000)
  server.stdout.once('data',buf=>{
   clearTimeout(timer)
   const url=String(buf).trim().split(' ').at(-1)
   if(!url.startsWith('http://127.0.0.1:'+port+'/session/'))return no(Error('Expected isolated server'))
   ok(url)
  })
  server.once('exit',()=>{clearTimeout(timer);no(Error('Test server closed'))})
 })
}
async function client(link,touch){
 const page=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:touch?{width:393,height:852}:{width:1024,height:730}})
 page.on('pageerror',e=>errors.push(e.message.slice(0,130)))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))})
 await page.addInitScript(()=>{localStorage.setItem('cw-sound-mute','1');localStorage.setItem('cw-onboard-done','1')})
 await page.goto(link)
 await page.waitForSelector('nav svg',{timeout:85000,state:'attached'})
 await page.waitForFunction(()=>!lock)
 const init=await page.evaluate(async({town,touch})=>{
  if(!online||!await send({op:'claim',id:touch?town+1:town}))return false
  if(dlg.open)dlg.close()
  activate(byId.get(town));center.copy(currentCell.v);flight=null;zoom=goal=419;dirty=true;setAsideHidden(true)
  return true
 },{town,touch})
 assert(init)
 await page.waitForFunction(town=>id===town&&current()?.c.id===town&&current().buildings&&!current().inProgress&&!!current().fleet,town,{timeout:65000})
 return page
}
;(async()=>{
 const link=await localWorld()
 browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const owner=await client(link,false)
 const guest=await client(link,true)
 owner.on('response',async r=>{
  if(!r.url().endsWith('/sync'))return
  try{
   const op=r.request().postDataJSON()?.x?.op
   if(op==='mayorShare'||op==='counterSale'){
    const state=await r.json()
    console.log('Visitor action',op,state.error||'ok')
   }
  }catch{}
 })
 const change=async(mode,i)=>{
  await owner.waitForFunction(()=>!lock)
  const r=await owner.evaluate(async({mode,i})=>{
   const t=cur()
   if(mode==='build'){
    const lot=E.life.suggest(t,39,E.stats(t,s))[0].i
    return {ok:await send({op:'build',n:lot,k:39,id}),lot}
   }
   const prop=t.properties[i],plan=structuredClone(prop.plan)
   plan.items.push([2,1,0,'seat'])
   return {ok:await send({op:'mayorPlan',n:i,k:{rev:prop.rev,plan},id}),plan}
  },{mode,i})
  assert.ok(r.ok)
  return r
 }
 const {lot}=await change('build')
 await guest.bringToFront()
 await guest.waitForFunction(i=>cur().properties?.[i]?.kind===39&&current()?.lots[i]?.k===39&&current().works?.some(v=>v.index===i),lot,{timeout:55000})
 await guest.evaluate(i=>StreetPlay.visit(i),lot)
 await guest.waitForFunction(i=>Rooms.active?.g.index===i&&Rooms.active.planRevision===1,lot,{timeout:49000})
 const before=await guest.evaluate(i=>{
  const r=Rooms.active,q=r.spec.custom,u=PlotBook.unit
  const x=(2.5-q.w/2)*u,z=(q.h/2-1.5)*u
  if(!Rooms.canStand(r,x,z))throw Error('New seat needs a clear cell')
  Object.assign(r.p,{x,z})
  return [cur().properties[i].owner!==uid,online,presence.length,r.g.k,r.K.solid.length]
 },lot)
 assert.deepEqual(before.slice(0,4),[true,true,2,39])
 const edit=await change('seat',lot)
 await guest.waitForFunction(i=>cur().properties?.[i]?.rev===2,lot,{timeout:31000})
 await guest.waitForFunction(()=>Rooms.active?.planRevision===2,null,{timeout:9000})
 const after=await guest.evaluate(i=>{
  const r=Rooms.active,p=r.p,q=r.spec.custom
  return {plan:q,address:r.g.index,valid:Rooms.canStand(r,p.x,p.z),solids:r.K.solid.length,revision:r.planRevision,door:Math.abs(p.x)<.04}
 },lot)
 assert.deepEqual(await guest.evaluate(()=>[Rooms.active.spec.main,document.querySelector('#walkMayor').textContent.trim()]),['В гостях','В гостях'])
 assert.equal(after.address,lot);assert.deepEqual(after.plan,edit.plan)
 assert.ok(after.valid&&after.door&&after.solids>before[4])
 if(out){fs.mkdirSync(out,{recursive:true});await guest.screenshot({path:path.join(out,'guest.jpg'),quality:95})}
 await guest.evaluate(()=>Rooms.leave())
 await guest.waitForFunction(i=>!Rooms.active&&StreetPlay.state?.ready&&StreetPlay.state.d===current()&&!current().pendingWires&&current().lots[i]?.k===39,lot,{timeout:43000})
 // The other player owns a shop in the neighbouring city. Buy from its
 // physical till, verify both ledgers, then take the bread back home.
 const move=async(page,at)=>{
  await page.bringToFront()
  await page.evaluate(at=>{
   if(dlg.open)dlg.close()
   if(StreetPlay.state)StreetPlay.close()
   activate(byId.get(at));center.copy(currentCell.v);bearing=0;flight=null;zoom=goal=521;dirty=true;setAsideHidden(true)
  },at)
  await page.waitForFunction(a=>id===a&&current()?.c.id===a&&current().buildings&&!current().inProgress&&current().fleet,at,{timeout:57000})
 }
 await move(guest,town+1)
 const retailer=await guest.evaluate(async()=>{
  const go=async(op,n,k)=>{
   while(lock)await new Promise(requestAnimationFrame)
   if(!await send({op,n,k,id}))throw Error('Cannot '+op+' in shop')
  }
  const i=E.life.suggest(cur(),33,E.stats(cur(),s))[0].i
  await go('build',i,33)
  if(E.wirePlan(cur(),s,i)?.keys.length)await go('feeder',i,'tap')
  await go('mayorOrder',i,{g:0,mode:'courier'})
  const f=cur().properties[i]
  return {i,stock:f.stock[0],price:f.price[0],cash:me().mayor.wallet}
 })
 assert.equal(retailer.stock,6)
 await move(owner,town+1)
 await owner.waitForFunction(i=>cur().properties?.[i]?.stock?.[0]===6&&current()?.lots[i]?.k===33,retailer.i,{timeout:45000})
 const money=await owner.evaluate(i=>{StreetPlay.visit(i);return me().mayor.wallet},retailer.i)
 await owner.waitForFunction(i=>Rooms.active?.g.index===i,retailer.i,{timeout:44000})
 const prompt=await owner.evaluate(()=>{
  const r=Rooms.active
  for(const item of r.K.points.filter(v=>v.role==='till'||v.role==='stock')){
   for(const dx of [.87,1,1.24,1.53])for(let a=0;a<16;a++){
    const yaw=Math.PI*a/8,x=item.x-dx*Math.sin(yaw),z=item.z-dx*Math.cos(yaw)
    if(!Rooms.canStand(r,x,z))continue
    Object.assign(r.p,{x,z,yaw})
    if(Rooms.nearby(r)===item)return item.label()
   }
  }
 })
 assert.equal(prompt,'Купить продукты')
 await owner.keyboard.press('e')
 const card=key=>owner.locator('dialog [data-cd="'+key+'"]')
 await card('take0').waitFor({timeout:5900})
 if(out)await owner.screenshot({path:path.join(out,'guest-shop.jpg'),quality:93})
 await owner.waitForFunction(()=>!lock)
 await card('take0').click()
 await owner.waitForFunction(()=>me().mayor.bag?.[0]===1,null,{timeout:8900}).catch(async e=>{
  console.log('Sale state',await owner.evaluate(()=>[id,cur().day,me().mayor.wallet,dlg.querySelector('.cdHint')?.textContent,!!dlg.open,!!lock]))
  throw e
 })
 assert.equal(await owner.evaluate(()=>me().mayor.wallet),money-retailer.price)
 await guest.waitForFunction(i=>cur().properties?.[i]?.sales===1,retailer.i,{timeout:17800})
 const balances=await guest.evaluate(i=>{
  const f=cur().properties[i];return [f.stock[0],f.receipts[0][1],me().mayor.wallet]
 },retailer.i)
 assert.deepEqual(balances,[5,-1,retailer.cash+retailer.price])
 await move(owner,town)
 await owner.locator('#civicLaunch').click()
 await card('bag').click()
 await owner.waitForFunction(()=>!lock)
 if(out)await owner.screenshot({path:path.join(out,'sharing.jpg'),quality:92})
 await owner.locator('dialog [data-cd^="give"]').first().click()
 await owner.waitForFunction(()=>me().mayor.shared===1,null,{timeout:12000}).catch(async e=>{
  console.log('Gift state',await owner.evaluate(()=>[id,cur().day,me().mayor.bag,dlg.querySelector('.warning')?.textContent,dlg.querySelector('h2')?.textContent,!!dlg.open,!!lock]))
  throw e
 })
 assert.equal(await owner.evaluate(()=>E.peopleOf(cur()).filter(p=>p.treat?.g===0).length),1)
 console.log('Visitor paid at register, both wallets and stock reconciled, neighbour received bread')
 assert.deepEqual(errors,[])
 console.log('Two browsers on local host · visible house, guest entry, chair moved under visitor, safe refresh, return to street',{lot,revision:after.revision,solids:after.solids})
})().catch(e=>{console.error(e.name,e.message.split('http:')[0],errors);process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close()
 if(server&&server.exitCode===null){const exit=once(server,'exit');server.kill();await exit}
})
