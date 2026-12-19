const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{id:0,op,n,k})
assert(!act('claim'))
let t=s.towns[0],f={wallets:[0,24,0],housing:{}}
E.shareReserve(f,[{house:'a'},{house:'a'},{house:'b'}])
assert.deepEqual(f.wallets,[3,21,0])
let v=E.suppliers(s,t)[0],cash=t.cash,cost=v.price*v.qty
assert(act('buyFood',v.id,-1))
assert(!act('buyFood',v.id,cost))
assert(act('buyFood',v.id,cost))
assert.equal(t.cash,cash-cost)
assert.equal(E.suppliers(s,t).find(x=>x.id===v.id).stock,v.stock-v.qty)
E.advance(s)
assert(t.freight)
s=JSON.parse(JSON.stringify(s));t=s.towns[0]
E.advance(s)
assert(!t.freight)
assert.equal(t.unloaded.qty,v.qty)
assert(t.paper[0].stories.some(x=>x.title==='Прибыл груз'))
for(let d=0;d<18;d++)E.advance(s)
assert.equal(t.paper.length,6)
assert(t.paper.every(x=>x.served<=x.total))
assert.equal(t.paper[0].day,t.day-1)
assert(t.foodPrize)
let i=t.families.find(p=>p.job>=0).job
t.lots[i]=[29,1]
for(let b of t.lots)if(E.types[b[0]]?.[4]>0)b[1]=4
assert(E.stats(t,s).power>=0&&E.network(t).access[i])
t.families.forEach(p=>{if(p.job===i)p.practice={29:24}})
t.goods[1]=3
let science=t.science||0
assert.equal(act('labRun'),'')
assert.equal(t.goods[1],0)
assert.equal(t.science,science+12)
t.goods[1]=3
assert(act('labRun'))
assert.equal(t.goods[1],3)
