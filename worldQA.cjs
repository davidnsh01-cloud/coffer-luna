const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
const count=Number(process.env.SELENE_WORLD_THREADS)||5
if(isMainThread){
let total={cities:0,lots:0,buildings:0,links:0,broken:0,unserved:0,lines:0,wind:0,disconnected:0,overloaded:0,mains:0,handovers:0,connectedHomes:0,supplied:0,snow:0,added:0,slim:0,defects:0},ends=new Map()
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
if(ends.size||total.broken||total.unserved||total.disconnected||total.overloaded||total.defects)process.exitCode=1}})
worker.on('error',e=>{console.error(e);process.exitCode=1})}
}else{
let T=require('./src/three.js'),g=require('./src/geo.js'),E=require('./economy.js'),{land,byId}=g(T)
E.configure(i=>g.streetMap(T,E,byId.get(i)),byId)
let out={cities:0,lots:0,buildings:0,links:0,broken:0,unserved:0,lines:0,wind:0,disconnected:0,overloaded:0,mains:0,handovers:0,connectedHomes:0,supplied:0,snow:0,added:0,slim:0,defects:0,ends:[]}
for(let i=workerData;i<land.length;i+=count){
let c=land[i],d=g.streetMap(T,E,c),t=E.town(c.id),graph=E.streetGraph(d),roads=E.starter(t,graph)
out.cities++;out.lots+=d.lots.length
const {t:view,stats:power}=E.inheritedLines(t,roads,graph)
if(c.snow)out.snow++
out.lines+=Object.keys(view.electric.lines).length
out.wind+=power.winds.length
out.disconnected+=power.idle.length
out.overloaded+=power.shortage.length
if(!power.winds.length||power.idle.length||power.winter!==!!c.snow||power.generation<power.allLoad-power.heat+Math.ceil(t.pop/14))issuePower()
function issuePower(){
 if(out.defects++<8)console.error('Invalid initial supply',c.id,power.winds.length,power.idle.length,power.winter)
}
// Validate all initial addresses on the very graph used for this town.
// Capitals receive baseline services at handover. Keep native road,
 // wind and parcel checks separate from the claimed city's supply.
{
 const handed=t.village?t:{...t,roads:{},lots:t.lots.map(b=>b.slice())}
 if(handed!==t){E.municipalLots(handed);out.handovers++}
 const links=t===handed?roads:E.starter(handed,graph)
 const claimed=t===handed?view:E.inheritedLines({...handed,roads:null},links,graph).t
 E.pipes.start(claimed)
 const origin=graph.lots[0][0],reach=new Set([origin])
 for(const a of reach)for(const b of graph.adj[a])if(links[E.link(a,b)]>=1)reach.add(b)
 const gates=graph.lots.map((lot,index)=>claimed.lots[index]?.[0]?lot.find((v,j)=>reach.has(v)&&links[E.link(v,lot[(j+1)%lot.length])])??-1:-1)
 const net={gates,access:gates.map(v=>v>=0)}
 const energy=E.electricity(claimed,null,net)
 const u=E.pipes.read(claimed,net,energy,graph)
 out.mains+=Object.keys(claimed.mains.links).length
 out.connectedHomes+=u.households-u.bad
 out.supplied+=u.service[0].delivered
 if(!u.households||u.bad||u.service[0].delivered!==t.pop||u.service[1].delivered!==t.pop||u.service.some(p=>p.capacity<p.delivered)||energy.idle.length||energy.shortage.length){
  if(out.defects++<8)console.error('Invalid starters',c.id,t.pop,u.bad,u.service.map(p=>p.delivered),energy.idle.length,energy.shortage.length)
 }
}
out.added+=d.lots.length-d.coreLots
const issue=reason=>{if(out.defects++<12)console.error('Invalid town perimeter',c.id,reason)}
if(d.lots.length!==E.capacity(c.id)||d.lots.length!==t.lots.length)issue('capacity')
function area(p){let a=p.at(-1),sum=0;for(let b of p){sum+=a.x*b.z-a.z*b.x;a=b}return sum*.5}
let size=0
for(let j=d.coreLots;j<d.lots.length;j++){
 const {cell,v,fit}=d.lots[j]
 if(fit<.52)out.slim++
 size+=area(cell)
 for(let k=0;k<cell.length;k++){
  const a=cell[k],b=cell[(k+1)%cell.length]
  if(a===b||!a.neighbors.includes(b)||!b.neighbors.includes(a))issue('edge')
  if((b.x-a.x)*(v.z-a.z)-(b.z-a.z)*(v.x-a.x)<=0)issue('winding')
 }
}
if(Math.abs(size-area(d.poly)/3)>.001)issue('area')
for(let [n,p] of d.lots.entries())if(t.lots[n][0]){
out.buildings++
if(!p.cell.some((v,j)=>roads[E.link(v.num,p.cell[(j+1)%p.cell.length].num)]))out.unserved++}
for(let [j,path] of d.highways.entries()){
let next=c.near[j]
if(!path.length){if(c.roadLinks.has(next.id))out.broken++;continue}
let {x,z}=path.at(-1)
let pos=c.v.clone().multiplyScalar(E.mapRadius+.127-(x*x+z*z)/(2*E.mapRadius)).addScaledVector(c.east,x).addScaledVector(c.south,z)
out.ends.push([[c.id,next.id].sort().join('/'),...pos.toArray()])
for(let k=1;k<path.length-1;k++){
let a=path[k-1],b=path[k]
if(!a.neighbors.includes(b)||!roads[E.link(a.num,b.num)])out.broken++}}}
parentPort.postMessage(out)}
