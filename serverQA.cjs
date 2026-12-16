const fs=require('fs'),assert=require('assert/strict'),{spawn}=require('child_process'),path=require('path')
const dir=fs.mkdtempSync('../qa-server-')
for(let f of ['server.cjs','tickets.cjs','economy.js','neighbors.json','src','Coffer-Selene.html'])fs.cpSync(f,path.join(dir,f),{recursive:true})
let srv,url
async function start(){srv=spawn(process.execPath,['server.cjs'],{cwd:dir,env:{...process.env,PORT:48719,HOST:'127.0.0.1'},windowsHide:true})
srv.stderr.on('data',v=>console.log(String(v).slice(0,140)))
url=await new Promise((resolve,reject)=>{srv.stdout.once('data',s=>resolve(String(s).split(' ')[2].trim()));srv.once('exit',()=>reject(Error('exit')))})}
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
await start();assert.deepEqual((await call('a')).s,saved);console.log('restart, trade, permissions OK')
await new Promise(r=>setTimeout(r,49400))
let d=await call('b');assert.equal(d.s.towns[0].day,2);assert.equal(d.s.towns[b].day,2);console.log('shared clock OK')})().catch(err=>{console.log(err.message.slice(0,300));process.exitCode=1}).finally(()=>srv.kill())
