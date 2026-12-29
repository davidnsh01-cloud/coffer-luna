// Leave the trading post open across paydays. An unlocked flight and
// delivered goods must be visible without closing and reopening the book.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(47084)
 await page.evaluate(()=>{document.body.classList.remove('filming');setAsideHidden(true);panel()})
 const use=o=>o[mobile?'tap':'click']({timeout:12000})
 const select=r=>use(page.getByRole('dialog').getByRole('button',{name:r}).first())
 const read=()=>page.locator('dialog[open]').innerText()
 const shot=async label=>{
  const panel=await page.locator('dialog[open]').evaluate(el=>{
   const {left,right}=el.getBoundingClientRect()
   return [left>=-1&&right<=innerWidth+1,el.scrollWidth<=el.clientWidth+1]
  })
  assert.deepEqual(panel,[true,true],label)
  if(out){fs.mkdirSync(out,{recursive:true});await page.screenshot({path:path.join(out,mode+'-trade-'+label+'.jpg'),quality:91})}
 }
 const step=async()=>{
  const d=await page.evaluate(async()=>{
   const start=cur().day
   if(!await send({op:'tick',id}))throw Error('day rejected')
   panel()
   return [start,cur().day,cur().cash]
  })
  assert.equal(d[1],d[0]+1)
  assert.ok((await read()).includes(d[2]+' ◈'),'Cash stale at day '+d[1])
 }
 const open=page.getByRole('button',{name:'Торговля',exact:true}).first()
 if(!await open.isVisible())await use(page.locator('#navMore'))
 await use(page.getByRole('button',{name:'Торговля',exact:true}).first())
 await select(/Лео/)
 await select(/Отправить 20/)
 await select(/Включить помощь/)
 assert.match(await read(),/1 *\/ *3/)
 await step()
 assert.match(await read(),/2 *\/ *3/)
 await step()
 assert.match(await read(),/Авиалиния открыта/)
 await select(/Отключить ежедневную помощь/)
 await shot('offer')
 const state=()=>page.evaluate(()=>{
  const a=cur(),b=s.towns[s.players.npc0.ids[0]]
  return {cash:a.cash,stock:a.goods[0],seller:b.cash,day:a.day,goods:b.goods[0],cost:E.quote(b,0)*5,orders:a.inbound||[]}
 })
 const before=await state()
 await select(/Зерно/)
 const after=await state()
 assert.equal(before.cash-after.cash,before.cost)
 assert.equal(after.seller-before.seller,before.cost)
 assert.equal(after.stock,before.stock)
 assert.equal(before.goods-after.goods,5)
 assert.equal(after.orders.length,1)
 assert.equal(after.orders[0].due,after.day+1)
 assert.match(await read(),/В пути/)
 await shot('sent')
 await select(/Все партнёры/)
 assert.match(await read(),/В пути/)
 await step()
 const arrived=await state()
 assert.equal(arrived.orders.length,0)
 assert.equal(arrived.stock,before.stock+5)
 assert.doesNotMatch(await read(),/В пути/)
 assert.equal(await page.locator('dialog .goods strong').first().innerText(),String(arrived.stock))
 await shot('arrived')
 await select(/Лео/)
 await page.keyboard.press('Escape')
 await page.waitForSelector('dialog[open]',{state:'hidden'})
 assert(await page.evaluate(async()=>await send({op:'tick',id})&&!dlg.open))
 console.log('Partner open across two days, one air delivery, dialog stayed closed',mode,before.stock,arrived.stock)
},{mobile,game}).catch(e=>{console.error(e);process.exitCode=1})
