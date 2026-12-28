// Uncut first-person drive with the real fixed-step car and road network.
// node reelTake.cjs --drive-check <new folder> [--preview] [--night]
// --through runs the longer, sampled three-town regression. The night
// version checks the same drive inputs in a portrait viewport.
// The shared transit harness isolates the world and the browser profile.
const fs=require('node:fs'),path=require('node:path'),run=require('./transitHarness.cjs')
const output=process.argv[3]
if(!output||output.startsWith('--'))throw Error('Specify a new take folder')
fs.mkdirSync(output)
const through=process.argv.includes('--through'),night=process.argv.includes('--night')
const mobile=through&&night,preview=through||process.argv.includes('--preview'),fps=through?15:48
const town=night?67018:148050
const game=process.argv.find(q=>q.startsWith('--game='))?.slice(7)||'Selene.html'
run(async({page,init})=>{
 await init(town,true,night?22:13)
 const meta=await page.evaluate(([fps,night,through])=>{
  auto=false;StreetPlay.open();tickCity(4,40)
  const l=StreetPlay.state,d=l.d,p=d.pass
  const exit=d.exits.findIndex(a=>p&&a?.includes(p.a))
  const road=d.exits[exit]
  if(!road)throw Error('No pass for this take')
  const next=d.c.near[exit],end=through?(night?67045:148017):next.id
  let parent=d.c,destination=next
  const route=road.slice(road.indexOf(p.a))
  route[0]=p.mid.clone().addScaledVector(p.axis,Math.max(p.start+.46,p.lo-4.25))
  captureTime(night)
  const vec=p.axis,q=route[0]
  const car={x:q.x-vec.z*.14,z:q.z+vec.x*.14,yaw:Math.atan2(vec.x,vec.z)}
  Object.assign(l,{car,driving:true,chase:false,steer:0,speed:1.12,carry:0,seatPitch:0,glance:0,rearYaw:null,boom:null,mileage:0})
  l.chassis=DrivePhysics.create(l.district,l.car)
  const pressed=new Set()
  function key(code,val){
   if(!!val===pressed.has(code))return
   if(val)pressed.add(code);else pressed.delete(code)
   document.body.dispatchEvent(new KeyboardEvent(val?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
  }
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
  let segs,total=0,split,built=false,lastEye,lastDir
  function lines(){
   total=0;segs=[]
   for(let i=1;i<route.length;i++){
    const a=route[i-1],b=route[i],length=a.distanceTo(b);if(length<1e-5)continue
    const h=b.clone().sub(a).normalize()
    segs.push({a,b,h,s:total,e:total+length})
    total+=length
   }
  }
  lines();split=total
  function at(dist,off=0){
   const r=segs.find(r=>r.e>=dist)||segs.at(-1),pos=r.a.clone().addScaledVector(r.h,dist-r.s)
   if(off){pos.x-=off*r.h.z;pos.z+=off*r.h.x}
   return pos
  }
  function nearest(pos){
   let best=Infinity,s=0,trans=0
   for(const r of segs){
    const q=pos.clone().sub(r.a),k=clamp(q.dot(r.h),0,r.e-r.s)
    q.addScaledVector(r.h,-k)
    if(q.lengthSq()<best){best=q.lengthSq();s=r.s+k;trans=q.z*r.h.x-q.x*r.h.z}
   }
   return [s,trans]
  }
  const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
  const aim=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
  window.tourStep=(n)=>{
   const tile=l.d,here=l.car
   if(!built&&cache.has(destination.id)){
    // Only follow roads the real streaming queue has prepared. The
    // driver never requests a neighbour, resets position or skips a turn.
    const nb=cache.get(destination.id),j=destination.near.indexOf(parent)
    const back=nb.exits[j]
    if(!back)throw Error('missing return '+destination.id)
    let onward,points
    if(destination.id!==end){
     const k=destination.near.findIndex(c=>c.id===end)
     if(!nb.exits[k])throw Error('missing through road '+end)
     const curve=i=>nb.smoothHighways[i].map(p=>nb.roadCenters.get(p)||p)
     const arrival=curve(j),depart=curve(k)
     let a=-1,b=-1
     for(let i=0;i<arrival.length-1;i++)for(let t=0;t<depart.length-1;t++){
      const u=arrival[i],v=depart[t]
      if(Math.hypot(u.x-v.x,u.z-v.z)<.042&&i+t>a+b){a=i;b=t}
     }
     if(a<0)throw Error('missing junction '+destination.id)
     points=arrival.slice(a).reverse().concat(depart.slice(b+1))
     onward=destination.near[k]
    }else{
     points=back.slice().reverse()
     built=true
    }
    for(const v of points.slice(1))route.push(localPoint(d.c,globalPoint(destination,v)))
    lines()
    if(onward){parent=destination;destination=onward}
   }
   const t=tile===d?V(here.x,0,here.z):localPoint(d.c,globalPoint(tile.c,here))
   const dir=V(Math.sin(here.yaw),0,Math.cos(here.yaw)).transformDirection(tile.root.matrix)
   const yaw=Math.atan2(dir.dot(d.c.east),dir.dot(d.c.south))
   const [s,r]=nearest(t),v=l.speed
   const a=at(s+.41),b=at(s+1.25),c=at(s+2.1),e=at(s+3.05)
   const steerAhead=Math.max(Math.abs(angle(aim(t,a),aim(a,b)))*.47,Math.abs(angle(aim(at(s),a),aim(a,b))),Math.abs(angle(aim(a,b),aim(b,c)))*.88,Math.abs(angle(aim(b,c),aim(c,e)))*.7)
   const desired=through&&steerAhead>.65?.39:steerAhead>.33?(through?.54:.59):steerAhead>.155?.88:steerAhead>.094?1.22:1.78
   const ahead=through?clamp(.32+.44*v,.42,1.22):clamp(.41+.44*v,.53,1.33)
   const target=at(s+ahead,through?.134:.14)
   const turn=angle(yaw,aim(t,target))-.137*l.chassis.omega
   const targetSteer=Math.atan(.46*Math.sin(turn)/ahead)
   const err=targetSteer-.56*l.steer
   key('KeyW',v<desired-.015);key('Space',v>desired+.115)
   key('KeyA',err>.018);key('KeyD',err<-.018)
   rate=1;frame(previous+1000/fps)
   const eye=StreetPlay.localEye(),dirNow=eye.getWorldDirection(V())
   const dot=lastDir?dirNow.dot(lastDir):1,dist=lastEye?eye.position.distanceTo(lastEye):0
   lastEye=eye.position.clone();lastDir=dirNow
   const surface=l.district.contact(l.car.x,l.car.z).kind
   const jump=through?dot<.99||dist>.14:dot<.995||dist>.08
   const pavement=l.d.pavement
   if(!l.ready||!l.driving||l.chase||l.chassis.hit||jump||surface!=='road'||renderer.getContext().getError()||
      !l.d.root.visible||!pavement.visible||!pavement.geometry.drawRange.count||pavement.material.opacity!==1)
    throw Error('Check drive frame '+n+' / '+surface+' / '+l.chassis.hit)
   return {n,id:l.id,s,r,finished:built&&s>=total-.75,speed:StreetUnits.speed(l.speed),roof:l.roof,dot,dist,roll:l.chassis.roll}
  }
  return {id:d.c.id,next:next.id,end,from:nameOf(d.c.id),to:nameOf(next.id),split,length:p.hi-p.lo}
 },[fps,night,through])
 const log={meta,fps,frames:[]}
 let crossing=-1
 for(let n=0;n<fps*(through?300:38);n++){
  const [row,data]=await page.evaluate(([n,snap])=>{
   const v=tourStep(n)
   return [v,snap?cv.toDataURL('image/jpeg',.964).split(',')[1]:null]
  },[n,!preview||n%fps===0])
  if(data)fs.writeFileSync(path.join(output,String(n).padStart(5,'0')+'.jpg'),Buffer.from(data,'base64'))
  log.frames.push(row)
  if(crossing<0&&row.id===meta.next)crossing=n
  if(n%240===0)console.log(n,row.id,row.speed,Math.round(row.s*11.25))
  if(through?row.finished:crossing>=0&&n>=crossing+4*fps-1)break
 }
 if(crossing<0||!log.frames.some(f=>f.roof>.99))throw Error('Incomplete journey')
 if(through){
  const towns=log.frames.filter((v,i,f)=>!i||v.id!==f[i-1].id).map(v=>v.id)
  if(towns.join()!==[meta.id,meta.next,meta.end].join()||!log.frames.at(-1).finished)
   throw Error('Incomplete route '+towns.join(' / '))
  console.log('Reached',towns,'with',log.frames.length,'validated frames')
 }
 fs.writeFileSync(path.join(output,'drive.json'),JSON.stringify(log))
 console.log(meta,'crossing',crossing,'frames',log.frames.length)
},{mobile,width:through?(mobile?390:944):1280,height:through?(mobile?844:530):720,game}).catch(e=>{console.error(e);process.exitCode=1})
