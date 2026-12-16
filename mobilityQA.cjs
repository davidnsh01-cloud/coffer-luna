const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {land,byId}=geo(T),map=id=>geo.streetMap(T,E,byId.get(id))
E.configure(map,byId)
for(let i=0;i<32;i++){
 let id=land[i*239].id,s=E.fresh()
 assert.equal(E.act(s,'u',{op:'claim',id}),'')
 let t=s.towns[id],net=E.network(t)
 assert(t.lots.every(([k],j)=>!k||net.access[j]&&net.wet[j]),'disconnected '+id)
 let g=E.streetGraph(map(id))
 assert.deepEqual(E.starter(t,g),t.roads)
 let a=g.lots[0][0],b=g.adj[a].find(v=>!t.roads[E.link(a,v)])
 if(b==null)continue
 let cost=t.cash
 assert.equal(E.act(s,'u',{op:'road',id,n:[a,b],k:4}),'')
 assert(t.walk[E.link(a,b)]&&t.cash===cost-1)
 assert.deepEqual(E.navigatorFor(t)(a,b,true).path,[a,b])
 assert.notDeepEqual(E.plan(t,a,b,true),[a,b])
 assert.deepEqual(E.network(t).access,net.access)
 assert.equal(E.act(s,'u',{op:'road',id,n:[a,b],k:0}),'')
 assert(!t.walk[E.link(a,b)])
}
console.log('32 road networks OK')
