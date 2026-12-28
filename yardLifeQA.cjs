// Exercise the same nested joints and part transforms as the district batch.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(3000)
 const stats=await page.evaluate(()=>{
  const d=current(),towns=[]
  for(const c of byId.values()){
   if(c?.v)towns[cafeStyle(c)]??=c
   if(towns[0]&&towns[1]&&towns[2])break
  }
  const totals={styles:towns.map(c=>c.id),models:0,shots:0,passes:0,shifts:0,refills:0,rows:0,rotors:0,poses:0,
   minGap:1,maxStep:0,maxBallJump:0,night:0}
  function test(c,k,l){
   const check=(ok,desc)=>{if(!ok)throw Error([c.id,k,l,desc].join(' / '))}
   const root=new T.Group(),p=group(root),tile={works:[],c,ps:d.ps,flues:[],factoryBatches:[]}
   p.plotOrigin=surface(d.ps[1].v,.038);p.safeTree=d.safeTree
   building(tile,p,k,l,1)
   const {model}=tile.works[0],{joints,parts}=model,mats=joints.map(()=>new T.Matrix4())
   check(model.v===cafeStyle(c),'wrong district')
   const role=name=>joints.filter(x=>x.role===name).map(x=>mats[x.index])
   const point=m=>V().setFromMatrixPosition(m)
   const at=(t,h=13)=>{
    for(const j of joints){
     const m=j.fn(mats[j.index],t,null,h)
     if(j.parent)m.premultiply(mats[j.parent.index])
     check(m.elements.every(Number.isFinite),'pose '+j.role)
    }
    totals.poses++
   }
   if(k===2){
    const [actor]=role('gardener'),[flow]=role('pump flow'),[can]=role('can'),[gate]=role('farm door'),drops=role('watering')
    check(actor&&flow&&can&&gate&&drops.length>=5,'incomplete plot')
    at(0)
    const closed=gate.clone()
    const diff=()=>Math.max(...gate.elements.map((n,i)=>Math.abs(n-closed.elements[i])))
    let prev,fill=false,pour=false
    for(let i=0;i<=72*48;i++){
     at(i/48)
     const x=point(actor)
     if(prev)totals.maxStep=Math.max(totals.maxStep,x.distanceTo(prev))
     prev=x
     const pouring=drops[0].elements[5]>.5,pumping=flow.elements[5]>.05
     if(pumping&&!fill)totals.refills++
     if(pouring&&!pour)totals.rows++
     if(pumping){
      const q=point(can),spout=point(flow)
      check(Math.hypot(q.x-spout.x,q.z-spout.z)<.021&&q.y<spout.y,'can misses the tap')
     }
     if(pouring)check(!pumping&&Math.abs(x.x)<.03&&x.z>.25&&Math.abs(point(drops[0]).x)>.134,'watering outside beds')
     fill=pumping;pour=pouring
    }
    for(const start of [0,23,49]){
     for(const t of [1.45,16.82]){
      at(t+start)
      const entry=model.entryPlan.entry
      // One greenhouse panel travels less than a barn door. Measure
      // the true opening, as well as the commanded fraction of travel.
      if(entry.kind==='slide'){
       const travel=point(gate).distanceTo(point(closed))
       check(travel>entry.run*.965&&2*travel*p.scale.x*StreetUnits.metres>1.58,'greenhouse passage')
      }else check(diff()>.122,'passing through closed door')
     }
     for(const t of [18.45,19,21,22.93]){
      at(t+start)
      check(diff()<.001&&point(actor).z<-.13,'rest outside or door open')
     }
     totals.shifts++
    }
    at(1.45,2);check(diff()<.001&&point(actor).y<-1,'night work')
    totals.night++
   }else if(k===8){
    const [ball]=role('court'),net=role('net'),players=role('player')
    check(ball&&net.length===2&&players.length===2,'incomplete court')
    let prev
    for(let i=0;i<=48*17;i++){
     at(i/48)
     const b=point(ball),a=players.map(point)
     check(b.y>=.102&&b.y<.57,'ball leaves court')
     totals.minGap=Math.min(totals.minGap,a[0].distanceTo(a[1]))
     if(prev)totals.maxBallJump=Math.max(totals.maxBallJump,b.distanceTo(prev))
     prev=b
    }
    for(let n=0;n<2;n++){
     const t=n*8.21
     at(t+2.401);check(point(players[n]).y>.15,'no jump shot')
     at(t+3.153);check(point(net[1-n]).distanceTo(point(ball))<.003,'misses hoop')
     at(t+3.278);check(net[1-n].elements[5]>1.2&&net[n].elements[5]===1,'wrong net')
     totals.shots++
     for(const [u,i] of [[4,1-n],[5.581,n],[7.35,1-n]]){
      at(t+u);check(point(players[i]).distanceTo(point(ball))<.166,'missed catch')
      totals.passes++
     }
    }
    at(3.278,22);check(point(ball).y<-1&&players.every(m=>point(m).y<-1)&&net.every(m=>m.elements[5]===1),'night game')
    totals.night++
   }else{
    // Every rotor has three tapered, extruded blades and a moving hub.
    const rotors=joints.filter(j=>parts.filter(p=>p.joint===j&&p.geo.type==='ExtrudeGeometry').length===3)
    check(rotors.length>0,'missing three-blade rotor')
    for(const j of rotors){
     const m=mats[j.index]
     at(0);const v=point(m),x=V(1,0,0).transformDirection(m)
     at(.25);check(point(m).distanceTo(v)<.0001&&x.distanceTo(V(1,0,0).transformDirection(m))>.14,'fixed or drifting blades')
     totals.rotors++
    }
   }
   totals.models++;batch(root);clear(root)
  }
  for(const c of towns)for(const k of [2,8,3])for(let l=1;l<=4;l++)test(c,k,l)
  return totals
 })
 console.log(JSON.stringify(stats))
 assert.equal(stats.models,36);assert.equal(stats.shots,24);assert.equal(stats.passes,72)
 assert.equal(stats.shifts,36);assert.equal(stats.refills,36);assert.equal(stats.rows,72)
 assert(stats.minGap>.14&&stats.maxStep<.014&&stats.maxBallJump<.033)
 assert(stats.rotors>=12&&stats.night===24)
}).catch(e=>{console.error(e);process.exitCode=1})
