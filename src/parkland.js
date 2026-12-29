// One measured plan for the public path, seats, beds and people. Distances
// in a plan are local to the pavilion except for the two pedestrian lanes.
const Parkland=(()=>{
 const N=80,full=Math.PI*2,da=full/N
 // Deterministic per address, including the catalogue and the lot card.
 const squares=['fountain','play','stream','carousel']
 const names={
  fountain:['Сквер у воды','Цветущий сквер','Сад фонтанов','Вечерняя площадь'],
  play:['Площадка с горкой','Игровой городок','Детский сквер','Семейный парк'],
  stream:['Сад с ручьём','Сквер у мостика','Сад с фонарями','Парк каскадов'],
  carousel:['Сквер с каруселью','Карусель с огнями','Большая карусель','Праздничный сквер']
 }
 function square(city,i){return squares[(i+(i>>2)+city)%4]}
 function stages(city,i){return names[square(city,i)]}
 function at(row,a){
  const j=(a/da%N+N)%N,i=Math.floor(j)%N
  return row[i]+(row[(i+1)%N]-row[i])*(j-i)
 }
 function layout(d,p){
  if(p.green)return p.green
  const c=p._spot||p.v
  const size=d.step*plotScale(p.k)*(p._spotSetback??p.setback??p.fit??1)
  const yaw=p.facePoint?Math.atan2(p.facePoint.x-c.x,p.facePoint.z-c.z):-d.c.i*2.4
  const rise=size*storeyScale(p.k),level=surface(c,siteLevel(p.k,rise)).y,top=level+.094*rise
  const reach=Math.max(...p.cell.map(q=>Math.hypot(q.x-c.x,q.z-c.z)))
  const edges=p.cell.map((a,i)=>{
   const b=p.cell[(i+1)%p.cell.length],dx=b.x-a.x,dz=b.z-a.z,L=Math.max(1e-6,Math.hypot(dx,dz))
   const lv=d._streets?.[E.link(a.num,b.num)]
   const margin=lv?roadHalf(d.step,lv)+d.step*walkRatio+.018:.027
   return {x:dz/L,z:-dx/L,space:((c.z-a.z)*dx-(c.x-a.x)*dz)/L-margin}
  })
  const gaps=[]
  for(const {a,b,half} of d.footways?.segments||[]){
   const gap=half+d.step*walkRatio+.024
   if(segPointDist(a.x,a.z,b.x,b.z,c.x,c.z)<reach+gap)gaps.push([a,b,gap])
  }
  for(const g of d.carGates||[])if(g.entrance.distanceTo(c)<reach+.83)
   gaps.push([g.mouth,g.entrance.clone().addScaledVector(g.axis,g.depth),.232])
  const rim=[],radius=[]
  if(p.publicLand?.rim)rim.push(...p.publicLand.rim.map(r=>r/size))
  else for(let i=0;i<N;i++){
   const a=yaw+i*da,x=Math.sin(a),z=Math.cos(a)
   let len=reach
   for(const e of edges){
    const dp=x*e.x+z*e.z
    if(dp>1e-5)len=Math.min(len,e.space/dp)
   }
   // Do not reclaim the back of a driveway just because a ray emerges
   // from its far side. Clip to the first wet bank or curb on each ray.
   for(let r=.59*size;r<len+.051;r+=.051){
    const t=Math.min(r,len),u=c.x+x*t,v=c.z+z*t
    if(!shoreClear(d,u,v,.025)||gaps.some(([a,b,gap])=>segPointDist(a.x,a.z,b.x,b.z,u,v)<gap)){
     len=t-.051;break
    }
   }
   const dist=Math.max(.82,len/size)
   rim.push(dist)
  }
  // Ease corners inwards only. Path slopes are limited so a lane has
  // enough perpendicular clearance even on a long triangular parcel.
  function ease(line,n,limit){
   for(let t=0;t<n;t++){
    const a=line.slice()
    for(let j=0;j<N;j++){
     const prev=a[(j+N-1)%N],next=a[(j+1)%N]
     line[j]=Math.min(line[j],limit+Math.min(prev,next),.5*a[j]+.25*(prev+next))
    }
   }
  }
  ease(rim,2,.37)
  for(let i=0;i<N;i++){
   const a=i*da,r=rim[i]
   let walk=.84+.61*(r-1.08)+.059*Math.sin(a*3+yaw)
   // A gate around a corner has a short level apron before the turn.
   if(p.walkGate)walk=Math.min(walk,.819+.7*(1-Math.cos(a)))
   radius.push(Math.max(.774,Math.min(3.42,walk,r-.219)))
  }
  ease(radius,23,.065)
  for(let pass=0;pass<4;pass++){
   const curve=radius.slice()
   for(let j=0;j<N;j++)radius[j]=Math.min(Math.max(.774,rim[j]-.219),
    .41*curve[j]+.295*(curve[(j+1)%N]+curve[(j+N-1)%N]))
  }
  const land=rim.reduce((area,r,j)=>area+.5*r*rim[(j+1)%N]*Math.sin(da),0)
  return p.green={c,yaw,size,rise,level,top,rim,radius,area:land,legacy:p.publicLand?.legacy,run:Math.min(.28,Math.max(.115,rim[0]-radius[0]-.012))*size}
 }
 function point(d,lot,a,lane=0){
  const g=layout(d,lot),r=at(g.radius,a)*g.size+lane
  return V(g.c.x+r*Math.sin(a+g.yaw),g.top,g.c.z+r*Math.cos(a+g.yaw))
 }
 const wash=new T.PlaneGeometry(),occlusion=new T.PlaneGeometry()
 // A compact clump of folded leaves and cupped, tilted flowers. Four shared
 // meshes replace the old individual solid heads, stems and spherical hedge.
 const flowerModels=new Map()
 let flowerMaterial
 function borderFlowers(variant,hue){
  if(flowerModels.has(variant))return flowerModels.get(variant)
  const pos=[],colors=[],tint=new T.Color()
  function face(a,b,c,col,gain=1){
   pos.push(...a,...b,...c);tint.set(col).multiplyScalar(gain)
   for(let j=0;j<3;j++)colors.push(tint.r,tint.g,tint.b)
  }
  const leafy=['#35672e','#549336','#69943b','#4a7e2e','#8fb845']
  function leaf(base,x,y,z,a,r,index){
   const d=[x,y,z],dx=r*Math.sin(a),dz=r*Math.cos(a)
   const middle=[(base[0]+x)/2,(base[1]+y)/2+.105,(base[2]+z)/2]
   const l=[middle[0]-dx,middle[1]-.055,middle[2]+dz],h=[middle[0]+dx,middle[1]-.055,middle[2]-dz]
   const c=leafy[index%5]
   face(base,l,middle,c,.76);face(base,middle,h,c,.93);face(l,d,middle,c,.95);face(middle,d,h,c,1.13)
  }
  for(let i=0;i<(handheld?12:19);i++){
   const t=i*2.399,v=Math.cos(t),w=Math.sin(t),span=.78+.21*Math.sin(i*4.56)
   leaf([.16*v,.01,.16*w],v*span,.342+.196*Math.sin(i*2),w*span,t,.176,i)
  }
  const count=handheld?4:7
  for(let i=0;i<count;i++){
   const a=i*2.3999+variant,dx=Math.cos(a),dz=Math.sin(a),u=Math.sqrt(i/count)
   const h=.78+.175*Math.sin(i*1.36+variant)-.157*u
   const x=.84*u*dx,z=.85*u*dz,top=[x,h,z]
   const q=[x*.75,.016,z*.75]
   const stem='#548533'
   for(const [vx,vz] of [[.017,0],[0,.017]]){
    const b=[q[0]-vx,.01,q[2]-vz],c=[x-vx,h,z-vz]
    face(b,c,[q[0]+vx,.01,q[2]+vz],stem)
    face([q[0]+vx,.01,q[2]+vz],c,[x+vx,h,z+vz],stem)
   }
   leaf([x*.819,h*.29,z*.819],x+.23*dx,h*.736,z+.23*dz,a,.099,i+2)
   const length=.135+.051*Math.cos(1.44*i),n=variant===2?7:5
   const point=(b,d,w,y)=>[x+length*(Math.cos(b)*d-Math.sin(b)*w),h+length*(y-Math.cos(b-a)*.61*d),z+length*(Math.sin(b)*d+Math.cos(b)*w)]
   for(let j=0;j<n;j++){
    const b=a+full*j/n,c=hue[i%3],side=n>6?.31:.425
    const l=point(b,.725,-side,.36),r=point(b,.725,side,.36),v=point(b,1,0,.42)
    face(top,r,l,c,.985);face(l,r,v,c,1.153)
    face(point(0,0,0,.435),point(b,.34,0,.144),point(b-full/n,.34,0,.144),variant===2?'#8a4721':'#ffbd38')
   }
  }
  return flowerMesh(variant,pos,colors)
 }
 function flowerMesh(variant,pos,colors){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  g.userData.cityEffect=flowerMaterial??=StreetLamps.lit(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  flowerModels.set(variant,g);return g
 }
 // Shared mesh per aquatic species. Each blade is folded along a vein,
 // and pads and blooms rest on the same plane as the pond, even on slopes.
 function aquatic(kind){
  if(flowerModels.has(kind))return flowerModels.get(kind)
  const pos=[],colors=[],color=new T.Color()
  function face(a,b,c,hex,gain=1){
   pos.push(...a,...b,...c);color.set(hex).multiplyScalar(gain)
   for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b)
  }
  function tip(t,r,y,w=0){return [Math.sin(t)*r+Math.cos(t)*w,y,Math.cos(t)*r-Math.sin(t)*w]}
  function blade(origin,t,r,w,y,bow,hex){
   const l=tip(t,.53*r,y*.55+bow,w),c=tip(t,.53*r,y*.61+bow),q=tip(t,.53*r,y*.55+bow,-w),end=tip(t,r,y)
   face(origin,l,c,hex,.838);face(origin,c,q,hex,.963)
   face(l,end,c,hex,1.06);face(c,end,q,hex,1.21)
  }
  if(kind==='lily'){
   const n=handheld?14:24,edge=i=>tip(.186+(full-.372)*i/n,.928+.067*Math.sin(i*2.95),.049+.024*Math.cos(i*1.79))
   for(let i=0;i<n;i++)face([0,.015,0],edge(i),edge(i+1),i%3?'#5f903f':'#73a547')
   for(let j=0;j<3;j++)for(let i=0;i<8-j;i++){
    const t=full*i/(8-j)+.57*j
    blade([0,.039,0],t,.674-.202*j,.16-.032*j,.22+.116*j+.067*Math.cos(t*3),-.033,['#f397aa','#ffc6cb','#fff4da'][j])
    if(j===2)face([0,.29,0],tip(t,.154,.18),tip(t+full/6,.154,.18),'#ffc53a')
   }
  }else{
   for(let i=0;i<(handheld?11:17);i++){
    const t=i*2.4,r=.296+.632*Math.sin(i*11.89)**2
    blade([0,-.09,0],t,r,.041+.052*Math.cos(t)**2,.92-r*.498+.183*Math.sin(i*4),.175,
     ['#638940','#6b9036','#9bac44','#95ae51'][i%4])
   }
   for(let i=0;i<3;i++){
    const t=2.4*i,top=.827+.118*Math.cos(t+3)
    const stem=(from,to,r,hex)=>{
     function pt(j,y){
      const a=full*j/6
      return tip(t,.124+.197*y+r*Math.sin(a),y,r*Math.cos(a))
     }
     for(let j=0;j<6;j++){
      const u=pt(j,from),v=pt(j+1,from),p=pt(j,to),q=pt(j+1,to)
      face(u,v,p,hex);face(p,v,q,hex)
      if(to===top)face(p,q,tip(t,.124+.197*top,top+.017),'#905539')
     }
    }
    stem(-.09,top-.14,.01,'#868c3c');stem(top-.149,top,.034,'#84452c')
   }
  }
  return flowerMesh(kind,pos,colors)
 }
 function build(tile,lot,p,k,l,id){
  wash.userData.cityEffect=Industry.aura
  occlusion.userData.cityEffect=Industry.shadow
  const glow=(root,x,z,r,light=false,y=.019)=>{
   shape(root,'#ffffff',x,y,z,r,r,.013,light?wash:occlusion).rotation.x=-Math.PI/2
  }
  const g=layout(tile,lot),{rim,radius,size,rise,yaw,c}=g
  g.walkways=[]
  const style=cafeStyle(tile.c),botany=k===31,park=k===30,blue=style===0
  const hash=j=>stoneHash(tile.c.i,id,j+141)
  const {P,C,ponds}=tile.parkBeds??={P:[],C:[],ponds:[]}
  const sc=Math.sin(yaw),co=Math.cos(yaw),tints=new Map()
  function xyz(x,z,y){
   return [c.x+size*(x*co+z*sc),g.level+rise*y,c.z+size*(z*co-x*sc)]
  }
  function polar(a,r,y){return xyz(Math.sin(a)*r,Math.cos(a)*r,y)}
  function tri(a,b,c,col){
   if(!tints.has(col))tints.set(col,new T.Color(col).toArray())
   const t=tints.get(col)
   P.push(...a,...b,...c);C.push(...t,...t,...t)
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(c,d,a,col)}
  function border(a,b,r0,r1,w,y,col,dy=0){
   quad(polar(a,r0,y),polar(a,r0+w,y+dy),polar(b,r1+w,y+dy),polar(b,r1,y),col)
  }
  const garden=tile.c.snow?'#c3d3e2':['#649047','#629246','#639951'][style],lawn=tile.c.snow?'#ebf4fa':['#81b663','#80af58','#77ae63'][style]
  const sand=['#e9c595','#efd2a4','#e6d6b6'][style]
  const grout=['#b38e64','#bc9e7d','#b4a787'][style]
  const cedar=blue?'#a84829':style===1?'#974f2d':'#ae6c37',iron=blue?'#2a4051':'#245454'
  const palette=[['#e76080','#ffc5b7','#ffaf44'],['#9166cf','#e99bd8','#fff3b7'],['#ee7652','#ffbe2c','#fff6cc'],['#de4c68','#ff98bd','#fff7de']]
  const family=Math.floor(hash(315)*palette.length)
  const pathWidth=.179
  const center=xyz(0,0,.067)
  for(let j=0;j<N;j++){
   const a=j*da,b=(j+1)*da,t=(j+1)%N,w=radius[j],h=radius[t],r=rim[j],s=rim[t]
   const strip=botany?.27:.21
   tri(center,polar(a,w,.066),polar(b,h,.066),garden)
   quad(polar(a,w,.066),polar(a,r-.046,.066),polar(b,s-.046,.066),polar(b,h,.066),lawn)
   border(a,b,r-.046,s-.046,.046,.066,'#628548',-.043)
   if(r-w>.34&&s-h>.34){
    const e=Math.min(strip,(s-h-.22)*.8,(r-w-.22)*.8)
    border(a,b,r-.05-e,s-.05-e,e,.068,garden)
   }
   const span=Math.min(pathWidth,w-.585,h-.585)
   border(a,b,w-span-.018,h-span-.018,2*span+.036,.087,grout)
   const w1=w+(h-w)*.976,ab=b-da*.024
   border(a,ab,w-span,h-span+(w1-h),2*span,.094,j%5===2?(blue?'#e4bc8e':'#e5cda7'):sand)
   for(const side of [-1,1])border(a,b,w+side*(span+.006)-.009,h+side*(span+.006)-.009,.018,.098,'#fbdea9')
   if(w>1&&h>1){
    const u=Math.min(.27,(w-.872)*.93,(h-.872)*.93)
    border(a,b,w-span-u-.046,h-span-u-.046,u,.073,j%20<10?'#4d873d':'#518e41')
   }
  }
  // Branches return to the main walk. Draw and walk the same radial
  // samples, with a clear ring around the pavilion and its flower boxes.
  g.detour=new Array(N).fill(0)
  for(const [start,end] of [[3,24],[29,51],[55,77]]){
   let clearance=Infinity
   for(let i=start;i<=end;i++)clearance=Math.min(clearance,radius[i]-.908)
   if(clearance<.314)continue
   for(let i=start;i<=end;i++){
    const u=(i-start)/(end-start)
    g.detour[i]=Math.min(.661,clearance)*Math.sin(Math.PI*u)**2
    if(i===start)continue
    const a=da*(i-1),b=da*i,r0=radius[i-1]-g.detour[i-1],r1=radius[i]-g.detour[i]
    border(a,b,r0-.111,r1-.111,.222,.089,grout)
    border(a,b-da*.023,r0-.097,r1-.097,.194,.093,i%3?sand:'#e4c29d')
    if(i%3===0&&g.detour[i]>.412){
     const t=station(b,r1+.134)
     shrub(t,0,0,.073,.119,.07,i+.16)
     if(i%2)flowers(t,.024,-.008,.056,family+i,i)
    }
   }
  }
  const exit=Math.max(radius[0]+.123,rim[0]+.018)
  const front=radius[0]+.081
  const onAxis=(z,y,d,col,w=.313)=>quad(xyz(-w/2,z,y),xyz(-w/2,z+d,y),xyz(w/2,z+d,y),xyz(w/2,z,y),col)
  onAxis(front,.105,exit-front,grout,.343)
  const steps=Math.ceil((exit-front)/.107)
  for(let i=0;i<steps;i++)onAxis(front+(exit-front)*i/steps,.108,(exit-front)/steps-.006,sand)
  // Roll the last paver down to the footpath at the actual grade.
  const toe=.066-.002/rise
  quad(xyz(-.171,exit,.104),xyz(-.171,exit+.119,toe),xyz(.171,exit+.119,toe),xyz(.171,exit,.104),sand)
  function space(a,r,rad){
   const [x,,z]=polar(a,r,.07)
   return Math.abs(a)>rad/r+.24&&Math.abs(a-full)>rad/r+.24
     &&tile.clearSpace(x,z,rad*size+.017)&&insideLot(lot,V(x,0,z))
  }
  function station(a,r,y=.07){
   const root=group(p,Math.sin(a)*r,y,Math.cos(a)*r)
   root.rotation.y=a
   return root
  }
  function obstacle(a,r,u,rad,kind='post'){
   const [x,,z]=xyz(Math.sin(a)*r+Math.cos(a)*u,Math.cos(a)*r-Math.sin(a)*u,0)
   const collection=kind==='tree'?tile.streetTrunks:tile.parkObstacles
   if(!collection)return
   collection.push({x,z,r:rad*size,kind})
  }
  function seat(a,r,extra=0){
   // Anchor the feet in the actual terrace finish. A seated pose uses
   // this same 46 cm height, even in the narrowest fitted park.
   const X=StreetUnits.local(1)/size,Y=StreetUnits.local(1)/rise
   for(let i=-2;i<=2;i++)obstacle(a,r,i*.368*X,.255*X,'bench')
   const [cx,cy,cz]=polar(a,r,.094+extra)
   const seat={a,r,x:cx,z:cz,y:cy+StreetUnits.local(.46),ux:-Math.sin(a+yaw),uz:-Math.cos(a+yaw)}
   ;(tile.parkSeats??=[]).push(seat)
   const m=station(a,r,.094+extra)
   m.scale.set(X,Y,X)
   if(!extra)for(let j=0;j<4;j++)shape(m,j%2?'#cdae87':'#dbbf98',(j-1.5)*.554,-.016/Y,-.202,.547,.032/Y,1.18)
   glow(m,0,0,2.69,false,.012)
   for(const s of [-1,1]){
    const x=s*.77
    for(const b of [-1,1]){
     shape(m,iron,x,.184,b*.172,.057,.454,.063)
     shape(m,iron,x,.008,b*.172,.094,.029,.116)
    }
    shape(m,iron,x,.386,0,.069,.056,.526)
    shape(m,iron,x,.615,.258,.051,.572,.057).rotation.x=.18
    shape(m,iron,s*.903,.636,-.019,.046,.044,.506)
    shape(m,iron,s*.903,.522,-.21,.044,.219,.045)
    shape(m,iron,s*.827,.426,-.21,.169,.041,.05)
   }
   for(let j=-1;j<=1;j++)shape(m,cedar,0,.436,j*.156,1.958,.048,.143)
   for(let j=0;j<2;j++)shape(m,cedar,0,.661+j*.158,.243+.03*j,1.966,.137,.045).rotation.x=.18
   return seat
  }
  function light(a,r){
   obstacle(a,r,0,.026,'lamp')
   const m=station(a,r)
   const [x,y,z]=polar(a,r,.468)
   ;(tile.pathLights??=[]).push({x,y,z})
   glow(m,0,-.166,1.202,true,.046)
   glow(m,0,0,.249)
   shape(m,iron,0,.188,0,.012,.376,.012,cyl)
   shape(m,'#c49149',0,.094,0,.022,.019,.022,cyl)
   shape(m,iron,0,.352,0,.05,.017,.05,cyl)
   shape(m,'#c49149',0,.436,0,.054,.012,.054,cyl)
   for(let j=0;j<4;j++)shape(m,iron,.039*Math.sin(j*Math.PI/2),.396,.039*Math.cos(j*Math.PI/2),.007,.08,.007)
   shape(m,iron,0,.04,0,.028,.08,.028,cyl)
   shape(m,'#ffd089',0,.398,0,.04,.079,.041,cyl)
   shape(m,iron,0,.46,0,.069,.056,.069,cone)
   shape(m,'#d7984a',0,.492,0,.013,.022,.013,sphere)
  }
  // Planted beds share the street nursery. Scale to the mature span of
  // the bed, keeping the root below the mulch even on raised terraces.
  function shrub(m,x,z,w,h,depth,j,base=0){
   const t=hash(914+Math.floor(j*61)),dry=tile.c._arid>.55
   const kind=tile.c.snow?(t>.63?'rowan':'juniperSnow'):
     dry?(t<.31?'sage':t<.61?'oleander':t<.87?'agave':'yucca'):
     t<.14?'juniper':t<.284?'dogwood':t<.41?'rose':t<.54?'spirea':t<.714?'fern':t<.79?'sedge':'bush'
   const plant=shape(m,tile.c.snow?'#ffffff':t<.47?'#e6f5dc':'#fafbe9',x,base,z,w,h*(.851+.259*t),depth,gardenShape(kind))
   plant.rotation.y=hash(176+Math.floor(j*43))*full
   return plant
  }
  function azalea(m,x,z,h,i){
   if(tile.c.snow){
    shape(m,'#f1f7fc',x,h*.68,z,.061,.023,.047,sphere)
    return
   }
   // Anchor the stem in the hedge and hold a petal cluster at its crown.
   const span=Math.min(.069,StreetUnits.local(.492)/size),height=h*.84
   const crown=shape(m,'#ffffff',x,.034,z,span,height,span,borderFlowers(i%4,palette[i%4]))
   crown.rotation.y=x*23+z*19
  }
  function flowers(m,x,z,r,mode,seed){
   if(tile.c.snow){
    shape(m,'#345555',x,r*.34,z,r,r*.52,r*.73,sphere)
    shape(m,'#e7f1fa',x,r*.67,z,r,r*.38,r*.75,sphere)
    return
   }
   const hue=palette[mode%4]
   glow(m,x,z,r*3,false,.015)
   const stem=shape(m,'#ffffff',x,0,z,r,r*.836,r*.884,borderFlowers(mode%4,hue))
   stem.rotation.y=seed*2.145
  }
  function grove(a,r,h,i){
   obstacle(a,r,0,.046*h,'tree')
   const m=station(a,r)
   glow(m,.036,.042,h*1.06)
   if(tile.c.snow)return SnowWorld.tree(m,0,0,h*1.19,hash(i)*6.28)
   const v=(family+i+style)%6
   shape(m,'#4a7938',0,.001,0,.294,.028,.233,sphere)
   if(v===2||v===3)fir(m,0,0,h*1.24,hash(i)*6.28)
   else{
    shape(m,'#704329',0,h*.33,0,.046*h,h*.66,.047*h,cyl)
    for(const s of [-1,1])shape(m,'#845636',s*.073*h,h*.493,s*.019,.023,h*.278,.023,cyl).rotation.z=-s*.71
    const [deep,bright]=v===0?['#e35e81','#ffb4bf']:v===1?['#c05a27','#f3a234']:v===4?['#488044','#8db73d']:['#52823a','#b3d853']
    leafyCrown(m,0,h*.796,0,h*(v===5?.285:.34),a,deep,bright)
   }
   if(i%2||botany)flowers(m,-.126,-.052,.112,family+i,i*9)
   shrub(m,.093,-.113,.112,.148,.115,a+5)
  }
  // Use the wider sides as groves and fit seating and clipped beds
  // independently. A narrow sidewalk edge never needs a tree there.
  const used=[]
  function room(a,r,w){
   if(r+w>at(rim,a)||!space(a,r,w))return false
   const x=Math.sin(a)*r,z=Math.cos(a)*r
   if(used.some(([u,v,h])=>(u-x)**2+(v-z)**2<(h+w)**2))return false
   used.push([x,z,w]);return true
  }
  glow(p,0,0,1.792,false,.088)
  for(const side of [-1,1])glow(p,side*.38,.26,.932,true,.122)
  // A boardwalk ties the water or the reading garden back to the
  // promenade. Reserve the path as well as the endpoint before planting.
  function spur(a,start,end,wood){
   const m=station(a,start),len=end-start
   const planks=Math.ceil(len/(wood?.077:.113)),width=wood?.345:.267
   // Record the walkable top and just the span occupied by each rail.
   // The approach and the space between them are open in either direction.
   const box=(u,v,halfW,halfL,h)=>{
    const [x,y,z]=xyz(v*Math.sin(a)+u*Math.cos(a),v*Math.cos(a)-u*Math.sin(a),h)
    return {x,y,z,ux:Math.sin(yaw+a),uz:Math.cos(yaw+a),w:halfW*size,h:halfL*size}
   }
   const bridge=box(0,start+len*.5,width*.5,len*.5,.102)
   bridge.rails=[]
   g.walkways.push(bridge)
   for(let j=0;j<planks;j++){
    const t=(j+.5)/planks
    const color=wood?(j%3?'#b87841':'#cd8b4c'):j%3?sand:'#e1b986'
    shape(m,color,0,.024,t*len,width,.016,len/planks-.005)
   }
   for(const s of [-1,1]){
    if(wood){
     bridge.rails.push(box(s*.159,start+len*.577,.01,len*.325,.185))
     shape(m,'#503d2e',s*width*.412,.002,len*.50,.035,.032,len)
    }
    for(let j=0;j<2;j++)if(wood){
     const z=len*(j?.866:.287)
     shape(m,iron,s*.159,.049,z,.019,.128,.019)
     shape(m,'#ecb456',s*.159,.119,z,.025,.016,.025)
    }
    if(wood)shape(m,cedar,s*.159,.108,len*.577,.016,.014,len*.65)
   }
   for(let t=.12;t<=len;t+=.157){
    const x=(start+t)*Math.sin(a),z=(start+t)*Math.cos(a)
    used.push([x,z,width*.54])
   }
  }
  // At larger sites give the outer lawn a destination and a silhouette.
  // A shaded seat under timber rafters, with a couple of climbing vines.
  function bower(a,r){
   const m=station(a,r)
   glow(m,.04,.07,1.21)
   shape(m,'#b09169',0,.008,0,.747,.031,.518)
   shape(m,sand,0,.024,0,.701,.012,.49)
   for(const s of [-1,1]){
    for(const k of [-1,1]){
     const x=s*.308,z=k*.194
     obstacle(a,r+z,x,.043,'post')
     shape(m,'#ebca9d',x,.069,z,.083,.106,.082)
     shape(m,cedar,x,.27,z,.044,.365,.045)
     shape(m,iron,x,.126,z,.056,.024,.055)
     shape(m,cedar,x-s*.048,.381,z,.023,.156,.027).rotation.z=s*.704
    }
    shape(m,cedar,s*.306,.463,0,.054,.056,.623)
    flowers(m,s*.284,-.211,.089,family+1,s+2)
   }
   for(let j=0;j<7;j++){
    const z=.087*(j-3)
    shape(m,blue?'#814730':'#b2763c',0,.501,z,.813,.041,.039)
    const x=(j%2?1:-1)*(.22+.117*hash(j))
    shape(m,'#618638',x,.536,z,.151,.057,.104,oakLeaves)
    if(j%3)shape(m,style===1?'#fd97a4':'#bc8ee1',x*1.08,.458,z,.049,.098,.046,oakLeaves)
   }
   shape(m,'#ffe8a6',0,.37,.032,.039,.053,.038,sphere)
   shape(m,iron,0,.432,.032,.008,.054,.008)
   seat(a,r+.089,.006)
   g.seats.push({a,r:r+.089,extra:.006})
   spur(a,at(radius,a)+.118,r-.231,false)
  }
  const benches=[]
  g.seats=[];g.meetings=new Map();g.pond=null;g.jetty=null
  for(const target of [.893,full-.893,Math.PI/2,Math.PI*1.5,Math.PI,2.42,full-2.42]){
   for(let j=0;j<=8;j++){
    const a=target+(j%2?1:-1)*.077*Math.ceil(j*.5),r=at(radius,a)+.338
    if(at(rim,a)-r<.145||Math.abs(at(radius,a+.129)-at(radius,a-.129))>.128||!room(a,r,.173))continue
    spur(a,at(radius,a)+.132,r-.081,false);g.seats.push(seat(a,r));benches.push(a)
    break
   }
   if(benches.length>=(botany||park?6:5))break
  }
  g.benches=benches
  // A planted rain garden fills a wide lawn behind the pavilion. Its
  // fragrant borders, rock rim and pads follow a single kidney outline.
  const pockets=[]
  for(let j=0;j<N;j++){
   const a=da*j,depth=rim[j]-radius[j]
   if(a<1.063||a>full-1.063||depth<.931)continue
   pockets.push({a,depth,r:radius[j]+.162+depth*.45})
  }
  pockets.sort((a,b)=>b.depth-a.depth)
  for(const {a,depth,r} of pockets){
   const span=Math.min(.969,(depth-.27)*.526),w=span*.727
   const opening=Array.from({length:16},(_,j)=>j*full/16)
   if(!opening.every(t=>{
    const u=span*Math.cos(t),v=r+w*Math.sin(t),d=Math.hypot(u,v),b=a+Math.atan2(u,v)
    return d+.092<at(rim,b)&&d>at(radius,b)+.236&&space(b,d,.091)
   })||!room(a,r,span))continue
   const m=station(a,r)
   g.pond=a
   const edge=(t,l=1)=>{
    const s=(1+.141*Math.cos(t*3+2)-.084*Math.sin(t*2))*l
    return [span*Math.cos(t)*s,w*Math.sin(t)*s]
   }
   for(let j=0;j<16;j++){
    const t=opening[j],u=opening[(j+1)%16]
    const [x,z]=edge(t)
    const plot=(v,l,y)=>{const [x,z]=edge(v,l);return xyz(Math.cos(a)*x+Math.sin(a)*(r+z),Math.cos(a)*(r+z)-Math.sin(a)*x,y)}
    const ice=tile.c.snow,water=.078
    // Tag water in the existing bed, sharing a radial depth for shading
    // with the grass exclusion and the physical surface sample.
    ponds.push(P.length)
    tri(polar(a,r,water),plot(u,.69,water),plot(t,.69,water),ice?'#a6c8d8':'#327e87')
    quad(plot(u,.69,water),plot(u,1,.064),plot(t,1,.064),plot(t,.69,water),ice?'#cee4ec':'#528e7f')
    // The stones follow the irregular bank, with an opening for the jetty.
    // One placement drives both the mineral mesh and the contact ellipse.
    const wide=.078+.064*hash(j+378),thick=wide*(.624+.274*hash(j+77))
    const turn=-Math.atan2(w*Math.cos(t),-span*Math.sin(t))+.49*(hash(j+38)-.5)
    const rear=z<0&&Math.abs(x)<.183+wide
    if(!rear){
     const y=.011+.015*hash(j+44),height=wide*(.501+.452*hash(j+61))
     const rock=shape(m,['#aea389','#a19987','#7e8379','#8e8276'][j%4],x,y,z,wide,height,thick,j%3?schist:flint)
     rock.rotation.y=turn
     rock.userData.bankStone=true
     glow(m,x,z,wide*2.86,false,.017)
    }
    if(!rear&&j%3===1)flowers(m,x*1.146,.003+z*1.146,.079,j+family,j*7)
    if(!rear&&j%4===0)shrub(m,x*1.149,z*1.17,.103,.169,.103,j+22)
    if(!tile.c.snow&&[2,6,11,13].includes(j)){
     const pad=Math.min(.046,StreetUnits.local(.21)/size)*(.885+.216*hash(j+4))
     const bud=shape(m,'#fffdf8',x*.528,water-.069,z*.493,pad,pad*size/rise,pad,aquatic('lily'))
     bud.rotation.y=4*j
    }
   }
   // The decking hides the edge of the rock rim behind the last plank.
   const deck=r-w*.724
   spur(a,at(radius,a)+.127,deck,true)
   g.jetty=deck-.068
   for(let j=0;j<(handheld?4:8);j++){
    const t=opening[(j+2)%16]
    const [x,z]=edge(t,.916)
    const h=Math.min((.127+.087*hash(j+33))*rise,StreetUnits.local(1.44))
    const tuft=shape(m,tile.c.snow?'#dfbb95':'#fcffda',x,.001,z,.519*h/size,h/rise,.519*h/size,aquatic('reed'))
    tuft.rotation.y=t+3.21*j
   }
   break
  }
  g.bower=false
  for(let j=0;j<24;j++){
   const a=((j+family)*.381966%1)*full,h=at(radius,a),r=h+.65
   if(r+.429>at(rim,a)||r<1.55||!space(a,r,.421))continue
   if(Math.abs(at(radius,a+.18)-at(radius,a-.18))>.16)continue
   if(used.some(([x,z,w])=>segPointDist(Math.sin(a)*(h+.15),Math.cos(a)*(h+.15),Math.sin(a)*r,Math.cos(a)*r,x,z)<w+.184))continue
   if(room(a,r,.419)){bower(a,r);g.bower=true;break}
  }
  // In a long side wing, lay an additional terrace under a flowering
  // tree, with curved beds hugging a gravel spur. Keep its approach clear.
  g.terrace=null
  for(const {a,depth} of pockets){
   if(depth<1.96)break
   const h=at(radius,a),r=h+Math.min(2.5,depth*.637)
   const si=Math.sin(a),co=Math.cos(a),reach=.735
   if(!space(a,r,.423)||r+reach>at(rim,a))continue
   const occupied=used.some(([x,z,w])=>Math.hypot(si*r-x,co*r-z)<reach+w ||
    segPointDist(si*(h+.14),co*(h+.14),si*r,co*r,x,z)<w+.202)
   if(occupied)continue
   let ok=true
   for(let i=0;i<16&&ok;i++){
    const x=Math.sin(i*full/16)*reach,z=r+Math.cos(i*full/16)*reach
    const theta=a+Math.atan2(x,z),b=Math.hypot(x,z)
    if(!space(theta,b,.038)||b<at(radius,theta)+.203||b>at(rim,theta)-.044)ok=false
   }
   if(!ok)continue
   used.push([r*si,r*co,reach])
   g.terrace=a
   spur(a,h+.122,r-.26,false)
   const m=station(a,r)
   shape(m,grout,0,.011,0,.816,.028,.767,cyl)
   shape(m,sand,0,.026,0,.757,.013,.723,cyl)
   seat(a,r+.105,.0085)
   g.seats.push({a,r:r+.105,extra:.0085})
   for(const side of [-1,1]){
    const sideView=(x,z,y)=>xyz((r+z)*si+x*co,(r+z)*co-x*si,y)
    const petal=(q,s,y)=>sideView(side*s*Math.sin(q),s*Math.cos(q),y)
    const count=handheld?7:11
    for(let i=0;i<count;i++){
     const t=i*2.53/count,b=t+2.53/count
     quad(petal(t,.414,.081),petal(t,.684,.081),petal(b,.684,.081),petal(b,.414,.081),'#487538')
     quad(petal(t,.651,.086),petal(t,.694,.086),petal(b,.694,.086),petal(b,.651,.086),'#d6b789')
     const angle=t+1.20/count
     const x=side*.531*Math.sin(angle),z=.531*Math.cos(angle)
     shrub(m,x,z,.128,.148,.119,i+side*18+.2)
     if(i%3===1)azalea(m,x,z,.199,family+(side>0?1:0))
    }
   }
   const trunk=.419
   obstacle(a,r+trunk,0,.071,'tree')
   glow(m,.008,trunk,.662)
   shape(m,'#75442c',0,.354,trunk,.073,.732,.069,cyl)
   for(const s of [-1,1])shape(m,'#8c5735',s*.121,.537,trunk,.037,.481,.035,cyl).rotation.z=-s*.644
   const rose=(botany||style===0)
   leafyCrown(m,0,.84,trunk,.412,a,rose?'#c35372':'#477631',rose?'#ffaec1':'#9add69')
   for(let i=0;i<9;i++)shape(m,rose?'#ffbdc2':'#ded583',hash(i+32)*.624-.312,.037,hash(i+68)*.432-.171,.027,.006,.025,sphere)
   light(a-.35/r,r-.05)
   break
  }
  // Plant low, curved drifts in the rest of the meadow, leaving room for
  // open play. They follow the slope of the outer edge rather than a grid.
  for(let i=0,planted=0;i<57&&planted<(handheld?2:5);i++){
   if(!pockets.length)break
   const {a,depth}=pockets[(i*11+family)%pockets.length]
   const r=at(radius,a)+.38+hash(i+790)*(depth-.61),s=.291+.151*hash(i+757)
   if(depth<1.44||r-s<at(radius,a)+.244||!room(a,r,s))continue
   const m=station(a,r)
   m.rotation.y+=.58*hash(i+345)
   glow(m,0,0,2.04*s,false,.005)
   const n=handheld?5:8
   for(let j=0;j<n;j++){
    const q=3.95*j/n,x=.72*s*Math.cos(q),z=.43*s*Math.sin(q)
    shrub(m,x,z,.134,.134,.117,j+planted*42+.3)
    if(j%3===1)azalea(m,x,z,.166+hash(i*7+j)*.047,family+planted)
   }
   shrub(m,.025,-.068,s*.43,.309,s*.497,planted+21)
   planted++
  }
  // Narrow paving stones lead through the inner lawn up to a front door.
  if(radius[0]>.84){
   const run=radius[0]-.746,n=Math.max(1,Math.ceil(run/.112))
   for(let i=0;i<n;i++)onAxis(.574+i*run/n,.091,run/n-.011,i%2?sand:'#e6c097',.225+.018*Math.sin(i))
  }
  for(let i=0;i<18;i++){
   const a=full*i/18,r=at(radius,a)
   if(!i||r-at(g.detour,a)<1.173)continue
   const m=station(a,.655)
   if(i%3===2)flowers(m,0,0,.09,family+i,i*4)
   else shrub(m,0,0,.119,.142,.104,i+.1)
  }
  // Shape an inner border to suit the largest open lawn. Leave the
  // foreground and the swept space for the two walking lanes open.
  let best=null,span=botany?.79:.62
  for(let j=0;j<N;j+=3){
   const a=j*da
   if(Math.abs(Math.PI-a)>Math.PI-1.04)continue
   let depth=Infinity
   for(let k=-5;k<=5;k++){const v=a+span*k/5;depth=Math.min(depth,at(radius,v)-at(g.detour,v))}
   if(depth>1.552&&(!best||depth>best.depth))best={a,depth}
  }
  if(best){
   const n=handheld?9:14,curve=i=>{
    const v=2*i/n-1
    const a=best.a+span*v,edge=at(radius,a)-at(g.detour,a)-.398
    const r=.916+(edge-.916)*(.51+.21*Math.cos(4.5*v+family))
    return {a,r,w:.033+Math.min(.164,(best.depth-1.49)*.43)*(1-v*v)}
   }
   for(let j=0;j<n;j++){
    const p=curve(j),q=curve(j+1)
    const arc=(t,s,h)=>polar(t.a,t.r+t.w*s,h)
    quad(arc(p,-1,.079),arc(p,1,.079),arc(q,1,.079),arc(q,-1,.079),'#655439')
    for(const side of [-1,1])quad(arc(p,side*1.09,.085),arc(p,side,.085),arc(q,side,.085),arc(q,side*1.09,.085),side>0?'#9f7e54':'#d6b687')
    const {a,r,w}=curve(j+.5),m=station(a,r,.083)
    if(j%3===1){
     shrub(m,0,0,.139,.269,.121,j+94)
    }else{
     const q=w*.97
     shrub(m,0,0,.128,.156,q,j+12)
     if(j%3===0)azalea(m,0,0,.151+.024*hash(328+j),family+1)
    }
   }
  }
  const surplus=Math.max(0,g.area-10)
  const trees=(botany?12:park?10:8)+Math.min(handheld?3:8,Math.floor(surplus*.74))
  // Staggered drifts and an orchard edge remove the bare strip between
  // the curving walk and the ends of broad, irregular parcels.
  for(let n=0;n<Math.min(handheld?5:11,Math.ceil(g.area*.51));n++){
   const a=(.14+hash(134+n)*.72)*full
   const path=at(radius,a),r=path+.458+(at(rim,a)-path-.721)*hash(n+56)
   if(r<path+.45||!room(a,r,.21))continue
   const m=station(a,r)
   m.rotation.y+=.84*(hash(n+91)-.5)
   for(let j=-1;j<=1;j++){
    const y=hash(59+n+j)
    shrub(m,j*.114,y*.113-.071,.126,.144+y*.089,.113,n*5+j+7)
   }
   for(const j of [-1,1])azalea(m,.109*j,-.035,.188+.075*hash(105+n+j),family+n)
  }
  for(let i=0;i<trees*2;i++){
   const a=full*((i%trees+.51+.23*hash(i)+(i>=trees?.45:0))/trees)
   const edge=at(rim,a),path=at(radius,a)
   const r=Math.max(path+.418,edge-.267-(i>=trees?.434:.074)*hash(i+749))
   if(edge-r<.228||!room(a,r,.246))continue
   const back=1-.35*Math.max(0,Math.cos(a))
   grove(a,r,(.716+hash(i+78)*.486)*back,i)
  }
  for(let i=0;i<(l===1?5:7);i++){
   const a=full*((i+.5)/(l===1?5:7)),r=at(radius,a)+.296
   if(room(a,r,.074))light(a,r)
  }
  // Ribbon borders are low at the front; no crown covers a doorway.
  for(let j=0;j<N;j+=handheld?4:3){
   const a=da*j,inner=radius[j]-.289
   if(j&&inner>.671&&Math.abs(g.detour[j]-.289)>.227&&space(a,inner,.085)){
    const m=station(a,inner,.078)
    if(j%4===0||botany)flowers(m,0,0,.104,(family+Math.floor(j/15))%4,j)
    else shrub(m,0,0,.122,.163,.101,a+87)
   }
   const outer=radius[j]+.302+hash(j+270)*.075
   if(!room(a,outer,.121))continue
   const m=station(a,outer)
   if(j%4===0)shrub(m,0,0,.132,.259,.13,a)
   else flowers(m,0,0,.128,family+Math.floor(j/11)+1,j)
  }
  for(let j=1;j<40;j++){
   const a=j*da*2,r=rim[j*2]-.166
   if(r-radius[j*2]<.344||!room(a,r,.144))continue
   const m=station(a,r)
   shrub(m,0,0,.172,.228,.148,a+123)
   if(j%3===0)flowers(m,.06,-.081,.107,family+j,j)
   if(j%3===1&&j>3)shrub(m,-.081,.045,.109,.1,.107,j/3+47)
  }
  // Stone gate piers and a timber rose arbour above walking clearance.
  if(exit-front>.178){
   const gate=group(p,0,.068,exit-.095)
   glow(gate,0,-.074,1.035,true,.052)
   for(const s of [-1,1]){
    obstacle(0,exit-.095,s*.219,.066)
    shape(gate,'#f3d6ae',s*.219,.089,0,.113,.178,.109)
    shape(gate,iron,s*.219,.186,0,.13,.031,.132)
    if(park||botany)shape(gate,cedar,s*.219,.357,0,.053,.342,.047)
    else shape(gate,'#ffd089',s*.219,.237,0,.043,.047,.043,sphere)
   }
   if(park||botany){
    for(const sign of [-1,1])shape(gate,cedar,0,.528,.064*sign,.615,.041,.032)
    for(let j=0;j<7;j++){
     shape(gate,iron,(j-3)*.083,.567,0,.028,.036,.211)
     if((j+id)%3)flowers(group(gate,0,.555,0),.083*(j-3),0,.071,family,j)
    }
   }
  }
  // Keep a park's theme stable if parcels are reassigned or neighbours
  // are rebuilt. Nearby addresses take different pieces of the palette.
  const form=k===6?square(tile.c.id,id):null
  return {commons:true,variant:'garden',form}
 }
 function finish(d,m){
  if(!d.parkBeds)return
  const ground=mesh(m,d.parkBeds.P,d.parkBeds.C,true)
  const layer=new Float32Array(d.parkBeds.P.length)
  for(const start of d.parkBeds.ponds){
   let j=start
   for(const r of [0,.69,.69,.69,1,1,1,.69,.69]){
    layer[j++]=r;layer[j++]=d.c.snow?1:0;layer[j++]=7
   }
  }
  ground.geometry.setAttribute('street',new T.BufferAttribute(layer,3))
  groundDetail(ground.material,!!d.c?.snow)
  d.parkSurface=ground.geometry
  if(typeof StreetLamps!=='undefined'&&typeof StreetPlay!=='undefined')StreetLamps.lit(ground.material,true)
  d.parkBeds=null
 }
 // Choose an actual destination, not a speed on a circle. One visitor
 // reserves a bench until they stand, including the step off the path.
 function activity(g,p,slot,paired,a){
  const id=paired?p.meetSlot:slot
  const nth=p.parkTrip?.garden===g?p.parkTrip.nth+1:0
  const talk=nth===0&&(paired||slot<2)
  const seed=(p.serial??slot)+slot*7+nth*5
  const trip=p.parkTrip={garden:g,nth,kind:'look'}
  const circle=r=>((r%full)+full)%full
  p.benchUntil=0
  if(talk){
   // One friend sits, the other keeps the walking lane clear beside them.
   const pair=Math.floor(id/2)
   const bench=paired&&g.meetings&&(g.meetings.get(pair)||g.seats.find(s=>
    !s.player&&s.r*g.size>.62&&(!s.guest||s.until<simTime)&&![...g.meetings.values()].includes(s)))
   if(bench&&!bench.player&&(!bench.guest||bench.until<simTime||id%2&&bench.guest.parkTrip?.friend===bench)){
    g.meetings.set(pair,bench)
    trip.kind='talk';trip.friend=bench;trip.stay=9.2
    trip.to=bench.a
    if(!(id%2)){trip.seat=bench;bench.guest=p}
    else trip.to=circle(bench.a+StreetUnits.local(1.61)/(bench.r*g.size))
    return trip
   }
   const mid=paired?(-.89+Math.floor(id/2)*2.98):.785
   trip.kind='talk'
   trip.to=circle(mid+((id&1)?1:-1)*.083/Math.max(.36,at(g.radius,mid)*g.size))
   trip.stay=(paired?6.7:4.8)-.97*(id&1)
   return trip
  }
  if(!p.child&&(slot===2||slot===7||p.serial%9===5)){
   trip.dog=true;trip.kind='walk';trip.to=circle(a+2.14+(seed%3)*.61)
   trip.stay=2.3
   return trip
  }
  // Pick the next free seat along the walk. Keep the reservation local
  // to this park, so rebuilding a district cannot leave a ghost occupant.
  let arc=Infinity
  const water=g.jetty&&nth%3===2&&circle(g.pond-a)>.89
  if(!water)for(const seat of g.seats||[]){
   if(seat.player||seat.guest&&seat.guest!==p&&seat.until>simTime)continue
   const ahead=circle(seat.a-a)
   if(nth&&(ahead<.73||ahead>3.56))continue
   if(ahead<arc){arc=ahead;trip.seat=seat}
  }
  if(trip.seat){
   trip.seat.guest=p
   trip.kind='sit';trip.to=trip.seat.a
   trip.leisure=['paper','journal','seed','paper','sketch','phone'][(slot+nth+1)%6]
   trip.stay=11+(seed%7)
  }else{
   // Stops alternate between the pond, flower beds and the pavilion.
   const next=nth?a+1.21+.27*(seed%6):.464+(slot*2.43)%(full-.91)
   trip.to=circle(next)
   if(trip.to<.389||trip.to>full-.39)trip.to=.519+.312*(seed%3)
   if(water){trip.to=g.pond;trip.jetty=g.jetty}
   trip.stay=4.6+seed%5
   if(!water&&slot%3===0){trip.leisure='seed';trip.stay+=3.4}
   else if(water||slot%5===1)trip.leisure='photo'
  }
  return trip
 }
 function release(p){
  const seat=p.parkTrip?.seat
  if(seat?.guest===p)seat.guest=null
  p.parkTrip=null;p.benchUntil=0;p.leisure=null;p.pet=null;p.dogPosition=null
 }
 function visit(d,lot,p,slot,paired,visible){
  const g=layout(d,lot),gate=point(d,lot,0)
  let base=visible?parkAngle(g.c,gate,p.v):0
  let trip=p.parkTrip
  if(trip?.garden!==g||trip.seat&&trip.seat.guest!==p)trip=activity(g,p,slot,paired,base)
  if(!visible)base=trip.to
  if(p.benchUntil&&simTime>p.benchUntil&&!(p.sit>.02)){
   if(trip.seat)trip.seat.guest=null
   trip=activity(g,p,slot,false,base)
  }
  const {seat,to,kind}=trip
  if(seat)seat.until=simTime+1.2
  const radius=at(g.radius,base)*g.size
  let ahead=(to-base+full*4)%full
  if(ahead>full-.104/radius)ahead-=full
  const remaining=Math.abs(ahead)*radius
  const a=base+Math.max(-.063,Math.min(.073,ahead*radius))/radius
  const side=1-smooth(.015,.209,remaining)
  const lane=Math.min(.075,g.size*.108)
  const edge=seat?(seat.r-at(g.radius,to))*g.size-StreetUnits.local(.14):trip.friend?
   (trip.friend.r-at(g.radius,to))*g.size-StreetUnits.local(1.91):trip.jetty?(trip.jetty-at(g.radius,to))*g.size:lane
  const bypass=trip.dog||slot%3===0
  const track=x=>bypass?Math.max(lane,(g.detour?at(g.detour,x):0)*g.size):lane
  const v=point(d,lot,a,blend(-track(a),edge,side))
  const stopped=remaining<.016&&(!visible||p.v.distanceToSquared(v)<.00027)
  if(stopped&&!p.benchUntil)p.benchUntil=simTime+trip.stay
  const chat=kind==='talk'
  const dir=stopped&&!chat?g.c.clone().sub(v).setY(0).normalize():
    point(d,lot,a+(stopped&&(paired?p.meetSlot:slot)%2?-.025:.025),blend(-lane,edge,side)).sub(v).normalize()
  if(stopped&&trip.friend){
   const radial=trip.friend.a+g.yaw
   const sign=seat?1:-1
   dir.set(sign*(.64*Math.cos(radial)-.77*Math.sin(radial)),0,sign*(-.64*Math.sin(radial)-.77*Math.cos(radial)))
  }else if(stopped&&!chat&&!seat&&!trip.dog)dir.negate()
  if(stopped&&trip.dog&&p.dogPosition){
   const target=p.dogPosition.clone().sub(v).setY(0)
   if(target.lengthSq()>.0001)dir.copy(target.normalize())
  }
  if(!stopped&&bypass)dir.copy(point(d,lot,a+.026,blend(-track(a+.026),edge,side))).sub(v).normalize()
  p.stroll=a||.0001
  const settled=stopped&&seat&&simTime<p.benchUntil-.63
  p.leisure=stopped&&!chat&&!trip.dog&&simTime<p.benchUntil-.53?trip.leisure:null
  p.status=trip.dog?'Выгуливает собаку':!stopped?'Гуляет по аллее':chat?'Беседует в парке':seat?'Сидит на скамейке':g.pond===to?'Смотрит на пруд':'Любуется цветами'
  if(p.leisure)p.status=({seed:'Кормит голубей',paper:'Читает газету',journal:'Листает журнал',phone:'Пишет друзьям',photo:'Фотографирует парк',sketch:'Рисует в альбоме'})[p.leisure]
  return {v,tx:dir.x,tz:dir.z,rest:settled?StreetUnits.local(.46)+g.rise*(seat.extra||0):0}
 }
 function leave(d,p,from,walkers){
  const lot=d.lots[from],g=layout(d,lot),gate=point(d,lot,0)
  if(p.sit>.02){p.status='Встаёт со скамейки';return p.v.clone()}
  release(p)
  const base=parkAngle(g.c,gate,p.v),r=at(g.radius,base)*g.size
  const remaining=base>0&&base*r>.079&&p.exitPark==null?full-base:-base
  const dist=p.v.distanceTo(gate)
  const next=remaining*r>.34&&p.exitPark==null||walkers.request(p,from,dist)
  if(next&&dist<.047){p.stroll=0;p.benchUntil=0;return null}
  const ahead=next?remaining:Math.max(0,remaining-.136/r)
  const a=base+Math.min(.084/r,ahead)
  const side=-Math.min(.074,g.size*.108)*smooth(.058,.18,remaining*r)
  p.stroll=a||.0001
  p.status='Идёт к выходу'
  return point(d,lot,a,side)
 }
 // A dog has its own velocity, stride and nose. Update outside camera
 // culling so turning the camera cannot restart a gait or snap the lead.
 function pacePet(d,p,tx,tz,walking,dt){
  const t=simTime,unit=StreetUnits.local(1),phase=(p.serial??1)*.879
  const pet=p.pet??={yaw:Math.atan2(tx,tz),speed:0,travel:0,linger:0,vx:0,vz:0}
  const root=p.v,lead=p.dogPosition??=V()
  const move=walking?1:0
  const span=(.657+.133*Math.sin(phase+t*.93))*unit
  const reach=(.619+.183*Math.sin(phase+t*1.06)+move*.28)*unit
  const x=root.x+tx*reach+tz*span,z=root.z+tz*reach-tx*span
  if(!pet.seen||t-pet.seen>.5||Math.hypot(x-lead.x,z-lead.z)>unit*3.12){
   lead.set(x,root.y,z);pet.yaw=Math.atan2(tx,tz);pet.vx=pet.vz=pet.speed=pet.travel=0
  }
  pet.seen=t
  if(dt<=0)return
  pet.linger=walking?0:pet.linger+dt
  const oldX=lead.x,oldZ=lead.z
  const range=Math.hypot(root.x-oldX,root.z-oldZ)/unit
  const pause=!walking&&pet.linger>.28
  const steer=1-Math.exp(-dt*8.08)
  const dx=x-oldX,dz=z-oldZ,dist=Math.hypot(dx,dz)
  const speed=pause?0:Math.min(3.37*unit,Math.max(0,dist-unit*.046)*6.3)
  pet.vx+=(speed*dx/Math.max(.00001,dist)-pet.vx)*steer
  pet.vz+=(speed*dz/Math.max(.00001,dist)-pet.vz)*steer
  lead.x+=pet.vx*dt;lead.z+=pet.vz*dt
  function separate(o,r){
   const a=lead.x-o.x,b=lead.z-o.z,L=Math.hypot(a,b)
   if(L>=r||L<.00001)return
   const shift=Math.min(unit*dt*2.54,r-L)/L
   lead.x+=a*shift;lead.z+=b*shift
  }
  separate(root,unit*.604)
  for(const o of d.parkObstacles||[])separate(o,o.r+unit*.208)
  for(const o of d.streetTrunks||[])separate(o,o.r+unit*.221)
  for(const q of d.fleet.people)if(q!==p&&q.visible&&q.parkTrip){
   separate(q.v,unit*.446)
   if(q.parkTrip.dog&&q.dogPosition)separate(q.dogPosition,unit*.571)
  }
  const visitor=StreetPlay.state
  if(visitor?.d===d&&visitor.ready&&!visitor.driving&&!Rooms.active)separate(visitor.rest?.b||visitor.player,unit*.593)
  const limit=unit*1.51,chain=Math.hypot(lead.x-root.x,lead.z-root.z)
  if(chain>limit){
   lead.x=root.x+(lead.x-root.x)*limit/chain
   lead.z=root.z+(lead.z-root.z)*limit/chain
  }
  const ax=lead.x-oldX,az=lead.z-oldZ,moved=Math.hypot(ax,az)/unit
  pet.speed+=(Math.min(3.74,moved/dt)-pet.speed)*(1-Math.exp(-dt*13))
  pet.travel+=Math.min(3.84*dt,moved)
  lead.y+=(root.y-lead.y)*Math.min(1,dt*16)
  const desired=pet.speed>.148&&moved>.0004?Math.atan2(ax,az):pause&&range>1.31?Math.atan2(-tx,-tz):pet.yaw
  const turn=desired-pet.yaw
  pet.yaw+=Math.max(-4.18*dt,Math.min(4.18*dt,Math.atan2(Math.sin(turn),Math.cos(turn))))
  pet.sniff=smooth(.18,.65,pet.linger)*(1-smooth(0,.641,pet.speed))
  if(pet.sniff>.52)p.status='Ждёт, пока собака обнюхает траву'
 }
 const leashQ=new T.Quaternion(),jointA=V(),jointB=V(),jointC=V()
 function companion(avatar,p,tx,tz,walking,hand){
  const pet=p.pet,root=p.dogPosition
  if(!pet||!root)return
  const pack=avatar.pack??=Apron.crowd(avatar.parent,'park dogs',420,640,true)
  const {part,kit,base}=pack
  if(kit[0].count>398||kit[1].count>601)return
  const t=simTime,mode=(p.serial||0)%4,scale=[.89,.764,1.02,.811][mode]
  const unit=StreetUnits.local(scale),fur=['#b96c38','#49352d','#d5a160','#625a55'][mode]
  const mask=['#733e28','#201d21','#8a5434','#34323a'][mode],cream=mode===1?'#d4a369':'#f9e7c6'
  const dark='#201e23',gait=pet.travel/(scale*.833),stride=smooth(.04,.735,pet.speed)
  const bob=.014*stride*Math.sin(gait*Math.PI*4),sniff=(pet.sniff||0)*(.924+.076*Math.cos(t*5))
  const coat=(c,x,y,z,a,b,d,turn=0)=>part(c,x,y,z,a,b,d,turn,1)
  base.makeRotationY(pet.yaw).scale(jointA.setScalar(unit)).setPosition(root)
  coat(fur,0,.414+bob,0,.129,.151,.316)
  coat(cream,0,.401+bob,.166,.119,.156,.148)
  coat(mask,0,.492+bob,-.058,.117,.085,.242)
  // Offset the fore and rear pair in a walk, then pair diagonals at trot.
  for(const foot of [-1,1])for(const front of [-1,1]){
   const f=(gait+(foot>0?.5:0)+(front<0?.5-.199*(1-smooth(1,1.82,pet.speed)):0))%1
   const swing=smooth(.46,1,f)
   const lift=.083*Math.sin(swing*Math.PI)*stride
   const shift=(f<.46?.19-f*.826:-.19+.38*swing)*stride
   const z=front*.194,x=foot*.083
   const k=.29+.623*swing
   const knee=shift*.46-front*.049-.036*stride*Math.sin(k*pi)
   const y=.192+.528*lift
   const segment=(a,b,c,h,r,tint)=>coat(tint,x,(a+c)/2,z+(b+h)/2,r,.5*Math.hypot(a-c,b-h)+.029,r*1.074,Math.atan2(b-h,a-c))
   segment(.419+bob,0,y,knee,.054,fur)
   segment(y,knee,.048+lift,shift,.033,front>0?cream:fur)
   coat(cream,x,.034+lift,z+shift+.022,.044,.033,.069,-.138*stride)
  }
  const head=.608+bob-.349*sniff,ahead=.313+.116*sniff
  const neck=jointA.set(0,head-.034,ahead-.046)
  const collar=jointC.set(0,.465+bob,.178).lerp(neck,.62).applyMatrix4(base)
  coat(fur,0,(head+.422+bob)*.5,(ahead+.11)*.5,.097,.102,.186,-Math.atan2(.455+bob-head,ahead-.107))
  coat(p.look.coat,0,(.465+bob)*.38+(head-.034)*.62,.178*.38+(ahead-.046)*.62,.108,.027,.11,.29-sniff*1.37)
  coat(fur,0,head,ahead,.117,.117,.128)
  coat(cream,0,head-.038-.032*sniff,ahead+.117,.077,.054,.108,.174+.269*sniff)
  coat(dark,0,head-.024-.082*sniff,ahead+.201,.042,.032,.028)
  if(walking)coat('#c56961',0,head-.093,ahead+.173,.032,.046,.016,.26)
  for(const j of [-1,1]){
   coat(mask,j*.046,head+.023,ahead+.098,.039,.041,.024)
   coat(dark,j*.048,head+.024,ahead+.118,.016,.019,.012)
   coat('#fff6cf',j*.049,head+.032,ahead+.126,.006,.006,.007)
   const pricked=mode===1||mode===2
   coat(mask,j*.102,head+(pricked?.091:-.006),ahead-.049,.041,.089,.061,.19*Math.sin(16*gait)+.143)
   if(pricked)coat(fur,j*.104,head+.144,ahead-.064,.024,.057,.039,.074)
  }
  const wag=Math.sin(t*(sniff?4.3:6.48)+p.serial)*.118
  for(let i=1;i<=5;i++)coat(i===5?cream:fur,wag*i*i/25,.429+.036*i-.059*sniff,-.268-.049*i,.034,.051,.041,-.842)
  // The line bends under its own weight. Endpoints are the current
  // positions of the hand and collar, even on the first step of a turn.
  const sag=Math.min(.021,.003+.288*Math.max(0,StreetUnits.local(1.609)-collar.distanceTo(hand)))
  const prev=jointA.copy(hand)
  for(let i=1;i<=6;i++){
   const u=i/6,here=jointB.copy(hand).lerp(collar,u)
   here.y-=4*u*(1-u)*sag
   const len=here.distanceTo(prev)
   const axis=here.sub(prev).normalize()
   base.makeRotationFromQuaternion(leashQ.setFromUnitVectors(up,axis)).setPosition(
    prev.x+axis.x*len*.5,prev.y+axis.y*len*.5,prev.z+axis.z*len*.5)
   part(i===1?'#4d3124':'#914b2d',0,0,0,.00165,len+.0008,.00165)
   prev.addScaledVector(axis,len)
  }
 }
 return {layout,at,point,build,finish,visit,leave,release,stages,companion,pacePet}
})()
