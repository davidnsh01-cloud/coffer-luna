// Exercise the actual first-person collider and rush-hour door arbitration.
// No player saves read. The artificial crowd is local to this browser page.
const assert=require('node:assert/strict')
const run=require('./transitHarness.cjs')
const mobile=process.argv.includes('--mobile')
run(async({page,init})=>{
 await init(10026,true,13)
 const stats=await page.evaluate(()=>{
   auto=false
   const d=current()
   d.born=d.bldBorn=0
   StreetPlay.open();tickCity(8,1000/60)
   const st=StreetPlay.state,D=st.district
   D.traffic()
   const car=st.car,{w,l}=StreetUnits.car,co=Math.cos(car.yaw),sn=Math.sin(car.yaw)
   const fromCar=(r,f)=>({x:car.x+co*r+sn*f,z:car.z-sn*r+co*f})
   const loop=[],sides=[]
   for(const q of [-1,1]){
    let p=fromCar(q*(w/2+.023),-.11)
    for(let j=0;j<45;j++){
     D.glide(p,p.x+sn*.004-co*q*.0017,p.z+co*.004+sn*q*.0017,car)
    }
    sides.push((p.x-car.x)*sn+(p.z-car.z)*co+.11)
    for(let j=-15;j<=15;j++)for(const pos of [fromCar(q*(w/2+.028),(l/2+.028)*j/15),fromCar((w/2+.028)*j/15,q*(l/2+.028))])
     loop.push(D.foot(pos.x,pos.z,car))
   }
   const a=D.sites.find(x=>x.i===1),walk=[]
   // Derive the right-hand trunk from the actual model, independently
   // of the collision index. Its narrow silhouette crosses one sample.
   const tree=d.lots[a.i].shell.find(part=>part.geo===cyl&&part.kindHint==='tree')
   const stem=d.works.find(w=>w.index===a.i).base.clone().multiply(tree.local).elements
   const radius=Math.hypot(stem[0],stem[2])
   if(!D.fixtures.some(b=>b.site?.i===a.i&&b.kind==='tree'&&Math.hypot(b.x-stem[12],b.z-stem[14])<1e-5))
    throw Error('Trunk missing in the yard')
   for(const turn of [-.74,-.48,0,.48,.74]){
    const line=[]
    for(let j=0;j<23;j++){
     const f=a.r*(1.09-j*.05),r=turn*a.r
     const x=a.x+f*a.ux+r*a.uz,z=a.z+f*a.uz-r*a.ux
     // There is a physical bicycle in the left yard. Confirm it blocks
     // both samples that actually cross its footprint, and only those.
     const bike=D.fixtures.find(b=>b.kind==='bike'&&b.site.i===a.i&&Math.abs((x-b.x)*b.ux+(z-b.z)*b.uz)<b.h+.02&&Math.abs((x-b.x)*b.uz-(z-b.z)*b.ux)<b.w+.02)
     const trunk=Math.hypot(x-stem[12],z-stem[14])<radius+StreetUnits.local(.227)
     const open=D.foot(x,z,car)
     line.push(bike||trunk?(open?'!':trunk?'T':'B'):open?'.':D.walls(x,z,.02)?'#':'*')
    }
    walk.push(line.join(''))
   }
   const sizes=d.fleet.people.filter(p=>p.age>=18).map(StreetPeople.stature)
   const measure={min:Math.min(...sizes),max:Math.max(...sizes),n:sizes.length,loop:loop.length,blocked:loop.filter(a=>!a).length,side:sides,center:D.foot(car.x,car.z,car),empty:D.foot(car.x,car.z,null),walk}
   const savePose={...st.player}
   const g=d.carGates.find(g=>g.origin&&g.width&&!g.open)
   let garage=null
   if(g){
    const {axis,origin,width,depth}=g
    const point=(u,v=0)=>({x:origin.x+axis.x*u+axis.z*v,z:origin.z+axis.z*u-axis.x*v})
    const wall=(u,v)=>{const p=point(u,v);return D.walls(p.x,p.z,.02)}
    const closed=wall(.033),a=wall(depth*.5,width/2-.012),b=wall(depth*.5,-width/2+.012),back=wall(depth)
    Object.assign(st.player,point(-.13));MotorAccess.update(d,.34)
    const open=!!g.open&&!wall(.033)
    Object.assign(st.player,point(depth*.52));MotorAccess.update(d,.74)
    const safe=!!g.open&&!wall(.033)
    Object.assign(st.player,point(-1));MotorAccess.update(d,.74)
    garage={index:g.index,closed,a,b,back,open,safe,close:wall(.033)}
   }
   Object.assign(st.player,savePose)
   // A neighbour may replace the rim after the player has entered. Prove
   // the base of the trees agrees with the rendered triangles. Simulate a
   // half-metre regrade without advancing the driver's integrator.
   const contact=()=>st.district.terrain
   const anchor=d.forestTrunks.find(p=>contact().height(p.x,p.z,{}).natural)
   const probe=()=>contact().height(anchor.x,anchor.z,{}).y
   const initial=probe(),oldRange=d.range,mesh=oldRange.clone(),chassis=st.chassis
   const player=st.player,amount=.5/StreetUnits.metres,ground={count:0,max:0}
   for(const list of [d.pines,d.rocks])for(const [x,y,z] of list){
    const point=contact().height(x,z,{})
    if(!point.natural)continue
    ground.count++;ground.max=Math.max(ground.max,Math.abs(y-point.y)*StreetUnits.metres)
   }
   mesh.geometry=oldRange.geometry.clone().translate(0,amount,0)
   const snapshot=[st.driving,st.speed,st.steer]
   st.driving=true;st.speed=.43;st.steer=.125
   try{
    d.range=mesh;StreetPlay.step(0)
    ground.delta=(probe()-initial)*StreetUnits.metres
    ground.continuous=st.chassis===chassis&&st.car===car&&st.player===player&&st.speed===.43&&st.steer===.125
   }finally{
    d.range=oldRange;[st.driving,st.speed,st.steer]=snapshot
    StreetPlay.step(0);mesh.geometry.dispose()
   }
   ground.restored=Math.abs(probe()-initial)<1e-6
   // Four leaving, two returning. Only one person may occupy the threshold.
   const fleet=d.fleet
   worldVehicles=[]
   for(const x of cache.values())if(x.fleet)x.fleet.vehicles=[]
   const results=[],done=new Set()
   for(const u of fleet.people){
    const i=u.home,lot=d.lots[i],meta=u.paths[2]?._meta,m=u.paths[0]?._meta
    if(!lot?.entryPlan||!meta?.gates?.[1]||!m?.gates?.[0]||meta.totalLen<1||m.totalLen<1||done.has(i))continue
    done.add(i)
    const lane=sidewalk(meta,d.step,u.sideSign),gate=meta.gates[1],sill=Thresholds.path(d,lot,gate).at(-2)
    const all=Array.from({length:6},(_,j)=>{
     const out=j<4,q=sidewalkPoint(lane,lane.length-.16-(j-4)*.109)
     return {...u,serial:j+50,lastSeen:simTime,showStreet:true,personKey:'test/'+j,v:out?lot.v.clone():surface(V(q.x,0,q.z),q.height),shuttle:null,passage:null,stroll:0,carIdx:-1,indoor:out?i:null,initialized:true,phaseId:out?-1:2,enRoute:!out,visible:!out,pass:0,queueBack:0,clearance:null,finished:-1,shiftOff:(out?7:20)-solarHour(d.c.v),simS:out?-1:lane.length-.16-(j-4)*.109}
    })
    let finished=new Set(),min=100,max=0,conflict=0,jumps=0
    for(let n=0;n<1800&&finished.size<all.length;n++){
     simTime+=.05;frameTick++;resetTraffic()
     const old=all.map(a=>a.visible&&a.v.clone())
     walkCity(d,all,fleet.avatar,[],-1)
     const entries=all.filter(p=>p.passage&&p.visible)
     max=Math.max(max,entries.length)
     if(entries.filter(p=>p.v.distanceTo(sill)<.029).length>1)conflict++
     const p=all.filter(p=>p.visible)
     for(let j=0;j<p.length;j++)for(let k=j+1;k<p.length;k++)
      min=Math.min(min,Math.hypot(p[j].v.x-p[k].v.x,p[j].v.z-p[k].v.z))
     all.forEach((p,j)=>{
      if(old[j]&&p.visible&&old[j].distanceTo(p.v)>.027)jumps++
      if(j<4&&p.enRoute&&p.simS>.18||j>=4&&p.indoor===i&&!p.visible)finished.add(j)
     })
    }
    results.push({i,finished:finished.size,min:+min.toFixed(4),max,conflict,jumps,stuck:all.map((p,j)=>finished.has(j)?null:[j,p.status,p.passage?.next,+p.simS.toFixed(3)]).filter(Boolean)})
    if(done.size===4)break
   }
   return {measure,garage,ground,results}
 })
 const {measure:m,garage,ground,results}=stats
 console.log(JSON.stringify(stats))
 assert.ok(m.n>40&&m.min>1.44&&m.max<1.97&&m.max-m.min>.25)
 assert.ok(m.loop===124&&m.blocked===0)
 assert.equal(m.center,false);assert.equal(m.empty,true)
 for(const side of m.side)assert.ok(Math.abs(side-.18)<1e-6)
 // The path extends inside the old rectangular parcel, up to the solid door.
 for(const [i,path] of m.walk.entries()){
  assert.equal(path.slice(0,10),i===1?'.....BB...':i===4?'........T.':'..........')
  assert(path.endsWith('#')&&!path.includes('!'))
 }
 assert.ok(garage&&['closed','a','b','back','open','safe','close'].every(k=>garage[k]))
 assert.ok(ground.count>35&&ground.max<.012&&ground.restored&&ground.continuous)
 assert.ok(Math.abs(ground.delta-.5)<.001)
 assert.equal(results.length,4)
 for(const q of results){
  assert.equal(q.finished,6);assert.deepEqual(q.stuck,[])
  // Horizontal projection of the .061 gap along a sloped landing.
  assert.ok(q.min>=.06);assert.equal(q.jumps,0)
  assert.equal(q.conflict,0)
 }
 console.log('Street access and queue verified',mobile?'mobile':'desktop')
},{game:process.argv.find(x=>/\.html$/i.test(x))||'Selene.html',width:mobile?390:1040,height:mobile?844:640,mobile}).catch(e=>{console.error(e);process.exitCode=1})
