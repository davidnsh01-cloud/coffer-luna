// Run standalone, or pass the path to a previous release to exercise
// that exact surveyor and save format. No player storage is opened.
const assert=require('node:assert/strict'),path=require('node:path')
const T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {land,byId}=geo(T),archive=process.argv[2]&&path.resolve(process.argv[2])
delete require.cache[require.resolve('./economy.js')]
const old=require(archive?path.join(archive,'economy.js'):'./economy.js')
const legacy=archive?require(path.join(archive,'src/geo.js')):geo
const then=archive?legacy(T).byId:byId
const base=archive?old:{...old,mapRadius:E.coreRadius,capacity:E.coreCapacity}
const core=id=>legacy.streetMap(T,base,then.get(id))
const now=id=>geo.streetMap(T,E,byId.get(id))
old.configure(core,then)
const clone=x=>JSON.parse(JSON.stringify(x))
function area(d){
 return d.lots.reduce((s,p)=>s+.5*Math.abs(p.cell.reduce((w,a,i)=>{
  const b=p.cell[(i+1)%p.cell.length]
  return w+a.x*b.z-a.z*b.x
 },0)),0)
}
function edit(engine,s,id,n,ring=false){
 const t=s.towns[id]
 let done=0
 for(let i=1;i<=100&&done<n;i++){
  const d=engine.groundMap(t),range=d.lots.length
  const first=ring?range-(E.capacity(id)-E.coreCapacity(id)):Math.floor(range*.56)
  const a=d.lots[first+(i*53)%(range-first)].v
  const u=Math.cos(i*3.72)*d.step*1.05,v=Math.sin(i*3.72)*d.step*1.05
  const line=[a.x-u,a.z-v,a.x+u,a.z+v],k=done%2?4:2
  const job=engine.survey(d,t,line,k)
  if(job.error||ring&&!job.cut.jobs.some(([j])=>j>=first))continue
  assert.equal(engine.act(s,'u',{op:'avenue',id,n:line,k}),'')
  done++
 }
 assert.equal(done,n,'Missing street in '+id)
}
// Prove that the annex is live land. Remove and rebuild a new street,
// then join that street to the water network and settle the address.
function construct(s,id,start){
 const t=s.towns[id],d=E.groundMap(t),h=E.network(t)
 for(let i=start;i<t.lots.length;i++){
  if(h.access[i]||t.lots[i][0]||!E.serviceFit(t,i))continue
  const cell=d.lots[i].cell
  for(let j=0;j<cell.length;j++){
   const a=cell[j].num,b=cell[(j+1)%cell.length].num,key=E.link(a,b)
   if(t.roads[key]||t.walk?.[key]||E.plan(t,a,b).length!==2)continue
   const trial=clone(s),p=trial.towns[id]
   const road=k=>E.act(trial,'u',{op:'road',id,n:[a,b],k})
   assert.equal(road(2),'')
   assert.equal(p.roads[key],2)
   assert.equal(road(0),'')
   assert(!p.roads[key]&&!E.network(p).access[i])
   assert.equal(road(2),'')
   if(!E.network(p).wet[i]){
    const from=d.lots[0].cell[0].num
    assert.equal(E.act(trial,'u',{op:'road',id,n:[from,a],k:2}),'')
   }
   assert(E.network(p).wet[i],'missing water at '+id+'/'+i)
   const error=E.act(trial,'u',{op:'build',n:i,k:1,id})
   assert.equal(error,'','construction at '+id+'/'+i+' '+error)
   const saved=E.migrateWorld(clone(trial)).towns[id]
   assert.equal(saved.lots[i][0],1)
   assert(saved.roads[key]&&E.network(saved).wet[i])
   assert(E.groundMap(saved).lots[i].v.distanceTo(d.lots[i].v)<1e-8)
   return 1
  }
 }
 return 0
}
const sample=[0,10026,55060,...[3,249,1457,3888,6334,9924,15000,21888].map(i=>land[i].id)]
let migrated=0,oldCuts=0,newCuts=0,settled=0
const cases=[]
for(const [key,id] of sample.entries()){
 const s=old.fresh()
 if(archive)assert.equal(old.act(s,'u',{op:'claim',id}),'')
 else{
  s.players.u={ids:[id],region:null}
  const t=s.towns[id]=old.town(id)
  t.lots.length=E.coreCapacity(id)
  Object.assign(t,{traffic:{},fund:[100,100,100],runs:[],inv:{},walk:{},roads:old.starter(t)})
 }
 const t=s.towns[id]
 t.cash=3000
 const n=key%4
 edit(old,s,id,n);oldCuts+=n
 const before=old.groundMap(t)
 assert.equal(before.lots.length,t.lots.length)
 const idx=t.lots.findLastIndex(([k])=>!k)
 t.wards={[idx]:1}
 if(n)t.fields={[idx]:12}
 const snap=clone(t)
 // The browser reads its local JSON before geographic initialisation.
 const loaded=E.migrateWorld(clone(s))
 assert.equal(loaded.towns[id].extendTrunks,true)
 cases.push({id,snap,before,loaded,original:s})
}
E.configure(now,byId)
for(const {id,snap,before,loaded,original} of cases){
 E.extendWorld(loaded)
 const t=loaded.towns[id],d=E.groundMap(t),n=snap.lots.length
 // A pre-configured server must reach the identical state in one pass.
 assert.deepEqual(E.migrateWorld(clone(original)),loaded)
 assert.deepEqual(E.migrateWorld(clone(loaded)),loaded)
 assert.equal(t.lots.length,n+E.capacity(id)-E.coreCapacity(id))
 assert.equal(t.lots.length,d.lots.length)
 assert.deepEqual(t.lots.slice(0,n),snap.lots)
 assert(t.lots.slice(n).every(([k,l])=>!k&&!l))
 for(const k of ['cash','wards','fields','walk','cuts'])assert.deepEqual(t[k],snap[k])
 const g=E.streetGraph(d)
 for(const [k,v] of Object.entries(snap.roads))assert.equal(t.roads[k],v)
 for(const k of Object.keys({...t.roads,...t.walk}))assert(g.length[k]>0,'stale road '+k)
 for(const [i,v] of before.nodes.entries()){
  assert.equal(d.nodes[i].num,i)
  assert(v.distanceTo(d.nodes[i])<1e-7,'junction '+i+' in '+id)
 }
 for(const [i,p] of before.lots.entries()){
  assert(p.v.distanceTo(d.lots[i].v)<1e-7,'lot '+i+' in '+id)
  assert.deepEqual(d.lots[i].cell.map(v=>v.num),p.cell.map(v=>v.num))
 }
 const ratio=area(d)/area(before)
 assert(Math.abs(ratio-1.5)<.00001,'area ratio '+ratio)
 const net=E.network(t),prior=old.network(snap)
 assert(t.lots.every(([k],i)=>!k||(!prior.access[i]||net.access[i])&&(!prior.wet[i]||net.wet[i])))
 settled+=construct(loaded,id,n)
 edit(E,loaded,id,2,true);newCuts+=2
 const save=clone(loaded),round=E.migrateWorld(clone(save))
 assert.deepEqual(round,save)
 const replay=E.groundMap(round.towns[id]),newGraph=E.streetGraph(replay)
 assert.equal(replay.lots.length,t.lots.length)
 assert(Math.abs(area(replay)-area(d))<1e-5)
 assert.deepEqual(newGraph,E.streetGraph(E.groundMap(t)))
 for(const k of Object.keys({...t.roads,...t.walk}))assert(newGraph.length[k]>0)
 migrated++
}
assert.equal(settled,cases.length,'Missing a buildable new street')
console.log({migrated,oldCuts,newCuts,settled,release:!!archive,area:1.5})
