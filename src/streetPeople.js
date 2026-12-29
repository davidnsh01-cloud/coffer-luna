// Street portraits are assembled in character space, in thousandths of a
// pedestrian unit. The walker still owns the gait, door IK and ground contacts.
// Shared indexed profiles cost a handful of draws for the whole street.
const StreetPeople=(()=>{
 const cap=32,axis=new T.Vector3(0,1,0)
 function profile(rings,sides,shape){
  const pos=[],colors=[],idx=[]
  for(const [j,[y,rx,rz,d=0]] of rings.entries())for(let i=0;i<sides;i++){
   const a=i*2*Math.PI/sides,x=rx*Math.sin(a),c=Math.cos(a),z=d+rz*c
   const [X,Y,Z,w=1]=shape?shape(x,y,z,c,j,a):[x,y,z]
   pos.push(X,Y,Z)
   colors.push(w,w,w)
   if(j){
    const a=(j-1)*sides+i,b=(j-1)*sides+(i+1)%sides
    idx.push(a,b,a+sides,b,b+sides,a+sides)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(idx)
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
 }
 const skull=PortraitArt.head(profile)
 const neck=profile([[-.7,1.72,1.45,-.12],[-.43,1.33,1.25,-.1],[-.19,1,1.06], [.3,.93,1.06,.13],[.51,1.13,1.16,.28],[.74,.98,.89,.32]],16,
  (x,y,z,c,j)=>[x,y,z,.94-.22*smoothValue(.01,.5,y)-.28*(j===0)])
 const collarBand=profile([[-.57,.89,.97],[-.41,1.03,1],[.14,1,1],[.36,1.01,1.06],[.5,.935,.951],[.47,.77,.84],[-.22,.53,.58]],20,(x,y,z,c,j)=>[x,y-.274*Math.max(0,c),z,j<2?.73:j===3?1:.883])
 const haircuts=Array.from({length:12},(_,i)=>PortraitArt.haircut(i))
 const hairline=profile([[-.04,17.7,20.8],[0,19.65,22.2],[.19,20.8,23.2],[.42,20,22.9],[.63,17,19],[.85,11.8,13.4],[1,.01,.01]],24,
  (x,s,z,c,j,a)=>{
   const low=-15+30*smoothValue(-.59,.86,c)+.9*Math.sin(5*a)
   // The back starts below the ears. Ease these rows over the round
   // crown before tapering the tips, without adding another hair mesh.
   const back=1-smoothValue(-.68,.04,c)
   const dome=Math.sin(Math.PI*s)*(1-smoothValue(-.37,.53,c))
   const w=j===0?.91:1+.036*back+.035*dome
   const lock=.56*Math.sin(12*a+3.1*s)+.49*Math.cos(8*a-2.1*s)
   return [w*x-(1.6-1.45*back)*s+lock*(1-.82*dome),
    low+(28-low)*s+lock*.78+3.4*dome,
    w*z-2.24+lock*c-1.62*back*Math.sin(Math.PI*s),
    .79+.18*s+.085*Math.sin(6*a+1.4*s)+.046*lock]
  })
 function smoothValue(a,b,t){t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
 const jacket=profile([
  [0,26,18],[.026,32.3,22.63],[.044,32.89,22.89],[.074,32.16,22],[.125,31.9,22.46],
  [.238,29.5,21.24],[.402,27.21,19.7],[.51,28.3,20.86],[.653,31.5,22.12,1],
  [.753,32.56,22.14,.35],[.817,34.9,20.72],[.857,35.49,19.35],[.904,32,16.34],
  [.946,24,14],[.977,13.45,11.66],[.998,10.18,10.4],[1,.1,.1]
 ],30,(x,y,z,c,j,a)=>{
  const wave=.74*Math.sin(a*5+y*8)+.44*Math.cos(a*9-y*4)
  const fold=Math.sin(y*32+3*a+.86*Math.sin(a*4))*Math.max(0,1-y*1.55)
  return [x*(1+.019*fold),y,z+wave+1.13*fold*c,.84+y*.161+.047*wave+.056*fold-(j===2?.12:0)]
 })
 const bead=new T.SphereGeometry(1,12,9),rim=new T.TorusGeometry(1,.071,6,24)
 // Adult eye line and skull use the same datum as the walking camera.
 // The stable resident seed supplies variation without changing a save.
 function stature(p){
  const a=p.age??32,curve=((p.look?.stature??1.003)-1.003)/.055
  const adult=(p.look?.woman?1.672:1.791)+.137*curve-Math.max(0,a-62)*.0013
  if(a>=18)return adult
  if(a<6)return .90+.046*a+.045*curve
  if(a<13)return 1.16+.054*(a-6)+.065*curve
  return 1.527+(adult-1.527)*(a-12)/6
 }
 const unit=p=>StreetUnits.local(stature(p))/(p.child?.287:.278)
 // Mesh coordinates follow each solved bone. Keep the knee contact and
 // planted foot transforms shared with the simpler distant silhouette.
 const clothShape=(sections,sides)=>profile(sections,sides,(x,y,z,c,j,a)=>{
  const crease=.019*Math.sin(a*4.0+y*11)+.017*Math.cos(a*7-y*4)
  return [x*(1+crease),y,z*(1+crease),.895+.095*y+.034*c+crease]
 })
 const thigh=clothShape([[-.5,.07,.08],[-.454,.31,.34],[-.39,.376,.393],[-.298,.397,.433],[-.23,.37,.428],[-.038,.448,.517],[.17,.473,.544],[.358,.493,.54],[.466,.445,.476],[.5,.016,.022]],12)
 const calf=clothShape([[-.5,.014,.016],[-.484,.43,.48],[-.433,.427,.456],[-.38,.477,.514],[-.308,.412,.449],[-.165,.425,.467],[.068,.506,.544,-.039],[.194,.547,.547,-.022],[.284,.468,.478],[.338,.493,.507],[.455,.418,.445],[.5,.026,.04]],11)
 const sleeveMesh=clothShape([[-.5,.045,.042],[-.44,.369,.39],[-.389,.432,.449],[-.327,.393,.403],[-.122,.433,.469],[.135,.504,.54],[.247,.52,.555],[.358,.465,.489],[.443,.351,.361],[.50,.02,.02]],11)
 const boot=profile([[-.48,.12,.27,.04],[-.46,.47,.49],[-.29,.518,.502],[-.168,.5,.482],[-.073,.474,.443],[.09,.428,.356,-.073],[.246,.454,.292,-.113],[.355,.44,.25,-.122],[.51,.382,.21,-.117],[.53,.123,.05,-.13]],14,(x,y,z,c,j)=>[x*(1+.123*c),y,z,j<3?.74:.97])
 // Soft structured leather, squared across the flap and curved at the gussets.
 const satchel=profile([[-.98,.24,.33],[-.95,.87,.76],[-.81,.96,.92],[-.56,1,.966],[.57,1,1],[.88,.95,.93],[1,.81,.7],[1,.15,.21]],16,
  (x,y,z,c,j,a)=>[x*(1+.36*c*c),y,z*(1+.38*Math.sin(a)**2),j<3?.78:1])
 const geometries=[skull,hairline,jacket,bead,rim,thigh,calf,sleeveMesh,boot,satchel,neck,collarBand,...haircuts]
 const partCounts=[1,1,1,45,3,2,2,4,2,5,1,2,...haircuts.map(()=>1)]
 function bodyPart(host,slot,matrix,tint){
  const m=host.portraits.list[slot]
  m.setMatrixAt(m.count,matrix);m.setColorAt(m.count++,tint)
 }
 function fabric(kind,indoors=false){
  const m=new T.MeshLambertMaterial({vertexColors:true})
  const shade=indoors?m=>m:StreetLamps.lit
  return shade(SurfaceKit.apply(m,'portrait-'+kind,sh=>{
   const attire=kind==='coat',face=kind==='face',crew=kind==='crew'
   const fields=face?'varying vec4 irisTint,hairTint,looks,expression,features;\n':''
   const bones=face?'attribute vec4 gaze,roots,shape,pose,morph;\n':''
   sh.vertexShader=fields+bones+'varying vec3 localPoint;\n'+(attire?'attribute vec4 textile;attribute vec2 suitType;varying vec2 cutCode;varying vec4 cloth;\n':'')+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    localPoint=position;
    ${face?`
      irisTint=gaze; hairTint=roots; looks=shape; expression=pose;
      features=morph;
      float lowerFace=1.-smoothstep(-17.,-6.,position.y);
      float bridge=smoothstep(15.5,20.,position.z)*(1.-smoothstep(2.,6.,position.y));
      float cheeks=(1.-smoothstep(.0,9.,abs(position.y+4.)))*smoothstep(.0,11.,position.z);
      float child=max(0.,-morph.x);
      transformed.x*=1.+(.093*morph.y-.067*gaze.a+.064*child)*lowerFace+cheeks*(.046*morph.z+.067*child);
      transformed.z+=bridge*(-.41*gaze.a+.665*morph.w-.68*child)+.54*cheeks*morph.y;
      transformed.y+=lowerFace*(.861*morph.z+1.225*child-.374*pose.w);
      transformed.x+=.217*morph.z*bridge;
    `:''}
    ${attire?`
    cloth=textile;cutCode=suitType;
    // Shape the jacket between shoulder and hem. Keep the collar
    // and arm socket fixed as the silhouette changes.
    float lower=1.-smoothstep(.0,.63,position.y);
    float hem=cutCode.x>1.5&&cutCode.x<2.5?.22:cutCode.x<.5?.087:.015;
    transformed.xz*=1.+lower*hem;`:''}`)
   sh.fragmentShader=fields+'varying vec3 localPoint;\n'+(attire?'varying vec2 cutCode;varying vec4 cloth;\n':'')+sh.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=localPoint;
    ${attire?`
     float u=p.x*.037+.007*p.z,v=p.y;
     vec2 stitch=vec2(u,v)*vec2(23.,59.);
     float sharp=1.-smoothstep(.12,.7,max(fwidth(stitch.x),fwidth(stitch.y)));
     vec4 dye=texture2D(filmGrain,vec2(u,v)*.76)-.5;
     float weave=cos(6.28*stitch.x)*cos(6.28*stitch.y);
     float ink=cloth.w,aa=max(.003,fwidth(v));
     float placket=1.-smoothstep(.015,.031+aa,abs(u));
     float hem=1.-smoothstep(.008,.019+aa,abs(v-.098));
     float front=smoothstep(7.,21.,p.z);
     float edge=smoothstep(.04,.06,v)*(1.-smoothstep(.9,.96,v));
     if(ink<.5){
      float stripe=1.-smoothstep(.0,.022+aa,abs(v-.551)-.058);
      float trim=1.-smoothstep(.0,.011+aa,abs(v-.442)-.011);
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth.rgb,stripe*.79+trim*.93);
     }else if(ink<1.5){
      vec2 grid=vec2(u*4.,v*8.5);
      vec2 bands=1.-smoothstep(vec2(.02),vec2(.154)+fwidth(grid),abs(fract(grid)-.5));
      float check=clamp(dot(bands,vec2(.42)),0.,1.);
      diffuseColor.rgb*=1.-.25*check;
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth.rgb,.264*check);
     }else if(ink>8.5){
      float chevron=abs(fract(6.8*v-2.24*abs(u))-.5);
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth.rgb,.41*(1.-smoothstep(.059,.106+aa*6.,chevron)));
     }else if(ink>7.5){
      float braid=.5+.5*sin(71.*u+1.4*sin(43.*v));
      diffuseColor.rgb*=.914+.106*braid;
     }else if(ink>6.5){
      vec2 cells=fract(vec2(7.*u+floor(11.*v)*.5,11.*v))-.5;
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth.rgb,.57*(1.-smoothstep(.096,.143+aa*7.,length(cells))));
     }else if(ink>5.5){
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth.rgb,.56*smoothstep(.65,.675+aa,v));
     }else if(ink>4.5){
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth.rgb,front*(1.-smoothstep(.066,.136+aa,abs(u)-.39*max(v-.586,0.))));
     }
     // Decoration follows every fold. Straight geometry used to cut through
     // the chest on a turn. The satchel strap follows the same fabric.
     float absX=abs(p.x),aax=max(fwidth(p.x)*.5,.07);
     float opening=smoothstep(.58,.94,v);
     float trimX=absX-.88-6.5*opening;
     float piping=1.-smoothstep(.138,.634+aax,abs(trimX));
     float bib=1.-smoothstep(-aax,aax,trimX);
     if(cutCode.x>2.5&&cutCode.x<3.5||ink>4.5){
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth.rgb,.91*front*opening*bib);
      float lapel=abs(absX-8.7+15.*(v-.83));
      float fold=(1.-smoothstep(.29,3.68+aax,lapel))*(1.-smoothstep(.042,.115,abs(v-.873)));
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth.rgb*.866,front*fold);
      float seam=(1.-smoothstep(.5,.92+aax,absX))*edge;
      float button=1.-smoothstep(.57,1.03+aax,length(vec2(p.x,8.33*(fract(v*6.)-.5)*2.)));
      diffuseColor.rgb*=1.-front*(piping*.422+seam*.15);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.683,.432),front*button*edge);
     }else if(cutCode.x<.5){
      float rope=1.-smoothstep(.28,1.04+aax,abs(absX-8.3+1.24*cos(v*6.)));
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth.rgb,front*rope*smoothstep(.64,.663,v));
     }else{
      float pockets=abs(absX-19.8-(v-.28)*10.);
      diffuseColor.rgb*=1.-front*(1.-smoothstep(.2,1.04+aax,pockets))*smoothstep(.166,.226,v)*(1.-smoothstep(.35,.39,v))*.548;
     }
     if(abs(cutCode.y)>.5){
      float strap=abs(p.x*cutCode.y-23.6+(p.y-.18)*61.);
      float band=1.-smoothstep(2.04,2.55+aax,strap);
      vec3 leather=vec3(.126,.064,.034)*(.88+.47*dye.g+.31*smoothstep(1.24,1.76,strap));
      diffuseColor.rgb=mix(diffuseColor.rgb,leather,band*smoothstep(.6,5.,p.z));
     }
     diffuseColor.rgb*=1.-hem*.24-front*placket*.17*edge+.27*dye.r+.15*dye.g+.132*weave*sharp;
    `:face||crew?`
     ${crew?'vec4 irisTint=vec4(.128,.178,.143,.331),hairTint=vec4(.057,.024,.019,0.),looks=vec4(.467,.722,.064,0.),expression=vec4(1.,.0,.0,0.),features=vec4(.186,-.541,.326,.476);':''}
     ${PortraitArt.face}
    `:`
     vec2 st=vec2(p.x+.19*p.z+.09*p.y,p.y+.15*p.z);
     vec4 wave=texture2D(filmGrain,st*vec2(.164,.024))-.5;
     float strand=st.x*3.28+.14*p.y+.57*sin(p.y*.235)+2.15*wave.g;
     float tight=1.-smoothstep(.9,3.6,fwidth(strand));
     diffuseColor.rgb*=1.+.55*wave.r+.31*wave.g+.118*sin(strand)*tight;
    `}
   `).replace('#include <opaque_fragment>',`
    float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    outgoingLight+=diffuseColor.rgb*vec3(1.,.86,.75)*(${face||crew?'.164+.187*rim':'.067+.104*rim'})*(1.-.87*afterDark);
    #include <opaque_fragment>`)
  }))
 }
 // These five materials have no actor-specific uniforms or textures.
 // Keep compiled programs between visits, not avatar instance buffers. The
 // street light grid is irrelevant to a room with its own real lights.
 let wardrobe
 function palette(indoors){
  const shade=indoors?m=>m:StreetLamps.lit
  const mat=shade(new T.MeshLambertMaterial())
  const colored=['face','hair','coat'].map(k=>fabric(k,indoors))
  colored.push(shade(SurfaceKit.detail(new T.MeshLambertMaterial({vertexColors:true}),'people')))
  return {mat,colored}
 }
 // A single copy of the public-facing materials keeps the face, fabric
 // and accessory programs linked across districts, without creating actors.
 function streetPalette(inside=false){
  const {mat,colored}=inside?(wardrobe??=palette(true)):palette(false)
  return [mat,...colored]
 }
 function allocate(host){
  const {mat,colored}=host.indoors?(wardrobe??=palette(true)):palette(false)
  const list=geometries.map((g,i)=>{
   if(i===0){
     g=g.clone()
     for(const name of ['gaze','roots','shape','pose','morph'])
      g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(4*cap),4).setUsage(T.DynamicDrawUsage))
    }
    if(i===2){
    g=g.clone()
    g.setAttribute('suitType',new T.InstancedBufferAttribute(new Float32Array(2*cap),2).setUsage(T.DynamicDrawUsage))
    g.setAttribute('textile',new T.InstancedBufferAttribute(new Float32Array(4*cap),4).setUsage(T.DynamicDrawUsage))
   }
   const m=new T.InstancedMesh(g,i<3?colored[i]:i>=12?colored[1]:i>=5?colored[3]:mat,partCounts[i]*cap)
   m.name=['face','hair','tailoring','details','glasses','thigh','calf','sleeve','shoe','bag','neck','collar'][i]||'cut-'+(i-12)
   m.count=0;m.frustumCulled=false;m.visible=false;m.receiveShadow=true;m.castShadow=i<3||i>=5
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   host.parent.add(m)
   return m
  })
  return host.portraits={list,mat,colored}
 }
 function begin(host){
  Neighbours.begin(host)
  if(host.portraits)for(const m of host.portraits.list)m.count=0
 }
 function finish(host){
  Neighbours.finish(host)
  if(host.portraits)for(const m of host.portraits.list)streetBatch(m)
 }
 function release(host){
  Neighbours.release(host)
  const q=host.portraits
  if(!q)return
  for(const m of q.list){m.removeFromParent();m.dispose()}
  q.list[0].geometry.dispose();q.list[2].geometry.dispose()
  if(!host.indoors){q.mat.dispose();for(const m of q.colored)m.dispose()}
  host.portraits=null
 }
 const pos=new T.Vector3(),scl=new T.Vector3(),base=new T.Vector3(),head=new T.Vector3()
 const color=new T.Color(),mt=new T.Matrix4(),eul=new T.Euler()
 const turn=new T.Quaternion(),a=new T.Quaternion(),look=new T.Quaternion()
 function portrait(host,p,v,tx,tz,sitDrop,unit,bob,coat,i,near){
  const {list}=host.portraits||allocate(host)
  if(list[0].count>=cap)return false
  const {woman,skin,hair,style,accessory,side,accent,pants,hat,pattern,brow,eyes,groom}=p.look
  const cold=!host.indoors&&!!host.winter,outfit=cold?4:p.look.outfit
  const size=unit*.001,width=p.look.width*(woman?.838:.954),child=p.child
  const phase=((Number(p.identity)||i)%901)*1.712
  const time=p.actTime??simTime
  const speakingNow=p.status==='Беседует в парке',turnToSpeak=.5+.5*Math.sin(time*1.81+(p.meetSlot??i)%2*Math.PI)
  const talking=speakingNow&&turnToSpeak>.427
  turn.setFromAxisAngle(axis,Math.atan2(tx,tz))
  base.copy(v);base.y+=sitDrop+bob*unit
  let anchor=base,ori=turn,unitX=size,unitY=size,unitZ=size
  function put(k,c,x,y,z,r,h,w,roll=0,pitch=0,yaw=0){
   const m=list[k]
   pos.set(x*unitX,y*unitY,z*unitZ).applyQuaternion(ori).add(anchor)
   scl.set(r*unitX,h*unitY,w*unitZ)
   if(roll||pitch||yaw)a.setFromEuler(eul.set(pitch,yaw,roll,'YXZ')).premultiply(ori)
   mt.compose(pos,roll||pitch||yaw?a:ori,scl)
   m.setMatrixAt(m.count,mt);m.setColorAt(m.count++,color.set(c))
  }
  function ell(c,x,y,z,r,h,w,tilt,lean,swivel){put(3,c,x,y,z,r,h,w,tilt,lean,swivel)}
  const cloth=list[2].geometry.attributes.textile
  color.set(accent)
  cloth.setXYZW(list[2].count,color.r,color.g,color.b,pattern===2?6+(p.look.fabric||0):pattern)
  const cutCode=list[2].geometry.attributes.suitType
  cutCode.setXY(list[2].count,outfit,accessory===1||accessory===4?side:0)
  cutCode.needsUpdate=cloth.needsUpdate=true
  const hem=outfit===2?89:outfit===1?117:121
  const collar=outfit===0||outfit===4?'#e4ddd0':accent
  const iron='#322f32',gold='#e0ad62',chain=accessory===3?'#594135':'#283139'
  const breathe=Math.sin(time*2.31+phase)*.57
  const variant=p.look.tailoring||0
  if(near){
   // Reinforce the shoulder line and vary hems, lapels and fasteners.
   for(const s of [-1,1]){
    ell(coat,s*29.38*width,206.6,0,11.1,11.67,11.92,-s*.15)
    if(outfit===1)ell(accent,s*8.52,213.84,15.76,3.76,9.834,2.686,-s*.438,.146)
    if(outfit===0)ell(collar,s*6.393,207.87,18.43,.724,9.231,.837,-s*.107,.2)
   }
   if(outfit===2||outfit===1){
    for(let j=0;j<4;j++)ell(variant%2?gold:iron,0,188-j*15.95,21.14-(j===3?1.083:0),1.447,1.513,.836)
   }
   if(outfit===3&&variant%2===0)put(9,accent,-10.22*width,188,18.731,6.13,6.68,1.21,.028,-.136)
  }
  const depth=woman?.89:.967
  put(2,coat,0,hem,0,width,223.4+breathe-hem,depth)
  // A long coat already covers the hips. Keep the seat below the
  // cloth so narrow silhouettes do not show a patch of trouser fabric.
  if(outfit===2)ell(pants,0,108,-1,28.2*width,13.6,15.6)
  else ell(pants,0,123,-1,31*width,16.7,18.1)
  put(10,skin,0,227,0,woman?8.9:10.31,20,10.41)
  if(outfit===0){
   // Folded hood with a contrast lining.
   ell(coat,0,214,-13,26.79*width,12.87,14.94)
   put(11,coat,0,220,0,18.34,10.43,16.13)
   put(11,accent,0,223,0,14,5.17,13.96)
  }else if(outfit===4){
   put(11,accent,0,218.5,-1,18.1,15.76,17.03)
   put(11,accent,0,222.1,-.5,18.5,5.47,17.21,.05)
   if(near)put(9,accent,side*12.14,203.1,17.2,6,16.1,1.94,-.15*side,-.163)
  }else{
   put(11,outfit===3?collar:coat,0,220.3,0,14.03,7.82,14.19)
  }
  if(near&&outfit===1){
   put(11,'#4d382c',0,121.3,0,width*33.2,5.86,22.3*depth)
   put(9,gold,0,120.3,22.48*depth,4.87,2.93,.59)
  }
  if(accessory===2||child){
   put(9,'#49352e',0,174.8,-28.7,24.69,32.17,11.84)
   put(9,'#956240',0,164,-39.7,21,14.9,4.83)
   put(9,'#67402c',0,177,-43,21.32,3.47,1.94)
   ell(gold,13,175,-45,1.1,3.35,1.03)
   for(const s of [-1,1]){
    ell('#5d4130',s*22.27*width,188,15.21*depth,3.54,27.2,3.14,.079*s,-.066)
    ell('#5d4130',s*21.61*width,214,-1.49,3.5,3.82,18.21,-.04*s,.044)
    ell('#49342b',s*24.47*width,164,7,3.2,5.27,13.3,.111*s,.216)
   }
  }else if(accessory===1||accessory===4){
   put(9,'#85513b',24.5*side,134,19,15.87,11,5.7,.11*side,.0,.306*side)
   put(9,'#a76943',25.13*side,139,22.21,16.4,5,3.72,.106*side,.0,.321*side)
   put(9,'#543222',25.9*side,134,25.84,2.5,4.52,1,.11*side,.0,.322*side)
   ell(gold,26.32*side,133,26.86,1.6,1.73,1.18)
  }
  const reading=p.pose==='paper'||p.pose==='journal'||p.pose==='phone'||p.pose==='sketch',feeding=p.pose==='seed'
  const nod=p.nod||0,greeting=p.see||0
  const readingMotion=reading?.082*Math.sin(4.4*time+phase):0
  const scan=(reading?.041:p.enRoute?.058:talking?.159:.12)*Math.sin(time*(talking?1.36:.846)+phase)+greeting*.83+readingMotion
  const glance=p.glance||0,pitch=(reading?.29:feeding?.257:p.pose==='cup'?-.135*(p.sipping||0):0)*(1-glance)
  look.setFromEuler(eul.set(pitch+.147*nod+(p.parkTrip?.dog?.082+.17*(p.pet?.sniff||0):0)+(talking?.049:.017)*Math.cos(time*2.2+phase),scan,.026*Math.sin(time*.91+phase),'YXZ')).premultiply(turn)
  head.set(0,(child?244:246)*size,3.6*size).applyQuaternion(turn).add(base)
  anchor=head;ori=look
  // Height variation in adults is mostly in the legs and torso.
  // Scale the hair, glasses, ears and face from one head transform.
  const h=child?1.067:p.pupil?.926:.838*Math.pow(1.72/stature(p),.54)
  unitX=size*p.look.face*h*(woman?.921:.96);unitY=size*h*(.964+.014*(style%6));unitZ=size*h
  const blink=1-smoothValue(.013,.105,Math.abs((time+phase*8)%4.17-2.03))
  const chat=talking?.142+.853*Math.max(0,.7*Math.sin(time*14.67+phase)+.36*Math.cos(time*21.75)):.0
  const beard=!woman&&!child&&!p.pupil?(groom===4?.968:groom===1?.65:groom===0?.23:0):0
  const {gaze,roots,shape,pose,morph}=list[0].geometry.attributes,j=list[0].count
  color.set(eyes);gaze.setXYZW(j,color.r,color.g,color.b,woman||child?1:0)
  color.set(hair);roots.setXYZW(j,color.r,color.g,color.b,beard)
  // Stable facial proportions come from identity, independent of clothing.
  const age=p.age??32,seed=Math.sin(phase*4.2+style)
  const maturity=age<18?-Math.min(1,(18-age)/11):smoothValue(31,76,age)
  morph.setXYZW(j,maturity,Math.sin(phase*1.187+1.37),Math.cos(phase*.813-2.51),Math.sin(phase*3.72+.6))
  shape.setXYZW(j,seed,.545+.19*Math.sin(time*.654+phase)+.115*chat+.291*nod,groom===2?1:0,brow*.53)
  const focus=time*1.82+phase
  pose.setXYZW(j,1-blink,.23*Math.tanh(3*Math.sin(focus))+.226*greeting+readingMotion,reading?-.283:.106*Math.sin(focus*.513),1.58*chat)
  gaze.needsUpdate=roots.needsUpdate=shape.needsUpdate=pose.needsUpdate=morph.needsUpdate=true
  put(0,skin,0,0,0,1,1,1)
  put(1,hair,0,0,0,1,style===1?1.048:.991,1)
  for(const s of [-1,1]){
   ell(skin,s*17.43,-1.52,-1,2.83,5.69,3.34,s*.13)
   if(near){
    ell('#ac6552',s*18.98,-1.4,.71,.83,2.85,1.5,s*.148,0,s*.17)
    if(woman&&(accessory===4||accessory===1))put(4,gold,s*18,-8.34,.31,1.52,2.36,1.69,0,0,s*.59)
   }
   if(accessory===3){
    put(4,chain,s*7.87,1.22,20.61,6.43,5.1,5.12,0,0,s*.15)
    ell(chain,s*15.75,1.64,10.1,.51,.51,10.11,0,0,-s*.16)
   }
  }
  if(accessory===3)ell(chain,0,2.75,21.55,2.17,.47,.44)
  if(cold){
   const wool=i%3?coat:accent
   ell(wool,0,20.8,-1.3,22.48,15.7,23.8)
   ell(accent,0,13.3,-.5,23.15,6.71,24.26)
   if(child||i%3===1)ell('#f4e4cc',.73,36,-3.22,7.58,7.19,7.14)
  }else if(child||hat===1){
   ell(coat,0,19,-1.5,22.4,13,24.5)
   ell(coat,0,14,20,16.2,1.39,12.9,0,.14)
   ell(accent,0,20,21,3.4,3.6,1.64)
  }else if(hat===2){
   ell(accent,0,22,-2,21.17,13.34,23.18)
   ell(coat,0,15,-1,22.06,6.1,23.47)
  }else if(near){
   const cut=woman?(style===2?11:style):[9,6,10,3,8,9,6,10][style]
   put(12+cut,hair,0,0,0,1,.984,1)
   if(cut===0||cut===4)ell(accent,0,cut===0?20:12,-21,9,2.09,8)
  }else if(woman&&(style===1||style===2||style===5||style===7)){
   ell(hair,0,-6,-13,19,style===5?32:25,11)
  }
  return true
 }
 // Shopkeepers and site crews live in the building batches. A lighter head
 // shares the same contour, lids and lips without a per-frame CPU update.
 let shared
 function uniform(){
  if(shared)return shared
  const crewHead=PortraitArt.head(profile,true),facePaint=fabric('crew')
  const jacketCut=jacket.clone().translate(0,-.5,0).scale(1/68,1,1/44)
  const cloth=StreetLamps.lit(SurfaceKit.detail(new T.MeshLambertMaterial({vertexColors:true}),'people'))
  const hairPaint=fabric('hair')
  function dress(add,coat,x,y,z,w,h,l,rx=0,ry=0,rz=0,geo=jacketCut){
   add(coat,geo,x,y,z,w,h,l,rx,ry,rz,cloth)
  }
  function features(add,x,y,z,skin,hair,size,tie=0,hat=false){
   const scale=.000928*size
   add(skin,crewHead,x,y,z,scale*.96,scale,scale,0,0,0,facePaint)
   add(hair,hairline,x,y,z,scale,scale*(hat?.892:1),scale,0,0,0,hairPaint)
   for(const s of [-1,1])add(skin,bead,x+s*.01533*size,y-.001*size,z-.0007*size,.00254*size,.00478*size,.00272*size)
   if(!hat){
    add(hair,bead,x-.0042*size,y+.0164*size,z+.0106*size,.0147*size,.0065*size,.009*size,0,.18,.319)
    add(hair,bead,x+.0096*size,y+.01485*size,z+.00992*size,.0076*size,.0073*size,.0085*size,0,-.21,-.23)
   }
   if(tie===1){
    add(hair,bead,x,y-.009*size,z-.015*size,.01899*size,.02677*size,.00998*size)
    for(const s of [-1,1])add(hair,bead,x+.01576*s*size,y-.003*size,z,.00406*size,.01933*size,.00761*size)
   }else if(tie===2)add(hair,bead,x,y+.0132*size,z-.0177*size,.01163*size,.01003*size,.0107*size)
  }
  return shared={features,dress,thigh,calf,sleeveMesh,boot,satchel,bead}
 }
 return {begin,finish,release,portrait,stature,unit,bodyPart,uniform,streetPalette}
})()
