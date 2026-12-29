// Long-form regression. No skipping streets or resetting at borders.
// node intercityDrive.cjs [desktop|mobile] [--detour] [--shots=folder]
// Touch selects the destination on mobile. The test driver uses keys.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const args=process.argv.slice(2),mobile=args.includes('mobile'),detour=args.includes('--detour')
const shots=args.find(a=>a.startsWith('--shots='))?.slice(8)
const prefix=(mobile?'mobile':'desktop')+(detour?'-detour':'-direct')
if(shots)fs.mkdirSync(shots,{recursive:true})

function driveSegment({detour,frames=7400,maxV=12}){
 const l=StreetPlay.state,c=l.car,mu=StreetUnits.metres,dist=v=>Math.hypot(c.x-v.x,c.z-v.z),keys=new Set(),wrap=v=>Math.atan2(Math.sin(v),Math.cos(v)),bearing=v=>wrap(Math.atan2(v.x-c.x,v.z-c.z)-c.yaw)
 const send=(code,state)=>{state=!!state;if(keys.has(code)===state)return;document.dispatchEvent(new KeyboardEvent(state?'keydown':'keyup',{code,bubbles:true}));if(state)keys.add(code);else keys.delete(code)}
 const start=l.id,wrongExit=detour&&start===10026&&l.d.exits[l.d.c.near.findIndex(x=>x.id===10037)]?.at(-1)
 // Only the first leg of --detour targets the wrong gate. Never change
 // the selected address, teleport the car, or freeze other drivers.
 const ignoreGPS=wrongExit&&MayorDesk.roadGuide(l.district,wrongExit)
 const hit=[],hist=[],surfaces={},road=()=>ignoreGPS?ignoreGPS(l.car):MayorDesk.trail(l,l.car)
 let backStop=-500,backs=0,metres=0,reason,stop=0,n=0,approach=false,maxError=0
 const dt=.05
 for(;n<frames;n++){
  if(Math.hypot(c.x,c.z)<6||n%3===0){rate=1;updateStreetLife(Math.hypot(c.x,c.z)<6?.05:.15,StreetPlay.localEye()||cam);rate=0}
  const g=l.guidance
  if(!l.driving){reason='foot';break}
  if(!g||g.map!==l.district||g.board||!g.drive){StreetPlay.step(.02);continue}
  if(g.active){reason='arrive';break}
  const route=road()
  if(!route){reason='lost';break}
  const path=route.path,front=path[0]
  const v=l.speed*mu
  maxError=Math.max(maxError,front.off*mu)
  // Follow the right lane, looking further ahead as speed rises.
  const forward=path.filter((q,i)=>!i||dist(q)>.014)
  function look(distance){
   let prev=forward[0],x=0,z=0
   for(const p of forward.slice(1)){
    x=p.x-prev.x;z=p.z-prev.z
    const m=Math.hypot(x,z)
    if(m<.001)continue
    const u=x/m,w=z/m
    if(distance<m)return {x:prev.x+u*distance-w*.09,z:prev.z+w*distance+u*.09}
    distance-=m;prev=p
   }
   return prev
  }
  const len=(3.8+.28*Math.abs(v))/mu,q=look(len),a=bearing(q)
  const base=StreetUnits.car.axle*2
  const target=Math.atan2(2*base*Math.sin(a),Math.max(.12,dist(q)))
  const turn=target-l.steer*.91
  const far=bearing(look(12/mu)),mid=bearing(look(8/mu))
  const angle=Math.max(Math.abs(far),Math.abs(mid),Math.abs(a))
  const left=route.metres-front.off*mu-path.at(-1).off*mu
  const speed=Math.min(maxV,angle>.41?4.3:angle>.25?6:angle>.155?7.8:10.5,!g.trip&&left<19?Math.sqrt(4*Math.max(0,left-4)):20)
  if(!g.trip&&left<6)approach=true
  let blocked=false
  for(let t=.16;t<Math.max(.39,v*v/(10*mu)+v*.02);t+=.12){
   const p=look(t)
   if(l.district.barrier(p.x,p.z,c.yaw,c)==='traffic'){blocked=true;break}
  }
  // Leave space at tight intersections and yield to oncoming traffic.
  if(stop===64||stop===220){send('KeyH',true);send('KeyH',false)}
  if(stop>27&&n-backStop>134&&blocked&&angle>.38&&backs<2){backStop=n+33;backs++}
  const yielding=n<backStop+60,reverse=n<backStop
  const brake=!reverse&&(yielding||approach||v>speed+.75||blocked)
  send('KeyA',!yielding&&turn>.04&&!approach)
  send('KeyD',!yielding&&turn<-.04&&!approach)
  send('KeyS',reverse)
  send('Space',brake)
  send('KeyW',!reverse&&!brake&&v<speed-.18)
  if(n%140===0||Math.abs(a)>1.5&&n%6===0)hist.push([n,+c.x.toFixed(2),+c.z.toFixed(2),+a.toFixed(2),+v.toFixed(1),Math.round(left),+(front.off*mu).toFixed(1),g.title])
  const prev={x:c.x,z:c.z}
  StreetPlay.step(dt)
  if(l.id!==start){reason='border';break}
  metres+=dist(prev)*mu
  const surface=l.district.contact(c.x,c.z).kind
  surfaces[surface]=(surfaces[surface]||0)+1
  const h=l.chassis.hit
  if(h)hit.push([h,l.chassis.contact?.kind,n])
  if(Math.abs(v)<.1)stop++;else stop=0
  if(stop>1450||hit.length>=4||front.off>1.8||Math.abs(a)>2.9&&n>6&&!approach){reason='stuck';break}
 }
 for(const k of [...keys])send(k,false)
 for(let i=0;i<5;i++)StreetPlay.step(.015)
 const g=l.guidance,r=road()
 return {reason,hit,backs,start,n,surfaces,metres,maxError,id:l.id,where:[c.x,c.z,c.yaw],t:g?.title,trip:g?.trip?.ids,left:g?.metres,history:hist.slice(-10),next:r?.path.slice(0,5).map(p=>[+p.x.toFixed(2),+p.z.toFixed(2)])}
}

