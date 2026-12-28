const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {land,byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let wins=0
for(let id of Array.from({length:24},(_,i)=>i*1000)){
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
assert(!act('claim','village',0))
let t=s.towns[id],msg,err
for(let d=0;d<105;d++){
let a=E.stats(t,s),step=t.mayorStep||0,q=E.mayorPath(t,a)[step]
if(!q)break
if(q.ready){assert(!act('milestone',step));continue}
let f=E.mayorAdvice(t,a).first
msg=f?.[0]
if(f?.[2])err=act('build',E.suggestLot(t,f[2]),f[2])
else if(f?.[3]==='connectElectric')assert.equal(err=act('feeder',a.electric.repair,'tap'),'')
else if(f?.[3]==='expandDistrict'){let p=E.expansion(t);if(p)err=act(p.op,p.line,2)}
assert(!act('tick'))}
if(t.mayorStep===5)wins++
else console.log(id,t.mayorStep,t.pop,E.stats(t,s).health,msg,err,t.cash)}
console.log({wins});assert.equal(wins,24)
