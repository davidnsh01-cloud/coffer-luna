// Pay for deliveries once and reconcile the cash drawer with the wallet,
// even if the shop is closed, short of cash, or reopened from a save.
const assert=require('node:assert/strict')
const T=require('./src/three.js'),geo=require('./src/geo.js'),{byId}=geo(T),E=require('./economy.js')
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
const id=125140,s=E.fresh()
const run=(op,n,k)=>E.act(s,'owner',{id,op,n,k})
const ok=(...args)=>assert.equal(run(...args),'',JSON.stringify(args))
ok('claim')
const t=s.towns[id],m=s.players.owner.mayor,stats=()=>E.stats(t,s)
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
const shop=build(33),pump=build(34),well=build(35),f=t.properties[shop],station=t.properties[pump]
assert(run('mayorRepeat',shop,{g:0,on:true}))
for(const i of [shop,pump])ok('build',i,t.lots[i][0])
assert(stats().electric.served[well]&&stats().electric.served[shop])
for(const i of [shop,pump]){
 assert(run('mayorRepeat',i,{g:i===pump?0:3,on:true}))
 assert(run('mayorRepeat',i,{g:i===pump?3:1,on:1}))
 assert.notEqual(E.act(s,'intruder',{op:'mayorRepeat',id,n:i,k:{g:i===pump?3:1,on:true}}),'')
}
ok('mayorRepeat',shop,{g:0,on:true})
ok('mayorPacking',shop,true)
ok('mayorOpen',shop,false)
const tick=()=>E.advance(s)
tick()
assert.equal(f.cost,0)
ok('mayorOpen',shop,true)
m.wallet=12;tick()
assert.equal(m.wallet,12);assert.equal(f.cost,0)
m.wallet=100
const vendor=E.life.source(t,stats(),0)
ok('mayorOrder',shop,{g:0,mode:'pickup',from:vendor.i})
const cost=f.cost
tick()
assert.equal(f.cost,cost)
assert.equal(m.cargo.qty,6)
ok('mayorOrder',shop,{g:0,mode:'unload'})
tick()
assert.equal(f.cost,cost)
assert.equal(f.boxed[0],6);assert.equal(f.stock[0],0)
assert.equal(f.week.reduce((n,d)=>n+d.goods,0),cost)
ok('mayorPacking',shop,false)
ok('mayorAuto',shop,true);ok('mayorAuto',pump,true)
ok('mayorRepeat',pump,{g:3,on:true})
ok('mayorRepeat',shop,{g:1,on:true})
assert.equal(station.repeat,8);assert.equal(f.repeat,3)
const before=m.wallet,earn=p=>p.gross-p.cost-Math.floor(p.gross/8)
const base=earn(f)+earn(station)
for(let j=0;j<16;j++){
 const clone=E.migrateWorld(JSON.parse(JSON.stringify(s)))
 tick();E.advance(clone)
 assert.deepEqual(clone.towns[id].properties,t.properties)
 assert.deepEqual(clone.players.owner.mayor,m)
 assert.equal(m.wallet-before,earn(f)+earn(station)-base)
 assert.equal(t.workshop.tax,Math.floor(f.gross/8)+Math.floor(station.gross/8))
 for(const p of [f,station]){
  assert.ok(p.week?.length&&p.week.length<=7)
  assert.equal(new Set(p.week.map(d=>d.day)).size,p.week.length)
  assert.ok(p.week.every(d=>d.paid>=d.wages+d.tax&&d.goods>=0&&d.goods<=(p===f?11:3)))
  assert.ok(p.stock.every(n=>Number.isInteger(n)&&n>=0))
 }
}
assert(f.sales>0&&station.sales>0)
const last=f.cost-f.sales // cashier still sells the remaining stock for 1 per ticket
ok('mayorRepeat',shop,{g:0,on:false});ok('mayorRepeat',shop,{g:1,on:false})
tick();tick()
assert.equal(f.cost-f.sales,last)
console.log('Balanced shops over 22 days', {checks:f.sales,fuel:station.sales,tax:t.workshop.tax,wallet:m.wallet,receipts:f.week.length})
