// Airport in metres of SELENE world space. +Z is the landing direction.
// Terminal and stand share a local origin. A shorter apron can branch
// directly off the active runway in tight mountain districts.
const Apron=(()=>{
 const white='#f7f4dc',cream='#e0d7b7',ink='#192a39',steel='#526371',light='#afb7b6',slate='#344558',yellow='#ffbd39',rust='#bb4328'
 const pi=Math.PI
 // Shared airside meshes. Switching districts never leaves a wing or a
 // flight of custom WebGL geometries allocated for an evicted airport.
 const parts=new Map()
 const reuse=(k,f)=>{
  if(!parts.has(k))parts.set(k,f())
  return parts.get(k)
 }
 function wash(p,color,x,y,z,w,h,dark=false){
  const plane=reuse(dark?'shadow':'wash',()=>{
   const g=new T.PlaneGeometry()
   g.userData.cityEffect=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{night:glazingNight},
    blending:dark?T.NormalBlending:T.AdditiveBlending,
    vertexShader:`varying vec2 v; varying vec3 tint;
     void main(){v=uv*2.-1.; tint=instanceColor;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; varying vec3 tint; uniform float night;
     void main(){float d=dot(v,v);
      float a=${dark?'(1.-smoothstep(.13,1.,d))*.47':'night*(1.-smoothstep(.01,1.,d))*.225'};
      gl_FragColor=vec4(tint,a);}`
   })
   return g
  })
  shape(p,color,x,y,z,w,h,1,plane).rotation.x=-pi/2
 }
 function taxiTurn(bed,sgn,z,r){
  const half=(key,col,w,height)=>{
   const geo=reuse(key,()=>new T.RingGeometry(r-w,r+w,36,1,0,pi))
   // Mirroring around Z rather than inverting faces keeps both turns lit.
   const o=group(bed,-r,height,z)
   o.rotation.y=sgn<0?pi:0
   shape(o,col,0,0,0,1,1,1,geo).rotation.x=-pi*.5
  }
  half('rim','#88857a',.477,-.012)
  half('turn','#4a5057',.404,-.004)
  half('guide',yellow,.014,.011)
 }
 const box=(p,c,x,y,z,w,h,d,rot=0)=>{
  const o=shape(p,c,x,y,z,w,h,d)
  if(rot)o.rotation.y=rot
  return o
 }
 const coneAt=(p,c,x,y,z,r,h)=>shape(p,c,x,y,z,r,h,r,cone)
 const post=(p,c,x,y,z,r,h)=>shape(p,c,x,y,z,r,h,r,cyl)
 function beam(p,c,a,b,w,h=w){
  const dir=b.clone().sub(a),o=shape(p,c,...mix(a,b,.5).toArray(),w,h,dir.length())
  o.quaternion.setFromUnitVectors(V(0,0,1),dir.normalize())
  return o
 }
 function bush(p,x,z,h,style){
  box(p,style===1?'#ae7959':'#909c92',x,.088,z,.23,.147,.234)
  post(p,'#775742',x,.066+.42*h,z,.022,h*.87)
  for(let j=0;j<7;j++){
   const a=j*2.397,r=.11*Math.sin(Math.PI*j/7)
   const g=shape(p,j%2?'#6d9338':'#47722e',x+r*Math.sin(a),.128+h*(.42+j*.073),z+r*Math.cos(a),.118,.161,.108,sphere)
   g.rotation.x=j*.56
  }
 }
 function digits(g,x,y,z,n,factor=1){
  // Standard runway designators. Rendered geometry is readable from both ends.
  for(const [i,char] of String(n).padStart(2,'0').split('').entries()){
   const on=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgcde','abc','abcdefg','abcdfg'][+char]
   for(const [j,[u,v,vertical]] of [[0,-.13,0],[.071,-.065,1],[.071,.065,1],[0,.13,0],[-.071,.065,1],[-.071,-.065,1],[0,0,0]].entries()){
    if(!on.includes('abcdefg'[j]))continue
    box(g,white,x+(u+(i-.5)*.231)*factor,y,z+v*factor,(vertical?.034:.129)*factor,.004,(vertical?.116:.031)*factor)
   }
  }
 }
 function ground(d,a,c){
  const g=a.root,bed=group(g),detail=group(g),{point,L,short,offset=0,level}=a
  const lead=short?1.41:1.96,Z=short?offset:.13
  const stopX=short?-2.125:-3.826
  a.detail=detail;a.parkX=stopX;a.parkZ=Z
  const active=short?-5.41:-7.86,reach=short?2.236:3.39
  const frame=group(bed,0,0,Z)
  // A slight solid shoulder hides the local tangent plane above the globe.
  const slab=(p,color,x,z,w,l,h,y)=>box(p,color,x,y-h/2,z,w,h,l)
  slab(bed,'#a49a85',0,0,1.641,2*L,.165,-.026)
  slab(bed,'#343c48',0,0,1.392,2*L-.102,.139,-.003)
  slab(frame,'#b7aa96',(active-.665)/2,0,-active-.665,2*reach,.159,-.019)
  slab(frame,'#958e84',(active-.692)/2,0,-active-.692,2*reach-.072,.126,.002)
  const stripe=(p,c,x,z,w,l,y=.006)=>box(p,c,x,y,z,w,.004,l)
  for(let j=-1;j<=1;j+=2){
   stripe(bed,white,j*.617,0,.026,2*L-.323)
   for(let s=-L+.39;s<L-.3;s+=.82){
    if(j===-1&&(short?Math.abs(s-offset)<1.94:Math.abs(s)>L-3.2))continue
    post(detail,'#63676c',j*.741,.018,s,.046,.057)
    post(bed,lamp,j*.741,.054,s,.024,.021)
   }
  }
  for(let z=-L+2.13;z<L-1.961;z+=.627)stripe(bed,white,0,z,.034,.335)
  const heading=Math.round((Math.atan2(a.zaxis.x,-a.zaxis.z)*180/pi+360)/10)%36
  a.number=heading||36
  for(const j of [-1,1]){
   const s=group(bed,0,0,j*(L-.221))
   if(j===-1)s.rotation.y=pi
   for(const side of [-1,1]){
    for(let i=0;i<4;i++)stripe(s,white,side*(.113+.123*i),-.218,.081,.48)
    stripe(s,white,side*.328,-1.825,.138,.402)
    for(let i=0;i<2;i++)stripe(s,white,side*(.326+i*.106),-2.653,.058,.317)
   }
   digits(s,0,.006,-.939,(j<0?heading:(heading+18)%36)||36,1.46)
   stripe(s,white,0,.078,1.174,.029)
   for(let i=0;i<9;i++)box(s,i%2?lampCool:'#53ba9c',(i-4)*.122,.021,.14,.06,.035,.033)
   if(!short){
    const r=1.075,A=L-lead-r
    taxiTurn(bed,j,-j*A,r)
    for(let k=-1;k<=1;k++)stripe(detail,yellow,-1.074+.076*k,-j*(A+r),.028,.463,.009)
   }
   for(let k=0;k<4;k++){
    const x=j*(.936+k*.093)
    box(s,steel,x,.009,-3.216,.082,.075,.08)
    box(s,k<2?lamp:'#ce453b',x,.061,-3.193,.067,.039,.045)
   }
   wash(bed,'#ffac66',0,.022,j*(L-.321),1.59,.711)
  }
  if(!short){
   const span=2*(L-lead-1.075)
   slab(bed,'#88857a',-2.15,0,.954,span,.145,-.012)
   slab(bed,'#4a5057',-2.15,0,.808,span,.144,-.004)
   stripe(bed,yellow,-2.15,0,.028,span,.009)
   for(const side of [-1,1])for(let z=-span*.5+.16;z<span*.5;z+=1.01){
    if(side<0&&Math.abs(z-Z)<1.4)continue
    post(detail,lampCool,-2.15+side*.453,.029,z,.026,.031)
   }
  }
  // Expansion joints, gate markings, safety boxes and marshalling chevrons.
  for(let i=1;i<7;i++)stripe(detail,'#827f76',blend(active,-.71,i/7),Z,.013,2*reach-.151,.007)
  for(let i=1;i<8;i++)stripe(detail,'#85827d',(active-.74)/2,Z+reach*(i/4-1),-active-.82,.012,.008)
  for(let side of [-1,1]){
   stripe(bed,white,stopX,Z+side*1.118,2.22,.024,.012)
   stripe(bed,rust,stopX,Z+side*1.072,2.21,.041,.012)
   for(let i=0;i<7;i++)stripe(detail,white,stopX-.97+i*.314,Z+side*1.217,.128,.023,.012)
  }
  // Curved taxi lead-ins use the same radius and tangents as the nose wheel.
  const r=.911,taxi=short?0:-2.15
  stripe(bed,yellow,(stopX+taxi-r)*.5,Z,taxi-r-stopX,.031,.016)
  for(const j of short?[-1,1]:[1]){
   let prev
   for(let i=0;i<=16;i++){
    const u=i*pi/32,b=V(taxi+r*(Math.cos(u)-1),.016,Z+j*r*(1-Math.sin(u)))
    if(prev)beam(detail,yellow,prev,b,.029,.004)
    prev=b
   }
  }
  stripe(bed,yellow,stopX-.114,Z,.028,.534,.016)
  for(let i=0;i<3;i++)stripe(detail,white,stopX-.257-i*.128,Z,.022,.191+i*.072,.016)
  stripe(bed,white,stopX-.92,Z,.024,1.914,.012)
  // Landing guidance, holding point and a striped windsock mast.
  const mast=group(bed,short?-.99:-1.07,0,short?1.72-L:3.57-L)
  box(mast,cream,0,.032,0,.292,.139,.294)
  for(let j=0;j<6;j++)post(mast,j%2?white:rust,0,.1+(j+.5)*.104,0,.021,.104)
  const sock=a.sock=group(g)
  sock.position.copy(mast.position);sock.position.y=.712
  for(let i=0;i<5;i++)post(sock,i%2?white:'#ec5827',0,-.015*i,-i*.074,.079-.009*i,.078).rotation.x=1.376
  batch(sock)
  if(!short)for(const j of [-1,1]){
   const s=group(detail,-1.223,0,j*(L-2.97))
   box(s,ink,0,.104,0,.354,.18,.069)
   box(s,yellow,.06,.118,0,.191,.127,.077)
   box(s,white,-.119,.124,0,.052,.075,.078)
   for(let i=0;i<3;i++)box(s,ink,-.005+i*.051,.115,0,.024,.066,.082)
  }
  a.front=short?-3.37:-5.22
  a.back=short?-4.379:-6.696
  a.span=reach
  terminal(a,c,bed,detail);batch(detail);batch(bed)
  if(a.feed)connector(d,a)
 }
 function connector(d,a){
  const {start,end,dist,dir,axis,half}=a.feed,t=V(dir.z,0,-dir.x)
  const positions=[],colors=[],h0=.071+start.distanceToSquared(a.pos)/(2*R)
  // Trim each edge separately against the actual kerb, including oblique
  // junctions. Keep the sidewalk and paint off the host carriageway.
  const normal=dir.clone().addScaledVector(axis,-dir.dot(axis)).normalize()
  const gain=Math.max(.44,dir.dot(normal))
  function strip(offset,width,h,col,cut){
   const c=new T.Color(col)
   function edge(tangent,u){
    const trim=Math.min(dist*.71,Math.max(.047,(half+cut+tangent*t.dot(normal))/gain))
    const along=u*(dist-trim)
    const p=start.clone().addScaledVector(dir,along).addScaledVector(t,tangent)
    p.addScaledVector(a.xaxis,.217*(1-smooth(0,.54,along)))
    const rise=blend(h0,.072,smooth(0,.84,along/dist))
    return surface(p,rise+h)
   }
   let prev
   for(let i=0,n=Math.ceil(dist/.36);i<=n;i++){
    const v=edge(offset+width/2,i/n),w=edge(offset-width/2,i/n)
    if(prev){
     tri(prev[0],prev[1],v,c,positions,colors);tri(prev[1],w,v,c,positions,colors)
    }
    prev=[v,w]
   }
  }
  strip(0,.853,0,'#cbbfa7',.047);strip(0,.549,.004,'#464c56',-.071)
  for(const j of [-1,1])strip(j*.258,.011,.009,'#efe9d5',.075)
  const feeder=mesh(d.root,positions,colors,true)
  feeder.name='airport access';a.connector=feeder
 }
 function terminal(a,c,bed,detail){
  const {front,back,short,span,parkZ:Z,parkX:X,level:L}=a
  const style=cafeStyle(c),paint=['#14756d','#a34b35','#215983'][style],trim=['#da882c','#e3b661','#17a6a2'][style]
  a.color=paint;a.trim=trim;a.style=style
  const main=group(bed,0,0,Z),fine=group(detail,0,0,Z)
  const height=[.617,.785,.969,1.183][L-1],depth=front-back
  const mid=(front+back)/2,side=short?1.395:2.17,delta=short?-.266:-.22
  const top=height+.102
  box(main,'#cbbfa8',mid,.048,delta,depth+.172,.085,side*2+.16)
  box(main,style===1?'#dec69f':'#d8e0dc',mid,.103+height/2,delta,depth,height,side*2)
  for(const j of [-1,1]){
   const end=delta+side*j
   box(main,paint,mid,.164,end,depth+.056,.139,.049)
   const gap=group(main,mid,0,end)
   gap.rotation.y=j>0?0:pi
   box(gap,ink,0,.16+height*.52,.007,depth*.83,height*.615,.029)
   glazing(gap,0,.16+height*.52,.024,depth*.78,height*.585,0,j===-1)
   for(let i=-2;i<=2;i++)box(gap,steel,i*(depth*.136),.16+height*.52,.031,.021,height*.64,.023)
   box(gap,paint,0,top-.023,.022,depth+.022,.123,.086)
  }
  const bays=short?7:11
  for(let j of [-1,1]){
   const facade=group(main,mid+j*depth/2,0,delta),ux=side*2/bays
   facade.rotation.y=j*pi/2
   box(facade,ink,0,top*.5+.08,.019,2*side,.782*height,.062)
   box(facade,steel,0,.152,.017,2*side,.121,.087)
   for(let b=0;b<bays;b++){
    const x=-side+ux*(b+.5),gate=b===(j>0?bays-2:Math.floor(bays/2))
    const h=gate?.322:Math.min(height*.68,.467)
    glazing(facade,x,gate?.24:.184+h*.5,.056,ux-.033,h,0,b%3>0,true)
    if(L>=2)glazing(facade,x,.663+Math.max(0,height-.785)*.5,.057,ux-.029,.167+Math.max(0,height-.785),0,b%4!==1)
    for(const m of [-1,1])box(facade,white,x+m*(ux*.5-.014),top*.5+.076,.092,.026,height-.064,.092)
    if(gate){
     box(facade,trim,x,.416,.137,ux+.157,.062,.279)
     box(facade,steel,x,.142,.129,ux,.071,.221)
     box(facade,light,x,.077,.228,ux+.083,.088,.14)
     box(facade,steel,x,.26,.071,.019,.283,.019)
     box(facade,lamp,x,.378,.15,ux*.57,.024,.038)
    }else if(b%3===0)box(facade,trim,x,.174,.091,ux-.045,.065,.051)
   }
   if(L>=2)box(facade,paint,0,.571,.076,side*2+.023,.067,.119)
   box(facade,paint,0,top-.044,.051,side*2+.041,.097,.137)
   box(facade,trim,0,top+.028,.061,side*2+.055,.045,.134)
   // Region colours and a backlit wing icon on both sides of the terminal.
   const sign=group(facade,0,top+.062,.247)
   for(const j of [-1,1])box(sign,steel,j*.45,-.013,-.082,.043,.097,.149)
   const dark=style===1?'#163f49':ink
   box(sign,dark,0,0,0,1.122,.287,.07)
   box(sign,paint,0,.145,0,1.157,.035,.094)
   box(sign,trim,0,-.143,0,1.121,.016,.083)
   post(sign,trim,-.355,0,.045,.108,.027).rotation.x=pi/2
   for(let i=0;i<3;i++)box(sign,white,-.344+i*.019,.048-.04*i,.062,.187-i*.044,.022,.008).rotation.z=.222
   function stroke(x,y,w,h,r=0){
    box(sign,white,x,y,.043,w,h,.018).rotation.z=r
   }
   for(const j of [-1,1])stroke(-.055+j*.044,0,.037,.192,.442*j)
   stroke(-.055,-.038,.094,.026)
   stroke(.124,0,.044,.182)
   stroke(.258,0,.039,.182)
   stroke(.309,.074,.121,.036)
   stroke(.309,-.011,.129,.027)
   stroke(.363,.034,.038,.108)
   stroke(.347,-.043,.038,.107,.644)
   if(j<0||L>=3)for(const sign of [-1,1]){
    if(j>0&&sign>0)continue
    const x=sign*side*.62
    for(let k=-1;k<=1;k++){
     box(facade,sign===-1?'#71938d':'#9eb4b4',x+k*.209,.411,.234,.206,.036,.222).rotation.x=.123
    }
    for(const s of [-1,1])box(facade,steel,x+s*.269,.209,.338,.023,.391,.023)
   }
  }
  // Three roof silhouettes: folded pavilion, copper clerestory and a
  // cantilevered canopy around a band of roof lights.
  const pitch=style===0?.19:style===1?.295:-.103
  for(const j of [-1,1]){
   const w=(depth+.42)*.5
   const y=top+.095+Math.abs(pitch)*w*.43
   box(main,style===1?'#36726b':white,mid+j*w*.49,y,delta,w+.026,.079,side*2+.25).rotation.z=-pitch*j
   for(let b=0;b<=bays;b++){
    const z=delta+side*(2*b/bays-1)
    box(fine,style===1?'#65968a':'#a0b8be',mid+j*w*.49,y+.044,z,w+.018,.026,.021).rotation.z=-pitch*j
   }
   if(L>=3)for(let b=-1;b<=1;b++){
    const z=delta+b*(side*.54)
    box(main,'#224a69',mid+j*w*.51,y+.079,z,w*.671,.036,.361).rotation.z=-pitch*j
    for(let k of [-1,0,1])box(fine,'#477c9d',mid+j*w*.52,y+.1,z+k*.099,w*.658,.012,.018).rotation.z=-pitch*j
   }
  }
  if(style===2||L===4){
   const y=top+.246+(style===1?.111:0)
   box(main,paint,mid,y,delta,.317,.137,side*1.485)
   for(const j of [-1,1]){
    for(let i=-3;i<=3;i++)box(fine,i%3===1?lampCool:slate,mid+j*.159,y,delta+i*side*.19,.021,.062,side*.164)
   }
   box(main,style===0?paint:white,mid,y+.098,delta,.433,.065,side*1.54)
  }
  // A clockwork red-and-white radar. The tower lives at the airside
  // threshold, never on a residential lot in the centre.
  const towerX=short?mid:mid+.275,towerZ=short?1.695:2.587
  const h=height+.84
  const tower=group(main,towerX,0,towerZ)
  box(tower,steel,0,.111,0,.731,.212,.701)
  box(tower,white,0,.56*h,0,.452,h-.113,.421)
  for(const j of [-1,1]){
   box(tower,paint,j*.183,.58*h,0,.051,h-.172,.475)
   box(tower,paint,0,.46*h,j*.213,.157,.733*h,.04)
   for(let k=0;k<L+2;k++)box(tower,'#153759',.228,.421+.186*k,.007,.029,.113,.139)
  }
  post(tower,ink,0,h-.061,0,.404,.118)
  const rail=post(tower,trim,0,h+.025,0,.451,.064)
  post(tower,'#336179',0,h+.223,0,.37,.361)
  for(let k=0;k<10;k++){
   const g=group(tower);g.rotation.y=k*pi*.2
   box(g,steel,.108,h+.239,.346,.026,.364,.027)
   box(g,k%3===1?lamp:'#588195',0,h+.236,.355,.187,.225,.019)
   box(g,ink,0,h+.413,.339,.274,.046,.092)
   box(g,steel,0,h+.145,.439,.295,.018,.013)
   box(g,steel,.13,h+.104,.427,.017,.117,.014)
  }
  post(tower,paint,0,h+.465,0,.47,.082)
  post(tower,white,0,h+.529,0,.391,.062)
  for(let i=0;i<4;i++)post(tower,i%2?rust:white,-.244,h+.621+i*.078,0,.021,.081)
  post(tower,lamp2,-.244,h+.918,0,.031,.031)
  post(tower,steel,0,h+.628,0,.047,.148)
  const radar=a.radar=group(a.root,towerX,h+.785,towerZ+Z)
  for(let k=-3;k<4;k++)box(radar,k%2?rust:white,k*.078,0,.004,.077,.087,.047)
  box(radar,steel,0,-.058,-.014,.581,.039,.061)
  batch(radar)
  // Employees use the service lane on the far side of the stand. Coaches
  // meet travellers at the opposite, land-facing facade.
  box(main,'#424b50',back-.403,.016,0,.729,.026,span*2-.11)
  for(let i=-2;i<=2;i++)box(main,white,back-.394,.034,.017*i+i*.609,.029,.008,.246)
  for(let j of [-1,1]){
   const z=j*(span-.32)
   for(let i=-1;i<=1;i++)box(main,i%2?trim:white,back-.148,.065,z+i*.146,.061,.046,.142)
   bush(fine,back-.094,z,.405,style)
   for(let k=0;k<3;k++)box(fine,k===1?white:rust,X-.703-.169*k,.13,j*(short?1.945:2.196),.164,.083,.122)
  }
  // Covered equipment bay. The cart rests here while a new consignment
  // is prepared in the terminal, out of the path of the wingtip.
  for(const j of [-1,1])post(main,steel,X-.995,.227,1.63+j*.215,.014,.436)
  box(main,paint,X-.789,.464,1.628,.772,.052,.525)
  box(main,trim,X-.385,.454,1.628,.046,.072,.532)
  if(!short){
   // Cargo room with loading shutters and two different pallet stacks.
   const g=group(main,mid,0,-2.884)
   box(g,light,0,.31,0,1.39,.58,.803)
   box(g,paint,0,.64,0,1.491,.088,.927)
   for(let i=0;i<7;i++)box(g,steel,.711,.114+i*.057,0,.036,.038,.468)
   for(const j of [-1,1])box(g,trim,.746,.286,.31*j,.042,.51,.036)
   for(let i=0;i<3;i++){
    box(g,'#875634',.954,.054,-.271+.261*i,.264,.083,.208)
    box(g,i%2?trim:'#557887',.946,.186,-.271+.261*i,.232,.186,.185)
    box(g,'#eddbaf',.95,.194,-.271+.261*i,.236,.191,.027)
   }
   if(L>=2)for(let i=0;i<3;i++)bush(fine,back-.11,-2.32+.376*i,.43+.08*i,style)
  }
  for(const side of [-1,1]){
   const z=side*(span-.22),x=X+.473
   post(main,steel,x,.489,z,.023,.979)
   box(main,ink,x,1.013,z,.366,.122,.095)
   for(let j=-1;j<=1;j++)box(main,lamp,x+.116*j,1.023,z-side*.05,.079,.063,.042)
   wash(main,'#ffe4ad',X+.167,.024,z-side*(span*.59),short?2.79:4.68,short?3.42:5.27)
  }
  wash(main,'#ffcc87',front+.498,.023,delta,1.836,side*2.46)
  wash(main,'#ffe3b7',back-.29,.048,delta,1.82,2.41)
  a.landside=back-.547
  a.gateZ=Z+delta-(bays/2-1.5)*side*2/bays
  // Mark a pedestrian route to the steps, leaving the service road free.
  const gate=a.gateZ-Z
  for(let k=0;k<10;k++){
   const t=(k+.5)/10,u=1-t
   const x=u*u*(front+.411)+(2*u*t+t*t)*(X-.421)
   const z=gate+.348*u*t+(-.524-gate)*t*t
   const line=box(fine,white,x,.016,z,.159,.007,.026)
   line.rotation.y=Math.atan2(u*(X-.421-front-.411),.174*u+t*(-.698-gate))
  }
 }
 // A lofted fuselage and tapered swept wings preserve the silhouette even
 // as the apron shrinks to a few pixels. Only gear and flight controls move.
 function jet(g,a){
  const plane=group(g),body=group(plane),wheel=group(plane)
  const {color,trim}=a
  const loft=reuse("loft",()=>new T.LatheGeometry([[-.963,.006],[-.831,.043],[-.668,.085],[-.464,.122],[.462,.122],[.581,.117],[.706,.102],[.795,.061],[.848,.012],[.85,.001]]
    .map(([z,r])=>new T.Vector2(r,z)),14))
  shape(body,'#f7f7eb',0,.276,0,1,1,1,loft).rotation.x=pi/2
  shape(body,color,0,.225,-.032,.112,.085,.782,sphere)
  // Wings are solids with separate leading edges, flap tracks and navigation lights.
  function wing(sign,y,x0,x1,a,b,c,d,paint,rise,t){
   const wingGeo=reuse('wing'+sign+'/'+x0,()=>{
     const pos=[],uv=[]
   for(const [x,z,h] of [[x0,a,0],[x1,c,rise],[x1,d,rise],[x0,b,0]]){
    pos.push(sign*x,y+h,z,sign*x,y+h-t,z)
    uv.push(0,0,0,0)
   }
   const geo=new T.BufferGeometry(),index=[0,2,4,4,6,0,1,7,5,5,3,1]
   for(let i=0;i<4;i++){const j=i*2,k=(j+2)%8;index.push(j,j+1,k+1,k+1,k,j)}
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(sign>0?index:index.reverse());geo.computeVertexNormals()
    return geo
   })
   shape(body,paint,0,0,0,1,1,1,wingGeo)
  }
  for(const j of [-1,1]){
   wing(j,.234,.063,.938,.189,-.267,-.182,-.296,'#c8d5dd',.082,.032)
   wing(j,.315,.918,.984,-.168,-.297,-.21,-.309,color,.089,.027)
   wing(j,.357,.019,.38,-.644,-.841,-.826,-.916,'#e8e5de',.028,.022)
   beam(body,color,V(j*.888,.298,-.26),V(j*.968,.395,-.26),.039,.106)
   box(body,j===-1?'#d13237':'#21bd77',j*.978,.412,-.254,.028,.026,.083)
   box(body,color,j*.115,.253,-.027,.019,.046,1.112)
   box(body,trim,j*.119,.228,-.046,.019,.013,1.112)
   for(let i=0;i<12;i++){
    const z=-.451+i*.079
    if(Math.abs(z-.424)<.043)continue
    box(body,i%5===2?lamp:'#173952',j*.12,.312,z,.018,.041,.036)
   }
   const nose=box(body,ink,j*.043,.332,.744,.079,.059,.066,-j*.398)
   nose.rotation.x=-.337
   box(body,'#254258',j*.088,.337,.667,.035,.053,.093,-j*.194)
   box(body,color,j*.108,.288,-.534,.018,.144,.072)
   for(let k=0;k<4;k++)box(body,'#788691',j*(.258+k*.174),.218+k*.015,-.224,.026,.019,.139,-j*.198)
   box(body,steel,.366*j,.212,.01,.043,.101,.227)
   const engine=group(body,j*.366,.159,.061)
   function nacelle(col,z,r,len){post(engine,col,0,0,z,r,len).rotation.x=pi*.5}
   nacelle(color,.026,.087,.292)
   nacelle(light,.162,.09,.033)
   nacelle(ink,.181,.074,.018)
   nacelle(steel,.192,.022,.017)
   nacelle(slate,-.156,.064,.084)
   for(let k=0;k<8;k++){
    const a=k*pi/4
    box(engine,steel,.042*Math.cos(a),.042*Math.sin(a),.192,.044,.007,.009).rotation.z=a+.416
   }
   box(body,lamp,j*.177,.228,.149,.047,.027,.032)
   for(const side of [-1,1]){
    const x=j*.164+.026*side
    post(wheel,ink,x,.052,-.124,.052,.042).rotation.z=pi*.5
    post(wheel,steel,x,.052,-.124,.029,.044).rotation.z=pi*.5
   }
   post(wheel,steel,j*.164,.132,-.124,.018,.147)
   post(wheel,ink,j*.023,.044,.511,.044,.035).rotation.z=pi*.5
  }
  post(wheel,steel,0,.12,.511,.018,.159)
  box(body,color,0,.469,-.776,.079,.384,.188).rotation.x=-.376
  box(body,trim,0,.598,-.823,.086,.087,.193).rotation.x=-.376
  box(body,white,0,.652,-.844,.086,.031,.194).rotation.x=-.376
  box(body,'#e2493a',0,.676,-.841,.033,.021,.033)
  box(body,lamp,0,.296,-.927,.039,.028,.036)
  for(let j of [-1,1]){
   box(body,cream,j*.126,.274,.421,.012,.173,.11)
   box(body,ink,j*.133,.313,.42,.006,.046,.053)
  }
  const entrance=group(plane,-.139,.27,.421)
  box(entrance,'#402f29',0,0,0,.018,.168,.102)
  const shadow=group(g)
  wash(shadow,'#13162c',0,0,-.035,.557,2.209,true)
  wash(shadow,'#0d1331',0,0,-.052,2.229,.559,true)
  wash(shadow,'#13162c',0,0,-.761,.918,.325,true)
  batch(body);batch(wheel);batch(entrance);batch(shadow)
  return {plane,wheel,entrance,shadow}
 }
 // A two-cab electric shuttle serves the terminal. A stop on the feeder
 // keeps the shuttle out of the through lanes and leaves the fire lane clear.
 function shuttle(a){
  const {root,feed,back,parkZ:Z,span,short,landside}=a
  root.updateMatrix()
  const stop=Z+(short?-.266:-.22)
  const origin=V(landside,.035,stop),inv=root.matrix.clone().invert()
  const h0=.071+feed.start.distanceToSquared(a.pos)/(2*R)
  const join=s=>{
   const u=s/feed.dist
   const v=surface(mix(feed.start,feed.end,u),blend(h0,.072,smooth(0,.84,u))+.006)
   return v.applyMatrix4(inv)
  }
  const link=join(0),dir=join(.2).sub(link).normalize()
  const stopDistance=feed.dist-1.16
  const inbound=Math.abs(link.z-Z)<.53
  const side=inbound&&Math.abs(dir.z)>.42?Math.sign(dir.z):link.z>stop?1:-1
  // If a very short drive branches at the door, transfer at the end of
  // the waiting lane. Never plan a U turn into the shelter or the street.
  const corner=inbound?Z+side*(span-.54):link.z
  const start=origin.clone()
  const straight=stopDistance>.83&&(inbound||side*dir.z>-.58)
  const pts=[start]
  if(straight){
   const u=Math.min(.724,stopDistance*.6)
   const from=inbound?start:V(landside,.035,corner-side*.636)
   const steer=inbound?start.clone().add(V(0,0,side*.305)):V(landside,.035,corner+side*.087)
   const to=join(u)
   const b=new T.CubicBezierCurve3(from,steer,to.clone().addScaledVector(dir,-.607),to)
   pts.push(...b.getPoints(28).slice(inbound?1:0))
   const n=Math.ceil((stopDistance-u)*2)
   for(let j=1;j<=n;j++)pts.push(join(blend(u,stopDistance,j/n)))
  }else pts.push(V(landside,.035,Math.max(Z-span+.49,Math.min(Z+span-.49,corner))))
  const at=pts.at(-1),head=at.clone().sub(pts.at(-2)).normalize()
  a.busStop=at
  const stopRoot=group(root,at.x,at.y,at.z)
  stopRoot.rotation.y=Math.atan2(head.x,head.z)
  const platform=straight?1:side
  const base=platform*(straight?.3:.248)
  box(stopRoot,'#c9c0b1',base,.018,0,.176,.044,.781)
  for(const j of [-1,1])post(stopRoot,steel,base+platform*.057,.189,j*.234,.013,.308)
  box(stopRoot,a.color,base+platform*.043,.359,0,.196,.037,.583)
  box(stopRoot,lamp,base+platform*.047,.338,0,.077,.015,.432)
  box(stopRoot,a.trim,base+platform*.016,.106,.077,.078,.054,.281)
  box(stopRoot,a.trim,base+platform*.06,.263,-.231,.029,.098,.131)
  box(stopRoot,white,base+platform*.044,.262,-.232,.018,.04,.083)
  batch(stopRoot)
  const table=[0]
  for(let i=1;i<pts.length;i++){
   const delta=pts[i].distanceTo(pts[i-1])
   const turn=i>1?pts[i-1].clone().sub(pts[i-2]).angleTo(pts[i].clone().sub(pts[i-1])):0
   table.push(table.at(-1)+delta+.654*turn)
  }
  const length=table.at(-1),duration=Math.min(15.64,Math.max(5.37,length/1.08+1.36))
  // The public stop has its own curb. Never open both sides across
  // a traffic lane or let the doors trail a moving shuttle.
  const leave=14.55-duration,returnAt=AirTiming.bus+duration
  a.platform={at,platform,base,head,leave,returnAt,straight}
  function sample(t,out){
   const s=Math.max(0,Math.min(length,t))
   let i=1
   while(i<table.length-1&&s>table[i])i++
   return out.copy(pts[i-1]).lerp(pts[i],(s-table[i-1])/(table[i]-table[i-1]||1))
  }
  const point=V(),front=V(),rear=V()
  const durationAt=(t,T)=>{const u=Math.min(1,Math.max(0,(t-T)/duration)),k=.166
   return (u<k?u*u/(2*k):u>1-k?1-k-(1-u)*(1-u)/(2*k):u-k*.5)/(1-k)}
  a.transfer=t=>{
   const s=length*(1-durationAt(t,14.55-duration)+durationAt(t,AirTiming.bus))
   const yaw=sample(s+.164,front).sub(sample(s-.164,rear))
   a.bus.position.copy(sample(s,point))
   a.bus.rotation.y=Math.atan2(yaw.x,yaw.z)
   a.shuttleAt=s/length
   a.busOpen=smooth(14.59,15.17,t)-smooth(41.55,43.18,t)
   a.platformOpen=smooth(leave-4.15,leave-3.71,t)-smooth(leave-.64,leave-.08,t)
    +smooth(returnAt+.07,returnAt+.54,t)-smooth(returnAt+2.12,returnAt+2.62,t)
   const near=Math.cos(a.bus.rotation.y)>=0?1:-1
   for(const {leaf,j,i} of a.busDoors){
    const open=(i===near?a.busOpen:0)+(i===platform?a.platformOpen:0)
    leaf.position.z=j*(.039+.068*open)
   }
  }
 }
 function bus(root,a){
  const g=group(root)
  box(g,ink,0,.064,0,.214,.029,.612)
  for(const j of [-1,1]){
   box(g,a.color,0,.114,j*.199,.219,.139,.218)
   box(g,ink,0,.177,j*.201,.223,.111,.224)
  }
  box(g,white,0,.25,0,.232,.044,.64)
  box(g,a.trim,0,.091,0,.225,.027,.626)
  box(g,slate,0,.286,0,.149,.032,.187)
  for(const j of [-1,1]){
   for(const k of [-1,1])box(g,cream,j*.114,.158,k*.096,.01,.194,.022)
   box(g,ink,j*.12,.155,0,.01,.178,.171)
   box(g,'#2b485d',0,.178,j*.316,.196,.083,.013)
   box(g,a.trim,0,.236,j*.32,.115,.023,.008)
   box(g,lamp,0,.237,j*.326,.069,.01,.007)
   for(const i of [-1,1]){
    box(g,'#437189',i*.112,.183,.179*j,.012,.073,.128)
    box(g,white,i*.103,.177,.276*j,.026,.141,.023)
    box(g,lamp,i*.062,.096,j*.317,.041,.023,.023)
    post(g,ink,i*.096,.051,j*.198,.048,.046).rotation.z=pi/2
    post(g,light,i*.119,.051,j*.198,.023,.013).rotation.z=pi/2
   }
  }
  batch(g)
  a.busDoors=[]
  for(const j of [-1,1])for(const i of [-1,1]){
   const leaf=group(g)
   box(leaf,light,i*.13,.151,0,.011,.19,.076)
   box(leaf,slate,i*.136,.187,0,.008,.089,.055)
   box(leaf,a.color,i*.136,.102,0,.009,.058,.074)
   batch(leaf);a.busDoors.push({leaf,i,j})
  }
  shuttle(a)
  return g
 }
 function equipment(a){
  const g=a.root
  Object.assign(a,jet(g,a))
  a.bus=bus(g,a)
  const stairs=a.stairs=group(g)
  for(let i=0;i<5;i++){
   box(stairs,white,0,.182-.034*i,-i*.076,.183,.034,.088)
   for(let j of [-1,1]){
    post(stairs,steel,j*.088,.224-.034*i,-i*.076,.009,.102)
   }
  }
  for(let j of [-1,1]){
   beam(stairs,steel,V(j*.088,.282,.011),V(j*.088,.139,-.328),.012)
   for(let i of [-1,1])post(stairs,ink,j*.067,.041,-.138+i*.1,.036,.021).rotation.z=pi/2
  }
  box(stairs,steel,0,.068,-.137,.166,.028,.269)
  batch(stairs)
  const tug=a.tug=group(g)
  box(tug,yellow,0,.087,0,.219,.103,.306)
  box(tug,ink,0,.155,-.039,.203,.056,.144)
  box(tug,white,0,.189,-.041,.211,.027,.151)
  box(tug,steel,0,.063,.244,.033,.026,.193)
  for(let i of [-1,1])for(let j of [-1,1])post(tug,ink,i*.104,.044,j*.089,.046,.031).rotation.z=pi*.5
  post(tug,lamp2,.059,.222,-.025,.023,.026)
  batch(tug)
  const cart=a.cart=group(g)
  box(cart,yellow,.273,.091,0,.255,.091,.168)
  box(cart,ink,.278,.161,0,.166,.059,.158)
  box(cart,white,.277,.208,0,.185,.031,.18)
  box(cart,steel,0,.067,0,.548,.026,.033)
  for(let i=0;i<2;i++){
   const x=.007-i*.217
   box(cart,steel,x,.074,0,.192,.047,.167)
   box(cart,a.trim,x,.097,.076,.181,.016,.012)
  }
  for(let x of [-.197,.013,.199,.337])for(let j of [-1,1])post(cart,ink,x,.048,.082*j,.041,.025).rotation.x=pi*.5
  batch(cart)
  // A small conveyor unfolds only after the vehicle is aligned. One
  // inbound case is unloaded and two outbound ones enter the baggage hold.
  a.belt=group(g)
  box(a.belt,ink,0,0,0,.144,.023,1)
  for(const j of [-1,1])box(a.belt,steel,j*.076,.009,0,.012,.038,1)
  for(let i=0;i<11;i++)box(a.belt,'#828887',0,.014,.091*(i-5),.136,.008,.037)
  batch(a.belt)
  const tread=group(a.belt)
  for(let j=-1;j<=1;j++)box(tread,yellow,0,.023,j*.266,.112,.004,.019)
  batch(tread)
  const legs=group(g)
  for(const side of [-1,1]){
   post(legs,steel,.064*side,.047,0,.009,.094)
   post(legs,ink,.064*side,.026,0,.026,.019).rotation.z=pi*.5
  }
  box(legs,steel,0,.074,0,.141,.019,.025)
  batch(legs)
  const rear=group(a.plane,.115,.213,-.487)
  box(rear,ink,0,0,0,.023,.092,.147)
  a.hatch=box(rear,a.color,.013,0,0,.011,.095,.15)
  const start=V(),end=V(),tip=V(),direction=V(),bay=V()
  a.conveyor=t=>{
   const {belt,fold,loading,gap,bag}=AirTiming
   const n=smooth(belt,24.58,t)-smooth(fold,38.936,t)
   const c=a.cart
   c.updateMatrix()
   a.hatch.position.y=.125*(smooth(20.65,23.88,t)-smooth(36.74,39.094,t))
   start.set(.022,.124,-.108).applyMatrix4(c.matrix)
   end.set(a.parkX+.487,.195,a.parkZ+.143)
   tip.copy(start).lerp(end,n)
   legs.visible=n>.092
   legs.position.lerpVectors(start,tip,.646)
   legs.scale.y=Math.max(.04,(legs.position.y-.051)/.077)
   legs.position.y=.018
   legs.rotation.y=Math.atan2(end.x-start.x,end.z-start.z)
   tread.position.z=0
   for(let i=0;i<3;i++){
    const u=(t-loading-i*gap)/bag
    if(u>0&&u<1)tread.position.z=(i?1:-1)*.072*Math.sin(2*pi*u)
   }
   const l=direction.subVectors(tip,start).length()
   a.belt.visible=l>.007
   a.belt.position.lerpVectors(start,tip,.5)
   if(l){
    a.belt.scale.z=l
    a.belt.rotation.set(-Math.asin(direction.y/l),Math.atan2(direction.x,direction.z),0,'YXZ')
   }
   return n
  }
  a.suitcases=(t,draw)=>{
   for(let i=0;i<3;i++){
    const incoming=i===0
    const u=(t-AirTiming.loading-i*AirTiming.gap)/AirTiming.bag
    if(incoming?u<0:u>=1)continue
    const q=Math.max(0,Math.min(1,incoming?1-u:u))
    bay.set(.007-(i===1?.217:0)+(i===2?.043:-.043),.134,0).applyMatrix4(a.cart.matrix)
    // The handler transfers the bag to the first roller. Its speed
    // settles along the belt before the case disappears into the hatch.
    const pct=Math.max(0,Math.min(1,(q-.212)/.739))
    const pos=tip.copy(start).lerp(end,pct)
    pos.y+=.052
    pos.z-=.065*smooth(.915,1,q)
    pos.lerp(bay,1-smooth(0,.212,q))
    draw(pos,i,q)
   }
  }
 }
 // Batches for all apron and gate staff, including walking feet, baggage
 // and the two illuminated wands in the marshaller's hands.
 function crowd(root,name,boxes=244,balls=64,animal=false){
  const kit=[]
  const soft=animal?(crowd.fur??=new T.SphereGeometry(1,handheld?7:10,handheld?5:7)):sphere
  for(const geo of [cube,soft]){
   const m=new T.InstancedMesh(geo,cityMaterial,geo===cube?boxes:balls)
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.frustumCulled=false;m.castShadow=!handheld;m.receiveShadow=true;m.count=0
   m.name=name
   root.add(m);kit.push(m)
  }
  const matrix=new T.Matrix4(),base=new T.Matrix4(),q=new T.Quaternion(),rot=new T.Euler(),color=new T.Color()
  const scale=V(),v=V()
  function part(c,x,y,z,w,h,d,angle=0,round=0){
   const m=kit[round],ix=m.count++
   q.setFromEuler(rot.set(angle,0,0))
   m.setMatrixAt(ix,matrix.compose(v.set(x,y,z),q,scale.set(w,h,d)).premultiply(base))
   m.setColorAt(ix,color.set(c))
  }
  const skin=['#d18556','#f4c69b','#96583b','#dea274','#faaf78','#bd7044']
  const coats=['#258586','#c04631','#41597d','#d79634','#50632d','#7a5898']
  function person(x,z,y,yaw,id,stride,vest=false,signal=0){
   const face=skin[id%skin.length],coat=vest?'#f28c18':coats[id%coats.length],hair=id%3?'#41282a':'#a26034'
   base.makeRotationY(yaw).setPosition(x,y+.004*Math.abs(stride),z)
   part(coat,0,.108,0,.077,.082,.064)
   if(vest){
    part('#eff393',0,.099,0,.081,.017,.068)
    part(ink,0,.146,0,.082,.01,.066)
   }else part(ink,0,.079,0,.073,.013,.067)
   part(face,0,.176,.006,.042,.047,.041,0,1)
   part(vest?yellow:hair,0,.203,-.003,.045,.029,.044,0,1)
   if(vest)part(yellow,0,.196,.023,.082,.012,.076)
   else if(id%2)part(hair,0,.182,-.023,.068,.057,.041)
   for(let j of [-1,1]){
    part(ink,j*.015,.182,.044,.008,.008,.005)
    const swing=stride*.59*j
    part(slate,j*.019,.044,-swing*.031,.031,.069,.033,swing)
    part(ink,j*.019,.013,.008-.058*swing,.032,.024,.051)
    if(signal){
     const theta=.684+signal*1.24+(j<0?.12:0)
     const dx=j*Math.sin(theta),dy=-Math.cos(theta)
     part(ink,j*.048+dx*.034,.135+dy*.039,.02,.033,.046,.035)
     part(face,j*.05+.061*dx,.139+.063*dy,.024,.018,.018,.021,0,1)
     for(let k=0;k<4;k++)part('#fc4721',j*.05+dx*(.082+.016*k),.139+dy*(.083+.016*k),.025,.016,.021,.02)
    }else{
     part(coat,.048*j,.109,swing*.026,.024,.066,.03,-swing)
     part(face,.048*j,.08,swing*.051,.015,.02,.014,0,1)
    }
   }
   if(!vest){
    part(id%2?'#ae452d':'#326e89',.067,.048,-.031,.041,.071,.065)
    part(cream,.067,.049,-.031,.043,.017,.069)
   }
  }
  return {kit,base,part,person}
 }
 function staff(a){
  const {kit,base,part,person}=crowd(a.root,'airport staff')
  a.crew=(t,now,door)=>{
   for(const m of kit){m.visible=zoom>277;if(!m.visible)continue;m.count=0}
   if(zoom<=277)return
   const {parkX:x,parkZ:z,gateZ:g,front:f,back:b,span}=a
   const wave=t>12&&t<18||t>40&&t<47?.46+.391*Math.sin(6.52*t):.13
   person(x-.957,z+.553,.021,1.98,1,0,true,wave)
   // The second worker checks the luggage belt while the passenger
   // stairs are in use, then returns to the side of the loading dock.
   const check=smooth(18.42,22.33,t)-smooth(36.78,41.42,t)
   person(blend(f+.258,x+.073,check),z+1.008,.021,check>.99?1.582:t<31?pi*.49:-pi*.49,2,Math.sin(now*9)*Math.sin(check*pi)*.78,true)
   person(b-.17,z-.669,.064,-1.37,1,0)
   person(b-.211,z-.878,.062,-1.681,4,0)
   // Match parties to the terminal transfer below. The return passenger
   // waits by the shelter, then leaves towards town along the sidewalk.
   const {at,platform:side,base:curb,head,leave,returnAt}=a.platform
   const platformGuest=(n,cross,long,stride)=>{
    const x=blend(curb-side*.056,side*.105,cross)
    person(at.x+head.z*x+head.x*long,at.z-head.x*x+head.z*long,at.y+.04,
     Math.atan2(head.x,head.z)+(n===2?1:-1)*side*pi*.5,n,stride)
   }
   if(!a.now?.closed){
    for(let i=0;i<3;i++){
     const u=(t-leave+3.52-i*.894)/.924
     if(u>=1||u< -7)continue
     const step=Math.max(0,u)
     const line=Math.min(i,Math.max(0,-u*.97))
     platformGuest(i+3,smooth(.06,1,step),-.162*line,Math.sin(6.24*u)*(step>0||line<i?1:0))
    }
    const u=(t-returnAt-.611)/1.093
    if(u>=0&&u<2.86)platformGuest(2,1-smooth(0,.904,u),-.291*smooth(.834,2.86,u),Math.sin(u*6.27))
   }
   if(a.busOpen>.94)for(let k=0;k<4;k++){
    const from=k===3
    const u=(t-(from?31.58:15.21+k*1.024))/1.751
    if(u<0||u>1)continue
    const h=from?1-u:u,travel=blend(a.landside+.111,b-.062,h)
    person(travel,a.bus.position.z,.044+.065*smooth(.05,.64,h),from?-pi/2:pi/2,k===3?2:3+k,Math.sin(u*11.7))
   }
   a.suitcases(t,(pos,i,q)=>{
    base.makeRotationY(q>.1?.318:a.cart.rotation.y).setPosition(pos)
    part(['#e79430','#198980','#aa4232'][i],0,0,0,.072,.069,.112)
    part(cream,0,.001,0,.019,.073,.116)
    part(ink,0,.039,0,.041,.012,.022)
   })
   if(door>.91)for(let i=-1;i<3;i++){
    const u=(t-(i<0?21.32:27.041+i*2.514))/5.734
    if(u<=0||u>=1)continue
    const q=i<0?1-u:u
    const curve=(v,a,b,c)=>{
     const t=Math.max(0,Math.min(1,(v-.16)/.55)),y=1-t
     return y*y*a+2*y*t*b+t*t*c
    }
    const px=q<.16?blend(f+.074,f+.411,q/.16):curve(q,f+.411,x-.421,x-.421)
    const pz=q<.16?g:curve(q,g,g+.174,z-.524)+.374*smooth(.71,1,q)
    const h=.022+.187*smooth(.71,1,q)+.136*(1-smooth(.019,.169,q))
    const theta=(i<0?pi:0)+pi*.5*(1-smooth(.154,.593,q))
    person(px,pz,h,theta,i+3,Math.sin(u*17.5)*.93)
   }
   for(const m of kit){
    m.instanceMatrix.needsUpdate=true
    if(m.instanceColor)m.instanceColor.needsUpdate=true
   }
  }
 }
 function create(d,a){
  const base=surface(a.pos,.051)
  const normal=V(a.pos.x/R,1,a.pos.z/R).normalize()
  const ahead=a.zaxis.clone().projectOnPlane(normal).normalize()
  const x=V().crossVectors(normal,ahead)
  const root=a.root=group(d.root,...base.toArray())
  root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,normal,ahead))
  root.name='regional airfield'
  ground(d,a,d.c)
  equipment(a);staff(a)
 }
 return {create,crowd}
})()
