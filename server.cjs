const http=require('http'),fs=require('fs'),crypto=require('crypto'),path=require('path'),E=require('./economy.js'),neighbors=require('./neighbors.json')
const planet=require('./src/geo.js'),T=require('./src/three.js'),{byId}=planet(T)
E.configure(id=>planet.streetMap(T,E,byId.get(id)),byId)
const file=path.join(__dirname,'world-selene.json'),data=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{code:crypto.randomBytes(16).toString('hex'),s:E.fresh(),last:{}}
function save(){fs.writeFileSync(file+'.tmp',JSON.stringify(data));fs.renameSync(file+'.tmp',file)}
save()
const root='/session/'+data.code+'/',html=fs.readFileSync(path.join(__dirname,'Coffer-Selene.html')),port=Number(process.env.PORT||48639)
const presence=new Map(),redeem=require('./tickets.cjs')
let clock=Date.now()
setInterval(()=>{if(Date.now()-clock>=48000){clock=Date.now();if(Object.keys(data.s.towns).length){E.advance(data.s);save()}}},500).unref()
let previousFlight=Date.now(),checkpoint=0
setInterval(()=>{let now=Date.now(),dt=(now-previousFlight)/1000;previousFlight=now
if(Object.values(data.s.towns).some(t=>E.flightLive(t.mission))&&(E.runFlights(data.s,Math.min(4,dt))||now-checkpoint>=3000)){save();checkpoint=now}},100).unref()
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
if(x.op==='demo')error='Только одиночный режим'
else if(x.op==='ticket')error=redeem(data,uid,x)
else if(x.op==='route'&&!(neighbors[x.id]||[]).includes(x.n))error='Города не соседствуют'
else if(['tick','day'].includes(x.op))error='Дождись конца дня'
else error=E.act(data.s,uid,x)
if(!error){if(x.op==='tick')data.last[uid]=Date.now();save()}}
res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({uid,hour:Math.min(23.999,(Date.now()-clock)/2000),s:data.s,error,presence:Object.keys(data.s.players).filter(u=>Date.now()-presence.get(u)<20000)}))
}catch(e){fail(400)}})})
srv.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Coffer Worlds: http://127.0.0.1:'+port+root))
if(process.env.HOST==='0.0.0.0')for(const a of Object.values(require('os').networkInterfaces()).flat()){
if(a.family==='IPv4'&&!a.internal)console.log('LAN  http://'+a.address+':'+port+root)}

