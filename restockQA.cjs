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
 await use('#civicLaunch');await cd('trade');await cd('build33');await cd('construct')
 const i=await page.evaluate(()=>+Object.keys(cur().properties)[0])
 if(await page.locator('[data-cd="power"]').count())await cd('power')
 await cd('stock');await cd('manual');await cd('order0');await cd('order1')
 const report=()=>page.evaluate(i=>{
  const f=cur().properties[i],r=Rooms.active
  return {num:f.queue.length,stock:f.stock,boxed:f.boxed,rev:f.crateRev||0,person:r?.parcel?.g,held:r?.K.bundle?.root.visible}
 },i)
 const first=await report()
 assert.equal(first.num,0)
 assert.equal(first.stock[0],0)
 assert.equal(first.boxed[0],6)
 await photo('orders')
 await cd('visit')
 assert.equal(await street(i),i)
 const face=async(role,action=true)=>{
  const spot=await page.evaluate(role=>{
   const r=Rooms.active
   const p=r.K.points.find(v=>v.role===role)
   if(!p)return 'missing '+role
   const z=role==='stock'?p.z+1.14:r.spec.depth-1.36,x=role==='stock'?p.x:0
   Object.assign(r.p,{x,z,yaw:Math.atan2(p.x-x,p.z-z),pitch:role==='stock'?-.27:-.133,forward:0,strafe:0})
   for(let n=0;n<17;n++)StreetPlay.step(.138)
   tickCity(3)
   return [r.target?.role,$('#walkAct').innerText]
  },role)
  console.log('action',spot)
  assert.equal(spot[0],role)
  if(action){
   if(mobile)await use('#walkAct')
   else await page.keyboard.press('e')
   await page.evaluate(()=>{for(let n=0;n<21;n++)StreetPlay.step(.031);tickCity(2)})
  }
 }
 await face('box')
 assert.equal((await report()).person,0)
 await face('box')
 assert.equal((await report()).boxed[0],6)
 assert.ok(!(await report()).held)
 await face('box')
 await face('stock',false);await photo('bringing')
 await page.evaluate(()=>{Rooms.leave();tickCity(3)})
 assert.equal((await report()).boxed[0],6)
 await page.evaluate(i=>{StreetPlay.visit(i)},i)
 assert.equal(await street(i),i)
 await face('box');await face('stock')
 const last=await report()
 console.log('on shelves',last)
 assert.ok(last.num>0&&last.stock[0]===6&&last.boxed[0]===0&&last.boxed[1]===4&&!last.held)
 const replay=await page.evaluate(i=>E.act(s,uid,{id,op:'mayorUnpack',n:i,k:{g:0,rev:0}}),i)
 assert.match(replay,/уже разобрана/)
 await face('box');await face('stock',false);await photo('fruit')
 await face('stock')
 await photo('shelves')
 const z=await report()
 assert.deepEqual(z.stock,[6,4,0,0]);assert.deepEqual(z.boxed,[0,0,0]);assert.equal(z.rev,2)
 console.log('Hands, shelves, return and replay passed',mode,z)
 const counts=()=>page.evaluate(i=>{
  const m=me().mayor,f=cur().properties[i]
  return {wallet:m.wallet,sales:f.sales,bag:E.life.bagSize(m),shared:m.shared||0,left:f.stock[0],taken:f.withdrawn||0}
 },i)
 const a=await counts()
 await face('stock');await cd('personal');await cd('take0')
 const b=await counts()
 assert.deepEqual(b,{...a,bag:a.bag+1,left:a.left-1,taken:1})
 await photo('bag')
 await cd('share')
 const who=page.locator('dialog [data-cd^="give"]').first()
 assert.ok(await who.isVisible())
 assert(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 const names=await page.locator('dialog [data-cd^="give"] strong').allTextContents()
 assert.ok(names.length>=5&&new Set(names.map(n=>n.split(' ').at(-1))).size>=3)
 assert.ok(!/без обеда|В поиске жилья/.test(await page.locator('dialog').textContent()))
 await photo('neighbours')
 await cd('moreGuests')
 assert.notDeepEqual(await page.locator('dialog [data-cd^="give"] strong').allTextContents(),names)
 await cd('priorGuests')
 assert.deepEqual(await page.locator('dialog [data-cd^="give"] strong').allTextContents(),names)
 await use(who)
 assert.deepEqual(await counts(),{...b,shared:1,bag:0})
 assert.equal(await page.evaluate(()=>E.peopleOf(cur()).filter(v=>v.treat?.city===id).length),1)
 await cd('finishGift')
 console.log('Owner used one loaf, no fictitious receipt, neighbour remembered the gift',mode)
},{mobile,out,game}).catch(e=>{console.error(e.stack);process.exitCode=1})
