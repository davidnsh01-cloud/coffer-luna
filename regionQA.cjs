const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let s=E.fresh(),b=byId.get(0).near.find(v=>v.r>=0).id
let act=(op,n,k,id=0)=>E.act(s,'u',{id,op,n,k})
assert(!act('claim'));assert(!act('claim',null,0,b))
assert(!act('route',b))
let t=s.towns[0],o=s.towns[b]
t.pop=350;for(let x of t.lots)if(x[0]===1)x[1]=4;for(let x of t.lots)if(x[0]===3)x[1]=4;E.peopleOf(t)
assert(!act('connectJobs',b,1));E.advance(s);assert(!t.commuters)
assert(!act('connectJobs',0,1,b));E.advance(s)
console.log('bus',t.commuters)
assert(t.commuters>0&&t.commuters<=8)
let i=t.families.findIndex(p=>p.remote)
assert(E.resident(t,i).wage>0)
for(let v of [t,o]){let j=E.suggestLot(v,25);v.lots[j]=[25,1];v.lots.find(x=>x[0]===3)[1]=4}
E.advance(s)
console.log('rail',t.commuters)
assert(t.families.some(p=>p.remote?.train))
let jobs=E.hiring(o)
for(let [n,count] of Object.entries(o.incoming)){let [k,l]=o.lots[n];assert(count+jobs.filter(x=>x===+n).length<=l*E.types[k][2])}
assert(!act('connectJobs',0,0,b));E.advance(s);assert(!t.commuters&&!t.families.some(p=>p.remote))
console.log('Region OK')
