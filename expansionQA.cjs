const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {land,byId}=geo(T),map=id=>geo.streetMap(T,E,byId.get(id))
E.configure(map,byId)
for(let id of [0,...[...land].sort((a,b)=>E.capacity(a.id)-E.capacity(b.id)).slice(0,5).map(c=>c.id)]){
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
assert.equal(act('claim'),'')
let t=s.towns[id],base=t.lots.length,built=t.lots.map(([k])=>k)
for(let j=0;j<6;j++){
let plan=E.expansion(t)
assert(plan,'no expansion for '+id)
assert.equal(act(plan.op,plan.line,2),'')
assert(E.network(t).access[plan.lot])
assert.deepEqual(t.lots.slice(0,base).map(([k])=>k),built)}
// Fully connect the remaining lots to exercise infill instead of road extension.
for(let [a,b] of E.groundMap(t).edges)t.roads[E.link(a.num,b.num)]=2
let fill=E.expansion(t)
assert.equal(fill?.op,'avenue')
assert.equal(act(fill.op,fill.line,2),'')
assert.equal(t.lots.length,base+1)
assert(E.network(t).access.at(-1))
console.log(id,base,t.lots.length)}
