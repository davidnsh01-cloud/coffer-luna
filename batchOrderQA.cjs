// Reconcile a quote, a save with a loaded boot, and actual sale proceeds.
const assert=require('node:assert/strict')
const T=require('./src/three.js'),geo=require('./src/geo.js'),{byId}=geo(T),E=require('./economy.js')
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
const id=125140
let s=E.fresh(),t,m
const run=(op,n,k)=>E.act(s,'owner',{id,op,n,k})
const ok=(...args)=>assert.equal(run(...args),'',JSON.stringify(args))
ok('claim')
function read(){t=s.towns[id];m=s.players.owner.mayor}
read()
const stats=()=>E.stats(t,s)
const build=k=>{
 const i=E.life.suggest(t,k,stats())[0].i
 ok('build',i,k)
 const plan=E.wirePlan(t,s,i)
 if(plan?.keys.length)ok('feeder',i,'tap')
 return i
}
t.cash=20000;m.wallet=2000
const wind=t.lots.findIndex(([k])=>k===3)
while(t.lots[wind][1]<4)ok('build',wind,3)
const shop=build(33),pump=build(34),well=build(35)
for(const i of [shop,pump])while(t.lots[i][1]<3)ok('build',i,t.lots[i][0])
assert.ok(stats().electric.served[well]&&stats().electric.served[shop])
const quote=(i,g,count,mode)=>E.life.quote(t,m,stats(),i,g,count,mode)
const reject=(i,k)=>{
 const snap=JSON.stringify([m,t.cash,t.inv,t.properties,t.goods,t.workshop.petrol])
 assert.ok(run('mayorOrder',i,k),'invalid order accepted '+JSON.stringify(k))
 assert.equal(JSON.stringify([m,t.cash,t.inv,t.properties,t.goods,t.workshop.petrol]),snap)
}
const order=(q,g,mode)=>({g,mode,count:q.count,from:q.vendor.i,total:q.total,rev:q.rev})
t.workshop.petrol=15
const gas=quote(pump,3,3,'pickup')
assert.ok(!gas.error)
assert.equal(gas.qty,15);assert.equal(gas.total,3)
assert.equal(gas.expected,12-3-1)
const purchase=order(gas,3,'pickup')
for(const count of [null,-1,.5,0,4,1e20,'3',true,{},[]])reject(pump,{...purchase,count})
reject(pump,{...purchase,from:pump})
reject(pump,{...purchase,rev:11})
reject(pump,{...purchase,total:0})
reject(pump,{...purchase,rev:undefined})
const money=m.wallet,cash=t.cash
t.workshop.petrol=14
reject(pump,purchase)
t.workshop.petrol=15;m.wallet=2
reject(pump,purchase);m.wallet=money
ok('mayorOrder',pump,purchase)
assert.equal(m.wallet,money-3);assert.equal(t.cash,cash+3)
assert.equal(t.workshop.petrol,0);assert.equal(t.properties[pump].stock[3],0)
reject(pump,purchase)
s=JSON.parse(JSON.stringify(s));read()
assert.equal(m.cargo.qty,15)
assert.ok(run('mayorSell',pump))
const drop={g:3,mode:'unload',count:3}
reject(shop,drop)
ok('mayorOrder',pump,drop)
reject(pump,drop)
const station=t.properties[pump]
assert.equal(m.wallet,money-3);assert.equal(station.stock[3],15)
assert.equal(station.week.at(-1).goods,3)
assert.equal(station.queue.length,3)
for(let j=0;j<3;j++)ok('mayorServe',pump,station.queue[0].key)
assert.equal(m.wallet-money,gas.expected)
assert.equal(station.week.at(-1).tax,gas.tax)
const f=t.properties[shop]
ok('mayorPacking',shop,true)
t.goods[0]=3
const fruits=quote(shop,1,3,'courier')
assert.equal(fruits.qty,12)
assert.equal(fruits.local,1)
assert.equal(fruits.total,3*(E.life.wholesale[1]+1)-1)
const box=order(fruits,1,'courier')
t.goods[0]=8
reject(shop,box)
t.goods[0]=3
const prev=m.wallet,treasury=t.cash
ok('mayorOrder',shop,box);reject(shop,box)
assert.equal(m.wallet,prev-fruits.total);assert.equal(t.goods[0],2)
assert.equal(t.cash,treasury+E.life.wholesale[1]-1)
assert.equal(f.boxed[1],12)
for(let j=0;j<3;j++)ok('mayorUnpack',shop,{g:1,rev:f.crateRev||0})
assert.equal(f.stock[1],12);assert.equal(f.boxed[1],0)
ok('mayorAuto',shop,true);ok('mayorPrice',shop,{g:2,v:2})
const coffee=quote(shop,2,3,'courier')
assert.equal(coffee.wages,12);assert.ok(coffee.expected<0)
f.stock[2]=E.life.capacity(t,shop,2)-4
reject(shop,order(coffee,2,'courier'))
ok('mayorOrder',shop,{g:2,mode:'courier'})
assert.equal(f.boxed[2],4)
console.log({firstReceipt:station.receipts.at(-1),gas,fruits,coffee})
