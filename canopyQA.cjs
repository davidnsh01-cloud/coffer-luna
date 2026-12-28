// Compare the folded crown with its far silhouette in one live frame.
// No town rebuild, population tick, weather or camera change between draws.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [id='10026',device='mobile']=process.argv.slice(2)
run(async({page,init})=>{
 await init(+id)
 const result=await page.evaluate(()=>{
  const d=current(),leaves=[oakLeaves,firLeaves]
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const first=new Uint8Array(w*h*4),full=first.slice(),again=first.slice()
  const draw=data=>{
   renderer.shadowMap.needsUpdate=true
   renderer.render(scene,cam)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
   return renderer.info.render.triangles
  }
  cameraAt(d,d.lots.find(p=>p.k&&p.facePoint).v,{z:205,angle:.12,tilt:.16,anchor:.2})
  tickCity(3)
  // Some antialiased samples differ even in consecutive draws of the
  // same buffers. Test the median of repeated frames at the same 3-channel
  // tolerance, and check the underlying float buffers without a tolerance.
  function samples(first){
   const data=[first]
   for(let n=1;n<5;n++){
    const p=new Uint8Array(first.length)
    draw(p);data.push(p)
   }
   return data
  }
  const median=(data,i)=>data.map(row=>row[i]).sort((a,b)=>a-b)[2]
  const snapshot=leaves.map(g=>Object.entries(g.attributes).map(([k,v])=>[k,v.array.slice()]))
  const stats={far:draw(first),count:0,delta:0,unstable:0,transient:0}
  const before=samples(first)
  for(const geo of leaves){
   const verts=geo.attributes.position.count
   if(geo.drawRange.count*3!==verts)throw Error('Distant crown still has folded faces')
   const low=geo.attributes.position.array.slice()
   geo.setDetail(1)
   const high=geo.attributes.position.array.slice()
   if(geo.drawRange.count!==verts)throw Error('Incomplete leaf')
   geo.setDetail(.5)
   const half=geo.attributes.position.array
   for(let i=0;i<half.length;i++){
    if(!(Math.abs(half[i]-(low[i]+high[i])*.5)<1e-6))throw Error('Abrupt leaf transition')
   }
   geo.setDetail(1)
  }
  stats.full=draw(full)
  for(const geo of leaves)geo.setDetail(0)
  if(draw(again)!==stats.far)throw Error('Unstable triangle count')
  const after=samples(again)
  for(const [i,g] of leaves.entries())for(const [key,src] of snapshot[i]){
   const dst=g.attributes[key].array
   if(src.length!==dst.length||src.some((v,n)=>!Object.is(v,dst[n])))throw Error('Crown attribute changed: '+key)
  }
  for(let i=0;i<first.length;i+=4){
   let delta=0
   for(let j=i;j<i+3;j++){
    delta=Math.max(delta,Math.abs(first[j]-full[j]))
    if(before.every((a,n)=>a[j]===after[n][j]))continue
    if(Math.abs(median(before,j)-median(after,j))>3)stats.unstable++
    if(Math.abs(first[j]-again[j])>3)stats.transient++
   }
   if(delta)stats.count++
   stats.delta+=delta
  }
  stats.delta/=w*h
  cameraAt(d,d.lots.find(p=>p.k&&p.facePoint).v,{z:940})
  tickCity(3)
  for(const g of leaves)if(g.drawRange.count!==g.attributes.position.count)throw Error('Close view retained far geometry')
  return stats
 })
 console.log(JSON.stringify(result))
 assert(result.far>0&&result.full>result.far&&result.count>0)
 assert(result.delta<3&&result.unstable===0)
},{mobile:device==='mobile',width:810,height:670}).catch(e=>{console.error(e);process.exitCode=1})