const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
const count=6
if(isMainThread){
let total={cities:0,lots:0,buildings:0,links:0,broken:0,unserved:0},ends=new Map()
process.on('beforeExit',()=>{if(total.cities!==23754)process.exitCode=1})
for(let i=0;i<count;i++){
let worker=new Worker(__filename,{workerData:i})
worker.on('message',p=>{
for(let k in total)total[k]+=p[k]
for(let [key,x,y,z] of p.ends){
if(!ends.has(key)){ends.set(key,[x,y,z]);continue}
let [a,b,c]=ends.get(key);ends.delete(key);total.links++
if(!(Math.hypot(x-a,y-b,z-c)<.08))total.broken++}
console.log(total.cities,'cities checked')
if(total.cities===23754){
console.log({...total,missing:ends.size})
if(ends.size||total.broken||total.unserved)process.exitCode=1}})
worker.on('error',e=>{console.error(e);process.exitCode=1})}
}else{
let T=require('./src/three.js'),g=require('./src/geo.js'),E=require('./economy.js'),{land,byId}=g(T)
E.configure(i=>g.streetMap(T,E,byId.get(i)),byId)
let out={cities:0,lots:0,buildings:0,links:0,broken:0,unserved:0,ends:[]}
for(let i=workerData;i<land.length;i+=count){
let c=land[i],d=g.streetMap(T,E,c),t=E.town(c.id),graph=E.streetGraph(d),roads=E.starter(t,graph)
out.cities++;out.lots+=d.lots.length
for(let [n,p] of d.lots.entries())if(t.lots[n][0]){
out.buildings++
if(!p.cell.some((v,j)=>roads[E.link(v.num,p.cell[(j+1)%p.cell.length].num)]))out.unserved++}
for(let [j,path] of d.highways.entries()){
let next=c.near[j]
if(!path.length){if(c.roadLinks.has(next.id))out.broken++;continue}
let {x,z}=path.at(-1)
let pos=c.v.clone().multiplyScalar(4000+.127-(x*x+z*z)/8000).addScaledVector(c.east,x).addScaledVector(c.south,z)
out.ends.push([[c.id,next.id].sort().join('/'),...pos.toArray()])
for(let k=1;k<path.length-1;k++){
let a=path[k-1],b=path[k]
if(!a.neighbors.includes(b)||!roads[E.link(a.num,b.num)])out.broken++}}}
parentPort.postMessage(out)}
