// A disconnection has a price in the daily ledger, a walk, and a route back from the household diary.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(10026,true,19.5)
 const bill=await page.evaluate(async()=>{
  const t=cur(),net=E.network(t),g=E.streetGraph(E.groundMap(t))
  t.cash=3000
  const n=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&g.fit[i]>=.52)
  if(!await act('build',n,19))throw Error('forest')
  t.inv[n]={2:40};t.electric.lines={};t.day=19;t.skills=[2];t.mayorStep=4;s.pool=180
  E.advance(s);rebuild(n);panel();setAsideHidden(true)
  tickCity(8);StreetPlay.open();tickCity(4)
  let d=current(),f=d.fleet,r=f.people
  window.wood={d,f,r,n}
  return [n,t.heating,r.filter(p=>p.fuelTrip).map(p=>[p.serial,p.home,p.park,p.status,p.pose]),solarHour(d.c.v)]
 })
 console.log('collectors',bill[2].length,'local',bill[1].local,'paid',bill[1].paid)
 assert(bill[1].local>0&&bill[1].paid>0&&bill[2].length>0)
 const seen=await page.evaluate(()=>{
  const {d,f,r,n}=wood,b=StreetPlay.state.player
  for(let i=0;i<450;i++){
   simTime+=.05;frameTick++;walkCity(d,r,f.avatar,f.vehicles,-1,null)
   const p=r.find(p=>p.visible&&p.pose==='logs'&&p.park===n&&!p.grip)
   if(!p)continue
   const a=p.heading??0,u=StreetUnits.local(1)
   for(const side of [.59,-.82,.1,-1.21,1.8,-1.8]){
    const x=p.v.x+u*(Math.sin(a)*2.2+Math.cos(a)*side),z=p.v.z+u*(Math.cos(a)*2.2-Math.sin(a)*side)
    if(!StreetPlay.state.district.foot(x,z,StreetPlay.state.car))continue
    Object.assign(b,{x,z,yaw:Math.atan2(p.v.x-x,p.v.z-z),pitch:-.234})
    tickCity(3)
    if(f.avatar.props.get('logs')?.count)return [p.status,p.serial,f.avatar.props.get('logs').count,p.heading]
   }
  }
  return [r.filter(p=>p.fuelTrip).map(p=>[p.status,p.pose,p.visible,p.park])]
 })
 console.log('homebound',seen)
 if(out)await save('fuel-'+mode+'-walk.jpg')
 assert.equal(seen[0],'Несёт дрова домой')
 await page.evaluate(()=>{StreetPlay.close();tickCity(2);document.body.classList.remove('filming');GridDesk.open();tickCity(3)})
 const click=q=>mobile?page.tap(q,{timeout:3800}):page.click(q,{timeout:3800})
 await click('#gdBottom button:first-child')
 await click('#fuelFamily')
 const note=await page.locator('#familyPage').innerText({timeout:3200})
 console.log(note.slice(0,222))
 assert(note.includes('лесничество')&&/потратила/i.test(note)&&note.includes('Дровяная печь'))
 if(out)await page.screenshot({path:require('node:path').join(out,'fuel-'+mode+'-diary.jpg')})
 await click('#familyGrid')
 assert(await page.locator('#gridDesk').isVisible())
 assert(!await page.locator('#familyPage').isVisible())
},{game,mobile,width:mobile?390:1120,height:mobile?844:676,out}).catch(e=>{console.error(e);process.exitCode=1})
