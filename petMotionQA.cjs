// Run a real park schedule and test dog motion independently of the draw frustum.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(10026,true,16.33)
 const report=await page.evaluate(()=>{
  const d=current(),f=d.fleet,r=f.people
  StreetPlay.open();tickCity(7)
  let turn=0,jump=0,moved=0,lead=0,walking=0,sniffs=0,frameAt=-1,best=0
  const M=StreetUnits.metres,previous=new Map(),actors=new Set()
  window.companions={d,r,f}
  window.showDog=(p)=>{
   const s=StreetPlay.state,player=s.player,q=p.dogPosition
   const yaw=p.heading??Math.atan2(q.x-p.v.x,q.z-p.v.z)
   const aim=p.v.clone().lerp(q,.412)
   for(const a of [.784,1.184,-.32,-.729,1.68,-1.53,2.46])for(const metres of [3.46,3.16,4.24]){
    const x=aim.x+Math.sin(yaw+a)*metres/M,z=aim.z+Math.cos(yaw+a)*metres/M
    if(!s.district.foot(x,z,s.car))continue
    Object.assign(player,{x,z,yaw:Math.atan2(aim.x-x,aim.z-z),pitch:-.207})
    s.walkY=null;s.until=0
    return true
   }
  }
  for(let i=0;i<590;i++){
   simTime+=.0333333;frameTick++;walkCity(d,r,f.avatar,f.vehicles,-1,null)
   for(const p of r)if(p.visible&&p.parkTrip?.dog&&p.pet&&p.dogPosition){
    const {pet,dogPosition:q}=p,prev=previous.get(p)
    actors.add(p)
    if(prev&&prev.time===i-1){
     const dx=q.x-prev.x,dz=q.z-prev.z
     turn=Math.max(turn,Math.abs(pet.yaw-prev.yaw))
     jump=Math.max(jump,Math.hypot(dx,dz)*M)
     if(pet.speed>.3){moved+=Math.hypot(dx,dz)*M;walking++}
     if(pet.sniff>.46)sniffs++
    }
    lead=Math.max(lead,Math.hypot(q.x-p.v.x,q.z-p.v.z)*M)
    if(!Number.isFinite(pet.travel+q.y+pet.yaw))throw Error('Non-finite gait '+i)
    previous.set(p,{time:i,x:q.x,z:q.z,yaw:pet.yaw})
    if(pet.speed>.45&&i>69&&showDog(p))frameAt=i
   }
  }
  const dog=r.find(p=>p.visible&&p.parkTrip?.dog&&p.pet&&p.dogPosition&&showDog(p))
  if(dog)window.companions.p=dog
  tickCity(4)
  return {dogs:actors.size,walking,moved,jump,turn,lead,sniffs,frameAt,visible:!!dog,
   pack:f.avatar.pack?.kit.map(m=>[m.count,m.instanceMatrix.count,m.instanceMatrix.array.every(Number.isFinite)])}
 })
 console.log(JSON.stringify(report))
 if(out){
  fs.mkdirSync(out,{recursive:true})
  await save(mode+'-companions.jpg')
 }
 assert.ok(report.dogs&&report.walking>60&&report.moved>3)
 assert.ok(report.lead<1.54&&report.jump<.26&&report.turn<.151)
 assert.ok(report.visible&&report.pack.every(([n,limit,ok])=>n>0&&n<=limit&&ok))
 assert.equal(await page.evaluate(()=>renderer.getContext().getError()),0)
},{mobile,game,out,width:mobile?390:1250,height:mobile?844:764}).catch(e=>{console.error(e);process.exitCode=1})
