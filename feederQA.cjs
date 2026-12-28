// Substation / pole geometry uses the original rendered city, not a mock graph.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html',samples='18']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(125140,true,13)
 const ids=await page.evaluate(count=>{
  const land=[...byId.values()].filter(c=>c.r>=0),sample=[125140,10026,13030,86019,55060,125141]
  for(const c of land)if(/Нижне.Окедель/i.test(nameOf(c.id)))sample.push(c.id)
  for(let j=0;j<count;j++)sample.push(land[(j*437+311)%land.length].id)
  return [...new Set(sample)].slice(0,count)
 },+samples)
 const rows=[]
 for(const city of ids){
  const info=await page.evaluate(city=>{
   const c=byId.get(city)
   if(!c)return null
   activate(c);flight=null;auto=false;center.copy(c.v);zoom=goal=1300
   const d=district(c)
   if(!d.buildings)buildModels(d)
   if(!d.gridArt){
    GridArt.prepare(d,townOf(city))
    if(d.power)GridArt.build(d)
   }
   const g=d.gridArt
   if(!g)return null
   let kink=0,twist=0,stagger=0,tooClose=0,short=0,sharp=0,fan=0,angle=180
   const unit=(a,b)=>b.p.clone().sub(a.p).setY(0).normalize()
   const deg=v=>Math.acos(Math.max(-1,Math.min(1,v)))*180/Math.PI
   for(const x of g.visible){
    for(const a of x.ends)for(const b of x.ends)if(a.n<b.n){
     const s=deg(unit(x,a).dot(unit(x,b)))
     angle=Math.min(angle,s)
     if(s<76)kink++
     if(x.ends.length===2&&s<96)sharp++
    }
    if(x.ends.length>3)fan++
   }
   for(const [a,b,key,phase] of g.spans){
    const v=unit(a,b),side=V(v.z,0,-v.x)
    const u=a.cross.dot(side),w=b.cross.dot(side)
    if((phase??a.cross.dot(b.cross))*u*w<-.00001)twist++
    if(Math.min(Math.abs(u),Math.abs(w))<.166)tooClose++
    if(a.p.distanceTo(b.p)*StreetUnits.metres<12)short++
    if(a.ends.length!==2||b.ends.length!==2)continue
    const first=unit(a,a.ends.find(n=>n!==b)),last=unit(b,b.ends.find(n=>n!==a))
    if(first.dot(side)*last.dot(side)<0&&Math.min(Math.abs(first.dot(side)),Math.abs(last.dot(side)))>.7072)stagger++
   }
   return {city,plot:d.lots.length,edges:g.edges.length,wires:g.spans.length,cables:g.underground.length,masts:g.towers,angle:+angle.toFixed(1),kink,twist,stagger,sharp,tooClose,short,fan}
  },city)
  if(!info)continue
  rows.push(info);console.log(JSON.stringify(info))
  if(out&&rows.length<=5){
   await page.evaluate(()=>{
    const d=current(),anchor=d.gridArt.visible.slice().sort((a,b)=>b.ends.length-a.ends.length)[0]
    if(anchor)cameraAt(d,anchor.p,{z:1470,tilt:.31,anchor:.2,angle:.78})
    tickCity(3)
   })
   await save(mode+'-'+city+'.jpg',1)
  }
  await page.evaluate(()=>{const d=current();if(d)drop(d)})
 }
 const totals=Object.fromEntries(['edges','wires','cables','masts','kink','twist','stagger','sharp','tooClose','short','fan'].map(k=>[k,rows.reduce((n,r)=>n+r[k],0)]))
 console.log('survey',rows.length,JSON.stringify(totals))
 assert.ok(rows.length>=Math.min(5,ids.length))
 assert.ok(rows.every(r=>r.edges===r.wires+r.cables))
 assert.ok(totals.wires>totals.edges*.4)
 assert.equal(totals.twist+totals.stagger+totals.kink+totals.tooClose,0,'Three phases must stay ordered through turns and junctions')
},{mobile,width:mobile?390:1190,height:mobile?844:797,game,out}).catch(e=>{console.error(e);process.exitCode=1})
