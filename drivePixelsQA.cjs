// GPU regression: compare the same cabin view, first with regular road
// culling, then with every triangle, then with the normal buffers again.
// Freeze camera, exposure, weather and traffic while varying the draw range.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
// Optional --views samples seven locations in five directions, including
// clipped rear cameras under the crown. --lite runs the same test without AO.
const views=process.argv.includes('--views'),lite=process.argv.includes('--lite')
run(async({page,init})=>{
 await init(mobile?67018:148050,true,13)
 const results=await page.evaluate(([views,lite])=>{
  auto=false;StreetPlay.open();tickCity(4,35)
  if(StreetLens.lite!==lite){StreetLens.toggle();tickCity(2,35)}
  const l=StreetPlay.state,d=l.d,p=d.pass
  const index=d.exits.findIndex(q=>q?.includes(p.a))
  const path=d.exits[index],g=path.at(-1),exit=g.clone().sub(path.at(-2)).normalize()
  const gl=renderer.getContext(),rows=[]
  const diff=(a,b)=>{
   let n=0,m=0
   for(let i=0;i<a.length;i+=4){
    const delta=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
    if(delta>3)n++
    m=Math.max(m,delta)
   }
   return [n,m]
  }
  const stops=[['entry',p.lo-1.32,false],['inside',(p.lo+p.hi)*.5,true],['exit',p.hi-.9,false],['edge',-.36,false],['wet edge',-.26,true]]
  const angles=[['front',0,0,0]]
  if(views){
   stops.splice(1,0,['threshold',p.lo+.16,true])
   stops.splice(4,0,['outside',p.hi+.47,true])
   angles.push(['rear',0,1,0],['left',1.62,0,0],['right',-1.62,0,0],['trailing',0,0,1])
  }
  for(const [place,t,night]of stops)for(const [pov,yaw,back,chase]of angles){
   const border=place.includes('edge')
   const axis=border?exit:p.axis,q=(border?g:p.mid).clone().addScaledVector(axis,t)
   const car={x:q.x-axis.z*.145,z:q.z+axis.x*.145,yaw:Math.atan2(axis.x,axis.z)}
   Object.assign(l,{car,driving:true,steer:0,speed:0,chase:false,carry:0,prior:null,glance:0,seatPitch:0})
   l.chassis=DrivePhysics.create(l.district,car)
   window.seleneWeatherCue={mode:night?'rain':'clear',wet:night?.96:0,weight:1,snap:true}
   captureTime(night)
   if(views){
    document.body.dispatchEvent(new KeyboardEvent(back?'keydown':'keyup',{code:'KeyQ',bubbles:true,cancelable:true}))
    l.chase=!!chase
    tickCity(4,40)
    l.glance=yaw
    tickCity(1,17)
    if(l.lookingBack!==!!back||l.chase!==!!chase||Math.abs(l.glance-yaw)>.2)throw Error('Wrong view '+[pov,l.glance])
    const seat=StreetPlay.localEye().position.clone().applyMatrix4(d.root.matrix.clone().invert()),side=Math.abs((seat.x-p.mid.x)*p.axis.z-(seat.z-p.mid.z)*p.axis.x)
    if(MountainRoad.shelter(p,seat.x,seat.z)&&
       (seat.y-l.district.floor(seat.x,seat.z).y>p.rise+Math.sqrt(Math.max(0,p.width*p.width-side*side))||
        l.district.walls(seat.x,seat.z,.012)))throw Error('Clipped into vault '+pov+' '+place)
   }else tickCity(5,40)
   if(border&&!cache.get(d.c.near[index].id)?.root.visible)throw Error('No far side')
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   const sample=full=>{
    let count=0
    for(const tile of cache.values())if(tile.root.visible){
     Sight.pavement(tile,full?0:zoom)
     const geom=tile.pavement.geometry
     count+=Math.min(geom.drawRange.count,geom.attributes.position.count)
    }
    renderer.shadowMap.needsUpdate=true
    StreetLens.draw(StreetPlay.eye(),sunlight(center),zoom,0)
    const image=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,image)
    if(gl.getError()||Climate.props.wetCapture.value!==0)throw Error('Invalid render')
    return {image,count}
   }
   sample(false)
   const a=sample(false),b=sample(true),c=sample(false)
   // A negative control prevents a clear or stale framebuffer from
   // being mistaken for an exact match.
   const pavement=Array.from(cache.values()).filter(t=>t.root.visible&&t.pavement.visible).map(t=>t.pavement)
   let contrast
   try{
    for(const m of pavement)m.visible=false
    contrast=diff(a.image,sample(false).image)[0]
   }finally{for(const m of pavement)m.visible=true}
   rows.push({place,pov,culled:a.count,full:b.count,defect:diff(a.image,b.image),again:diff(a.image,c.image),contrast})
  }
  return rows
 },[views,lite])
 console.log(JSON.stringify(results))
 assert.equal(results.length,views?35:5)
 assert(results.some(v=>v.full>v.culled))
 for(const r of results)assert(r.contrast>100&&r.defect[0]<5&&r.again[0]<5,JSON.stringify(r))
},{game,mobile,width:mobile?390:796,height:mobile?844:492}).catch(e=>{console.error(e);process.exitCode=1})
