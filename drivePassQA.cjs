// Drive through both portals under ordinary keyboard control. Coordinates
// alone won't catch an excavation built against the pre-fillet highway.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html',town=mode==='mobile'?'67018':'148050']=process.argv.slice(2)
const mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(+town,true,13)
 const section=await page.evaluate(()=>{
  auto=false;document.body.classList.remove('filming')
  StreetPlay.open();tickCity(4,40)
  const l=StreetPlay.state,d=l.d,p=d.pass
  if(!p||!d.bore)throw Error('No portal in '+d.c.id)
  const shell=d.bore,pass=p.mouths.map(v=>v.toArray())
  const err=q=>segPointDist(p.a.x,p.a.z,p.b.x,p.b.z,q.x,q.z)
  let worst=0,samples=0
  for(let i=0;i<=36;i++){
   for(const r of [-.158,0,.158]){
    const t=p.lo+(p.hi-p.lo)*i/36,x=p.mid.x+t*p.axis.x+r*p.axis.z,z=p.mid.z+t*p.axis.z-r*p.axis.x
    const q=l.district.contact(x,z)
    if(q.kind!=='road'||l.district.walls(x,z,.078))throw Error('Carriageway blocked at '+t)
    worst=Math.max(worst,Math.abs(q.y-surface({x,z},StreetGrade.road).y))
    samples++
   }
   for(const side of [-1,1]){
    const t=p.lo+(p.hi-p.lo)*i/36,r=p.width*side
    const x=p.mid.x+t*p.axis.x+r*p.axis.z,z=p.mid.z+t*p.axis.z-r*p.axis.x
    if(!l.district.walls(x,z,.023)||!l.district.walls(x,z,.077,true))throw Error('Missing tunnel collision at '+t)
   }
  }
  window.boreTrial={d,p,shell}
  return {id:d.c.id,pass,error:Math.max(err(p.mid),...p.mouths.map(err)),worst,samples,length:p.hi-p.lo}
 })
 assert(section.error<.0001&&section.worst<.001&&section.length>2)
 for(const reverse of [false,true]){
  await page.evaluate(reverse=>{
   const {d,p}=boreTrial,l=StreetPlay.state
   const sign=reverse?-1:1,u=p.axis.clone().multiplyScalar(sign)
   const t=reverse?Math.min(p.end-.31,p.hi+2.65):Math.max(p.start+.31,p.lo-2.65)
   const car={x:p.mid.x+t*p.axis.x-u.z*.151,z:p.mid.z+t*p.axis.z+u.x*.151,yaw:Math.atan2(u.x,u.z)}
   Object.assign(l,{car,driving:true,steer:0,carry:0,glance:0,seatPitch:0,speed:1.18,chase:false,roof:0,boom:null,rearYaw:null})
   l.chassis=DrivePhysics.create(l.district,car)
   window.seleneWeatherCue={mode:reverse?(d.c.snow?'snow':'rain'):'clear',snap:true,weight:1,wet:reverse?.86:0}
   captureTime(reverse)
   tickCity(2,26)
   boreTrial.sign=sign
  },reverse)
  if(out)await save(mode+'-'+town+'-'+Number(reverse)+'-entry.jpg',1)
  await page.keyboard.down('KeyW')
  try{
   const report=await page.evaluate(()=>{
    const {d,p,shell,sign}=boreTrial,l=StreetPlay.state
    let last=-Infinity,sheltered=0,maxLift=0,frames=0,grade=false
    for(;frames<260;frames++){
     rate=0;frame(previous+92)
     const {x,z}=l.car,t=(x-p.mid.x)*p.axis.x+(z-p.mid.z)*p.axis.z
     const s=sign>0?t-p.lo:p.hi-t,n=p.hi-p.lo
     if(d.pass!==p||d.bore!==shell||!d.root.visible||!d.bore.visible||!l.ready||!StreetPlay.eye()||!l.driving||l.chase||l.chassis.hit||s<=last)throw Error('Interrupted at '+s+' / '+n+' '+l.chassis.hit)
     if(!grade&&s>n*.35){
      drain(countryRing(d,null,null,null,d._meadow,d._streets,false))
      if(d.woodsGroup)buildWoods(d)
      grade=true
     }
     if(s>0&&s<n){
      if(l.district.contact(x,z).kind!=='road')throw Error('Off asphalt inside')
      const eye=StreetPlay.localEye().position.clone().applyMatrix4(d.root.matrix.clone().invert())
      maxLift=Math.max(maxLift,Math.abs(eye.y-surface(l.car).y-.11))
      if(l.roof>.97)sheltered++
     }
     last=s
     if(s>n+.12)break
    }
    return {frames,sheltered,maxLift,grade,progress:last,speed:l.speed,gl:renderer.getContext().getError()}
   })
   console.log({town,reverse,mode,...report})
   assert(report.gl===0&&report.grade&&report.sheltered>2&&report.progress>section.length&&report.speed>1&&report.maxLift<.035)
  }finally{await page.keyboard.up('KeyW')}
  if(out)await save(mode+'-'+town+'-'+Number(reverse)+'-exit.jpg',1)
 }
},{game,mobile,out,width:mobile?390:946,height:mobile?844:532}).catch(e=>{console.error(e);process.exitCode=1})
