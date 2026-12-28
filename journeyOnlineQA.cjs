// Two independent visitors in a throw-away local server, one touch and
// one desktop. Do not import a player's world, address or credentials.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os')
const {spawn}=require('node:child_process'),{once}=require('node:events'),net=require('node:net')
const {randomBytes,createHash}=require('node:crypto'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const root=fs.mkdtempSync(path.join(os.tmpdir(),'selene-rail-'))
let browser,server,link
const ids=[10026,10029],sides=[],errors=[],planned=process.argv.includes('--planned')
async function reserve(){
 const u=net.createServer()
 u.listen(0,'127.0.0.1');await once(u,'listening')
 const {port}=u.address()
 await new Promise(resolve=>u.close(resolve))
 return port
}
function world(){
 for(const name of ['server.cjs','economy.js','neighbors.json','src','Selene.html'])fs.cpSync(path.resolve(name),path.join(root,name),{recursive:true})
 const T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
 const {byId}=geo(T)
 E.configure(i=>geo.streetMap(T,E,byId.get(i)),byId)
 const s=E.fresh()
 s.pool=300
 for(const id of ids){
  const key=randomBytes(24).toString('hex'),uid=createHash('sha256').update(key).digest('hex').slice(0,24)
  assert.equal(E.act(s,uid,{op:'claim',id,k:0}),'')
  const t=s.towns[id]
  t.cash=2e6;t.peak=77000
  const access=E.network(t).access
  const [rail,air]=t.lots.map(([k],i)=>!k&&access[i]&&E.serviceFit(t,i)&&!t.sites?.[i]&&!t.fields?.[i]&&!t.zones?.[i]?i:-1).filter(i=>i>=0)
  assert.ok(air>=0)
  sides.push({id,key,rail,air})
 }
 fs.writeFileSync(path.join(root,'world-selene.json'),JSON.stringify({s,code:randomBytes(16).toString('hex'),last:{}}))
}
async function start(){
 const port=await reserve()
 server=spawn(process.execPath,['server.cjs'],{cwd:root,windowsHide:true,env:{...process.env,PORT:String(port),HOST:'127.0.0.1'}})
 link=await new Promise((yes,no)=>{
  const timer=setTimeout(()=>no(Error('local server timeout')),45000)
  server.stdout.once('data',data=>{clearTimeout(timer);yes(String(data).trim().split(' ').at(-1))})
  server.once('exit',()=>{clearTimeout(timer);no(Error('local server stopped'))})
 })
 assert.ok(link.startsWith('http://127.0.0.1:'+port+'/session/'))
}
async function stop(){
 if(server&&server.exitCode==null&&!server.signalCode){
  const done=once(server,'exit')
  server.kill();await done
 }
}
async function join(side,touch){
 const page=side.page=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:touch?{width:390,height:844}:{width:966,height:688}})
 page.on('pageerror',()=>errors.push(side.id))
 await page.addInitScript(key=>{
  localStorage.setItem(location.pathname,key);localStorage.setItem('cw-sound-mute','1');localStorage.setItem('cw-onboard-done','1')
 },side.key)
 await page.goto(link)
 await page.waitForSelector('nav svg',{state:'attached',timeout:70000})
 assert.equal(await page.evaluate(()=>online&&id),side.id)
}
async function order({page,id},op,n,k){
 await page.waitForFunction(()=>!lock)
 // Deliberately overlap the airport order with the four-second poll.
 // A repeated tap while waiting must not turn into two purchases.
 const collide=op==='build'&&k===26
 let writes=0
 const count=req=>{
  if(req.method()==='POST'&&req.url().endsWith('/sync')){
   const x=req.postDataJSON()?.x
   if(x?.op===op&&x.id===id&&x.k===k&&x.n===n)writes++
  }
 }
 if(collide)page.on('request',count)
 try{
  const result=await page.evaluate(async({id,op,n,k,collide})=>{
   const x={op,n,k,id}
   if(!collide)return send(x)
   const poll=lock?null:send()
   const first=send(x)
   const duplicate=send({...x})
   if(await duplicate)throw Error('Repeated order accepted')
   if(poll&&!await poll)throw Error('Background read failed')
   return first
  },{id,op,n,k,collide})
  assert.equal(result,true,'build or dispatch failed '+[id,op,n,k])
  if(collide)assert.equal(writes,1,'Expected one airport order')
 }finally{if(collide)page.off('request',count)}
}
async function inspect({page}){
 // Wait for the ordinary 4-second poll on the other client.
 await page.waitForFunction(src=>!lock&&Regional.lines.some(l=>l.source===src)&&Regional.lines.some(l=>l.mode===1&&l.b.id===10029),planned?'planned':'cargo',{timeout:47000})
 return await page.evaluate(async()=>{
  const line=Regional.lines.find(l=>l.source==='planned'||l.source==='cargo')
  const d=district(byId.get(line.a.id))
  if(!d.buildings)buildModels(d)
  const a=Regional.airport(line.a.id)
  if(!a?.runway)throw Error('missing terminal')
  const r=d.rail.find(g=>g.leg.line===line)
  if(!r)throw Error('missing rails')
  Departures.follow(line)
  if(!document.body.classList.contains('trainRide'))throw Error('no tour')
  return {
   train:line.uid,field:a.c.id,length:a.runway.L,rail:r.plan.length,
   board:Regional.lines.map(l=>[l.uid,l.period,l.offset,l.source,l.shifts]),
   phase:line.shifts.flatMap((_,unit)=>[19.5,32.45,55.13,85.17].map(t=>Regional.phase(line,t,unit).fraction)),
   active:online&&presence.length>=2,
   clock:[Regional.time(),serverHour*2+(s.epoch||0)*48+(performance.now()-received)/1000]}
 })
}
async function execute(){
 world();await start()
 browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 for(const [i,side] of sides.entries())await join(side,i===1)
 for(const side of sides){
  await order(side,planned?'railStation':'build',side.rail,25)
  await order(side,'build',side.air,26)
 }
 if(planned){
  const n=[sides[0].rail,ids[1],sides[1].rail]
  await sides[0].page.waitForFunction(n=>!!E.railOffer(s,10026,n).cost,n)
  const cost=await sides[0].page.evaluate(n=>E.railOffer(s,10026,n).cost,n)
  await order(sides[0],'layRail',n,cost)
 }else await order(sides[0],'freight',ids[1],0)
 const reports=await Promise.all(sides.map(inspect))
 const trim=({active,clock,...rest})=>rest
 const spec=trim(reports[0])
 assert.deepEqual(spec,trim(reports[1]))
 assert.ok(reports.every(r=>r.active&&Math.abs(r.clock[0]-r.clock[1])<1.54))
 assert.ok(spec.rail>0&&spec.length>7&&new Set(spec.phase).size>=2)
 for(const {page} of sides)await page.close()
 await stop();await start()
 await join(sides[1],true)
 const restored=await inspect(sides[1])
 assert.deepEqual(trim(restored),spec)
 if(planned){
  const side=sides[1]
  const key=await side.page.evaluate(()=>Object.keys(s.railLines)[0])
  await order(side,'closeRail',key)
  await side.page.waitForFunction(()=>!Regional.lines.some(l=>l.source==='planned'))
  await order(side,'remove',side.rail,0)
  assert.equal(await side.page.evaluate(i=>cur().lots[i][0],side.rail),0)
 }
 assert.deepEqual(errors,[])
 console.log(JSON.stringify({clients:2,restored:true,...spec}))
}
execute().catch(e=>{process.exitCode=1;console.error(String(e.message).replaceAll(link||'unused','(local)').slice(0,370))}).finally(async()=>{
 try{await browser?.close()}finally{
  await stop()
  if(path.dirname(root)===path.resolve(os.tmpdir())&&path.basename(root).startsWith('selene-rail-')){
   fs.rmSync(root,{recursive:true,force:true,maxRetries:2})
  }
 }
})