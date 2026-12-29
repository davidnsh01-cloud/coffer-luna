// Follow both released shell halves in the accelerating vehicle frame.
// Sample the cylindrical skirt and the ogive up to 3 seconds after release.
// Even the bounding cylinders of nozzles and booster caps must stay clear.
const assert=require('node:assert/strict'),S=require('./src/space.js'),C=S.CELL_M
for(const {cfg,name} of S.PRESETS.filter(v=>S.design(v.cfg).hasFairing)){
 const m=S.createMission(cfg),shape=S.extent(cfg.bp).cover
 let samples=0
 for(let n=0;n<2350&&(!m.fairingOpen||m.debris?.some(o=>o.half&&o.age<=3));n++){
  S.motion(m,.05)
  if(!m.fairingOpen)continue
  const pieces=m.payloadParts.concat(...m.stages.slice(m.stageIdx).map(s=>s.parts)).map(S.pack)
  for(const d of m.debris.filter(v=>v.half)){
   samples++
   const angle=d.age*d.omega,c=Math.cos(angle),s=Math.sin(angle)
   for(let n=0;n<=36;n++)for(let k=0;k<=18;k++){
    const rel=n/36*(shape.base-shape.top)*C
    const f=Math.max(0,rel/C-(shape.base-shape.shoulder))/(shape.shoulder-shape.top)
    const r=shape.width*C/2*Math.sqrt(Math.max(0,1-f*f))*(1-.34*f*f)
    const theta=Math.PI*k/18
    const x=d.half*r*Math.sin(theta),y=rel-(shape.base-shape.top)*C/2,z=r*Math.cos(theta)
    const [u,v,w]=S.qRot(d.q,c*x-s*y,s*x+c*y,z)
    const [a,b,zc]=S.qRot(S.qConj(m.q),u+d.x-m.x,v+d.y-m.y,w+d.z-m.z)
    const Y=m.comY*C-b
    for(const {def:o,gx,gy,gz,id} of pieces){
     const depth=o.w*C/2-Math.hypot(a-(gx+o.w*.5)*C,zc-(gz+o.w*.5)*C)
     if(depth<.002||o.radial)continue
     if(Y>gy*C+.002&&Y<(gy+o.h)*C-.002){
      assert.fail(name+' · shell '+d.half+' intersects '+id+' at '+d.age+' s, depth '+depth)
     }
    }
   }
  }
 }
 assert.ok(m.fairingOpen&&samples>=120)
 console.log(name,'clear ·',samples,'samples')
}
