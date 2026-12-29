let T=require('./src/three.js'),g=require('./src/geo.js'),E=require('./economy.js'),{byId}=g(T),assert=require('assert/strict');E.configure(i=>g.streetMap(T,E,byId.get(i)),byId)
let s=E.fresh(),b=byId.get(0).near.find(c=>c.r>=0).id
for(let id of [0,b])assert.equal(E.act(s,'u',{op:'claim',id}),'')
let t=s.towns[0],v=s.towns[b],act=(op,n,k)=>E.act(s,'u',{op,id:0,n,k})
assert.equal(act('route',b),'');assert.equal(act('trade',b,2),'');let q=t.goods[2]
E.advance(s);assert.equal(t.goods[2],q+t.output[2]);E.advance(s);assert.equal(t.inbound.length,0)
// The town pays only for the quote it saw, including after reloading an
// old save or retrying the same request. A parcel reserves five places.
{
 const world=JSON.parse(JSON.stringify(s)),buyer=world.towns[0],seller=world.towns[b]
 const proposal=()=>E.importOffer(world,buyer,b,0)
 const send=k=>E.act(world,'u',{op:'trade',id:0,n:b,k})
 const accounts=()=>[buyer.cash,seller.cash,buyer.goods[0],seller.goods[0],buyer.inbound.length,buyer.treasury.seq]
 buyer.cash=500;buyer.goods[0]=95;seller.goods[0]=80
 const stale=proposal().order
 seller.goods[0]=38
 const live=proposal()
 assert.notEqual(stale.cost,live.order.cost)
 const before=accounts()
 assert.match(send(stale),/устарел/)
 assert.match(send({...live.order,due:live.order.due-1}),/устарел/)
 assert.deepEqual(accounts(),before)
 assert.equal(live.free,5)
 assert.equal(live.order.via,'road')
 assert.equal(live.order.due,buyer.day+2)
 assert.equal(send(JSON.parse(JSON.stringify(live.order))),'')
 const paid=accounts()
 assert.deepEqual(paid,[500-live.order.cost,before[1]+live.order.cost,95,33,1,before[5]+1])
 assert.equal(proposal().reserved,5)
 assert.equal(proposal().free,0)
 assert.match(send(live.order),/устарел/)
 assert.match(send(proposal().order),/складе/)
 assert.deepEqual(accounts(),paid)
 E.advance(world);E.advance(world)
 assert.equal(buyer.goods[0],100)
 assert.equal(buyer.inbound.length,0)
}
let d=g.streetMap(T,E,byId.get(0)),idx=t.lots.findIndex(([k])=>k===18),save=structuredClone(t.roads)
for(let a of d.lots[idx].cell)for(let n of a.neighbors)assert.equal(act('road',[a.num,n.num],0),'')
assert(!E.network(t).access[idx]);E.advance(s);assert(t.runs.every(r=>r.i!==idx&&r.j!==idx));t.roads=save
assert.equal(act('scale'),'');E.advance(s);assert.equal(act('scale'),'')
let free=()=>t.lots.findIndex(([k],i)=>!k&&E.network(t).wet[i]),build=k=>{let n=free(),err=act('build',n,k);assert.equal(err,'')
 let line=E.wirePlan(t,s,n)
 if(line?.keys.length)assert.equal(act('feeder',n,'tap'),'')
 assert.ok(E.stats(t,s).electric.served[n],'New workshop must have a live connection')
 return n}
t.cash=5000;let n=build(3);act('build',n,3);act('build',n,3)
for(let k of [22,23,24,10,19,20,21])build(k)
let cargo=new Set()
for(let i=0;i<16;i++){E.advance(s);for(let r of t.runs)if(r.r>=0)cargo.add(r.r)}
console.log('cargo',Array.from(cargo),'pop',E.population(t),E.stats(t,s).health)
assert.equal(cargo.size,9)
// Exercise all six economies at both starting sizes. A small village
// with four homes has only 32 beds until its player builds more housing.
const seen=new Set(),initial=new Map();s=E.fresh()
for(const [id] of byId){
 const key=E.kindOf(id)+'/'+E.hub(id)
 if(seen.has(key))continue
 assert.equal(E.act(s,'u'+id,{id,op:'claim'}),'')
 seen.add(key);initial.set(id,s.towns[id].pop)
}
assert.equal(seen.size,12)
for(let j=0;j<48;j++)E.advance(s)
for(const a of Object.values(s.towns)){
 const st=E.stats(a,s)
 console.log(E.kindOf(a.id),a.id,initial.get(a.id),a.pop,a.cash,st.health,st.power,st.fed,st.sewer)
 assert(Number.isFinite(a.cash))
 if(E.hub(a.id))assert(a.pop>65)
 else assert(a.pop>=initial.get(a.id)&&a.pop<=st.beds)
}
console.log('OK')
