let T=require('./src/three.js'),g=require('./src/geo.js'),E=require('./economy.js'),{byId}=g(T),assert=require('assert/strict')
E.configure(i=>g.streetMap(T,E,byId.get(i)),byId)
let s=E.fresh()
E.act(s,'mayor',{op:'claim',id:0})
let t=s.towns[0],farm=t.lots.findIndex(([k])=>k===2)
assert(!E.act(s,'mayor',{op:'build',n:farm,k:2,id:0}))
let n=t.lots.findIndex(([k])=>k===12)
if(n<0){n=t.lots.findIndex(([k])=>k===4);t.lots[n]=[12,1]}
for(let i=0;i<9;i++){
let order=E.cityOrder(t)
t.inv[n]={[order.item]:40}
E.advance(s)
console.log(t.day,t.cash,t.lastOrder)
assert(t.lastOrder.delivered===order.units&&t.sold>=order.price*order.units)}

