const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(10025,true,14)
 const n=await page.evaluate(async()=>{
  const t=cur(),net=E.network(t),pow=E.electricity(t,s),d=current()
  const n=d.lots.flatMap((l,i)=>!t.lots[i][0]&&net.access[i]&&E.serviceFit(t,i)&&l.cell.every(u=>pow.circuit[u.num]==null)?[i]:[]).sort((i,j)=>d.lots[i].v.length()-d.lots[j].v.length())[0]
  if(!await act('build',n,1))throw Error('build failed')
  panel();setAsideHidden(true);tickCity(3);return n
 })
 for(const linked of [false,true]){
  const f=await page.evaluate(async([n,linked])=>{
   if(linked){
    Rooms.leave();tickCity(2);StreetPlay.close();tickCity(2)
    if(!await act('feeder',n,'tap'))throw Error('feeder failed')
    panel();setAsideHidden(true);tickCity(5)
   }
   captureTime(true);StreetPlay.visit(n);tickCity(9)
   const r=Rooms.active,K=r.K,o=K.points.find(p=>p.role==='stove')
   for(const [x,z] of [[.76,-1.33],[.3,-1.46],[.9,-.94],[1.24,-1],[.2,-1.17]]){
    Object.assign(r.p,{x:o.x+x,z:o.z+z,yaw:Math.atan2(-x,-z),pitch:-.337})
    if(Rooms.canStand(r,r.p.x,r.p.z)&&Rooms.nearby(r)===o)break
   }
   tickCity(5,41)
   const first=K.fire.intensity;tickCity(3,41)
   return {linked:r.spec.powered,n:r.g.index,walk:Rooms.canStand(r,r.p.x,r.p.z),target:Rooms.nearby(r)?.role,lamps:K.lamps.filter(l=>l.light.intensity>.1).length,fire:K.fire.intensity,flicker:first!==K.fire.intensity}
  },[n,linked])
  console.log(f)
  if(out)await save('hearth-'+mode+(linked?'-on':'-off')+'.jpg')
  assert.equal(f.n,n);assert(f.walk&&f.target==='stove')
  assert(f.linked===linked&&(linked?f.lamps>0&&f.fire===0:f.fire>0&&f.flicker&&!f.lamps))
  if(!linked){
   const message=await page.evaluate(()=>{Rooms.action();tickCity();const text=$('#roomContent').innerText;Rooms.action();tickCity();return text})
   console.log(message);assert(message.includes('Сети')&&message.includes('связк'))
  }
 }
},{mobile,width:mobile?390:1104,height:mobile?844:672,out,game}).catch(e=>{console.error(e);process.exitCode=1})
