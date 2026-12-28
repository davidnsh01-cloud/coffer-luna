// Shared, seamless multiscale surface detail. Kept in linear space with
// mipmaps. The four channels carry weathering, grain and two gradients.
const SurfaceKit=(()=>{
 let noiseMap
 const wrap=T.RepeatWrapping
 function texture(){
  if(noiseMap)return noiseMap
  const n=256,data=new Uint8Array(n*n*4),field=new Float32Array(n*n)
  let seed=4197
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)/16777216}
  for(const [f,gain] of [[4,.4],[8,.28],[16,.2],[32,.142],[64,.11],[128,.081],[256,.058]]){
   const src=Float32Array.from({length:f*f},rand)
   for(let j=0;j<n;j++){
    const y=f*j/n|0,Y=(y+1)%f,dy=f*j/n-y,b=dy*dy*(3-2*dy)
    for(let i=0;i<n;i++){
     const x=f*i/n|0,X=(x+1)%f,dx=f*i/n-x,a=dx*dx*(3-2*dx)
     const low=src[y*f+x]*(1-a)+src[y*f+X]*a
     const high=src[Y*f+x]*(1-a)+src[Y*f+X]*a
     field[j*n+i]+=gain*(low+b*(high-low)-.5)
    }
   }
  }
  const at=(i,j)=>field[(j&255)*n+(i&255)],byte=a=>Math.max(0,Math.min(255,127.5+255*a))
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=(j*n+i)*4,f=rand()-.5
   data[k]=byte(at(i,j)*1.13)
   data[k+1]=byte(f*.67+(at(i,j)-at(i+1,j+1))*2.1)
   data[k+2]=byte((at(i+1,j)-at(i-1,j))*4.4+f*.25)
   data[k+3]=byte((at(i,j+1)-at(i,j-1))*4.4+(rand()-.5)*.26)
  }
  const tex=noiseMap=new T.DataTexture(data,n,n)
  tex.wrapS=tex.wrapT=wrap;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.generateMipmaps=true;tex.anisotropy=2;tex.needsUpdate=true
  return tex
 }
 // A metre-scale seamless aggregate. Small angular chips are scattered
 // once, at load time. R is bitumen, G is cast stone, BA the micro slope.
 let gritMap
 function paving(){
  if(gritMap)return gritMap
  const n=512,mask=n-1,pixels=n*n,raw=new Uint8Array(pixels*4)
  const rock=new Float32Array(pixels),cement=new Float32Array(pixels)
  const relief=new Float32Array(pixels)
  let seed=127
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>8)/16777216
  const idx=(x,y)=>(y&mask)*n+(x&mask)
  for(let i=0;i<pixels;i++){
   rock[i]=.386+.19*rand()
   cement[i]=.419+.175*rand()
   relief[i]=.118*rand()
  }
  // Two grades of stone. Wrap rather than clipping chips at the seam.
  for(let j=0;j<23740;j++){
   const x=rand()*n,y=rand()*n,a=rand()*Math.PI,si=Math.sin(a),co=Math.cos(a)
   const r=j<3600?2.58+rand()*3.7:.73+rand()*1.85,q=r*(.42+rand()*.52)
   const l=.204+.68*rand(),c=rand()<.21?.243+.155*rand():.407+.229*rand(),skew=.36*(rand()-.5)
   for(let z=Math.floor(y-r);z<=y+r;z++)for(let w=Math.floor(x-r);w<=x+r;w++){
    const u=((w-x)*co-(z-y)*si)/r,v=((z-y)*co+(w-x)*si)/q
    const edge=Math.max(Math.abs(v+u*skew),Math.abs(u-.16*v),.767*Math.abs(u+v),.61*Math.abs(v-u))
    if(edge>1)continue
    const i=idx(w,z),t=Math.min(1,(1-edge)*3.8)
    rock[i]+=t*(l-rock[i])-.061*(1-t)
    cement[i]+=t*(c-cement[i])*.74
    relief[i]=.21*t+.09*rand()+.103*l
   }
  }
  const byte=x=>Math.max(0,Math.min(255,Math.round(255*x)))
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){
   const s=i*4
   raw[s]=byte(rock[i]);raw[s+1]=byte(cement[i])
   raw[s+2]=byte(.5+1.17*(relief[idx(x-1,y)]-relief[idx(x+1,y)]))
   raw[s+3]=byte(.5+1.17*(relief[idx(x,y-1)]-relief[idx(x,y+1)]))
  }
  const tex=gritMap=new T.DataTexture(raw,n,n)
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.generateMipmaps=true;tex.wrapS=tex.wrapT=wrap;tex.anisotropy=4
  tex.needsUpdate=true
  return tex
 }
 // A nine-panel face with shared tangent normals on the rolled edges.
 // Reserved for close inspection. The city batches keep their unit boxes.
 function roundBox(w,h,d,r,pitch=0){
  // Extra vertices belong to the flat part of a deformable panel. Keep
  // the same two outer bevels and normals as the three-segment box.
  const steps=n=>pitch?Math.max(3,Math.ceil(n/pitch)+2):3
  const count={x:steps(w),y:steps(h),z:steps(d)}
  const g=new T.BoxGeometry(w,h,d,count.x,count.y,count.z),p=g.attributes.position,n=g.attributes.normal
  const half=V(w*.5,h*.5,d*.5),v=V(),c=V()
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i)
   for(const k of ['x','y','z']){
    c[k]=Math.sign(v[k])*(half[k]-r)
    if(count[k]===3){
     if(Math.abs(v[k])<half[k]*.7)v[k]=c[k]
    }else if(Math.abs(v[k])<half[k]*.99999){
     v[k]=c[k]=v[k]*(1-r/half[k])*count[k]/(count[k]-2)
    }
   }
   v.sub(c).normalize();n.setXYZ(i,v.x,v.y,v.z)
   v.multiplyScalar(r).add(c);p.setXYZ(i,v.x,v.y,v.z)
  }
  return g
 }
 function apply(m,key,compile){
  const old=m.onBeforeCompile,program=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>program+'|surface-'+key
  m.onBeforeCompile=function(sh,r){
   old.call(this,sh,r);sh.uniforms.filmGrain={value:texture()}
   sh.uniforms.afterDark=glazingNight
   if(!sh.fragmentShader.includes('uniform sampler2D filmGrain;'))sh.fragmentShader='uniform sampler2D filmGrain;uniform float afterDark;\n'+sh.fragmentShader
   compile(sh)
  }
  return m
 }
 // A street-scale angular atlas. Store the visible skyline, facade colours
 // and tree line around the parked car. Rebuild only after a metre of
 // motion, with no additional scene draws or per-vehicle render targets.
 const envWidth=192,envData=new Uint8Array(envWidth*4),envRange=new Float32Array(envWidth)
 const envMap=new T.DataTexture(envData,envWidth,1)
 envMap.wrapS=T.RepeatWrapping;envMap.minFilter=envMap.magFilter=T.LinearFilter
 envMap.needsUpdate=true
 const east={value:new T.Vector3(1,0,0)},enabled={value:0},streets={value:envMap}
 const envUniforms={districtStrip:streets,skylineEast:east,skylineReady:enabled}
 const envCode=`uniform sampler2D districtStrip;
 uniform vec3 skylineEast;
 uniform float skylineReady;
 vec3 panorama(vec3 ray,vec3 zenith,vec3 sky,float night){
  if(skylineReady<.5)return sky;
  vec3 right=mat3(viewMatrix)*skylineEast;
  float u=atan(dot(ray,right),dot(ray,cross(right,zenith)))*.159154943+.5;
  vec4 face=texture2D(districtStrip,vec2(u,.5));
  float h=dot(ray,zenith);
  float silhouette=smoothstep(-.04,.036,h)*(1.-smoothstep(face.a-.018,face.a+.018,h))*step(.013,face.a);
  float floors=fract(h*22.);
  float glass=smoothstep(.51,.59,floors)*(1.-smoothstep(.88,.94,floors));
  float panes=glass*smoothstep(.18,.34,fract(u*139.));
  vec3 wall=mix(face.rgb*.42,vec3(.045,.113,.149),panes*.684);
  wall+=vec3(1.,.54,.168)*night*panes*step(.493,fract(u*7.73+h*3.69))*2.87;
  return mix(sky,wall,silhouette*.838);
 }
 `
 function reflectStreet(s){
  if(!s?.ready||StreetLens.lite&&Climate.state.wet<.01||Rooms.active){enabled.value=0;return}
  const {d}=s,p=s.driving||s.transition?s.car:s.player
  if(!p){enabled.value=0;return}
  enabled.value=1
  if(s.reflectAt?.blocks===d.buildings&&Math.hypot(p.x-s.reflectAt.x,p.z-s.reflectAt.z)<StreetUnits.local(1.14))return
  s.reflectAt={blocks:d.buildings,x:p.x,z:p.z}
  east.value.set(1,0,0).transformDirection(d.root.matrix)
  envRange.fill(1e3);envData.fill(0)
  function stamp(x,z,w,h,color,tree){
   const dx=x-p.x,dz=z-p.z,dist=Math.hypot(dx,dz)
   if(dist>7.2||dist<.044||h<.01)return
   const centre=(.5+Math.atan2(dx,dz)/(2*Math.PI))*envWidth
   const span=Math.max(1,Math.atan2(w,dist)*envWidth/(2*Math.PI))
   const top=Math.min(.927,h/Math.hypot(dist,h))
   for(let j=Math.ceil(centre-span);j<=centre+span;j++){
    const i=(envWidth+j)%envWidth,k=i*4
    if(envRange[i]<dist&&envData[k+3]>top*188)continue
    const crown=tree?.72+.209*Math.cos(1.92*(j-centre)/span)+.066*Math.sin(3.6*j):1
    envData[k]=color>>16;envData[k+1]=(color>>8)&255;envData[k+2]=color&255
    envData[k+3]=Math.floor(top*crown*255)
    envRange[i]=dist
   }
  }
  for(const site of d.works){
   const b=site.base.elements,k=d.lots[site.index].k
   if(isPark(k))continue
   const w=Math.hypot(b[0],b[2])*.82
   const h=k===3?.492:Math.min(6,b[5]*(site.model.h||1.1))
   stamp(b[12],b[14],w,h,Finishes.tint(site.finish),false)
  }
  for(const q of d.streetTrunks||[])stamp(q.x,q.z,.174,.642,0x50713d,true)
  for(const q of d.forestTrunks||[])stamp(q.x,q.z,.286,.916,0x3c6047,true)
  envMap.needsUpdate=true
 }
 function paint(m,leather=false,damage=false){
  apply(m,damage?'damaged-coat':leather?'hide':'coat',sh=>{
   if(damage){
    sh.vertexShader='attribute float strain;varying float wear;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwear=strain;')
    sh.fragmentShader='varying float wear;\n'+sh.fragmentShader
   }
   Object.assign(sh.uniforms,envUniforms)
   sh.vertexShader='varying vec3 coachUV;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoachUV=position;')
   sh.fragmentShader=envCode+'varying vec3 coachUV;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 trimUV=coachUV.xy+coachUV.z*vec2(.61,-.89);
   vec4 finish=texture2D(filmGrain,trimUV*${leather?'13.':'6.5'})-.5;
   diffuseColor.rgb*=1.+${leather?'.21*finish.r+.33*finish.g':'.056*finish.r+.07*finish.g'};
   ${damage?`
   if(wear>.16){
    // Scraped paint is anchored to the damaged panels. Long chips and
    // exposed metal follow steep folds without a screen-space pass.
    vec2 p=vec2(coachUV.x+.71*coachUV.z,coachUV.y+.23*coachUV.z-.13*coachUV.x);
    vec2 scrape=texture2D(filmGrain,p*vec2(3.2,52.)+finish.ba*.04).rg-.5;
    float chip=smoothstep(.59,.72,wear*.59+finish.r*.31+scrape.r*1.55+scrape.g*.44);
    float rub=smoothstep(.18,.64,wear)*smoothstep(.08,.27,scrape.r+finish.r*.27);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.031,.035,.043),rub*.74);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.405,.359),chip);
   }
   `:''}
   `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(normal+vec3(finish.ba,0.)*${leather?'.129':'.032'});
   `).replace('#include <opaque_fragment>',`
   vec3 sight=normalize(vViewPosition);
   vec3 reflected=reflect(-sight,normal);
   vec3 up=normalize(mat3(viewMatrix)*normalize(cameraPosition));
   float altitude=dot(reflected,up);
   float rim=1.-clamp(dot(sight,normal),0.,1.);
   float illumination=mix(1.,.09,afterDark);
   float sky=smoothstep(-.065,.36,altitude);
   vec3 env=mix(vec3(.04,.036,.035),mix(vec3(.94,.96,1.),vec3(.155,.41,.76),smoothstep(.1,.86,altitude)),sky);
   ${leather?'':'env=panorama(reflected,up,env,afterDark);'}
    float chrome=smoothstep(.27,.59,min(diffuseColor.r,diffuseColor.g))*(1.-smoothstep(.056,.13,abs(diffuseColor.r-diffuseColor.b)));
   float shine=${leather?'.017+.066*rim*rim':'.044+.24*rim*rim+.21*chrome'};
   outgoingLight+=illumination*env*shine;
   ${leather?'':`
   // A narrow clear-coat reflection sits above the metallic base paint.
   float enamel=smoothstep(.026,.105,diffuseColor.g-diffuseColor.r);
   float horizon=1.-smoothstep(.01,.115,abs(altitude-.048));
   float glaze=pow(rim,4.);
   outgoingLight+=enamel*illumination*(env*(.019+.184*glaze)+vec3(.073,.085,.094)*horizon);
   outgoingLight+=enamel*diffuseColor.rgb*.21*(.95+finish.r);
   `}
   ${leather?'outgoingLight+=diffuseColor.rgb*vec3(.124,.122,.128)*(.7+.3*illumination);':''}
   #include <opaque_fragment>`)
  })
  return StreetLamps.lit(m)
 }
 function glass(){
  return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   uniforms:{...envUniforms,night:glazingNight,sunlight:{value:solarRay},inside:{value:0}},
   vertexShader:`varying vec3 viewRay,viewN;varying vec2 st;
   void main(){
    viewN=normalMatrix*normal;
    st=uv;
    vec4 point=modelViewMatrix*vec4(position,1.);
    viewRay=point.xyz;
    gl_Position=projectionMatrix*point;
   }`,fragmentShader:envCode+`
   varying vec3 viewRay,viewN;varying vec2 st;
   uniform float night,inside;uniform vec3 sunlight;
   void main(){
    vec3 n=normalize(viewN),i=normalize(viewRay);
    vec3 r=reflect(i,n),up=mat3(viewMatrix)*normalize(cameraPosition);
    float h=dot(r,up),fresnel=pow(1.-abs(dot(n,i)),3.);
    float reflection=smoothstep(-.02,.33,h);
    float spec=pow(max(0.,dot(r,mat3(viewMatrix)*sunlight)),144.);
    float seal=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
    vec3 c=mix(vec3(.009,.04,.051),mix(vec3(.42,.64,.79),vec3(.09,.28,.46),smoothstep(.09,.75,h)),reflection);
    c=panorama(r,up,c,night);
    c+=vec3(1.,.85,.69)*spec;
    float border=1.-smoothstep(.0,.058,seal);
    c*=1.-.72*border;
    float a=mix(.36+.24*reflection+.33*fresnel,.015+.026*reflection+.043*fresnel,inside);
    gl_FragColor=vec4(c*(1.-.89*night),min(.94,a+.19*border+.38*spec));
    #include <colorspace_fragment>
   }`})
 }
 // Keep surface coordinates in model units. Fragment interpolation is
 // stable under camera motion, instancing, skeletal poses and world turns.
 function detail(m,kind){
  const forest=kind==='leaves'||kind==='wood',soft=kind==='people'||kind==='leaves'
  const shiny=kind==='transit',building=kind==='stone'||kind==='masonry'
  const frequency=kind==='people'?23:shiny?9:forest?2.6:2.2
  return apply(m,kind,sh=>{
   if(building||forest)StreetAtlas.bind(sh)
   if(forest)Climate.leaves(sh,false,kind==='leaves')
   sh.vertexShader='varying vec3 finishCoords; varying vec4 edgeFrame;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 shapeSize=vec3(1.);
   vec3 shapeOrigin=vec3(0.);
   #ifdef USE_INSTANCING
    shapeSize=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    shapeOrigin=instanceMatrix[3].xyz;
   #endif
   vec3 xyz=position*shapeSize;
   finishCoords=xyz+fract(abs(shapeOrigin.zxy)*.912);
   edgeFrame=vec4(uv,abs(normal.y)>.5?shapeSize.xz:abs(normal.x)>.5?shapeSize.zy:shapeSize.xy);
   ${forest?`
    if(shapeSize.z>.16){
     finishCoords=vec3(position.x+position.z*.43,position.y-position.z*.55,shapeSize.y)*shapeSize.y;
     edgeFrame.xy=vec2(position.y,position.x);
    }`:''}
   `)
   sh.fragmentShader='varying vec3 finishCoords; varying vec4 edgeFrame;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 weave=finishCoords.xy+finishCoords.z*vec2(.727,-.549);
   vec4 fibre=texture2D(filmGrain,weave*${frequency.toFixed(1)})-.5;
   float grainSmooth=smoothstep(.0,.18,fwidth(weave.x)+fwidth(weave.y));
   ${forest?`
    vec4 sprig=texture2D(filmGrain,weave*vec2(9.3,15.1)+fibre.ba*.018)-.5;
    float blue=diffuseColor.b;
    float leaf=smoothstep(.003,.081,diffuseColor.g-min(diffuseColor.r,blue));
    vec3 under=vec3(.78,.84,.84),crown=vec3(1.18,1.084,.88);
    vec3 tint=mix(under,crown,smoothstep(-.46,.77,edgeFrame.x+.49*fibre.r));
    float mottling=fibre.r*.77+sprig.r*.59+fibre.g*.31+sprig.g*.22;
    vec3 branch=vec3(.889+.57*fibre.r+.62*sprig.r+.22*sprig.g);
    diffuseColor.rgb*=mix(branch,tint*(.95+mottling),leaf);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.233,.665,.102))),.113*leaf);
   `:shiny?`
    diffuseColor.rgb*=.99+fibre.r*.063+fibre.g*.087;
   `:kind==='people'?`
    diffuseColor.rgb*=.977+.083*fibre.r+.137*fibre.g;
   `:`
    vec4 masonry=texture2D(filmGrain,weave*.48+fibre.ba*.006)-.5;
    float luma=dot(diffuseColor.rgb,vec3(.218,.681,.101));
    float green=smoothstep(.017,.115,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
    float soot=smoothstep(-.18,.35,masonry.r);
    float weather=fibre.r*.24+fibre.g*.233+masonry.r*.135;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(luma),.055+.115*green);
    diffuseColor.rgb*=vec3(.974,.963,.954)+weather*(.82+green*1.7);
    diffuseColor.rgb+=vec3(.016,.01,.004)*soot*luma;
    diffuseColor.rgb*=1.+green*(.41*masonry.r+.14*fibre.g);
   `}
   ${forest||building?`
    // Vertical grain on bark and stained timber. The mesh scale is
    // uniform over one instance, with no screen-space swimming.
    float brown=smoothstep(.027,.098,diffuseColor.r-diffuseColor.b)*smoothstep(.002,.036,diffuseColor.r-diffuseColor.g);
    float timberDetail=closeTextures*brown*(1.-smoothstep(.007,.065,max(fwidth(weave.x),fwidth(weave.y))));
    if(timberDetail>.005){
     bool trunk=${forest?'true':'edgeFrame.w>.184&&edgeFrame.w>edgeFrame.z*3.4'};
     vec2 plank=edgeFrame.xy*edgeFrame.zw;
     vec3 grain=trunk?swatch(vec2(edgeFrame.x*2.,plank.y*2.12),vec2(1.,1.)):swatch((edgeFrame.z>edgeFrame.w?plank.xy:plank.yx)*vec2(1.8,3.3),vec2(0.,0.));
     float grainTone=trunk?dot(grain,vec3(.77,1.32,.44)):dot(grain,vec3(.53,1.13,.42));
     diffuseColor.rgb*=mix(1.,clamp(grainTone,.3,1.83),timberDetail*(trunk?.92:.46));
    }
   `:''}
   ${building||shiny?`
    vec2 towardsEdge=min(edgeFrame.xy,vec2(1.)-edgeFrame.xy)*edgeFrame.zw;
    float seamDist=min(towardsEdge.x,towardsEdge.y);
    float roundness=clamp(min(edgeFrame.z,edgeFrame.w)*.094,.00013,${shiny?'.0034':'.0052'});
    float footprint=max(fwidth(seamDist),.000006);
    float rimWeight=(1.-smoothstep(.0,roundness+footprint*.4,seamDist))*(1.-smoothstep(.65,2.25,footprint/roundness));
    vec2 facing=vec2(-dFdx(seamDist),-dFdy(seamDist))/footprint;
    diffuseColor.rgb*=1.+rimWeight*(.103+.165*facing.y);
   `:''}
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    normal=normalize(normal+vec3(fibre.ba*${forest?'.31':soft?'.047':'.073'}*(1.-grainSmooth),0.)${building||shiny?'+vec3(facing*(.61*rimWeight),0.)':''});
   `).replace('#include <opaque_fragment>',`
    ${forest?`
     vec3 toSky=normalize(mat3(viewMatrix)*normalize(cameraPosition));
     float facingSun=dot(normal,toSky);
     outgoingLight+=diffuseColor.rgb*(1.-afterDark)*(.076+.071*(1.-abs(facingSun)));
    `:shiny?`
     vec3 vCam=normalize(vViewPosition);
     float coat=pow(1.-clamp(dot(normal,vCam),0.,1.),2.);
     float m=smoothstep(-.11,.39,dot(reflect(-vCam,normal),normalize(mat3(viewMatrix)*normalize(cameraPosition))));
     outgoingLight+=vec3(.42,.63,.79)*m*(.044+coat*.21)*(1.-afterDark*.875);
    `:kind==='people'?`
     outgoingLight+=diffuseColor.rgb*vec3(.114,.084,.069)*(1.-.77*afterDark);
    `:''}
    #include <opaque_fragment>`)
  })
 }
 // Shared by instanced cars, buses and utility vehicles. A baked
 // attribute separates glass, body paint, brushed metal and rubber.
 function coach(m){
  return apply(m,'coach-2',sh=>{
   Object.assign(sh.uniforms,envUniforms)
   sh.vertexShader='attribute float varnish;varying float coatKind;varying vec3 panel;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   coatKind=max(.036,varnish);panel=position;`)
   sh.fragmentShader=envCode+'varying float coatKind;varying vec3 panel;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 viewDir=normalize(vViewPosition);
    vec3 skyUp=normalize(mat3(viewMatrix)*normalize(cameraPosition));
    float tilt=dot(reflect(-viewDir,normal),skyUp);
    vec2 st=panel.xy+panel.z*vec2(.785,-.315);
    float ripple=texture2D(filmGrain,st*18.).r-.5;
    float edge=pow(1.-clamp(dot(normal,viewDir),0.,1.),3.);
    vec3 ground=vec3(.049,.069,.075);
    vec3 skyTone=mix(vec3(.76,.86,.89),vec3(.14,.354,.615),smoothstep(.09,.9,tilt));
    vec3 env=mix(ground,skyTone,smoothstep(-.078,.226,tilt+.082*ripple));
    if(coatKind>.876)env=panorama(reflect(-viewDir,normal),skyUp,env,afterDark);
    if(coatKind>1.9){
     float horizon=.067+.9*(panel.y-.088)+.076*ripple+.071*sin(139.*st.x);
     float low=1.-smoothstep(horizon-.023,horizon+.073,tilt);
     vec3 windowGlow=mix(env,vec3(.021,.063,.079),low*.84);
     vec3 cabin=vec3(.009,.029,.036)*(.85+.92*ripple);
     outgoingLight=mix(outgoingLight*.377,(windowGlow*(.34+.4*edge)+cabin)*(1.-.902*afterDark),.843);
    }else{
     float coat=coatKind*(.05+.168*edge);
     outgoingLight+=env*coat*(1.-afterDark*.897);
     outgoingLight*=1.+.047*ripple;
    }
    #include <opaque_fragment>`)
  })
 }
 return {roundBox,texture,paving,paint,glass,apply,detail,coach,reflectStreet,envCode,envUniforms}
})()
