const assert=require('node:assert/strict'),E=require('./economy'),geo=require('./src/geo'),T=require('./src/three')
const {land,byId}=geo(T)
E.configure(i=>geo.streetMap(T,E,byId.get(i)),byId)
for(const c of [land.find(c=>c.hasRiver&&!c.near.some(n=>n.r<0)),land.find(c=>c.hasLake),land.find(c=>c.near.some(n=>n.r<0)),land.find(c=>!c.hasLake&&!c.hasRiver&&!c.near.some(n=>n.r<0))]){
 const id=c.id,coast=c.near.some(n=>n.r<0)
 let s=E.fresh(),act=(op,n,u='p')=>E.act(s,u,{op,n,k:0,id})
 assert(!act('claim'))
 let t=s.towns[id];t.cash=2000
 const a=E.stats(t,s)
 assert.equal(a.fishery,null)
 assert(act('fishery',0,'other'))
 if(!coast&&!c.hasRiver&&!c.hasLake){
  assert(act('fishery',0));assert(act('bank',0));continue
 }
 assert(!act(coast?'seaside':'bank',0))
 assert(!act(coast?'seaside':'bank',1))
 assert(!act('fishery',0));assert(act('fishery',0))
 assert(!act('fishery',1));assert(act('fishery',2))
 assert.equal(t.cash,1735)
 s=JSON.parse(JSON.stringify(s));t=s.towns[id]
 for(let j=0;j<9;j++){
  const stock=t.fishBox||0,f=E.stats(t,s).fishery
  E.advance(s)
  assert.equal(stock+f.catchToday,t.fishBox+t.lastCatch.delivered)
  assert.ok(t.fishBox>=0&&t.fishBox<=8)
 }
 console.log(id,t.fishTotal,t.fishBox,t.lastCatch.delivered)
 assert.ok(t.fishTotal>0)
 t.fishBox=8
 const total=t.fishTotal
 assert.equal(E.stats(t,s).fishery.catchToday,0)
 E.advance(s)
 assert.equal(t.fishTotal,total)
 t.fishBox=0;t.day=19
 const winter=E.stats(t,s).fishery.catchToday
 t.day=7
 assert.ok(winter<E.stats(t,s).fishery.catchToday)
 for(let i=0;i<t.lots.length;i++)if(E.network(t).access[i])t.lots[i]=[24,4]
 assert.equal(E.stats(t,s).fishery.catchToday,0)
}
