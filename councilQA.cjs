const assert=require('node:assert/strict'),E=require('./economy.js')
let s={epoch:230},cities=0,styles={},projects=0,stalled=0,negative=0,grew=0
for(let r=0;r<216;r++)for(let j=0;j<E.cities(r);j++){
let id=r*1000+j,t=E.councilTown(s,id),a=t.council
assert.equal(t.lots.length,E.capacity(id))
assert(a.fund>=0&&a.history.every(h=>h.level<=4&&h.cost>0))
assert.equal(new Set(a.history.map(h=>h.day)).size,a.history.length)
cities++;styles[a.title]=(styles[a.title]||0)+1;projects+=a.history.length
if(a.power<0)negative++
if(!a.history.some(h=>h.why===a.title))stalled++
if(a.history.some(h=>h.growth))grew++
}
console.log({cities,styles,projects,stalled,negative,grew})
assert.equal(cities,23754)
assert.equal(stalled,0)
assert.equal(negative,0)
const T=require('./src/three.js'),geo=require('./src/geo.js'),{byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
s=E.fresh()
let act=(op,n,k,id=0,u='mayor')=>E.act(s,u,{op,id,n,k})
assert(!act('claim'))
let t=s.towns[0],deal=E.tenders(s,t)[0],{id,item,qty,pay,round}=deal
let cash=t.cash,stock=t.goods[item]
assert(act('supplyCouncil',id,round+1))
assert(!act('supplyCouncil',id,round))
assert(act('supplyCouncil',id,round))
assert.equal(t.cash,cash+pay)
assert.equal(t.goods[item],stock-qty)
assert(!E.tenders(s,t).some(v=>v.id===id))
s.epoch=deal.left
assert(E.tenders(s,t).some(v=>v.id===id))
let after=E.councilTown(s,id)
assert(after.council.history[0].saved>0)
s.epoch=180
let preview=E.councilTown(s,id)
assert.deepEqual(preview,E.councilTown(JSON.parse(JSON.stringify(s)),id))
assert(!act('claim',null,0,id,'other'))
assert(!E.tenders(s,t).some(v=>v.id===id))
let claimed=s.towns[id]
assert.equal(claimed.pop,preview.pop)
for(let {i,k,level} of preview.council.history){
assert.equal(claimed.lots[i][0],k)
assert(claimed.lots[i][1]>=level)}
let other=E.tenders(s,t)[0].id
assert(!act('claim','village',0,other,'third'))
assert.equal(s.towns[other].pop,32)
assert(!s.towns[other].council)
console.log('Trade and handover OK')
