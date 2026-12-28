const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {land,byId}=geo(T),map=id=>geo.streetMap(T,E,byId.get(id))
E.configure(map,byId)
for(let id of [0,1000,2000,3000,4000,5000]){
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
assert(!act('claim','village',0))
let t=s.towns[id];assert.equal(t.lots.filter(b=>b[0]).length,16)
assert.deepEqual(t.lots.filter(([k])=>k===3).map(b=>b[1]),[1,1])
assert.equal(E.electricity({...t,day:19}).off.length,0)
function add(k){
let net=E.network(t),i=t.lots.findIndex(([b,l],i)=>b===k&&l<4&&net.access[i])
if(i<0)i=t.lots.findIndex(([b],i)=>!b&&net.access[i])
if(i>=0){
 const err=act('build',i,k)
 if(!err&&E.electricity(t,s).idle.includes(i))assert(!act('feeder',i,'tap'))
 return err
}}
for(let d=0;d<90;d++){
let a=E.stats(t,s),q=E.mayorPath(t,a)[t.mayorStep||0]
if(!q)break
if(q.ready){assert(!act('milestone',t.mayorStep||0));continue}
if(a.electric.repair!=null)assert(!act('feeder',a.electric.repair,'tap'))
else if(a.power<6)add(3)
else if(a.beds-t.pop<10)add(1)
else if(a.food-t.pop<12)add(2)
else if(a.margin<10)add(4)
else if(a.water<10)add(15)
else if(a.sewer<10)add(17)
else if(!t.extended){let p=E.expansion(t);if(p)act(p.op,p.line,2)}
else if(!a.levels[7])add(7)
else if(a.levels[8]<2)add(8)
else if(a.levels[14]<2)add(14)
else if(a.health<81&&a.fed>=0)add(30)
else if(a.fed<0){add(11);add(18);add(12)}
act('tick')}
assert.equal(t.mayorStep,5,"City "+id);let a=E.stats(t,s);console.log(id,t.day,t.mayorStep,t.pop,a.health,a.income,a.fed,t.cash,a.power)}
