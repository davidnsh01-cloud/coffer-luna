// Read three renders of one frozen frame. The changing pixels are actual
// receiver lighting and cast shadows, independent of the sky and time.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(10026)
 const q=await page.evaluate(()=>{
  const d=current()
  cameraAt(d,V(),{night:true,z:1440});tickCity(2)
  const f=d.fleet,fx=d._fx,lights=fx.lampLocalPts
  let best=null
  for(let n=0;n<120&&!best;n++){
   rate=1;animatePeople(1/24)
   if(n%5)continue
   for(const [i,l] of lights.entries()){
    const at=V(l.x,l.y-.3,l.z)
    const car=f.vehicles.find(v=>v.pose?.local.distanceToSquared(at)<.71)
    const ped=f.people.find(v=>v.visible&&v.v.distanceToSquared(at)<.42)
    if(car&&ped){best={i,n,at};break}
   }
  }
  if(!best)throw Error('No shared pool of light')
  cameraAt(d,best.at,{night:true,z:5260,angle:.197,tilt:.286,anchor:.108})
  tickCity(4)
  function read(){
   renderer.render(scene,cam)
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   const v=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,v)
   return v
  }
  const lit=read(),motion=fx.casterUniform
  if(motion?.value!==1)throw Error('Missing active receivers')
  motion.value=0
  const flat=read()
  StreetLamps.update(d,0,zoom)
  const dark=read()
  let shade=0,bounce=0,cool=0
  for(let i=0;i<lit.length;i+=4){
   if(flat[i]-lit[i]>7)shade++
   if(flat[i]-dark[i]>9)bounce++
   if(dark[i]-flat[i]>7)cool++
  }
  const stats={lamps:lights.length,path:fx.pathCount,porch:fx.stepCount,statics:fx.shadowCount,
   ...fx.lampMotion,shade,bounce,cool,n:best.n}
  captureTime(false);tickCity(3)
  stats.dayDark=!fx.lampPool.visible&&!motion.value
  return stats
 })
 console.log(q)
 assert.ok(q.dayDark&&q.shade>20&&q.bounce>250&&q.cool<5)
 assert.ok(q.lamps>=20&&q.path>=4&&q.porch>=8&&q.shadows>1&&q.statics>1)
},{mobile:process.argv.includes('--mobile')}).catch(e=>{console.error(e);process.exitCode=1})
