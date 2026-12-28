// Cold-region art uses district-local batches. The shared plan cache, summer
// towns, pedestrian navigation and building collision hulls stay immutable.
const SnowWorld=(()=>{
 const ice='#dfeaf6',white='#f3f7ff',shade='#b1c8df',firColor='#28514c'
 let spruce,birch,flakeLayer,fallTime=0
 const invert=new T.Matrix4()
 const dark='#253841',frost=new T.Color(ice)
 function forestModel(hardwood=false){
  if(hardwood&&birch)return birch
  if(!hardwood&&spruce)return spruce
  // Carbon-brown birch twigs, dense spruce undersides, soft broken snow
  // over the outer branch pads. The whole crown is a single instance.
  const P=[],C=[],I=[],H=(a,b)=>stoneHash(a,b,hardwood?73:89)
  function pt(x,y,z,c,m=1){
   const q=new T.Color(c)
   P.push(x,y,z);C.push(q.r*m,q.g*m,q.b*m)
   return P.length/3-1
  }
  function stick(a,b,w,r,c,n=4){
   const axis=b.clone().sub(a).normalize(),ex=V(.5,.4,.71).cross(axis).normalize(),ez=axis.clone().cross(ex),off=P.length/3
   for(let i=0;i<n;i++){
    const ang=i*2*Math.PI/n
    const x=ex.clone().multiplyScalar(Math.cos(ang)).addScaledVector(ez,Math.sin(ang))
    pt(...a.clone().addScaledVector(x,w).toArray(),c,.78+.19*H(i,4));pt(...b.clone().addScaledVector(x,r).toArray(),c)
   }
   for(let i=0;i<n;i++){
    const j=off+2*i,k=off+(2*i+2)%(2*n)
    I.push(j,k,k+1,j,k+1,j+1)
   }
  }
  if(hardwood){
   const bark='#b6b1a5'
   stick(V(0,-.035,0),V(.024,.88,.016),.039,.007,bark,7)
   for(let j=0;j<7;j++){
    const y=.084+.101*j,w=.038-.0039*j
    stick(V(y*.026,y,0),V(y*.026,y+.012,y*.026),w+.002,w,'#4a4750')
   }
   for(let j=0;j<11;j++){
    const a=j*2.4,t=j/11,x=Math.sin(a),z=Math.cos(a),root=V(.014,.31+.52*t,.008)
    const knee=root.clone().add(V(x*(.107-.06*t),.063,z*(.107-.06*t)))
    const tip=knee.clone().add(V(x*(.176-.117*t),.116+H(j,3)*.17,z*(.176-.117*t)))
    stick(root,knee,.015-.008*t,.011-.006*t,'#716660')
    stick(knee,tip,.011-.006*t,.0016,'#514344')
    stick(root.clone().add(V(0,.013,0)),knee.clone().add(V(0,.01,0)),.009,.006,white,3)
    for(let k=0;k<3;k++){
     const start=knee.clone().lerp(tip,.21*k),yaw=a+(k%2?1:-1)*(.59+H(j,k))
     const fork=start.clone().add(V(.11*Math.sin(yaw),.092+.051*H(j,k+7),.114*Math.cos(yaw)))
     stick(start,fork,.006-.002*t,.001,'#675655',3)
     stick(fork.clone().lerp(start,.37),fork.clone().add(V(-.055*z,.047,.055*x)),.003,.0006,'#795b50',3)
    }
   }
  }else{
   const deep='#183537',leaf='#31524d'
   stick(V(0,-.039,0),V(0,.86,0),.038,.012,'#5b4436',7)
   for(let j=0;j<7;j++){
    const q=j/7,y=.172+j*.119,width=.34*(1-.83*q)
    const n=11-j
    for(let k=0;k<n;k++){
     const a=j*.724+k*2*Math.PI/n,r=width*(.78+H(k,j)*.32),side=2.72/n
     const dir=(da,v,h,c,b)=>pt(r*v*Math.sin(a+da),y+h*(1-q*.52),r*v*Math.cos(a+da),c,b)
     const ry=.015+.04*H(j+7,k),tip=dir(.027,1,-.046+ry,leaf,.83)
     const left=dir(-side,.823,.012,deep),right=dir(side,.884,.014,deep)
     const stem=dir(0,.016,.304,leaf),mid=dir(0,.537,.145,leaf)
     I.push(stem,mid,left,mid,tip,left,stem,right,mid,right,tip,mid)
     const fade=.765+.17*q+.075*H(j,k)
     const S=dir(0,0,.325,white,fade),A=dir(-side*.94,.718,.071,shade,fade)
     const B=dir(side*.99,.728,.056,ice,fade),D=dir(.012,.564,.192,white,fade)
     const T0=dir(-.01,.919,.001+ry,ice,fade)
     I.push(S,D,A,A,D,T0,S,B,D,D,B,T0)
     // Pendulous tips create a ragged, shaded outline even from below.
     const fringe=dir(-side*.44,.78,-.014,shade,fade)
     I.push(A,T0,fringe)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setIndex(I);g.computeVertexNormals()
  g.name=hardwood?'берёза':'ель в снегу';g.userData.winter=true
  if(hardwood)birch=g;else spruce=g
  return g
 }
 function tree(p,x,z,h,phase){
  const hardwood=phase>4.88,r=hardwood?.85:.92+Math.sin(phase*7)*.113
  const stem=shape(p,'#ffffff',x,0,z,h*r,h,h*r,forestModel(hardwood))
  stem.rotation.y=phase
  const snow=shape(p,ice,x,.005*h,z,h*.317,h*.078,h*.36,sphere)
  snow.rotation.y=phase
 }
 // Ornamental beds at the university stay under snow. Food crops use glass.
 const winterBeds=new Map()
 function field(count){
  if(winterBeds.has(count))return winterBeds.get(count)
  const points=[],colors=[],half=count*.1
  const tones=[shade,'#cbd9e6',ice,white,'#866946','#ae906d','#c2a474'].map(t=>new T.Color(t))
  function tri(a,b,c,i){
   points.push(...a,...b,...c)
   const {r,g,b:blue}=tones[i]
   colors.push(r,g,blue,r,g,blue,r,g,blue)
  }
  let seed=173+count*23,prev=null
  const next=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let j=0;j<=count+2;j++){
   const edge=Math.min(j,count+2-j)
   const z=!edge?(j?half:-half):edge===1?(j===1?-half+.045:half-.045):(j-1)*.2-half
   const w=(.121+.012*next())*(!edge?.53:edge===1?.91:1)
   const h=edge?.059+.023*next():.009
   const rim=[[-w,-.023,z],[-w*.68,h*.69,z],[-.011,h,z],[w*.61,h*.82,z],[w,-.023,z]]
   if(prev)for(let i=0;i<4;i++){
    const tint=[0,2,3,1][i]
    tri(prev[i],rim[i],rim[i+1],tint)
    tri(prev[i],rim[i+1],prev[i+1],tint)
   }
   prev=rim
  }
  for(let i=0;i<count;i++){
   if(next()<.44)continue
   const x=next()*.095-.047,z=i*.2+.06+next()*.076-half
   for(let k=0;k<3;k++){
    const dx=.042*next()-.021,r=x+k*.015-.016,h=.09+.067*next()
    const tip=[r+dx,h,z+.012*k],a=[r-.005,.042,z],b=[r+.005,.038,z]
    tri(a,b,tip,4+k)
    tri([r,.044,z-.007],[r,.044,z+.007],tip,5)
   }
  }
  const m=new T.BufferGeometry()
  m.setAttribute('position',new T.Float32BufferAttribute(points,3))
  m.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  m.computeVertexNormals();m.userData.winterBed=true
  winterBeds.set(count,m)
  return m
 }
 // Greenhouses only use cells which survived the parcel and road survey.
 // Adjacent strips with a common pitch and ends share a bay. The gable,
 // door, glass and aluminium frames are batched across the district.
 let gable
 function cover(p,x,y,z,width,depth,tilt,rows,kind){
  const sx=p.scale.x*StreetUnits.metres,sy=p.scale.y*StreetUnits.metres
  const parent=group(p,x,y,z)
  parent.rotation.x=tilt
  parent.scale.set(1/sx,1/sy,1/sx)
  const w=width*sx*.5,d=depth*sx*.5,H=2.09+.064*w,rise=Math.min(1.09,w*.465)
  const slope=Math.atan2(rise,w),rafter=Math.hypot(w,rise),metal='#688882',edge='#afccc4'
  const b=(...v)=>shape(parent,...v)
  const glass=(x,y,z,w,h)=>b('#f4fffe',x,y,z,w,h,1,greenhousePane)
  const bars=Math.max(1,Math.round(2*d/2.52)),dx=Math.min(w*.63,.484)
  if(!gable){
   gable=new T.BufferGeometry()
   gable.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,0,1,0],3))
   gable.computeVertexNormals();gable.userData.cityEffect=greenhouseMat
  }
  for(const s of [-1,1]){
   glass(s*w,H*.5,0,d*2,H).rotation.y=s*Math.PI/2
   glass(s*w*.5,H+rise*.5,0,rafter,2*d).rotation.set(-Math.PI/2,0,-s*slope,'ZXY')
   glass(0,H*.5,s*d,w*2,H)
   b('#ffffff',0,H,s*d,w,rise,1,gable)
   b(metal,w*s,.025,0,.077,.405,2*d)
   b(edge,w*s,H,0,.086,.078,2*d+.033)
   b(white,w*s,H+.047,0,.136,.057,2*d+.04)
   b(metal,0,H,s*d,w*2,.062,.061)
   for(let j=0;j<=bars;j++){
    const u=(j/bars*2-1)*d
    b(metal,s*w,H*.5,u,.048,H+.087,.064)
    b(edge,s*w*.5,H+rise*.5,u,rafter+.038,.075,.063).rotation.z=-s*slope
   }
   for(const u of [-d,d])b(metal,s*dx,H*.5,u,.057,H,.06)
   if(w>1.64)b(edge,w*s*.68,H*.5,d,.043,H,.036)
  }
  b(edge,0,H+rise,0,.089,.092,2*d+.09)
  b(white,-.032,H+rise+.041,0,.158,.036,2*d+.09)
  b('#285951',0,1.915,d+.016,2*dx,.11,.083)
  b('#3a655c',0,.327,d+.016,2*dx,.456,.061)
  b('#b98954',dx-.1,1.03,d+.102,.069,.227,.063)
  b('#ffd089',0,H-.212,0,.099,.037,1.742*d)
  // Store actual local footprints before merging the batches. They are
  // shared with traffic collision and overhead cable routing.
  const yaw=p.rotation.y,v=p.plotOrigin||p.position,c=Math.cos(yaw),s=Math.sin(yaw)
  const q={x:v.x+p.scale.x*(c*x+s*z),z:v.z+p.scale.x*(c*z-s*x),ux:s,uz:c,
   w:width*p.scale.x*.5,h:depth*p.scale.z*.5,rows,kind,bay:2*w,top:H+rise}
  if(p.hothouses)p.hothouses.push(q)
 }
 function protect(p,side){
  cover(p,.523*side,.108,.55,.716,.709,0,3,'yard')
 }
 function shelter(p,plot){
  const groups=new Map()
  for(const row of plot){
   const key=Math.round(row.z*10)+'/'+row.n
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(row)
  }
  for(const group of groups.values()){
   for(let j=0;j<group.length;){
    const first=group[j]
    let end=j,sum=first.y,tilt=first.tilt
    while(end+1<group.length&&end-j<2){
     const next=group[end+1]
     if(next.x-group[end].x>.281||Math.abs(next.y-first.y)*p.scale.y>.019)break
     sum+=next.y;tilt+=next.tilt;end++
    }
    const n=end-j+1
    cover(p,(first.x+group[end].x)*.5,sum/n,first.z,.28*n,first.n*.2,tilt/n,n,'plot')
    j=end+1
   }
  }
 }
 function cabin(p,c,l,i,v,wall,oak,accent,tone){
  const b=(...a)=>shape(p,...a),low=l===1,eave=low?.815:1.434
  const pitch=[.503,.607,.552,.669][tone],top=eave+.85*Math.tan(pitch),width=.89,depth=1.562
  const beam='#523932',sash=['#793637','#28605d','#855037','#40536d'][tone]
  const off=.096/Math.cos(pitch)
  p.trimPlan.winter=true
  if(!low){
   b(wall,0,1.113,-.17,1.438,.632,1.17)
   for(const k of [-1,1]){
    glazing(p,k*.385,1.124,.419,.337,.347,0,k>0)
    glazing(p,k*.381,1.126,-.76,.31,.33,Math.PI,k<0)
    glazing(p,k*.724,1.126,-.182,.34,.353,k*Math.PI/2,true)
    b(beam,k*.385,1.12,.434,.018,.362,.014)
    b(oak,k*.385,1.12,.434,.358,.025,.018)
    b(ice,k*.385,.938,.447,.402,.035,.075)
    b(beam,k*.7,1.114,.423,.053,.612,.037)
    for(const d of [-1,1])b(sash,k*.385+d*.217,1.127,.445,.064,.405,.048)
   }
   b(beam,0,.814,-.17,1.59,.074,1.31)
   if(l>2){
    b(oak,0,.905,.562,1.443,.049,.321)
    for(let j=-5;j<=5;j++)b(sash,.13*j,1.016,.719,.029,.204,.033)
    b(beam,0,1.114,.719,1.44,.042,.07)
    b(white,0,1.141,.719,1.446,.022,.062)
   }
  }
  // Warm boarded walls and a ventilated ridge. Snow is a second, slightly
  // shorter roof shell, so the underside and exposed fascia stay timber.
  b(beam,0,eave,-.156,1.635,.064,1.413)
  Finishes.gable(p,wall,0,eave,-.757,.766,.831*Math.tan(pitch),1.175)
  const y=top-.426*Math.tan(pitch)+.028
  for(const k of [-1,1]){
   const slat=(col,dh,w,h,d,z=-.168)=>{b(col,k*.426,y+dh,z,w/Math.cos(pitch),h,d).rotation.z=-k*pitch}
   slat('#3e4650',0,width,.079,depth)
   slat(ice,off*.72,width-.002,.076,depth+.007)
   slat(white,off*1.02,width-.044,.032,depth-.006)
   slat(beam,-.012,width+.005,.088,.046,.606)
   slat(oak,-.026,width-.004,.025,.022,.639)
   b(sash,k*.85,eave+.036,-.158,.055,.079,1.573)
   b(ice,k*.854,eave+.607*off,-.158,.064,.052,1.526)
   glazing(p,k*.369,.473,-.762,.421,.333,Math.PI,k===1)
   b(beam,k*.553,.695,.445,.255,.036,.049)
   for(const d of [-1,1])b(sash,k*.449+d*.211,.459,.446,.05,.369,.027)
   b(white,k*.46,.285,.53,.399,.061,.117)
   for(let a=0;a<5;a++){
    const z=-.768+a*.305
    b(woodColor(a),k*.852,.13,z,.042,.109,.273)
    b(white,k*.852,.191,z,.055,.02,.277)
   }
   for(let j=0;j<(handheld?3:8);j++){
    const x=.85-.014*stoneHash(j,i,23),z=.595-j*.189,h=.045+.093*stoneHash(i,j,39)
    b('#bfdef4',k*x,eave-.009-h*.5,z,.013,h,.013,cone).rotation.z=Math.PI
   }
   const base=k*.684
   b(ice,base,.059,.688,.265,.079,.212,sphere)
   if(k>0&&i%3!==1){
    const h=.461+.186*stoneHash(i,41,51)
    b('#ffffff',.639,.065,.704,.56,h,.566,forestModel())
   }
   b(ice,k*.796,.055,-.38,.144,.121,.529,sphere)
   b(white,k*.935,.214,-.05,.043,.036,1.661)
  }
  function woodColor(a){return a%2?oak:'#8b5939'}
  b(white,0,top+.131,-.15,.147,.102,1.598)
  b(beam,0,(top+eave)/2,.438,.078,top-eave,.036)
  const wy=eave+.204
  glazing(p,0,wy,.469,.264,.19,0,true)
  b(beam,0,wy,.479,.016,.204,.018)
  for(const k of [-1,1])b(beam,0,wy+k*.104,.478,.3,.02,.057)
  b(white,0,wy-.082,.495,.318,.026,.076)
  // Real chimney mouth and a stack of split logs by the porch.
  const chimney=top+.106+(i%4)*.015
  b('#823d32',-.47,chimney-.232,-.52,.158,.462,.156)
  b('#a35a47',-.47,chimney-.074,-.52,.201,.092,.202)
  b(ice,-.47,chimney-.018,-.52,.208,.038,.21)
  b(dark,-.47,chimney+.008,-.52,.111,.031,.122)
  p.stoveFlue=V(-.47,chimney+.03,-.52)
  b(beam,-.526,.113,.744,.394,.044,.209)
  for(const x of [-.675,-.378])b(beam,x,.061,.745,.079,.093,.19)
  b(ice,-.541,.055,.813,.261,.055,.114,sphere)
  for(let a=0;a<2;a++)for(let j=0;j<5-a;j++){
   const x=-.53+(j-2+.5*a)*.071,h=.161+a*.059
   b('#754529',x,h,.75,.035,.175,.035,cyl).rotation.x=Math.PI/2
   b((j+a)%3?'#d8a26a':'#efc383',x,h,.841,.028,.009,.028,cyl).rotation.x=Math.PI/2
  }
  b(ice,-.525,.26,.739,.405,.041,.214)
  // Keep the moving door and the width of the accessible landing.
  b(oak,0,.659,.575,.54,.046,.328)
  b(white,0,.701,.587,.567,.058,.338).rotation.x=.12
  for(const k of [-1,1]){
   b(beam,k*.237,.368,.683,.037,.593,.041)
   b(lamp2,k*.237,.519,.698,.052,.078,.045)
   b(dark,k*.237,.562,.698,.069,.024,.057)
  }
  const variant=(i+c.i)%4
  if(variant===1||variant===3){
   // Cross gable with a lit dormer and its own roof flashing.
   const edge=variant===1?.615:-.93
   const out=variant===1?1:-1,base=eave+.115
   b(wall,0,base+.136,edge-out*.161,.522,.306,.326)
   const cap=base+.271
   Finishes.gable(p,wall,0,cap,edge-(out>0?.36:0),.274,.169,.371)
   for(const k of [-1,1]){
    b(beam,k*.152,cap+.094,edge-out*.147,.377,.049,.526).rotation.z=-k*.55
    b(white,k*.152,cap+.132,edge-out*.147,.378,.052,.536).rotation.z=-k*.55
   }
   glazing(p,0,base+.122,edge+out*.021,.319,.21,variant===1?0:Math.PI,true)
   b(sash,0,base+.122,edge+out*.033,.021,.227,.021)
   b(white,0,base+.003,edge+out*.027,.373,.038,.072)
  }
  if(variant===2){
   const upper=top-.086
   for(let j=-4;j<=4;j++){
    const x=j*.079,h=upper-eave-Math.abs(x)*Math.tan(pitch)
    if(h>.095)b(beam,x,eave+h*.5,.427,.031,h,.028)
   }
   for(const k of [-1,1]){
    b(beam,k*.409,.771,.551,.884,.047,.308)
    b(ice,k*.409,.808,.551,.899,.039,.316)
    b(beam,k*.77,.411,.673,.053,.728,.051)
    b(sash,k*.668,.664,.674,.042,.29,.035).rotation.z=-k*.65
   }
  }
  if(l===4){
   for(const k of [-1,1]){
    const x=k*.435
    b('#243c55',x,y+off*1.55,-.432,.495,.036,.751).rotation.z=-k*pitch
    for(let j=0;j<4;j++)b('#7098af',x,y+off*1.88,-.72+j*.18,.512,.009,.011).rotation.z=-k*pitch
   }
  }
  return top+.164
 }
 const coverGeo=new T.SphereGeometry(1,10,6)
 function scenery(tile,p,k){
  const coats=[]
  p.traverse(m=>{
   if(!m.isMesh||!m.material.color||m.geometry.userData.cityEffect)return
   const a=m.scale,c=m.material.color,y=m.position.y
   if(m.geometry===sphere&&(plant(c)||a.x<.026&&c.r>.56&&c.g<.5)){
    m.material=materials[a.x<.039?white:firColor]??=new T.MeshStandardMaterial({color:a.x<.039?white:firColor,roughness:.943})
    if(a.x>.066&&a.y<.311)coats.push([m,'bush'])
    return
   }
   if(k===1)return
   if(m.geometry===oakLeaves||m.geometry===firLeaves){
    m.material=materials[ice]??=new T.MeshStandardMaterial({color:ice,roughness:1})
    return
   }
   if(m.geometry!==cube||m.material.emissive?.getHex()||a.x<.07||a.z<.07)return
   if(y>.3&&a.y<.178&&a.x>.353&&a.z>.241&&Math.abs(m.rotation.x)+Math.abs(m.rotation.z)<.78)coats.push([m,'roof'])
   else if(plant(c)&&a.y<.32)coats.push([m,'hedge'])
  })
  for(const [m,type] of coats){
   const s=m.scale,bush=type==='bush',thick=bush?s.y*.4:type==='roof'?.033:.025
   const v=V(0,(bush?s.y*.85:(s.y+thick)*.5)-.004,0).applyQuaternion(m.quaternion).add(m.position)
   const top=shape(m.parent,type==='roof'?white:ice,v.x,v.y,v.z,s.x+.008,thick,s.z+.009,bush?coverGeo:cube)
   top.quaternion.copy(m.quaternion)
  }
 }
 function plant(c){return c.g>c.r*1.34&&c.g>c.b*1.24}
 function panelColor(k,c,position,geo){
  if(!position)return c
  const a=position.elements
  if(geo===oakLeaves||geo===firLeaves)return frost
  if(geo===sphere&&plant(c))return c.g>.21?frost:new T.Color(firColor)
  if(geo!==cube||k===3||k===29)return c
  const h=Math.hypot(a[4],a[5],a[6])
  if(a[13]>.26&&h<.165&&Math.abs(a[5])>h*.65&&Math.hypot(a[0],a[1],a[2])>.315&&Math.hypot(a[8],a[9],a[10])>.248)return frost
  if(plant(c)&&h<.105)return frost
  return c
 }
 function roadside(d,root){
  // Loose ridges just beyond the walk. Keep junctions, gates, pedestrian
  // paths and the actual travel surface clear. Cosmetic only, ankle height.
  const pick=d.step,source=d._streets||{},walk=pick*walkRatio
  let count=0
  const paths=d.lots.filter(l=>l.k&&l.facePoint)
  for(const [a,b] of d.edges){
   const lv=source[E.link(a.num,b.num)]
   if(!lv||count>520||d._ruralHwEdges?.has(E.link(a.num,b.num)))continue
   const m=d.roadCenters?.get(a)||a,n=d.roadCenters?.get(b)||b
   const len=m.distanceTo(n),dx=(n.x-m.x)/len,dz=(n.z-m.z)/len
   const offset=roadHalf(pick,lv)+walk+.031
   if(!isFinite(dx)||len<.58)continue
   for(const sign of [-1,1]){
    const seed=a.num*961+b.num*37+sign
    for(let i=0;i<3;i++){
     const f=stoneHash(seed,i,d.c.i)
     if(f<.29)continue
     const t=.297+i*.183+f*.038
     if((d._crossings.get(a)>2&&t*len<pick*.44)||(d._crossings.get(b)>2&&(1-t)*len<pick*.44))continue
     const x=m.x+t*len*dx+sign*dz*offset,z=m.z+t*len*dz-sign*dx*offset
     const half=.049+len*(.043+.071*f)
     if(paths.some(l=>{
      const p=l._spot||l.v,q=l.facePoint
      return segPointDist(p.x,p.z,q.x,q.z,x,z)<.115+half
     }))continue
     const h=.009+.018*stoneHash(seed,i,91),pos=surface(V(x,0,z),-.001)
     const snow=shape(root,f>.52?ice:shade,x,pos.y,z,.061+.05*f,h,half,coverGeo)
     snow.rotation.y=Math.atan2(dx,dz);count++
    }
   }
  }
  d.snowDrifts=count
 }
 // Particle seeds are static. Parallax, sideways wind, wrapping and
 // distance fade happen in one depth-tested pass in city coordinates.
 function update(d,light,zoom,dt){
  const st=StreetPlay.state,walking=!!(st?.ready&&st.d===d),eye=StreetPlay.localEye()
  const show=!!(d&&(walking?Climate.state.snow>.04:d.c.snow)&&d.buildings?.visible&&!d.inProgress&&!Rooms.active&&!dlg.open&&!tool&&(walking||zoom>=720&&zoom<9800))
  if(flakeLayer)flakeLayer.visible=show
  if(!show)return
  if(!flakeLayer){
   const count=handheld?610:1210,seed=[]
   for(let j=0;j<count;j++)seed.push(stoneHash(j,91,22),stoneHash(j,91,55),stoneHash(j,91,75))
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(seed,3))
   const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{t:{value:0},size:{value:1},center:{value:V()},tubeAxis:{value:new T.Vector4()},tubeBounds:{value:V()},ambient:{value:1},foot:{value:1}},
    vertexShader:`
     uniform float t,size,ambient,foot;
     uniform vec3 center,tubeBounds;
     uniform vec4 tubeAxis;
     varying float alpha;
     void main(){
      float p=fract(position.x*15.97+position.y*64.71);
      vec3 box=mix(vec3(13.,5.,13.),vec3(4.8,2.4,4.8),foot);
      vec3 drift=vec3(t*.088+sin(t*.68+p*75.)*.128,-t*(.113+.119*p),t*.051+sin(t*.37+p*67.)*.136);
      vec3 pt=fract(position+(drift-center)/box)-.5;
      vec4 mv=modelViewMatrix*vec4(center+pt*box,1.);
      float edge=max(max(abs(pt.x),abs(pt.z)),abs(pt.y));
      float diameter=mix(1.37,4.63,p)*size;
      float w=mix(.85,clamp(1.49/max(.01,-mv.z),.51,1.88),foot);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=max(1.,diameter*w);
      alpha=(1.-smoothstep(.38,.498,edge))*(.56+.32*p)*ambient*mix(.74,smoothstep(.015,.14,-mv.z),foot);
      if(tubeBounds.z>0.){
       vec2 q=center.xz+pt.xz*box.xz-tubeAxis.xy;
       float s=dot(q,tubeAxis.zw);
       if(s>tubeBounds.x&&s<tubeBounds.y&&abs(dot(q,vec2(tubeAxis.w,-tubeAxis.z)))<tubeBounds.z+.05)alpha=0.;
      }
     }`,
    fragmentShader:`
     varying float alpha;
     void main(){
      float w=length(gl_PointCoord-.5);
      gl_FragColor=vec4(.9,.948,1.,alpha*(1.-smoothstep(.12,.5,w)));
      #include <colorspace_fragment>
     }`})
   flakeLayer=new T.Points(geo,mat);flakeLayer.name='Снег';flakeLayer.frustumCulled=false;flakeLayer.matrixAutoUpdate=false;flakeLayer.renderOrder=41
   scene.add(flakeLayer)
  }
  const u=flakeLayer.material.uniforms
  MountainRoad.weather(u,d.pass)
  u.foot.value=walking?1:0
  if(walking&&eye)u.center.value.copy(eye.position).applyMatrix4(invert.copy(d.root.matrix).invert())
  else u.center.value.copy(localPoint(d.c,center)).setY(.63)
  flakeLayer.matrix.copy(d.root.matrix);flakeLayer.matrixWorldNeedsUpdate=true
  u.t.value=fallTime+=Math.min(dt,.11);u.size.value=Math.min(1.5,renderer.getPixelRatio())
  u.ambient.value=(.75+.25*light)*(walking?smooth(.04,.62,Climate.state.snow):smooth(720,1340,zoom))
 }
 // Grain and wind-crust use world-locked texture coordinates. Roads have
 // wet tyre tracks and ploughed shoulders, with the markings left readable.
 // Match the snow line on the two sides of a shared road. The planes
 // are in district coordinates; only a mixed district needs the fade.
 function boundary(sh,tile,winter){
  const planes=Array.from({length:6},()=>new T.Vector3(0,0,100))
  let n=0
  if(tile&&!!tile.c.snow===winter)for(const [j,c] of tile.c.near.entries()){
   if(c.r<0||!!c.snow===winter||n>=planes.length)continue
   const a=tile.poly[j],b=tile.poly[(j+1)%tile.poly.length],x=b.z-a.z,z=a.x-b.x
   const t=x*a.x+z*a.z,f=(t<0?-1:1)/(Math.hypot(x,z)||1)
   planes[n++].set(-x*f,-z*f,t*f)
  }
  sh.uniforms.snowDistrict={value:winter?1:0}
  sh.uniforms.snowSides={value:n}
  sh.uniforms.snowPlanes={value:planes}
  sh.fragmentShader=`
   uniform float snowDistrict;
   uniform int snowSides;
   uniform vec3 snowPlanes[6];
   float snowCover(vec2 p){
    if(snowSides==0)return snowDistrict;
    float d=10.;
    for(int i=0;i<6;i++){
     if(i>=snowSides)break;
     d=min(d,dot(snowPlanes[i],vec3(p,1.)));
    }
    return mix(.5,snowDistrict,smoothstep(0.,4.2,d));
   }
  `+sh.fragmentShader
 }
 const street=`
 vec3 winterNoise=texture2D(crags,roadPoint*.041+weathering.rg*.022).rgb;
 vec3 flake=texture2D(aggregateMap,roadPoint*5.7).rgb;
 float crust=clamp(.57*winterNoise.g+.43*winterNoise.b+weathering.g*.45+fine*.18*(flake.r-.5),0.,1.);
 vec3 powder=mix(vec3(.55,.677,.83),vec3(.984,1.,1.),smoothstep(.054,.869,crust));
 if(kind<.5&&roadUV.z>-.5&&(min(diffuseColor.b,diffuseColor.g)>.39||meadow>.24)){
  diffuseColor.rgb=mix(diffuseColor.rgb,powder,.84)*(.968+.092*(gB-.5)+.103*fine*(flake.g-.51));
  roughSlope=aggregate.ba*.132+vec2(roughSlope.x,roughSlope.y)*.26;
  polish=.24+.55*smoothstep(.72,.94,flake.r);
 }else if(kind>.5&&kind<1.5){
  float axle=abs(fract((roadUV.y+.015*weathering.r)/.177)-.5);
  float track=smoothstep(.012,.176,axle);
  float slush=smoothstep(.38,.93,crust+track*.165)*.143;
  diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.69,.83,.95),powder,slush*(.26+.74*track));
  polish=1.2+(.58-.65*track)*fine;
 }else if(kind>1.5&&kind<4.5){
  float slush=clamp(.133+smoothstep(.318,.816,crust)*.404,0.,.66);
  diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.754,.883,.983),powder,slush);
  polish=.38;
 }`
 const ridge=`
 vec3 northern=mix(vec3(.436,.551,.697),vec3(.911,.945,.982),smoothstep(.095,.918,a.g*.41+.49*b.b+.22*d.r));
 float bare=smoothstep(.112,.46,slope+.186*(a.r-.45));
 diffuseColor.rgb=mix(northern,mix(vec3(.138,.173,.207),vec3(.469,.553,.61),b.g),bare)*(.85+.26*d.g);`
 return {boundary,forestModel,tree,field,shelter,protect,cabin,scenery,roadside,update,panelColor,street,ridge,hide(){if(flakeLayer)flakeLayer.visible=false},get particles(){return flakeLayer}}
})()
