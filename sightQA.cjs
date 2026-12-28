// Compare the pixels of the same actual frame with and without sub-tile
// culling. Include off-screen shadow casters and a return from town zoom.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [id='55060',device='desktop',count='21']=process.argv.slice(2)
run(async({page,init})=>{
 await init(+id)
 const report=await page.evaluate(count=>{
  const d=current(),gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const before=new Uint8Array(w*h*4),after=before.slice(),both=[]
  const lots=d.ps.filter(p=>p.k&&p.facePoint)
  function draw(data){
   renderer.shadowMap.needsUpdate=true
   renderer.render(scene,cam)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
   return renderer.info.render.triangles
  }
  for(let j=0;j<count;j++){
   const z=[731,1277,2006,3202,7994,267,3102][j%7]
   const lot=lots[(j*19+8)%lots.length],pos=lot._spot||lot.v
   cameraAt(d,pos,{z,angle:j*1.099,tilt:[.025,.388,.51][j%3],night:j%5===1,anchor:.54,aim:lot.facePoint.clone().sub(pos)})
   // At low sun a tree outside the viewport can still shade the street.
   if(j%4===1||j%4===3){
    const hour=j%4===1?6.9:19
    const offset=((hour-solarHour(center)+36)%24-12)*30
    s.solarSeconds=(s.solarSeconds+offset+720)%720
    updateSun()
   }
   tickCity(3,42,1)
   const clipped=draw(before)
   // Survey with an intentionally oversized frustum, leaving the actual
   // camera and clock unchanged for the reference image.
   const old=cam.projectionMatrix.clone()
   cam.projectionMatrix.makeScale(.00001,.00001,.00001)
   for(const t of cache.values())if(t.root.visible&&t.buildings?.visible){
    if(t.works?.length)Industry.update(t,zoom,simTime,t===d,s.towns[t.c.id])
    Sight.scenery(t,100)
   }
   cam.projectionMatrix.copy(old)
   const full=draw(after)
   let delt=0,max=0,obvious=0
   for(let i=0;i<before.length;i+=4){
    const err=Math.max(Math.abs(before[i]-after[i]),Math.abs(before[i+1]-after[i+1]),Math.abs(before[i+2]-after[i+2]))
    if(err>8)delt++
    if(err>27)obvious++
    max=Math.max(err,max)
   }
   both.push({z,hour:+solarHour(center).toFixed(2),clipped,full,delt,max,obvious})
  }
  return {w,h,both}
 },+count)
 console.log(JSON.stringify(report))
 assert(report.both.every(r=>r.obvious<Math.max(14,report.w*report.h*.00009)))
 assert(report.both.every(r=>r.delt<Math.max(99,report.w*report.h*.0005)))
 assert(report.both.some(r=>r.clipped<r.full*.65))
},{mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
