// Regression for the 12 missing frames between two orders when a new day
// started with the camera over an upgraded vehicle plant in Amurgradsk.
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const mobile=process.argv[2]==='mobile',width=mobile?390:832,height=mobile?844:832
const city=13030,plot=79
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
   center.copy(globalPoint(d.c,pos))
   zoom=goal=5400;dirty=true
   frame(previous+41)
   const names=['lots','beach','fields','zones','roads','walk','cuts','sites','wards','signals','signalOff','routes','lens']
   const sig=sites=>signature({...cur(),sites})
   if(sig()!==sig({})||sig({8:2})!==sig({8:1})||sig({8:1})===sig({})||sig({8:1})===sig({9:1}))throw Error('Unstable site geometry key')
   const days=[]
   for(let n=0;n<4;n++){
    const a=JSON.parse(current().signature),day=cur().day
    rate=1;hour=23.997;dirty=true
    frame(previous+41)
    await Promise.resolve();await Promise.resolve();await Promise.resolve()
    const b=JSON.parse(signature(cur()))
    if(cur().day!==day+1)throw Error('No day rollover')
    const fields=names.filter((key,i)=>JSON.stringify(a[i])!==JSON.stringify(b[i]))
    const gaps=[]
    for(let i=0;i<26;i++){
     dirty=true;frame(previous+41)
     const tile=current()
     if(!tile?.root.visible||!tile.buildings?.visible||!tile.works?.some(w=>w.index===id))gaps.push(i)
    }
    days.push({day,fields,gaps,static:current()===d})
    if(gaps.length)break
   }
   return days
  },[plot,true,24])
  console.log(JSON.stringify(metadata))
  if(metadata.some(v=>v.gaps.length))throw Error('Empty district at day boundary')
  if(errors.length)throw Error(errors[0])
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
