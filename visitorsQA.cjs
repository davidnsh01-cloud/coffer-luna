const run=require('./transitHarness.cjs'),path=require('path'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html',city='72078']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(+city)
 const shot=async n=>{if(out)await save('guest-'+mode+'-'+n+'.jpg',3)}
 await page.evaluate(()=>{
  const t=cur()
  const spots=[1,5,8,7].map(k=>t.lots.findIndex(([type])=>type===k))
  window.seats=spots
  const idx=t.lots.findIndex(([k],i)=>k===1&&current().power.served[i]&&i>0)
  if(idx>=0)seats[0]=idx
  console.log(seats)
 })
 for(let i=0;i<4;i++){
  const r=await page.evaluate(i=>{
   if(seats[i]<0)return
   if(Rooms.active){Rooms.leave();tickCity(2)}
   captureTime(false);StreetPlay.visit(seats[i]);tickCity(7)
   const r=Rooms.active
   if(!r)throw Error('no floor '+seats[i])
   const K=r.K
   window.faceGuest=(j,side=.42,length=1.86,close=-.251)=>{
    const g=K.guests[j],{pos:v,tx,tz}=g
    const x=v.x+tx*length+tz*side,z=v.z+tz*length-tx*side
    Object.assign(r.p,{x,z,yaw:Math.atan2(v.x-x,v.z-z),pitch:close})
    r.time=r.spec.time=2.97-(g.p.identity%41*.85)%9.5+9.5*Math.ceil((r.time+9.5)/9.5)
    tickCity(3,41,0)
    return {name:g.name,act:g.act,at:v.toArray(),free:Rooms.canStand(r,x,z),x,z,anim:g.p.sipping}
   }
   return {k:r.k,powered:r.spec.powered,kind:r.spec.kind,n:K.guests?.length,props:K.guests?.map(g=>g.act),points:K.points.filter(k=>k.role==='visitor').length,parts:K.scene.children.filter(m=>m.name==='face').map(m=>m.count)}
  },i)
  if(!r)continue
  console.log(r);assert(r.n>=1&&r.n===r.points)
  await shot(r.k+'-room')
  for(let j=0;j<r.n;j++){
   const f=await page.evaluate(j=>faceGuest(j),j)
   console.log(f)
   if(f.act==='cup')assert(f.anim>.9)
   await shot(r.k+'-'+j)
  }
 }
 const result=await page.evaluate(()=>{
  const r=Rooms.active,g=r.K.guests[0],kit=r.K
  let people=kit.scene.children.filter(m=>m.name==='face')[0],paper=kit.scene.children.find(m=>['journal','paper'].includes(m.name))
  let disposed=false;people.addEventListener('dispose',()=>disposed=true)
  const old=paper?.instanceMatrix.array.slice(0,16)
  tickCity(5,70)
  let posed=!!paper&&old.some((v,i)=>paper.instanceMatrix.array[i]!==v)
  Rooms.leave();tickCity(1)
  return {posed,disposed,cleared:!kit.guests.length&&!kit.scene.children.length,gl:renderer.getContext().getError()}
 })
 console.log(result);assert(result.disposed&&result.posed&&result.cleared&&!result.gl)
},{mobile,width:mobile?390:1024,height:mobile?844:680,out,game}).catch(e=>{console.error(e);process.exitCode=1})
