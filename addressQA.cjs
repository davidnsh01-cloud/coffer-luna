// Exercise real lot doors, dispatch, machinery, windows, lifts and street return.
// All construction happens in the isolated browser, outside of player saves.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [file,mode]=process.argv.slice(2),mobile=mode==='mobile'
const game=file&&file!=='-'?file:'Selene.html'
run(async({page,init})=>{
 await init(10026,true,14)
 const q=await page.evaluate(()=>{
  flight=null;lastActivity=Infinity;rate=0;auto=false;hideMark();dlg.close();selected=-1;setAsideHidden(true)
  const t=cur(),kinds=E.types.flatMap((a,k)=>k&&!isPark(k)?[k]:[])
  const slots=t.lots.flatMap((a,i)=>a?.[0]&&!isPark(a[0])?[i]:[]).slice(0,kinds.length)
  if(slots.length!==kinds.length)throw Error('fixture size '+slots.length)
  slots.forEach((i,j)=>t.lots[i]=[kinds[j],3])
  rebuild()
  const d=current();d.born=d.bldBorn=0
  cameraAt(d,d.lots[0].v,{angle:.49,z:1580})
  directorTilt=0;directorAnchor=null
  captureTime(false);tickCity(8,1000/48,0)
  StreetPlay.open();tickCity(11,1000/40,0)
  const results=[],miss=[],machines=[]
  for(const [j,i] of slots.entries()){
   const k=kinds[j],label=E.types[k][0],s=StreetPlay.state
   StreetPlay.visit(i);tickCity(6,1000/30,0)
   const r=Rooms.active
   if(!r||r.k!==k||r.g.index!==i||r.level!==1||r.views.length!==2||!r.K.points.length)throw Error('Entry '+JSON.stringify([i,k,label,r?.k]))
   if(!Rooms.canStand(r,r.p.x,r.p.z))throw Error('Spawn '+k)
   if(k===25){
    // The raised concourse used to be classified as a solid wall.
    // Walk every stair on the centreline at three lateral offsets.
    const b=r.g.lot.stoop,d=s.district,M=StreetUnits.metres
    if(!b||b.tall<3)throw Error('missing station access')
    for(const x of [0,-.24,.24])for(let m=.48;m<b.reach+.21;m+=.054){
     const q=b.origin.clone().addScaledVector(b.f,m/M).addScaledVector(r.g.right,x/M)
     if(!d.foot(q.x,q.z,s.car))throw Error('platform barrier '+[m,x])
     if(m<=b.reach-.006&&Math.abs(StreetEntry.support(b,q.x,q.z)-d.contact(q.x,q.z).y)*M>.012){
      const edge=Math.abs((m-b.depth)/b.going-Math.round((m-b.depth)/b.going))
      if(edge>.01)throw Error('wrong step height '+[m,x])
     }
    }
    const p=b.origin.clone().addScaledVector(b.f,1.11/M)
    if(d.wheel(p.x,p.z,Math.atan2(b.f.x,b.f.z)))throw Error('car on station stairs')
   }
   const kit=r.K,m=kit.points.find(o=>o.role==='machine')
   if(m){
    m.fn(r);tickCity(3,1000/24,0)
    if(m.label()!=='Остановить')throw Error('unresponsive '+k)
    m.fn(r)
    if(m.label()==='Остановить')throw Error('stop '+k)
    machines.push(k)
   }
   const floors=r.floors
   results.push([k,r.spec.main,floors,kit.points.length])
   if(floors>1){
    Rooms.lift();$('#roomContent button').click();tickCity(2,1000/30,0)
    if(r.level!==floors||kit.scene.children.length||kit.ticks.length||!Rooms.canStand(r,r.p.x,r.p.z))throw Error('lift '+k)
    r.K.points.find(o=>o.role==='exit').fn(r)
    $('#roomContent button:last-child').click();tickCity(2,1000/30,0)
    if(r.level!==1)throw Error('return lift '+k)
   }
   const last=r.K
   last.points.find(o=>o.role==='exit').fn(r)
   tickCity(2,1000/30,0)
   if(Rooms.active||last.scene.children.length||r.views.length||last.ticks.length||!s.ready)throw Error('leave '+k)
   s.player.yaw+=Math.PI
   const near=Rooms.near(s),walk=s.district.foot(s.player.x,s.player.z,s.car)
   if(near?.index!==i||!walk)miss.push([i,k,label,near?.index,!!walk])
  }
  return {results,machines,miss,error:renderer.getContext().getError()}
 })
 console.log(JSON.stringify(q))
 assert.equal(q.error,0)
 assert.equal(q.results.length,36)
 assert.deepEqual(q.results.slice(-7).map(v=>v[0]),[33,34,35,36,37,38,39])
 assert.equal(q.machines.length,14)
 assert.deepEqual(q.miss,[])
 console.log('All building types passed',mobile?'touch':'desktop')
},{width:mobile?390:928,height:mobile?844:522,mobile,game}).catch(e=>{console.error(e.stack);process.exitCode=1})
