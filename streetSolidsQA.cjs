// Check collision against the visible instance matrices, then check the
// negative space. Empty lanes and walking rings must remain traversable.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),full=process.argv.includes('--full')
const towns=[1031,164044,10026,47084,89078,55060,72078,125140]
if(full)towns.push(89083,89095,164070,84009,77018,200083,148080,184028,38227,89094,190223,200017,
 6104,22078,31041,39152,43052,164003,164016,192049,209061,209130,1025,1045,1056,117074,3237,86019,1131,7001,1040,123004)
run(async({page,init})=>{
 await init(1031,false,13)
 const totals={towns:0},issues=[]
 for(const id of towns){
  const row=await page.evaluate(id=>{
   const c=byId.get(id),known=cache.has(id),d=streetEdgeTile(c,true)
   if(!d)throw Error('No district '+id)
   const a=streetDistrict(d),bad=[],matrix=new T.Matrix4()
   const stats={lanes:0,stones:0,bank:0,structures:0,trees:0,parkPaths:0,gardens:0,meadow:0,water:0,piers:0}
   function issue(kind,...args){
    if(!bad.some(b=>b[1]===kind))bad.push([id,kind,...args])
   }
   function solid(x,z,kind){
    if(!a.walls(x,z,.001)||a.foot(x,z)||a.wheel(x,z,1.24))issue('missing '+kind,x,z)
   }
   for(const m of [d.buildings,d.woodsGroup,d.gardens])for(const b of m.children){
    if(!b.isInstancedMesh)continue
    if(b.geometry.userData.species)stats.gardens+=b.count
    if(['woodruff','wildflower'].includes(b.geometry.userData.species)){
     const geo=b.geometry
     if(!geo.boundingBox)geo.computeBoundingBox()
     for(let i=0;i<b.count;i++){
      b.getMatrixAt(i,matrix)
      const height=geo.boundingBox.max.y*matrix.elements[5]*StreetUnits.metres
      if(height>.92||height<.15)issue('woodland flower height',height,i)
      stats.meadow++
     }
    }
    if(!b.geometry.userData.crag)continue
    if(b.material.transparent||!b.material.depthWrite||!b.geometry.index)issue('stone material')
    for(let j=0;j<b.count;j++){
     b.getMatrixAt(j,matrix)
     const e=matrix.elements,x=e[12],z=e[14]
     const same=o=>o.kind==='rock'&&Math.hypot(o.x-x,o.z-z)<.00003
     if(!a.terrain.solids(x,z).some(same)&&!a.fixtures.some(same))issue('stone alignment',x,z,m===d.buildings?'district':m===d.gardens?'garden':'wood')
     solid(x,z,'rock');stats.stones++
    }
   }
   // A pond uses the same park batch as surrounding turf. Its inner
   // triangles must also exclude the close grass and wildflower passes.
   if(d.parkSurface){
    const {position,street}=d.parkSurface.attributes
    for(let j=0;j<position.count;j+=3){
     if(street.getZ(j)!==7||street.getX(j)>0)continue
     const x=(position.getX(j)+position.getX(j+1)+position.getX(j+2))/3
     const z=(position.getZ(j)+position.getZ(j+1)+position.getZ(j+2))/3
     const q=a.terrain.height(x,z,{})
     if(q.tag!==7||q.park==='grass')issue('pond covered by grass',x,z,q.tag,q.park)
     stats.water++
    }
   }
   for(const b of d.parkObstacles){
    if(b.kind==='rock')stats.bank++
    solid(b.x,b.z,b.kind)
   }
   for(const f of a.fixtures){
    solid(f.x,f.z,f.kind);stats.structures++
   }
   for(const f of a.terrain.trunks){
    solid(f.x,f.z,'tree');stats.trees++
   }
   for(const p of d.lots)if(isPark(p.k))for(const deck of p.green?.walkways||[]){
    if(!deck.rails.length)continue
    for(const r of deck.rails)solid(r.x,r.z,'jetty rail')
    if(!a.paved(deck.x,deck.z,0)||a.walls(deck.x,deck.z,StreetUnits.local(.227)))issue('jetty',deck.x,deck.z)
    stats.piers++
   }
   for(const p of d.ps)if(isPark(p.k)){
    for(let j=0;j<120;j++){
     const v=parkPoint(d,p,j*Math.PI/60,0)
     if(a.walls(v.x,v.z,StreetUnits.local(.227)))issue('blocked walk',v.x,v.z,j)
     stats.parkPaths++
    }
   }
   // All city axes, bends and rural tails, both directions plus centre.
   for(const [i,r] of a.roads.entries()){
    for(const lane of [-.44,0,.44])for(let t=.015;t<r.len;t+=.066){
     const x=r.a.x+t*r.ux+r.uz*r.half*lane,z=r.a.z+t*r.uz-r.ux*r.half*lane
     if(a.barrier(x,z,Math.atan2(r.ux,r.uz))==='solid')issue('lane',i,lane,x,z,a.barrier.contact?.kind)
     stats.lanes++
    }
   }
   if(!known)drop(d)
   return {bad,stats}
  },id)
  for(const [k,n] of Object.entries(row.stats))totals[k]=(totals[k]||0)+n
  totals.towns++;issues.push(...row.bad)
 }
 console.log(JSON.stringify({mobile,totals,issues:issues.slice(0,15)}))
 assert.ok(totals.stones>100&&totals.bank>0&&totals.lanes>10000&&totals.trees>50&&totals.structures>10&&totals.gardens>10&&totals.meadow>20&&totals.water>0&&totals.piers>0)
 assert.equal(issues.length,0)
},{mobile}).catch(e=>{console.error(e);process.exitCode=1})
