const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let count=0
for(let id of [0,1000,2000,3000,47084,69127]){
for(let n of [0,1,2]){
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
assert(!act('claim','village'))
let t=s.towns[id];assert(act('district',n,''))
t.mayorStep=1
let plan=E.blockPlans(t,n)[0]
if(!plan)continue
let before=JSON.stringify(t.lots),cash=t.cash,a=E.districtPreview(t,s,n,plan)
assert.equal(before,JSON.stringify(t.lots))
t.cash=0;assert(act('district',n,plan.token));t.cash=cash
assert.equal(before,JSON.stringify(t.lots))
assert(!act('district',n,plan.token));assert.equal(t.cash,cash-plan.cost)
assert.deepEqual(E.stats(t,s),a)
assert(act('district',n,plan.token))
assert.equal(t.cash,cash-plan.cost)
assert(act('charter',0))
count++
}}
assert(count>=15);console.log('Projects and previews',count)
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id:0,n,k})
assert(!act('claim'))
let t=s.towns[0];t.mayorStep=5
assert(!act('scale'));assert(act('scale'))
assert(act('charter',3))
assert(!act('charter',0))
for(let n=0;n<40;n++){
if(t.charterDays?.[0]===6&&t.charter===0)assert(!act('charter',1))
assert(!act('tick'))}
console.log(t.charterDays,E.charters(t).map(x=>x.summary))
assert.deepEqual(t.charterDays.slice(0,2),[6,6])
assert(!act('scale'));assert(act('scale'))
assert(!act('charter',2))
for(let n=0;n<18;n++){t.inv[t.lots.findIndex(([k])=>k===12)][E.cityOrder(t).item]=42;act('tick')}
assert.equal(t.charterDays[2],6)
console.log('All three specializations OK')
