const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out]=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(125140,true,17)
 const sites=await page.evaluate(()=>{
  const city=cur(),sites={}
  city.cash=100000
  const apply=(op,n,k)=>{
   const error=E.act(s,uid,{op,n,k,id})
   if(error)throw Error(error)
  }
  const wind=city.lots.findIndex(l=>l[0]===3)
  while(city.lots[wind][1]<4)apply('build',wind,3)
  for(const k of [36,35,37,38]){
   const i=sites[k]=E.life.suggest(city,k,E.stats(city,s))[0].i
   apply('build',i,k)
   if(E.wirePlan(city,s,i)?.keys?.length)apply('feeder',i,'tap')
   if(k===36&&E.pipes.plan(city,E.stats(city,s),0,i,'tap')?.cost)apply('pipe',i,{c:0,mode:'tap'})
  }
  E.advance(s);drop(current());district(currentCell)
  auto=false;zoom=goal=777;dirty=true
  for(let i=0;i<92;i++){tickCity(1);if(current()?.fleet&&!current().inProgress&&current().buildings)break}
  return sites
 })
 for(const k of [36,35,37,38]){
  const stats=await page.evaluate(i=>{
   if(Rooms.active)Rooms.leave()
   StreetPlay.visit(i)
   for(let j=0;j<45&&!Rooms.active;j++)tickCity(1,71)
   const r=Rooms.active
   if(!r)throw Error('Entry failed '+i)
   const K=r.K,p=r.p,point=K.points.find(p=>/Снять показания|Проверить запас/.test(p.label))
   if(!point)throw Error('Missing control')
   const {x,z}=point
   p.x=x+.931;p.z=z+1.92
   p.pitch=-.139;p.yaw=Math.atan2(x-p.x,z-p.z)
   if(!Rooms.canStand(r,p.x,p.z)){p.x=x;p.z=z+1.51;p.yaw=Math.PI}
   tickCity(4)
   const valid=Rooms.canStand(r,p.x,p.z)
   const lines=[]
   point.fn({id:r.id,read:(title,l)=>lines.push(...l)})
   return {k:r.k,valid,lines,glass:K.panes.length,lamps:K.lamps.length}
  },sites[k])
  console.log(stats)
  assert.equal(stats.k,k);assert(stats.lines.length>=4&&stats.lamps>=4&&stats.glass>0&&stats.valid)
  if(out)await save(mode+'-room'+k+'.jpg')
  if(k===36){
   await page.evaluate(()=>{captureTime(true);tickCity(7,80)})
   if(out)await save(mode+'-lab-night.jpg')
  }
 }
 await page.evaluate(()=>{Rooms.leave();StreetPlay.close()})
},{out,mobile,width:mobile?391:1178,height:mobile?862:734}).catch(e=>{console.error(e);process.exitCode=1})
