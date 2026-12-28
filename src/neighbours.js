// Small personal objects, shared poses and seated guests. Allocate a batch
// only when the relevant activity first comes into view. A room releases
// its instance buffers and actors when leaving that floor.
const Neighbours=(()=>{
 const sheets=new Map(),models=new Map(),paints=new Map()
 const M=new T.Matrix4(),base=new T.Matrix4(),q=new T.Quaternion(),aim=new T.Quaternion()
 const offset=V(),dimensions=V(),euler=new T.Euler(),up=V(0,1,0),rgb=new T.Color()
 function paper(kind){
  if(sheets.has(kind))return sheets.get(kind)
  const cvs=document.createElement('canvas');cvs.width=768;cvs.height=512
  const g=cvs.getContext('2d')
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const ink='#263647',gold='#d28441',paper='#f3ebd4',slate='#455761'
  // The printed world uses a small invented syllabary. Its shapes are
  // paths, so the in-world paper never depends on installed fonts.
  const script=[
   'M2 1V9M2 1H8L6 5H2','M1 8L4 1L8 8M2 6H7','M1 1H8L3 8H8','M2 1H7V9M2 1V6H7',
   'M2 1V9L8 5V1','M1 3Q4 -1 7 2V8H1V5H5','M1 8V2L4 5L8 1V9',
   'M3 1H7V8Q2 10 2 6L2 4H5','M1 2L4 5L8 1M4 5V9','M2 1H8L4 4L8 8H2V5',
   'M1 1L6 3L2 5L7 8V2','M2 3Q4 -1 7 2V7L2 9V5L6 4','M1 1V8H8L6 5H4',
   'M2 1V8L7 5V1H5L4 3','M1 1H7L2 6H8M4 6V9','M1 6L5 1L8 6L5 9Z'
  ].map(d=>new Path2D(d))
  function title(codes,x,y,size,paint=ink){
   g.save();g.translate(x,y-size*.85);g.scale(size*.083,size*.086)
   g.strokeStyle=paint;g.fillStyle=paint;g.lineWidth=1.42;g.lineCap='round';g.lineJoin='round'
   for(const code of codes){
    if(code>=0){
     g.stroke(script[code%16])
     if(code>=16)g.fillRect(7.4,8.6,1.65,1.65)
    }
    g.translate(code<0?4.6:10.35,0)
   }
   g.restore()
  }
  function vista(x,y,w,h,snow){
   g.save();g.translate(x,y);g.scale(w/360,h/240)
   rect(0,0,360,240,snow?'#6794bb':'#e0b47c')
   g.fillStyle='#ffedb7';g.beginPath();g.arc(256,63,38,0,7);g.fill()
   for(let j=0;j<3;j++){
    g.fillStyle=['#838fab','#476376','#244651'][j];g.beginPath();g.moveTo(0,240)
    for(let i=0;i<=12;i++)g.lineTo(i*30,103+j*43+36*Math.sin(i*.92+j*6.84)-11*Math.sin(i*2))
    g.lineTo(360,240);g.fill()
   }
   for(let i=0;i<3;i++){
    g.save();g.translate(70+80*i,110+i*21);g.strokeStyle=paper;g.lineWidth=6
    g.beginPath();g.moveTo(0,0);g.lineTo(0,107);g.stroke()
    g.rotate(i*1.66)
    for(let k=0;k<3;k++){g.rotate(2.094);g.beginPath();g.moveTo(0,0);g.lineTo(0,-54+i*6);g.stroke()}
    g.restore()
   }
   g.restore()
  }
  rect(0,0,768,512,paper)
  for(let page=0;page<2;page++){
   g.save();g.translate(page*384,0)
   rect(16,13,352,4,ink);rect(16,89,352,4,ink)
   title(page?[5,9,16,1,3,26,11]:[4,18,11,7,25],19,73,page?52:63)
   if(!page)title([22,2,8],301,74,19)
   for(let c=0;c<3;c++)for(let j=0;j<39;j++){
    const y=109+j*10,x=17+c*119
    rect(x,y,106-(j%8===7?46:0)-stoneHash(c,j,9)*16,3.9,slate)
   }
   if(!page){rect(13,98,359,235,paper);vista(17,103,350,176,false);title([21,12,4,24,-1,13,15,-1,3,20,9,6],18,318,33)}
   else{rect(132,200,235,191,paper);vista(138,208,227,137,true);title([7,21,3,5,14,-1,7,20,9],137,377,27)}
   g.restore()
  }
  if(kind==='journal'){
   vista(0,0,384,512,true);rect(0,0,384,107,'#133942')
   title([8,18,10,2,23,11],25,87,62,paper);title([7,21,3,5,14],26,449,61,paper)
   title([1,12,10,7,26,6,14,-1,19,3,20,-1,8,21],29,484,18,paper)
   rect(384,0,384,512,'#173947');vista(402,75,348,282,false)
   title([12,18,7,22,-1,2,1,0,14],407,423,42,paper);rect(407,443,260,9,gold)
  }
  for(let i=0;i<22;i++)rect(384-i,0,2*i+1,512,'rgba(47,46,36,.011)')
  const texture=new T.CanvasTexture(cvs);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  sheets.set(kind,texture);return texture
 }
 // Store one vertex-coloured model per prop. Units here are metres.
 function model(kind){
  if(models.has(kind))return models.get(kind)
  const P=[],C=[],UV=[]
  function add(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const g=geo.index?geo.toNonIndexed():geo,v=g.attributes.position
   const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(w,h,d))
   const tint=new T.Color(c),pos=V()
   for(let i=0;i<v.count;i++){pos.fromBufferAttribute(v,i).applyMatrix4(m);P.push(pos.x,pos.y,pos.z);C.push(tint.r,tint.g,tint.b)}
   if(g!==geo)g.dispose()
  }
  const ball=(...a)=>add(sphere,...a)
  const bark='#633f2f',dark='#2e2932'
  const flat=kind==='paper'||kind==='journal'
  if(flat){
   for(let s of [-1,1])for(let a=0;a<4;a++)for(let b=0;b<5;b++)for(const face of [-1,1]){
    // +Z looks outward. Reverse U and the winding for the reader (-Z).
    const quad=[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]
    if(s!==face)quad.reverse()
    for(const [i,j] of quad){
     const u=(a+i)/4,v=(b+j)/5,x=s*u*.5
     P.push(x,v-.5,.143*Math.sin(u*2.31)-.028*Math.sin(v*3.7)+.077*u*u*(v-.5))
     C.push(.824+.176*u,.824+.176*u,.824+.176*u);UV.push(.5+face*x,v)
    }
   }
  }else if(kind==='phone'){
   add(cube,'#303a4c',0,0,0,.078,.151,.011)
   add(cube,'#64a9b9',0,0,-.006,.071,.143,.003)
   for(let j=0;j<4;j++)add(cube,j===2?'#fec665':'#edffff',-.006,.052-.019*j,-.008,.05,.009,.002)
   ball('#09121d',-.024,.058,.006,.009,.009,.003)
   ball('#8492ad',-.008,.058,.006,.006,.006,.003)
  }else if(kind==='pencil'){
   add(cyl,'#d89229',0,0,0,.0048,.151,.0048)
   add(cone,'#5c4b34',0,-.079,0,.0046,.009,.0046,0,0,Math.PI)
   add(cyl,'#a5444b',0,.072,0,.005,.014,.005)
  }else if(kind==='sketch'){
   add(cube,'#805132',0,0,.011,.277,.208,.021)
   add(cube,'#fff7d9',0,0,-.003,.255,.196,.008)
   for(let i=0;i<7;i++)add(cyl,'#273c41',-.125,.079-.027*i,0,.005,.033,.005,0,0,Math.PI/2)
   for(let i=0;i<6;i++){
    const x=-.079+i*.033,y=.041*Math.cos(i*1.31)
    add(cube,'#656458',x,y,-.008,.031,.002,.001,0,0,Math.sin(i*1.31)*.832)
    add(cube,'#75a598',x,-.056+.007*Math.sin(i),-.009,.024,.011,.001)
   }
  }else if(kind==='umbrella'){
   add(cyl,'#48454b',0,.376,0,.006,.778,.006)
   add(cyl,'#352d32',0,0,0,.018,.102,.018)
   const point=(i,r,h)=>[r*Math.cos(i*Math.PI/6),h,r*Math.sin(i*Math.PI/6)]
   const triangle=(a,b,c,t)=>{P.push(...a,...b,...c);for(let j=0;j<3;j++)C.push(t,t,t)}
   for(let i=0;i<12;i++){
    const l=point(i,.325,.705),r=point(i+1,.325,.705),a=point(i,.566,.565),b=point(i+1,.566,.565)
    triangle([0,.781,0],r,l,i%3?.935:.694);triangle(l,r,a,i%3?.828:.583);triangle(r,b,a,i%3?.91:.623)
    triangle(a,b,point(i+.5,.586,.57),.669)
   }
   ball('#403937',0,.789,0,.014,.026,.014)
  }else if(kind==='cup'){
   const porcelain='#f8e7cd',band='#38827d'
   add(cyl,porcelain,0,0,0,.042,.091,.042)
   add(cyl,band,0,.017,0,.043,.011,.043)
   add(cyl,'#603c2e',0,.046,0,.036,.001,.036)
   const arc=new T.TorusGeometry(.025,.005,5,15)
   add(arc,porcelain,.046,0,0,.806,1,1);arc.dispose()
  }else if(['medicine','bread','coffee','fruit'].includes(kind)){
   const med=kind==='medicine',coffee=kind==='coffee',kraft=med?'#e4ede5':coffee?'#417866':'#c89557'
   const w=med?.13:.186,h=med?.156:.273,d=med?.184:.254
   add(cube,kraft,0,-h*.5-.074,0,w,h,d)
   add(cube,med?'#84bdb3':'#a8754d',0,-.079,0,w+.007,.026,d+.009)
   for(const side of [-1,1]){
    add(cube,med?'#699f98':'#86542b',side*w*.27,-.048,0,.011,.092,.015,.29*side)
    add(cube,med?'#54a597':'#fae3b9',side*(w*.5+.003),-h*.49-.078,0,.008,.024,d*.52)
    if(med)add(cube,'#54a597',side*(w*.5+.003),-h*.49-.078,0,.008,.087,.023)
   }
   add(cube,'#966642',0,-.005,0,w*.64,.013,.021)
   if(kind==='fruit')for(let i=0;i<3;i++){
    const x=-.041+i*.042,z=i===1?.073:-.071
    ball(i===2?'#e58024':'#c74227',x,-.066,z,.054,.053,.056)
    ball('#548149',x+.017,-.021,z,.027,.012,.019,0,0,.43)
   }
   if(kind==='bread')for(let i=0;i<2;i++){
    const x=i?.048:-.038,z=i?.083:-.087
    ball(i?'#d98a37':'#c89254',x,-.043,z,.039,.136,.035,i?-.21:.15,0,.16)
    for(let j=0;j<3;j++)ball('#fae095',x+.024,.004+j*.026,z,.016,.008,.024,0,.18,.12)
   }
   if(coffee)add(cyl,'#f4cf9e',0,-.041,-.077,.047,.174,.047)
  }else if(kind==='logs'){
   for(let j=0;j<3;j++){
    const y=j===2?.041:-.033,z=j===2?0:j*.091-.045
    add(cyl,bark,0,y,z,.046,.351,.046,0,0,Math.PI/2)
    for(const d of [-1,1])add(cyl,'#dfaa6a',d*.177,y,z,.039,.005,.039,0,0,Math.PI/2)
   }
   for(let x of [-.105,.105])add(cyl,'#c79758',x,0,0,.104,.013,.104,0,0,Math.PI/2)
  }else if(kind==='wing'){
   ball('#79869b',.082,.013,-.032,.145,.024,.067)
   for(let j=0;j<5;j++)ball(j<3?'#354254':'#46546b',.187+j*.009,-.001,-.073+j*.021,.125,.013,.019,0,.322-j*.067)
  }else if(kind==='pigeon'){
   ball('#627187',0,0,0,.071,.072,.133,.34)
   ball('#35415c',0,.007,-.027,.079,.055,.116,.242)
   ball('#42675e',0,.074,.061,.059,.076,.052,-.248)
   ball('#5b5677',0,.091,.071,.059,.036,.046)
   ball('#374661',0,.13,.073,.045,.051,.052)
   add(cone,'#e7b386',0,.129,.143,.015,.061,.015,1.571)
   ball('#efe7dc',0,.138,.126,.014,.008,.016)
   for(let s of [-1,1]){
    ball('#e9a451',s*.042,.142,.09,.005,.009,.009)
    ball('#171c1d',s*.046,.142,.09,.004,.005,.006)
    ball('#a2acb9',s*.051,.016,-.035,.038,.047,.101,.231)
    ball('#364153',s*.054,.017,-.073,.031,.043,.013,.27)
    add(cyl,'#bc6a52',s*.023,-.075,-.002,.005,.058,.005,-.309)
    ball('#d3745a',s*.023,-.104,.016,.01,.006,.032)
   }
   ball('#444b59',0,-.026,-.143,.041,.013,.083,-.043)
  }else if(kind==='crumb')ball('#e5b469',0,0,0,.012,.009,.008)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
  if(flat)geo.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
  geo.computeVertexNormals();models.set(kind,geo)
  return geo
 }
 function thing(host,kind,matrix,color='#ffffff'){
  const list=host.props??=new Map()
  let m=list.get(kind)
  if(!m){
   const flat=kind==='paper'||kind==='journal'
   const key=kind+(host.indoors?'room':'street')
   let paint=paints.get(key)
   if(!paint){
    paint=new T.MeshLambertMaterial({vertexColors:true,map:flat?paper(kind):null,side:kind==='umbrella'?T.DoubleSide:T.FrontSide})
    if(!host.indoors)StreetLamps.lit(paint)
    paints.set(key,paint)
   }
   m=new T.InstancedMesh(model(kind),paint,kind==='crumb'?88:kind==='wing'?56:kind==='pigeon'?28:kind==='umbrella'?104:32)
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.name=kind
   m.frustumCulled=false;m.receiveShadow=true;m.castShadow=kind!=='crumb'
   host.parent.add(m);list.set(kind,m)
  }
  if(m.count===m.instanceMatrix.count)return
  m.setMatrixAt(m.count,matrix);m.setColorAt(m.count++,rgb.set(color))
 }
 function begin(host){if(host.props)for(const m of host.props.values())m.count=0}
 function finish(host){if(host.props)for(const m of host.props.values())streetBatch(m)}
 function release(host){if(host.props){for(const m of host.props.values()){m.removeFromParent();m.dispose()}host.props.clear()}}
 const pos=V(),rot=new T.Quaternion(),A=V(),H=V(),E0=V(),D=V(),P=V()
 function prepared(v,y,tx,tz){
  aim.setFromAxisAngle(up,Math.atan2(tx,tz))
  pos.copy(v);pos.y+=y
  base.makeRotationFromQuaternion(aim).setPosition(pos)
 }
 function item(host,kind,x,y,z,size,rx=0,ry=0,rz=0,color='#ffffff',h=size,d=size){
  q.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
  M.compose(offset.set(x,y,z),q,dimensions.set(size,h,d)).premultiply(base)
  thing(host,kind,M,color)
 }
 function body(host,slot,color,x,y,z,w,h,d,pitch=0,roll=0){
  q.setFromEuler(euler.set(pitch,0,roll,'YXZ'))
  M.compose(offset.set(x,y,z),q,dimensions.set(w,h,d)).premultiply(base)
  StreetPeople.bodyPart(host,slot,M,rgb.set(color))
 }
 function segment(host,slot,c,start,end,width,tall,depth,k=1){
  const h=D.copy(start).sub(end).length()
  rot.setFromUnitVectors(up,D.normalize())
  offset.copy(start).lerp(end,.5).multiplyScalar(k)
  M.compose(offset,rot,dimensions.set(width*k,(h+tall)*k,depth*k)).premultiply(base)
  StreetPeople.bodyPart(host,slot,M,rgb.set(c))
 }
 // Two-bone solve with a down-and-out elbow pole keeps the fingers
 // attached to both edges of a newspaper and to the cup handle.
 function hand(host,p,side,x,y,z,k,finger=0){
  const {skin,coat,woman,width}=p.look
  const shoulder=width*(woman?31:34)*side
  A.set(shoulder,207.5,0);H.set(x,y,z)
  const length=D.copy(H).sub(A).length()
  D.normalize()
  if(length>106)A.addScaledVector(D,Math.min(6,length-106))
  const reach=Math.min(106,H.distanceTo(A))
  H.copy(A).addScaledVector(D,reach)
  const angle=(reach*reach+55*55-51*51)/(2*reach)
  P.set(.49*side,-1,-.21).projectOnPlane(D).normalize()
  E0.copy(A).addScaledVector(D,angle).addScaledVector(P,Math.sqrt(Math.max(0,55*55-angle*angle)))
  segment(host,7,coat,A,E0,woman?20:22,10,20.8,k)
  segment(host,7,coat,E0,H,17.7,8.7,16.5,k)
  // The loose palm turns up to scatter grain. Other hands wrap the paper
  // or the handle. Slightly stagger the fingers around the same grasp.
  const open=p.pose==='seed'&&side===1,loose=!finger&&p.pose!=='logs'
  if(open||loose){
   const tilt=open?.39:.686
   body(host,3,skin,H.x*k,H.y*k,H.z*k,6.84*k,4.12*k,8.44*k,tilt,-.24*side)
   body(host,3,skin,(H.x-5.64*side)*k,(H.y+1.16)*k,(H.z+4.8)*k,2.66*k,2.79*k,5.4*k,.12,-.36*side)
   for(let j=0;j<4;j++){
    const span=j===1?7.18:j===3?5.33:6.45,offset=j-1.5
    body(host,3,skin,(H.x+offset*3.12*side)*k,(H.y-(open?2.4:5.2)+.41*offset)*k,(H.z+5.36+.42*span)*k,1.824*k,2.16*k,span*k,open?.226:.969,.134*side)
   }
   return
  }
  body(host,3,skin,H.x*k,H.y*k,H.z*k,5.77*k,9.226*k,6.94*k,-.138*side)
  body(host,3,skin,(H.x-4.329*side)*k,(H.y+4.72)*k,(H.z+1.56)*k,3.12*k,5.955*k,3.21*k,-.78,-.256*side)
  for(let i=0;i<4;i++){
   const span=i===0?4.32:i===2?5.71:5.08
   body(host,3,skin,(H.x-(i*.428+finger)*side)*k,(H.y+3.29*(i-1.64))*k,(H.z+5.482)*k,span*k,2.056*k,2.879*k,-.47,.082*side)
  }
 }
 function hands(host,p,v,tx,tz,drop,unit,bob,act,t){
  const k=unit*.001,size=host.indoors?1:StreetUnits.local(1),seed=(p.identity||p.serial||0)%41
  prepared(v,drop+bob*unit,tx,tz)
  const idle=Math.sin(t*1.745+seed)
  if(act==='paper'||act==='journal'){
   const turn=Math.pow(Math.max(0,Math.sin(t*.97+seed)),7),w=act==='paper'?75:56
   const h=act==='paper'?54:49,lean=idle*.031+turn*.245
   const y=183+idle*1.6+turn*3,z=76-3*turn
   const tilt=.688+lean,co=Math.cos(tilt),sn=Math.sin(tilt)
   item(host,act,0,y*k,z*k,w*k,tilt,lean*.23,-.025*idle,undefined,h*k,h*k)
   for(const side of [-1,1])hand(host,p,side,side*(w*.5-1.9),y-7*co-4.7*sn-side*idle,z-7*sn+4.7*co-side*lean*8,k,2.7)
  }else if(act==='phone'||act==='photo'){
   const shoot=act==='photo',press=smooth(.3,.9,.5+.5*Math.sin(t*3.9+seed))
   const lift=shoot?1:0,y=181+47*lift+idle*1.5,z=63+21*lift
   item(host,'phone',.0,y*k,z*k,size,shoot?.0:.586+.053*idle,0,shoot?Math.PI*.5:0)
   for(const side of [-1,1])hand(host,p,side,side*(8.297+6.048*lift),y+press*3*(side===1)-4,z-1.739,k,2.26)
  }else if(act==='sketch'){
   const line=10*Math.sin(2.782*t+seed),u=7.697*Math.cos(3.621*t+seed)
   item(host,'sketch',0,(168+idle)*k,69*k,size,.976)
   const x=7+line*.613,y=176+u*.513+idle
   item(host,'pencil',x*k,y*k,60*k,size,-.423,.0,-.312)
   hand(host,p,-1,-21,167+idle,67,k,2.2);hand(host,p,1,x+4,y,57,k,2.1)
  }else if(act==='umbrella'){
   const y=193+idle*1.6
   item(host,'umbrella',34*k,y*k,42*k,k*158,-.165+idle*.039,.0,.256,['#d56545','#23708a','#f1b441','#567d69','#854a64'][seed%5])
   hand(host,p,1,34,y,42,k,2.182);hand(host,p,-1,-47,111,21*Math.sin((p.walkPhase??t*7.4)+seed),k)
  }else if(act==='cup'){
   const u=(t+seed*.85)%9.5,lift=smooth(1.41,2.659,u)*(1-smooth(3.8,5.29,u))
   const x=16-14*lift,y=171+59*lift+1.15*idle,z=69-38*lift
   const tilt=.067-.66*lift
   item(host,'cup',x*k,y*k,z*k,size,tilt)
   hand(host,p,1,x+9.52,y-.26,z,k,2.2)
   hand(host,p,-1,-25,142.5+idle,53,k)
   p.sipping=lift
  }else if(act==='seed'){
   const u=(t+seed)%4.5,cast=smooth(.81,1.364,u)*(1-smooth(1.45,2.69,u))
   hand(host,p,1,11+28*cast,150+23*cast,42+51*cast,k)
   hand(host,p,-1,-18,149,49,k)
   for(let j=0;j<8;j++){
    const f=(u-1.237-j*.039)/.845
    if(f<0||f>1)continue
    const x=39*k+f*(stoneHash(seed,j,17)-.83)*size
    const z=91*k+f*(.64+.79*stoneHash(j,seed,37))*size
    const y=(1-f)*(172*k+4*f*size*.48)-f*(drop+bob*unit)
    item(host,'crumb',x,y,z,size)
   }
  }else if(['medicine','bread','coffee','fruit'].includes(act)){
   const arm=Math.sin((p.walkPhase??t*7.4)+seed),swing=arm*.112
   hand(host,p,-1,-48,111+Math.abs(arm)*2,arm*21,k)
   hand(host,p,1,54,109+Math.abs(arm),13-arm*6,k)
   item(host,act,54*k,(109+Math.abs(arm))*k,(13-arm*6)*k,size,swing,.083,-.022)
  }else if(act==='logs'){
   hand(host,p,-1,-23,158,47,k)
   hand(host,p,1,23,158,47,k)
   item(host,'logs',0,166*k,47*k,size,0,0,.048)
  }
 }
 function flock(host,p,v,tx,tz,t,viewer){
  if(!p.flock)p.flock={last:t,escape:0}
  const f=p.flock,unit=StreetUnits.local(1)
  const near=viewer?Math.hypot(viewer.x-v.x-tx*1.51*unit,viewer.z-v.z-tz*1.51*unit)/unit:10
  if(near<1.31)f.alarm=t+1.45
  const dt=Math.min(.18,Math.max(0,t-f.last))
  f.last=t;f.escape=Math.max(0,Math.min(1,f.escape+dt*(f.alarm>t?1.18:-.47)))
  prepared(v,.001,tx,tz)
  const throwTime=(t+((p.identity||p.serial||0)%41))%4.5
  for(let i=0;i<4;i++){
   const seed=i*3.912+(p.serial||0),walk=t*2.02+seed
   const start=i*.93+seed*.004,spook=smooth(.0,.83,f.escape)
   const move=smooth(1.39,2.67,throwTime)*(1-smooth(3.0,4.42,throwTime))
   const x=(i-1.47)*.458+.134*Math.cos(walk*.57)+(i-1.5)*1.49*spook
   const z=1.38+.45*Math.sin(start*3.31+.23*walk)+.24*Math.cos(walk*.742)+spook*(1.8+.29*i)-.161*move
   const peck=Math.max(0,Math.cos(walk*2.514))*(.32+.85*move)
   const angle=Math.atan2(.13-x,1.49-z)+.35*Math.sin(walk*.52)+spook*1.3
   const r=unit*(.95+.098*Math.sin(seed)),hop=.013*Math.abs(Math.sin(walk*4))
   const y=.117+hop+spook*(.86+.38*i+.169*Math.sin(walk))
   const tint=i===3?'#cdc2bc':i===1?'#d4d9df':'#ffffff'
   item(host,'pigeon',x*unit,y*unit,z*unit,r,peck*(1-spook)-.14*spook,angle,0,tint)
   if(spook>.01||move>.035&&i===2){
    const flap=(.76*Math.sin(t*27+seed)+.54)*(spook>.01?1:move)
    for(const side of [-1,1])item(host,'wing',x*unit,(y+.032)*unit,z*unit,r,0,angle+(side<0?Math.PI:0),flap,tint)
   }
   if(throwTime>2.025)for(let j=0;j<2;j++)item(host,'crumb',(.19+.18*(i-1.5)+.133*j)*unit,.009*unit,(1.26+.107*i+j*.36)*unit,unit)
  }
 }
 function guest(K,x,z,yaw,act,seat=.495){
  const {spec,action}=K,list=K.guests??=[]
  const identity=Math.abs(Math.floor(spec.id*7+spec.seed+3109*list.length+37*spec.level))%60127
  const locals=spec.address!=null&&spec.kind==='home'?cur()?.families?.filter(p=>p.home===spec.address&&p.age>=18):null
  const resident=locals?.[list.length]
  const p=resident?{identity:resident.identity,origin:resident.origin,age:resident.age,actTime:0}:{identity,origin:spec.id,actTime:0,age:20+identity%47}
  if((act==='journal'||act==='paper')&&spec.kind==='home'&&identity%4===0)act='sketch'
  if(act==='journal'&&spec.kind==='study'&&identity%3===0)act='phone'
  p.look=residentLook(p)
  const woman=p.look.woman
  Object.assign(p.look,{hat:0,accessory:identity%5===1?3:0,outfit:identity%2?4:1,style:woman?[2,4,0,7,5][identity%5]:[3,6,2,1][identity%4]})
  const height=StreetPeople.stature(p),k=height/278,name=residentFirst(p)
  const pos=V(x,seat-105*k,z),tx=Math.sin(yaw),tz=Math.cos(yaw)
  const g={p,pos,tx,tz,k,act,seat,speak:-10,name}
  list.push(g)
  const lines=act==='sketch'?['Пытаюсь нарисовать вид из окна.','Свет к вечеру совсем другой.']:act==='phone'?['Договариваемся о встрече после занятий.','Хочу позвать друзей на прогулку.']:act==='cup'?['Здесь варят кофе с кардамоном. Будешь?','Я обычно сажусь здесь, ближе к окну.']:act==='journal'?['Тут репортаж из космоцентра. Видел старт?','Нравится это фото над облаками.']:['Утром первым делом читаю городские новости.','Сегодня пишут про новую линию от ветряков.']
  let index=0
  action(x,seat+.811,z,()=>name+' · Поговорить',r=>{
   const net=cur()&&E.electricity(cur(),s)
   g.speak=spec.time+3.21
   const line=!spec.powered&&spec.kind==='home'?'Пока без света. За дровами приходится ходить в лесничество.':index===2&&net?('В сети сейчас '+net.generation+' МВт, а нужно '+net.allLoad+'.'):lines[index%2]
   index=(index+1)%3
   r.post(name+'   ·   '+line,3.64)
  },2.27,'visitor')
  return g
 }
 function sit(host,g,t){
  const {p,pos,tx,tz,k,act,seat}=g,bob=.003+.00123*Math.sin(t*1.5+p.identity)
  const speak=t<g.speak
  p.actTime=t;p.status=speak?'Беседует в парке':act;p.pose=act
  p.glance=speak?smooth(0,.53,g.speak-t)*smooth(0,.44,3.21-(g.speak-t)):0
  if(!StreetPeople.portrait(host,p,pos,tx,tz,0,k*1000,bob,p.look.coat,p.identity,true))return
  prepared(pos,0,tx,tz)
  const {pants,woman}=p.look
  for(const side of [-1,1]){
   const x=side*(woman?15.7:18)*k,forward=(59.6+3.2*side)*k,y=seat+.068-pos.y
   const ankle=.07-pos.y,z=forward+.036+(side===-1?.02:.055)
   segment(host,5,pants,A.set(x,y,.004),H.set(x*1.07,y-.017,forward),.166,.114,.171)
   segment(host,6,pants,A.set(x*1.07,y-.017,forward),H.set(x*1.046,ankle,z),.127,.067,.142)
   body(host,8,'#423432',x*1.046,ankle,z+.046,.136,.125,.251,-.04)
  }
  hands(host,p,pos,tx,tz,0,k*1000,bob,act,t)
 }
 function simple(host,p,v,tx,tz,drop,unit,bob,act,t){
  prepared(v,drop+bob*unit,tx,tz)
  const size=StreetUnits.local(1)
  if(act==='paper'||act==='journal')item(host,act,0,.158*unit,.081*unit,act==='paper'?.073*unit:.063*unit,.685+.035*Math.cos(t),0,0,undefined,.059*unit,.047*unit)
  else if(act==='umbrella')item(host,'umbrella',.034*unit,.193*unit,.042*unit,.158*unit,-.167,0,.256,['#c95639','#235779','#dfa934','#51886e'][(p.serial||0)%4])
  else if(act==='logs')item(host,'logs',0,.142*unit,.047*unit,size)
  else if(['medicine','bread','coffee','fruit'].includes(act))item(host,act,.054*unit,.11*unit,.012*unit,size,.083*Math.sin(t*7))
 }
 return {guest,sit,begin,finish,release,hands,flock,simple}
})()
