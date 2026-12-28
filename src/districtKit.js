// Architecture shared by the remaining city lots. Each registered design is
// built once per level/region. No texture fetches, lights or per-lot meshes.
const DistrictPlans=(()=>{
 const stages={},designs=new Map(),details=new Map(),pi=Math.PI
 function register(kind,names,draw){
  if(names.length!==4||designs.has(kind))throw Error('Duplicate or incomplete building '+kind)
  stages[kind]=names;designs.set(kind,draw)
 }
 const signs=new Map()
 let atlas,labels
 function lettering(word){
  if(!atlas){
   const image=document.createElement('canvas')
   image.width=2048;image.height=1024
   atlas=image.getContext('2d')
   atlas.textAlign='center';atlas.textBaseline='middle'
   atlas.font='900 76px Arial, sans-serif';atlas.fillStyle='#fff'
   const map=new T.CanvasTexture(image)
   labels=new T.ShaderMaterial({uniforms:{sheet:{value:map},night:glazingNight},
    vertexShader:`
    varying vec2 st;
    void main(){
     float cell=floor(instanceColor.r*128.+.49);
     st=(vec2(mod(cell,8.),7.-floor(cell/8.))+uv)/vec2(8.,8.);
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,fragmentShader:`
    uniform sampler2D sheet;uniform float night;varying vec2 st;
    void main(){
     float coverage=texture2D(sheet,st).a;
     if(coverage<.37)discard;
     gl_FragColor=vec4(1.,.86-.2*night,.63-.35*night,1.);
     #include <colorspace_fragment>
    }`})
  }
  if(!signs.has(word)){
   const n=signs.size
   if(n>=64)throw Error('City lettering atlas full')
   atlas.fillText(word,128+n%8*256,67+128*Math.floor(n/8),235)
   signs.set(word,new T.Color().setRGB(n/128,0,0))
   labels.uniforms.sheet.value.needsUpdate=true
  }
  return signs.get(word)
 }
 function hip(){
  const g=new T.BoxGeometry()
  const a=g.attributes.position
  for(let i=0;i<a.count;i++)if(a.getY(i)>0){
   a.setX(i,a.getX(i)*.46);a.setZ(i,a.getZ(i)*.118)
  }
  g.computeVertexNormals()
  return g
 }
 const hipTile=hip(),slimRing=new T.TorusGeometry(1,.036,5,32)
 const oct=new T.CylinderGeometry(1,1,1,8),dome=new T.SphereGeometry(1,20,7,0,pi*2,0,pi/2)
 const poolMat=new T.ShaderMaterial({
  uniforms:{t:{value:0},night:glazingNight},
  vertexShader:`varying vec2 st;varying vec3 base;
  void main(){st=position.xz;base=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;varying vec3 base;
  uniform float t;uniform float night;
  void main(){
   float r=length(st),a=sin(11.*st.x+2.*t)*.33+sin(6.*st.y+.7*t);
   float ripple=sin(r*37.-t*3.+a);
   float sun=pow(max(0.,.61*sin(15.*st.x+st.y*26.+t+a)+.39*ripple),5.);
   gl_FragColor=vec4((base*(.79+.067*ripple+.22*r)+sun*vec3(.334,.50,.606)+.16*smoothstep(.89,1.,r))*(1.-.72*night),1.);
   #include <colorspace_fragment>
  }`
 })
 // Each flower bed is one instance, including the foliage, stems and
 // petals. Sharing two indexed templates keeps close views inexpensive.
 const sprays=[]
 let gardenMat
 function spray(v){
  if(sprays[v])return sprays[v]
  gardenMat??=StreetLamps.lit(NearNature.tactile(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
  const xyz=[],rgb=[],faces=[],color=new T.Color()
  const point=(x,y,z,c)=>{
   color.set(c);rgb.push(color.r,color.g,color.b);xyz.push(x,y,z);return xyz.length/3-1
  }
  // A folded blade from the root to the tip, with two darker edges.
  for(let i=0;i<(handheld?17:25);i++){
   const a=i*2.399,b=Math.sin(a),c=Math.cos(a),w=.093+(i%4)*.027
   const r=.546+(i%5)*.09,y=.452+(i%7)*.074,col=['#79aa46','#559158','#a3b94d','#57833c'][i%4]
   const k=point(.072*c,-.011,.072*b,'#224626')
   point(.632*c*r-b*w,y*.68,.632*b*r+c*w,'#386b30')
   point(.532*c*r,y*.821,.532*b*r,col)
   point(.632*c*r+b*w,y*.68,.632*b*r-c*w,'#508138')
   point(r*c,y*.813,r*b,col)
   faces.push(k,k+1,k+2,k+2,k+1,k+4,k+2,k+4,k+3,k+2,k+3,k)
  }
  const flowers=v?['#fff7e4','#f7b3cf','#fca868']:['#a986eb','#e1c6fa','#f5e3ff']
  for(let i=0;i<(handheld?6:9);i++){
   const phase=i*2.397,s=Math.sin(phase),c=Math.cos(phase),r=Math.sqrt(i/9)*.751
   const x=c*r,z=s*r,h=1.13+(i%3)*.154-.535*r
   const width=.11-.009*(i%3),n=v?6:5
   for(let j=0;j<2;j++){
    const a=.012*j,b=.012*(1-j)
    const k=point(x*.29-a,.145,z*.29-b,'#2c6534')
    point(x*.29+a,.145,z*.29+b,'#447630')
    point(x-a,h,z-b,'#7fab4f')
    point(x+a,h,z+b,'#7bae4b')
    faces.push(k,k+2,k+1,k+1,k+2,k+3)
   }
   const core=point(x,h+.027,z,'#ffb633'),col=flowers[i%3]
   for(let j=0;j<n;j++){
    const a=phase+2*pi*j/n,dx=Math.cos(a)*width,dz=Math.sin(a)*width
    const cell=(across,out,lift,f)=>{
     const u=out*dx-across*dz,w=out*dz+across*dx
     return point(x+u,h-.53*(u*c+w*s)+lift,z+w,f)
    }
    const k=cell(0,.203,0,'#ffca58')
    cell(-.396,.698,.024,col)
    cell(0,1,v?.014:.067,col)
    cell(.396,.698,.024,col)
    faces.push(k,k+1,k+2,k,k+2,k+3,core,k+1,k+3)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(faces);g.computeVertexNormals()
  return sprays[v]=g
 }
 function draw(d){
  const {k,l,v,A,B,C,deck,full,plus,small,ink,steel,silver,chalk,wood,red,teal,yellow,deep,
   add,box,ball,panel,drum,disc,glow,shade,pool,place,fine,glass,rail,lampAt,plant,tube,brick,
   flat,round,metal,bulb,cap,gable,half,ring,factoryGlass,shadow,aura}=d
  const edge=A?'#52332a':B?'#5d3e32':'#293f48'
  const cream='#f8deb2',porcelain='#f0edda',leaf='#477833',sea='#217b79'
  const detail=fn=>fine(fn,2)
  function beam(col,x,y,z,X,Y,Z,w,h=w){
   const dx=X-x,dy=Y-y,dz=Z-z
   box(col,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,h,Math.hypot(dx,dy,dz),-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz))
  }
  function label(name,x,y,z,w,h){
   add(lettering(name),flat,x,y,z,w,h,.013,0,0,0,labels)
  }
  function sign(name,x,y,z,w,h,c=edge,b=cream){
   box(b,x,y,z,w+.025,h+.026,.043)
   box(c,x,y,z+.018,w,h,.019)
   label(name,x,y,z+.03,w*.966,h*.97)
  }
  function pane(x,y,z,w,h,n=2,r=1,tone=1,c=ink){
   box(c,x,y,z,w+.03,h+.026,.025)
   add(tone===2?'#fdda00':tone?'#29c200':'#154300',flat,x,y,z+.014,w,h,.012,0,0,0,factoryGlass)
   for(let i=1;i<n;i++)box(c,x+(i/n-.5)*w,y,z+.018,.012,h,.012)
   for(let i=1;i<r;i++)box(c,x,y+(i/r-.5)*h,z+.018,w,.012,.012)
  }
  function arch(x,y,z,w,h,tone=1,c=edge,b=cream){
   const r=w*.5,spring=y+h-r
   pane(x,(spring+y)*.5,z,w,spring-y,3,2,tone,c)
   add(c,half,x,spring,z+.016,w+.028,w+.028,.016)
   add(tone===2?'#ffce00':'#11b300',half,x,spring,z+.019,w,w,.011,0,0,0,factoryGlass)
   box(c,x,spring,z+.021,w,.016,.014)
   for(let i=0;i<=8;i++){
    const a=(i+.5)*pi/9
    box(i===4?chalk:b,x+(r+.021)*Math.cos(a),spring+(r+.021)*Math.sin(a),z+.021,(r+.02)*.333,i===4?.063:.034,.041,0,0,pi/2+a)
   }
   for(let s of [-1,1]){
    box(b,x+(r+.02)*s,(spring+y)*.5,z+.018,.034,spring-y,.041)
    beam(c,x,spring,z+.024,x+s*.7*r,spring+.7*r,z+.024,.011)
   }
   box(b,x,y-.013,z+.025,w+.092,.025,.062)
  }
  function door(x,y,z,w=.213,h=.32,c=edge,lit=2){
   StreetEntry.swing(d,x,y+.015,z+.045,w,y+h,c)
  }
  function roof(x,y,z,w,d,h,tiles,ends=cream,ribs=true){
   add(ends,gable,x,y,z,w-.06,h,d-.064)
   const a=Math.atan2(h,w*.5),len=Math.hypot(w*.5,h)+.032
   for(let s of [-1,1]){
    box(tiles,x+s*w*.25,y+h*.5+.018,z,len,.042,d,0,0,-s*a)
    box(edge,x+s*w*.5,y+.008,z,.027,.049,d-.016)
    if(ribs)detail(()=>{
     const n=Math.max(3,Math.floor(d/.071))
     for(let i=0;i<n;i++)box(tiles,x+s*w*.25,y+h*.5+.041,z+d*((i+.5)/n-.5),len,.017,.018,0,0,-s*a)
     for(let i=1;i<=3;i++)box(tiles,x+s*w*i*.125,y+h*(1-i*.25)+.044,z,.026,.011,d,0,0,-s*a)
    })
   }
   box(tiles,x,y+h+.041,z,.064,.048,d+.021)
  }
  function hipped(x,y,z,w,d,h,c,trim=edge){
   add(c,hipTile,x,y+h*.5,z,w,h,d)
   box(trim,x,y,z,w+.019,.035,d+.019)
   box(c,x,y+h,z,w*.51,.043,d*.144)
   for(let s of [-1,1])for(let a of [-1,1])beam(trim,x+s*w*.5,y,z+a*d*.5,x+s*w*.23,y+h,z+a*d*.059,.021)
  }
  function awning(x,y,z,w,d,c,c2=chalk,n=9){
   const stride=w/n
   for(let i=0;i<n;i++){
    const u=x+stride*(i+.5-n*.5),shade=i%2?c2:c
    box(shade,u,y-d*.146,z+d*.49,stride,.024,d,.295)
    box(shade,u,y-d*.293-.018,z+d*.968,stride,.053,.024)
    if(plus)disc(shade,u,y-d*.293-.036,z+d*.968,Math.min(.031,stride*.49),.019)
   }
   for(let s of [-1,1])beam(edge,x+s*w*.46,y-d*.8,z,x+s*w*.46,y-d*.33,z+.92*d,.018)
  }
  function base(){
   // A low soft contact shadow replaces the freestanding display plinth.
   shade(0,deck+.001,-.119,1.923,1.578)
  }
  function paving(x,z,w,d,c=cream,y=deck){
   const rows=Math.max(1,Math.round(d/.091)),cols=Math.max(1,Math.round(w/.124))
   // Keep the paver faces within a centimetre of the load-bearing bed.
   box('#968973',x,y+.002,z,w,.007,d)
   detail(()=>{
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)
     box((i+3*j)%5?c:'#cfb99c',x+w*((j+.5)/cols-.5),y+.0054,z+d*((i+.5)/rows-.5),w/cols-.005,.0024,d/rows-.005)
   })
  }
  function bed(x,z,w,d,c='#6d923f',y=deck){
   box('#8c7550',x,y+.014,z,w,.027,d)
   box(c,x,y+.03,z,w-.017,.018,d-.016)
  }
  function post(x,z,h=.49,c=ink,y=deck){
   shade(x,y+.003,z,.181,.184)
   if(y<.163)d.solid('post',x,y+.12,z,.054,.24,.054)
   d.retain(()=>tube(c,x,y+h*.49,z,.015,h),1)
   tube(c,x,y+.045,z,.033,.087)
   add('#ffe3a1',oct,x,y+h,z,.043,.114,.043,0,0,0,bulb)
   tube(c,x,y+h-.057,z,.054,.014)
   add(c,cone,x,y+h+.079,z,.077,.064,.077)
   ball(c,x,y+h+.114,z,.017)
   add('#ffffff',flat,x,y+h,z+.045,.323,.323,.012,0,0,0,aura)
   pool(x,isPark(k)?.101:y+.009,z,.718,.727)
  }
  function bench(x,y,z,yaw=0,w=.304,occupied=null){
   place(x,y,z,yaw,()=>{
    d.solid('bench',0,.047,0,w,.094,.127,0,occupied)
    shade(0,.004,0,w*1.31,.248)
    for(let s of [-1,1]){
     box(ink,s*w*.36,.044,0,.022,.079,.106)
     box(ink,s*w*.36,.122,-.05,.015,.119,.018,-.173)
    }
    for(let i=-1;i<=1;i++)box('#b66c3d',0,.086,i*.039,w,.016,.036)
    for(let i=0;i<2;i++)box('#b66c3d',0,.128+i*.039,-.048-i*.007,w,.035,.016,-.173)
   },5.52*d.metric.mx,4.96*d.metric.my)
  }
  function flower(x,y,z,r,kind=0,metric=false){
   // Pots already supply a metre frame. Outdoor planters still use
   // the footprint of the building, independent of its height.
   const m=d.metric,rad=Math.min(.374,r*(metric?1:m.sx)*.861)
   const rx=rad*(metric?1:m.mx),ry=rad*(metric?1:m.my)
   shade(x,y+.006*(metric?1:m.my),z,rx*2.37,rx*1.974)
   const orient=kind*2.39+x*.843+z*1.87,v=kind&1
   detail(()=>add(kind%3?'#fffffb':'#ffe5c4',spray(v),x,y,z,rx,ry*(.907+.047*(kind%4)),rx,0,orient,0,gardenMat))
  }
  function pot(x,y,z,r=.066,kind=0){
   // A balcony pot and a courtyard planter share the same human scale.
   const m=d.metric,size=Math.min(.315,r*m.sx)
   place(x,y,z,0,()=>{
    if(y<.16&&size>.19)d.solid('pot',0,size*.66,0,size*1.42,size*1.32,size*1.42)
    add(kind%2?chalk:'#ac4b2b',oct,0,size*.67,0,size*.72,size*1.34,size*.72)
    add(kind%2?cream:'#ca6637',oct,0,size*1.24,0,size*.84,size*.29,size*.84)
    flower(0,size*1.35,0,size*1.29,kind,true)
   },m.mx,m.my)
  }
  function pine(x,y,z,s){
   shade(x,y+.003,z,.57*s,.485*s)
   d.retain(()=>tube('#623b24',x,y+.173*s,z,.034*s,.344*s))
   for(let i=0;i<3;i++){
    const r=s*(.203-.039*i)
    add(['#28543a','#407449','#679744'][i],cone,x,y+s*(.332+i*.168),z,r,s*.415,r,0,i*.56,0)
    if(i<2)detail(()=>add('#4e873f',firLeaves,x,y+s*(.139+i*.156),z,r*.88,s*.348,r*.9,0,i*.74,0,foliageMat))
   }
  }
  function fence(x,y,z,w,n=5,c=edge,h=.155){
   for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    box(c,u,y+h*.5,z,.026,h,.026)
    box(cream,u,y+h,z,.032,.016,.034)
   }
   for(let t of [.31,.76])box(c,x,y+h*t,z,w,.022,.018)
  }
  function extractor(x,y,z,c=silver){
   panel(c,x,y,z+.041,.204,.163,.082)
   disc(ink,x-.023,y,z+.082,.068,.014)
   detail(()=>{
    for(let s of [-1,1])box(steel,x+s*.077,y-.092,z+.042,.024,.022,.1)
    for(let i=0;i<5;i++){
     const a=i*pi*.4
     box(steel,x-.023+.036*Math.cos(a),y+.036*Math.sin(a),z+.091,.052,.017,.011,0,0,a-.23)
    }
    disc(silver,x-.023,y,z+.097,.016,.011)
    for(let j=0;j<4;j++)box(ink,x+.065,y-.039+.024*j,z+.084,.031,.009,.006)
   })
  }
  function ladder(x,y,z,h,w=.094,c=steel){
   for(let s of [-1,1])box(c,x+s*w*.5,y+h*.5,z,.012,h,.014)
   const n=Math.ceil(h/.069)
   detail(()=>{for(let i=0;i<n;i++)box(c,x,y+h*(i+.55)/n,z,w,.009,.011)})
  }
  function tank(x,y,z,r,h,c=silver,band=steel){
   shade(x,y+.002,z,r*3.53,r*3.56)
   drum(c,x,y+h*.5,z,r,h)
   add(c,cap,x,y+h,z,r,r*.472,r,0,0,0,metal)
   for(let i=0;i<=3;i++)drum(band,x,y+.018+(h-.036)*i/3,z,r+.006,.018)
   drum(band,x,y+h+r*.48,z,r*.36,.049)
   drum(silver,x,y+h+r*.48+.025,z,r*.441,.016)
  }
  function water(x,y,z,r,c='#37a6b5',rz=r){
   add(c,round,x,y,z,r,.014,rz,0,0,0,poolMat)
  }
  function hoop(c,x,y,z,r,d=.16,rx=pi/2){
   add(c,slimRing,x,y,z,r,r,d,rx,0,0)
  }
  const h=(designs.get(k)||details.get(k))(Object.assign(d,{edge,cream,porcelain,leaf,sea,beam,label,sign,pane,arch,door,roof,hipped,awning,base,paving,bed,post,bench,flower,pot,pine,fence,ladder,extractor,tank,water,poolMat,hoop,oct,dome,detail,pi}))
  return h
 }
 // Additional animated details use the same city batches as full designs.
 // Keep the original catalogue separate so the underlying model still owns
 // its floor plan, doors and regional shape.
 function enrich(k,draw){
  if(designs.has(k)||details.has(k))throw Error('Conflicting model '+k)
  details.set(k,draw)
 }
 return {register,enrich,decorated:k=>details.has(k),stages,draw,clock:poolMat.uniforms.t}
})()
