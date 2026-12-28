// Economical start, procurement in a quiet round, and city-owned rail projects.
const E=require('./economy.js'),T=require('./src/three.js'),geo=require('./src/geo.js'),assert=require('node:assert/strict')
const {byId,cells}=geo(T)
E.configure(i=>geo.streetMap(T,E,byId.get(i)),byId)
function owned(id){
 let s=E.fresh();assert.equal(E.act(s,'u',{id,op:'claim',k:0}),'')
 const t=s.towns[id],a=E.stats(t,s)
 return {s,t,a}
}
let hubs=0,small=0
for(let i=0;i<216;i++)for(let j=0;j<E.cities(i);j++){
 const id=i*1000+j
 const t=E.town(id)
 // The initial generation covers heating at winter demand everywhere.
 const electric=E.electricity({...t,day:19})
 assert.equal(electric.off.length,0,'unpowered initial address in '+id)
 assert.equal(electric.consumed,electric.allLoad)
 assert.ok(electric.winds.length>0)
 if(E.hub(id)){hubs++;continue}
 const buildings=t.lots.filter(([k])=>k)
 assert.ok(t.pop>=23&&t.pop<=37)
 assert.ok(buildings.length>=15&&buildings.length<=17)
 assert.equal(t.lots.length,E.capacity(id))
 small++
}
assert.equal(small+hubs,23754)
assert.ok(small/(hubs+small)>.94)
const city=47084,to=47072
let {s,t}=owned(city)
const act=(op,n,k,user='u',id=city)=>E.act(s,user,{op,n,k,id})
const access=E.network(t).access
const station=t.lots.findIndex(([k],i)=>!k&&access[i]&&E.serviceFit(t,i)&&!t.sites?.[i]&&!t.fields?.[i]&&!t.zones?.[i])
assert.ok(station>=0)
const initial=t.cash
assert.ok(act('railStation',station,0,'outside'))
assert.ok(act('railStation',-3,0))
assert.equal(t.cash,initial)
assert.equal(act('railStation',station,0),'')
assert.equal(t.cash,initial-E.price(t,25,0))
const q=[station,to,-1],offer=E.railOffer(s,city,q)
assert.ok(offer.cost&&offer.line.path.length>1)
const amount=t.cash
assert.ok(act('layRail',q,0))
assert.ok(act('layRail',q,offer.cost,'outside'))
assert.ok(act('layRail',[station,city,-1],offer.cost))
assert.equal(t.cash,amount)
assert.equal(act('layRail',q,offer.cost),'')
assert.equal(t.cash,amount-offer.cost)
assert.ok(act('layRail',q,offer.cost))
assert.ok(act('remove',station))
assert.ok(act('closeRail',offer.key,0,'outside'))
s=E.migrateWorld(JSON.parse(JSON.stringify(s)))
t=s.towns[city]
assert.deepEqual(s.railLines[offer.key],offer.line)
assert.equal(t.dispatch[station],1)
assert.equal(t.cash,amount-offer.cost)
assert.equal(act('closeRail',offer.key),'')
assert.equal(t.cash,amount-offer.cost)
assert.equal(act('remove',station),'')
assert.ok(!t.dispatch[station])
// A developed pre-alpha save at an ordinary ID keeps every parcel.
const mature=E.town(10026)
const sample=E.town(city)
const old={...sample,pop:116,lots:sample.lots.map((u,i)=>mature.lots[i]||u)}
delete old.village
const original=JSON.stringify(old.lots)
const prior=E.migrateWorld(JSON.parse(JSON.stringify({towns:{[city]:old}}))).towns[city]
assert.equal(prior.pop,116);assert.equal(JSON.stringify(prior.lots),original)
assert.ok(!prior.village)
// A grant in round two should not vanish when a small council normally rests.
const quiet=E.fresh();quiet.epoch=18-17%9;quiet.procurement={1:{round:1,grants:[0,0,15]}}
const projects=E.councilTown(quiet,1).council.history
assert.ok(projects.some(h=>h.saved>0))
console.log({small,hubs,price:offer.cost,station,restored:true,procurement:true})
