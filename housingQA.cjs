const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let s=E.fresh(),act=(op,n,k,id=0)=>E.act(s,'u',{op,id,n,k})
assert(!act('claim'))
// Attract a household to a neighbouring village with real housing
// capacity, mayor progression and additional fire coverage.
const to=6
assert.ok(byId.get(0).near.includes(byId.get(to)))
assert(!act('claim',null,0,to))
let [t,b]=[s.towns[0],s.towns[to]]
assert.ok(b.village&&b.pop<38)
b.mayorStep=4
for(let j=0;j<2;j++)assert.equal(act('build',E.suggestLot(b,14),14,to),'')
assert(!act('route',to))
t.policy=2
assert(!act('rentAid',1))
assert(act('rentAid',2))
let i=E.suggestLot(t,5)
assert(!act('build',i,5))
t.inv[i]={1:20}
assert(!act('tick'))
let h=t.housing
console.log('Income groups and aid',h.classes,h.aid)
assert(h.aid>0)
assert(h.shops.filter(x=>x.clients>0).length>=2)
assert.equal(h.shops.reduce((v,x)=>v+x.clients,0),t.families.filter(p=>p.meal).length)
assert(h.units.every(u=>u.used<=u.capacity))
assert.equal(h.classes.reduce((n,v)=>n+v),122)
// Take the census just before migration. The first night can bring in
// an entire household, which may choose the new route on day three.
const beforeMove=t.families.map(({house,origin,identity})=>({house,id:origin+'/'+identity}))
assert.equal(beforeMove.length,t.pop)
assert(!act('tick'))
console.log(t.events)
assert(t.events.length)
let emigrants=b.families.filter(p=>p.origin===0)
assert(emigrants.length)
const chosen=emigrants[0].house
assert(emigrants.every(p=>p.house===chosen))
assert.equal(t.events[0].count,emigrants.length)
assert.deepEqual(emigrants.map(p=>p.origin+'/'+p.identity).sort(),beforeMove.filter(p=>p.house===chosen).map(p=>p.id).sort())
assert(!t.families.some(p=>p.house===emigrants[0].house))
for(let v of [t,b]){
assert.equal(v.wallets.length,v.pop)
assert.equal(v.families.length,v.pop)}
assert(!act('tick'))
assert(emigrants.every(p=>p.home>=0))
for(let d=0;d<9;d++)assert(!act('tick'))
console.log('Clients after 12 days',b.housing.shops.map(x=>x.clients))
assert(b.housing.shops.filter(x=>x.clients>0).length>=2)
assert(b.housing.history.length===6)
console.log('Market, family and migration checks OK')
