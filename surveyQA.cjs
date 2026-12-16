const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {land,byId}=geo(T),map=id=>geo.streetMap(T,E,byId.get(id))
E.configure(map,byId)
let count=0,seed=13,r=()=>((seed=seed*16807%2147483647)/2147483647)
function area(d){return d.lots.reduce((sum,p)=>sum+Math.abs(p.cell.reduce((a,v,i)=>{let b=p.cell[(i+1)%p.cell.length];return a+v.x*b.z-v.z*b.x},0)),0)}
for(let i=0;i<8;i++){
let id=i?land[i*517].id:0,s=E.fresh()
assert.equal(E.act(s,'u',{op:'claim',id}),'')
let t=s.towns[id],d=map(id),before=area(d),base=t.lots.length
let first=d.lots[t.lots.findIndex(([k])=>k)].v
assert(E.survey(d,t,[first.x,first.z,first.x+d.step,first.z],2).error)
for(let j=0;j<9;j++){
let a=d.lots[Math.floor(base*(.65+.3*r()))].v
let line=[a.x-d.step,a.z,a.x+d.step*2,a.z+d.step*(r()-.5)]
if(j===1&&t.cuts?.length){let p=d.lots.at(-1).v;line=[p.x,p.z-d.step,p.x,p.z+d.step]}
let test=E.survey(d,t,line,2)
if(test.error)continue
let cash=t.cash,n=t.lots.length
assert.equal(E.act(s,'u',{op:'avenue',id,n:line,k:2}),'')
assert.equal(t.cash,cash-test.cost)
assert.equal(t.lots.length,n+test.cut.jobs.length)
d=E.groundMap(JSON.parse(JSON.stringify(t)))
assert.equal(d.lots.length,t.lots.length)
assert(Math.abs(area(d)-before)<1e-5)
let g=E.streetGraph(d)
for(let key in t.roads)assert(g.length[key]>0,key)
let net=E.network(t)
assert(t.lots.every(([k],i)=>!k||net.access[i]&&net.wet[i]))
count++}
E.advance(s);assert(t.lots.length>base)}
assert(count>45)
console.log('Saved streets, area, access and costs OK',count)
{
let s=E.fresh(),id=0,act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
assert.equal(act('claim'),'')
let t=s.towns[0],d=map(id),h=E.network(t),idx=t.lots.findIndex(([k],i)=>!k&&h.wet[i]&&h.value[i]>=40)
assert(idx>=0)
let j=d.nodes.find(a=>a.neighbors.filter(b=>t.roads[E.link(a.num,b.num)]).length>=3)
assert.equal(act('signal',j.num,1),'');assert.equal(t.signals[j.num],1)
assert.equal(act('ward',[idx],1),'');assert.equal(t.wards[idx],1)
let k=+Object.keys(E.demand(t,E.stats(t,s))).find(k=>E.demand(t,E.stats(t,s))[k]>0&&!E.locked(t,+k))
assert.equal(act('paint',[idx],k),'')
E.advance(s);assert(t.sites[idx]>0)
assert(t.haul.length)
for(let i=0;i<2;i++)E.advance(s)
assert.equal(t.lots[idx][0],k)
console.log('Signals, zoning, construction and cargo OK')
}
