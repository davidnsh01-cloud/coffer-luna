// Measure submitted geometry and verify a close-up never removes a visible model.
// node cityFrameQA.cjs [city] [desktop|mobile] [out]
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [town='55060',device='desktop',out]=process.argv.slice(2)
run(async({page,init,save})=>{
 await init(+town)
 const times=[]
 for(const [i,z] of [200,540,920,1780,3760,7600,920,350,2840].entries()){
  const result=await page.evaluate(([i,z])=>{
   const d=current(),p=d.ps.filter(p=>[5,7,8,9,13,16,14].includes(p.k)&&p.facePoint).sort((a,b)=>a.v.length()-b.v.length())[0]||d.ps.find(p=>p.k&&p.facePoint)
   const pos=p._spot||p.v
   cameraAt(d,pos,{z,tilt:.27,angle:.58,night:false,anchor:.58,aim:p.facePoint.clone().sub(pos)})
   tickCity(3)
   function counts(){
    const charts={}
    let total=0
    d.root.traverseVisible(o=>{
     if(!o.geometry||!o.isMesh)return
     const n=(o.geometry.index?.count??o.geometry.getAttribute('position')?.count??0)/3*(o.isInstancedMesh?o.count:1)
     const name=o.name||o.parent.name||'other'
     charts[name]=(charts[name]||0)+n
     total+=n
    })
    return {total,byName:Object.entries(charts).sort((a,b)=>b[1]-a[1]).slice(0,8)}
   }
   const gpu=renderer.getContext(),start=performance.now()
   const frames=4
   for(let i=0;i<frames;i++){tickCity(1,1000/30,1);gpu.readPixels(0,0,1,1,gpu.RGBA,gpu.UNSIGNED_BYTE,new Uint8Array(4))}
   const elapsed=(performance.now()-start)/frames
   const info=renderer.info.render
   return {id:d.c.id,z,sites:d.works.length,active:d.works.filter(a=>!a.sleeping).length,tri:info.triangles,draw:info.calls,dt:+elapsed.toFixed(2),visible:d.buildings.visible,...counts()}
  },[i,z])
  times.push(result)
  if(out&&[2,4].includes(i))await save('view-'+z+'.png')
 }
 console.log(JSON.stringify(times))
 assert.ok(times.every(x=>x.tri>0&&x.visible&&x.active>0))
},{mobile:device==='mobile',out}).catch(e=>{console.error(e);process.exitCode=1})
