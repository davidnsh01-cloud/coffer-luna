const assert=require('node:assert/strict'),T=require('./src/three'),geo=require('./src/geo'),E=require('./economy')
const {byId,land}=geo(T)
E.configure(i=>geo.streetMap(T,E,byId.get(i)),byId)
let s=E.fresh()
const coast=c=>c.near.some(v=>v.r<0)
let a=land.find(c=>coast(c)&&c.near.some(v=>v.r>=0&&coast(v)&&v.near.some(n=>n.r<0&&c.near.includes(n))))
let b=a.near.find(v=>v.r>=0&&v.near.some(n=>n.r<0&&a.near.includes(n)))
function act(id,op,n,k){return E.act(s,'u',{id,op,n,k})}
for(let c of [a,b]){
 assert(!act(c.id,'claim','village',0))
 const t=s.towns[c.id];t.peak=1000
 assert(!act(c.id,'build',E.suggestLot(t,28),28))
 assert(!act(c.id,'seaside',0))
 assert(act(c.id,'seaside',0))
 assert(!act(c.id,'seaside',1))
}
assert(!act(a.id,'freight',b.id,2))
assert(!act(a.id,'trade',b.id,0))
assert(s.towns[a.id].inbound[0].sea)
s=JSON.parse(JSON.stringify(s))
for(let i=0;i<4;i++)E.advance(s)
assert.equal(s.towns[a.id].seaDelivered,5)
let inland=land.find(c=>!coast(c))
s=E.fresh()
assert(!act(inland.id,'claim','village',0))
assert(act(inland.id,'seaside',0))
console.log('Beach validation, two ports and 5 units delivered OK')
for(const warm of [false,true]){
 const {id}=land.find(c=>coast(c)&&(Math.abs(c.v.y)<.42)===warm)
 s=E.fresh()
 assert(!act(id,'claim','village',0))
 const t=s.towns[id],read=()=>E.stats(t,s).tourism
 assert(!act(id,'seaside',0))
 assert(!act(id,'seaside',1))
 t.day=19
 assert.equal(read().visitors>0,warm)
 t.day=7
 assert(read().visitors>0)
 assert(act(id,'beachAward'))
 t.beachVisits=50
 assert(!act(id,'beachAward'))
 assert(act(id,'beachAward'))
 const n=E.suggestLot(t,23)
 t.lots[n]=[23,2]
 assert(read().quality<55)
 assert.equal(read().visitors,0)
 t.lots.find(x=>x[0]===17)[1]=4
 assert(read().quality>=80)
 console.log(warm?'warm':'cool','winter, pollution, cleanup and reward OK')
}
