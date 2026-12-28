// Black start, inherited save, local heating, disconnection, branch repair,
// remote authorisation, conservation and migration. No player state.
const T=require('./src/three.js'),planet=require('./src/geo.js'),E=require('./economy.js'),{byId}=planet(T)
const assert=require('node:assert/strict')
E.configure(i=>planet.streetMap(T,E,byId.get(i)),byId)
const s=E.fresh(),id=10026,call=(op,n,k,city=id,u='a')=>E.act(s,u,{op,n,k,id:city})
const ok=(...a)=>assert.equal(call(...a),'')
ok('claim','village',0)
let t=s.towns[id],read=()=>E.stats(t,s).electric
const old=structuredClone(s);delete old.towns[id].electric
const original=JSON.stringify(t.electric)
assert.equal(JSON.stringify(E.migrateWorld(old).towns[id].electric),original)
assert.equal(read().off.length,0)
assert.ok(read().generation>0)
const g=E.streetGraph(E.groundMap(t)),net=E.network(t)
function vacant(){let live=read().circuit;return t.lots.findIndex(([k],i)=>!k&&net.access[i]&&g.fit[i]>=.52&&g.lots[i].every(v=>live[v]==null))}
t.cash=3000
const forest=vacant()
ok('build',forest,19)
ok('feeder',forest,'tap')
t.inv[forest]={2:40}
const house=vacant()
ok('build',house,1)
assert(!read().served[house])
const order=E.wirePlan(t,s,house)
assert.ok(order.keys.length&&order.cost&&order.gain.includes(house))
t.cash=0;assert.ok(call('feeder',house,'tap'));t.cash=1000
assert.ok(call('feeder',[-1,300],'pair'))
assert.ok(call('feeder',house,'free'))
assert.ok(call('feeder',house,'tap',id,'b'))
const happiness=()=>E.stats(t,s).health,before=happiness(),cash=t.cash
ok('feeder',house,'tap')
assert.equal(cash-t.cash,order.cost);assert.ok(read().served[house])
assert(happiness()>before)
assert.ok(call('feeder',house,'tap'))
const strand=order.path.slice(-2)
ok('feeder',strand,'cut')
assert(!read().served[house])
const blackout=structuredClone(t.electric.lines)
E.migrateWorld(s);assert.deepEqual(t.electric.lines,blackout)
ok('feeder',strand,'pair')
assert(read().served[house])
const active=Object.entries(t.electric.lines).length
// Remove distribution, keep forestry stock and road access for every home.
t.electric.lines={};t.day=19;t.skills=[2];t.mayorStep=4;s.pool=180
const reading=read()
assert(reading.winter&&reading.houses.length&&reading.heat>0)
const payers=t.families.slice()
E.advance(s)
const heat=t.heating
assert(heat.paid>0&&heat.local>0&&heat.trips.length>0)
const paid=ps=>ps.reduce((n,p)=>n+(p.heating?.paid||0),0)
assert.equal(paid(payers),heat.paid)
assert.equal(paid(t.families)+(heat.departedPaid||0),heat.paid)
assert.equal(heat.paid+heat.arrears,2*heat.local+4*heat.imported)
assert(heat.trips.every(({who})=>t.families[who]?.heating?.collect))
assert(t.wallets.every(v=>v>=0))
assert.equal(t.electric.history.length,1)
const cold=happiness()
t.electric.lines=JSON.parse(original).lines
for(let i of [forest,house])if(!read().served[i])ok('feeder',i,'tap')
assert(happiness()>cold)
E.advance(s)
assert.equal(t.heating.households,0)
assert(t.families.every(p=>!p.heating))
assert.ok(t.electric.history.length===2)
const j=72078
ok('claim',null,0,j,'b')
const b=s.towns[j]
assert.equal(E.stats(b,s).electric.winter,true)
const first=b.cash
ok('gridTie',j,1)
assert(!b.electric.ties)
assert.equal(b.cash,first)
ok('gridTie',id,1,j,'b')
assert(b.cash<first)
for(const l of t.lots)if(l[0]===3)l.splice(0,2,0,0)
// A feeder can start from an empty receiving substation. The link carries
// no power until there is an actual demand. No electricity is counted twice.
{
 const empty=E.migrateWorld(JSON.parse(JSON.stringify(s))),load=empty.towns[id],donor=empty.towns[j]
 for(const p of load.lots)p.splice(0,2,0,0)
 load.electric.lines={}
 load.lots[house]=[1,1]
 const cold=E.electricity(load,empty),spare=E.electricity(donor,empty).power
 assert(cold.remoteSpare===spare&&spare>=2)
 assert.equal(cold.generation+cold.consumed+cold.imported,0)
 assert.equal(E.electricity(donor,empty).exported,0)
 assert(cold.live.includes(load.electric.hub))
 const plan=E.wirePlan(load,empty,house)
 assert(plan.keys.length&&plan.gain.includes(house))
 assert.equal(E.act(empty,'a',{op:'feeder',n:house,k:'tap',id}),'')
 const on=E.electricity(load,empty)
 assert(on.served[house]&&on.imported>0)
 assert.equal(on.imported,plan.after.imported)
 assert.equal(on.imported,E.electricity(donor,empty).exported)
 assert.equal(on.remoteSpare+on.imported,spare)
 assert.equal(E.act(empty,'a',{op:'gridTie',n:j,k:0,id}),'')
 assert.equal(E.electricity(load,empty).served[house],false)
 assert.equal(E.wirePlan(load,empty,house),null)
}
let a=read(),peer=E.stats(b,s).electric
assert(a.imported>0);assert.equal(a.imported,peer.exported)
const relay=10025
ok('claim',null,0,relay,'c')
const c=s.towns[relay]
c.cash=b.cash=t.cash=8000
// A → B → C. The middle city has neither turbines nor loads. It can
// relay power, but may not count it a second time as its own production.
for(const lot of c.lots)lot.splice(0,2,0,0)
ok('gridTie',j,0)
ok('gridTie',relay,1)
ok('gridTie',id,1,relay,'c')
ok('gridTie',relay,1,j,'b')
ok('gridTie',j,1,relay,'c')
let through=E.gridTransit(s,id)
assert.equal(through[j][relay],a.imported)
assert.equal(through[relay][id],a.imported)
assert.equal(through[relay][j],-a.imported)
assert.equal(E.electricity(c,s).imported+E.electricity(c,s).exported,0)
assert.deepEqual(through,E.gridTransit(s,j))
assert.deepEqual(through,E.gridTransit(E.migrateWorld(JSON.parse(JSON.stringify(s))),relay))
ok('gridTie',j,1)
ok('gridTie',id,1,j,'b')
const loop=E.gridTransit(s,relay)
assert.equal(loop[j][id],a.imported)
for(const city of [t,c,b]){
 const k=E.electricity(city,s)
 assert.equal(Object.values(loop[city.id]).reduce((a,b)=>a+b,0),k.exported-k.imported)
}
ok('gridTie',relay,0)
ok('gridTie',relay,0,j,'b')
a=read()
const reload=E.migrateWorld(JSON.parse(JSON.stringify(s)))
assert.deepEqual(E.stats(reload.towns[id],reload).electric,a)
ok('gridTie',j,0)
assert.equal(read().imported,0)
assert.equal(read().consumed,0)
assert.equal(E.wirePlan(t,s,house),null)
assert.equal(E.stats(b,s).electric.exported,0)
console.log({active,house,forest,price:order.cost,cold,heat,imported:a.imported,exported:peer.exported})
// Previously selecting the city could conjure a second level of a wind
// plant. Even a cold capital must be lit in the unclaimed preview.
for(const id of [125130,148026,60052,133182,10025,72078]){
 const tmp=E.fresh(),preview=E.councilTown(tmp,id),plantLevels=t=>t.lots.filter(x=>x[0]===3).map(x=>x[1])
 assert.equal(E.electricity({...preview,day:19}).off.length,0)
 assert.equal(E.act(tmp,'m',{op:'claim',id,k:0}),'')
 const town=tmp.towns[id]
 assert.deepEqual(plantLevels(town),plantLevels(preview))
 assert.equal(E.electricity(town,tmp).off.length,0)
}
console.log('Electricity QA OK')
