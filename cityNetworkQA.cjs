const assert=require('node:assert/strict'),fs=require('node:fs')
const T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T),s={towns:{}}
let built=0
E.configure(i=>{built++;return geo.streetMap(T,E,byId.get(i))},byId)
const nav=new Function('byId','s','R','StreetUnits','E',fs.readFileSync('./src/intercity.js','utf8')+'\nreturn Intercity')(byId,s,E.mapRadius,{metres:11.25},E)
const unseen=new Set(byId.keys())
let groups=0,paths=0,longest=0
while(unseen.size){
 const start=unseen.values().next().value,all=new Set([start])
 for(const id of all)for(const n of byId.get(id).roadLinks)all.add(n)
 const tree=nav.tree(start)
 for(const id of all){
  unseen.delete(id)
  const trip=tree(id)
  assert.ok(trip)
  assert.equal(trip.ids[0],id);assert.equal(trip.ids.at(-1),start)
  longest=Math.max(longest,trip.ids.length)
  assert.equal(new Set(trip.ids).size,trip.ids.length)
  for(let j=1;j<trip.ids.length;j++)assert.ok(byId.get(trip.ids[j-1]).roadLinks.has(trip.ids[j]))
  paths++
 }
 if(unseen.size)assert.equal(tree(unseen.values().next().value),null)
 groups++
}
assert.equal(paths,23754);assert.equal(built,0)
const from=byId.get(10026),target=10039,other=10029
assert.deepEqual(nav.tree(target)(from.id).ids,[10026,10039])
assert.deepEqual(nav.tree(other)(from.id).ids,[10026,10039,10029])
function add(c){
 const t=s.towns[c.id]=E.town(c.id)
 const graph=E.streetGraph(geo.streetMap(T,E,c))
 t.roads=E.starter(t,graph)
 return t
}
const a=add(from),b=add(byId.get(other))
assert.deepEqual(nav.tree(other)(from.id).ids,[10026,10039,10029])
a.routes=[other];b.routes=[from.id]
function pave(t,c,i){
 const g=geo.streetMap(T,E,c),path=g.optional[c.near.findIndex(q=>q.id===i)]
 for(let j=1;j<path.length-1;j++)t.roads[E.link(path[j-1].num,path[j].num)]=3
}
pave(a,from,other);pave(b,byId.get(other),from.id)
assert.deepEqual(nav.tree(other)(from.id).ids,[10026,10029])
a.roads={}
assert.equal(nav.tree(other)(from.id),null)
console.log({paths,groups,longest})
