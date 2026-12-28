// Check actual instance colours and cladding tags rather than only the palette.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(3000)
 const result=await page.evaluate(()=>{
  const d=current(),forms=new Set(),samples=[],mats=new Set()
  let builds=0,tagged=0,disposed=0
  const front=d.ps.find(p=>p.k===1&&p.facePoint)
  function sample(k,n,l){
   const root=new T.Group(),p=group(root),tile={works:[],c:d.c,ps:d.ps,flues:[],factoryBatches:[]}
   p.plotOrigin=surface(front._spot||front.v,.038);p.safeTree=d.safeTree;p.scale.setScalar(.736)
   const height=building(tile,p,k,l,n)
   if(!(height>0))throw Error('No building '+k)
   if(k===1&&l===1)forms.add(p.trimPlan.form)
   batch(root);Industry.finish(tile,root,null)
   const signature=[]
   for(const mesh of root.children){
    const a=mesh.geometry.attributes.finish
    if(!a){
     if(mesh.instanceColor&&mesh.name==='industry'&&!mesh.material.transparent){
      let rgb=0
      for(const n of mesh.instanceColor.array)rgb=Math.imul(rgb,31)+Math.round(n*255)|0
      signature.push(rgb)
     }
     continue
    }
    tagged++
    mesh.geometry.addEventListener('dispose',()=>disposed++)
    if(a.count!==mesh.instanceMatrix.count||!mesh.instanceColor)throw Error('Buffer length '+k)
    for(let i=0;i<a.count;i++){
     const c=mesh.instanceColor.array,q=3*i
     if(!(c[q]>=0&&c[q]<=1.00001&&c[q+1]>=0&&c[q+1]<=1.00001&&c[q+2]>=0&&c[q+2]<=1.00001))throw Error('Invalid colour '+k)
     if(a.array[i]){
      mats.add(a.array[i])
      signature.push([a.array[i],Math.round(c[q]*255),Math.round(c[q+1]*255),Math.round(c[q+2]*255)])
     }
    }
   }
   clear(root);builds++
   return JSON.stringify(signature)
  }
  for(let k=1;k<E.types.length;k++){
   const finish=new Set(),addresses=new Set()
   for(let i=1;i<=7;i++){
    const x=sample(k,i,4)
    if(x!=='[]')finish.add(x)
    const a=Finishes.address(d.c,i,k)
    addresses.add([a.id,a.roof,a.sash].join('/'))
    if(i===1&&x!==sample(k,i,4))throw Error('Unstable finish '+k)
   }
   samples.push([k,finish.size,addresses.size])
  }
  for(let i=0;i<38;i++)sample(1,i,1)
  return {builds,tagged,disposed,samples,forms:[...forms],mats:[...mats].sort(),shared:!!cube.attributes.finish}
 })
 console.log(JSON.stringify(result))
 assert(!result.shared&&result.tagged&&result.tagged===result.disposed)
 assert(result.samples.every(row=>row[1]>=4&&row[2]>=4))
 assert.deepEqual(result.mats,[1,2,3,4,5,6]);assert.equal(result.forms.length,4)
}).catch(e=>{console.error(e);process.exitCode=1})
