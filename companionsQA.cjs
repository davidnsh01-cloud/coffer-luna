const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [out,device]=process.argv.slice(2)
run(async({init,page,save})=>{
 await init(10026)
 const stats=await page.evaluate(()=>{
  const t=cur(),i=55
  t.lots[i]=[31,4];rebuild()
  const d=current(),lot=d.ps[i],g=lot.green
  if(!d.fleet)drain(planFleet(d,t))
  bindFleet(d)
  cameraAt(d,g.c,{aim:lot.facePoint.clone().sub(g.c),angle:.44,z:2480,tilt:.27,anchor:.229})
  for(let j=0;j<720;j+=4){s.solarSeconds=j;updateSun();if(solarHour(center)>15.33&&solarHour(center)<15.6)break}
  tickCity(6)
  const guests=()=>d.fleet.people.filter(p=>p.visible&&p.parkTrip?.garden===g)
  const natural=guests().map(p=>[p.name,p.status,p.place])
  const origin=solarHour(center)
  const group=d.fleet.people.filter(p=>p.park===i)
  if(!group.length)throw Error('empty park')
  const rows=Array.from({length:6},(_,k)=>{
   const p=group[k%group.length]
   return {...p,personKey:'visit'+k,serial:k,look:residentLook({identity:k+24,origin:d.c.id,age:k===4?9:34}),v:V(),
    initialized:true,visible:false,enRoute:false,seatedAt:null,shuttle:null,shiftOff:16-origin,benchUntil:0,parkTrip:null,
    phaseId:1,finished:1,carIdx:-1,showStreet:true,pupil:false,child:k===4,age:k===4?9:34,lastSeen:simTime,meetSlot:k<2?k:undefined,
    walkSpeed:.17}
  })
  for(const p of guests())Parkland.release(p)
  d.fleet.people=rows;bindFleet(d)
  tickCity(6)
  for(let j=0;j<31;j++){simTime+=.05;frameTick++;walkCity(d,rows,d.fleet.avatar,[],-1,null)}
  tickCity(3)
  const pair=guests().filter(p=>p.parkTrip.friend)
  const dog=guests().find(p=>p.parkTrip.dog)
  const talk=pair.filter(p=>p.status==='Беседует в парке').length
  window.inspectPark=(what,angle)=>{
   const p=what==='dog'?dog:pair[0],a=p.v.clone().sub(g.c).normalize()
   cameraAt(d,p.v,{aim:a,angle,tilt:.36,z:10500,anchor:.145,night:null})
   tickCity(3)
  }
  const pack=d.fleet.avatar.pack
  return {natural,talk,dogs:pack?.kit.map(m=>m.count),round:pack?.kit[1].geometry.attributes.position.count,
   lead:dog?.dogPosition?.distanceTo(dog.v)*StreetUnits.metres,detour:Math.max(...g.detour),
   roles:guests().map(p=>[p.serial,p.status,p.sit]),gap:dog?.dogPosition?.distanceTo(dog.v)}
 })
 console.log(stats)
 assert.ok(stats.talk===2&&stats.dogs[0]===6&&stats.dogs[1]>=32&&stats.round>=(device==='mobile'?48:88)&&stats.lead>.2&&stats.lead<=1.53&&stats.roles.some(([i,,sit])=>i===0&&sit>.9)&&stats.gap<.26&&stats.detour>.28)
 if(out){
  await save('garden.jpg',2)
  for(const [name,angle] of [['dog',-1.17],['chat',-2.09],['dog',2.17],['chat',-1.17]]){
   await page.evaluate(args=>inspectPark(...args),[name,angle])
   await save(name+angle+'.jpg',2)
  }
 }
},{out,width:device==='mobile'?390:1350,height:840,mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
