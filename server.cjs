const http=require('http'),fs=require('fs'),crypto=require('crypto'),path=require('path'),E=require('./economy.js'),neighbors=require('./neighbors.json')
const planet=require('./src/geo.js'),T=require('./src/three.js'),{byId}=planet(T)
E.configure(id=>planet.streetMap(T,E,byId.get(id)),byId)
const file=path.join(__dirname,'world-selene.json'),data=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{code:crypto.randomBytes(16).toString('hex'),s:E.fresh(),last:{}}
// Keep the last complete world readable while Windows has a reader on it.
// A retry always serializes current state. A newer save supersedes it.
const busy=e=>['EPERM','EACCES','EBUSY'].includes(e.code)
const retryDelays=[10,25,50,100,200,400,800,1000]
let pendingSave
function commitWorld(){
 fs.writeFileSync(file+'.tmp',JSON.stringify(data))
 fs.renameSync(file+'.tmp',file)
 clearTimeout(pendingSave)
 pendingSave=null
}
function save(){
 // Startup and player commands acknowledge only a completed replacement.
 const delays=[5,15,30,60]
 for(let i=0;;i++){
  try{return commitWorld()}catch(e){
   if(!busy(e)||i>=delays.length)throw e
   Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,delays[i])
  }
 }
}
function saveCheckpoint(i=0){
 try{commitWorld()}catch(e){
  if(!busy(e))throw e
  if(i>=retryDelays.length){console.error('World checkpoint still locked',e.code);return}
  clearTimeout(pendingSave)
  pendingSave=setTimeout(()=>saveCheckpoint(i+1),retryDelays[i]).unref()
 }
}
E.migrateWorld(data.s)
save()
const root='/session/'+data.code+'/',html=fs.readFileSync(path.join(__dirname,'Selene.html')),port=Number(process.env.PORT||48639)
const presence=new Map()
let clock=Date.now()
setInterval(()=>{if(Date.now()-clock>=48000){clock=Date.now();if(Object.keys(data.s.towns).length){E.advance(data.s);saveCheckpoint()}}},500).unref()
let previousFlight=Date.now(),checkpoint=0
setInterval(()=>{let now=Date.now(),dt=(now-previousFlight)/1000;previousFlight=now
if(Object.values(data.s.towns).some(t=>E.flightLive(t.mission))&&(E.runFlights(data.s,Math.min(4,dt))||now-checkpoint>=3000)){saveCheckpoint();checkpoint=now}},100).unref()
const srv=http.createServer((req,res)=>{
res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer')
function fail(code){res.writeHead(code);res.end()}
if(req.url===root&&req.method==='GET'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(html)}
if(req.method!=='POST'||req.url!==root+'sync'||req.headers['content-type']!=='application/json')return fail(404)
let str='';req.on('data',v=>{str+=v;if(str.length>2048)req.destroy()})
req.on('end',()=>{try{
let {token,x}=JSON.parse(str)
if(typeof token!=='string'||!/^[a-f0-9]{48}$/.test(token)||!x||typeof x!=='object')return fail(400)
let uid=crypto.createHash('sha256').update(token).digest('hex').slice(0,24),error=''
presence.set(uid,Date.now());if(x.op){
if(x.op==='route'&&!(neighbors[x.id]||[]).includes(x.n))error='Города не соседствуют'
else if(['tick','day'].includes(x.op))error='Дождись конца дня'
else error=E.act(data.s,uid,x)
if(!error){if(x.op==='tick')data.last[uid]=Date.now();save()}}
res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({uid,hour:Math.min(23.999,(Date.now()-clock)/2000),s:data.s,error,presence:Object.keys(data.s.players).filter(u=>Date.now()-presence.get(u)<20000)}))
}catch(e){fail(400)}})})
srv.listen(port,process.env.HOST||'127.0.0.1',()=>{
 // With PORT=0 the OS atomically selects an available local port.
 const bound=srv.address().port
 console.log('Selene: http://127.0.0.1:'+bound+root)
 if(process.env.HOST==='0.0.0.0')for(const a of Object.values(require('os').networkInterfaces()).flat()){
  if(a.family==='IPv4'&&!a.internal)console.log('LAN  http://'+a.address+':'+bound+root)
 }
})

