const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let total=0
for(let id of [0,1000,2000,3000,4000,5000,47084,69127]){
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
assert(!act('claim'))
let t=s.towns[id]
for(let d=0;d<6;d++)act('tick')
let first=E.busOptions(t)[0]
if(!first)continue
let cash=t.cash
assert(!act('bus',first.i,first.j))
assert.equal(t.cash,cash-first.price)
assert(act('bus',first.i,first.j))
assert.equal(E.stats(t,s).transit,12)
let twin=JSON.parse(JSON.stringify(s));twin.towns[id].lines=[]
E.advance(twin);act('tick')
let riders=t.lines[0].riders
total+=riders
let load=u=>Object.values(u.traffic).reduce((v,n)=>v+n,0)
assert(load(t)<load(twin.towns[id]));console.log(id,first.demand,riders,load(twin.towns[id]),load(t))
assert.equal(t.families.filter(p=>p.bus===0).length,riders)
assert(riders<=16)
let plan=E.busUpgrade(t,0)
if(plan){assert(act('busRoad',0,'stale'));assert(!act('busRoad',0,plan.quote));assert(plan.edges.every(key=>t.roads[key]===3))}
assert(!act('busChange',0,2))
assert.equal(E.stats(t,s).transit,24)
assert(act('busChange',0,2))
for(let d=0;d<8;d++)act('tick')
assert(!act('busChange',0,0));assert(!t.families.some(p=>p.bus!=null))
assert.equal(E.stats(t,s).transit,0)}
assert(total>0)
