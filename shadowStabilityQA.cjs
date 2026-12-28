// Pan the centre of the shadow map along the light plane without moving
// an orthographic framing. A stationary wall or leaf should not shimmer.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const device=process.argv[2]==='mobile'
run(async({page,init})=>{
 await init(55060)
 const report=await page.evaluate(()=>{
  const d=current(),ps=d.ps.filter(p=>p.facePoint&&p.h>0)
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const a=new Uint8Array(w*h*4),b=a.slice()
  const totals=[0,0],max=[0,0],sample=[]
  for(const [k,z] of [[1,2860],[13,1730],[4,3140],[7,2100],[8,1840]]){
   const lot=ps.find(p=>p.k===k)||ps[k],p=lot._spot||lot.v
   cameraAt(d,p,{aim:lot.facePoint.clone().sub(p),anchor:lot.h*.39,z})
   tickCity(4)
   const dir=sun.position.clone().sub(sun.target.position).normalize(),at=target.clone()
   const light=sun.shadow.camera,texel=2*light.right/sun.shadow.mapSize.x
   const axis=V().crossVectors(light.up,dir).normalize(),side=V().crossVectors(dir,axis)
   const row=[lot.k,z,texel]
   for(let method=0;method<2;method++){
    for(const delta of [0,.291,.547,1.47]){
     const aim=at.clone().addScaledVector(axis,texel*delta).addScaledVector(side,texel*delta*1.05)
     if(method){
      target.copy(aim)
      updateSun()
      if(aim.distanceTo(sun.target.position)>texel*.71)throw Error('Light offset')
      if(sun.position.clone().sub(sun.target.position).normalize().dot(dir)<.999999)throw Error('Light drift')
     }else{
      sun.target.position.copy(aim);sun.position.copy(aim).addScaledVector(dir,82)
      sun.target.updateMatrixWorld()
     }
     renderer.shadowMap.needsUpdate=true
     renderer.render(scene,cam)
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,delta?b:a)
     if(!delta)continue
     let noise=0,peak=0
     for(let j=0;j<a.length;j+=4){
      const diff=Math.max(Math.abs(a[j]-b[j]),Math.abs(a[j+1]-b[j+1]),Math.abs(a[j+2]-b[j+2]))
      if(diff>8)noise++
      peak=Math.max(peak,diff)
     }
     totals[method]+=noise
     max[method]=Math.max(peak,max[method])
     row.push(noise)
    }
   }
   target.copy(at)
   sample.push(row)
  }
  return {totals,max,sample}
 })
 console.log(JSON.stringify(report))
 assert.ok(report.totals[1]<=report.totals[0]*.05+30,'shadow shimmer')
},{width:560,height:466,mobile:device}).catch(e=>{console.error(e);process.exitCode=1})