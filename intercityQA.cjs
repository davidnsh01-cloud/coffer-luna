// Choose a remote building, board from the kerb, miss an exit, then
// cross municipal boundaries under engine power and walk to the door.
// Checkpoints start short of each gate. StreetPlay owns every crossing.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(10026,true,13)
 await page.evaluate(()=>{auto=false;document.body.classList.remove('filming');if(dlg.open)dlg.close();StreetPlay.open();tickCity(6)})
 const shot=async key=>{if(out)await page.screenshot({path:require('node:path').join(out,mode+'-intercity-'+key+'.jpg'),quality:91})}
 const use=async sel=>mobile?page.locator(sel).tap():page.locator(sel).click()
 const cd=async key=>use('[data-cd="'+key+'"]')
 if(mobile){await use('#walkTown');await cd('places')}else await page.keyboard.press('y')
 await cd('cities')
 const before=await page.evaluate(()=>({owned:Object.keys(s.towns),name:nameOf(10043),tiles:cache.size}))
 await page.locator('.cdFind').fill(before.name.toLowerCase().replace('-',' '))
 await cd('city10043')
 await page.locator('.cdFind').fill('№ 1')
 await cd('go0')
 await shot('preview')
 assert.deepEqual(await page.locator('.cdStops div span').allTextContents(),await page.evaluate(()=>[10026,10039,10043].map(nameOf)))
 await cd('startTrip')
 const route=await page.evaluate(()=>{
  tickCity(4)
  const l=StreetPlay.state
  const before=l.guidance.trip.ids.slice()
  const j=l.d.c.near.findIndex(n=>n.id===10039)
  const blocked=Intercity.plan({...l,d:{...l.d,exits:l.d.exits.map((p,i)=>i===j?null:p)}},10043)
  return {before,blocked:blocked?.ids,board:l.guidance.board,id:l.id,to:MayorDesk.task.id,owned:Object.keys(s.towns),loaded:cache.has(10043)}
 })
 assert.deepEqual(route.before,[10026,10039,10043])
 assert.notEqual(route.blocked?.[1],10039)
 assert.deepEqual(route.owned,before.owned)
 assert.ok(route.board&&route.id===10026&&!route.loaded&&route.to===10043)
 assert.equal((await page.evaluate(run.walkRoute)).stop,'За руль')
 const act=async()=>{
  await page.keyboard.press('e')
  await page.evaluate(()=>{for(let n=0;n<35;n++)StreetPlay.step(.04);tickCity(3)})
 }
 await act()
 assert.equal(await page.evaluate(()=>StreetPlay.state.driving),true)
 async function cross(dest){
  const approach=await page.evaluate(dest=>{
   const l=StreetPlay.state,d=l.d,j=d.c.near.findIndex(n=>n.id===dest)
   const a=d.exits[j],g=a.at(-1),dir=g.clone().sub(a.at(-2)).normalize()
   const p=g.clone().addScaledVector(dir,-Math.min(1.9,g.distanceTo(a.at(-2))*.86))
   const car={x:p.x-.103*dir.z,z:p.z+.103*dir.x,yaw:Math.atan2(dir.x,dir.z)}
   Object.assign(l,{car,speed:.87,steer:0,carry:0,prior:null})
   l.chassis=DrivePhysics.create(l.district,car)
   l.elapsed+=.2
   MayorDesk.directions(l)
   const guide=l.guidance
   return {from:l.id,next:guide.trip?.next,key:guide.key,length:guide.path?.length,active:guide.active}
  },dest)
  assert.ok(approach.length&&!approach.active)
  if(approach.from===10026)assert.equal(approach.key,'back')
  await page.keyboard.down('w')
  let post
  try{
   post=await page.evaluate(dest=>{
    const l=StreetPlay.state
    for(let n=0;n<120&&l.id!==dest;n++){
     StreetPlay.step(.033)
     if(l.chassis.hit)throw Error(l.chassis.hit)
    }
    for(let i=0;i<5;i++)StreetPlay.step(.035)
    tickCity(1)
    const t=l.guidance
    return {id:l.id,next:t?.trip?.next,replanned:t?.trip?.changed!=null,to:MayorDesk.task?.id,i:MayorDesk.task?.i,
     path:t?.path?.length,live:t?.map===l.district&&l.driving&&!t.board,speed:l.speed,gl:renderer.getContext().getError()}
   },dest)
  }finally{await page.keyboard.up('w')}
  console.log({approach,post})
  assert.ok(post.id===dest&&post.to===10043&&post.i===0&&post.live&&post.speed>.6&&post.path>1&&post.gl===0)
  return post
 }
 const detour=await cross(10037)
 assert.ok(detour.replanned)
 await shot('detour')
 await use('#walkRoute')
 assert.match(await page.locator('.cdWelcome').innerText(),/Жилой дом № 1/)
 await cd('resumeRoute')
 for(let i=0,next=detour.next;next!=null&&i<10;i++)next=(await cross(next)).next
 await shot('last')
 const parked=await page.evaluate(()=>{
  const l=StreetPlay.state
  if(l.id!==10043||l.guidance.trip)throw Error('Wrong municipality')
  const path=MayorDesk.trail(l,l.car).path,b=path.at(-1),r=b.e
  for(const step of [0,.21,-.21,.36,-.36])for(const side of [-1,1]){
   const car={x:b.x+r.ux*step-r.uz*.136*side,z:b.z+r.uz*step+r.ux*.136*side,yaw:Math.atan2(side*r.ux,side*r.uz)}
   if(!l.district.wheel(car.x,car.z,car.yaw))continue
   Object.assign(l,{car,speed:0,steer:0,carry:0,prior:null})
   l.chassis=DrivePhysics.create(l.district,car);l.elapsed+=.2;MayorDesk.directions(l)
   if(l.guidance.active)return l.guidance.title
  }
 })
 assert.equal(parked,'Дальше пешком')
 await act()
 const last=await page.evaluate(run.walkRoute)
 console.log({last})
 assert.equal(last.stop,'У входа')
 assert.equal(await page.evaluate(()=>Rooms.near(StreetPlay.state)?.index),0)
 await page.evaluate(()=>tickCity(3))
 await shot('door')
 await use('#walkRoute');await cd('finishRoute')
 assert.equal(await page.evaluate(()=>MayorDesk.task),null)
},{game,width:mobile?844:1096,height:mobile?390:650,mobile}).catch(e=>{console.error(e);process.exitCode=1})
