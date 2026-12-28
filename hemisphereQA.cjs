const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,game,device]=process.argv.slice(2)
run(async({page,init})=>{
 await init(10026)
 const baseline=await page.evaluate(()=>{
  auto=false;rate=orbitRate=0;flight=null;selected=-1;hideMark();dlg.close()
  directorAnchor=null;directorTilt=0;zoom=goal=1
  center.copy(currentCell.v);tickCity(2)
  let best=10,at
  for(let i=0;i<720;i++){
   s.solarSeconds=i;updateSun()
   const err=Math.abs(center.dot(solarRay))
   if(err<best){best=err;at=i}
  }
  window.drawWorld=(z,dt=0)=>{
   s.solarSeconds=at+dt;zoom=goal=z;dirty=true;tickCity(3)
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   const data=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
   const r=scale*R*w/innerWidth,v=solarRay.dot(right),u=solarRay.dot(north),avg=[0,0],counts=[0,0]
   for(let x=0;x<w;x+=3)for(let y=0;y<h;y+=3){
    const a=(x-dx*w/innerWidth)/r,b=(y-h+dy*h/innerHeight)/r
    const d=a*v+b*u
    if(Math.abs(d)<.33||a*a+b*b>.825)continue
    const j=(y*w+x)*4
    avg[+(d>0)]+=data[j]*.21+data[j+1]*.72+data[j+2]*.07;counts[+(d>0)]++
   }
   return avg.map((v,i)=>Math.round(v/counts[i]))
  }
  return drawWorld(1)
 })
 console.log('night/day',baseline)
 for(const [name,z,dt] of [['orbit',1,0],['reverse',1,360],['far',.37,0],['system',.00051,0]]){
  const avg=await page.evaluate(([z,dt])=>drawWorld(z,dt),[z,dt])
  if(out)await page.screenshot({path:out+'/'+name+'.jpg',quality:96})
  if(z===1)assert.ok(avg[0]<avg[1]*.38&&avg[1]>54)
 }
 if(out&&device!=='mobile'){
  const images=await page.evaluate(()=>{
   const rows=[]
   for(const body of [Space.MOON,...Space.PLANETS.filter(p=>p.id!=='earth')]){
    const lens=Flight3D.observe(body,true)
    lens.move(34,11);lens.draw(4300)
    rows.push([body.kind,lens.canvas.toDataURL('image/png').split(',')[1]])
   }
   return rows
  })
  for(const [kind,bytes] of images)require('node:fs').writeFileSync(out+'/'+kind+'.png',Buffer.from(bytes,'base64'))
 }
},{game,width:device==='mobile'?390:1430,height:860,mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
