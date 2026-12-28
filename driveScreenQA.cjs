// Hold the accelerator across a mountain road. Rotate the viewport,
// change quality mid-drive and make sure the asphalt and touch controls
// survive the drawing-buffer changes. No saved profile or physical phone.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,game='Selene.html']=process.argv.slice(2)
run(async({page,init})=>{
 await init(67018,true,22)
 await page.evaluate(()=>{
  // Read actual paint calls on the two dashboard canvases. With a slow
  // map refresh the speed and time used to disagree with the HUD.
  window.instruments={}
  const text=CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText=function(value,x,y,...args){
   const {width,height}=this.canvas
   if(width===288&&height===72){
    if(x===14&&y===39)instruments.clock=String(value)
    if(x===156&&y===38)instruments.speed=+value
   }
   if(width===320&&height===186){
    if(x===280&&y===174)instruments.gear=String(value)
    if(x===259&&y===174)instruments.surface=String(value)
   }
   return text.call(this,value,x,y,...args)
  }
  auto=false;StreetPlay.open();tickCity(4,33)
  document.body.classList.remove('filming')
 })
 const client=await page.context().newCDPSession(page)
 async function stick(on,drive=false){
  const pad=await page.locator(drive?'#driveForward':'#walkPad').boundingBox()
  assert(pad)
  const touchPoints=on?[{x:pad.x+pad.width/2,y:pad.y+pad.height*(drive?.5:.245)}]:[]
  await client.send('Input.dispatchTouchEvent',{type:on?'touchStart':'touchEnd',touchPoints})
 }
 await stick(true);await page.evaluate(()=>tickCity(12,100));await stick(false);await page.evaluate(()=>tickCity(1,50))
 await page.locator('#walkAct').tap({timeout:7400})
 await page.evaluate(()=>{
  tickCity(14,90)
  const s=StreetPlay.state,p=s.d.pass
  if(!s.driving||s.transition)throw Error('Failed touch boarding')
  // Move the newly boarded vehicle to the approach just once. From
  // here the throttle is operated entirely through the accelerator.
  const q=p.mid.clone().addScaledVector(p.axis,p.lo-.6)
  const car={x:q.x-p.axis.z*.14,z:q.z+p.axis.x*.14,yaw:Math.atan2(p.axis.x,p.axis.z)}
  Object.assign(s,{car,driving:true,chase:false,speed:1.18,glance:0,steer:0,seatPitch:0,carry:0,boom:null,rearYaw:null})
  s.chassis=DrivePhysics.create(s.district,car)
  window.seleneWeatherCue={mode:'snow',weight:1,wet:.94,snap:true}
  captureTime(true)
  const gl=renderer.getContext()
  window.progressCheck=(n)=>{
   let worst=0
   for(let i=0;i<n;i++){
    const t=(s.car.x-p.mid.x)*p.axis.x+(s.car.z-p.mid.z)*p.axis.z
    if(i&&t>p.hi+.13)break
    rate=0;frame(previous+56)
    const actual=[instruments.clock,instruments.speed,instruments.gear,instruments.surface]
    const hud=[$('#walkTown span').textContent,+$('#walkSpeed strong').textContent,$('#walkSpeed b').textContent,$('#walkSpeed small').textContent]
    if(actual.some((v,i)=>v!==hud[i])||actual[1]!==StreetUnits.speed(s.speed))throw Error('Cabin and HUD disagree '+JSON.stringify({actual,hud}))
    const eye=StreetPlay.eye()
    if(!eye||!s.driving||!s.d.pavement.visible||!s.d.pavement.geometry.drawRange.count||s.d.pavement.material.opacity!==1||!s.d.bore?.visible||s.chassis.hit||!s.ready||!s.d.root.visible||s.district.contact(s.car.x,s.car.z).kind!=='road')throw Error('Lost car or road')
    worst=Math.max(worst,Math.abs(eye.aspect-innerWidth/innerHeight))
    if(gl.getError()||gl.isContextLost())throw Error('Bad GPU state')
   }
   const {x,z}=s.car
   const station=(x-p.mid.x)*p.axis.x+(z-p.mid.z)*p.axis.z
   if(!$('#walkJump').hidden||$('#driveBack').dataset.motion!=='KeyS'||$('#driveForward').dataset.motion!=='KeyW'||$('#walkSpeed').hidden||$('#walkCam').hidden)throw Error('Wrong input mode after rotation')
   const w=innerWidth,h=innerHeight
   const controls=Array.from(document.querySelectorAll('#streetHud>button,#walkTown,#walkMap,#walkSpeed,#walkPad')).filter(e=>e.getClientRects().length)
   const clashes=[]
   for(let i=0;i<controls.length;i++){
    const first=controls[i],a=first.getBoundingClientRect()
    if(a.left<-1||a.top<-1||a.right>w+1||a.bottom>h+1)clashes.push(first.id)
    for(const second of controls.slice(i+1)){
     const b=second.getBoundingClientRect()
     if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)clashes.push([first.id,second.id])
    }
   }
   return {id:s.id,w,h,size:[cv.width,cv.height],dpr:devicePixelRatio,scale:renderer.getPixelRatio(),lite:StreetLens.lite,roof:s.roof,clashes,worst,delta:station-p.lo,len:p.hi-p.lo}
  }
 })
 const tests=[[390,844,6],[844,390,27],[844,390,20,1],[390,844,17],[360,760,9,1],[760,360,31],[844,390,22],[390,844,24],[390,844,35]]
 const results=[]
 for(let i=0;i<tests.length;i++){
  const [width,height,n,switching]=tests[i]
  await page.setViewportSize({width,height})
  await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height])
  if(switching)await page.locator('#walkQuality').tap()
  await stick(true,true)
  let row=await page.evaluate(n=>progressCheck(n),n)
  if(i===tests.length-1)for(let k=0;k<170&&row.delta<row.len+.12;k++)row=await page.evaluate(()=>progressCheck(1))
  assert(row.dpr===3&&row.worst<1e-6&&Math.abs(row.size[0]-width*row.scale)<1.01&&Math.abs(row.size[1]-height*row.scale)<1.01)
  await stick(false,true)
  results.push(row)
  if(out)await page.screenshot({path:out+'/drive-rotation-'+i+'.jpg',quality:90,scale:'css'})
 }
 console.log(JSON.stringify(results.map(row=>[row.w,row.h,row.lite,row.scale,row.delta.toFixed(2),row.clashes])))
 assert(results[2].lite&&results[2].roof>.9&&!results.at(-1).lite&&results.at(-1).delta>results.at(-1).len)
 assert(results.every((t,i)=>t.clashes.length===0&&(!i||t.delta>results[i-1].delta)))
},{game,width:390,height:844,mobile:true,density:3}).catch(e=>{console.error(e);process.exitCode=1})
