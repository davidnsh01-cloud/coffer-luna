// A disposable loopback world with two real player sessions. No user world
// is loaded or copied, even when running alongside the live LAN server.
const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const dir=fs.mkdtempSync(path.resolve('..','mayor-lan-'))
for(const file of ['server.cjs','economy.js','neighbors.json','src','Selene.html'])fs.cpSync(path.resolve(file),path.join(dir,file),{recursive:true})
let server,url
const start=async()=>{
 server=spawn(process.execPath,['server.cjs'],{cwd:dir,windowsHide:true,env:{...process.env,PORT:'0',HOST:'127.0.0.1'}})
 server.stderr.on('data',v=>{if(!String(v).includes('deprecated'))console.error(String(v).slice(0,160))})
 url=await new Promise((ok,no)=>{server.stdout.once('data',v=>ok(String(v).trim().split(' ').at(-1)));server.once('exit',()=>no(Error('Test server stopped')))})
}
const stop=async()=>{if(!server||server.exitCode!==null)return;const wait=new Promise(r=>server.once('exit',r));server.kill();await wait}
const city=125140
async function cmd(player,op,n,k,id=city){
 const res=await fetch(url+'sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:player.repeat(48),x:{op,n,k,id}})})
 assert.equal(res.status,200);return res.json()
}
const sender=player=>async(...args)=>{
 const reply=await cmd(player,...args);assert.equal(reply.error,'',String(args[0]||'sync')+' '+reply.error)
 return reply
}
;(async()=>{
 await start()
 const T=require('./src/three.js'),geo=require('./src/geo.js'),{byId}=geo(T),E=require('./economy.js')
 E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
 const me=sender('a'),guest=sender('b')
 let first=await me('claim')
 const host=first.uid
 await guest('claim',0,0,125141)
 const t=first.s.towns[city]
 const i=E.life.suggest(t,39,E.stats(t,first.s))[0].i
 let second=await me('build',i,39)
 const building=second.s.towns[city].properties[i],plan=structuredClone(building.plan)
 plan.items.push([2,1,3,'radio'])
 plan.walls.push([6,1,0])
 const saved=await me('mayorPlan',i,{rev:building.rev,plan})
 const seen=await guest()
 assert.equal(seen.presence.length,2)
 assert.equal(seen.s.players[host].mayor.wallet,saved.s.players[host].mayor.wallet)
 const own=seen.s.towns[city].properties[i]
 assert.equal(own.owner,host);assert.equal(own.rev,2);assert.deepEqual(own.plan,plan)
 assert((await cmd('b','mayorPlan',i,{rev:2,plan:building.plan})).error)
 assert((await cmd('a','mayorPlan',i,{rev:1,plan:building.plan})).error)
 await stop()
 await start()
 const verify=await guest()
 assert.deepEqual(verify.s.towns[city].properties[i],own)
 assert.equal(verify.s.players[host].mayor.wallet,seen.s.players[host].mayor.wallet)
 console.log('PASS two players · shared house, furnishings, partition, owner rights, stale edits, save on restart')
 const wage=await me('mayorShift',17)
 const town=125141,c=wage.s.towns[town],j=E.life.suggest(c,34,E.stats(c,wage.s))[0].i
 const petrol=await guest('build',j,34,town)
 if(E.wirePlan(petrol.s.towns[town],petrol.s,j)?.keys.length)await guest('feeder',j,'tap',town)
 const goods=await guest('mayorOrder',j,{g:3,mode:'courier'},town),f=goods.s.towns[town].properties[j]
 const before=goods.s.players[host].mayor,vendor=goods.s.players[f.owner].mayor
 const offer={price:f.price[3],kind:34,g:3,rev:before.bagRev||0,sale:f.sales,day:goods.s.towns[town].day}
 const [r1,r2]=await Promise.all([cmd('a','counterSale',j,offer,town),cmd('a','counterSale',j,offer,town)])
 assert.equal([r1,r2].filter(r=>!r.error).length,1)
 const after=await me()
 assert.equal(after.s.players[host].mayor.fuel,before.fuel+5)
 assert.equal(after.s.players[host].mayor.wallet,before.wallet-offer.price)
 assert.equal(after.s.players[f.owner].mayor.wallet,vendor.wallet+offer.price)
 assert.equal(after.s.towns[town].properties[j].stock[3],0)
 assert.equal(after.s.towns[town].properties[j].sales,1)
 assert((await cmd('a','mayorPrice',j,{g:3,v:8},town)).error)
 await stop()
 await start()
 const loaded=await guest()
 assert.deepEqual(loaded.s.players[host].mayor,after.s.players[host].mayor)
 assert.deepEqual(loaded.s.towns[town].properties[j].receipts,after.s.towns[town].properties[j].receipts)
 console.log('PASS simultaneous payment requests, foreign station and visitor fuel persist through restart')
 // Two windows confirm the same three-pack pickup concurrently.
 const state=loaded.s,biz=state.towns[town],mayor=state.players[f.owner].mayor
 const q=E.life.quote(biz,mayor,E.stats(biz,state),j,3,3,'pickup')
 assert.ok(!q.error,q.error)
 const data={g:3,mode:'pickup',count:q.count,total:q.total,rev:q.rev,from:q.vendor.i}
 assert.ok((await cmd('a','mayorOrder',j,data,town)).error)
 const twice=async k=>{
  const post=()=>cmd('b','mayorOrder',j,k,town)
  const result=await Promise.all([post(),post()])
  assert.equal(result.filter(r=>!r.error).length,1)
 }
 await twice(data)
 await stop();await start()
 const boot=(await guest()).s.players[f.owner].mayor
 assert.equal(boot.wallet,mayor.wallet-q.total);assert.equal(boot.cargo.qty,15)
 await twice({g:3,mode:'unload'})
 assert.ok((await cmd('b','mayorOrder',j,data,town)).error)
 const received=(await me()).s
 assert.equal(received.towns[town].properties[j].stock[3],15)
 assert.equal(received.players[f.owner].mayor.wallet,boot.wallet)
 assert.ok(!received.players[f.owner].mayor.cargo)
 console.log('PASS three-pack pickup, owner check, retry after restart, only one payment and one unloading')
 const original=loaded.s.players[host].mayor.wallet
 const point={km:78,x:-672,z:1000,nx:0,nz:1000,width:136}
 assert((await cmd('a','mayorImpact',{...point,z:-1000},0)).error)
 const hit=await me('mayorImpact',point,0)
 const estimate=E.life.condition(hit.s.players[host].mayor)
 assert(estimate.wear>0&&estimate.cost<=12)
 assert.equal(estimate.hits.length,1)
 for(const [key,value] of Object.entries(point))assert.equal(estimate.hits[0][key],value)
 assert((await cmd('b','mayorRepair','tools',1,city)).error)
 await stop();await start()
 assert.deepEqual(E.life.condition((await guest()).s.players[host].mayor),estimate)
 const both=await Promise.all([cmd('a','mayorRepair','workshop',1),cmd('a','mayorRepair','workshop',1)])
 assert.equal(both.filter(x=>!x.error).length,1)
 const m=(await guest()).s.players[host].mayor
 assert.equal(m.wallet,original-estimate.cost);assert.equal(E.life.condition(m).wear,0)
 console.log('PASS collision, restart, concurrent repair and guest isolation')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(stop)
