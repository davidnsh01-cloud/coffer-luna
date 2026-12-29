// Park against an actual building in a generated city. No replacement
// geometry, collision stubs or changes to the user's saved worlds.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const mobile=process.argv[3]!=='desktop',out=process.argv[2]
run(async({page,init})=>{
 const shot=async name=>{
  if(out&&out!=='-')await page.screenshot({path:require('node:path').join(out,'park-'+(mobile?'phone-':'pc-')+name+'.png')})
 }
 await init(10026,true,14)
 await page.evaluate(()=>{auto=false;document.body.classList.remove('filming');StreetPlay.open();tickCity(5,35)})
 await page.keyboard.down('w');await page.evaluate(()=>tickCity(11,100));await page.keyboard.up('w')
 await page.evaluate(()=>{tickCity(3,90);$('#walkAct').click();tickCity(17,83)})
 const client=await page.context().newCDPSession(page)
 async function input(keys){
  if(mobile){
   const touchPoints=await Promise.all(keys.map(async(k,i)=>{
    const a=await page.locator('#drive'+k).boundingBox()
    return {id:i+1,x:a.x+a.width/2,y:a.y+a.height/2}
   }))
   await client.send('Input.dispatchTouchEvent',{type:keys.length?'touchStart':'touchEnd',touchPoints})
  }else{
   for(const [k,v] of Object.entries({Back:'s',Forward:'w',Left:'a'}))
    if(keys.includes(k))await page.keyboard.down(v)
    else await page.keyboard.up(v)
  }
 }
 const frame=(count=1,ms=30)=>page.evaluate(([n,t])=>{
  tickCity(n,t)
  const l=StreetPlay.state,g=scene.getObjectByName('rearGuide')
  return {info:$('#walkInfo').textContent,speed:l.speed*StreetUnits.metres,inCar:l.driving,chase:l.chase,
   active:!!l.parking,guide:g.visible,mirror:cv.classList.contains('seleneRear'),
   lamp:scene.getObjectByName('reversePool').visible,dir:l.steer,
   warn:$('#streetHud').classList.contains('closeGap'),text:$('#walkSpeed small').textContent,
   gap:l.gap,gl:renderer.getContext().getError()}
 },[count,ms])
 function active(q,state){
  assert(q.gl===0&&q.inCar&&q.active===state&&q.mirror===state,JSON.stringify(q))
  if(!state)assert(!q.guide)
 }
 await input(['Forward'])
 active(await frame(6,60),false)
 await input([]);await input(['Back'])
 const brake=await frame()
 active(brake,false);assert(brake.speed>0)
 const rev=await frame(10,55)
 active(rev,true);assert(rev.speed<0&&rev.guide)
 await shot('clear')
 await input([]);await input(['Back','Left'])
 const turn=await frame(6,40)
 active(turn,true);assert(turn.dir>.25)
 await shot('turn');await input([])
 await page.keyboard.press('v')
 active(await frame(3),false)
 await shot('outside')
 await page.keyboard.press('v')
 const expected=await page.evaluate(()=>{
  const l=StreetPlay.state,d=l.district,m=StreetUnits.metres
  // Find an exposed flat rear approach and independently walk back by
  // 5 mm increments to establish the physical stopping distance.
  for(const p of d.sites)for(let n=0;n<12;n++){
   const yaw=Math.atan2(p.ux,p.uz)+n*Math.PI/6,si=Math.sin(yaw),co=Math.cos(yaw)
   const at=u=>({x:p.x+u*si,z:p.z+u*co,yaw})
   for(let i=.23;i<1.69;i+=.045){
    const c=at(i)
    if(!d.inside(c.x,c.z)||d.barrier(c.x,c.z,yaw)!=='solid'||d.barrier.contact?.nz>-.98)continue
    const a=at(i+2.15/m)
    if(!d.inside(a.x,a.z)||!d.wheel(a.x,a.z,yaw))continue
    let dist=0
    for(;dist<2.22;dist+=.005){
     const v=at(i+(2.15-dist)/m)
     if(d.barrier(v.x,v.z,yaw,a))break
    }
    if(dist<1.6||dist>2.16||d.barrier.contact?.kind!=='building')continue
    Object.assign(l.car,a)
    l.chassis=DrivePhysics.create(d,l.car)
    Object.assign(l,{speed:0,steer:0,carry:0,prior:null,glance:0,seatPitch:0})
    captureTime(true);tickCity(3,20)
    return dist
   }
  }
  throw Error('No solid approach')
 })
 await input(['Back'])
 const q=await frame(3,45)
 active(q,true)
 assert(q.lamp&&q.gap!=null&&Math.abs(q.gap-expected)<.095&&q.text.endsWith(' м'),JSON.stringify({q,expected}))
 const near=await page.evaluate(()=>{
  const s=StreetPlay.state
  for(let i=0;i<160&&s.gap>.49;i++)StreetPlay.step(1/120)
  return s.speed*StreetUnits.metres
 })
 const warning=await frame(1,17)
 active(warning,true)
 assert(near<0&&warning.warn&&warning.gap<.75,JSON.stringify(warning))
 await shot('warn')
 const stop=await frame(7,60)
 active(stop,true);assert(stop.speed===0&&stop.text==='СТОП'&&stop.gap<.045&&stop.info==='Здание сзади',JSON.stringify(stop))
 await shot('stop')
 await input([]);await input(['Forward'])
 const leave=await frame(6,55)
 active(leave,false);assert(leave.speed>0&&leave.gap==null&&!leave.warn)
 await input([])
 await page.evaluate(()=>StreetPlay.close())
 assert(await page.evaluate(()=>!cv.classList.contains('seleneRear')&&!$('#streetHud').classList.contains('parking')))
 console.log('Parking OK',mobile?'touch':'desktop',{expected,sensed:q.gap,warning:warning.gap,stop:stop.gap})
},{mobile,width:mobile?854:1160,height:mobile?275:704}).catch(e=>{console.error(e);process.exitCode=1})
