// Capture SELENE's district models on a repeatable lot in a fresh offline session.
// node districtReview.cjs OUT [before|review|all|site|take|take-mobile|mobile|backs|lod|silhouette|quarter|atlas]
// quarter accepts a comma-separated list of kinds, a city ID, a free centre
// plot (-1 for automatic), and optional level digits, one per building. [kind,...] [city] [plot] [ABC]
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const [out,mode='review',list='10',city='3000',plot='48',styles='ABC']=process.argv.slice(2)
const atlas=mode==='atlas',quarter=mode==='quarter',compare=mode==='silhouette',mobile=mode==='mobile'||mode==='take-mobile',motion=mode==='take'||mode==='take-mobile',matrix=mode==='all',real=mode==='site'||motion
if(real&&list.includes(','))throw Error('Use one kind per real site')
const width=quarter?1440:mobile?390:motion?832:compare?328:matrix?496:1024,height=quarter?960:mobile?844:motion?832:compare?328:matrix?496:1024
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,800))}})
  await page.goto(pathToFileURL('Selene.html').href)
  await page.waitForSelector('nav svg',{state:'attached',timeout:55000})
  await page.evaluate(async city=>{
   activate(byId.get(city));center.copy(currentCell.v);bearing=0
   await act('claim',null,0);flight=null;center.copy(currentCell.v)
   zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
   document.body.classList.add('filming')
  },+city)
  await page.waitForFunction(()=>current()?.fleet,null,{timeout:40000})
  await page.waitForTimeout(1200)
  const metadata=await page.evaluate(async ([id,real,kind,compare,block])=>{
   const raf=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:raf(fn)
   if(block){
    const town=cur(),city=currentCell,d=current(),net=E.network(town)
    town.cash=200000;town.peak=60000
    const available=d.ps.map((p,i)=>({p,i})).filter(({p,i})=>!town.lots[i][0]&&net.access[i]&&p.front&&E.serviceFit(town,i)&&!town.fields?.[i]&&!town.sites?.[i]&&!town.zones?.[i])
    // Prefer an infill site with other active streets in the shot. No road
    // geometry, trees, traffic, lot size or building orientation is overridden.
    let best
    for(const a of available){
     if(id>=0&&a.i!==id||block.kinds[0]===29&&!E.spaceportAllowed(town,a.i))continue
     const sorted=available.map(b=>({i:b.i,p:b.p,dist:b.p.v.distanceTo(a.p.v)/d.step})).sort((a,b)=>a.dist-b.dist)
     const group=sorted.filter(b=>block.kinds[0]!==29||b.i===a.i||b.dist>=1.9).slice(0,block.kinds.length)
     if(group.length<block.kinds.length)continue
     const occupied=d.ps.filter((p,i)=>p.v.distanceTo(a.p.v)<d.step*2.2&&town.lots[i]?.[0]).length
     const score=group.reduce((sum,item)=>sum+item.dist**2,0)+group.at(-1).dist*3-Math.min(9,occupied)*(id===-3?2.45:.34)+(id===-3?a.p.v.length()/d.step:0)
     if(!best||score<best.score)best={group,score}
    }
    if(!best)throw Error('No suitable block in '+title(city.id))
    const built=[]
    for(const [j,{i}] of best.group.entries()){
     const k=block.kinds[j],level=Number(block.levels[j])||4,park=k===30||k===31
     if(park&&(!await act('build',i,6)||!await act('convert_park',i,k)))throw Error('No park on '+i)
     for(let n=park?2:1;n<=level;n++)if(!await act('build',i,k))throw Error('Build failed '+k+' on '+i+' at level '+n+' '+(dlg.querySelector('.warning')?.textContent||'Check site restrictions'))
     built.push([i,k,level])
    }
    const cell=current(),sites=built.map(([i])=>cell.ps[i]),v=p=>p._spot||p.v
    const pos=sites.reduce((sum,p)=>sum.add(v(p)),V()).multiplyScalar(1/sites.length)
    const lead=sites[0]
    const dir=lead.facePoint.clone().sub(v(lead)).normalize()
    center.copy(globalPoint(city,pos))
    zoom=goal=1450;flight=null;hour=6;rate=1
    for(let j=0;j<720;j+=2){
     s.solarSeconds=j;updateSun()
     if(solarHour(center)>=8&&solarHour(center)<=8.5)break
    }
    for(let i=0;i<112;i++){dirty=true;frame(previous+96)}
    rate=0
    const light=[]
    for(let j=0;j<720;j+=3){
     s.solarSeconds=j;updateSun();light.push([j,sunlight(center),solarHour(center)])
    }
    const noon=light.find(([,l,h])=>l>.89&&h>=12&&h<=14)?.[0]??light.sort((a,b)=>b[1]-a[1])[0][0]
    const night=light.sort((a,b)=>a[1]-b[1]||Math.abs(12-b[2])-Math.abs(12-a[2]))[0][0]
    window.showWorks=({az,dark,ratio,tilt=.111})=>{
     s.solarSeconds=dark?night:noon;updateSun()
     const aim=dir.clone().transformDirection(cell.root.matrix).applyAxisAngle(center,az)
     right.crossVectors(center,aim).normalize()
     previousNormal.copy(center);lastBearing=bearing
     directorAnchor=surface(pos,block.kinds.includes(27)?1.279:.53).applyMatrix4(cell.root.matrix)
     directorTilt=tilt
     const radius=Math.max(3.98,...sites.map(p=>pos.distanceTo(v(p))+cell.step*.346))
     zoom=goal=6900*ratio/radius
     for(let i=0;i<3;i++){dirty=true;frame(previous+33)}
     if(!cell.root.visible||!cell.buildings.visible||!built.every(([i,k,l])=>cur().lots[i][0]===k&&cur().lots[i][1]===l&&cell.works.some(w=>w.index===i)))throw Error('District lost a building')
     const inside=v=>{
      const [x,y]=screenPos(globalPoint(city,v))
      return x>0&&x<innerWidth&&y>0&&y<innerHeight
     }
     const walkers=people.filter(p=>p.visible&&p.v&&inside(p.v)).length
     const traffic=vehicles.filter(v=>v._pos&&inside(v._pos)).length
     return {img:cv.toDataURL('image/png').split(',')[1],zoom,sites:sites.filter(p=>inside(v(p))).length,walkers,vehicles:traffic,light:sunlight(center)}
    }
    return [title(city.id),built,cafeStyle(city)]
   }
   if(real){
    // This is a fresh single-player profile. Use the game's actual placement,
    // upgrade actions and the country's default architecture for the location.
    cur().cash=200000;cur().peak=60000
    if(id===-1||id===-2){
     const town=cur(),net=E.network(town),d=current()
     const choices=d.ps.map((p,i)=>({p,i})).filter(({p,i})=>!town.lots[i]?.[0]&&net.access[i]&&p.front&&E.serviceFit(town,i)&&!town.fields?.[i]&&!town.sites?.[i]&&!town.zones?.[i]&&(kind!==29||E.spaceportAllowed(town,i)))
     const picked=choices.sort((a,b)=>(id===-2?1:-1)*(a.p.v.length()-b.p.v.length()))[0]
     if(!picked)throw Error('No suitable lot in '+title(town.id))
     id=picked.i
    }
    if(cur().lots[id][0]&&!await act('remove',id))throw Error('Site unavailable')
    if([30,31].includes(kind)&&(!await act('build',id,6)||!await act('convert_park',id,kind)))throw Error('Park conversion rejected')
    for(let l=[30,31].includes(kind)?2:1;l<=4;l++)if(!await act('build',id,kind))throw Error('Unable to build level '+l+' n='+id+' access='+E.network(cur()).access[id]+' coastal='+shoreIndex(currentCell)+' '+document.body.textContent.slice(-148))
    for(const ms of [38,1180]){dirty=true;frame(previous+ms)}
   }
   const d=current(),lot=d.ps[id],pos=lot._spot||lot.v
   if(!lot.facePoint)throw Error('No frontage on lot '+id)
   // Diagnostic only. Hold the camera still to compare the actual three mesh subsets.
   let threshold=0
   if(compare){
    const update=Industry.update
    Industry.update=(tile,z,...args)=>update(tile,tile===d?threshold:z,...args)
   }
   const old=cafeStyle
   let style=0
   if(!real)cafeStyle=c=>c===currentCell?style:old(c)
   center.copy(globalPoint(currentCell,pos))
   const daylight=[]
   for(let j=0;j<720;j+=3){
    s.solarSeconds=j;updateSun()
    daylight.push([j,sunlight(center),solarHour(center)])
   }
   const noon=daylight.find(([,light,h])=>h>13&&h<17&&light>.89)?.[0]??daylight.sort((a,b)=>b[1]-a[1])[0][0]
   const dark=daylight.sort((a,b)=>a[1]-b[1]||Math.abs(12-b[2])-Math.abs(12-a[2]))[0][0]
   window.showWorks=({k,v,l,night=false,az=.379,tilt=.266,angleZoom=1,anchor=.447,level,clock=8.62,reset=true,jpeg=false,webp=false})=>{
    threshold=level;style=v
    if(reset||!jpeg){s.solarSeconds=night?dark:noon;updateSun()}
    if(!real&&reset){
     cur().lots[id]=[k,l];lot.k=k
     rebuild(-1,true);d.born=d.bldBorn=0
     if(!Number.isFinite(lot.h)||lot.h<=0)throw Error('Invalid height')
    }
    const pier=k===28&&angleZoom<0
    let target=pos,facing=lot.facePoint.clone().sub(pos).normalize()
    if(pier){
     const j=shoreIndex(d.c)
     if(j<0)throw Error('No berth')
     const {size,out,v,approach}=berthFrame(d,j)
     const all=angleZoom===-2
     facing=out
     target=v.addScaledVector(facing,size*(all?(3.76-approach)*.5:4.63))
     target.addScaledVector(V(facing.z,0,-facing.x),size*.801)
     center.copy(globalPoint(d.c,target))
     az=.622;tilt=.094;angleZoom=(all?14100/(14.6+approach):1304)/size;anchor=.36
    }else center.copy(globalPoint(d.c,pos))
    const aim=facing.transformDirection(d.root.matrix).applyAxisAngle(center,az)
    right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
    directorAnchor=surface(target,lot.h*anchor).applyMatrix4(d.root.matrix)
    const tall=k===27||k===29
    const z=k===27?Math.min(3560,11140/(lot.h+.79)):k===29?2970:k===3?3610:k===22?4020:k===19?4430:k===26||k===28?4120:isPark(k)?5980:4720
    zoom=goal=angleZoom>10?angleZoom:angleZoom*z
    directorTilt=tall?Math.max(tilt,.337):tilt
    if(reset){simTime=clock-(d.works.find(a=>a.index===id)?.phase||0)+38;ticker=simTime;rate=0;hour=12}
    const steps=reset?3:1
    for(let i=0;i<steps;i++){
     rate=jpeg&&i===steps-1?1:0
     dirty=true;frame(previous+(jpeg?1000/24:32))
    }
    const stats=renderer.info.render
    return {img:cv.toDataURL(webp?'image/webp':jpeg?'image/jpeg':'image/png',webp?.94:.965).split(',')[1],h:+lot.h.toFixed(3),flues:d.flues.length,calls:stats.calls,tris:stats.triangles}
   }
   return [title(d.c.id),id,d.step,cv.width,cv.height,lot.k,noon,dark,d.c.i,lot.facePoint.clone().sub(pos).normalize().toArray(),old(currentCell)]
  },[+plot,real,Number(list),compare,quarter?{kinds:list.split(',').map(Number),levels:styles}:null])
  console.log(metadata)
  const capture=async(file,options)=>{
   const {img,...meta}=await page.evaluate(x=>showWorks(x),options)
   fs.writeFileSync(path.join(out,file),Buffer.from(img,'base64'))
   if(!motion||options.reset||/-(055|112|167)\.jpg/.test(file))console.log(file,meta)
  }
  if(quarter){
   const s='ABC'[metadata[2]]
   for(let i=0;i<4;i++)for(const dark of [false,true]){
    await capture(city+'-'+s+'-'+i+(dark?'-night':'')+'.png',{az:.357+i*Math.PI*.5,dark,ratio:1.02})
   }
   if(errors.length)throw Error(errors[0])
   return
  }
  const kinds=list.split(',').map(Number)
  if(atlas){
   const entries=await page.evaluate(()=>Object.fromEntries(Object.entries(DistrictPlans.stages).map(([k,levels])=>[k,{name:E.types[k][0],levels}])))
   fs.writeFileSync(path.join(out,'catalog.json'),JSON.stringify({location:metadata[0],plot:metadata[1],entries},null,1))
  }
  for(const k of kinds)for(const v of (real?[metadata.at(-1)]:[...styles].map(c=>'ABC'.indexOf(c)))){
   const key=k+'-'+'ABC'[v]
   if(atlas){
    for(let l=1;l<=4;l++)for(const rear of [false,true])for(const night of [false,true]){
     const file=key+'-'+l+(rear?'-rear':'')+(night?'-night':'')+'.webp'
     const angle=rear?{az:2.718,tilt:.182,angleZoom:.9}:{}
     await capture(file,{k,v,l,night,reset:!rear&&!night,webp:true,...angle})
    }
   }else if(motion){
    const count=k===3?180:([12,22,25,28].includes(k)?372:204)
    for(let i=0;i<count;i++){
     const a=i*Math.PI/(count-1)
     await capture(key+'-'+String(i).padStart(3,'0')+'.jpg',{k,v,l:4,clock:.5,az:k===25?-.181-.147*Math.sin(a):.437-.287*(.5-.5*Math.cos(a)),anchor:k===22?.327:k===25?.268:.429,tilt:.293,angleZoom:(k===22?1.043:k===25?1.064:.97)+(k===25?.32:.129)*Math.sin(a),reset:!i,jpeg:true})
    }
   }else if(mode==='line'){
    for(let t of [2.4,4.7,7.88,10.9,12.5,14.6])await capture(key+'-'+String(Math.round(100*t)).padStart(4,'0')+'.png',{k,v,l:4,clock:t,az:.159,tilt:.222,anchor:.168,angleZoom:6040})
   }else if(real){
    for(const [label,options] of [
     ['day',{}],['night',{night:true}],
     ['lane',{angleZoom:5620,tilt:.397,anchor:.247,az:.229}],
     ['rear',{angleZoom:.9,az:2.68,tilt:.212}],
     ['area',{angleZoom:1270,az:.463,tilt:.104}],...(k===28?[['berth',{angleZoom:-1}],['berthNight',{angleZoom:-1,night:true}],['pier',{angleZoom:-2}],['pierNight',{angleZoom:-2,night:true}]]:[])
    ])await capture(key+'-'+label+'.png',{k,v,l:4,...options})
   }else if(compare){
    for(const [idx,level] of [170,326,1800].entries())await capture(key+'-lod'+idx+'.png',{k,v,l:4,level,reset:idx===0})
   }else if(mode==='lod'){
    for(const [name,z] of [['far',169],['mid',367],['near',1940]])await capture(key+'-'+name+'.png',{k,v,l:4,angleZoom:z,reset:name==='far'})
   }else if(mode==='backs')await capture(key+'-rear.png',{k,v,l:4,az:2.718,tilt:.182})
   else if(matrix){
    for(let l=1;l<=4;l++)await capture(key+'-'+l+'.png',{k,v,l})
   }else{
    for(const night of (mode==='before'?[false]:[false,true]))
     await capture(key+(night?'-night':'')+'.png',{k,v,l:4,night,angleZoom:mobile?.706:1})
   }
  }
  if(errors.length)throw Error(errors[0])
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
