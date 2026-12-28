// Full-size infill, courtyard entrances and stable addresses after a reload.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const ids=(process.argv[2]||'117074,171046,79111,3257,113145,134009,186055,148034,80114,9009,38040,161122,110063,43021').split(',').map(Number)
const growth=process.argv.includes('--infill')
const plans=ids.map(id=>[id,growth])
// Smaller starter blocks leave the old 117074 infill site open.
 // Keep that survey, and add occupied courts in two dense settlements.
if(!process.argv[2])for(const id of [79111,69135,69209,10026,2000])plans.push([id,true])
run(async({page,init})=>{
 await init(10026)
 const result=await page.evaluate(plans=>{
  const base=s,stats={towns:0,built:0,plots:0,moved:0,courts:[],paths:0,reloads:0,links:0,errors:[]}
  const undo=()=>{for(const d of cache.values())drop(d)}
  for(const [id,expand] of plans){
   undo()
   s=E.fresh();s.epoch=175
   const doAction=(op,n,k)=>{
    const error=E.act(s,'surveyor',{op,id,n,k})
    if(error)throw Error(op+' '+id+' '+error)
   }
   doAction('claim')
   const town=s.towns[id]
   town.cash=2e6;town.peak=77000
   const net=E.network(town),sites=[]
   for(const [i,[b]] of town.lots.entries())if(!b&&net.access[i]&&E.serviceFit(town,i)&&
    !town.fields?.[i]&&!town.sites?.[i]&&!town.zones?.[i])sites.push(i)
   const build=expand?[25,26,8,13,1,11,7,14,5,4,3,9,2,16,9,10]:[26]
   let built=0
   for(const n of sites){
    if(built===build.length)break
    const k=build[built]
    if(E.act(s,'surveyor',{op:'build',id,n,k}))continue
    if(k===7||k===14)for(let j=0;j<2;j++)doAction('build',n,k)
    built++;stats.built++
   }
   if(!built||[79111,69135,69209].includes(id)&&built!==build.length)throw Error('Infill incomplete '+id)
   const graph=E.streetGraph(E.groundMap(town))
   const original=JSON.stringify([town.lots,town.roads,E.network(town).access])
   const check=(ok,error,...args)=>{if(!ok)stats.errors.push([id,error,...args])}
   const snapshot=JSON.stringify(s)
   function survey(reloaded){
    Regional.sync()
    const t=s.towns[id],d=district(byId.get(id)),{step,ps}=d
    const layout={source:d.footways,controls:d.controls,step,lots:d.lots,c:d.c}
    const view=E.streetGraph(d)
    for(const k of ['lots','adj','main','fit','length']){
     check(JSON.stringify(view[k])===JSON.stringify(graph[k]),'graph',k)
    }
    check(JSON.stringify([t.lots,t.roads,E.network(t).access])===original,'save')
    const rows=[]
    for(const [i,p] of ps.entries()){
     check(p.k===t.lots[i][0],'address',i)
     if(!p.k)continue
     const a=p._spot,r=.24*step,dir=p.facePoint.clone().sub(a).normalize()
     const side=V(dir.z,0,-dir.x),host=p.carGate?p:p.parkingHost
     check(Math.abs(plotScale(p.k)*p._spotSetback-.24)<1e-6,'scale',i)
     check(p.front&&host?.carGate,'entrance',i)
     for(const x of [-r,r])for(const z of [-r,r])
      check(insideLot(p,a.clone().addScaledVector(dir,x).addScaledVector(side,z)),'corner',i)
     rows.push([i,p.k,a.x,a.z,dir.x,dir.z,p.movedFrom,ps.indexOf(host),!!p.court])
     if(!reloaded){
      stats.plots++
      if(p.movedFrom!=null)stats.moved++
     }
     if(!p.court)continue
     if(!reloaded)stats.courts.push([id,i,p.k])
     const to=ps.find(q=>q.k&&q!==p&&!q.court&&q.front&&districtGate(d,q))
     const gates=[districtGate(d,p),districtGate(d,to)]
     const path=Footways.route({pavement:{layout,from:p,to},pts:[a,to._spot],gates})
     check(path?.paved,'pavement',i,ps.indexOf(to))
     if(!path)continue
     const entry=layout.graph.entries.get(p).p
     const origin=gates[0]?.point||a
     const len=origin.distanceTo(entry)
     check(entry.distanceTo(p.front)<step*.55,'kerb',i,entry.distanceTo(p.front)/step)
     for(const [j,q] of ps.entries())if(q.k&&q!==p){
      const distance=segPointDist(origin.x,origin.z,entry.x,entry.z,q._spot.x,q._spot.z)
      check(distance>.29*step,'path through lot',i,j,distance/step)
     }
     for(let u=0;u<21;u++){
      const q=mix(origin,entry,u/20)
      check(shoreClear(d,q.x,q.z,step*.05),'shore',i,u)
     }
     stats.paths++
     stats.links+=path.marks.length
     rows.push([len,path.n,path.length,path.marks.length])
    }
    return JSON.stringify(rows)
   }
   const first=survey(false)
   undo()
   s=JSON.parse(snapshot)
   const second=survey(true)
   check(first===second,'moved on reload')
   stats.reloads++
   stats.towns++
  }
  undo();s=base;Regional.sync()
  return stats
 },plans)
 console.log(JSON.stringify(result))
 assert.equal(result.reloads,plans.length)
 assert.deepEqual(result.errors,[])
 assert.equal(result.paths,result.courts.length*2)
 if(!process.argv[2])for(const id of [10026,2000])assert.ok(result.courts.some(c=>c[0]===id),'courtyard in '+id)
},{mobile:process.argv.includes('mobile')}).catch(e=>{console.error(e);process.exitCode=1})
