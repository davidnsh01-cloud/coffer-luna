const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,mode,city]=process.argv.slice(2)
run(async({page,init,save})=>{
 const dry=await page.evaluate(()=>{
  for(const c of land)biomeColors(c)
  const desc=c=>[c.id,title(c.id),+c._arid.toFixed(2)]
  return {named:land.filter(c=>/Ланхил|Славдель/.test(title(c.id))).map(desc).slice(0,12),sample:land.filter(c=>c._arid>.79&&!c.snow&&!c.high).slice(0,6).map(desc)}
 })
 console.log(dry)
 const id=+city||dry.named.find(v=>v[2]>.55&&v[1].includes('Вельона'))?.[0]||dry.sample[0][0]
 await init(id)
 const info=await page.evaluate(()=>{
  const d=current()
  const candidates=d.ps.filter(p=>p.front&&p.k&&p.facePoint),pick=candidates.find(p=>p.k===11)||candidates.find(p=>p.k===1)||candidates[0]
  window.targetDry=pick
  if(!pick)throw Error('No lots')
  cameraAt(d,pick._spot||pick.v,{aim:pick.facePoint.clone().sub(pick._spot||pick.v),angle:.21,tilt:.45,z:1160,anchor:0,night:true})
  tickCity(3)
  const plants={},soils=new Set()
  for(const m of d.gardens.children){
   if(m.userData.soil)soils.add(m.material.fragmentShader)
   else plants[m.geometry.userData.species||m.geometry.id]=(plants[m.geometry.userData.species||m.geometry.id]||0)+m.count
  }
  return {id:d.c.id,index:d.ps.indexOf(pick),plants,palms:d.palms.length,soils:[...soils].map(s=>s.slice(-104))}
 })
 console.log(info)
 if(out){
  await save('dry-night.png')
  await page.evaluate(()=>captureTime(false))
  await save('dry-day.png')
  await page.evaluate(()=>{
   const d=current(),v=d.palms[0]||targetDry.v
   cameraAt(d,v,{angle:.68,tilt:.137,z:2410,anchor:.57})
  })
  await save('dry-trees.png')
 }
 if(mode!=='before'){
  assert(info.soils.length>0&&info.soils.every(s=>s.includes('vec4(0.,0.,0.,')||s.includes('vec4(.0,.0,.0,')))
  assert(Object.keys(info.plants).length>=6&&info.palms>0)
 }
},{out,game:mode==='before'?process.env.BASELINE:undefined,mobile:mode==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
