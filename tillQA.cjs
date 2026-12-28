const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const [mode='desktop',out]=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(125140)
 const press=async s=>page.locator(s)[mobile?'tap':'click']({timeout:8000})
 const use=k=>press('dialog [data-cd="'+k+'"]')
 const save=async name=>{
  if(!out)return
  fs.mkdirSync(out,{recursive:true})
  await page.waitForTimeout(235)
  await page.screenshot({path:out+'/'+mode+'-'+name+'.jpg',quality:94})
 }
 const shop=await page.evaluate(async()=>{
  const t=cur()
  document.body.classList.remove('filming')
  if(dlg.open)dlg.close()
  me().mayor.wallet=450
  const i=E.life.suggest(t,33,E.stats(t,s))[0].i
  if(!await act('build',i,33)||!await act('build',i,33))throw Error('shop')
  if(!E.stats(t,s).electric.served[i])await act('feeder',i,'tap')
  setAsideHidden(true);tickCity(5)
  MayorDesk.property(i)
  return i
 })
 await use('auto')
 await use('stock')
 await use('repeat0');await use('repeat1')
 await save('orders')
 const result=await page.evaluate(i=>{
  dlg.close()
  const f=cur().properties[i],m=me().mayor,begin=m.wallet
  for(let j=0;j<8;j++)E.advance(s)
  setAsideHidden(true);tickCity(4)
  MayorDesk.property(i)
  return [f.repeat,f.sales,f.gross-f.cost-Math.floor(f.gross/8),m.wallet-begin]
 },shop)
 assert.equal(result[0],3);assert.ok(result[1]>0);assert.equal(result[2],result[3])
 await use('report')
 assert.equal(await page.locator('.cdWeek button').count(),7)
 await press('.cdWeek button:nth-child(6)')
 assert.equal(await page.locator('.cdWeek button[aria-pressed="true"]').count(),1)
 const bars=await page.locator('.cdWeek i').evaluateAll(nodes=>nodes.filter(n=>n.getBoundingClientRect().height>1&&n.getBoundingClientRect().width>3).length)
 assert.ok(bars>=10,'weekly bars visible: '+bars)
 await save('sales')
 const box=await page.locator('dialog').evaluate(d=>[d.clientWidth,d.scrollWidth,d.getBoundingClientRect().bottom,innerHeight])
 assert(box[1]<=box[0]+1&&box[2]<=box[3]+1)
 await use('toStock')
 await use('repeat1')
 assert.equal(await page.evaluate(i=>cur().properties[i].repeat,shop),1)
 await page.evaluate(i=>MayorDesk.design(i),shop)
 await use('seat');await use('seat')
 await press('dialog [data-cell="0-4"]')
 const graphic=await page.locator('[data-cell="0-4"] .cdPiece').evaluate(e=>[e.style.transform,!!e.querySelector('svg')])
 assert.deepEqual(graphic,['rotate(-90deg)',true])
 await use('undo')
 assert.equal(await page.locator('[data-cell="0-4"] .cdPiece').count(),0)
 console.log('Opt-in standing orders, cash report, rotation and undo passed',mode,result,box)
},{mobile}).catch(e=>{console.error(e);process.exitCode=1})
