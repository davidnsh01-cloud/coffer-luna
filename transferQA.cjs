const T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js'),assert=require('node:assert/strict')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let count=0
for(let id of [11000,4000,3000,89096]){
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
act('claim');let t=s.towns[id];t.cash=9000
for(let d=0;d<10;d++){
act('tick')
if((t.lines||[]).length<3){let r=E.busOptions(t)[0];if(r)assert(!act('bus',r.i,r.j))}
for(let p of t.families)if(p.transfer!=null){
assert(p.bus!==p.transfer&&t.lines[p.bus].riders>0&&t.lines[p.transfer].riders>0)
count++;console.log(id,d,p.bus,p.transfer);assert(!act('busChange',p.transfer,0));assert.equal(p.bus,undefined);assert.equal(p.transfer,undefined);break}}}
assert(count)

