// One continuous globe for both the distant companion and the local frame.
// Positions are in metres relative to the pole nearest the observer. Only
// vertex spacing depends on range. Texture coordinates stay body-fixed.
const LunarSurface=(()=>{
 const T=THREE,pi=Math.PI,tau=pi*2
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
 function smooth(a,b,x){const f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
 // A seamless patch of impact relief. The same packed field supplies
 // albedo, two slopes and the ambient cavity term at several scales.
 let tile
 function surfacePixels(){
  let seed=683127
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const N=512,K=N-1,L=N*N,pixels=new Uint8Array(L*4)
  const h=new Float32Array(L),tint=new Float32Array(L),noise=new Float32Array(L)
  const at=(x,y)=>(y&K)*N+(x&K)
  for(let i=0;i<L;i++)noise[i]=random()-.5
  for(let size=128;size>0;size>>=1){
   const amp=Math.pow(size,.62)*.19
   for(let y=0;y<N;y++){
    const y0=y&-size,v=smooth(0,size,y-y0)
    for(let x=0;x<N;x++){
     const x0=x&-size,u=smooth(0,size,x-x0)
     const a=noise[at(x0,y0)]*(1-u)+noise[at(x0+size,y0)]*u
     const b=noise[at(x0,y0+size)]*(1-u)+noise[at(x0+size,y0+size)]*u
     h[y*N+x]+=(a*(1-v)+b*v)*amp
    }
   }
  }
  for(let k=0;k<1850;k++){
   const x0=Math.floor(N*random()),y0=Math.floor(N*random())
   const radius=k<6?27+random()*32:1.6+random()**8*17
   const edge=Math.ceil(radius*1.68),depth=.17+.25*random()
   const phase=random()*tau,off=radius*.052
   for(let y=-edge;y<=edge;y++)for(let x=-edge;x<=edge;x++){
    const i=at(x+x0,y+y0),d=Math.sqrt(x*x+y*y)/radius
    if(d>1.68)continue
    const a=Math.atan2(y,x),s=d*(1+.035*Math.sin(a*5+phase)+.018*Math.sin(a*13-phase)+.048*noise[i])
    const lip=Math.exp(-(((s-1.01)/.14)**2))
    const bowl=Math.max(0,1-s*s)
    const ejecta=Math.max(0,1-Math.abs(s-1.08)*1.75)
    h[i]+=off*lip-radius*depth*bowl*.68+ejecta*noise[i]*.23
    tint[i]+=lip*.22+ejecta*(.06+.08*Math.sin(17*a+phase))-bowl*.11
   }
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=at(x,y),k=i*4
   const dx=h[at(x+1,y)]-h[at(x-1,y)],dy=h[at(x,y+1)]-h[at(x,y-1)]
   const concavity=h[at(x-2,y)]+h[at(x+2,y)]+h[at(x,y-2)]+h[at(x,y+2)]-4*h[i]
   pixels[k]=255*clamp(.53+.032*h[i]+tint[i]+noise[i]*.21)
   pixels[k+1]=255*clamp(.5-dx*.51);pixels[k+2]=255*clamp(.5-dy*.51)
   pixels[k+3]=255*clamp(1-Math.max(0,concavity)*.39)
  }
  return pixels
 }
 function regolith(pixels){
  if(tile)return tile
  tile=new T.DataTexture(pixels||surfacePixels(),512,512,T.RGBAFormat)
  tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.generateMipmaps=true
  tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter
  tile.anisotropy=4;tile.needsUpdate=true
  return tile
 }
 // The regolith texture is shared. Meshes are built only for the body
 // being visited and use that body's radius and surface gravity.
 function landscape(body){
  const R=body.r,rust=body===Space.MARS
  let shared,preparing
  // Ancient plains, raised crater rims and smaller subsequent impacts.
  // Value noise is evaluated only while tessellating the shell.
  function noise(x,z){
   const i=Math.floor(x),j=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j)
   function value(a,b){
    let k=Math.imul(a,165667889)^Math.imul(b,374761393)
    k=Math.imul(k^k>>>15,1274126177)
    return ((k^k>>>16)>>>0)/2147483648-1
   }
   return (1-v)*((1-u)*value(i,j)+u*value(i+1,j))+v*((1-u)*value(i,j+1)+u*value(i+1,j+1))
  }
  const bowls=[[-18,-12,6],[23,-41,12],[-60,-66,22],[48,19,15],[18,43,7],
   [-230,-140,100],[120,195,80],[680,-480,310],[-800,420,245],
   [-59,-351,138],[-294,-738,87],[-1080,-1460,519],[407,-1161,218],
   [1500,2120,720],[-133,-3360,1020],[-3040,-4100,502],
   [-5290,-7650,2320],[1960,-8760,2880],[-8750,-1590,1940],[4500,1500,1620]]
  // Layered wind-cut mesas and rippled flats around a clear touchdown site.
  function dryBasin(x,z,r){
   const flank=smooth(95,1480,r)
   const twist=x+166*noise(x*.0016,z*.0018),bend=z+112*noise(x*.0021+51,z*.0012)
   const wall=noise(twist/1054,bend/1590)
   const band=1-Math.abs(noise(twist/355+23,bend/456))
   const cap=smooth(.18,.44,wall+.24*band)
   const cliff=cap*(139+34*band+41*noise(x/347,z/316))+.7*band**8*54
   const ripple=x*.050+z*.016+4*noise(x*.012,z*.009)
   let h=flank*(cliff+76*noise(x/2920,z/2630))
   h+=smooth(26,465,r)*(5*noise(x/44,z/52)+1.3*noise(z/17,x/20))
   h+=smooth(8,114,r)*((.56+.44*Math.sin(ripple))**2*2.76+.36*noise(x/8,z/8))
   h+=smooth(6,11,r)*(.069*noise(x*.64,z*.65)+.042*noise(x/.63,z/.75))
   return h*(1-smooth(12200,21000,r))
  }
  function relief(x,z,r){
   if(r<6||r>=21000)return 0
   if(rust)return dryBasin(x,z,r)
   const u=x+108*noise(x*.0021,z*.0014),v=z+146*noise(x*.0013+77,z*.0018)
   const edge=smooth(110,2100,r),ridge=1-Math.abs(noise(u*.0014,v*.0014))
   const highlands=clamp(noise(u*.00036+37,v*.00036-10)+.25+.63*ridge)
   let h=edge*(63*noise(u*.00047,v*.00047)+ridge**2*highlands*103)
   h+=smooth(480,3450,r)*Math.max(0,noise(u*.00023,v*.00023+.17))*353
   h+=smooth(66,670,r)*(12*noise(u/151,v/151)+4.5*noise(x/60,z/63))
   h+=smooth(6,67,r)*(1.3*noise(x/13,z/16)+.36*noise(x/3.8,z/5.6))
   h+=smooth(6,12,r)*(.064*noise(x/1.3,z/1.17)+.046*noise(x/.56,z/.72))
   for(const [cx,cz,w] of bowls){
    const dx=x-cx,dz=z-cz,q=(dx*dx+dz*dz)/(w*w)
    if(q>3)continue
    const a=Math.atan2(dz,dx),d=Math.sqrt(q)*(1+.019*Math.sin(7*a+cx)+.014*Math.cos(13*a+cz))
    const crest=Math.exp(-(((d-1.01)/.132)**2))
    h+=w*((.091+.016*noise(8*dx/w,8*dz/w))*crest-.236*(1-smooth(.34,.98,d)))
    if(w>440)h+=w*.074*Math.exp(-((d/.156)**2))
   }
   return h*(1-smooth(12200,21000,r))
  }
  function tessellate(mobile){
   const inner=mobile?82:128,rings=inner+(mobile?58:96),n=mobile?168:268
   const count=1+rings*n,p=new Float32Array(count*3),index=[]
   for(let i=1,j=1;i<=rings;i++){
    const a=i<=inner?Math.asin(1.45*(Math.exp(Math.log1p(12500/1.45)*i/inner)-1)/R):
     Math.asin(12500/R)+(pi-Math.asin(12500/R))*(i-inner)/(rings-inner)
    const r=R*Math.sin(a),base=-2*R*Math.sin(a*.5)**2
    for(let k=0;k<n;k++,j++){
     const s=tau*k/n,x=r*Math.cos(s),z=r*Math.sin(s)
     p[3*j]=x;p[3*j+1]=base+(a<.4?relief(x,z,r):0);p[3*j+2]=z
     const next=j+(k+1===n?1-n:1)
     if(i===1)index.push(0,next,j)
     else index.push(j-n,next-n,j,next-n,next,j)
    }
   }
   return {p,index:new Uint16Array(index)}
  }
  function shell(mobile,raw){
   if(shared&&shared.mobile===mobile)return shared.geometry
   const {p,index}=raw||tessellate(mobile)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(index,1))
   g.computeVertexNormals();g.computeBoundingSphere()
   shared={mobile,geometry:g}
   return g
  }
  // Begin only on entry to the space program, not on every city start.
  // Use the same functions in both paths and transfer the original
  // buffers. A late result never replaces a visible mesh or texture.
  function warm(mobile){
   if(preparing)return preparing
   return preparing=new Promise(resolve=>{
    let worker,timer,done=false
    const finish=raw=>{
     if(done)return
     done=true;clearTimeout(timer);worker?.terminate()
     try{regolith(raw?.pixels);shell(mobile,raw)}finally{resolve(!!raw)}
    }
    if(tile&&shared)return finish()
    try{
     const header='const rust='+rust+',R='+R+',pi=Math.PI,tau=2*pi,clamp='+clamp+',bowls='+JSON.stringify(bowls)+';'
     const build=[header,smooth,surfacePixels,noise,dryBasin,relief,tessellate,`
      onmessage=e=>{
       const pixels=e.data.grain?surfacePixels():null,{p,index}=tessellate(e.data.mobile)
       postMessage({pixels,p,index},pixels?[pixels.buffer,p.buffer,index.buffer]:[p.buffer,index.buffer])
      }`].join('\n')
     const url=URL.createObjectURL(new Blob([build],{type:'text/javascript'}))
     try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
     worker.onmessage=e=>finish(e.data)
     worker.onerror=e=>{e.preventDefault();finish()}
     timer=setTimeout(finish,8000)
     worker.postMessage({mobile,grain:!tile})
    }catch{setTimeout(finish,0)}
   })
  }
  function surfaceMaterial(map,axes,origin){
   const mat=new T.MeshPhongMaterial({color:0xe2ded7,shininess:3,specular:0x060608,emissive:0x050609})
   const stone=regolith()
   mat.customProgramCacheKey=()=>body.id+'-surface'
   mat.onBeforeCompile=shader=>{
    shader.uniforms.lunaMap={value:map};shader.uniforms.lunaStone={value:stone}
    shader.uniforms.lunaAxes={value:axes}
    shader.uniforms.lunaOffset={value:origin}
    const vary='varying vec3 moonFixed;varying vec2 localMetres;varying vec3 moonEast,moonNorth;\n'
    shader.vertexShader=vary+'uniform mat3 lunaAxes;uniform vec2 lunaOffset;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     localMetres=position.xz+lunaOffset;
     moonFixed=lunaAxes*normalize(position+vec3(0.,${R.toFixed(1)},0.));
     moonEast=normalize(normalMatrix[0]);moonNorth=normalize(normalMatrix[2]);`)
    shader.fragmentShader=vary+'uniform sampler2D lunaMap,lunaStone;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 nMoon=normalize(moonFixed);
     vec2 atlas=vec2(atan(nMoon.z,-nMoon.x)*.1591549431,.5+asin(clamp(nMoon.y,-1.,1.))*.3183098862);
     vec3 plains=texture2D(lunaMap,atlas).rgb;
     // The first two octaves follow longitude and latitude. The last
     // three are measured in metres to retain precision at foot height.
     vec2 chart=atlas*vec2(${(R*tau).toFixed(3)},${(R*pi).toFixed(3)});
     vec4 mare=texture2D(lunaStone,chart*(1./29452.431));
     vec4 mesa=texture2D(lunaStone,chart*(1./2855.9933)+vec2(.12,.65));
     mat2 turn1=mat2(.8,.6,-.6,.8),turn2=mat2(-.352,.936,-.936,-.352);
     vec4 shelf=texture2D(lunaStone,turn1*localMetres*(1./265.1)+vec2(.13,.38));
     vec4 floor0=texture2D(lunaStone,turn2*localMetres*(1./32.24)+vec2(.48,.21));
     vec4 grit=texture2D(lunaStone,localMetres*(1./3.713)+vec2(.63,.18));
     float grain=(mare.r-.49)*.47+(mesa.r-.49)*.64+(shelf.r-.49)*.51+(floor0.r-.49)*.72+(grit.r-.49)*.77;
     float ao=.53+.47*shelf.a*floor0.a*grit.a;
     vec2 d0=(shelf.gb-.5)*turn1,d1=(floor0.gb-.5)*turn2;
     vec2 bumps=(mare.gb-.5)*.77+(mesa.gb-.5)*1.18+d0*1.14+d1*.97+(grit.gb-.5)*.86;
 ${rust?`    // Warm iron-rich flats, wind streaks and exposed canyon bands.
     float dunePhase=localMetres.x*.91+localMetres.y*.27+floor0.r*6.;
     float dunes=(.5+.5*sin(dunePhase))*smoothstep(.24,.73,shelf.r);
     float strata=.5+.5*sin(mesa.r*18.+shelf.r*6.+mare.r*4.);
     float sandstone=smoothstep(.3,.78,mesa.r*.4+shelf.r*.42+floor0.r*.18);
     vec3 ground=mix(vec3(.232,.093,.052),vec3(.60,.285,.119),sandstone);
     ground+=vec3(.044,.039,.031)*strata+vec3(.058,.041,.025)*dunes;
     vec3 ochreAtlas=plains*vec3(.76,.94,1.13)+vec3(.108,.061,.043);
     diffuseColor.rgb=(.61*ground+.39*ochreAtlas)*max(.31,1.+grain*.56)*ao;`:
     'diffuseColor.rgb=vec3(.69,.709,.755)*max(.19,1.+grain*.71)*ao*(vec3(.102,.108,.117)+.593*plains);'}
     `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     normal=normalize(normal+.54*(moonEast*bumps.x+moonNorth*bumps.y));`)
   }
   return mat
  }
  // Weathered basalt uses the same packed grain as the surrounding
  // soil. Project along skewed axes so steep faces also retain detail.
  function basalt(){
   const mat=new T.MeshLambertMaterial(),stone=regolith()
   mat.onBeforeCompile=shader=>{
    shader.uniforms.basaltTile={value:stone}
    const vary='varying vec3 facet;varying float ledge;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     facet=mat3(instanceMatrix)*position+mod(instanceMatrix[3].xyz,17.3);
     ledge=smoothstep(-.6,.48,position.y);`)
    shader.fragmentShader=vary+'uniform sampler2D basaltTile;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`
     #include <color_fragment>
     vec4 rough=texture2D(basaltTile,vec2(facet.x+.47*facet.y,facet.z-.89*facet.y)*.47);
     vec4 sand=texture2D(basaltTile,vec2(facet.z+.73*facet.x,facet.y-.31*facet.x)*1.94);
     float specks=.32+.82*rough.r+.67*sand.r;
     diffuseColor.rgb*=specks*mix(.53,1.12,ledge)*(.51+.49*rough.a*sand.a);`)
   }
   return mat
  }
  function stones(mobile){
   // Three silhouettes in one instanced draw per size class. Use
   // matching displacement for all copies of a shared corner.
   const group=new T.Group(),o=new T.Object3D(),c=new T.Color(),mat=basalt()
   for(let kind=0;kind<3;kind++){
    const geo=new T.IcosahedronGeometry(1,kind===2?1:2),p=geo.attributes.position
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const s=1+.16*Math.sin(6*x+8*z+kind)*Math.cos(6*y-3*x)+.11*Math.sin(4*y-7*z+kind*3)
     p.setXYZ(i,(x+.21*y)*s,Math.min(.73+.1*kind,y*s),s*(z-.13*x))
    }
    geo.computeVertexNormals()
    const normal=geo.attributes.normal,axis=new T.Vector3(),face=new T.Vector3()
    for(let j=0;j<p.count;j++){
     axis.fromBufferAttribute(p,j).normalize()
     face.fromBufferAttribute(normal,j).lerp(axis,.54).normalize()
     normal.setXYZ(j,face.x,face.y,face.z)
    }
    const rocks=new T.InstancedMesh(geo,mat,(mobile?154:266)+(kind===1?60:0))
    rocks.castShadow=rocks.receiveShadow=true
    for(let i=0;i<rocks.count;i++){
     const seed=i*3+kind,a=seed*2.399963,r=4.85+483*(i/rocks.count)**2.7
     const x=Math.cos(a)*r,z=Math.sin(a)*r
     const size=.015+(.5+.5*Math.sin(31.487*seed))**4*Math.min(.051*r,.52+.008*r)
     o.position.set(x,relief(x,z,r)-r*r/(2*R)-size*.12,z)
     o.rotation.set(.29*Math.sin(i*.74),a,.37*Math.sin(seed))
     o.scale.set(size*(1.07+kind*.29),size*(.85-.13*kind),size)
     o.updateMatrix();rocks.setMatrixAt(i,o.matrix)
     rocks.setColorAt(i,c.setHex(rust?(i%3===0?0xc6885d:0x997260):(i%3===0?0xb4b1ad:0x9ea4ad)).multiplyScalar(.29+(i%7)*.066))
    }
    group.add(rocks)
   }
   return group
  }
  // In vacuum grains travel on short ballistic arcs. No billowing
  // atmospheric smoke. Stop emitting on cutoff; let older grains fall.
  function ejecta(mobile){
   const n=mobile?820:1700,data=new Float32Array(n*3)
   for(let i=0;i<n;i++){
    const a=i*2.39996
    data[i*3]=Math.cos(a);data[i*3+1]=Math.sin(a);data[i*3+2]=(i*.3183098862)%1
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(data,3))
   const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,
    uniforms:{time:{value:0},off:{value:0},strength:{value:0},gravity:{value:body.mu/(R*R)}},
    vertexShader:`
    uniform float time,off,strength,gravity;
    varying float opacity;
    void main(){
     float seed=position.z,phase=fract(seed*79.724);
     float speed=2.3+phase*8.8;
     float vy=.21+.69*fract(seed*83.5);
     float life=2.*vy/gravity;
     float f=fract(seed+time/life);
     float age=f*life;
     float range=.48+speed*age;
     vec3 p=vec3(position.x*range,.026+vy*age-.5*gravity*age*age,position.y*range);
     vec4 eye=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*eye;
     gl_PointSize=clamp((17.+phase*32.)/max(1.,-eye.z),1.,12.);
     opacity=step(off,age)*strength*(.53-.46*f);
    }`,
    fragmentShader:`
    varying float opacity;
    void main(){
     vec2 p=gl_PointCoord-.5;
     gl_FragColor=vec4(${rust?'.94,.68,.44':'.83,.79,.76'},opacity*max(0.,1.-4.*dot(p,p)));
    }`
   })
   const cloud=new T.Points(g,mat);cloud.frustumCulled=false
   return cloud
  }
  const spin=new T.Quaternion(),basis=new T.Matrix4(),axes=new T.Matrix4()
  const ex=new T.Vector3(),ey=new T.Vector3(),ez=new T.Vector3()
  const worldZ=new T.Vector3(0,0,1),worldX=new T.Vector3(1,0,0)
  const frame=new T.Quaternion(),ghost=new T.Vector3()
  function create(map,mobile){
   const root=new T.Group(),surface=new T.Group(),coords=new T.Matrix3(),origin=new T.Vector2()
   const moon=new T.Mesh(shell(mobile),surfaceMaterial(map,coords,origin))
   moon.receiveShadow=true;moon.name='Local terrain'
   // Positioning the shell this way keeps the model-view translation
   // small at touchdown, without subtracting two radii in a shader.
   surface.position.y=R;surface.add(moon);root.add(surface)
   root.userData.lunara={surface,coords,origin}
   return root
  }
  function align(root,m,angle,inv,active,alt,scale){
   const data=root.userData.lunara,site=active&&(rust?m.marsSite:m.lunarSite)
   if(active){
    ey.set(m.x,m.y,m.z||0).normalize()
    if(site){
     const a=site.lon+angle,c=Math.cos(site.lat),x=c*Math.cos(a),y=c*Math.sin(a),z=Math.sin(site.lat)
     // Keep the same small footprint on descent, during drilling and
     // through liftoff. Continue to track the local zenith in orbit.
     const d=R*Math.hypot(x-ey.x,y-ey.y,z-ey.z)
     const reach=1+21*smooth(7,180,alt)
     const weight=(1-smooth(1.8*reach,5.5*reach,d))*(1-smooth(2000,9600,alt))
     ey.lerp(ex.set(x,y,z),weight).normalize()
    }
   }else{
    const moon=Space.lunarBody(m.time)
    ey.set(m.x-moon.x,m.y-moon.y,m.z||0).normalize()
   }
   ex.crossVectors(ey,Math.abs(ey.z)>.96?worldX:worldZ).normalize()
   ez.crossVectors(ex,ey).normalize()
   // Translate the near octaves in metres, without putting a 470 km
   // longitude range into a fragment float. Crossing the meridian or
   // acquiring the landing frame must not move the grain under a foot.
   data.origin.set(0,0)
   const chart=rust?m.marsChart:m.lunarChart
   if(active&&chart){
    const {lon,lat}=chart,c=Math.cos(lat)
    const ref=ghost.set(c*Math.cos(angle+lon),c*Math.sin(angle+lon),Math.sin(lat))
    data.origin.set(-R*ref.dot(ex),-R*ref.dot(ez))
   }
   frame.setFromRotationMatrix(basis.makeBasis(ex,ey,ez))
   root.quaternion.copy(inv).multiply(frame)
   root.scale.setScalar(scale)
   spin.setFromAxisAngle(worldZ,-angle-pi/2).multiply(frame)
   data.coords.setFromMatrix4(axes.makeRotationFromQuaternion(spin))
   if(data.rocks)data.rocks.visible=active&&alt<2300
   if(data.dust){
    const u=data.dust.material.uniforms
    const off=m.burn>.002?0:m.gear?.first!=null?m.time-m.gear.first:2
    data.dust.visible=active&&alt<36&&off<1.15
    if(data.dust.visible){
     u.time.value=m.time%1024;u.off.value=off
     u.strength.value=(1-smooth(1,36,alt))*Math.min(1,.16+2.5*(m.burn||.27))
     const p=data.dust.position
     p.set(0,1,0).applyQuaternion(spin.copy(root.quaternion).invert()).multiplyScalar(R)
     p.y-=R
    }
   }
  }
  function dress(root,mobile){
   const data=root.userData.lunara
   if(data.rocks)return
   data.rocks=stones(mobile);data.dust=ejecta(mobile)
   data.surface.add(data.rocks,data.dust)
  }
  return {create,align,dress,warm}
 }
 return {...landscape(Space.MOON),ochria:landscape(Space.MARS)}
})()
