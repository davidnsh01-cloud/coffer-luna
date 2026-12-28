const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(10026)
 const n=await page.evaluate(async()=>{
   const index=525
   cur().cash=2e6;cur().peak=77000;s.pool=500
   for(let l=0;l<4;l++)if(!await act('build',index,11))throw Error('Missing supermarket')
   const d=current(),geo=d.pavement.geometry
   if(d.ps[index].bay?.slots.length!==4)throw Error('Unexpected frontage')
   const P=geo.attributes.position.array,U=geo.attributes.street.array
   // Skymys by plot 525. This two-arm avenue narrows as it turns
   // across a district boundary. Check the actual post-clip tiles,
   // not just the logical line along which the pedestrian travels.
   const hub=d.exits[2][0]
   const arc=d.footways.arcs.filter(a=>a.v===hub)
   const inner=d.footways.arcs.filter(a=>a.v.num===1023&&a.v!==hub)
   if(arc.length!==2)throw Error('Missing kerb returns at the supermarket')
   const at=(v,x,z)=>(P[v]-x)*(P[v+5]-z)-(P[v+2]-z)*(P[v+3]-x)
   const paved=(x,z)=>{
    for(let u=0;u<P.length;u+=9){
     if(U[u+2]!==2&&U[u+2]!==3)continue
     const y=P[u+1]-.075+(P[u]*P[u]+P[u+2]*P[u+2])/(2*R)
     // StreetGrade resolves the builder's .059 tag into the rendered sidewalk.
     if(Math.abs(y-StreetGrade.walk)>.0008)continue
     const a=at(u,x,z),b=at(u+3,x,z)
     const c=(P[u+6]-x)*(P[u+2]-z)-(P[u+8]-z)*(P[u]-x)
     if(Math.min(a,b,c)>=-1e-7||Math.max(a,b,c)<=1e-7)return true
    }
    return false
   }
   // One shoulder follows a taper between road classes. A quadratic
   // on that side would test the asphalt inside the newer round kerb.
   let taper=0,points=0
   const half=d.step*walkRatio*.5
   for(const a of [...arc,...inner]){
    const {p,q,n,m,tip,steps}=a
    if(a.round&&a.v===hub)taper++
    for(let j=0;j<steps;j++){
     const t=(j+.5)/steps
     const k=a.round?Footways.radial(a,t):null
     const at=k?k.x:mix(mix(p,tip,t),mix(tip,q,t),t)
     const out=k?k.n:mix(n,m,t).normalize()
     for(const offset of [.017,half-.044,half,half+.044]){
      const v=at.clone().addScaledVector(out,offset)
      if(!paved(v.x,v.z))throw Error('Through road removed sidewalk at '+[v.x,v.z,j,offset,!!k])
      points++
     }
    }
   }
   const neighbour=d.c.near[2],other=district(neighbour)
   const m=linkTrack(d,2,other,neighbour.near.indexOf(d.c))
   if(!m)throw Error('No through route')
   const v=arc[0].v
   const urban=d.footways.segments.find(e=>e.a===v||e.b===v)
   const first=urban.a===v?urban.b:urban.a
   const axis=d.exits[2][1],r=Math.min(d.step*.16,first.distanceTo(v)*.21,axis.distanceTo(v)*.21)
   const start=mix(v,first,r/first.distanceTo(v)),end=mix(v,axis,r/axis.distanceTo(v))
   const strip=[]
   const lane=(p,tangent)=>{
    const left=V(tangent.z,0,-tangent.x).normalize()
    for(const s of [-1,1])strip.push(surface(p.clone().addScaledVector(left,d.step*.0079*s),StreetGrade.lip).applyMatrix4(d.root.matrix))
   }
   for(let i=0;i<=100;i++){
    const t=i/100,a=mix(start,v,t),b=mix(v,end,t)
    lane(mix(a,b,t),b.sub(a))
    lane(mix(start,first,.24*t),first.clone().sub(start))
   }
   const probes=[]
   for(const dir of [-1,1])for(const l of [.29,.36]){
    const w=l>.3?.164:.14,car={l,w,dir,step:Math.min(d.step,other.step),meta:m}
    const delta=V()
    let closest=10,centre=10,peak=0,worst=null,samples=0,last=null
    for(let i=-119;i<=80;i++){
     const u=i/100,p=lanePose(car,null,m.ruralStart+u)
     if(last)peak=Math.max(peak,Math.acos(Math.min(1,last.f.dot(p.f))))
     last=p
     let min=10
     for(const z of strip){
      delta.copy(z).sub(p)
      centre=Math.min(centre,delta.length())
      const dist=Math.max(Math.abs(p.r.dot(delta))-w*.5,Math.abs(p.f.dot(delta))-l*.5)
      min=Math.min(min,dist)
     }
     if(min<closest){closest=min;worst=u}
     if(min<0)samples++
    }
    probes.push({dir,l,closest,centre,worst,peak,samples})
   }
   return {arcs:arc.length,probes,taper,points}
 })
 assert.equal(n.arcs,2)
 assert.equal(n.probes.length,4)
 assert.equal(n.taper,1)
 assert.ok(n.points>=96)
 for(const test of n.probes){
  assert.equal(test.samples,0,JSON.stringify(test))
  assert.ok(test.peak<.029&&test.closest>.001)
 }
 console.log(JSON.stringify(n))
},{mobile:process.argv.includes('mobile')}).catch(e=>{console.error(e);process.exitCode=1})
