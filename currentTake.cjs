// Film a self-contained playthrough of Current in isolated browser profiles.
// node reelTake.cjs --current <new folder> [--preview] [--only=night,launch]
// Each sequence has its own town and a running simulation. No live player data.
const fs=require('node:fs'),path=require('node:path'),run=require('./transitHarness.cjs')
const opt=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.slice(k.length+3)
const dest=process.argv[3],preview=process.argv.includes('--preview'),filter=opt('only')?.split(',')
const width=preview?928:1600,height=width*9/16,fps=preview?12:48
if(!dest||dest.startsWith('-'))throw Error('Choose a fresh review directory')
const shots=[
 ['night',3.75,'snow','Свет на севере'],
 ['winter',3.0,'snow',''],
 ['firewood',2.75,'timber','За дровами в лесничество'],
 ['stove',2.5,'home','Отопление дровами'],
 ['wind',2.5,'electric','Ветряная станция'],
 ['mast',2.75,'home',''],
 ['wire',4.25,'home','Проводим свет в дом'],
 ['lit',2.25,'home','Дом подключён'],
 ['trade',3.5,'trade',''],
 ['paper',2.5,'park','После работы'],
 ['flock',3.75,'park',''],
 ['coffee',3.5,'lounge',''],
 ['launch',13.5,'port','Старт из города']
]
const towns={snow:[72078,14],home:[10025,14],electric:[10026,14],park:[10026,16.33],trade:[10025,14],port:[72078,14],lounge:[72078,14],timber:[10026,19.5]}
async function stage({font,group,fps}){
 const family=new FontFace('Space Grotesk','url(data:font/ttf;base64,'+font+')',{weight:'700'})
 await family.load();document.fonts.add(family)
 const film=document.createElement('canvas')
 film.width=innerWidth;film.height=innerHeight
 const ctx=film.getContext('2d',{alpha:false}),dt=1/fps
 const ease=t=>t*t*(3-2*t),d0=current(),t=cur()
 let d=d0,p=null,grid=null,lot=-1,unit=StreetUnits.local(1),gate,air=0
 const city=(n=1,r=0)=>{lastActivity=Infinity;tickCity(n,1000*dt,r)}
 const settle=()=>{if(flight){flight.t=0;flight.duration=1}city(5)}
 const street=()=>StreetPlay.state
 const nudge=(s,x,z,X,Z,pitch)=>Object.assign(s,{x,z,yaw:Math.atan2(X-x,Z-z),pitch})
 auto=false;flight=null;lastActivity=Infinity;rate=0;hideMark();dlg.close();selected=-1;setAsideHidden(true)
 previous=performance.now();d.born=d.bldBorn=0
 if(group==='snow'){
  StreetPlay.open();city(6)
  const site=d.works.find(v=>v.stove),e=d.lots[site.index].entryPlan
  gate=[V(e.x,e.sill,e.z).applyMatrix4(site.base),V(e.dx,0,e.dz).transformDirection(site.base)]
 }else if(group==='electric'){
  p=[...d.gridArt.map.values()].filter(o=>o.big&&!o.buried).sort((a,b)=>a.p.length()-b.p.length())[0]
  lot=d.power.winds[0]
  captureTime(false)
 }else if(group==='timber'){
  const net=E.network(t),g=E.streetGraph(E.groundMap(t))
  t.cash=3000
  const n=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&g.fit[i]>=.52)
  if(!await act('build',n,19))throw Error('forest')
  t.inv[n]={2:40};t.electric.lines={};t.day=19;t.skills=[2];t.mayorStep=4;s.pool=180
  E.advance(s);rebuild(n);panel();setAsideHidden(true)
  city(8);StreetPlay.open();city(4);d=current()
  const f=d.fleet
  simTime+=.05;frameTick++;walkCity(d,f.people,f.avatar,f.vehicles,-1,null)
  p=f.people.find(p=>p.visible&&p.pose==='logs'&&p.park===n&&p.serial===6)||f.people.find(p=>p.visible&&p.pose==='logs'&&p.park===n)
  if(!p)throw Error('no firewood collector')
  gate=[p.v.clone(),p.heading??0]
 }else if(group==='home'){
  const net=E.network(t),pow=E.electricity(t,s)
  lot=d.lots.flatMap((l,i)=>!t.lots[i][0]&&net.access[i]&&E.serviceFit(t,i)&&l.cell.every(u=>pow.circuit[u.num]==null)?[i]:[]).sort((i,j)=>d.lots[i].v.length()-d.lots[j].v.length())[0]
  if(!await act('build',lot,1))throw Error('home')
  panel();setAsideHidden(true);city(4);d=current()
 }else if(group==='trade'){
  document.body.classList.remove('filming')
  const other=72078
  for(const [op,n,k] of [['claim',null,0],['gridTie',10025,1]]){
   const err=E.act(s,'friend',{op,n,k,id:other});if(err)throw Error(err)
  }
  for(const a of t.lots)if(a[0]===3)a.splice(0,2,0,0)
  GridDesk.sync();rebuild();city(5)
  GridDesk.open();settle();$('#gdBottom button:last-child').click()
  document.querySelector('[data-peer="'+other+'"]').click()
  await new Promise(resolve=>setTimeout(resolve,20));settle()
  $('.gdOnMap').click();settle()
  gate=[zoom,E.electricity(t,s).imported]
  if(!gate[1])throw Error('no transfer')
 }else if(group==='park'){
  StreetPlay.open();city(6)
 }else if(group==='lounge'){
  lot=t.lots.findIndex(([k])=>k===5)
  captureTime(false);StreetPlay.visit(lot);city(8)
  const r=Rooms.active
  p=r.K.guests.find(g=>g.act==='cup')
  const {identity}=p.p
  r.time=r.spec.time=19+1.26-(identity%41*.85)%9.5
 }else if(group==='port'){
  const q=E.padQuote(t,s)
  if(!q||!await act('spaceSite',q.n,q.cost))throw Error('no site')
  rebuild(q.n);captureTime(false);city(6)
  if(!await act('expedition','assemble',[1,1,0])||!await act('expedition','start',{auto:true,target:'moon'}))throw Error('launch failed')
  window.padCanvas=document.createElement('canvas')
  document.body.append(padCanvas);padCanvas.style.cssText='position:fixed;display:block!important;inset:0;width:100vw;height:100vh;z-index:300'
  for(let a=0;a<5;a++)Flight3D.render(cur().mission,padCanvas,dt)
  if(!LaunchGround.current)throw Error('port missing')
 }
 const approach=(p,side,front,aim,pitch)=>{
  const th=p.heading??(Math.atan2(p.parkTrip.garden.c.x-p.v.x,p.parkTrip.garden.c.z-p.v.z)+(p.parkTrip.seat?0:Math.PI))
  const axis=V(Math.sin(th),0,Math.cos(th))
  const cam=p.v.clone().addScaledVector(axis,front*unit).addScaledVector(V(axis.z,0,-axis.x),side*unit)
  const at=p.v.clone().addScaledVector(axis,aim*unit)
  nudge(street().player,cam.x,cam.z,at.x,at.z,pitch)
 }
 function aim(shot,u,tm){
  const e=ease(u),v=.56*u+.44*e
  if(shot==='winter'||shot==='night'){
   const [pos,normal]=gate,night=shot==='night'
   const shift=night?.57-.552*v:.03-.593*v,range=night?1.55-.288*v:1.262-.26*v
   const at=pos.clone().addScaledVector(normal,range).addScaledVector(V(normal.z,0,-normal.x),shift)
   nudge(street().player,at.x,at.z,pos.x,pos.z,night?.242-.122*v:.12-.081*v)
  }else if(shot==='wind'){
   const pole=d.lots[lot]
   cameraAt(d,pole._spot||pole.v,{angle:.752-.63*v,z:4340+733*v,tilt:.496+.066*v,anchor:1.19,night:null})
  }else if(shot==='mast'){
   const {x,z,yaw}=gate
   Object.assign(street().player,{x:x+unit*Math.sin(yaw)*2.377*v,z:z+unit*Math.cos(yaw)*2.377*v,yaw:yaw+.15-.252*v,pitch:.075+.301*e})
  }else if(shot==='firewood'){
   const [base,th]=gate,axis=V(Math.sin(th),0,Math.cos(th))
   const at=base.clone().addScaledVector(axis,(3.32+2.11*v)*unit).addScaledVector(V(axis.z,0,-axis.x),2.094*unit)
   nudge(street().player,at.x,at.z,p.v.x,p.v.z,-.162-.103*v)
  }else if(shot==='stove'||shot==='lit'){
   const r=Rooms.active,g=r.K.points.find(o=>o.role==='stove')
   const f=shot==='stove'?v:1-v
   nudge(r.p,g.x+.912-.408*f,g.z-1.5+.216*f,g.x,g.z,-.331)
  }else if(shot==='wire'){
   zoom=goal=748+207*e
  }else if(shot==='trade'){
   zoom=goal=gate[0]*(.863+.163*v)
  }else if(shot==='coffee'){
   const r=Rooms.active,{pos,tx,tz}=p
   const front=2.087-.311*v,side=.188+.411*v
   nudge(r.p,pos.x+tx*front+tz*side,pos.z+tz*front-tx*side,pos.x,pos.z,-.272)
  }else if(shot==='paper')approach(p,.714-.566*v,1.989-.318*v,.07,-.27)
  else if(shot==='flock'){
   const a=smooth(.225,.829,u)
   approach(p,2.582-1.456*a,1.878+.13*v,.732-.471*a,-.368-.066*a+.297*smooth(.762,1,u))
  }else if(shot==='launch'){
   const sec=Math.max(0,tm-.44),next=sec+.0438*sec*sec*sec
   if(next>air)E.runFlights(s,next-air)
   air=next
   if(!Flight3D.render(cur().mission,padCanvas,dt))throw Error('no flight renderer')
   return
  }
  city(1,shot==='stove'||shot==='lit'||shot==='coffee'||shot==='wire'||shot==='trade'?0:1)
 }
 window.attachUI=async({base64,rect})=>{
  const im=new Image()
  im.src='data:image/png;base64,'+base64
  await im.decode()
  const tap=$('#gridApply')?.getBoundingClientRect()
  grid={im,...rect,button:tap&&[tap.left+tap.width*.5-rect.x,tap.top+tap.height*.5-rect.y]}
  grid.x=innerWidth*.034;grid.y=group==='trade'?innerHeight-grid.height-innerHeight*.066:innerHeight*.079
 }
 window.connectLot=async()=>{
  const button=$('#gridApply')
  if(!button)throw Error('missing confirmation')
  button.click();await new Promise(resolve=>setTimeout(resolve,30))
  if(!E.electricity(t,s).served[lot])throw Error('house still cold')
  d=current();d.born=d.bldBorn=0;city(2)
 }
 window.prepareCurrent=async shot=>{
  grid=null
  if(shot==='night'||shot==='winter'){captureTime(shot==='night');street().walkY=null}
  if(shot==='mast'){
   if(Rooms.active){Rooms.leave();city(2)}
   if(street()){StreetPlay.close();city(2)}
   captureTime(false);StreetPlay.open();city(6);gate={...street().player}
  }
  if(shot==='wire'||shot==='lit'){
   if(Rooms.active){Rooms.leave();city(3)}
   if(street()){StreetPlay.close();city(3)}
   if(!GridDesk.active&&!E.electricity(t,s).served[lot]){
    document.body.classList.remove('filming');captureTime(false);GridDesk.open(lot);settle()
   }
   if(shot==='lit'){
    if(!E.electricity(t,s).served[lot])await connectLot()
    endTool();city(3)
   }
  }
  if(shot==='lit'||shot==='stove'){
   captureTime(true);StreetPlay.visit(lot);city(8)
   if(!Rooms.active||Rooms.active.spec.powered!==(shot==='lit'))throw Error('wrong power in room')
  }
  if(shot==='paper'||shot==='flock'){
   const f=d.fleet,k=shot==='paper'?'paper':'seed',r=f.people
   for(let j=0;j<480;j++){
    simTime+=.05;frameTick++;walkCity(d,r,f.avatar,f.vehicles,-1,null)
    p=r.find(p=>p.visible&&p.parkTrip&&p.pose===k&&p.benchUntil-simTime>4.5)
    if(p)break
   }
   if(!p)throw Error('no park visitor')
  }
  for(let i=0;i<4;i++)aim(shot,0,0)
  return {lot,city:nameOf(id),z:zoom,guest:p?.serial??p?.act,from:shot==='trade'?gate[1]:undefined}
 }
 function titles(shot,title,time,left){
  const open=shot==='night',end=shot==='launch'
  if(shot==='wire')title+=' № '+(lot+1)
  const v=smooth(.017,.461,time)*smooth(.077,.477,left)*(end?1-smooth(2.67,3.2,time):1)
  if(title&&v>.001){
   const grad=ctx.createLinearGradient(0,478,0,720)
   grad.addColorStop(0,'rgba(4,10,22,0)');grad.addColorStop(1,'rgba(4,11,21,.797)')
   ctx.save()
   ctx.globalAlpha=v;ctx.fillStyle=grad;ctx.fillRect(0,478,1280,242)
   ctx.translate(62,652+(1-v)*11);ctx.shadowColor='rgba(4,10,24,.59)';ctx.shadowBlur=6
   if(open){
    ctx.fillStyle='#a6f3da'
    ctx.font='700 24px "Space Grotesk"';ctx.fillText('S E L E N E',0,-61)
   }
   ctx.fillStyle='#fffaf0';ctx.font='650 '+(open?52:38)+'px "Segoe UI",Arial'
   ctx.fillText(title,0,0);ctx.restore()
  }
  if(end&&time>=4&&left>.32){
   const h=cur().mission.height||0
   const height=h<1000?Math.round(h)+' м':(h/1000).toFixed(1).replace('.',',')+' км'
   ctx.save();ctx.globalAlpha=smooth(4,4.4,time)*smooth(.32,.83,left)
   ctx.translate(53,637)
   ctx.fillStyle='rgba(7,17,31,.788)';ctx.beginPath();ctx.roundRect(0,-25,232,48,24);ctx.fill()
   ctx.fillStyle='#a6f3da';ctx.font='600 19px "Segoe UI"';ctx.fillText('Высота',19,5)
   ctx.textAlign='right';ctx.fillStyle='#fffcf3';ctx.font='700 21px "Segoe UI"';ctx.fillText(height,208,6);ctx.restore()
  }
  const a=open?smooth(0,.278,time):end?smooth(0,.636,left):1
  if(a<1){ctx.fillStyle='rgba(3,10,19,'+(1-a)+')';ctx.fillRect(0,0,1280,720)}
 }
 window.rollCurrent=([shot,n,title,frames,save])=>{
  const tm=n/fps,u=n/(frames-1),left=(frames-1-n)/fps
  window.cineMS=8000+tm*1000
  aim(shot,u,tm)
  const r=Rooms.active,a=r?.p||street()?.player
  const stats=[n,+(tm).toFixed(3),+zoom.toFixed(2)]
  if(a)stats.push(...[a.x,a.z,a.yaw,a.pitch].map(v=>+v.toFixed(4)))
  if(r)stats.push(+Rooms.canStand(r,r.p.x,r.p.z),p?.p?.sipping,r.spec.powered)
  if(p?.serial)stats.push(p.pose,p.visible,fraction(p.flock?.escape))
  if(shot==='launch')stats.push(cur().mission.height,cur().mission.stageIdx,!!LaunchGround.current,air)
  if(!save)return {stats}
  const w=film.width,h=film.height
  ctx.drawImage(shot==='launch'?padCanvas:cv,0,0,w,h)
  if(shot==='wire'||shot==='trade'){
   const lens=$('#gridLens')
   if(!lens||lens.hidden)throw Error('map hidden')
   ctx.drawImage(lens,0,0,w,h)
   if(grid){
    ctx.save();ctx.beginPath();ctx.roundRect(grid.x,grid.y,grid.width,grid.height,18);ctx.clip()
    ctx.drawImage(grid.im,grid.x,grid.y,grid.width,grid.height)
    if(shot==='wire'&&grid.button&&tm>1.78&&tm<2.22){
     const radius=smooth(1.78,2.22,tm)
     ctx.lineWidth=2+(1-radius)*3;ctx.strokeStyle='#fffcf4'
     ctx.globalAlpha=Math.sin(radius*Math.PI)
     ctx.beginPath();ctx.arc(grid.x+grid.button[0],grid.y+grid.button[1],9+21*radius,0,2*Math.PI);ctx.stroke()
    }
    ctx.restore()
   }
  }
  ctx.save();ctx.scale(w/1280,h/720);titles(shot,title,tm,left);ctx.restore()
  const error=renderer.getContext().getError()
  if(error)throw Error('GL '+error)
  return {b:film.toDataURL('image/jpeg',.977).split(',')[1],stats}
 }
 function fraction(f){return f?+f.toFixed(3):0}
 return [group,nameOf(id),d.works.length]
}
async function main(){
 const target=path.resolve(dest),font=fs.readFileSync(path.join(__dirname,'fonts','SpaceGrotesk-Bold.ttf')).toString('base64')
 fs.mkdirSync(target,{recursive:false})
 const index=[],start=Date.now()
 for(const [group,[id,at]] of Object.entries(towns)){
  const pick=shots.map(([name,duration,g,title],i)=>({name,duration,g,title,i})).filter(r=>r.g===group&&(!filter||filter.includes(r.name)))
  if(!pick.length)continue
  await run(async({page,init})=>{
   await init(id,true,at)
   console.log(await page.evaluate(stage,{font,group,fps}))
   const interfaceFrame=async sel=>{
    const el=page.locator(sel)
    // Increase legibility in the wide movie without rebuilding UI in the editor.
    if(!preview)await el.evaluate(node=>{node.style.zoom=node.id==='gridDesk'?1.38:1.245})
    const rect=await el.boundingBox({timeout:3900})
    if(!rect)throw Error('missing '+sel+' '+JSON.stringify(await page.evaluate(()=>[document.body.className,!!GridDesk.active,id,tool?.id,!!$('#gridDesk'),zoom,!!StreetPlay.state])))
    const base64=(await el.screenshot({timeout:5000,animations:'disabled'})).toString('base64')
    await page.evaluate(v=>attachUI(v),{base64,rect})
   }
   for(const {i,name,duration,title} of pick){
    const dir=path.join(target,name);fs.mkdirSync(dir)
    const info=await page.evaluate(name=>prepareCurrent(name),name)
    if(name==='wire')await interfaceFrame('#gridDesk')
    if(name==='trade')await interfaceFrame('#powerAtlas')
    const frames=Math.round(fps*duration),log=[]
    const samples=(name==='launch'?[0,.111,.223,.341,.423,.487,.527,.58,.624,.715,.78,.837,.94]:[.047,.218,.453,.66,.822,.958]).map(t=>Math.round(t*(frames-1)))
    for(let n=0;n<frames;n++){
     if(name==='wire'&&n===Math.round(2.22*fps)){
      await page.evaluate(()=>connectLot())
      await interfaceFrame('#gridDesk')
     }
     const save=!preview||samples.includes(n)
     const {b,stats}=await page.evaluate(args=>rollCurrent(args),[name,n,title,frames,save])
     log.push(stats)
     if(save)fs.writeFileSync(path.join(dir,String(n).padStart(4,'0')+'.jpg'),Buffer.from(b,'base64'))
    }
    const row={i,name,title,duration,frames,info,log}
    index.push(row);fs.writeFileSync(path.join(dir,'shot.json'),JSON.stringify(row))
    console.log(name,frames,'end',JSON.stringify(log.at(-1)),Math.round((Date.now()-start)/1000)+'s')
   }
  },{width,height,game:opt('game')||'Selene.html'})
 }
 if(!index.length)throw Error('No matching shots')
 fs.writeFileSync(path.join(target,'take.json'),JSON.stringify({width,height,fps,preview,shots:index.sort((a,b)=>a.i-b.i).map(({log,...s})=>s)},null,2))
}
main().catch(e=>{console.error(e.stack?.slice(0,1160));process.exitCode=1})
