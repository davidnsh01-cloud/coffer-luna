// A compact four-seater, built in the same local units as the street fleet.
// Merge static painted parts once. Only the wheels, the door, and steering move.
function makeStreetCar(){
 const root=new T.Group(),door=new T.Group(),wheel=new T.Group(),axles=[]
 const form=StreetUnits.car
 const fine=!handheld&&!StreetLens.lite,segments=fine?44:28
 root.scale.set(form.cross,form.cross,form.body)
 // Keep the wheel and fender circles round in the stretched chassis frame.
 const rim=(r,t,sides,segments,angle)=>new T.TorusGeometry(r,t,sides,segments,angle).scale(form.cross/form.body,1,1)
 root.name='tourCar';wheel.name='steering'
 const {cabin}=StreetUnits.car
 const body=0x0c6868,trim=0x0a2130,ink=0x152232,dark=0x0d1622,tan=0xbd7450,chrome=0xc5d4d6
 const surfaces=[
  SurfaceKit.paint(new T.MeshStandardMaterial({vertexColors:true,metalness:.19,roughness:.329}),false,true),
  new T.MeshBasicMaterial({vertexColors:true}),
  SurfaceKit.paint(new T.MeshStandardMaterial({vertexColors:true,metalness:.025,roughness:.73,side:T.DoubleSide}),true)]
 const bands=new Map([[body,0],[0x0d4048,1],[0x478784,2],[0x153c3d,1],[0x2c5355,1],[0x214348,1],[0x447574,2],[0x466867,2],[0x213e51,3],[0x152d42,4],[0x284053,3],[0xd68e65,5],[0xe0a078,5],[0xf1b78e,6],[0xe4a57c,5],[0xd89670,5],[0xe9ab7d,5],[0xc28662,7],[0xe3a277,5],[0x362521,8],[0x2b211e,8],[0x32241e,8]])
 const sections=[],rollers=[],crush=[]
 const store=new Map(),vec=V(),color=new T.Color(),rot=new T.Euler(),matrix=new T.Matrix4(),normals=new T.Matrix3()
 let parent=root
 function part(g,c,x,y,z,rx=0,ry=0,rz=0,m=0){
  const packs=store.get(parent)||[]
  store.set(parent,packs)
  const b=packs[m]??={p:[],n:[],c:[],faces:[],ranges:[]}
  matrix.makeRotationFromEuler(rot.set(rx,ry,rz,'YXZ')).setPosition(x,y,z)
  normals.getNormalMatrix(matrix)
  color.setHex(c)
  const pos=g.attributes.position,n=g.attributes.normal
  // Keep the source indices. Spokes and bevels share many vertices,
  // but different parts still keep their own normals and paint.
  const offset=b.p.length/3
  if(bands.has(c))b.ranges.push([offset,offset+pos.count,bands.get(c)])
  for(let i=0;i<(g.index?.count??pos.count);i++)b.faces.push(offset+(g.index?g.index.getX(i):i))
  for(let j=0;j<pos.count;j++){
   vec.fromBufferAttribute(pos,j).applyMatrix4(matrix)
   b.p.push(vec.x,vec.y,vec.z)
   vec.fromBufferAttribute(n,j).applyMatrix3(normals).normalize()
   b.n.push(vec.x,vec.y,vec.z);b.c.push(color.r,color.g,color.b)
  }
  g.dispose()
 }
 const box=(c,x,y,z,w,h,l,rx=0,ry=0,rz=0,m=0)=>{
  const size=Math.min(w,h,l),rounding=c===body?.009:c===tan?.006:.0037
  const exterior=parent===door||parent===root&&y<.128&&(Math.abs(z)>.107||Math.abs(x)>.093||l>.255)
  const pitch=exterior&&Math.max(w,h,l)>.027?(fine?.0105:.015):0
  const g=size>=.004&&Math.max(w,h,l)>.013?SurfaceKit.roundBox(w,h,l,Math.min(size*.42,rounding),pitch):
   pitch?new T.BoxGeometry(w,h,l,Math.ceil(w/pitch),Math.ceil(h/pitch),Math.ceil(l/pitch)):new T.BoxGeometry(w,h,l)
  part(g,c,x,y,z,rx,ry,rz,m)
 }
 const windshield=SurfaceKit.glass()
 function pane(a,b,c,d,side=false){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([a,b,c,d].flatMap(([x,y,z])=>[x,cabin(y),z]),3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
  g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
  const pane=new T.Mesh(g,windshield)
  if(parent===door)pane.position.copy(door.position).negate()
  pane.renderOrder=5;parent.add(pane)
  if(side)rollers.push({pane,coords:g.attributes.position.array.slice()})
  return pane
 }
 const frontGlass=vehicleGlass(pane([-.101,.111,.101],[.101,.111,.101],[.086,.196,.044],[-.086,.196,.044]),1)
 const backGlass=vehicleGlass(pane([.091,.11,-.167],[-.091,.11,-.167],[-.079,.193,-.122],[.079,.193,-.122]),-1)
 for(let i=0;i<7;i++)box(0x544438,0,.123+.0087*i,-.1601+.0047*i,.17-.002*i,.00024,.00031)
 for(const q of [-1,1]){
  barWiper(q)
  pane([q*.1,.111,-.061],[q*.1,.111,-.164],[q*.083,.195,-.117],[q*.086,.195,-.061])
 }
 function barWiper(q){
  box(0x111921,q*.045,.114,.101,.081,.0017,.002,0,0,q*.015)
  box(0x2b363b,q*.041,.113,.102,.047,.0018,.002,0,0,q*.068)
 }
 const bar=(c,a,b,r,m=0)=>{
  const axis=b.clone().sub(a),mid=mix(a,b,.5),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.clone().normalize()),'YXZ')
  box(c,mid.x,mid.y,mid.z,r,axis.length(),r,e.x,e.y,e.z,m)}
 const round=(c,x,y,z,r,h,rx=0,rz=0,m=0)=>part(new T.CylinderGeometry(r,r,h,r>=.016?segments:r>=.006?24:12),c,x,y,z,rx,0,rz,m)
 // Continuous curved bodywork instead of flat panels at eye height.
 // Rows run from back to front, each row rolls away at the shoulders.
 // Roll the shoulders down to each wheel opening. The edge row is shared
 // with the hood profile, so even a local dent cannot tear a hole there.
 function quarter(rows,q,end){
  const geom=new T.BufferGeometry(),points=[],faces=[]
  const profile=[0,.053,.14,.248,.389,.586,.76,.91,1]
  const n=profile.length
  for(const [z,y,w,drop] of rows){
   const radial=(z-.147*end)*form.body/form.cross
   const arch=Math.sqrt(Math.max(0,.0488**2-radial**2))
   const bottom=Math.max(.043,.04+arch),top=y-drop
   const raised=arch/.0488,cap=1-Math.min(1,Math.max(0,(z*end-.196)/.029))**2
   const waist=(.10749+.00306*raised)*cap+(w+.0003)*(1-cap)
   for(const t of profile){
    const f=1-(1-t)**7
    const edge=w+(waist-w)*f+cap*(.00087*Math.sin(t*6.22)-.0032*t**5)
    const k=points.length/3
    points.push(q*edge,top+(bottom-top)*t,z)
    if(k>=n&&t){
     const a=k-n-1,b=k-1,c=k,d=k-n
     if(q>0)faces.push(a,b,c,a,c,d)
     else faces.push(a,c,b,a,d,c)
    }
   }
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setIndex(faces);geom.computeVertexNormals()
  part(geom,body,0,0,0)
 }
 function skin(rows,tint,end=0){
  const g=new T.BufferGeometry(),pos=[],idx=[],n=fine?28:16
  const grid=[rows[0]]
  for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j],steps=b[1]>.14?1:Math.ceil((b[0]-a[0])/(fine?.007:.010))
   for(let i=1;i<=steps;i++)grid.push(a.map((v,k)=>v+(b[k]-v)*i/steps))
  }
  for(const [z,height,width,drop] of grid){
   for(let i=0;i<=n;i++){
    const f=2*i/n-1,k=pos.length/3
    const shoulder=Math.exp(-((Math.abs(f)-.715)**2)*95)*(1-f*f)
    const press=end===1?.0042*shoulder*Math.sin(Math.PI*(z-.082)/.144):0
    pos.push(width*f,height-drop*(.39*f*f+.61*f**6)+press,z)
    if(k>n&&i)idx.push(k-n-2,k-1,k,k,k-n-1,k-n-2)
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
  part(g,tint,0,0,0)
  if(end)for(const side of [-1,1])quarter(grid,side,end)
 }
 // Separate compound curves on the door and fixed quarter panel. Their
 // highlights move with the opening door. The sill, glass and wheel stay put.
 function doorSkin(q,from,to,pivot){
  const g=new T.BufferGeometry(),pos=[],idx=[],n=fine?22:15
  const rows=[[.049,.104],[.054,.1061],[.063,.10658],[.071,.10694],[.079,.10722],[.09,.10733],[.099,.10711],[.104,.10688],[.109,.10631],[.112,.1043],[.1132,.101]]
  for(const [h,edge] of rows){
   for(let i=0;i<=n;i++){
    const u=i/n,z=from+(to-from)*u,k=pos.length/3
    const p=edge+.00049*Math.sin(Math.PI*u)
    // Cut the panel back over the rear arch so the rim can turn freely.
    const arc=.043+Math.sqrt(Math.max(0,.051**2-((z+.147)*form.body/form.cross)**2))
    const y=from<-.1?Math.max(h,arc+(h-.049)*Math.max(.01,(.113-arc)/.064)):h
    pos.push(q*p-pivot.x,y-pivot.y,z-pivot.z)
    if(k>n&&i){
     const a=k-n-2,b=k-1,c=k,d=k-n-1
     if(q>0)idx.push(a,b,c,a,c,d)
     else idx.push(a,c,b,a,d,c)
    }
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
  part(g,body,0,0,0)
 }
 skin([[.0828,.1149,.098,.002],[.104,.116,.102,.005],[.124,.116,.103,.006],
  [.173,.1135,.105,.006],[.199,.1105,.104,.006],[.211,.107,.102,.006],
  [.219,.103,.098,.006],[.224,.098,.093,.003],[.226,.093,.089,.002]],body,1)
 skin([[-.134,.197,.082,.002],[-.125,.204,.091,.006],[-.084,.207,.092,.007],[-.036,.2075,.092,.008],[.029,.206,.092,.007],[.053,.201,.09,.004],[.055,.198,.088,.002]],0xf5edda)
 for(const q of [-1,1]){
  // A narrow panel gap and the sill continue the line of the front door.
  box(0x0d4048,.1069*q,.078,.0823,.002,.061,.0016)
  bar(0x53787c,V(.1081*q,.098,.084),V(.1086*q,.097,.11),.001)
  box(body,.097*q,.084,.088,.014,.053,.012)
  for(const z of [-.147,.147]){
   // The arch stays with the fender while tyres steer and roll.
   part(rim(.0445,.0048,6,29,Math.PI),0x101c24,q*.108,.04,z,0,Math.PI/2)
   part(rim(.0506,.0037,7,31,Math.PI),body,q*.107,.04,z,0,Math.PI/2)
   part(rim(.0468,.00066,4,27,Math.PI),0x588383,q*.1125,.04,z,0,Math.PI/2)
  }
  box(ink,.104*q,.037,0,.013,.012,.202)
  box(0x63838b,.111*q,.039,0,.001,.003,.19)
  // Recessed projectors, dark optical bowls and a paired running light.
  for(const [x,r] of [[.0795,.0093],[.0607,.00748]]){
   const cx=q*x
   round(0x111f28,cx,.0855,.2262,r+.00071,.0025,Math.PI/2)
   part(new T.TorusGeometry(r,.0011,6,24),0x889799,cx,.0855,.2277)
   round(0x415669,cx,.0855,.2279,r*.879,.001,Math.PI/2)
   part(new T.TorusGeometry(r*.774,.00086,5,24),0xfff0d3,cx,.0855,.229,0,0,0,1)
   round(0x122937,cx,.0855,.2292,r*.573,.00082,Math.PI/2)
   round(0xc1dbe0,cx,.0855,.2297,r*.356,.0006,Math.PI/2)
   round(0xfff6df,cx-.0006,.0869,.23,r*.204,.00058,Math.PI/2,0,1)
  }
  round(0x0c1621,q*.08,.048,.2272,.0083,.003,Math.PI/2)
  part(new T.TorusGeometry(.0062,.00078,5,19),0x7c9098,q*.08,.048,.2292)
  round(0x455561,q*.08,.048,.2291,.00542,.001,Math.PI/2)
  box(0xf9edd3,q*.08,.048,.2298,.0075,.0016,.0007,0,0,0,1)
  bar(chrome,V(.079*q,.198,.049),V(.101*q,.109,.104),.00154)
  bar(0x1b3438,V(.089*q,.195,.044),V(.086*q,.195,-.116),.0036)
  bar(chrome,V(.0905*q,.194,.045),V(.087*q,.194,-.119),.00148)
 }
 box(0x111f27,0,.084,.2235,.103,.022,.006)
 box(0x8fa5a8,0,.0967,.2249,.099,.0018,.003)
 box(body,0,.07,.222,.201,.0055,.007)
 box(0x70868d,0,.068,.226,.128,.0014,.0013)
 for(let i=-6;i<=6;i++)box(0x455e66,.0074*i,.084,.227,.00115,.017,.0014)
 for(let i=-1;i<=1;i++)box(0x54737b,0,.084+.007*i,.227,.093,.001,.0016)
 round(0xc8dad6,0,.085,.228,.008,.003,Math.PI/2)
 round(0x133843,0,.085,.23,.006,.0015,Math.PI/2)
 bar(chrome,V(-.003,.082,.231),V(.003,.088,.231),.0019)
 box(ink,0,.036,.206,.193,.013,.038)
 box(0x85989f,0,.038,.226,.117,.002,.006)
 box(dark,0,.036,0,.183,.029,.413)
 // The old solid sill filled the entire opening up to cushion height.
 // Keep the floor, engine bay and boot separate, with a real footwell.
 box(ink,0,.044,0,.201,.012,.343,0,0,0,2)
 box(0x28343d,0,.0505,-.034,.187,.004,.237,0,0,0,2)
 box(body,0,.071,-.182,.196,.059,.074)
 box(ink,0,.101,-.176,.186,.011,.055,0,0,0,2)
 box(ink,0,.107,-.144,.18,.007,.03,0,0,0,2)
 box(body,0,.069,.15,.196,.053,.126)
 box(dark,0,.071,.081,.18,.056,.02,0,0,0,2)
 for(const q of [-1,1]){
  const center=q*.045
  box(body,.097*q,.043,.003,.019,.013,.19)
  box(ink,.096*q,.051,.007,.021,.004,.152,0,0,0,2)
  box(0x798c8e,.098*q,.0534,.007,.012,.0009,.097)
  for(const z of [-.041,.055])box(dark,.098*q,.054,z,.009,.001,.004)
  box(0x161e24,center,.0538,.035,.065,.0027,.07,0,0,0,2)
  if(fine)for(let j=0;j<9;j++)box(0x303a41,center+(j-4)*.0057,.0554,.034,.0015,.00055,.054,0,0,0,2)
  // A sprung bucket on rails, piped bolsters and stitched insert.
  for(const side of [-1,1]){
   const x=center+side*.022
   box(0x45535a,x,.056,-.032,.007,.006,.084,0,0,0,2)
   box(0x273338,x,.061,-.034,.01,.008,.072,0,0,0,2)
   box(0x77503c,center+side*.0315,.073,-.032,.012,.022,.082,.013,0,0,2)
   box(0xb66d49,center+side*.031,.082,-.03,.012,.008,.079,-.025,0,0,2)
   box(0xe8aa77,center+side*.026,.083,-.029,.001,.001,.073,-.02,0,0,2)
   box(chrome,center+side*.013,.153,-.084,.0023,.019,.0023,.06,0,0,2)
  }
  box(0x4c3a31,center,.066,-.03,.074,.013,.088,0,0,0,2)
  box(tan,center,.075,-.03,.065,.015,.083,-.028,0,0,2)
  for(let j=-2;j<=2;j++)box(0x974e38,center+j*.0082,.0826,-.031,.00076,.0007,.066,-.028,0,0,2)
  // Rear cushion, narrow headrest posts and shoulder belt.
  box(0x603e31,center,.063,-.117,.083,.021,.059,0,0,0,2)
  box(tan,center,.075,-.114,.084,.016,.06,.012,0,0,2)
  box(0xa05d44,center,.105,-.132,.086,.069,.014,.14,0,0,2)
  box(tan,center,.105,-.1278,.068,.064,.009,.14,0,0,2)
  box(tan,center,.154,-.119,.041,.024,.015,.126,0,0,2)
  for(const side of [-1,1])box(0x6b7274,center+side*.012,.141,-.123,.002,.015,.003,.12,0,0,2)
  bar(0x292e30,V(.082*q,.151,-.14),V(.022*q,.082,-.116),.0041,2)
  box(0x232427,.014*q,.078,-.051,.005,.017,.006,-.29,0,0,2)
  box(0xcf453a,.014*q,.087,-.048,.004,.002,.005,-.29,0,0,2)
 }
 // Tunnel, brake, selector, two cup holders and rubber pedals.
 box(ink,0,.065,-.011,.0194,.027,.137,0,0,0,2)
 box(0x363f42,0,.078,-.011,.017,.009,.114,0,0,0,2)
 box(0x704838,0,.084,-.049,.019,.011,.036,0,0,0,2)
 for(const z of [-.022,-.008]){
  round(chrome,0,.0826,z,.0067,.0016)
  round(dark,0,.0834,z,.0058,.0012)
 }
 box(0x121c24,0,.082,.014,.012,.002,.022)
 box(chrome,0,.09,.014,.0028,.014,.0034,.15)
 box(ink,0,.097,.014,.008,.007,.011,.12)
 for(const x of [.026,.047]){
  bar(ink,V(x,.084,.064),V(x,.063,.055),.002,2)
  box(0x353d44,x,.061,.053,x<.04?.009:.016,.01,.003,-.35,0,0,2)
 }
 box(ink,0,.053,-.223,.204,.018,.017)
 box(0x677786,0,.053,-.232,.18,.003,.002)
 box(0x152331,0,.084,-.221,.17,.023,.004)
 box(chrome,0,.109,-.219,.139,.002,.006)
 box(0x18232c,0,.071,-.225,.064,.018,.004)
 const plate=document.createElement('canvas')
 plate.width=320;plate.height=76
 const sign=plate.getContext('2d')
 sign.fillStyle='#f7f3dc';sign.fillRect(0,0,320,76)
 sign.fillStyle='#123857';sign.fillRect(0,0,35,76)
 sign.fillStyle='#edfaf9';sign.font='bold 22px sans-serif';sign.fillText('S',9,59)
 sign.fillStyle='#172128';sign.font='bold 62px monospace';sign.fillText('SLN 084',47,60)
 const enamel=new T.CanvasTexture(plate);enamel.colorSpace=T.SRGBColorSpace
 const tag=new T.Mesh(new T.PlaneGeometry(.059,.014,10,3),new T.MeshStandardMaterial({map:enamel,roughness:.38}))
 tag.position.set(0,.071,-.2273);tag.rotation.y=Math.PI;root.add(tag)
 const frontTag=tag.clone();frontTag.geometry=tag.geometry.clone()
 frontTag.position.set(0,.055,.229);frontTag.rotation.set(0,0,0)
 root.add(frontTag)
 crush.push({g:tag.geometry,offset:tag.position,flip:-1},{g:frontTag.geometry,offset:frontTag.position,flip:1})
 box(0x98bcc3,0,.09,-.224,.013,.009,.002)
 box(0x145356,0,.09,-.2255,.008,.006,.002)
 box(ink,0,.124,-.173,.061,.002,.003,.4,0,.08)
 // A swept rear lip follows the crown and casts a shadow over the glass.
 skin([[-.159,.195,.078,.004],[-.15,.197,.088,.005],[-.135,.199,.091,.005],[-.123,.201,.09,.004]],body)
 box(ink,0,.191,-.137,.172,.004,.036)
 box(body,0,.194,-.135,.18,.006,.035)
 skin([[-.224,.099,.089,.004],[-.221,.108,.096,.006],[-.209,.113,.103,.009],
  [-.183,.116,.104,.008],[-.161,.117,.102,.007],[-.127,.1146,.101,.0024]],body,-1)
 // Rear apron, lower grille and fluted corners.
 box(0x14222c,0,.038,-.214,.173,.015,.029)
 for(const s of [-1,1]){
  bar(0x364c51,V(.05*s,.034,-.229),V(.086*s,.036,-.226),.0018)
  for(let i=1;i<4;i++)box(0x465b64,.013*s*i,.032,-.219,.0013,.011,.021,-.27)
  bar(0xff654b,V(s*.055,.082,-.229),V(s*.098,.082,-.23),.00166,1)
  bar(0xc73129,V(s*.097,.081,-.23),V(s*.103,.084,-.219),.00285,1)
  bar(0x4d797a,V(s*.095,.104,-.217),V(s*.065,.107,-.22),.00111)
  // High beltline, tapered side crease and recess for the back door.
  doorSkin(s,-.128,-.0618,V())
  box(0x163a43,.1077*s,.091,-.126,.00121,.019,.0011)
  bar(0x487673,V(.107*s,.088,-.061),V(.107*s,.091,-.124),.0012)
  bar(0x14292e,V(.106*s,.066,-.119),V(.106*s,.061,-.106),.00176)
  bar(0x133339,V(.108*s,.096,-.083),V(.108*s,.096,-.108),.0042)
  box(chrome,.1096*s,.097,-.0955,.003,.0032,.023)
  box(ink,.105*s,.114,-.108,.002,.003,.095)
  box(chrome,.106*s,.1121,-.108,.002,.0012,.094)
  box(0x203f40,.108*s,.078,-.061,.001,.058,.0017)
 }
 // Offset fuel flap on the right quarter.
 round(0x173239,-.1084,.087,-.192,.011,.0013,0,Math.PI/2)
 round(body,-.1092,.087,-.192,.0097,.00125,0,Math.PI/2)
 box(chrome,0,.037,-.224,.132,.004,.014)
 for(const sign of [-1,1]){
  round(0xa8b9bd,sign*.069,.034,-.224,.007,.019,Math.PI/2)
  round(0x141e25,sign*.069,.034,-.234,.0054,.0017,Math.PI/2)
  box(ink,sign*.074,.207,-.037,.006,.006,.165)
  box(0x92a3a8,sign*.074,.21,-.037,.005,.002,.154)
  for(const end of [-1,1])box(ink,.074*sign,.205,-.037+end*.072,.01,.01,.024)
 }
 box(0xde4533,0,.19,-.154,.072,.004,.004,0,0,0,1)
 box(body,0,.088,.153,.19,.031,.131,.077)
 box(body,0,.098,-.188,.19,.024,.061,-.088)
 box(ink,0,.060,.221,.175,.029,.008)
 box(ink,0,.045,-.221,.193,.013,.012)
 for(let i=0;i<4;i++)box(0x46606a,0,.053+i*.005,.2255,.117,.0011,.003)
 for(const q of [-1,1]){
  box(ink,.101*q,.073,-.122,.006,.063,.091,0,0,0,2)
  box(ink,.104*q,.072,-.061,.002,.049,.002)
  box(ink,.075*q,.086,.219,.055,.022,.012)
  box(0xfff6dd,.075*q,.0966,.2265,.049,.00141,.0015,0,.025*q,0,1)
  bar(0xffb135,V(q*.094,.0961,.225),V(q*.102,.095,.215),.0016,1)
  for(let i=-1;i<=1;i++)box(0xf39c34,.103*q,.085+i*.003,.218,.004,.0017,.009,0,.09*q,0,1)
  box(0x3a1b26,.077*q,.089,-.222,.053,.022,.01,0,-.07*q,0)
  box(0x931d19,.077*q,.089,-.225,.048,.016,.007,0,-.07*q,0,1)
  box(0xff5746,.077*q,.095,-.2289,.045,.002,.002,0,-.07*q,0,1)
  box(0xff5746,.099*q,.09,-.2289,.002,.011,.002,0,-.07*q,0,1)
  box(0xfcf1e7,.058*q,.094,-.228,.011,.004,.002,0,-.07*q,0,1)
  box(0xffb449,.079*q,.088,-.228,.034,.003,.001,0,0,0,1)
  for(let i=-4;i<=4;i++){
   const x=.079+i*.0038
   box(i%2?0xff866a:0xfa4437,x*q,.084,-.229+i*.00023,.00182,.0038,.00075,0,-.07*q,0,1)
  }
  box(body,.096*q,.057,.212,.022,.029,.024)
  box(0x131c23,q*.096,.052,.2245,.0095,.015,.003)
  for(let j=0;j<3;j++)box(0x43505c,q*.096,.047+j*.004,.226,.008,.001,.0008)
  box(0x152633,.098*q,.042,.201,.015,.011,.041)
  bar(0x4e8582,V(.103*q,.071,.19),V(.103*q,.067,.22),.00136)
  box(dark,.080*q,.047,.226,.024,.009,.003)
  box(ink,.099*q,.044,0,.015,.008,.226)
  for(const j of [-1,1]){
   const ax=new T.Group()
   ax.name=(j>0?'front':'rear')+(q>0?'Left':'Right');ax.position.set(.097*q,.040,.147*j);root.add(ax)
   const spinGroup=new T.Group()
   spinGroup.name=ax.name;ax.name+='Mount'
   ax.scale.z=form.cross/form.body
   ax.add(spinGroup)
   // The caliper steers with the knuckle but does not spin with the disc.
   const caliper=fine?new T.Group():null
   if(caliper){
    ax.add(caliper);parent=caliper
    box(0x933d2c,q*.01816,.002,-j*.0176,.0019,.014,.0067)
    box(0x55291e,q*.01843,.002,-j*.0184,.0018,.006,.0058)
    box(0xcd6b4b,q*.01912,.002,-j*.0169,.00056,.009,.0008)
   }
   axles.push({ax,spinGroup,caliper})
   parent=spinGroup
   round(0x0a0e13,0,0,0,.0397,.029,0,Math.PI/2,2)
   for(const k of [-1,0,1])round(0x151b21,.009*k,0,0,.04,.0074,0,Math.PI/2,2)
   part(new T.TorusGeometry(.0329,.0061,fine?10:6,segments),0x181d24,q*.012,0,0,0,Math.PI/2,0,2)
   part(new T.TorusGeometry(.026,.0014,6,segments),0x98acb2,q*.0187,0,0,0,Math.PI/2)
   part(new T.TorusGeometry(.023,.00075,5,segments),0x637482,q*.0183,0,0,0,Math.PI/2)
   // Embossed sidewall, vented rotor and two staggered shoulder grooves.
   if(fine){
    for(const r of [.0301,.0352])part(new T.TorusGeometry(r,.00052,4,segments),0x242933,q*.0177,0,0,0,Math.PI/2,0,2)
    for(let i=0;i<28;i++){
     const a=i*Math.PI/14,s=Math.sin(a),c=Math.cos(a)
     for(const side of [-1,1])box(0x090d11,side*.0094,.03994*c,.03994*s,.0071,.00028,.0011,a,side*.28,0,2)
     if(i%2===0)box(ink,.01826*q,.01725*c,.01725*s,.00038,.0013,.0013,a)
    }
   }
   round(0x222a32,.016*q,0,0,.027,.003,0,Math.PI/2)
   round(0x53616b,.0177*q,0,0,.020,.001,0,Math.PI/2)
   round(0x24333e,.0181*q,0,0,.0123,.001,0,Math.PI/2)
   round(0x81929b,.018*q,0,0,.0095,.003,0,Math.PI/2)
   for(const s of [-1,1])part(castSpokes(q,.04,5,s),s===1?0xdde4e4:0x899da6,q*.02076,0,0)
   for(let k=0;k<5;k++){
    const angle=k*Math.PI*.4
    box(0x242d35,q*.0184,.015*Math.sin(angle+.63),.015*Math.cos(angle+.63),.0009,.0033,.0013,-angle-.63)
    round(0x53616c,.0206*q,.0062*Math.sin(2*k*Math.PI/5),.0062*Math.cos(2*k*Math.PI/5),.0012,.0016,0,Math.PI/2)
   }
   round(ink,.020*q,0,0,.0046,.002,0,Math.PI/2)
   box(chrome,.02112*q,0,0,.0003,.005,.0013,-.68)
   parent=root
   part(rim(.046,.0034,6,24,Math.PI),0x162730,.106*q,.041,.147*j,0,Math.PI/2)
   part(rim(.048,.0017,6,24,Math.PI),body,.106*q,.042,.147*j,0,Math.PI/2)
  }
  // A and C pillars, seats, headrests and mirrors.
  bar(ink,V(.102*q,.106,.103),V(.086*q,.198,.044),.009,2)
  bar(body,V(.104*q,.107,.103),V(.089*q,.199,.045),.006)
  bar(body,V(.099*q,.105,-.164),V(.082*q,.195,-.118),.025)
  box(ink,.095*q,.15,-.061,.008,.092,.013,0,0,.12*q,2)
  box(ink,.099*q,.103,-.11,.013,.024,.084,0,0,0,2)
  box(0x214348,.104*q,.106,-.119,.0015,.009,.002)
  box(tan,.045*q,.112,-.086,.075,.083,.018,.13,0,0,2)
  box(tan,.045*q,.163,-.093,.044,.025,.015,.04,0,0,2)
  for(const s of [-1,1]){
   box(0x96543b,.045*q+.0298*s,.111,-.078,.012,.076,.014,.13,0,0,2)
   box(0xf1ba80,.045*q+.0252*s,.111,-.0707,.00079,.072,.00084,.13,0,0,2)
   if(s===1)bar(0x2c3137,V(q*.087,.166,-.062),V(q*.089,.106,-.064),.004,2)
  }
  for(let i=-2;i<=2;i++)box(0xa65d40,.045*q+.009*i,.115,-.077,.001,.06,.001,.13,0,0,2)
  box(0x283843,q*.094,.082,-.109,.011,.053,.093,0,0,0,2)
  if(q>0){
   root.add(door);door.position.set(.103,.096,.083);parent=door
  }
  pane([q*.102,.113,-.061],[q*.102,.113,.101],[q*.086,.194,.045],[q*.086,.194,-.061],true)
  const shift=q>0?door.position:V()
  const panel=(c,x,y,z,...a)=>box(c,x-shift.x,y-shift.y,z-shift.z,...a)
  panel(body,.102*q,.082,.011,.007,.064,.142)
  doorSkin(q,-.0596,.0818,shift)
  panel(ink,.105*q,.114,.011,.002,.003,.14)
  panel(chrome,.106*q,.1121,.011,.002,.0012,.139)
  panel(0x153c3d,.108*q,.098,-.037,.002,.0059,.028)
  panel(ink,.097*q,.107,.011,.009,.018,.142,0,0,0,2)
  panel(0x222c34,.097*q,.078,.012,.008,.043,.133,0,0,0,2)
  panel(0x946449,.092*q,.084,.005,.008,.012,.101,0,0,0,2)
  panel(0x42494e,.091*q,.064,.006,.01,.008,.082,0,0,0,2)
  panel(0x111d26,.092*q,.098,.031,.007,.009,.023,0,0,0,2)
  panel(chrome,.088*q,.099,.031,.003,.003,.019,0,0,0,2)
  panel(ink,.087*q,.193,-.008,.005,.004,.105,0,0,0,2)
  panel(ink,.095*q,.151,-.059,.006,.084,.005,0,0,.193*q,2)
  panel(ink,.107*q,.062,.011,.002,.004,.14)
  panel(chrome,.107*q,.066,.011,.002,.001,.139)
  panel(0x2c5355,.107*q,.079,.082,.001,.048,.002)
  panel(0x9e6049,.094*q,.093,.011,.006,.009,.119,0,0,0,2)
  panel(chrome,.1096*q,.099,-.037,.003,.0034,.023)
  panel(ink,.112*q,.119,.075,.019,.005,.009)
  panel(body,.121*q,.126,.076,.027,.017,.013)
  panel(ink,.121*q,.126,.069,.026,.016,.004)
  panel(0x6f98a7,.121*q,.126,.0668,.023,.012,.002)
  panel(0xfab05d,.129*q,.123,.078,.009,.002,.011,0,0,0,1)
  panel(0x447574,.108*q,.092,.014,.001,.00088,.135)
  panel(0x466867,.108*q,.072,.012,.0009,.001,.132)
  parent=root
 }
 box(0xf1e6cc,0,.198,-.037,.182,.009,.183)
 box(0xf7f1de,0,.202,-.036,.156,.003,.148)
 box(ink,0,.192,-.037,.174,.004,.18,0,0,0,2)
 const overhead=parent=new T.Group()
 root.add(overhead)
 box(dark,0,.179,.053,.003,.025,.004)
 box(ink,0,.174,.053,.039,.012,.004)
 box(0x1b343e,0,.174,.0509,.036,.009,.0005)
 parent=root
 // Layered dash, glovebox, vents and illuminated instrument panel.
 box(0x243341,0,.101,.076,.191,.029,.058,-.055,0,0,2)
 box(0x15232f,0,.113,.086,.191,.007,.042,.055,0,0,2)
 box(tan,0,.101,.046,.186,.008,.004,0,0,0,2)
 box(0x86a9a7,0,.106,.046,.182,.001,.003)
 for(const q of [-1,1])for(let j=0;j<3;j++)box(ink,q*.075,.099+j*.002,.043,.026,.0014,.002)
 // A trimmed dash with a live moving map, recessed controls and twin dials.
 box(0x192936,0,.083,.043,.184,.031,.027,-.21,0,0,2)
 box(0x0e1d27,.042,.099,.028,.024,.017,.019,-.12,0,0,2)
 const dashX=-.0095
 box(0x192c38,dashX,.09,.031,.044,.021,.014,-.21,0,0,2)
 box(ink,dashX,.109,.042,.044,.028,.005,.11)
 box(0x86a1a1,dashX,.109,.0394,.0414,.0252,.0011,.11)
 for(let i=0;i<26;i++)box(0xbd9669,-.089+i*.007,.111,.063,.0038,.0006,.0009)
 for(let i=0;i<41;i++)box(0xe3a769,-.091+i*.0045,.1027,.0439,.0026,.00044,.00045)
 for(const i of [-1,1]){
  round(chrome,dashX+i*.015,.091,.041,.0036,.002,Math.PI/2)
  round(ink,dashX+i*.015,.091,.0398,.0029,.001,Math.PI/2)
  box(0x648689,dashX+i*.004,.091,.041,.006,.0037,.0013)
 }
 const route=document.createElement('canvas')
 route.width=320;route.height=186
 const navigation=route.getContext('2d'),mini=new T.CanvasTexture(route)
 mini.colorSpace=T.SRGBColorSpace
 const lcd=new T.Mesh(new T.PlaneGeometry(.04,.023),new T.MeshBasicMaterial({map:mini}))
 lcd.position.set(dashX,.109,.0381);lcd.rotation.set(.11,Math.PI,0)
 root.add(lcd)
 const instruments=document.createElement('canvas')
 instruments.width=512;instruments.height=256
 const painter=instruments.getContext('2d')
 painter.fillStyle='#070e18';painter.fillRect(0,0,512,256)
 box(ink,.042,.111,.057,.059,.026,.023,.16,0,0,2)
 box(0x1a2832,.042,.123,.051,.058,.004,.022,.11,0,0,2)
 for(const q of [-1,1]){
  const x=.042+.012*q,cx=256-q*128
  round(chrome,x,.112,.045,.0118,.003,Math.PI/2)
  round(0x27333e,x,.112,.044,.01135,.003,Math.PI/2)
  painter.save();painter.translate(cx,128)
  const radial=painter.createRadialGradient(0,0,5,0,0,124)
  radial.addColorStop(0,'#182936');radial.addColorStop(.59,'#0c1b28');radial.addColorStop(1,'#314552')
  painter.fillStyle=radial;painter.beginPath();painter.arc(0,0,125,0,Math.PI*2);painter.fill()
  painter.textAlign='center';painter.textBaseline='middle'
  painter.fillStyle='#a7bcc8';painter.font='bold 18px sans-serif'
  painter.fillText(q<0?'km/h':'×1000',0,59)
  for(let i=0;i<=40;i++){
   const a=(i/40-.5)*4.24
   painter.fillStyle=i>=34?'#ff9562':i%5?'#98b5b9':'#d7ffed'
   painter.save();painter.rotate(a)
   painter.fillRect(-2,-115,i%5?3:5,i%5?8:19)
   painter.restore()
   painter.font='bold 23px sans-serif'
   if(i%5===0)painter.fillText(String(i/5*(q<0?20:1)),Math.sin(a)*79,-Math.cos(a)*79)
  }
  painter.restore()
 }
 const faceMap=new T.CanvasTexture(instruments);faceMap.colorSpace=T.SRGBColorSpace;faceMap.anisotropy=4
 const faceMaterial=new T.MeshBasicMaterial({map:faceMap})
 for(const q of [-1,1]){
  const circle=new T.CircleGeometry(.01081,46)
  const uv=circle.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*.5+(q<0?.5:0))
  const dial=new T.Mesh(circle,faceMaterial)
  dial.position.set(.042+.012*q,.112,.0407);dial.rotation.y=Math.PI;root.add(dial)
  round(0x80a3aa,.042+.012*q,.112,.0397,.0018,.001,Math.PI/2)
 }
 root.add(wheel)
 wheel.position.set(.042,.111,.024);wheel.rotation.x=.27
 parent=wheel
 part(new T.TorusGeometry(.023,.0026,12,56),ink,0,0,0,0,0,0,2)
 part(new T.TorusGeometry(.023,.00272,12,5,.126),0xf5b365,0,0,0,0,0,Math.PI/2-.063,1)
 for(let i=0;i<68;i++){
  const a=i*Math.PI/34
  box(0x876442,.0212*Math.sin(a),.0212*Math.cos(a),-.0021,.0011,.00033,.00027,0,0,-a,2)
 }
 part(new T.TorusGeometry(.0089,.0009,6,32),0x96aaad,0,0,0)
 round(ink,0,0,0,.0085,.007,Math.PI/2)
 round(chrome,0,0,-.004,.003,.001,Math.PI/2)
 box(0x35424c,0,0,0,.045,.004,.003)
 box(0x35424c,0,-.012,0,.005,.021,.003)
 box(0x1d666e,0,0,-.0046,.004,.004,.0005,0,0,.785)
 box(chrome,0,.0017,-.0017,.042,.0006,.0005)
 box(0x67757b,0,-.014,-.0016,.001,.013,.0006)
 const arms=[]
 for(const q of [-1,1]){
  box(0x101d25,q*.014,.00018,-.00192,.008,.0036,.001)
  for(let k=0;k<3;k++)box(k===1?0xffb96c:0xb7cec9,q*(.01185+.0022*k),.0005,-.00252,.0011,.00046,.0003,0,0,0,1)
  const grip=parent=new T.Group()
  wheel.add(grip)
  const palm=new T.SphereGeometry(.0053,16,9)
  palm.scale(.95,1.15,1.08)
  part(palm,0xd68e65,q*.0222,.005,-.0011,0,0,q*.17,2)
  for(let j=0;j<4;j++){
   const x=q*(.02095-j*.00046),y=.00215+j*.00229
   const finger=new T.SphereGeometry(.00139,10,6)
   finger.scale(2.54,.92,1.14)
   part(finger,0xe0a078,x,y,-.0039,0,0,q*.2,2)
   const tip=new T.SphereGeometry(.00126,9,5)
   tip.scale(.93,.88,1.62)
   part(tip,0xf1b78e,x-.0027*q,y-.00051,-.00281,0,0,q*.23,2)
  }
  const thumb=new T.SphereGeometry(.00188,11,7);thumb.scale(1.06,2.08,1.)
  part(thumb,0xe4a57c,q*.0187,.0064,-.0051,0,0,q*.69,2)
  // Palms turn with the rim. Each elbow stays beside the driver's seat.
  // Model the wrist and sleeve in elbow space so neither crosses the glass.
  parent=new T.Group();root.add(parent)
  const segment=(c,y,h,r0,r1,m=2)=>part(new T.CylinderGeometry(r0,r1,h,18),c,0,y,0,0,0,0,m)
  segment(0xd89670,-.097,.214,.0046,.00432)
  segment(0x213e51,-.585,.827,.00562,.0087)
  segment(0x162838,-.211,.09,.00581,.006)
  segment(0x536c76,-.258,.012,.00619,.00618)
  if(q===1){
   segment(0x8f5936,-.123,.062,.00503,.00511)
   // Wristwatch coordinates use a longitudinal scale in this group.
   const face=new T.CylinderGeometry(.0034,.0034,.0013,20)
   face.rotateX(Math.PI/2);face.scale(1,17,1)
   part(face,0xc49b70,0,-.123,-.0049)
   const dial=new T.CylinderGeometry(.00288,.00288,.001,20)
   dial.rotateX(Math.PI/2);dial.scale(1,17,1)
   part(dial,0x12333a,0,-.123,-.00542,0,0,0,2)
   box(0xdcf3e7,0,-.125,-.00606,.0031,.007,.00028,0,0,0,1)
  }
  arms.push({q,grip,group:parent,hand:V(),elbow:V(.042+.044*q,.081,-.024)})
  parent=wheel
 }
 const occupant=parent=new T.Group()
 root.add(occupant)
 function oval(c,x,y,z,w,h,l){
  const g=new T.SphereGeometry(1,16,10)
  g.scale(w,h,l);part(g,c,x,y,z,0,0,0,2)
 }
 oval(0x213e51,.042,.115,-.058,.038,.039,.024)
 oval(0x152d42,.042,.139,-.059,.023,.011,.019)
 oval(0xc28662,.042,.145,-.054,.012,.014,.011)
 oval(0xe9ab7d,.042,.163,-.049,.0146,.0185,.016)
 oval(0x362521,.042,.174,-.052,.0168,.0118,.0176)
 oval(0x2b211e,.042,.163,-.061,.0146,.0136,.009)
 oval(0x32241e,.036,.177,-.041,.012,.008,.012)
 for(const i of [-1,1]){
  oval(0x284053,.042+i*.035,.115,-.046,.014,.026,.019)
  bar(0x213e51,V(.042+i*.033,.115,-.048),V(.042+i*.044,.081,-.024),.017,2)
  oval(0xe3a277,.042+i*.0145,.161,-.051,.003,.004,.003)
  oval(0x262226,.042+i*.0058,.165,-.0348,.0013,.0012,.001)
 }
 parent=root
 for(const [group,packs] of store)packs.forEach((b,i)=>{
  // Remap panel heights in body space before the moving door is hinged.
  if(group===root||group===door||group===overhead||group===occupant){
   const start=group===door?door.position.y:0
   for(let k=1;k<b.p.length;k+=3)if(b.p[k]+start>.111){
    b.p[k]=cabin(b.p[k]+start)-start
    b.n[k]/=.819
   }
  }
  const g=new T.BufferGeometry()
  for(const [k,a] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3))
  g.setIndex(b.faces)
  if(i===0)g.setAttribute('strain',new T.BufferAttribute(new Uint8Array(g.attributes.position.count),1,true))
  if(group===root||group===door)crush.push({g,offset:group===door?door.position:V(),flip:1,lit:i===1})
  if(b.ranges.length)sections.push({a:g.attributes.color,ranges:b.ranges})
  const mesh=new T.Mesh(g,surfaces[i])
  mesh.castShadow=mesh.receiveShadow=i!==1
  group.add(mesh)
 })
 // Ground contact and a pair of soft headlight footprints, no scene-wide point lights.
 const contactLevels=new T.Vector4()
 function pool(w,l,x,z,c,add){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,
   uniforms:{color:{value:new T.Color(c)},intensity:{value:add?0:.78},ground:{value:contactLevels}},
   vertexShader:add?'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}':`
    varying vec2 st;uniform vec4 ground;
    void main(){
     // Both axles follow the same suspension samples as the wheels.
     st=position.xy;
     vec2 mixAt=clamp(.5+st*vec2(1.,-1.)/vec2(.194,.294),0.,1.);
     float road=mix(mix(ground.w,ground.z,mixAt.x),mix(ground.y,ground.x,mixAt.x),mixAt.y);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(st,road,1.);
    }`,
   fragmentShader:`varying vec2 st;uniform vec3 color;uniform float intensity;
    void main(){
     ${add?'vec2 p=st*2.-1.;float f=1.-smoothstep(.13,1.,dot(p,p));':`
     vec2 q=abs(st),p=q/vec2(.169,.313);
     float body=1.-smoothstep(.058,.946,dot(p*p,p*p));
     vec2 tyre=(q-vec2(.097,.147))/vec2(.036,.051);
     float f=.663*body+.607*(1.-smoothstep(.025,1.,dot(tyre,tyre)));
     `}
     gl_FragColor=vec4(color,intensity*min(f,1.));
    }`})
  const m=new T.Mesh(new T.PlaneGeometry(w,l,add?1:6,add?1:8),mat)
  m.position.set(x,.003,z);m.rotation.x=-Math.PI/2;m.renderOrder=7;root.add(m)
  return m
 }
 pool(.34,.64,0,0,0x050b13,false)
 const beam=[1,1]
 const lights=[-1,1].map(q=>pool(.49,1.26,.106*q,.68,0xffe9b5,true))
 const reversePool=pool(.52,.64,0,-.432,0xfff4d9,true)
 reversePool.name='reversePool';reversePool.visible=false
 // Working instrument needles and an overhead clock, both from the live trip.
 const needles=[]
 for(const q of [-1,1]){
  const pivot=new T.Group(),needle=new T.Mesh(new T.BoxGeometry(.00061,.008,.00048),new T.MeshBasicMaterial({color:0xff8e51}))
  needle.position.y=.0031;pivot.add(needle);pivot.position.set(.042+.012*q,.112,.04022)
  root.add(pivot);needles.push(pivot)
 }
 const strip=document.createElement('canvas')
 strip.width=288;strip.height=72
 const ctx=strip.getContext('2d'),texture=new T.CanvasTexture(strip)
 texture.colorSpace=T.SRGBColorSpace
 const mirror=new T.Mesh(new T.PlaneGeometry(.0355,.0088),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}))
 mirror.rotation.y=Math.PI;mirror.position.set(0,cabin(.174),.0505);mirror.scale.y=.819;overhead.add(mirror)
 const tailMat=new T.MeshBasicMaterial({color:0xff3621})
 const reverseMat=new T.MeshBasicMaterial({color:0x8e9b9e})
 for(const q of [-1,1]){
  const light=new T.Mesh(new T.BoxGeometry(.04,.004,.001,7,1,1),tailMat)
  light.position.set(q*.078,.084,-.229);root.add(light);crush.push({g:light.geometry,offset:light.position,flip:1})
  const bulb=new T.Mesh(new T.BoxGeometry(.011,.004,.0014,2,1,1),reverseMat)
  bulb.position.set(q*.051,.084,-.229);root.add(bulb);crush.push({g:bulb.geometry,offset:bulb.position,flip:1})
 }
 let spin=0,readout='',navTick=null,appearance='',lower=0
 const mixColor=(t,f)=>new T.Color(t).multiplyScalar(f)
 function applyCharacter(force=false){
  const dye=MayorDesk.dye,paint=MayorDesk.paint,skin=MayorDesk.skin,hair=MayorDesk.hair
  const key=String(paint)+dye
  if(!paint||!force&&key===appearance)return
  appearance=key
  const palette=[new T.Color(paint),mixColor(paint,.42),mixColor(paint,1.32),new T.Color(dye),mixColor(dye,.46),
   new T.Color(skin),mixColor(skin,1.13),mixColor(skin,.72),new T.Color(hair)]
  for(const {a,ranges} of sections){
   for(const [from,to,b] of ranges){
    const c=palette[b]
    for(let i=from;i<to;i++)a.setXYZ(i,c.r,c.g,c.b)
   }
   a.needsUpdate=true
  }
 }
 function roll(open,dt){
  const goal=open?.982:0
  if(Math.abs(lower-goal)<.0001)return
  const span=Math.min(.24,dt*2.1)
  lower+=Math.max(-span,Math.min(span,goal-lower))
  for(const {pane,coords:v} of rollers){
   pane.visible=lower<.98
   const set=pane.geometry.attributes.position
   for(const i of [2,3])for(let j=0;j<3;j++)set.array[i*3+j]=(1-lower)*v[i*3+j]+lower*v[(3-i)*3+j]
   set.needsUpdate=true
  }
 }
 // Use the original mesh on every repair and impact. Move even the small
 // trim and plates in the same body-space field. Wheels, windows and driver
 // have their own pivots outside this list. No geometry work while cruising.
 let lastBody,damageStamp='',oldWear=0,oldPaint
 function shapePanels(){
  const body=MayorDesk.bodywork
  if(lastBody===body&&oldPaint===appearance)return
  lastBody=body
  // A LAN refresh can replace the object without changing its shape.
  // Two cars with equal total wear need not have the same damaged wing.
  const damage=MayorDesk.wear,stamp=damage?JSON.stringify(body):''
  if(damageStamp===stamp&&oldPaint===appearance)return
  const reset=oldWear>0
  damageStamp=stamp;oldWear=damage;oldPaint=appearance
  if(!damage&&!reset)return
  for(const part of crush){
   const {position,normal,color,strain}=part.g.attributes
   if(strain){strain.array.fill(0);strain.needsUpdate=true}
   if(!part.raw){
    part.raw=position.array.slice();part.norm=normal.array.slice()
    if(color)part.tint=color.array.slice()
   }else{
    position.array.set(part.raw);normal.array.set(part.norm)
    if(color){color.array.set(part.tint);color.needsUpdate=true}
    position.needsUpdate=normal.needsUpdate=true
   }
  }
  applyCharacter(true)
  beam[0]=beam[1]=1
  const hits=damage?MayorDesk.damage().hits:[]
  frontGlass(hits);backGlass(hits)
  if(!damage)return
  const bend=CarImpact.field(form,StreetUnits.metres,hits),p={}
  for(const i of [0,1])if(bend(i?.075:-.075,.086,.226,p))beam[i]=Math.max(.16,1-p.rub*1.7)
  for(const part of crush){
   const {g,raw,offset,flip,norm}=part,{position,normal,color,strain}=g.attributes
   let changed=false
   for(let i=0;i<raw.length;i+=3){
    const x=raw[i]*flip+offset.x,y=raw[i+1]+offset.y,z=raw[i+2]*flip+offset.z
    if(!bend(x,y,z,p))continue
    changed=true
    position.array[i]+=p.x*flip;position.array[i+1]+=p.y;position.array[i+2]+=p.z*flip
    if(strain)strain.array[i/3]=Math.round(255*p.rub)
    if(color){
     // Compressed metal goes dark in the crease, exposed edges lose paint.
     const scuff=part.lit?0:Math.max(0,p.rub-.62)*.53
     const shade=part.lit?Math.max(.055,1-2.35*p.rub):1-.94*p.rub
     for(let j=i;j<i+3;j++)color.array[j]=color.array[j]*shade+scuff
    }
   }
   if(!changed)continue
   g.computeVertexNormals()
   // Preserve authored highlights (in particular rounded trim and bevels)
   // where the collision did not reach the mesh.
   for(let i=0;i<raw.length;i+=3)if(position.array[i]===raw[i]&&position.array[i+1]===raw[i+1]&&position.array[i+2]===raw[i+2]){
    normal.array[i]=norm[i];normal.array[i+1]=norm[i+1];normal.array[i+2]=norm[i+2]
   }
   position.needsUpdate=normal.needsUpdate=true
   if(color)color.needsUpdate=true
  }
 }
 const armAxis=V(0,1,0),toward=V()
 function update(angle,steer,distance,night,driver,speed,yaw,hour,braking,frame,blend,dt=1/60){
  const km=StreetUnits.speed(speed)
  const time=Math.floor(hour*60),clock=String(Math.floor(time/60)%24).padStart(2,'0')+':'+String(time%60).padStart(2,'0')
  const label=clock+'/'+km
  if(label!==readout){
   readout=label
   ctx.fillStyle='#0e1b22';ctx.fillRect(0,0,288,72)
   ctx.textBaseline='middle';ctx.fillStyle='#bce8e3';ctx.font='500 37px monospace'
   ctx.fillText(clock,14,39);ctx.fillStyle='#577079';ctx.fillRect(139,15,2,42)
   ctx.fillStyle='#fff5d1';ctx.font=km>=100?'bold 33px monospace':'bold 43px monospace';ctx.fillText(String(km).padStart(2,'0'),156,38)
   ctx.fillStyle='#afd6cc';ctx.font='500 21px sans-serif';ctx.fillText('км/ч',218,42)
   texture.needsUpdate=true
  }
  const trip=StreetPlay.state
  applyCharacter();shapePanels();roll(trip?.windows,dt)
  if(driver&&navTick!==trip.mapTime){
   navTick=trip.mapTime
   navigation.fillStyle='#182c34';navigation.fillRect(0,0,320,186)
   navigation.drawImage(document.getElementById('walkMap'),0,65,336,206,0,0,320,186)
   navigation.fillStyle='#0a1825ed';navigation.fillRect(0,142,320,44)
   // Keep the surface label on the passenger side of the wheel. At
   // full lock the driver's wrist crosses the left part of the LCD.
   navigation.fillStyle='#aedbcd';navigation.font='600 26px system-ui'
   navigation.textAlign='right';navigation.fillText(frame.label,259,174,117)
   navigation.textAlign='left';navigation.fillStyle='#577079';navigation.fillRect(269,152,2,25)
   navigation.fillStyle='#ffbf77';navigation.fillText(StreetUnits.gear(speed,frame),280,174,36)
   mini.needsUpdate=true
  }
  const cabin=driver&&!trip.chase&&!trip.lookingBack
  occupant.visible=driver&&!cabin
  const narrow=cabin&&innerWidth/innerHeight<.73
  overhead.position.set(narrow?.042:0,narrow?.0065:0,0)
  windshield.uniforms.inside.value=cabin?1:0
  needles[0].rotation.z=-2.12+Math.min(1,km/160)*4.24
  needles[1].rotation.z=-2.12+Math.min(1,(MayorDesk.empty()?0:(frame.rpm||832))/8000)*4.24
  tailMat.color.setHex(braking?0xffb097:night>.5?0xff6247:0xb71a12)
  door.rotation.y=-angle*1.18
  // Camera looks down +Z. Local +X is the driver's left, so the
  // 12 o'clock marker must move towards +X for positive steering.
  wheel.rotation.z=-steer*2.04
  const reach=smooth(.72,.984,blend)
  for(const {group,q,grip,hand,elbow} of arms){
   group.visible=grip.visible=reach>.001
   if(!group.visible)continue
   grip.position.set(q*(1-reach)*.009,-(1-reach)*.024,-(1-reach)*.021)
   hand.set(q*.023,.003,-.0029).add(grip.position).applyQuaternion(wheel.quaternion).add(wheel.position)
   group.position.copy(hand)
   toward.subVectors(hand,elbow)
   group.scale.y=toward.length()
   group.quaternion.setFromUnitVectors(armAxis,toward.normalize())
  }
  spin=(spin+distance/form.radius)%(Math.PI*2)
  for(const {ax,spinGroup,caliper} of axles){
   const {x,z}=ax.position,t=Math.tan(steer)
   const angle=z>0?Math.atan2(2*form.axle*t,2*form.axle-x*form.cross*t):0
   spinGroup.rotation.set(spin,angle,0,'YXZ')
   if(caliper)caliper.rotation.y=angle
   const index=(z>0?0:2)+(x>0?0:1),tyre=frame.tyres[index]
   const travel=(tyre.y+.0006-frame.y-z*form.body*Math.sin(frame.pitch))/form.cross-x*Math.sin(frame.roll)
   ax.position.y=.04+Math.min(.024,Math.max(-.029,travel))
   contactLevels.setComponent(index,Math.min(.075,Math.max(-.075,travel)))
  }
  for(let i=0;i<2;i++)lights[i].material.uniforms.intensity.value=driver?.075*night*beam[i]:0
  const backing=driver&&(trip.parking||speed<StreetUnits.local(-.04))
  reverseMat.color.setHex(backing?0xfffbe4:0x8e9b9e)
  reversePool.visible=!!backing&&night>.09
  reversePool.material.uniforms.intensity.value=backing?.09*night:0
 }
 function inspect(canvas,hit){
  applyCharacter();shapePanels()
  // Copy only transforms. Geometry and paint are the actual street car.
  // Render into a small texture on demand, using the game's GL context.
  const model=root.clone(true),stage=new T.Scene(),ctx=canvas.getContext('2d')
  model.position.set(0,0,0);model.rotation.set(0,0,0);model.visible=true
  for(const child of model.children)if(child.renderOrder===7)child.visible=false
  const {width:w,height:h}=canvas
  const key=new T.DirectionalLight(0xffedd0,2.32),fill=new T.DirectionalLight(0xabcaff,1.87)
  stage.add(model,key,fill,new T.HemisphereLight(0xecf2ff,0xbca298,1.56))
  const lens=new T.PerspectiveCamera(29,w/h,.02,3)
  const start=Math.atan2(.76*hit.x,hit.z)+(Math.abs(hit.x)<110?.29:0)
  let angle=start,lift=.32,frame,drag,detail=false
  const target=new T.WebGLRenderTarget(w,h,{samples:renderer.capabilities.isWebGL2?2:0})
  target.texture.colorSpace=T.SRGBColorSpace
  const rgba=new Uint8Array(w*h*4),pixels=ctx.createImageData(w,h)
  function draw(){
   frame=0
   if(!canvas.isConnected||!dlg.open||renderer.getContext().isContextLost())return
   const sn=Math.sin(angle),cs=Math.cos(angle)
   const distance=detail?.307:.502+Math.abs(cs)*.075+Math.max(0,lift-.33)*.39
   const r=distance*Math.cos(lift)
   const x=detail?.059*sn:0,z=detail?.131*cs:0,y=detail?.056:.057
   lens.position.set(x+sn*r,y+distance*Math.sin(lift),z+cs*r)
   lens.lookAt(x,y,z)
   key.position.set(sn*.85-cs*.54,1.26,cs*.85+sn*.54)
   fill.position.set(cs-sn,.73,-sn-cs)
   const prev=renderer.getRenderTarget(),bg=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
   try{
    renderer.setRenderTarget(target);renderer.setClearColor(0,0)
    renderer.clear();renderer.render(stage,lens)
    renderer.readRenderTargetPixels(target,0,0,w,h,rgba)
   }finally{
    renderer.setRenderTarget(prev);renderer.setClearColor(bg,alpha)
   }
   for(let j=0;j<h;j++)pixels.data.set(rgba.subarray(j*w*4,(j+1)*w*4),(h-1-j)*w*4)
   ctx.putImageData(pixels,0,0)
  }
  function change(dx,dy=0){
   angle+=dx;lift=Math.max(.055,Math.min(.72,lift+dy))
   if(!frame)frame=requestAnimationFrame(draw)
  }
  canvas.onpointerdown=e=>{
   if(drag)return
   canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   change((drag.x-e.clientX)*5/canvas.clientWidth,(e.clientY-drag.y)*1.6/canvas.clientHeight)
   drag.x=e.clientX;drag.y=e.clientY
  }
  canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null}
  canvas.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return
   e.preventDefault();e.stopPropagation()
   if(e.key==='Home')lift=.32
   change(e.key==='Home'?start-angle:e.key==='ArrowLeft'?-.25:.25)
  }
  draw()
  return {turn:q=>change(q),zoom(){
   detail=!detail
   if(detail){angle=start;lift=.28}
   change(0)
   return detail
  },close(){cancelAnimationFrame(frame);target.dispose()}}
 }
 return {root,update,inspect}
}
