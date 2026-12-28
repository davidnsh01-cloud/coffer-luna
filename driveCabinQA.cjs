// Visual clearance of navigation labels on a straight and with full steering.
// This checks the driver's line of sight to the actual 3D panel,
// including the forearm and steering wheel, not just its 2D texture.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [mode='desktop',game='Selene.html']=process.argv.slice(2)
const mobile=mode==='mobile'
run(async({page,init})=>{
 await init(148050,true,13)
 await page.evaluate(()=>{
  const draw=CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText=function(label,x,y,limit){
   if(this.canvas.width===320&&this.canvas.height===186&&y===174&&label.length>1){
    const size=Math.min(limit||320,this.measureText(label).width)
    const left=this.textAlign==='right'?x-size:this.textAlign==='center'?x-size/2:x
    window.panelRange={label,left,right:left+size,top:y-23,bottom:y}
   }
   return draw.apply(this,arguments)
  }
  auto=false;StreetPlay.open();tickCity(6,32)
  const trip=StreetPlay.state,p=trip.d.pass
  const v=p.mid.clone().addScaledVector(p.axis,p.lo-2.65)
  const car={x:v.x-.14*p.axis.z,z:v.z+.14*p.axis.x,yaw:Math.atan2(p.axis.x,p.axis.z)}
  Object.assign(trip,{car,driving:true,chase:false,speed:0,carry:0,steer:0,seatPitch:0,glance:0,prior:null})
  trip.chassis=DrivePhysics.create(trip.district,car)
  captureTime(false);tickCity(6,40)
  let screen
  scene.traverseVisible(m=>{
   const img=m.material?.map?.image
   if(img?.width===320&&img.height===186&&m.isMesh)screen=m
  })
  if(!screen||!window.panelRange)throw Error('No navigation display')
  window.panelSample=()=>{
   const cam=StreetPlay.eye(),eye=cam.getWorldPosition(V()),others=[]
   screen.parent.traverseVisible(o=>{if(o!==screen&&o.isMesh&&!o.material?.transparent)others.push(o)})
   const {left,right,top,bottom}=panelRange
   const ray=new T.Raycaster()
   const {width,height}=screen.geometry.parameters
   let touched=0,covered=0,miss=0
   const bad=[]
   for(let i=0;i<=24;i++)for(let j=0;j<=4;j++){
    const x=left+i*(right-left)/24,y=top+j*(bottom-top)/4
    const pos=screen.localToWorld(V((x/320-.5)*width,(.5-y/186)*height,0))
    const xy=pos.clone().project(cam)
    if(Math.max(Math.abs(xy.x),Math.abs(xy.y))>1)miss++
    const dir=pos.sub(eye)
    ray.far=dir.length()*.998
    ray.set(eye,dir.normalize())
    if(ray.intersectObjects(others,false).length){covered++;bad.push(Math.round(x))}
    touched++
   }
   return {...panelRange,touched,covered,miss,range:bad.length?[Math.min(...bad),Math.max(...bad)]:[],steer:trip.steer,objects:others.length,web:renderer.getContext().getError()}
  }
 })
 const a=[]
 for(const [key,n] of [['',1],['KeyA',1],['KeyA',1],['KeyA',1],['KeyA',13],['KeyD',1],['KeyD',1],['KeyD',1],['KeyD',1],['KeyD',1],['KeyD',16],['',12]]){
  if(key)await page.keyboard.down(key)
  try{a.push(await page.evaluate(n=>{tickCity(n,50);return panelSample()},n))}
  finally{if(key)await page.keyboard.up(key)}
 }
 console.log(JSON.stringify(a))
 assert(a.some(r=>r.steer>.6)&&a.some(r=>r.steer<-.6))
 assert(a.every(r=>r.right-r.left>80&&r.right<=270&&r.label==='Асфальт'))
 assert(a.every(r=>r.touched===125&&!r.miss&&!r.covered&&!r.web&&r.objects>5),'Driver obstructs the road label')
},{game,mobile,width:mobile?844:1280,height:mobile?390:720,density:mobile?2:1}).catch(e=>{console.error(e);process.exitCode=1})