run(async({page,init})=>{
 await init(10026,true,13)
 await page.evaluate(()=>{auto=false;document.body.classList.remove('filming');if(dlg.open)dlg.close();StreetPlay.open();tickCity(6)})
 const shot=async name=>{if(shots)await page.screenshot({path:path.join(shots,prefix+'-'+name+'.jpg'),quality:89})}
 const use=async sel=>mobile?page.locator(sel).tap():page.locator(sel).click()
 const cd=async key=>use('[data-cd="'+key+'"]')
 if(mobile){await use('#walkTown');await cd('places')}else await page.keyboard.press('y')
 await cd('cities')
 await page.locator('.cdFind').fill('10043')
 await cd('city10043')
 await cd('go0')
 await shot('plan')
 await cd('startTrip')
 const tick=()=>page.evaluate(()=>{
  const l=StreetPlay.state
  for(let n=0;n<200&&(!l.guidance||l.guidance.work);n++)StreetPlay.step(.04)
  tickCity(5)
  return l.guidance?.trip?.ids
 })
 assert.deepEqual(await tick(),[10026,10039,10043])
 assert.equal((await page.evaluate(run.walkRoute)).stop,'За руль')
 const act=async()=>{
  await page.keyboard.press('e')
  await page.evaluate(()=>{for(let n=0;n<35;n++)StreetPlay.step(.04);tickCity(3)})
 }
 await act()
 await shot('board')
 const expected=detour?[10037,10052,10039,10043]:[10039,10043]
 let metres=0
 for(let i=0;i<=expected.length;i++){
  const r=await page.evaluate(driveSegment,{detour})
  const {reason,start,id,trip,hit,surfaces,backs}=r
  console.log({reason,start,id,trip,hit,surfaces,backs,metres:Math.round(r.metres)})
  metres+=r.metres
  await page.evaluate(()=>tickCity(1))
  await shot('leg'+i)
  assert.equal(reason,i<expected.length?'border':'arrive',JSON.stringify(r))
  assert.equal(id,expected[i]??10043)
  assert.ok(!hit.length&&Object.keys(surfaces).every(k=>k==='road'),JSON.stringify(r))
  if(i<expected.length-1)assert.deepEqual(trip,expected.slice(i))
 }
 await act()
 await tick()
 const last=await page.evaluate(run.walkRoute)
 assert.equal(last.stop,'У входа')
 assert.equal(await page.evaluate(()=>Rooms.near(StreetPlay.state)?.index),0)
 await page.evaluate(()=>tickCity(3))
 await shot('door')
 console.log({metres:Math.round(metres),onFoot:last.metres})
},{width:mobile?844:1120,height:mobile?390:680,mobile}).catch(e=>{console.error(e);process.exitCode=1})
