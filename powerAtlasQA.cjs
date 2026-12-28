const run=require('./transitHarness.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 const start=10025,other=72078
 const hit=s=>page.locator(s).first()[mobile?'tap':'click']({timeout:15000})
 const settle=()=>page.evaluate(()=>{if(flight){flight.t=0;flight.duration=1}tickCity(5)})
 const shot=name=>out&&page.screenshot({path:path.join(out,name+'-'+mode+'.jpg'),quality:96})
 await init(start,true,14)
 const peer='[data-peer="'+other+'"]'
 const cost=await page.evaluate(([start,other])=>{
  document.body.classList.remove('filming')
  const call=(op,n,k)=>{const err=E.act(s,'friend',{op,n,k,id:other});if(err)throw Error(err)}
  call('claim',null,0)
  call('gridTie',start,1)
  const t=cur()
  for(const lot of t.lots)if(lot[0]===3)lot.splice(0,2,0,0)
  GridDesk.sync();rebuild();tickCity(5)
  return {amount:E.tieCost(start,other),cash:t.cash,off:E.electricity(t,s).off.length}
 },[start,other])
 console.log(cost)
 assert(cost.off>0)
 await hit('#powerNav');await settle()
 await hit('#gdBottom button:has-text("Города")');await shot('incoming')
 assert.match(await page.locator('.gdPeer').first().innerText(),/Принять/)
 await hit(peer);await settle()
 const live=await page.evaluate(other=>{
  const g=E.electricity(cur(),s),b=E.electricity(s.towns[other],s)
  return {paid:cur().cash,send:b.exported,receive:g.imported,draw:current().power.imported,peer:cur().electric.ties.includes(other)}
 },other)
 console.log(live)
 assert(live.send===live.receive&&live.send>0&&live.draw===live.receive&&live.peer)
 assert.equal(cost.cash-live.paid,cost.amount)
 await hit('.gdOnMap');await settle()
 const atlas=await page.evaluate(()=>{
  const line=$('#gridLens'),c=line.getContext('2d')
  const q=c.getImageData(0,0,line.width,line.height).data
  let cyan=0
  for(let i=0;i<q.length;i+=4)if(q[i]===112&&q[i+1]===255&&q[i+2]===206)cyan++
  return {towns:$('#powerAtlas')?.innerText,cyan,z:zoom,gl:renderer.getContext().getError()}
 })
 console.log(atlas)
 await shot('electric-globe')
 assert(atlas.cyan>24&&!atlas.gl&&atlas.z<70&&/Получает/i.test(atlas.towns)&&/Отдаёт/i.test(atlas.towns))
 await hit('#powerAtlas [data-node="'+start+'"]');await settle()
 await page.waitForFunction(n=>id===n&&GridDesk.active&&current()?.buildings&&!current().inProgress,start,{timeout:40000})
 await settle()
 // Existing treaty, no local generation and no other customers. Click on
 // the very first load and check that the remote meter starts only then.
 const dormant=await page.evaluate(()=>{
  const t=cur(),g=E.streetGraph(E.groundMap(t)),hub=t.electric.hub
  const n=t.lots.findIndex(([k],i)=>k===1&&!g.lots[i].includes(hub))
  if(n<0)throw Error('isolated test home')
  t.lots.forEach((p,i)=>{if(i!==n)p.splice(0,2,0,0)})
  t.electric.lines={}
  GridDesk.sync();rebuild();tickCity(5)
  const e=E.electricity(t,s)
  return {n,imported:e.imported,available:e.remoteSpare}
 })
 assert.equal(dormant.imported,0)
 assert(dormant.available>0)
 await hit('#gridLocate');await settle()
 await hit('#gridApply');await settle()
 const connected=await page.evaluate(([n,other])=>{
  const e=E.electricity(cur(),s)
  return [e.served[n],e.imported,E.electricity(s.towns[other],s).exported]
 },[dormant.n,other])
 assert(connected[0]&&connected[1]>0&&connected[1]===connected[2])
 console.log('First customer',dormant,connected)
 await hit('#gdBottom button:has-text("Города")')
 await hit(peer);await hit(peer)
 await settle()
 assert(await page.evaluate(()=>!cur().electric.ties.length&&!E.electricity(cur(),s).imported))
 console.log('Atlas return and disconnect OK',mode)
},{width:mobile?390:1360,height:mobile?844:820,mobile,out,game}).catch(e=>{console.error(e);process.exitCode=1})
