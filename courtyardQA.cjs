// SELENE. Production transforms and controls in a disposable district.
const run=require('./transitHarness.cjs'), assert=require('node:assert/strict')
const [mode='desktop', out, file, location]=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 const city=await page.evaluate(()=>[...byId.keys()].filter(i=>/Нижне.Окед/i.test(nameOf(i))).map(i=>[i,nameOf(i)]))
 console.log('districts',city)
 await init(+location||city.find(p=>/дель/i.test(p[1]))?.[0]||city[0]?.[0]||10026,true,13)
 const before=await page.evaluate(()=>{
  const d=current(),M=StreetUnits.metres,g=d.gridArt
  const metrics=d.works.filter(w=>d.lots[w.index].k===18).map(w=>[w.index,w.model.props?.find(p=>p.kind==='counter')?'metric':'old'])
  const buildings=d.lots.flatMap((p,i)=>p.k?[p.k]:[])
  return {id:d.c.id,step:d.step*M,buildings,metrics,grid:[g?.poles,g?.towers,g?.spanCount]}
 })
 console.log('initial',JSON.stringify(before))
 if(process.argv.includes('--native')){
  // Unmodified addresses in the initial town. The mixed fixture below
  // exercises the other shop sizes and larger residential districts.
  require('node:fs').mkdirSync(out,{recursive:true})
  const photo=tag=>page.screenshot({path:out+'/'+mode+'-'+tag+'.jpg',quality:95})
  const town=await page.evaluate(()=>{
   const d=current(),M=StreetUnits.metres
   document.body.classList.remove('filming')
   flight=null;lastActivity=Infinity;rate=0;auto=false;hideMark();dlg.close()
   d.born=d.bldBorn=0;setAsideHidden(true);directorTilt=0;directorAnchor=null;captureTime(false)
   StreetPlay.open();tickCity(11,1000/35,0)
   const s=StreetPlay.state
   const desk=s.district.fixtures.find(b=>b.kind==='counter'&&b.site.k===18)
   if(!desk)throw Error('missing bakery')
   let success=false
   for(const r of [2.69,2.239,2.006,1.737,3.28])for(const off of [.758,-.54,0]){
    if(success)continue
    const x=desk.x+(r*desk.ux+off*desk.uz)/M,z=desk.z+(r*desk.uz-off*desk.ux)/M
    if(!s.district.foot(x,z,s.car))continue
    Object.assign(s.player,{x,z,yaw:Math.atan2(desk.x-x,desk.z-z),pitch:-Math.atan(.477/r)})
    s.walkY=null;s.until=0;s.mapTime=-1;success=true
   }
   tickCity(19,1000/32,0)
   const sizes=d.works.filter(w=>w.model.k===1).flatMap(w=>w.model.props.filter(p=>p.kind==='planter').map(p=>{
    const e=p.local.elements
    return (e[13]+Math.abs(e[5])*.5-.05)*w.base.elements[5]*M
   }))
   return {name:nameOf(d.c.id),bakery:desk.site.i+1,approach:success,farms:d.lots.flatMap((q,i)=>q.k===2?[i+1]:[]),
    stands:sizes.length,low:Math.min(...sizes),high:Math.max(...sizes),blocking:s.district.foot(desk.x,desk.z,null),gl:renderer.getContext().getError()}
  })
  console.log('Unmodified town',JSON.stringify(town))
  assert(town.approach&&town.farms.length&&!town.blocking&&town.gl===0)
  assert(town.stands>0&&town.low>.93&&town.high<.96)
  await photo('bakery')
  for(const n of town.farms.slice(0,3)){
   await page.evaluate(n=>{
    StreetPlay.close();StreetPlay.visit(n-1);tickCity(20,1000/32,0)
    const r=Rooms.active
    if(!r)throw Error('farm entry')
    const z=(r.spec.hall+r.spec.depth)*.5
    for(let i=0;i<12;i++)for(const offset of [0,.4,-.4,.81,-.81]){
     const x=-r.spec.width+1.35+.147*i
     if(Rooms.canStand(r,x,z+offset)){
      Object.assign(r.p,{x,z:z+offset,yaw:-Math.PI*.5,pitch:-.035})
      tickCity(53,1000/32,0);return
     }
    }
    throw Error('farm window is inaccessible')
   },n)
   await photo('window-'+n)
   const openness=await page.evaluate(()=>{
    const rt=Rooms.active.views[1],a=new Uint8Array(4*64*42)
    renderer.readRenderTargetPixels(rt,(rt.width-64)>>1,(rt.height-42)>>1,64,42,a)
    let bright=0,mean=0
    for(let j=0;j<a.length;j+=4){
     const q=.21*a[j]+.715*a[j+1]+.075*a[j+2]
     bright+=q>50;mean+=q
    }
    return {bright:bright/(64*42),mean:mean/(64*42)}
   })
   console.log('Daylight',n,openness)
   if(town.name==='Нижне-Окедель')assert(openness.bright>.05&&openness.mean>19,'Daylight obscured at farm '+n)
  }
  assert.equal(await page.evaluate(()=>renderer.getContext().getError()),0)
  return
 }
 const summary=await page.evaluate(()=>{
  document.body.classList.remove('filming')
  flight=null;lastActivity=Infinity;rate=0;auto=false;hideMark();dlg.close();selected=-1
  for(const [i,k] of [18,18,18,2,1,3,1,18,18].entries())cur().lots[i]=[k,i%4+1]
  rebuild()
  const d=current();d.born=d.bldBorn=0;setAsideHidden(true)
  cameraAt(d,d.lots[0].v,{angle:.49,z:1580})
  directorTilt=0;directorAnchor=null;captureTime(false);tickCity(6,1000/48,0)
  const M=StreetUnits.metres
  const shops=d.works.filter(w=>d.lots[w.index].k===18).map(w=>{
   const sy=w.base.elements[5]*M,sx=V().setFromMatrixScale(w.base).x*M
   const pin=w.model.joints.find(j=>j.role==='rolling pin')
   const deck=w.model.parts.find(p=>Math.abs(p.local.elements[13]-(.061+.882/sy))<.0004&&Math.abs(p.local.elements[12]+.378)<.001)
   const top=deck?(deck.local.elements[13]+Math.abs(deck.local.elements[5])*.5-.061)*sy:null
   return {index:w.index,sx,sy,top,pin:!!pin}
  })
  return {shops,layouts:new Set(Array.from({length:21},(_,i)=>{const p=RoomPlans.plan(1,1,1,1,i);return [p.width,p.depth,p.hall,p.cx,p.layout].join('/')})).size}
 })
 console.log('summary', JSON.stringify(summary,(k,v)=>typeof v==='number'?+v.toFixed(3):v))
 assert.ok(summary.layouts>=5,'one floorplan for all houses')
 assert.ok(summary.shops.every(b=>b.top>=.83&&b.top<=.98),'work counters must fit their bakers')
 const click=async selector=>{
  const el=page.locator(selector).first()
  if(mobile)await el.tap({timeout:6000});else await el.click({timeout:6000})
 }
 const snap=async tag=>{
  if(!out)return
  require('node:fs').mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/'+mode+'-'+tag+'.jpg',quality:95})
 }
 const tick=async(n=3)=>page.evaluate(n=>tickCity(n,1000/31,0),n)
 const view=await page.evaluate(()=>{
  const t=cur(),M=StreetUnits.metres
  // Collect a mix of family homes with furnished yards, cafés and park
  // seating. This is an ephemeral arrangement, never an actual save.
  for(let i=9;i<Math.min(25,t.lots.length);i++)if(t.lots[i][0]!==18)t.lots[i]=[1,1+i%4]
  t.lots[6]=[30,1];t.lots[7]=[5,2]
  rebuild();const d=current();d.born=d.bldBorn=0;tickCity(4,1000/42)
  StreetPlay.open();tickCity(8,1000/42)
  StreetPlay.step(1/60)
  const s=StreetPlay.state,j=s.district
  const f=j.fixtures,rocks=[...d.boulders,...d.gardenStones]
  const out={
   count:f.length,bench:j.benches.length,houses:j.benches.filter(x=>x.site?.k===1).length,
   counters:f.filter(b=>b.kind==='counter'||b.kind==='table').length,
   penetrable:f.filter(b=>j.foot(b.x,b.z,null)).length,
   rocks:rocks.length,missing:rocks.filter(b=>!j.walls(b.x,b.z,.001)).slice(0,2),stoneMiss:rocks.filter(b=>!j.walls(b.x,b.z,.001)).length,
   rotors:d.works.filter(w=>d.lots[w.index].k===3).map(w=>{
    const a=w.model.joints.find(j=>j.role==='wind rotor')
    return a?+((a.fn(new T.Matrix4(),1,w,12).elements[13]-.061)*w.base.elements[5]*M).toFixed(2):0
   })
  }
  window.qaStand=(b,r,shift=0,face=Math.PI,pitch=-.157)=>{
   const x=b.x+(r*b.ux+shift*b.uz)/M,z=b.z+(r*b.uz-shift*b.ux)/M
   const yaw=Math.atan2(b.ux,b.uz)+face
   if(!j.foot(x,z,s.car))return false
   Object.assign(s.player,{x,z,yaw,pitch})
   s.walkY=null;s.until=0;s.mapTime=-1
   tickCity(3)
   return true
  }
  for(const b of f.filter(o=>o.kind==='counter').sort((a,b)=>(b.site.i===17)-(a.site.i===17))){
   const ok=qaStand(b,2.66,.757,Math.PI+.247,-.169)||qaStand(b,2.3,0)
   if(ok){out.bakery=b.site.i;break}
  }
  return out
 })
 console.log('walk',view)
 assert.ok(view.houses&&view.counters&&view.rocks&&view.bakery!=null)
 assert.equal(view.stoneMiss+view.penetrable,0)
 assert.ok(view.rotors.length&&view.rotors.every(h=>h>=25&&h<=48))
 await snap('bakery')
 for(const where of ['home','park']){
  const seat=await page.evaluate(where=>{
   const s=StreetPlay.state
   for(const b of s.district.benches){
    if(!(where==='home'?b.site?.k===1:b.reservation))continue
    for(const d of [1.38,.931,1.68])if(qaStand(b,d,.093,Math.PI,-.537)&&!$('#walkAct').hidden&&/Сесть/.test($('#walkAct').textContent)){
     return {label:$('#walkAct').textContent,blocked:!s.district.foot(b.x,b.z,null)}
    }
   }
   return null
  },where)
  console.log('bench',where,seat)
  assert(seat?.blocked)
  await snap(where+'-bench')
  if(mobile)await click('#walkAct');else await page.keyboard.press('e')
  console.log('pressed',await page.evaluate(()=>{const s=StreetPlay.state;return {rest:!!s.rest,changed:s.district.changed(),live:s.ready,jump:!!s.jump,act:$('#walkAct').textContent,msg:s.message}}))
  await tick(15)
  const low=await page.evaluate(()=>{
   const s=StreetPlay.state,b=s.rest?.b
   if(!b)return [$('#walkAct').textContent,0,s.message,s.player]
   const eye=StreetPlay.localEye().position.clone().applyMatrix4(s.d.root.matrix.clone().invert())
   return [$('#walkAct').textContent,(eye.y-b.y)*StreetUnits.metres,!!b.reservation?.player]
  })
  console.log('seated',low)
  assert(low&&/Встать/.test(low[0])&&Math.abs(low[1]-.721)<.024)
  if(where==='park')assert(low[2])
  await snap(where+'-rest')
  if(where==='home'){
   const attention=await page.evaluate(()=>{
    const s=StreetPlay.state,b=s.rest.b,work=s.d.works.find(w=>w.index===b.site.i)
    const part=work.model.parts.find(p=>p.joint?.role==='cat')
    if(!part)throw Error('missing neighbourhood cat')
    const eye=StreetPlay.localEye().position.clone().applyMatrix4(s.d.root.matrix.clone().invert())
    const delta=V().setFromMatrixPosition(work.joints[part.joint.index].clone().multiply(part.local)).sub(eye)
    s.player.yaw=Math.atan2(delta.x,delta.z)-s.rest.turn
    s.player.pitch=Math.atan2(delta.y,Math.hypot(delta.x,delta.z))-s.rest.tilt
    tickCity(6,1000/31,0)
    return work.catInterest
   })
   console.log('Shared seat',attention)
   assert(attention>.9)
   await snap('cat')
  }
  await click('#walkAct')
  await tick(14)
  assert(await page.evaluate(()=>!StreetPlay.state.rest&&!current().parkSeats.some(b=>b.player)))
 }
 await page.evaluate(()=>{
  StreetPlay.close()
  StreetPlay.visit(3);tickCity(16,1000/32)
  const r=Rooms.active
  if(!r)throw Error('farm entry')
  const p=r.p,z=(r.spec.hall+r.spec.depth)*.5
  for(let i=0;i<12;i++)for(const offset of [0,.4,-.4,.81,-.81]){
   const x=-r.spec.width+1.35+.147*i
   if(Rooms.canStand(r,x,z+offset)){
    Object.assign(p,{x,z:z+offset,yaw:-Math.PI*.5,pitch:-.035})
    tickCity(3);return
   }
  }
 })
 await tick(56);await snap('farm-window')
 if(mobile)await click('#walkMap');else await page.keyboard.press('m')
 await tick()
 assert(await page.evaluate(()=>!$('#roomPanel').hidden&&$('.planDetails').textContent.includes(Rooms.active.spec.area+' м²')&&$('.planRooms .current')&&$('.planRooms').children.length>=3))
 await snap('farm-plan')
 if(mobile)await click('#roomClose');else await page.keyboard.press('Escape')
 await tick()
 assert(await page.evaluate(()=>$('#roomPanel').hidden&&!!Rooms.active&&$('#walkPlace').textContent.includes('м²')))
 await click('#walkReset');await tick(11)
 await click('#walkMap');await tick()
 assert(await page.evaluate(()=>!!StreetPlay.state.wideMap&&!Rooms.active))
 assert(await page.evaluate(()=>renderer.getContext().getError()===0))
},{mobile,width:mobile?390:1296,height:mobile?844:810,game:file&&file!=='-'?file:'Selene.html',out}).catch(e=>{console.error(e);process.exitCode=1})
