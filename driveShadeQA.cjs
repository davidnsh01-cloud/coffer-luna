// A smooth mountainside seen through the windshield after exiting the
// first tunnel. A subpixel AO error used to turn the slope into horizontal
// stripes as soon as the renderer lowered its internal resolution.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const game=process.argv[2]||'Selene.html'
run(async({page,init})=>{
 await init(148050,true,17.39)
 const result=await page.evaluate(()=>{
  auto=false;StreetPlay.open();tickCity(5,35)
  const l=StreetPlay.state,d=l.d,p=d.pass
  const index=d.exits.findIndex(q=>q?.includes(p.a))
  const path=d.exits[index],g=path.at(-1),axis=g.clone().sub(path.at(-2)).normalize()
  const q=g.clone().addScaledVector(axis,-1.4)
  const car={x:q.x-axis.z*.145,z:q.z+axis.x*.145,yaw:Math.atan2(axis.x,axis.z)}
  Object.assign(l,{car,driving:true,steer:0,speed:0,chase:false,carry:0,prior:null,glance:0,seatPitch:0})
  l.chassis=DrivePhysics.create(l.district,car)
  window.seleneWeatherCue={mode:'clear',wet:0,weight:1,snap:true}
  tickCity(7,42)
  if(!cache.get(148034)?.root.visible||!l.ready)throw Error('Missing far hillside')
  const gl=renderer.getContext(),eye=StreetPlay.eye(),day=sunlight(center),rows=[]
  const original=renderer.setRenderTarget
  let width
  renderer.setRenderTarget=function(target,...args){
   if(target?.depthTexture)width=target.width
   return original.call(this,target,...args)
  }
  document.body.classList.remove('filming')
  // Use the real adaptive steps. Keep the camera, sun and traffic frozen.
  try{
   for(let level=0;level<=2;level++){
    for(let j=0;j<(level?90:1);j++)StreetLens.draw(eye,day,zoom,level?.05:0)
    const w=214,h=84,rgba=new Uint8Array(w*h*4),light=[]
    gl.readPixels(508,720-202-h,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
    if(gl.getError()||!width)throw Error('Missing frame')
    for(let y=0;y<h;y++){
     let sum=0
     for(let i=y*w*4;i<(y+1)*w*4;i+=4)sum+=rgba[i]+rgba[i+1]+rgba[i+2]
     light.push(sum/(w*3))
    }
    // The second difference removes the smooth luminance gradient.
    let band=0
    for(let i=1;i<light.length-1;i++)band+=Math.abs(light[i-1]+light[i+1]-2*light[i])
    rows.push({width,band:band/(h-2),range:Math.max(...light)-Math.min(...light),mean:light.reduce((a,b)=>a+b,0)/h})
   }
  }finally{renderer.setRenderTarget=original}
  return rows
 })
 console.log(JSON.stringify(result))
 assert.deepEqual(result.map(t=>t.width),[1280,1158,1037])
 for(const t of result)assert(t.mean>12&&t.mean<245&&t.range>3&&t.band<.64,JSON.stringify(t))
},{width:1280,height:720,game}).catch(e=>{console.error(e);process.exitCode=1})
