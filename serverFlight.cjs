const fs=require('fs'),assert=require('assert/strict'),{spawn}=require('child_process'),path=require('path')
const dir=fs.mkdtempSync('../qa-server-')
for(let f of ['server.cjs','economy.js','neighbors.json','src','Selene.html'])fs.cpSync(f,path.join(dir,f),{recursive:true})
let srv,url
// Only in this disposable server. Simulate a Windows reader holding the
// destination at the first live checkpoint, never the initial launch.
const probe=path.join(dir,'busy-checkpoint.cjs'),trace=path.join(dir,'busy.log')
function holdCheckpoint(){
 const fs=require('node:fs'),assert=require('node:assert/strict'),rename=fs.renameSync
 const busy=['EPERM','EBUSY','EACCES','EPERM','EBUSY','EPERM']
 let last
 fs.renameSync=function(src,dst){
  if(busy.length&&dst.endsWith('world-selene.json')){
   const m=JSON.parse(fs.readFileSync(src,'utf8')).s.towns[0]?.mission
   if(m?.time>0){
    const previous=fs.readFileSync(dst,'utf8')
    if(last!==undefined)assert.equal(previous,last)
    last=previous
    assert.ok(JSON.parse(last).s.towns[0].mission.time<m.time)
    const code=busy.shift()
    fs.appendFileSync('busy.log',code+'\n')
    throw Object.assign(new Error('checkpoint held'),{code})
   }
  }
  return rename.call(fs,src,dst)
 }
}
fs.writeFileSync(probe,'('+holdCheckpoint.toString()+')()')
async function start(block=false){srv=spawn(process.execPath,block?['--require',probe,'server.cjs']:['server.cjs'],{cwd:dir,env:{...process.env,PORT:'0',HOST:'127.0.0.1'},windowsHide:true})
srv.stderr.on('data',v=>console.log(String(v).slice(0,140)))
url=await new Promise((resolve,reject)=>{srv.stdout.once('data',s=>resolve(String(s).trim().split(' ').at(-1)));srv.once('exit',()=>reject(Error('exit')))})}
async function call(who,op,id,n,k){let a=await fetch(url+'sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:who.repeat(48),x:{op,id,n,k}})})
assert.equal(a.status,200);return a.json()}
;(async()=>{await start();assert.equal((await fetch(url)).status,200)
let b=require('./neighbors.json')[0][0]
assert(!(await call('a','claim',0)).error)
assert(!(await call('b','claim',b)).error)
assert((await call('b','build',0,0,1)).error)
assert((await call('a','tick',0)).error)
assert(!(await call('a','route',0,b)).error)
assert(!(await call('b','trade',b,0,0)).error)
let saved=(await call('a')).s;assert.equal(saved.towns[b].inbound.length,1)
srv.kill();await new Promise(r=>srv.once('exit',r))
await start(true);assert.deepEqual((await call('a')).s,saved);console.log('restart, trade, permissions OK')
let T=require('./src/three.js'),geo=require('./src/geo.js'),{byId}=geo(T),E=require('./economy.js')
E.configure(i=>geo.streetMap(T,E,byId.get(i)),byId)
let t=saved.towns[0],plan=E.padQuote(t,saved)
assert(plan?.connected)
assert((await call('b','spaceSite',0,plan.n,plan.cost)).error)
const venue=await call('a','spaceSite',0,plan.n,plan.cost)
assert(!venue.error,venue.error)
assert.equal(venue.s.towns[0].cash,t.cash-plan.cost)
assert(E.electricity(venue.s.towns[0],venue.s).served[plan.n])
const cfg=E.rocketPresets[1].cfg
const quote=E.design(cfg)
assert(quote.valid&&quote.hasFairing)
assert((await call('a','expedition',0,'assemble',{bp:[['pod',0,81,0]]})).error)
const ready=await call('a','expedition',0,'assemble',cfg)
assert(!ready.error,ready.error)
assert.deepEqual(ready.s.towns[0].craft.bp,cfg.bp)
assert.equal(ready.s.towns[0].cash,venue.s.towns[0].cash)
const launch=await call('a','expedition',0,'start',{auto:true,target:'moon'})
assert(!launch.error,launch.error)
const paid=launch.s.towns[0].cash
assert.equal(paid,ready.s.towns[0].cash-quote.cost)
assert((await call('a','expedition',0,'start')).error)
assert((await call('b','expedition',0,'abort')).error)
await new Promise(r=>setTimeout(r,1600))
let m=(await call('b')).s.towns[0].mission
assert.equal(m.launchSite,plan.n);assert.equal(m.homeId,0)
assert(m.time>1&&m.phase==='out')
assert.equal(m.model,2)
const stamp=m.time
// The server persists the next live flight checkpoint on its own clock.
const snapshot=()=>JSON.parse(fs.readFileSync(path.join(dir,'world-selene.json'),'utf8')).s.towns[0].mission
for(let i=0;i<90&&(snapshot()?.time||0)<stamp;i++)await new Promise(r=>setTimeout(r,100))
const stored=snapshot()
assert.ok(stored.time>=stamp)
assert.deepEqual(fs.readFileSync(trace,'utf8').trim().split('\n'),['EPERM','EBUSY','EACCES','EPERM','EBUSY','EPERM'])
assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'world-selene.json'),'utf8')).s.towns[0].cash,paid)
console.log('busy checkpoint recovered')
srv.kill();await new Promise(r=>srv.once('exit',r))
await start()
const town=(await call('a')).s.towns[0]
assert.equal(town.cash,paid)
assert.equal(town.mission.model,2)
assert.deepEqual(town.mission.cfg.bp,cfg.bp)
assert.equal(town.mission.homeId,0)
assert(town.mission.time>=stored.time&&town.mission.phase==='out')
assert(town.mission.fuel<=stored.fuel&&town.mission.height>=stored.height)
console.log('shared lunar flight OK',m.time,'restored',town.mission.time)
})().catch(err=>{console.log(err.message.slice(0,300));process.exitCode=1}).finally(()=>srv.kill())
