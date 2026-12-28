// A permanent set of materials for each address. Regional plans still
// determine the architecture. No world state, network assets or random calls.
const Finishes=(()=>{
 const swatches=[
  // Render, roof, joinery, secondary masonry
  ['f3e3bc','3d5e68','16625b','c48353'],
  ['e5a580','995348','414d61','b86047'],
  ['b7d1ca','4f677f','345e65','ead2aa'],
  ['ffeac5','cc6441','2b675e','d59c62'],
  ['e8d8c4','49816a','884832','dca169'],
  ['e2c1ab','394969','934c33','e8d8ba'],
  ['afd1db','c16038','2b4c63','e2b889'],
  ['efc275','387181','395774','bb7043'],
  ['f4d8cc','35807c','a04136','cb8059'],
  ['bf795a','344454','365f6a','eacc9e'],
  ['c4ce9e','855245','3e635e','d2a379'],
  ['e3d6ba','2e565a','8f4232','bb734d'],
  ['ebe9dc','824437','475c72','cfa87f'],
  ['e4bbb1','584453','285e61','8d5d50'],
  ['aec4b5','374957','394a56','de9f76'],
  ['c9cadd','856752','375373','c78165'],
  // Coral limewash, glazed tile, painted shutters and sun-bleached wood.
  ['fff3cf','e3884e','007f88','cf8a48'],['ffdbb4','27858e','104e67','c48048'],
  ['c3e4df','c4623d','107473','e59a5d'],['feccbe','277979','1e617a','f3b55f'],
  ['eff3da','4b8794','296456','dfac6f'],['fcde9b','aa5041','21626a','c09a64'],
  ['a8d8d8','397297','2c5261','d59c69'],['f6f5df','d4674c','245c85','ea9c6a'],
  // Copper, timber, slate and oxidised iron in northern towns.
  ['ae593e','455768','e1b471','875638'],['d09d64','4b594f','31625c','774d30'],
  ['8c4942','545467','305367','bb7242'],['b9c5bf','445460','8b4438','885432']
 ].map(row=>row.map(c=>new T.Color('#'+c)))
 const shades=new Map(),coats=new WeakMap()
 function address(c,i,k){
  let x=Math.imul((c.id??c.i??0)+1,2654435761)^Math.imul(i+421,1597334677)^Math.imul(k,3812015801)
  x=Math.imul(x^(x>>>16),2246822519);x=Math.imul(x^(x>>>13),3266489917)
  const seed=(x^(x>>>16))>>>0
  const coast=!c.snow&&!c.high&&(c._arid>.55||c.near?.some(n=>n.r<0)||c.kind===3)
  const variant=z=>c.snow?24+(z%4):coast?16+(z%8):z%16
  const id=variant((seed+(c.r||0)*5)>>>0)
  const roof=(seed>>>4)%3?id:variant(seed>>>8),sash=(seed>>>12)%3?id:variant(seed>>>16)
  const panel=k===4||k===7||k>=17&&k<=29
  const wallPattern=c.snow&&k===1?2:(panel?[4,4,3,1,4,3]:[1,2,3,4,1,2])[(seed>>>18)%6]
  return {k,id,roof,sash,coast,wallPattern,roofPattern:5+((seed>>>22)&1),detail:(seed>>>24)%5,
   snow:c.snow,roles:new Map()}
 }
 // Only mark authored solids. Never recolour glass, lettering, landscape,
 // safety stripes, clothing or a shared prototype in the plan cache.
 function define(p,wall,roof,sash,accent){
  const skin=p.finish
  if(!skin)return
  const keys=[wall,roof,sash,accent]
  for(let i=0;i<keys.length;i++)if(keys[i])skin.roles.set(parseInt(keys[i].slice(1),16),i)
 }
 function paint(c,code,id,pct){
  const key=(((id*4+code)*101+pct)*16777216)+c.getHex()
  if(!shades.has(key))shades.set(key,c.clone().lerp(swatches[id][code],pct*.01))
  return shades.get(key)
 }
 // Round and octagonal roofs, basins and cast-iron frames use their
 // own geometries. Only tint the stationary construction material.
 function architecturalColor(skin,c,m){
  const e=m.elements
  if(e[13]<.102)return c
  const pillar=Math.hypot(e[4],e[5],e[6])
  const span=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]))
  if(Math.max(span,pillar)<.128||c.g>c.r*1.21&&c.g>c.b*1.58)return c
  const masonry=skin.k===15&&c.r>2*c.b&&c.r>.22&&pillar>.223
  if(masonry)return paint(c,3,skin.id,44)
  if(span>=.211&&e[13]>.359&&c.r+c.g+c.b<1.61)return paint(c,1,skin.roof,49)
  if(c.r+c.g+c.b>1.12)return paint(c,0,skin.id,31)
  return paint(c,2,skin.sash,39)
 }
 function surface(mesh,i,skin,c,w,h,d,y,ridge=false){
  w=Math.abs(w);h=Math.abs(h);d=Math.abs(d)
  if(y<.122||!skin||skin.snow&&c.r>.691&&c.b>.812&&c.g>.75)return
  const k=skin.k,max=Math.max(w,d),min=Math.min(w,d)
  const declared=skin.roles.size?skin.roles.get(c.getHex()):null
  const isWall=h>.164&&max>.235&&min>.045
  const isRoof=h<.172&&y>.294&&max>.385&&min>.216
  const grass=c.g>c.r*1.12&&c.g>c.b*1.25
  const bright=c.r>.67&&c.g<.22||c.r>.8&&c.b<.21||c.g>.34&&c.b>.35&&c.r<.09
  let pattern=0,role=declared,pct
  if(role!=null){
   pct=skin.snow&&k===1?10:k===1||k===9?86:k===2||k===14?36:k===7||k===8||k===13?54:71
   if(role===0&&isWall)pattern=skin.wallPattern
   else if(role===1&&isRoof)pattern=skin.roofPattern
  }else{
   if(bright||grass||max<.187||min<.016&&h<.12)return
   if(isWall&&c.r+c.g+c.b>.115){
    role=c.r+c.g+c.b>.83?0:3
    pct=k>16?33:23;pattern=skin.wallPattern
   }else if(isRoof&&c.r+c.g+c.b>.084){
    role=1;pct=k===3||k===7?18:41;pattern=ridge?skin.roofPattern:4
   }else if(y>.19&&max>.264&&min>.034&&h>.031&&h<.18){
    role=2;pct=18
   }else return
  }
  if(role===1&&skin.snow&&c.r>.72&&c.b>.74)return
  const idx=role===1?skin.roof:role===2?skin.sash:skin.id
  mesh.setColorAt(i,paint(c,role,idx,pct))
  if(!pattern||mesh.geometry.userData.facade)return
  // One byte per cube inside the existing mixed batch. The template
  // and geometry of other buildings/vehicles stay immutable.
  if(!mesh.geometry.attributes.finish){
   const geo=mesh.geometry=cube.clone()
   geo.setAttribute('finish',new T.InstancedBufferAttribute(new Uint8Array(mesh.instanceMatrix.count),1))
   mesh.material=coated(mesh.material)
   mesh.addEventListener('dispose',()=>geo.dispose())
  }
  mesh.geometry.attributes.finish.array[i]=pattern
 }
 function coated(base){
  if(coats.has(base))return coats.get(base)
  const m=base.clone()
  m.customProgramCacheKey=()=>'selene-cladding-1'
  m.onBeforeCompile=program=>{
   program.vertexShader='attribute float finish; varying vec3 vCladding;\n'+program.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 dimensions=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec2 face=abs(normal.y)>.5?dimensions.xz:(abs(normal.x)>.5?dimensions.zy:dimensions.xy);
    vCladding=vec3(uv*face,finish);`)
   program.fragmentShader=`varying vec3 vCladding;
    float joint(float t,float w,float aa){
     return (1.-smoothstep(w-aa,w+aa,abs(fract(t+.5)-.5)))*(1.-smoothstep(.13,.42,aa));
    }
   `+program.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    // Filter in screen space. Distant roofs resolve to the original
    // colour before individual boards become smaller than one pixel.
    vec2 d=max(vec2(.00001),fwidth(vCladding.xy));
    float k=vCladding.z;
    if(k>.5){
     vec2 p=vCladding.xy;
     float light=1.;
     if(k<1.5){
      vec2 q=p*vec2(6.9,15.1);
      float x=q.x+.5*mod(floor(q.y),2.);
      float mortar=max(joint(x,.031,6.9*d.x),joint(q.y,.068,15.1*d.y));
      float hue=fract(dot(vec2(floor(x),floor(q.y)),vec2(.374,.687)))-.5;
      float jointLight=joint(q.y-.098,.05,15.1*d.y);
      light+=.159*mortar-.093*jointLight+.201*hue*(1.-smoothstep(.008,.032,d.y));
     }else if(k<2.5){
      float row=p.y*11.3;
      light+=.089*joint(row-.096,.059,d.y*11.3)-.23*joint(row,.052,d.y*11.3);
     }else if(k<3.5){
      float slat=p.x*10.4;
      light+=.091*joint(slat-.115,.069,d.x*10.4)-.224*joint(slat,.048,d.x*10.4);
     }else if(k<4.5){
      vec2 q=p*vec2(3.85,5.36);
      light-=.142*max(joint(q.x,.018,d.x*3.85),joint(q.y,.024,d.y*5.36));
     }else if(k<5.5){
      float seam=p.x*7.54;
      light+=.206*joint(seam+.072,.037,d.x*7.54)-.321*joint(seam,.039,d.x*7.54);
      light+=.056*(1.-smoothstep(.01,.028,d.x))*cos(seam*6.283);
     }else{
      vec2 q=p*vec2(9.3,10.38);
      float stagger=q.x+.5*mod(floor(q.y),2.);
      float tileTone=fract(dot(floor(vec2(stagger,q.y)),vec2(.173,.687)))-.5;
      light+=(tileTone*.227-.076*cos(6.283*stagger))*(1.-smoothstep(.01,.041,d.x));
      light+=.104*joint(q.y-.193,.116,d.y*10.38)-.317*joint(q.y,.059,d.y*10.38)
       -.127*joint(q.x+.5*mod(floor(q.y),2.),.039,d.x*9.3);
     }
     float closeup=closeTextures*(1.-smoothstep(.006,.038,max(d.x,d.y)));
     if(closeup>.001&&k<3.5){
      bool tiles=k<1.5;
      vec2 st=tiles?p*vec2(3.7,3.64):(k<2.5?p:p.yx)*vec2(1.76,2.4);
      vec3 a=swatch(st,tiles?vec2(0.,1.):vec2(0.,0.));
      float tone=tiles?dot(a,vec3(.79,1.35,.53)):dot(a,vec3(.55,1.18,.49));
      vec3 detail=mix(vec3(tone),a*vec3(1.69,2.62,3.54),tiles?.24:.129);
      // Retain shallow mortar shadows and the board bevel in close-up.
      light=mix(light,1.,closeup*(tiles?.73:.58));
      float pores=clamp((tone-.93)*1.9,-1.,.5);
      light+=pores*closeup*(tiles?.073:.056);
      if(!tiles){
       vec2 grain=k<2.5?p:p.yx;
       float rings=sin(522.*grain.y+3.7*sin(17.*grain.x+4.1*a.r)+a.g*6.4);
       light+=rings*.044*closeup*(1.-smoothstep(.0018,.0057,max(d.x,d.y)));
      }
      diffuseColor.rgb*=mix(vec3(1.),clamp(detail,.38,1.97),closeup*.9);
     }
     diffuseColor.rgb*=light;
    }`)
  }
  if(typeof SurfaceKit!=='undefined')SurfaceKit.detail(m,'masonry')
  StreetLamps.lit(m)
  coats.set(base,m)
  return m
 }
 // An atlas entry changes the silhouette as well as the material.
 // Roof pieces are in plot space, so doors and walking routes do not move.
 let hip
 function cottage(p,v,form,wall,tile,oak,trim,dark){
  const b=(...a)=>shape(p,...a),z=-.14,deck=.837
  const cap=tile,stone='#ead9b7',ink='#263c4b'
  const slope=v===1?.514:v===0?.346:.276
  const ridge=deck+.741*Math.tan(slope)
  const stick=(c,x,y,z,X,Y,Z,w)=>{
   const dir=V(X-x,Y-y,Z-z)
   b(c,(x+X)/2,(y+Y)/2,(z+Z)/2,dir.length(),w,w).quaternion.setFromUnitVectors(V(1,0,0),dir.normalize())
  }
  const stack=(x,base,z)=>{
   b(v===1?'#a94e31':stone,x,base-.103,z,.154,.364,.145)
   b(stone,x,base+.073,z,.198,.055,.191)
   for(const s of [-1,1])b(ink,x+s*.038,base+.113,z,.048,.045,.061,cyl)
  }
  const pane=(x,y,z,a,w,h)=>{
   const base=group(p,x,y,z)
   base.rotation.x=a
   shape(base,ink,0,0,0,w,.038,h)
   shape(base,'#6da0b2',0,.023,0,w-.032,.014,h-.035)
   shape(base,'#bddeea',0,.031,-.029,w-.042,.006,.058)
   shape(base,ink,0,.034,0,.016,.016,h-.018)
  }
  if(form===2){
   // Hip roof with joined facets, projecting eaves and diagonal caps.
   if(!hip){
    const a=[-1,0,1],b=[1,0,1],c=[1,0,-1],d=[-1,0,-1],e=[-.41,1,0],f=[.41,1,0]
    const g=hip=new T.BufferGeometry()
    const triangles=[a,b,e,e,b,f,b,c,f,c,d,f,f,d,e,d,a,e]
    g.setAttribute('position',new T.Float32BufferAttribute(triangles.flat(),3))
    g.setAttribute('uv',new T.Float32BufferAttribute(triangles.flatMap(([x,y,z])=>[x*.5+.5,z*.5+.5]),2))
    g.computeVertexNormals()
   }
   const coat=p.finish
   const roof=coat?'#'+paint(new T.Color(tile),1,coat.roof,86).getHexString():tile
   const h=ridge-deck
   b(roof,0,deck,z,.854,h,.745,hip)
   b(tile,0,ridge+.009,z,.768,.045,.077)
   for(const s of [-1,1]){
    b(trim,s*.822,deck-.02,z,.063,.053,1.46)
    b(tile,0,deck-.018,z+s*.723,1.721,.051,.054)
    for(const t of [-1,1])stick(tile,s*.851,deck,z+t*.74,s*.349,ridge,z,.044)
    // Step each course up the pitch of the hip, clear of the ridge.
    for(let i=1;i<6;i++){
     const t=i/6
     b(tile,0,deck+t*h+.009,z+s*.745*(1-t),1.697-t*1.004,.014,.022).rotation.x=s*slope
    }
   }
   if(v===1)stack(-.382,ridge-.023,-.48)
   if(v===2)pane(0,deck+h*.496+.03,.241,slope,.603,.341)
  }else if(form===3&&v!==1){
   // Offset roof lights face the path. The rear slope shades a window band.
   const top=v===2?1.126:1.17
   b(wall,0,.913,-.446,1.44,.168,.631)
   b(dark,0,1.005,-.154,1.436,.221,.061)
   for(let j=-2;j<=2;j++){
    glazing(p,j*.257,1.025,-.119,.222,.116,0,(j+v)%3===0)
    b(v===0?oak:stone,j*.257-.123,1.011,-.112,.015,.176,.035)
   }
   b(tile,0,top-.064,-.466,1.704,.063,.831).rotation.x=-.17
   b(tile,0,.886,.227,1.704,.069,.823).rotation.x=.157
   b(oak,0,.828,.627,1.709,.047,.05)
   for(const s of [-1,1]){
    b(dark,.839*s,top-.068,-.467,.036,.096,.845).rotation.x=-.17
    b(dark,.839*s,.881,.23,.036,.103,.824).rotation.x=.157
   }
  }else{
   // Cross-gable with a flush roof light or a deep dormer.
   for(const s of [-1,1]){
    b(cap,0,(deck+ridge)/2,z+s*.37,1.723,.079,.78/Math.cos(slope)).rotation.x=s*slope
    b(dark,0,deck-.016,z+s*.746,1.727,.043,.049)
    for(const u of [-1,1]){
     b(trim,u*.848,(deck+ridge)/2,z+s*.37,.041,.093,.789/Math.cos(slope)).rotation.x=s*slope
    }
   }
   gable(p,wall,.719,deck-.024,z,.737,ridge-deck,1.438,true)
   b(dark,0,ridge+.034,z,1.776,.056,.098)
   if(form===3){
    const x=.194
    b(wall,x,.982,.287,.418,.278,.376)
    b(wall,x,1.102,.257,.415,.088,.317).rotation.x=.252
    glazing(p,x,1.041,.481,.291,.157,0,true)
    b(ink,x,1.042,.488,.022,.168,.014)
    b(stone,x,.942,.506,.371,.033,.08)
    b(tile,x,1.198,.281,.573,.061,.513).rotation.x=.252
    stack(-.418,ridge-.014,-.44)
   }else{
    if(v===1)stack(.431,ridge-.015,-.408)
    const x=v===1?-.309:.275
    pane(x,ridge-.349*Math.tan(slope)+.064,z+.349,slope,.376,.282)
    if(v===2)pane(x-.505,ridge-.349*Math.tan(slope)+.064,z+.349,slope,.376,.282)
   }
  }
  // A shaded front porch and small consoles below the gutter.
  for(const x of [-.617,-.258,.258,.617]){
   b(oak,x,.708,.491,.052,.174,.073)
   stick(v===2?dark:oak,x,.673,.497,x,.779,.602,.033)
  }
  if(v===0)for(const s of [-1,1]){
   b(dark,s*.235,.613,.571,.071,.042,.067)
   b(lamp2,s*.235,.561,.571,.052,.089,.048)
  }
 }
 function gable(p,c,x,y,z,rise,height,span,across=false){
  const tint=p.finish?'#'+paint(new T.Color(c),0,p.finish.id,86).getHexString():c
  const m=shape(p,tint,x,y,z,rise/.421,height/.278,span,stoneGable)
  if(across)m.rotation.y=-Math.PI/2
 }
 return {address,define,surface,coated,cottage,gable,architecturalColor,tint:f=>swatches[f?.id??0][0].getHex()}
})()
