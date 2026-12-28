const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let s=E.fresh(),act=(op,n)=>E.act(s,'u',{op,id:0,n})
assert(!act('claim'))
let t=s.towns[0],income=0,taxes=0
for(let day=1;day<=60;day++){
E.advance(s)
let owners=Object.values(t.business).filter(f=>f.owner)
if(t.housing.opened)console.log(day,t.housing.opened,owners.length)
assert.equal(owners.length,new Set(owners.map(f=>f.owner)).size)
for(let f of owners)assert(t.families.some(p=>E.socialKey(p)===f.owner))
income+=t.housing.dividends;taxes+=t.housing.shopTax
}
console.log({income,taxes})
assert(income>0&&taxes>0)
s=E.fresh();assert(!act('claim'));t=s.towns[0]
assert(!act('permits',0))
for(let d=0;d<12;d++)E.advance(s)
assert(!Object.values(t.business).some(f=>f.owner))
assert(!act('permits',1))
E.advance(s)
let {i}=t.housing.opened
let firm=t.business[i],who=t.families.find(p=>E.socialKey(p)===firm.owner)
assert(who&&firm.capital>=0)
let snapshot=JSON.stringify(s)
s=JSON.parse(snapshot);t=s.towns[0]
assert.equal(t.business[i].owner,firm.owner)
t.business[i].capital=1;t.business[i].portions=0
t.inv[i][1]=0;t.haul=t.haul.filter(p=>p.j!==i)
E.advance(s)
assert.equal(t.housing.failed,i)
assert(!t.business[i].owner&&E.closed(t,i))
assert(!act('rescue',i))
assert(!E.closed(t,i)&&!t.business[i].owner)
console.log('Policy, ownership, loss and rescue OK')
// Cover both zoning immediately after claim and zoning after the first
// labour allocation. The unstaffed first-day shop can miss the initial
// partner windows even when it has stock. Keep the 17-day check on the
// staffed fixture, and independently verify the original site's lease.
for(const warm of [1,0]){
 s=E.fresh();assert(!act('claim'));t=s.towns[0]
 if(warm)E.advance(s)
 const net=E.network(t),lot=t.lots.findIndex(([k],i)=>!k&&net.wet[i]&&net.access[i])
 assert(lot>=0)
 assert(!E.act(s,'u',{id:0,op:'zone',n:[lot],k:11}))
 let opened=false
 for(let d=0;d<(warm?17:32);d++){
  E.advance(s)
  if(d===16)assert.equal(t.lots[lot][0],11)
  if(t.housing.opened?.i===lot){
   assert(t.housing.shops.some(b=>b.i===lot&&b.capacity>0))
   opened=true
  }
 }
 assert.equal(t.lots[lot][0],11)
 assert(opened&&t.business[lot].owner)
 assert(t.families.some(p=>E.socialKey(p)===t.business[lot].owner))
}
console.log('Zoned markets OK')
