// Aim the car at existing trunks in a real district. Both directions
// use the normal driver, economy, body geometry and night lighting.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
run(async({page,init})=>{
 await init(10026,true,22)
 await page.evaluate(()=>{auto=false;StreetPlay.open();tickCity(5,35)})
 await page.keyboard.down('w');await page.evaluate(()=>tickCity(11,100));await page.keyboard.up('w')
 await page.evaluate(()=>{tickCity(3,90);$('#walkAct').click();tickCity(17,83);captureTime(true);tickCity(4)})
 const photos=await page.evaluate(async()=>{
  const l=StreetPlay.state,d=l.district,car=scene.getObjectByName('tourCar')
  if(!l.driving)throw Error('No driver')
  const beams=car.children.filter(o=>o.material?.uniforms?.intensity&&o.material.blending===T.AdditiveBlending)
  const panels=car.children.filter(o=>o.geometry?.attributes.strain)
  const initial=panels.map(o=>o.geometry.attributes.position.array.slice())
  const paint=panels.map(o=>o.geometry.attributes.color.array.slice())
  function snapshot(){
   let left=0,right=0,tail=0,dye=0,scuff=0
   for(let j=0;j<panels.length;j++){
    const {position,normal,color,strain}=panels[j].geometry.attributes
    const a=initial[j]
    for(let i=0;i<a.length;i+=3){
     const diff=Math.hypot(position.array[i]-a[i],position.array[i+1]-a[i+1],position.array[i+2]-a[i+2])
     if(!Number.isFinite(diff+normal.array[i]+normal.array[i+1]+normal.array[i+2]))throw Error('Invalid panel')
     if(a[i+2]<0)tail=Math.max(tail,diff)
     else if(a[i]<0)right=Math.max(right,diff)
     else left=Math.max(left,diff)
     scuff=Math.max(scuff,strain.array[i/3])
     if(color.array[i]!==paint[j][i]||color.array[i+1]!==paint[j][i+1]||color.array[i+2]!==paint[j][i+2])dye++
    }
   }
   const [r,t]=beams.map(o=>o.material.uniforms.intensity.value)
   const cracks=car.getObjectByName('frontFracture')
   let centre=0
   if(cracks){
    const canvas=cracks.material.map.image,{width:w,height:h}=canvas
    const rgba=canvas.getContext('2d').getImageData(0,0,w,h).data
    let sum=0,total=0
    for(let i=3;i<rgba.length;i+=4){
     sum+=rgba[i]*((i>>2)%w);total+=rgba[i]
    }
    centre=sum/(w*total)
    if(!total||cracks.geometry!==cracks.parent.geometry||car.getObjectByName('rearFracture'))throw Error('Glass UVs')
   }
   return {left,right,tail,dye,scuff,centre,ratio:t/r,hit:MayorDesk.damage().hits.at(-1)}
  }
  function aim(side){
   const {w,l:length}=StreetUnits.car,offset=side*w*.395
   for(const tree of d.terrain.trunks){
    if(tree.short||tree.r>.034||!d.inside(tree.x,tree.z))continue
    for(let i=0;i<16;i++){
     const yaw=i*Math.PI/8,sn=Math.sin(yaw),cs=Math.cos(yaw),dist=length/2+tree.r+.007
     const x=tree.x-sn*dist-cs*offset,z=tree.z-cs*dist+sn*offset
     if(d.barrier(x,z,yaw)||!d.inside(x,z)||d.barrier(x+sn*.012,z+cs*.012,yaw)!=='solid')continue
     const q=d.barrier.contact
     if(Math.abs(q.x-side*.79)>.002||q.z!==1)continue
     return {x,z,yaw}
    }
   }
   throw Error('No clear approach found')
  }
  const samples=[]
  for(const [side,speed] of [[1,7],[1,24],[-1,24]]){
   const where=aim(side)
   l.steer=0;Object.assign(l.car,where)
   l.chassis=DrivePhysics.create(d,l.car);l.speed=StreetUnits.local(speed)
   l.nextImpact=0;l.chase=true
   StreetPlay.step(1/60)
   // Yield between impacts so the local action queue can finish saving.
   await new Promise(done=>setTimeout(done,80));tickCity(3,35)
   const sparks=scene.getObjectByName('impactSparks')
   if(!sparks?.visible||sparks.geometry.drawRange.count>60)throw Error('Missing or unbounded burst')
   samples.push(snapshot())
   const fail=E.act(s,uid,{op:'mayorRepair',n:'workshop',id:me().mayor.home,k:MayorDesk.damage().revision})
   if(fail)throw Error(fail+JSON.stringify({speed,side,where,samples,hit:l.chassis.hit,impact:l.chassis.strike,lock}))
   tickCity(2,35)
   const fixed=snapshot()
   if(fixed.left||fixed.right||fixed.tail||fixed.dye||fixed.scuff||fixed.centre||fixed.ratio!==1)throw Error('Incomplete repair '+JSON.stringify(fixed))
  }
  for(let i=0;i<12;i++)StreetPlay.step(.08)
  if(scene.getObjectByName('impactSparks').visible)throw Error('Particles outlived the strike')
  if(renderer.getContext().getError())throw Error('WebGL error')
  return samples
 })
 const [low,left,right]=photos
 console.log('Street impacts',JSON.stringify(photos))
 assert(low.left>0&&low.left<left.left)
 assert(low.centre===0&&left.centre>.64&&right.centre<.36&&right.centre>0)
 assert.equal(left.hit.x,790);assert.equal(right.hit.x,-790)
 assert(left.left>left.right*2&&right.right>right.left*2)
 assert(left.ratio<.65&&right.ratio>1.55)
 for(const p of photos)assert(!p.tail&&p.dye&&p.scuff)
 console.log('OK mirrored impacts, relative depth, lamps, repaint and complete repair')
},{width:730,height:380,mobile:true}).catch(e=>{console.error(e);process.exitCode=1})
