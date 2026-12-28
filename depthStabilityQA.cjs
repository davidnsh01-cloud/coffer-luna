// At a fixed orthographic framing, moving the camera parallel to its
// view direction must not change the order of siding, panes and signs.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const ks=(process.argv[2]||'3,4,5,7,8,9,12,13,15,17,20,21,24,25,26,28,31').split(',').map(Number)
run(async({page,init})=>{
 await init(55060)
 const rows=await page.evaluate(ks=>{
  const parcels=current().ps
  const candidate=parcels.find(p=>p.k===1&&p.facePoint&&p.frontNode&&(p._spot||p.v).length()<13)||parcels.find(p=>p.k===1&&p.facePoint)
  const idx=parcels.indexOf(candidate)
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const color=new Uint8Array(w*h*4),a=color.slice()
  const methods=['wide','game']
  const totals=methods.map(()=>({any:0,bright:0})),results=[]
  function capture(img){
   renderer.render(scene,cam)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,img)
  }
  let precision
  for(const k of ks){
   cur().lots[idx]=[k,3];current().ps[idx].k=k;rebuild(-1,true)
   // Transport can replace the entire tile when a route appears or goes away.
   const d=current(),lot=d.ps[idx],pos=lot._spot||lot.v
   if(lot.k!==k||!(lot.h>0))throw Error('Missing test building '+k)
   d.born=d.bldBorn=0
   cameraAt(d,pos,{aim:lot.facePoint.clone().sub(pos),z:Math.min(3800,4050/(lot.h+.52)),anchor:lot.h*.423})
   tickCity(2)
   const base=cam.position.clone(),near=cam.near,far=cam.far
   precision=[near,far,gl.getParameter(gl.DEPTH_BITS)]
   const row=[k]
   for(let j=0;j<2;j++){
    cam.position.copy(base);cam.near=near;cam.far=far
    if(!j){cam.translateZ(9000-cam.position.distanceTo(target));cam.near=6000;cam.far=11200}
    cam.updateProjectionMatrix()
    capture(a)
    let count=0,bright=0
    for(let m=0;m<3;m++){
     cam.translateZ(.00575+m*.00843)
     capture(color)
     for(let i=0;i<a.length;i+=4){
      const delta=Math.max(Math.abs(a[i]-color[i]),Math.abs(a[i+1]-color[i+1]),Math.abs(a[i+2]-color[i+2]))
      if(delta>12)count++
      if(delta>42)bright++
     }
    }
    row.push([count,bright])
    totals[j].any+=count;totals[j].bright+=bright
   }
   cam.position.copy(base);cam.near=near;cam.far=far;cam.updateProjectionMatrix()
   results.push(row)
  }
  return {precision,w,h,totals,results}
 },ks)
 console.log(JSON.stringify(rows))
 assert.equal(rows.results.length,ks.length)
 assert.ok(rows.totals[1].bright<rows.totals[0].bright*.16+ks.length*4)
 assert.ok(rows.totals[1].any<rows.totals[0].any*.28+ks.length*30)
},{width:560,height:516,mobile:process.argv.includes('touch')}).catch(e=>{console.error(e);process.exitCode=1})