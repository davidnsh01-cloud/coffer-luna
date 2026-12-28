// Check district-space coordinates after batching, including the lower
// detail tier. Only synthetic test sessions, no stored player data.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out]=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(55060,true,13)
 const results=await page.evaluate(()=>{
  const result=[]
  for(const id of [55060,72078,10026,125140]){
   const c=byId.get(id),kept=cache.has(id),d=district(c)
   if(!d.buildings)buildModels(d)
   if(!d.gardens)growGardens(d)
   const ground=terrainContact(d)
   const trees=[...d.streetTrunks,...d.forestTrunks],logs=[...d.deadwood,...d.plotTimber]
   const buried=trees.filter(t=>Botany.collides(logs,t.x,t.z,t.r)).length
   const floating=d.forestTrunks.filter(t=>{
    const candidate=d.pines.find(p=>p[0]===t.x&&p[2]===t.z)
    return Math.abs(candidate[1]-groundSampler(d)(t.x,t.z,candidate[1]))>.002
   }).length
   const missing=logs.filter(t=>!ground.strikes(t.x,t.z,.001)).length
   const plants=[...new Set(d.gardens.children.map(m=>m.userData.plant))].sort()
   const swatch=(d.works||[]).every(w=>Number.isInteger(Finishes.tint(w.finish)))
   const houses=d.works.filter(w=>w.finish.k===1),canopies=d.verandas||0
   const winter=c.snow,palms=d.palms.length
   result.push({id,winter,trees:trees.length,logs:logs.length,missing,buried,floating,plants,swatch,houses:houses.length,canopies,palms})
   if(!kept)drop(d)
  }
  return result
 })
 console.log(results)
 for(const r of results){
  assert(r.trees>5);assert.equal(r.buried+r.missing+r.floating,0);assert(r.swatch)
  if(r.winter)assert(['juniperSnow','rowan'].every(p=>r.plants.includes(p)))
 }
 const coast=results[0]
 assert(coast.canopies===coast.houses&&coast.canopies>0)
 assert(coast.palms>0&&coast.plants.includes('heliconia')&&coast.plants.includes('canna'))
 assert(results.some(r=>r.plants.includes('lavender')&&r.plants.includes('rudbeckia')))
 assert(results.some(r=>r.logs>0))
 if(out){
  await page.evaluate(()=>{
   const d=current(),lot=d.lots.find(p=>p.k===1),v=lot._spot||lot.v
   cameraAt(d,v,{z:mobile?3800:3500,angle:.55,tilt:.244,anchor:.343,aim:lot.facePoint.clone().sub(v)})
  })
  await save(mode+'-cottage.jpg',3)
  await page.evaluate(()=>{
   const d=current(),m=d.gardens.children.filter(m=>m.userData.plant==='heliconia').sort((a,b)=>b.count-a.count)[0]
   const v=V().setFromMatrixPosition(new T.Matrix4().fromArray(m.instanceMatrix.array))
   cameraAt(d,v,{z:7200,angle:.27,tilt:.44,anchor:.066})
  })
  await save(mode+'-flowers.jpg',3)
 }
},{mobile,out,width:mobile?412:1120,height:mobile?837:780}).catch(e=>{console.error(e);process.exitCode=1})
