// One interior per body type. All occupants share an indexed model and take
// their appearance from the resident on this particular trip, even in LAN.
const MotorCabin=(()=>{
 const hair='#dc96af',face='#dc96b0',wear='#dc96b1'
 const tint=c=>c===face?-1:c===hair?-2:c===wear?-3:0
 function build(model,W,H,roof,front,rear,detailed){
  const deep='#1f2a35',leather='#724438',seam='#c18968',mat='#303a45'
  const ball=new T.SphereGeometry(1,detailed?13:9,detailed?10:6)
  const box=(c,x,y,z,w,h,l)=>shape(model,c,x,y,z,w,h,l)
  const bead=(c,x,y,z,w,h,l)=>shape(model,c,x,y,z,w,h,l,ball)
  // Split seats sit forward of the tailgate. Carry the backrest up to
  // the head restraints, leaving a shelf only behind the second row.
  const back=Math.max(-.073,rear+.046),span=roof-H
  const chair=(c,x,y,z,w,h,l)=>detailed?
   shape(model,c,x,y,z,1,1,1,SurfaceKit.roundBox(w,h,l,Math.min(.0044,.42*l))):box(c,x,y,z,w,h,l)
  box(deep,0,H+.00155,(front+rear)/2,2*(W-.008),.0016,front-rear-.022)
  box(mat,0,H+.003,front-.024,.103,.006,.024)
  box('#303842',0,H+.004,(rear+back+.01)/2,.098,.006,back-rear-.01)
  chair(leather,0,H+.005,back,.099,.02,.012).rotation.x=-.15
  box(deep,0,roof-.007,front-.042,.02,.006,.003)
  for(const s of [-1,1]){
   const x=.026*s
   chair(leather,x,H+.017,back-.002,.022,.013,.009)
   chair(leather,x,H+.006,-.007,.039,.022,.01).rotation.x=-.115
   chair(leather,x,H+span*.461,-.009,.023,.015,.01)
   box(leather,x,H+.003,back+.008,.046,.011,.004)
   box(mat,s*(W-.012),H+.003,back/2,.004,.005,-back+.032)
   if(detailed){
    for(const k of [-1,1]){
     box('#8e9699',x+.005*k,H+.015,-.009,.001,.007,.001)
     bead(seam,x+.015*k,H+.006,-.003,.002,.011,.002)
     box(seam,x+.012*k,H+.005,back+.0102,.0008,.009,.0008)
    }
    box('#b8b9aa',s*.039,roof-.003,.022,.015,.003,.008)
   }
  }
  const u=.026,y=H+(roof-H)*.535,z=.008
  const rim=shape(model,'#1e262c',u,H+.009,.038,1,1,1,new T.TorusGeometry(.0126,.00157,6,detailed?21:15))
  rim.rotation.x=-.29
  box(deep,u,H+.009,.038,.022,.004,.003)
  bead('#425060',u,H+.009,.038,.0042,.004,.002)
  if(detailed){
   box('#1f3346',0,H+.01,.049,.017,.009,.003)
   box('#8cb7b1',0,H+.01,.047,.016,.007,.0008)
   bead('#11202e',u,H+.006,.05,.014,.007,.009)
  }
  const from=model.children.length
  bead(wear,u,H+.005,z,.0183,.015,.012)
  bead(face,u,y-.012,z,.0045,.008,.005)
  bead(face,u,y,z,.0088,.0109,.0097)
  bead(hair,u,y+.0053,z-.0017,.0096,.0079,.0101)
  bead(hair,u,y+.0003,z-.0052,.0092,.009,.006)
  bead(face,u,y-.001,z+.0092,.00185,.0028,.0018)
  // The driver's left side is the positive X side of a +Z facing vehicle.
  for(const s of [-1,1]){
   const x=u+s*.014
   bead(face,u+s*.0086,y-.001,z,.0015,.0027,.002)
   bead(wear,x,H+.008,.016,.00475,.0056,.0104).rotation.x=.57
   bead(wear,x,H+.008,.028,.0043,.0042,.0095).rotation.x=-.33
   bead(face,u+s*.0113,H+.012,.0368,.0037,.0043,.004)
   bead('#312925',u+s*.0039,y+.0006,z+.00882,.00108,.00115,.00093)
   if(detailed){
    box(hair,u+s*.0038,y+.0024,z+.0089,.0038,.00067,.0009).rotation.z=.058*s
    bead(hair,u+s*.0069,y+.0041,z+.0028,.00256,.00465,.0048)
    bead(hair,u+s*.0028,y+.0072,z+.0054,.0056,.004,.0043)
    box('#333741',u+s*.0064,H+.013,.013,.007,.001,.0016).rotation.z=-s*.44
   }
  }
  if(detailed){
   box('#954f44',u,y-.005,z+.0083,.00425,.00075,.0008)
   box('#2a3436',u,H+.011,.018,.0033,.029,.001).rotation.z=-.81
  }
  for(const m of model.children.slice(from))m.rider=true
 }
 function setup(meshes){
  const glass=meshes[3],driver=meshes[4]
  if(!driver)return
  glass.name='traffic glazing';driver.name='resident at wheel'
  const material=glass.material
  material.transparent=true;material.opacity=.314;material.depthWrite=false
  // A smooth Fresnel edge at a glancing angle leaves the driver readable.
  SurfaceKit.apply(material,'windscreen',sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',
    'diffuseColor.a+=.48*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);\n#include <opaque_fragment>')
  })
  const attrs=['driverSkin','driverHair','driverCoat'].map(name=>{
   const a=new T.InstancedBufferAttribute(new Float32Array(256*3),3).setUsage(T.DynamicDrawUsage)
   driver.geometry.setAttribute(name,a)
   return a
  })
  SurfaceKit.apply(driver.material,'motorist',sh=>{
   sh.vertexShader='attribute vec3 driverSkin,driverHair,driverCoat;\n'+sh.vertexShader.replace('#include <color_vertex>',
    '#include <color_vertex>\n if(varnish<-.5)vColor.rgb=varnish<-2.5?driverCoat:(varnish<-1.5?driverHair:driverSkin);')
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight+=.127*diffuseColor.rgb*(1.-afterDark*.73);\n#include <opaque_fragment>')
  })
  driver.userData.colours=attrs
 }
 function place(meshes,v,matrix){
  const glass=meshes[3],driver=meshes[4]
  if(!driver)return
  glass.setMatrixAt(glass.count++,matrix)
  if(v.visitPose&&v.wait>0&&!v.fuelTrip)return
  const n=driver.count++,attrs=driver.userData.colours
  const look=v.driverLook
  driver.setMatrixAt(n,matrix)
  function put(a,value){
   color.set(value)
   a.setXYZ(n,color.r,color.g,color.b)
   if(!n)a.needsUpdate=true
  }
  put(attrs[0],look?.skin??'#b97b57');put(attrs[1],look?.hair??'#38271c');put(attrs[2],look?.coat??'#316082')
 }
 // Pump islands are at ±.415 of the actual plot width. Reserve the
 // inside apron at the first island, leaving the opposite side for the mayor.
 function apron(d,p){
  if(!p.facePoint||!p.frontA||!p.frontB)return
  const c=p._spot||p.v,axis=p.facePoint.clone().sub(c).setY(0).normalize(),r=V(axis.z,0,-axis.x)
  const size=d.step*plotScale(p.k)*(p._spotSetback??p.setback??p.fit??1)
  const offset=.415*size
  const side=Math.min(0,Math.max(-.276*size,StreetUnits.local(2.122)-offset))
  if(offset<StreetUnits.local(1.795)||size*.5<cityCar.l*.558)return
  const stall=c.clone().addScaledVector(axis,size*.542).addScaledVector(r,side)
  const a=p.frontA,b=p.frontB,e=b.clone().sub(a).setY(0),q=stall.clone().sub(a).dot(e)/(e.lengthSq()||1)
  if(Math.min(q,1-q)*e.length()<.374)return
  const mouth=mix(a,b,q),depth=mouth.clone().sub(stall).setY(0).dot(axis)
  if(depth<.642)return
  for(let z=-.206;z<=depth-.33;z+=.077){
   const point=stall.clone().addScaledVector(axis,z)
   for(const dir of [-1,1])if(!insideLot(p,point.clone().addScaledVector(r,.117*dir))||!shoreClear(d,point.x,point.z,.117))return
  }
  d.addPavement(stall.clone().addScaledVector(axis,-.188),stall.clone().addScaledVector(axis,depth-.28),.146)
  const slot={stall,x:0,axis}
  return {center:stall,mouth,axis,depth,side:-1,half:.172,slots:[slot],fuel:true}
 }
 function manifest(t){
  const m=new Map()
  for(const [key,f] of Object.entries(t.properties||{})){
   if(f.kind!==34||!f.open)continue
   const served=f.receipts.filter(q=>q[0]>=t.day-1&&q[2]===3&&q[1]>=0).map(q=>q[1])
   const queue=f.queue.filter(q=>q.g===3).map(q=>q.n)
   if(queue.length||served.length)m.set(+key,new Set([...queue,...served].filter(n=>E.life.motorist(t.families?.[n]))))
  }
  return m
 }
 function schedule(t){
  let key=''
  for(const [i,f] of Object.entries(t.properties||{}))if(f.kind===34&&f.open)key+=i+'-'+(f.queue[0]?.key||f.receipts[0]?.[1]||'')+','
  return key
 }
 return {build,tint,setup,place,apron,manifest,schedule}
})()
