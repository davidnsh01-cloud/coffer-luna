// Compare the same blocks between offline builds. No edits to lots or layout.
const run=require('./transitHarness.cjs')
const [out,tag='10026',game='Selene.html',mode='normal']=process.argv.slice(2)
run(async({page,init,save})=>{
 await init(+tag)
 const meta=await page.evaluate(mode=>{
  const d=current(),v=p=>p._spot||p.v
  const busy=d.ps.filter(p=>p.k===1||p.k===9)
  const score=p=>busy.reduce((s,q)=>s+Math.exp(-.023*v(p).distanceToSquared(v(q))),0)
  const focus=busy.sort((a,b)=>score(b)-score(a))[0]
  const opts=busy.filter(p=>p.facePoint&&p.k===1).slice(0,6)
  function aim(p){return p.facePoint.clone().sub(v(p)).setY(0).normalize()}
  const order=opts.map(p=>d.ps.indexOf(p)),n=0
  window.frameStreet=(j,night)=>{
   const p=j<0?focus:opts[j],t=v(p)
   const size=d.step*plotScale(1)*(p._spotSetback??p.setback??p.fit??1)
   const a=aim(p)
   const z=j<0?(mode==='mobile'?725:1200):mode==='mobile'?2480:4440
   const anchor=j<0?.632:size*(p.h>1.3?.796:.514)
   cameraAt(d,t,{aim:a,angle:j<0?.419:.351,z,tilt:j<0?-.15:.224,anchor,night})
   simTime=11.4
  }
  return [nameOf(d.c.id),cafeStyle(d.c),busy.length,order,opts.map(p=>d.works.find(w=>w.index===d.ps.indexOf(p))?.finish?.id)]
 },mode)
 console.log(JSON.stringify(meta))
 for(const i of [-1,...meta[3].map((p,i)=>i)]){
  for(const night of (i<0||i===0?[false,true]:[false])){
   await page.evaluate(([i,night])=>frameStreet(i,night),[i,night])
   await save(tag+'-'+(i<0?'block':meta[3][i])+(night?'-night':'')+'.jpg',4)
  }
 }
},{out,game,mobile:mode==='mobile',...mode==='mobile'?{}:{width:1344,height:896}}).catch(e=>{console.error(e);process.exitCode=1})
