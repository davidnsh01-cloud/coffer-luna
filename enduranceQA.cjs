const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
for(let id of [47084,0,1000,2000,3000,4000,5000,69127]){
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
assert(!act('claim','village'))
let t=s.towns[id],issues={},short=0,miss=0,checks=0,done=0
for(let d=0;d<180;d++){
let a=E.stats(t,s),step=t.mayorStep||0,q=E.mayorPath(t,a)[step]
if(q?.ready)assert(!act('milestone',step))
else if(!q&&t.charter==null){assert(!act('charter',0));done=d}
else if(!q&&E.densityPlan(t,a)?.missing.length===0)assert(!act('scale'))
else{
let f=E.mayorAdvice(t,a).first
if(f?.[2])act('build',E.suggestLot(t,f[2]),f[2])
else if(f?.[3]==='connectElectric')assert(!act('feeder',a.electric.repair,'tap'))
else if(f?.[3]==='expandDistrict'){let p=E.expansion(t);if(p)act(p.op,p.line,2)}
else if(f)issues[f[3]]=(issues[f[3]]||0)+1
if(!q&&E.densityPlan(t,a)?.missing.some(([label])=>label==='Уровни терминалов'))act('build',E.suggestLot(t,12),12)}
assert(!act('tick'))
if(d===90){s=JSON.parse(JSON.stringify(s));t=s.towns[id]}
if(d>100){
checks++;if(a.fed<0)short++
if(t.housing.shops.every(x=>x.clients===0))miss++}
assert(t.wallets.every(v=>Number.isFinite(v)&&v>=0))
assert(t.families.length===t.pop&&Number.isFinite(t.cash))}
let a=E.stats(t,s)
assert.equal(t.mayorStep,5)
assert.equal(t.charterDays?.[0],6)
assert.equal(miss,0)
assert(short<checks/5)
console.log(id,done,t.stage,t.pop,a.health,short,checks,miss,t.cash,t.charterDays,issues)
}
