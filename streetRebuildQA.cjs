// Level-up renders one parcel under its own animated parent. A visual
// bounce cannot translate its physical objects to the town origin.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(1031,false,13)
 const diff=await page.evaluate(()=>{
  auto=false
  const d=current(),a=streetDistrict(d)
  const ids=[]
  for(const site of a.sites.slice().sort((a,b)=>b.x*b.x+b.z*b.z-a.x*a.x-a.z*a.z)){
   if(d.works.some(o=>o.index===site.i)&&![7,14].includes(site.k)&&
    !ids.some(j=>d.lots[j].k===site.k))ids.push(site.i)
  }
  const pairs=[],stamp=(test,i)=>{
   const f=test.sites.find(o=>o.i===i),values=[]
   for(let j=-11;j<=11;j++)for(let k=-11;k<=11;k++){
    for(const o of [f,{x:0,z:0}]){
     const x=o.x+f.r*j/10,z=o.z+f.r*k/10
     values.push(+test.walls(x,z,.01),+(test.barrier(x,z,.89)==='solid'),Math.round(test.floor(x,z).y*1e5))
    }
   }
   return {values,fixtures:test.fixtures.filter(b=>b.site?.i===i).map(b=>[b.kind,Math.round(b.x*1e4),Math.round(b.z*1e4)])}
  }
  let old=a
  const park=j=>+isPark(d.lots[j].k)
  for(const i of ids.sort((i,j)=>park(j)-park(i)).slice(0,8)){
   const before=stamp(a,i)
   rebuild(i,true)
   if(!d.popGroup||!old.changed()||!d.works.some(o=>o.index===i&&o.pop))throw Error('Missing animated rebuild '+i)
   d.popGroup.scale.y=.26
   const up=streetDistrict(d),m=stamp(up,i)
   const changed=before.values.reduce((n,x,j)=>n+(m.values[j]!==x),0)
   pairs.push({i,kind:d.lots[i].k,probes:m.values.length,changed,aligned:JSON.stringify(m.fixtures)===JSON.stringify(before.fixtures)})
   old=up
  }
  return pairs
 })
 console.log(JSON.stringify(diff))
 assert(diff.length>=3&&diff.some(d=>[6,30,31].includes(d.kind)))
 for(const v of diff){assert.equal(v.changed,0);assert(v.aligned)}
},{game:process.argv[2]||'Selene.html'}).catch(e=>{console.error(e);process.exitCode=1})
