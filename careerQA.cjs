const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{id:0,op,n,k})
act('claim');E.advance(s)
let t=s.towns[0],p=t.families[0],cash=t.cash
assert(!act('intern',p.origin,p.identity))
assert(act('intern',p.origin,p.identity))
assert.equal(t.cash,cash-20)
for(let i=0;i<4;i++)E.advance(s)
assert(!p.intern)
assert.equal(p.practice[12],9)
let v=E.resident(t,0)
assert.equal(v.profession.rank,1)
p.practice[12]=24
assert.equal(E.resident(t,0).wage,v.wage+1)
assert.equal(E.resident(t,0,[13]).profession.xp,0)
let pair=t.families.find(x=>x.job>=0&&t.families.some(y=>y!==x&&y.job===x.job))
let junior=t.families.find(y=>y!==pair&&y.job===pair.job),kind=t.lots[pair.job][0]
pair.practice={[kind]:24};junior.practice={}
E.advance(s)
assert.equal(junior.practice[kind],2)
console.log('Career OK')
