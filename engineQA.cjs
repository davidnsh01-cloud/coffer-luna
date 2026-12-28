let T=require('./src/three.js'),g=require('./src/geo.js'),E=require('./economy.js'),{byId}=g(T),assert=require('assert/strict');E.configure(i=>g.streetMap(T,E,byId.get(i)),byId)
let s=E.fresh(),b=byId.get(0).near.find(c=>c.r>=0).id
for(let id of [0,b])assert.equal(E.act(s,'u',{op:'claim',id}),'')
let t=s.towns[0],v=s.towns[b],act=(op,n,k)=>E.act(s,'u',{op,id:0,n,k})
assert.equal(act('route',b),'');assert.equal(act('trade',b,2),'');let q=t.goods[2]
E.advance(s);assert.equal(t.goods[2],q+t.output[2]);E.advance(s);assert.equal(t.inbound.length,0)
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
