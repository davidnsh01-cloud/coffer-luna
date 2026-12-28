// In-game comparison of plan, surroundings and detail at the same address.
// A local solo fixture builds real sites and plays a scheduled stop.
const run=require('./transitHarness.cjs')
const [out,id='148034',choice='school',index='-1']=process.argv.slice(2)
if(!out)throw Error('Set an output directory')
run(async({page,init,save})=>{
 await init(+id,false)
 const setup=await page.evaluate(([code,choice,index])=>{
  const rail=choice==='rail',airport=choice==='air',c=byId.get(code)
  s.epoch=rail?0:175
  const actAs=(a,user,op,n,k)=>{
   const error=E.act(s,user,{op,id:a.id,n,k})
   if(error)throw Error(op+' '+a.id+' '+error)
  }
  function develop(a,user,slot,kind,levels){
   actAs(a,user,'claim',null,0)
   const t=s.towns[a.id]
   t.cash=2000000;t.peak=77000
   const net=E.network(t)
   if(slot<0)slot=t.lots.findIndex(([b],j)=>!b&&net.access[j]&&E.serviceFit(t,j)&&!t.sites?.[j]&&!t.fields?.[j]&&!t.zones?.[j])
   for(let l=0;l<levels;l++)actAs(a,user,'build',slot,kind)
   return slot
  }
  const partner=c.near.find(n=>n.r===c.r)||c.near.find(n=>n.r>=0)
  s.pool=500
  const slot=develop(c,'city',rail?162:-1,rail?25:26,rail||airport?4:1)
  if(rail){
   develop(partner,'other',216,25,4)
   actAs(c,'city','freight',partner.id,0)
  }
  flight=null;center.copy(c.v);zoom=goal=470;rate=0
  rebuild()
  const d=current(),plots=d.ps.filter(p=>p.k)
  const load=o=>{
   if(!o.buildings)buildModels(o)
   if(o._needsSync)drain(prepareTile(o.c,2,o))
   o.born=o.bldBorn=o.popBorn=0
   if(o.popRing)o.popRing.visible=false
   o.popGroup?.scale.setScalar(1)
   o.root.updateMatrixWorld()
  }
  load(d)
  if(rail)load(district(partner))
  const stop=rail&&Regional.stop(d,slot).lines[0],r=rail&&d.rail.find(r=>r.leg.line===stop)
  const p=d.airport
  const core=rail?d.ps[slot]:index>=0?d.ps[index]:plots.find(b=>b.k===8)||plots.find(b=>b.k===13)
  const centre=plots.reduce((a,p)=>a.add(p._spot),V()).multiplyScalar(1/plots.length)
  const size=plots.filter(p=>p._spotSetback===1).length
  if(size!==plots.length)throw Error('unfitted building '+code+' '+size+'/'+plots.length)
  if(airport&&!p)throw Error('Airfield hosted outside selected area')
  if(!airport&&!core)throw Error('Select an occupied site')
  const dist=plots.reduce((m,p)=>Math.max(m,p._spot.distanceTo(centre)),0)
  const aim=airport?p.xaxis:rail?r.end.heading.clone().negate():core.facePoint.clone().sub(core._spot)
  let start=4
  if(airport){
   if(!p.root)Apron.create(d,p)
   const line=p.station.lines[0]
   start=line.offset+line.period+21.1
  }else if(rail)start=stop.offset+stop.period+3.22
  for(const v of c.near){
   if(v.r>=0&&localPoint(c,v.v).distanceTo(airport?p.pos:centre)<(airport?42:dist*1.25))load(district(v))
  }
  window.blockFrame=(i)=>{
   const overview=i===0,detail=i===3
   let pos=overview?centre:core?core._spot:V()
   let angle=overview?.17:.536,tilt=overview?.93:detail?.255:.423
   let look=overview?V(0,0,1):aim,anchor=overview?.02:detail?.584:.555
   let z=overview?Math.min(310,7040/dist):detail?3970:1690
   if(airport){
    pos=overview?p.point(-2.1,0):p.point(-3.9,.05)
    look=p.xaxis;tilt=overview?.045:tilt;angle=overview?.924:detail?-.7:-.58
    anchor=.4;z=overview?815:detail?3100:1635
   }
   if(rail){
    pos=r.position(Railway.ride(r,start).s)
    anchor=pos.y-surface(pos).y+(detail?.545:.405)
    tilt=overview?.21:tilt
    look=aim;angle=overview?1.37:detail?1.1:.976
    z=overview?608:detail?3610:2360
   }
   cameraAt(d,pos,{angle,tilt,z,aim:look,anchor,night:i===2})
   simTime=start
   tickCity(4)
  }
  return {code,city:title(c.id),choice,slot,source:rail?stop.source:'air',site:d.ps.indexOf(core),size,
   arrivals:d.fleet.vehicles.length,people:d.fleet.people.length,courts:plots.filter(p=>p.court).length,
   strip:p&&2*p.L,trains:d.rail?.length}
 },[+id,choice,+index])
 console.log(JSON.stringify(setup))
 const names=['plan','day','night','near']
 for(const [i,name] of names.entries()){
  await page.evaluate(i=>blockFrame(i),i)
  await save(id+'-'+name+'.jpg')
 }
},{width:1560,height:1072,out}).catch(e=>{console.error(e);process.exitCode=1})
