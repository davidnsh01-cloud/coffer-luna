// The moving actors and road surface in the camera frustum should render
// exactly like their unculled batches. Test the actual depth and shadows.
// node streetFrameQA.cjs 55060 [desktop|mobile]
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [city='55060',device='desktop']=process.argv.slice(2)
run(async({page,init})=>{
 await init(+city)
 const result=await page.evaluate(()=>{
  const d=current(),gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const A=new Uint8Array(w*h*4),B=A.slice(),rows=[]
  const model=d.ps.find(p=>p.k&&p.garage&&p.facePoint)||d.ps.find(p=>p.k&&p.facePoint)
  function draw(src,lens){
   animatePeople(0,lens)
   for(const r of cache.values())if(r.root.visible)Sight.pavement(r,lens?zoom:0)
   renderer.shadowMap.needsUpdate=true
   renderer.render(scene,cam)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,src)
   return [renderer.info.render.triangles,renderer.info.render.calls,d.fleet.avatar.count,contact.count,
    Array.from(passengerBatches.values()).reduce((n,b)=>n+b.meshes[0].count,0)]
  }
  function compare(){
   let changed=0,hard=0,max=0
   for(let i=0;i<A.length;i+=4){
    const delta=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]))
    if(delta)changed++
    if(delta>3)hard++
    max=Math.max(max,delta)
   }
   return [changed,hard,max]
  }
  const zooms=[360,640,1200,2270,4130,8100,5400,2980,1170,910,4870,7120,1760,215]
  for(const [j,z] of zooms.entries()){
   const {people,vehicles}=d.fleet
   const walker=people.find(p=>p.visible&&p.enRoute)
   const car=vehicles.find(v=>v.pose)
   const curve=d.footways.arcs?.[j]
   const pos=[model._spot||model.v,car?.pose.local,walker?.v,curve?.v][j%4]||model.v
   cameraAt(d,pos,{z,angle:.13+1.21*j,night:j%3===0,tilt:[.23,-.27,.53,-.08][j%4],anchor:.11})
   tickCity(3,1000/30,1)
   rate=0
   draw(A)
   const full=draw(A)
   const cropped=draw(B,cam)
   const diff=compare()
   draw(B)
   const again=compare()
   if([...people,...vehicles].some(p=>p.visible&&p.v&&!Number.isFinite(p.v.x)))throw Error('broken actor')
   rows.push({z,full,cropped,diff,again})
  }
  // A moving car/shoulder should not leave an obsolete shadow at the
  // previous position, even if the very next frame is a pause.
  const shadows=[]
  let noon=0,best=-Infinity
  for(let j=0;j<720;j+=4){
   s.solarSeconds=j;updateSun()
   const q=sunlight(center)-Math.abs(solarHour(center)-15)*.027
   if(q>best){best=q;noon=j}
  }
  s.solarSeconds=noon;updateSun()
  for(let i=0;i<318;i++){rate=1;animatePeople(.036)}
  const focus=d.fleet.vehicles.find(v=>v.pose&&v.speed>.14)
  const v=focus?.pose.local||model.v
  cameraAt(d,v,{z:3350,tilt:.18,angle:.44,anchor:.12,night:null})
  tickCity(4)
  frameTick=179
  tickCity(1,40,1)
  for(let n=0;n<4;n++){
   dirty=false
   rate=n===3?0:1
   frame(previous+40)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,A)
   renderer.shadowMap.needsUpdate=true
   // Force a fresh shadow with the same depth, glare and colour pass
   // that produced A. Comparing the raw linear buffer to A is invalid.
   StreetLens.draw(cam,sunlight(center),zoom,0)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,B)
   shadows.push(compare())
  }
  return {id:d.c.id,w,h,rows,shadows}
 })
 console.log(JSON.stringify(result))
 assert.ok(result.rows.every(x=>x.diff[1]<=x.again[1]+2))
 assert.ok(result.rows.some(x=>x.cropped[0]<x.full[0]))
 assert.ok(result.shadows.every(x=>x[1]<=2),'stale car or pedestrian shadow')
},{width:604,height:514,mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
