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
let T=require('./src/three.js'),geo=require('./src/geo.js'),{byId}=geo(T),E=require('./economy.js')
E.configure(i=>geo.streetMap(T,E,byId.get(i)),byId)
let t=saved.towns[0],h=E.network(t),idx=t.lots.findIndex(([k],i)=>!k&&h.access[i]&&(!E.spaceportAllowed||E.spaceportAllowed(t,i)))
if(idx<0){let tile=E.groundMap(t),outer=t.lots.map((p,i)=>i).filter(i=>!t.lots[i][0]&&!h.access[i]&&E.spaceportAllowed(t,i)).sort((a,b)=>tile.lots[b].v.length()-tile.lots[a].v.length())[0];let vs=tile.lots[outer].cell;await call('a','road',0,[h.gates.find(x=>x>=0),vs[0].num],2);await call('a','road',0,[vs[0].num,vs[1].num],2);idx=outer}
assert(!(await call('a','build',0,idx,29)).error)
assert(!(await call('a','expedition',0,'start')).error)
assert((await call('b','expedition',0,'abort')).error)
await new Promise(r=>setTimeout(r,1600))
let m=(await call('b')).s.towns[0].mission
assert(m.time>1&&m.phase==='out')
console.log('shared lunar flight OK',m.time)
})().catch(err=>{console.log(err.message.slice(0,300));process.exitCode=1}).finally(()=>srv.kill())
