// Near-camera geometry. The original crown and soil remain the distance
// models. A fixed budget of local twigs and meadow blades follows the eye.
function natureLayer(){
 let root,oak,forks,clumps,blades,seedBeds,patches,forest,garden,site,ix,iz,crowns,grassTiles
 const focus={value:new T.Vector3()},clock={value:0},cover={value:0}
 const matrix=new T.Matrix4(),rgb=new T.Color(),rotation=new T.Quaternion()
 const v=new T.Vector3(),scale=new T.Vector3(),euler=new T.Euler()
 const rng=(x,z,s=29)=>{
  let i=Math.imul(x+7339,2654435761)^Math.imul(z+17,1597334677)^Math.imul(s+23,668265263)
  i=Math.imul(i^(i>>>16),2246822519)
  return ((i^(i>>>13))>>>0)/4294967296
 }
 // Fold the leaves around a raised midrib. The positions and UVs are
 // fixed in the tree's local frame, including when the observer turns.
 // Four recent contact discs approximate a swept footstep. The bend
 // travels along a stem rather than moving its root and recovers in time.
 const trail=Array.from({length:4},()=>new T.Vector4(0,0,0,0))
 const contact={value:trail},ground={value:-1e3}
 let lastSite=null,nextStamp=0
 function compress(tile,s,visit){
  if(!visit||Rooms.active||s.rest||s.jump||s.transfer||s.d!==tile||!s.district){
   ground.value=-1e3;lastSite=null;return
  }
  const p=s.driving?s.car:s.player
  if(lastSite!==tile||Math.hypot(p.x-trail[0].x,p.z-trail[0].y)>1){
   for(const disc of trail)disc.z=0
   lastSite=tile;nextStamp=s.elapsed
  }
  const r=StreetUnits.local(s.driving?1.091:.536)
  if(s.elapsed>=nextStamp){
   for(let i=3;i>0;i--)trail[i].copy(trail[i-1])
   nextStamp=s.elapsed+.118
   ground.value=s.district.floor(p.x,p.z).y
  }
  trail[0].set(p.x,p.z,1,r)
  for(let i=1;i<4;i++)trail[i].z=Math.min(trail[i].z,Math.max(0,1-(i+(s.elapsed-nextStamp)/.118)*.297))
 }
 function tactile(material,leaves=false,shared=null){
  const old=material.onBeforeCompile,program=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>program+'|soft-contact-'+Number(leaves)+(shared?'-garden':'')
  material.onBeforeCompile=function(sh,renderer){
   old.call(this,sh,renderer)
   sh.uniforms.pressPath=shared?shared.path:contact
   sh.uniforms.pressGround=shared?shared.floor:ground
   if(shared){
    sh.uniforms.pressFrame=shared.frame
    sh.vertexShader='uniform mat4 pressFrame;\n'+sh.vertexShader
   }
   sh.vertexShader='uniform vec4 pressPath[4];uniform float pressGround;\n'+sh.vertexShader.replace('#include <project_vertex>',`
    #ifdef USE_INSTANCING
     ${shared?'mat4 pressObject=pressFrame*modelMatrix*instanceMatrix;':'mat4 pressObject=instanceMatrix;'}
     vec3 rootP=pressObject[3].xyz;
     if(pressGround>-900.&&abs(rootP.y-pressGround)<.194&&distance(pressPath[0].xy,rootP.xz)<.873){
      vec3 hitP=(pressObject*vec4(transformed,1.)).xyz;
      vec2 kick=vec2(0.);
      float forceP=0.;
      for(int i=0;i<4;i++){
       vec2 off=hitP.xz-pressPath[i].xy;
       float f=pressPath[i].z*(1.-smoothstep(.009,pressPath[i].w*${leaves?'1.67':'1.05'},length(off)));
       if(f>forceP){forceP=f;kick=off;}
      }
      vec2 ax=pressObject[0].xz,az=pressObject[2].xz;
      float flex=forceP*(1.-smoothstep(.111,.208,hitP.y-pressGround));
      float liftP=${leaves?'1.':'smoothstep(.018,.89,position.y)'};
      vec2 windP=kick/max(.012,length(kick))*flex*liftP*${leaves?'.029':'.023'};
      transformed.xz+=vec2(dot(windP,ax)/max(.00003,dot(ax,ax)),dot(windP,az)/max(.00003,dot(az,az)));
      transformed.y*=1.-flex*liftP*${leaves?'.26':'.79'};
     }
    #endif
    #include <project_vertex>`)
  }
  return material
 }
 function sprays(grass){
  const pos=[],normals=[],uv=[],idx=[]
  const n=grass?3:1
  for(let i=0;i<n;i++){
   const a=i*2.094,s=Math.sin(a),c=Math.cos(a)
   const start=pos.length/3
   for(let j=0;j<2;j++)for(let k=0;k<3;k++){
    const w=k*.5-.5,bend=grass?j*.098+(k===1?.05:-.13):k===1?.072:-.065
    pos.push(w*c-bend*s,j*(grass?(i===0?1:.883):1)-(grass?0:.5),w*s+bend*c)
    normals.push(-s*.45,.893,.45*c);uv.push(.005+.49*k*.5,.005+.49*j)
   }
   for(const k of [0,1]){
    const b=start+k
    idx.push(b,b+1,b+3,b+3,b+1,b+4)
   }
  }
  const geo=new T.BufferGeometry()
  for(const [name,a,d] of [['position',pos,3],['normal',normals,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(a,d))
  geo.setIndex(idx);return geo
 }
 function build(name,n){
  const grass=name==='meadow',fork=name==='branches'
  const geo=fork?new T.CylinderGeometry(.43,1,1,6,1,true):sprays(grass)
  const material=new T.MeshLambertMaterial(fork?{}:{side:T.DoubleSide,map:StreetAtlas.foliage,alphaTest:grass?.34:.396})
  const inst=new T.InstancedMesh(geo,material,n)
  if(!grass&&!fork)geo.setAttribute('quadrant',new T.InstancedBufferAttribute(new Float32Array(n*2),2).setUsage(T.DynamicDrawUsage))
  inst.name=name;inst.frustumCulled=false
  inst.castShadow=false;inst.receiveShadow=true;inst.count=0
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
  material.customProgramCacheKey=()=>name+'-bough-3'
  material.onBeforeCompile=sh=>{
   sh.uniforms.observer=focus;sh.uniforms.leafTime=clock;sh.uniforms.zoomFade=cover
   if(!grass&&!fork)sh.vertexShader='attribute vec2 quadrant;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv+=quadrant;')
   sh.vertexShader='uniform vec3 observer;uniform float leafTime,zoomFade;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 trunk=instanceMatrix[3].xyz;
    float distance2=dot(trunk.xz-observer.xz,trunk.xz-observer.xz);
    float keep=zoomFade*(1.-smoothstep(${grass?'10.,25.':'22.,55.'},distance2));
    ${fork?'transformed.xz*=keep;':`
     float wave=sin(leafTime*1.74+trunk.x*2.+trunk.y+trunk.z*.9);
     transformed.x+=${grass?'position.y*position.y*.085':'(position.y+.5)*.047'}*wave;
     transformed*=keep;`}
   `)
   if(fork)return
   Climate.leaves(sh,grass,true)
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`
    vec4 bud=texture2D(map,vMapUv);
    diffuseColor.a*=bud.a;
    float tone=dot(bud.rgb,vec3(.24,.68,.08));
    vec3 pigment=mix(vec3(.245+2.71*tone),bud.rgb*vec3(3.61,3.11,6.36),${grass?'.46':'.244'});
    diffuseColor.rgb*=pigment;
   `).replace('#include <normal_fragment_begin>','\n#include <normal_fragment_begin>\n normal*=faceDirection;')
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*${grass?'.021':'.043'};
    #include <opaque_fragment>`)
  }
  if(!fork)tactile(material,!grass)
  StreetLamps.lit(material);root.add(inst)
  return inst
 }
 // Tapered, bent blades complement the alpha-cut swath at foot level.
 // The tuft and all of its seed heads are a single instanced draw.
 function bladeBed(){
  const positions=[],tones=[],indices=[],normals=[]
  for(let i=0;i<16;i++){
   const a=i*2.39996,x=Math.cos(a),z=Math.sin(a),d=.52*Math.sqrt((i+.5)/16)
   const w=.007+rng(i,719)*.012,flex=.043+.135*rng(88,i)
   const height=.41+.55*rng(i,59),v=.88+.29*rng(i,29)
   const k=positions.length/3
   for(let l=0;l<=2;l++){
    const h=l===2?1:l*.523,bend=h*h*flex
    for(const sign of (l===2?[0]:[-1,1])){
     const side=sign*w*(1-.61*h),tone=v*(.49+.64*h)
     positions.push(x*(d+bend)-z*side,height*h-.057,z*(d+bend)+x*side)
     tones.push(tone*(.88+.22*h),tone,.836*tone)
     normals.push(x*.37,.921,z*.37)
    }
   }
   indices.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
  }
  const geo=new T.BufferGeometry()
  for(const [name,data] of [['position',positions],['normal',normals],['color',tones]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
  geo.setIndex(indices)
  const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  m.onBeforeCompile=sh=>{
   Climate.leaves(sh,true,true)
   sh.uniforms.swayTime=clock;sh.uniforms.anchor=focus
   sh.vertexShader='uniform float swayTime;uniform vec3 anchor;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 b=instanceMatrix[3].xyz;
    float gust=.64*sin(1.94*swayTime+2.9*b.z+b.x*3.17)+.35*sin(swayTime*3.3-1.71*b.x+b.z);
    float fade=1.-smoothstep(1.03,1.92,distance(anchor.xz,b.xz));
    transformed.xz+=position.y*position.y*gust*vec2(.083,.034);
    transformed.y*=fade;
    transformed.xz*=.46+.54*fade;
   `)
   sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
  }
  m.customProgramCacheKey=()=>'selene_blades_1'
  const mesh=new T.InstancedMesh(geo,StreetLamps.lit(tactile(m)),handheld?630:1920)
  mesh.name='blades';mesh.frustumCulled=false;mesh.receiveShadow=true
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(mesh)
  return mesh
 }
 // Only upload grass within the unscaled eye frustum. Keep a padded
 // belt for movement between uploads. Ground cover casts no shadow.
 const clip=new T.Frustum(),vp=new T.Matrix4(),origin=new T.Vector3(),look=new T.Quaternion()
 let baseCount=0,aspect=0,aperture=0
 function inFrame(t){
  const m=t.mat.elements,x=m[12],y=m[13],z=m[14]
  const r=.296+.163*Math.hypot(x-focus.value.x,z-focus.value.z)
  for(let i=0;i<5;i++){
   const p=clip.planes[i],n=p.normal
   if(n.x*x+n.y*y+n.z*z+p.constant< -r)return false
  }
  return true
 }
 // Reject whole untouched patches before thousands of terrain probes.
 // Bound the entire permitted height interval, the sphere's curvature
 // and the movement padding used by inFrame. Never cache a partial bed.
 function couldShow(district,X,Z,span,close){
  const h=span*.5,x=X*span+h,z=Z*span+h
  const reach=Math.hypot(x-focus.value.x,z-focus.value.z),diagonal=h*Math.SQRT2
  if(close&&reach-diagonal>1.922)return false
  const pad=.297+.163*(reach+diagonal),ax=Math.abs(x),az=Math.abs(z)
  const low=district.terrain.base(ax+h,az+h)-.12
  const high=district.terrain.base(Math.max(0,ax-h),Math.max(0,az-h))+2.7
  for(let i=0;i<5;i++){
   const p=clip.planes[i],n=p.normal
   const edge=h*(Math.abs(n.x)+Math.abs(n.z))+n.y*(n.y<0?low:high)
   if(n.x*x+n.z*z+p.constant+edge< -pad)return false
  }
  return true
 }
 function underfoot(district,X0,Z0,span,arid){
  const fresh=new Map(),q={},r=handheld?2:3
  const p=focus.value
  blades.count=0
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   const X=X0+i,Z=Z0+j,id=X*65536+Z
   let patch=seedBeds.get(id)
   if(!patch){
    if(!couldShow(district,X,Z,span,true))continue
    patch=[]
    const n=arid?25:handheld?60:115
    for(let k=0;k<n;k++){
     const x=(X+rng(X,Z,k*7+110))*span,z=(Z+rng(X,Z,k*7+111))*span
     const b=district.terrain.base(x,z)
     district.terrain.height(x,z,q)
     if(q.tag||q.park==='dirt'||!q.natural&&!q.park&&Math.abs(q.y-b)>.0027||
       q.y<b-.062||q.y>b+2.69||!district.inside(x,z)||district.walls(x,z,.006)||district.paved(x,z))continue
     if((site.lake||site.channel)&&waterGap(site,x,z,.12)<.187)continue
     const wild=q.natural&&district.terrain.wooded(x,z),f=rng(X,Z,1777+k)
     const variation=.74+.28*Math.sin(x*3.47+z*5.8)*Math.cos(z*4.27)
     const h=(wild?.017+.026*f:q.park?.008+.011*f:.0098+.0193*f)*variation
     const tone=arid?0xc5a24f:wild?f<.21?0x7c913c:0x4a7c33:f<.28?0x87a339:f<.7?0x658c37:0x82a349
     const w=.036+f*.03
     rotation.setFromAxisAngle(up,6.28*rng(Z,X,k+186))
     matrix.compose(v.set(x,q.y-.00065,z),rotation,scale.set(w,h,w))
     patch.push({x,z,mat:matrix.clone(),tint:new T.Color(tone).multiplyScalar(.86+.21*variation)})
    }
   }
   fresh.set(id,patch)
   for(const t of patch){
    if((p.x-t.x)**2+(p.z-t.z)**2>3.69||blades.count>=blades.instanceMatrix.count||!inFrame(t))continue
    blades.setMatrixAt(blades.count,t.mat);blades.setColorAt(blades.count++,t.tint)
   }
  }
  updateMesh(blades)
  seedBeds=fresh
 }
 function setup(){
  root=new T.Group();root.matrixAutoUpdate=false
  oak=build('twigs',handheld?3260:9650)
  forks=build('branches',handheld?230:694)
  clumps=build('meadow',handheld?1580:4870)
  blades=bladeBed()
  scene.add(root)
 }
 // Index the rendered instances once per rebuilt district. Sight can
 // subsequently reorder its own draw ranges without moving our branches.
 function scan(tile){
  crowns=new Map();grassTiles=new Map();seedBeds=new Map()
  function mark(b){
   const key=Math.floor(b.x/4)*65536+Math.floor(b.z/4)
   if(!crowns.has(key))crowns.set(key,[])
   crowns.get(key).push(b)
  }
  for(const group of [tile.woodsGroup,tile.buildings,tile.gardens])if(group)for(const mesh of group.children){
   const needle=mesh.geometry===firLeaves,ball=mesh.geometry===sphere
   const garden=group===tile.gardens&&!mesh.userData.soil
   const plant=mesh.userData.plant||mesh.geometry?.userData.species
   const bush=garden?mesh.name==='bush':!!plant,grass=garden&&mesh.name==='grass'
   if(!mesh.isInstancedMesh||!mesh.instanceColor||!needle&&!ball&&!bush&&!grass&&mesh.geometry!==oakLeaves)continue
   for(let k=0;k<mesh.instanceMatrix.count;k++){
    mesh.getMatrixAt(k,matrix);mesh.getColorAt(k,rgb)
    matrix.decompose(v,rotation,scale)
    const r=Math.max(Math.abs(scale.x),Math.abs(scale.z)),h=Math.abs(scale.y)
    if(bush){
     const cone=plant==='juniper'
     if(!['juniper','rose','bush','sage','oleander','spirea','dogwood'].includes(plant))continue
     const tint=cone?0x397460:plant==='rose'?0x407743:plant==='sage'?0x8fa35a:plant==='spirea'?0x789638:0x548439
     if(mesh.geometry.userData.shoots)mark({x:v.x,y:v.y,z:v.z,r,h,bush,mesh,slot:k,c:new T.Color(tint)})
    }else if(grass){
     if(mesh.userData.plant==='grass')mark({x:v.x,y:v.y,z:v.z,r,h,grass,c:new T.Color(0x94a944)})
    }else{
     if(ball){
      const leaf=rgb.g>rgb.r*1.062&&rgb.g>rgb.b*1.17
      const flower=r>.051&&rgb.r>.325&&rgb.r>rgb.g*1.39&&rgb.b<rgb.r*.88&&rgb.g>.046
      if(!(leaf||flower)||Math.min(r,h)<.022||Math.max(r,h)>Math.min(r,h)*2.11)continue
     }
     if(Math.max(r,h)<.027)continue
     mark({x:v.x,y:v.y,z:v.z,r,h,needle,ball,c:rgb.clone()})
    }
   }
  }
 }
 function updateMesh(mesh){
  if(!mesh.count){mesh.visible=false;return}
  mesh.visible=true
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor,mesh.geometry.attributes.quadrant]){
   if(!attr)continue
   attr.clearUpdateRanges();attr.addUpdateRange(0,mesh.count*attr.itemSize);attr.needsUpdate=true
  }
 }
 const axis=new T.Vector3()
 function limb(x,y,z,dx,dy,dz,r){
  if(forks.count>=forks.instanceMatrix.count)return
  const len=axis.set(dx,dy,dz).length()
  rotation.setFromUnitVectors(up,axis.normalize())
  matrix.compose(v.set(x+dx*.5,y+dy*.5,z+dz*.5),rotation,scale.set(r,len,r))
  forks.setMatrixAt(forks.count,matrix)
  forks.setColorAt(forks.count++,rgb.setHex(0x604533))
 }
 function branches(){
  oak.count=forks.count=0
  const visible=[],X=Math.floor(focus.value.x/4),Z=Math.floor(focus.value.z/4)
  for(let i=X-3;i<=X+3;i++)for(let j=Z-3;j<=Z+3;j++){
   const cell=crowns.get(i*65536+j)
   if(cell)for(const b of cell){
    const dx=b.x-focus.value.x,dz=b.z-focus.value.z
    b.d=dx*dx+dz*dz
    if(b.d<(b.grass?38:83))visible.push(b)
   }
  }
  visible.sort((a,b)=>a.d-b.d)
  const q=oak.geometry.attributes.quadrant,stem=new T.Matrix4()
  for(const {x,y,z,r,h,needle,c,bush,ball,grass,mesh,slot} of visible){
   if(grass){
    if(clumps.count<clumps.instanceMatrix.count){
     rotation.setFromAxisAngle(up,x*17-z*8)
     matrix.compose(v.set(x,y-h*.071,z),rotation,scale.set(r*1.82,h*1.24,r*1.82))
     clumps.setMatrixAt(clumps.count,matrix);clumps.setColorAt(clumps.count++,c)
    }
    continue
   }
   if(oak.count>=oak.instanceMatrix.count)break
   const phase=x*17-z*29
   if(bush){
    // Attach the near leaf fan to a particular joint. Uniform spherical
    // scatter used to leave foliage outside the low, arched stems.
    const shoots=mesh.geometry.userData.shoots
    mesh.getMatrixAt(slot,stem)
    const e=stem.elements,twist=Math.atan2(e[2],e[0])
    const limit=Math.min(handheld?14:25,shoots.length)
    for(let j=0;j<limit&&oak.count<oak.instanceMatrix.count;j++){
     const [u,b,w,angle,t,s]=shoots[Math.floor(j*shoots.length/limit)]
     const d=rng(j,71),a=angle+twist+(j%2?1:-1)*(.17+.67*d)
     const width=r*(.397+.138*d)*s,length=width*(.82+.28*t)
     rotation.setFromEuler(euler.set(1.29-t*.78+.34*d,1.571-a,(d-.5)*1.41,'YXZ'))
     matrix.compose(v.set(u,b,w).applyMatrix4(stem),rotation,scale.set(width,length,width))
     // The stem in the atlas starts at the centre of the lower UV edge.
     matrix.elements[12]+=matrix.elements[4]*.43
     matrix.elements[13]+=matrix.elements[5]*.43
     matrix.elements[14]+=matrix.elements[6]*.43
     oak.setMatrixAt(oak.count,matrix);q.setXY(oak.count,.5,0)
     rgb.copy(c).multiplyScalar(.546+t*.26+.278*d+.231*b)
     oak.setColorAt(oak.count++,rgb)
    }
    continue
   }
   const num=needle?112:ball?(r>.119?21:r>.066?13:7):r<.123?19:Math.min(110,Math.round(40+147*r))
   const quadrant=needle?3:ball&&r<.07?1:Math.sin(phase)>.04?1:2
   if(needle&&r>.166)for(let k=0;k<13;k++){
    const a=phase+k*2.4,s=Math.sin(a),f=Math.cos(a),t=.156+k*.048
    const extent=r*(.711-.63*t)
    limb(x,y+t*h,z,extent*f,h*(.024+.061*t),extent*s,.025*r)
   }
   if(!needle&&!ball&&r>.257)for(let i=0;i<6;i++){
    const a=phase+i*2.4,s=Math.sin(a),f=Math.cos(a)
    const dx=f*r*.397,dz=s*r*.397,dy=h*(.26+.057*(i%4)),sy=y-h*(.872-.073*(i%3))
    limb(x,sy,z,dx,dy,dz,r*.072)
    for(const side of [-1,1])limb(x+dx,sy+dy,z+dz,(f-side*s*.39)*r*.4,h*.41,(s+side*f*.39)*r*.4,r*.038)
   }
   for(let j=0;j<num&&oak.count<oak.instanceMatrix.count;j++){
    const a=j*2.39996+phase
    const d=rng(j,41),t=(j+.42)/num
    const radius=r*(needle?(1.-t*.88)*(.756+.272*d):Math.sqrt(1-(t*1.86-.933)**2)*(.861+.188*d))
    const px=x+radius*Math.cos(a),pz=z+radius*Math.sin(a)
    const py=y+h*(needle?.122+t*.915+.046*d:t*1.84-.844)
    const w=r*(needle?.893-.683*t:ball?1.356:.762)*(.81+.4*d)
    const len=w*(needle?1.05:.969)
    rotation.setFromEuler(euler.set(needle?2.18+d*.43:1.43-t*1.19+.42*d,1.571-a,(d-.5)*1.91,'YXZ'))
    matrix.compose(v.set(px,py,pz),rotation,scale.set(w,len,w))
    oak.setMatrixAt(oak.count,matrix)
    q.setXY(oak.count,quadrant&1?.5:0,quadrant&2?.5:0)
    rgb.copy(c).multiplyScalar((needle?1.08:1.027)*(.403+t*.81+.457*d))
    oak.setColorAt(oak.count++,rgb)
   }
  }
  updateMesh(oak)
 }
 function meadow(district){
  const tiles=new Map(),q={}
  const a=handheld?5:7,n=handheld?17:32,span=.79
  const x0=Math.floor(focus.value.x/span),z0=Math.floor(focus.value.z/span)
  const arid=site.c._arid>.55
  underfoot(district,x0,z0,span,arid)
  for(let i=-a;i<=a;i++)for(let j=-a;j<=a;j++){
   if(i*i+j*j>(a+.45)*(a+.45))continue
   const X=x0+i,Z=z0+j,id=X*65536+Z
   let tuft=grassTiles.get(id)
   if(!tuft){
    if(!couldShow(district,X,Z,span,false))continue
    tuft=[]
    const k=arid?9:n
    for(let t=0;t<k;t++){
     const x=(X+rng(X,Z,t*3))*span,z=(Z+rng(X,Z,t*3+1))*span
     const p=rng(X,Z,t*3+2),base=district.terrain.base(x,z)
     district.terrain.height(x,z,q)
     // Follow the terrain triangles up wooded hillsides and down into
     // valleys. Only the city lawn is at the spherical reference height.
     if(q.tag||q.park==='dirt'||!q.natural&&q.park!=='grass'&&(q.y<base-.011||q.y>base+.003)||
       q.y<base-.109||q.y>base+2.68||district.walls(x,z,.004)||!district.inside(x,z)||district.paved(x,z,.049))continue
     if((site.channel||site.lake)&&waterGap(site,x,z,.12)<.184)continue
     const damp=.68+.43*Math.sin(x*3.82-z*1.5)*Math.cos(z*2.14+x*.67)
     const wild=q.natural&&district.terrain.wooded(x,z)
     const size=(.021+p*.021)*damp*(arid?.84:wild?1.42:1)
     if(size<.011)continue
     const hue=arid?0xb49753:p>.957?0xb19c4c:p<.236?0x88a653:p<.62?0x517733:0x689242
     rgb.setHex(hue).multiplyScalar(.68+.29*damp)
     rotation.setFromAxisAngle(up,41*damp+p*16)
     matrix.compose(v.set(x,q.y-(wild?.0041:.0016),z),rotation,scale.set(.054+p*.032,size,wild?.083:.067))
     tuft.push({mat:matrix.clone(),color:rgb.clone()})
    }
   }
   tiles.set(id,tuft)
   for(const t of tuft)if(clumps.count<clumps.instanceMatrix.count&&inFrame(t)){
    const {mat,color}=t
    clumps.setMatrixAt(clumps.count,mat)
    clumps.setColorAt(clumps.count++,color)
   }
  }
  grassTiles=tiles
  updateMesh(clumps)
 }
 function clear(){
  if(root)root.visible=false
  site=patches=forest=garden=null;crowns=grassTiles=seedBeds=null
 }
 function update(tile,zoom,s=StreetPlay.state){
  const visit=!!(s?.ready&&s.d===tile)
  compress(tile,s,visit)
  if(StreetLens.lite||!tile?.buildings?.visible||tile.inProgress||!visit&&(handheld||zoom<1140||zoom>9800||tool||lens)){clear();return}
  if(!root)setup()
  const loc=visit?(s.driving?s.car:s.player):localPoint(tile.c,center)
  focus.value.set(loc.x,0,loc.z);clock.value=ticker
  cover.value=visit?1:smooth(1140,1950,zoom)*(1-smooth(7200,9800,zoom))
  root.visible=true
  if(tile!==site||patches!==tile.buildings||forest!==tile.woodsGroup||garden!==tile.gardens){
   root.matrix.copy(tile.root.matrix);root.matrixWorldNeedsUpdate=true
   site=tile;patches=tile.buildings;forest=tile.woodsGroup;garden=tile.gardens
   scan(tile);ix=iz=Infinity
  }
  const u=Math.floor(loc.x*1.67),w=Math.floor(loc.z*1.67)
  const grass=visit&&!tile.c.snow
  const changed=u!==ix||w!==iz||grass!==root.userData.grass
  if(changed){
   ix=u;iz=w;root.userData.grass=grass
   clumps.count=0
   branches()
   updateMesh(forks)
   baseCount=clumps.count
   if(!grass){blades.count=0;updateMesh(blades);updateMesh(clumps)}
  }
  const eye=grass&&StreetPlay.localEye()
  if(eye&&(changed||Math.abs(look.dot(eye.quaternion))<.9985||
     origin.distanceToSquared(eye.position)>.0225||aspect!==eye.aspect||Math.abs(aperture-eye.fov)>2)){
   aspect=eye.aspect;aperture=eye.fov
   look.copy(eye.quaternion);origin.copy(eye.position)
   eye.updateMatrixWorld(true)
   vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse).multiply(root.matrix)
   clip.setFromProjectionMatrix(vp)
   clumps.count=baseCount
   meadow(s.district)
  }
 }
 function prime(){
  if(!root){setup();root.visible=false}
  for(const m of root.children)if(m.isInstancedMesh&&m.instanceMatrix.count&&!m.instanceColor)m.setColorAt(0,new T.Color(1,1,1))
  return root
 }
 return {update,clear,tactile,prime,contact,ground,get site(){return site}}
}
// Keep the same local vegetation buffers on both sides of an edge.
// A corner needs at most three districts. Layers are pooled, so following
// a long route never leaves an extra grass renderer in each town.
const NearNature=(()=>{
 const pool=[natureLayer()]
 // The garden material is shared by neighbouring districts. The active
 // trail can belong to any pooled layer after crossing a boundary.
 const shared={frame:{value:new T.Matrix4()},path:{value:pool[0].contact.value},floor:{value:-1e3}}
 function select(tile,layer){
  shared.path.value=layer.contact.value
  shared.floor.value=layer.ground.value
  if(tile&&shared.floor.value>-900)
   shared.frame.value.multiplyMatrices(scene.matrixWorld,tile.root.matrix).invert()
 }
 const clear=()=>{shared.floor.value=-1e3;for(const layer of pool)layer.clear()}
 function update(tile,zoom){
  const trip=StreetPlay.state
  if(!trip?.ready||trip.d!==tile||Rooms.active||StreetLens.lite){
   for(let i=1;i<pool.length;i++)pool[i].clear()
   pool[0].update(tile,zoom)
   select(tile,pool[0])
   return
  }
  const p=trip.driving?trip.car:trip.player,wanted=[{tile,s:trip}]
  let at
  for(const c of tile.c.near){
   const d=cache.get(c.id)
   if(d?.streetEdge!==tile.c||!d.gardens?.visible||!d.root.visible||d.inProgress)continue
   if(wanted.length===3)break
   at??=globalPoint(tile.c,p)
   const q=localPoint(c,at)
   wanted.push({tile:d,s:{d,ready:true,driving:trip.driving,car:q,player:q,
    elapsed:trip.elapsed,jump:trip.jump,rest:trip.rest,district:streetContact(d)}})
  }
  const used=new Set()
  for(const w of wanted){
   let layer=pool.find(l=>l.site===w.tile)
   if(!layer)layer=pool.find(l=>!used.has(l)&&!wanted.some(v=>v.tile===l.site))
   if(!layer){layer=natureLayer();pool.push(layer)}
   used.add(layer)
   layer.update(w.tile,zoom,w.s)
   if(w.tile===tile)select(tile,layer)
  }
  for(const layer of pool)if(!used.has(layer)&&layer.site)layer.clear()
 }
 return {update,clear,prime:pool[0].prime,tactile:mat=>pool[0].tactile(mat,false,shared)}
})()
