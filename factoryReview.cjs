// Capture SELENE's own factory models on a repeatable lot in a fresh offline session.
// node factoryReview.cjs OUT [before|review|all|site|take|sequence|mobile] [kind,...] [city] [plot] [ABC]
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const [out,mode='review',list='10',city='3000',plot='48',styles='ABC']=process.argv.slice(2)
const mobile=mode==='mobile',motion=mode==='take'||mode==='sequence',matrix=mode==='all',real=mode==='site'||motion
if(real&&list.includes(','))throw Error('Use one kind per real site')
const width=mobile?390:motion?832:mode==='line'?710:matrix?480:1016,height=mobile?844:motion?832:mode==='line'?560:matrix?524:1120
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,800))}})
  await page.goto(pathToFileURL('Selene.html').href)
  await page.waitForSelector('nav svg',{timeout:55000})
  await page.evaluate(async city=>{
   activate(byId.get(city));center.copy(currentCell.v);bearing=0
   await act('claim',null,0);flight=null;center.copy(currentCell.v)
   zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
   document.body.classList.add('filming')
  },+city)
  await page.waitForFunction(()=>current()?.fleet,null,{timeout:40000})
  await page.waitForTimeout(1200)
  const metadata=await page.evaluate(async ([id,real,kind])=>{
   const raf=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:raf(fn)
   if(real){
    // This is a fresh single-player profile. Use the game's actual placement,
    // upgrade actions and the country's default architecture for the location.
    cur().cash=6000;cur().peak=10000
    if(cur().lots[id][0]&&!await act('remove',id))throw Error('Site unavailable')
    for(let l=1;l<=4;l++)if(!await act('build',id,kind))throw Error('Unable to build level '+l)
    for(const ms of [38,1180]){dirty=true;frame(previous+ms)}
   }
   const d=current(),lot=d.ps[id],pos=lot._spot||lot.v
   if(!lot.facePoint)throw Error('No frontage on lot '+id)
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
   const dark=daylight.find(([,light])=>light<.065)?.[0]??0
   window.showWorks=({k,v,l,night=false,az=.319,tilt=.421,angleZoom=3440,anchor=.721,clock=7.15,reset=true,jpeg=false})=>{
    style=v
    if(reset||!jpeg){s.solarSeconds=night?dark:noon;updateSun()}
    if(!real&&reset){
     cur().lots[id]=[k,l];lot.k=k
     rebuild(-1,true);d.born=d.bldBorn=0
     if(!Number.isFinite(lot.h)||lot.h<=0)throw Error('Invalid height')
    }
    const aim=lot.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,az)
    right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
    directorAnchor=surface(pos,lot.h*anchor).applyMatrix4(d.root.matrix)
    zoom=goal=angleZoom;directorTilt=tilt
    if(reset){simTime=clock-(d.works.find(a=>a.index===id)?.phase||0)+38;ticker=simTime;rate=0;hour=12}
    const steps=reset?3:1
    for(let i=0;i<steps;i++){
     rate=jpeg&&i===steps-1?1:0
     dirty=true;frame(previous+(jpeg?1000/24:32))
    }
    const stats=renderer.info.render
    return {img:cv.toDataURL(jpeg?'image/jpeg':'image/png',.965).split(',')[1],h:+lot.h.toFixed(3),flues:d.flues.length,calls:stats.calls,tris:stats.triangles}
   }
   return [title(d.c.id),d.step,cv.width,cv.height,lot.k,noon,dark,d.c.i,lot.facePoint.clone().sub(pos).normalize().toArray(),old(currentCell)]
  },[+plot,real,Number(list)])
  console.log(metadata)
  const capture=async(file,options)=>{
   const {img,...meta}=await page.evaluate(x=>showWorks(x),options)
   fs.writeFileSync(path.join(out,file),Buffer.from(img,'base64'))
   if(!motion||options.reset||/-(055|112|167)\.jpg/.test(file))console.log(file,meta)
  }
  const kinds=list.split(',').map(Number)
  for(const k of kinds)for(const v of (real?[metadata.at(-1)]:[...styles].map(c=>'ABC'.indexOf(c)))){
   const key=k+'-'+'ABC'[v]
   if(motion){
    // One uninterrupted take. Two successive batches show the time between
    // jobs as well as their different finishes and inspection waits.
    const count=mode==='sequence'?912:432
    for(let i=0;i<count;i++){
     const a=i*Math.PI/(count-1)
     await capture(key+'-'+String(i).padStart(3,'0')+'.jpg',{k,v,l:4,clock:0,az:.38-.324*(.5-.5*Math.cos(a)),anchor:.23,tilt:.254,angleZoom:5420+686*Math.sin(a),reset:!i,jpeg:true})
    }
   }else if(mode==='line'){
    for(let t of [2.4,4.7,7.88,10.9,12.5,14.6])await capture(key+'-'+String(Math.round(100*t)).padStart(4,'0')+'.png',{k,v,l:4,clock:t,az:.159,tilt:.222,anchor:.168,angleZoom:6040})
   }else if(real){
    for(const [label,options] of [
     ['day',{angleZoom:3770}],['night',{angleZoom:3770,night:true}],
     ['lane',{angleZoom:5120,tilt:.45,anchor:.406,az:.229}],
     ['rear',{angleZoom:3210,az:2.36,tilt:.236}],
     ['area',{angleZoom:1270,az:.463,tilt:.104}]
    ])await capture(key+'-'+label+'.png',{k,v,l:4,...options})
   }else if(matrix){
    for(let l=1;l<=4;l++)await capture(key+'-'+l+'.png',{k,v,l})
   }else{
    for(const night of (mode==='before'?[false]:[false,true]))
     await capture(key+(night?'-night':'')+'.png',{k,v,l:4,night,angleZoom:mobile?3250:3790})
   }
  }
  if(errors.length)throw Error(errors[0])
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
