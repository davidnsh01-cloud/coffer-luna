const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out]=process.argv.slice(2)
run(async({page,init,save})=>{
 await init(10026)
 const report=await page.evaluate(()=>{
  const d=current(),p=d._fx.lampLocalPts[6]
  cameraAt(d,V(p.x,0,p.z),{night:false,z:1540,angle:.48,tilt:.42,anchor:.242})
  for(let j=0;j<720;j++){s.solarSeconds=j;updateSun();if(solarHour(center)>15&&center.dot(solarRay)>.34&&center.dot(solarRay)<.352)break}
  tickCity(4)
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const read=()=>{
   renderer.render(scene,cam)
   const a=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a
  }
  const base=read(),angle=center.dot(solarRay)
  const sample=target.clone().applyMatrix4(sun.shadow.matrix)
  const dif=()=>{
   const next=read()
   let n=0,m=0,max=0
   for(let i=0;i<base.length;i+=4){
    const delta=next[i]-base[i];max=Math.max(max,delta)
    if(delta>5)n++;if(delta>18)m++
   }
   return {n,m,max}
  }
  d.pavement.receiveShadow=false
  const street=dif()
  d.pavement.receiveShadow=true
  scene.traverse(o=>{if(o.receiveShadow){o.receiveShadow=false;o.userData.on=true}})
  const total=dif()
  scene.traverse(o=>{if(o.userData.on)o.receiveShadow=true})
  return {hour:solarHour(center),angle,sample:sample.toArray(),dir:sun.position.clone().sub(sun.target.position).normalize().dot(center),street,total}
 })
 console.log(report)
 if(out)await save('sun.jpg',2)
 assert.ok(report.street.n>1000&&report.total.n>10000)
},{out,width:1320,height:820}).catch(e=>{console.error(e);process.exitCode=1})
