// Exercise first-person entry and cleanup in disposable daytime and nighttime scenes.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const mobile=process.argv[2]==='mobile'
run(async({page,init})=>{
 await init(125140,true,14)
 const types=await page.evaluate(()=>{
  const city=cur(),sites={}
  const apply=(op,n,k)=>{const error=E.act(s,uid,{op,n,k,id});if(error)throw Error(error)}
  city.cash=100000;me().mayor.wallet=10000
  const wind=city.lots.findIndex(l=>l[0]===3)
  while(city.lots[wind][1]<4)apply('build',wind,3)
  for(const k of [33,34,35,36,37,38,39]){
   const i=sites[k]=E.life.suggest(city,k,E.stats(city,s))[0].i
   apply('build',i,k)
   if(E.wirePlan(city,s,i)?.keys?.length)apply('feeder',i,'tap')
  }
  const apartment=city.lots.findIndex(l=>l[0]===1&&l[1]===1)
  if(apartment>=0){sites[1]=apartment;apply('mayorFlat',apartment)}
  for(const k of [18,2,5]){const i=city.lots.findIndex(l=>l[0]===k);if(i>=0)sites[k]=i}
  E.advance(s);drop(current());district(currentCell)
  auto=false;zoom=goal=777;dirty=true
  for(let i=0;i<92;i++){tickCity(1);if(current()?.fleet&&!current().inProgress&&current().buildings)break}
  window.roomStressList=Object.entries(sites)
  return sites
 })
 console.log('Interiors',types)
 const read=()=>page.evaluate(()=>[renderer.info.memory.geometries,renderer.info.memory.textures,renderer.info.programs.length,document.querySelectorAll('*').length])
 const out=[]
 assert.equal(Object.keys(types).length,11)
 for(let j=0;j<8;j++){
  const metrics=await page.evaluate(async pass=>{
   captureTime(!!(pass%2))
   const spans=[]
   // Synthetic repeated visits check resource lifetimes. These are not FPS samples.
   for(const [k,i] of roomStressList){
    const at=performance.now()
    StreetPlay.visit(i);for(let j=0;j<50&&!Rooms.active;j++)tickCity(1,70)
    const r=Rooms.active
    if(!r||r.k!==+k)throw Error('Missing room '+k+' at '+i)
    tickCity(4,77)
    if(!Rooms.canStand(r,r.p.x,r.p.z))throw Error('Colliding at entrance '+k)
    Rooms.leave();tickCity(3,77)
    if(Rooms.active)throw Error('Stuck '+k)
    await new Promise(requestAnimationFrame)
    spans.push(Math.round(performance.now()-at))
   }
   StreetPlay.close();tickCity(5,40)
   return spans
  },j)
  const data=await read()
  console.log('Pass',j+1,data,Math.max(...metrics))
  out.push(data)
 }
 // Compare two night passes with the same set of buildings after warmup.
 const delta=out.at(-1).map((v,i)=>v-out[3][i])
 console.log('Delta after warmup',delta,'visits',Object.keys(types).length*8)
 assert.ok(delta[0]<40&&delta[1]<5&&delta[2]<4&&delta[3]<15)
},{mobile,width:mobile?390:1054,height:mobile?844:698}).catch(e=>{console.error(e);process.exitCode=1})
