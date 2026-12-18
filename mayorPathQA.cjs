const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {land,byId}=geo(T),map=id=>geo.streetMap(T,E,byId.get(id))
E.configure(map,byId)
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id:0,n,k})
assert(!act('claim'))
let t=s.towns[0]
function upgrade(k){
let i=t.lots.findIndex(([b,l],i)=>b===k&&l<4&&E.network(t).access[i])
assert(!act('build',i,k))}
assert(act('milestone',0))
upgrade(3)
function claim(i){let before=t.cash
assert(!act('milestone',i));assert(t.cash>before)
assert(act('milestone',i));assert.equal(t.mayorStep,i+1)}
claim(0)
let q=E.expansion(t);assert(!act(q.op,q.line,2));claim(1)
upgrade(8);claim(2)
for(let i=0;i<32;i++){
let a=E.stats(t,s)
if(i%5===0)console.log(t.day,t.pop,a.health,a.fed,a.power,a.growth,a.income)
if(a.food-t.pop<10)upgrade(2);if(a.power<5)upgrade(3)
if(a.sewer<10)upgrade(17)
if(a.beds-t.pop<10)upgrade(1)
if(E.mayorPath(t,a)[t.mayorStep]?.ready)claim(t.mayorStep)
if(t.mayorStep===5)break
assert(!act('tick'))}
console.log(t.pop,t.mayorStep,E.mayorPath(t,E.stats(t,s)).at(-1))
assert.equal(t.mayorStep,5)

