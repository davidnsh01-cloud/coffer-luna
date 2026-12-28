// Interior resources belong to a single visit. No geometries, textures, lights
// or collision lists are allocated just because a building exists on the map.
const RoomKit=(()=>{
 const {PI:pi}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const finishes={paint:0,oak:1,linen:2,stone:3,parquet:4,tile:5,steel:6,plaster:7}
 function generator(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>8)/16777216
 }
 function palette(n){
  const [wall,trim,accent,seat,wood,oak,sun]=[
   ['#f2ead9','#335555','#c67046','#287775','#c7955d','#835332','#edb74f'],
   ['#eee5d9','#3d4a61','#bd6e53','#bc6244','#c89166','#7f4b38','#f0b880'],
   ['#f5eddc','#486042','#4b7b65','#a7ae77','#bd8854','#72472c','#e59e49'],
   ['#f3e9de','#254665','#4d91aa','#3d6480','#b78763','#714733','#d89945'],
   ['#efe7d8','#4e4254','#bb766a','#884850','#b68956','#5f4039','#eab365']
  ][Math.abs(n)%5]
  return {wall,trim,accent,seat,wood,oak,sun,ink:'#23333b',milk:'#f9f4e4',gold:'#d2a260',stone:'#c9c6b9'}
 }
 function matter(){
  const m=new T.MeshPhongMaterial({specular:0x242323,shininess:32})
  return SurfaceKit.apply(m,'interior',sh=>{
   const decl='varying vec3 roomPt;varying vec2 roomUV,roomSpan;varying float finishID;\n'
   sh.vertexShader=decl+'attribute float finishIndex;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 scaleM=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec3 uvM=position*scaleM;
    vec3 major=abs(normal);
    bool top=major.y>max(major.x,major.z),rightSide=major.x>major.z;
    vec2 surface=top?uvM.xz:rightSide?uvM.zy:uvM.xy;
    vec2 span=top?scaleM.xz:rightSide?scaleM.zy:scaleM.xy;
    finishID=finishIndex;
    roomPt=(instanceMatrix*vec4(position,1.)).xyz;
    roomSpan=span;
    roomUV=surface;
   `)
   sh.fragmentShader=decl+sh.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 v=roomUV;
    vec4 dust=texture2D(filmGrain,roomPt.xz*.887+roomPt.y*vec2(.212,.513))-.5;
    float dye=1.+.098*dust.r+.063*dust.g;
    if((finishID>.5&&finishID<1.5)||(finishID>3.5&&finishID<4.5)){
     vec2 cut=roomSpan.x>roomSpan.y?v.xy:v.yx;
     if(finishID>3.5){
      vec2 r=roomPt.zx*vec2(.761,6.23);
      r.x+=fract(floor(r.y)*.6263);
      vec2 tile=floor(r);
      vec2 aa=max(vec2(.0017),fwidth(r));
      vec2 gap=abs(fract(r)-.5);
      vec2 joint=smoothstep(vec2(.499,.489)-aa,vec2(.499,.489)+aa,gap);
      float tint=fract(dot(tile,vec2(.5411,.7532)));
      dye*=.84+.247*tint-.222*max(joint.x,joint.y);
      cut=roomPt.zx+tint*5.42;
     }
     vec4 grain=texture2D(filmGrain,cut*vec2(.097,1.4)+.063*dust.g)-.5;
     float wave=cut.y*267.+2.65*sin(4.3*cut.x+11.*cut.y)+grain.g*5.17;
     dye*=1.+.36*grain.g+.216*grain.r+.064*sin(wave)*(1.-smoothstep(.6,3.5,fwidth(wave)));
    }else if(finishID>1.5&&finishID<2.5){
     vec2 fibre=vec2(v.x+v.y,v.y-v.x)*268.;
     float crisp=1.-smoothstep(.34,2.71,max(fwidth(fibre.x),fwidth(fibre.y)));
     dye+=.254*dust.r+crisp*.089*sin(fibre.x)*sin(fibre.y);
    }else if(finishID>2.5&&finishID<3.5){
     vec4 terrazzo=texture2D(filmGrain,v*.137);
     dye+=.178*(terrazzo.g-.5)-.1*smoothstep(.0,.22,.23-abs(terrazzo.g-.44))+.284*dust.r;
    }else if(finishID>4.5&&finishID<5.5){
     vec2 grid=v*2.;
     vec2 joint=smoothstep(vec2(.492)-fwidth(grid),vec2(.492)+fwidth(grid),abs(fract(grid)-.5));
     dye*=1.-.219*max(joint.x,joint.y);
     dye+=.16*dust.r;
    }else if(finishID>6.5){
     dye+=.146*dust.r+.083*dust.g;
     dye*=.789+.211*smoothstep(.0,.4,roomPt.y);
    }
    float rim=clamp(min(roomSpan.x*.5-abs(v.x),roomSpan.y*.5-abs(v.y))/.009,0.,1.);
    diffuseColor.rgb*=dye*(.965+.035*rim);
   `).replace('#include <specularmap_fragment>',`
    #include <specularmap_fragment>
    float brushed=step(5.5,finishID)*(1.-step(6.5,finishID));
    specularStrength*=finishID>6.5?.025:brushed>.5?3.8:finishID<2.5?.16:.571;
   `)
  })
 }
 function makeCanvas(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h
  paint(c.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
 }
 // All artwork and labels are drawn locally. They stay legible in a single
 // offline HTML and can be repainted when an appliance changes state.
 // A fixed, lazy palette holds shader programs only. No address, sign
 // texture, light or mesh is retained in it. Avoid re-linking all Phong
 // and Lambert programs whenever a stair landing changes the light count.
 let sharedFinish,hardware
 // Prepare only the shared shader variants. No floor, furniture, lights or
 // window images survive here. Interior state is still created on demand.
 function prime(camera){
  const set=new T.Scene(),sun=new T.DirectionalLight(),spot=new T.SpotLight()
  sun.castShadow=true;spot.castShadow=!(handheld||StreetLens.lite)
  set.add(new T.HemisphereLight(),sun,spot)
  for(let i=0;i<8;i++)set.add(new T.PointLight(0,0,.001))
  const surface=sharedFinish??=matter()
  hardware??=new T.MeshPhongMaterial({color:'#d2a260',shininess:36})
  const preview=[]
  for(const material of [surface,...StreetPeople.streetPalette(true)]){
   const m=new T.InstancedMesh(cube,material,1)
   m.setColorAt(0,new T.Color('white'));m.receiveShadow=true
   set.add(m);preview.push(m)
  }
  set.add(new T.Mesh(cube,hardware))
  try{renderer.compile(set,camera)}finally{
   for(const m of preview)m.dispose()
   sun.shadow.dispose();spot.shadow.dispose();set.clear()
  }
 }
 function create(spec){
  const {width:W,depth:Z,level,seed}=spec
  const scene=new T.Scene(),assets=new Set(),groups=new Map(),lights=[],lamps=[],panes=[],ticks=[],solid=[],points=[],tags=[]
  const keep=o=>(assets.add(o),o),rnd=generator(seed),theme=palette(spec.scheme)
  const lite=handheld||StreetLens.lite
  const unit={
   box:keep(new T.BoxGeometry()),soft:keep(SurfaceKit.roundBox(1,1,1,.146)),pillow:keep(SurfaceKit.roundBox(1,1,1,.28)),
   mug:keep(new T.LatheGeometry([[0,-.5],[.31,-.5],[.384,-.469],[.446,-.368],[.484,-.134],
    [.499,.45],[.494,.492],[.463,.5],[.449,.48],[.425,-.16],[.364,-.356],[.306,-.392],[0,-.392]]
    .map(([x,y])=>new T.Vector2(x,y)),36)),
   tube:keep(new T.CylinderGeometry(.5,.5,1,18)),pot:keep(new T.CylinderGeometry(.5,.388,1,18)),
   shade:keep(new T.CylinderGeometry(.306,.5,1,22)),leaf:keep(new T.SphereGeometry(.5,9,6)),
   ball:keep(new T.SphereGeometry(.5,16,11)),disc:keep(new T.CylinderGeometry(.5,.5,1,40)),
   face:keep(new T.PlaneGeometry()),hoop:keep(new T.TorusGeometry(.443,.057,8,24))
  }
  const surface=sharedFinish??=matter()
  surface.userData.sharedFinish=true
  hardware??=new T.MeshPhongMaterial({color:'#d2a260',shininess:36})
  const glow=keep(new T.MeshBasicMaterial()),shades=keep(new T.MeshBasicMaterial({transparent:true,opacity:.55,depthWrite:false}))
  const shadow=keep(makeCanvas(128,128,(g,w,h)=>{
   const f=g.createRadialGradient(64,64,0,64,64,64)
   f.addColorStop(0,'#1b120fe3');f.addColorStop(.39,'#190f0d99');f.addColorStop(.75,'#2415093c');f.addColorStop(1,'#25171000')
   g.fillStyle=f;g.fillRect(0,0,w,h)
  }))
  shades.map=shadow
  const mt=new T.Matrix4(),q=new T.Quaternion(),v=V(),eul=new T.Euler()
  function part(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,finish='paint',cast=true,mat=surface){
   const key=[shape,mat.id,cast?1:0].join(':')
   if(!groups.has(key))groups.set(key,{shape,mat,cast,rows:[]})
   q.setFromEuler(eul.set(rx,ry,rz,'YXZ'))
   mt.compose(v.set(x,y,z),q,V(w,h,d))
   groups.get(key).rows.push({m:mt.clone(),c:new T.Color(c),index:finishes[finish]||0})
  }
  const box=(c,x,y,z,w,h,d,f,shadow=true)=>part('box',c,x,y,z,w,h,d,0,0,0,f,shadow)
  const soft=(c,x,y,z,w,h,d,f='linen',rx=0,ry=0,rz=0)=>part('soft',c,x,y,z,w,h,d,rx,ry,rz,f)
  const tube=(c,x,y,z,d,h,f,rx=0,rz=0)=>part('tube',c,x,y,z,d,h,d,rx,0,rz,f)
  const ball=(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0)=>part('ball',c,x,y,z,w,h,d,rx,ry,rz)
  function rod(c,x1,y1,z1,x2,y2,z2,r,f='steel'){
   const b=V(x2-x1,y2-y1,z2-z1),h=b.length()
   if(h<=.0001)return
   const a=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.normalize()),'YXZ')
   part('tube',c,(x1+x2)*.5,(y1+y2)*.5,(z1+z2)*.5,r,h,r,a.x,a.y,a.z,f)
  }
  const glowBox=(c,x,y,z,w,h,d)=>part('box',c,x,y,z,w,h,d,0,0,0,'',false,glow)
  const glowBall=(c,x,y,z,w,h=w,d=w)=>part('ball',c,x,y,z,w,h,d,0,0,0,'',false,glow)
  const contact=(x,z,w,d,y=.013)=>part('face',0xffffff,x,y,z,w,d,1,-pi/2,0,0,'',false,shades)
  function obstacle(x,z,w,d,wall=false){
   const item={x,z,w,d,a:x-w/2,b:x+w/2,c:z-d/2,e:z+d/2,wall}
   solid.push(item);return item
  }
  function action(x,y,z,label,fn,r=1.74,role='use'){
   const item={x,y,z,label,fn,r,role};points.push(item);return item
  }
  function animated(shape,c,x,y,z,w,h,d,mat){
   if(!Number.isFinite(w+h+d))throw Error('Missing size of interior '+shape)
   if(!mat&&shape==='soft'&&c===theme.gold)mat=hardware
   const obj=new T.Mesh(unit[shape],mat||keep(new T.MeshPhongMaterial({color:c,shininess:36})))
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.receiveShadow=true
   scene.add(obj);return obj
  }
  function finish(){
   for(let i=lamps.length;i<8;i++)scene.add(new T.PointLight(0,0,.001))
   for(const {shape,mat,cast,rows} of groups.values()){
    let geo=unit[shape]
    if(mat===surface){
     if(geo.attributes.finishIndex)geo=keep(geo.clone())
     geo.setAttribute('finishIndex',new T.InstancedBufferAttribute(new Float32Array(rows.map(r=>r.index)),1))
    }
    const mesh=keep(new T.InstancedMesh(geo,mat,rows.length))
    for(let i=0;i<rows.length;i++){mesh.setMatrixAt(i,rows[i].m);mesh.setColorAt(i,rows[i].c)}
    mesh.receiveShadow=mat===surface;mesh.castShadow=cast&&mat===surface
    mesh.name='interior-'+shape
    if(mat===shades)mesh.renderOrder=1
    scene.add(mesh)
   }
   groups.clear()
   scene.updateMatrixWorld(true)
   renderer.shadowMap.needsUpdate=true
  }
  function print(x,y,z,w,h,angle,paint,lit=false,res=512){
   const tex=keep(makeCanvas(res,Math.max(32,Math.round(res*h/w)),paint))
   const mat=keep(lit?new T.MeshBasicMaterial({map:tex}):new T.MeshLambertMaterial({map:tex}))
   const face=animated('face',null,x,y,z,w,h,1,mat)
   face.rotation.y=angle
   face.userData.repaint=fn=>{
    const el=tex.image,g=el.getContext('2d');g.save();g.resetTransform();g.clearRect(0,0,el.width,el.height)
    fn(g,el.width,el.height);g.restore();tex.needsUpdate=true
   }
   return face
  }
  function sign(x,y,z,w,h,angle,words,background=theme.trim,ink=theme.milk,lit=false){
   const paint=(g,w,h)=>{
    g.fillStyle=background;g.fillRect(0,0,w,h)
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
    g.font='bold '+Math.round(h*.48)+'px "Segoe UI",sans-serif'
    g.fillText(words,w*.5,h*.47,w*.89)
   }
   return print(x,y,z,w,h,angle,paint,lit,384)
  }
  // A pair of still views are projected from the eyes through the windows.
  // They come from this address, with one capture per side on arrival.
  const glassLights={value:Array.from({length:4},()=>new T.Vector4(0,0,0,0))}
  function windowPlane(x,y,z,w,h,side){
   const img=spec.views?.[side]
   const mat=keep(new T.ShaderMaterial({
    uniforms:{glassLights,paneWeather:Climate.props.storm,viewMap:{value:img?.texture||null},localDay:{value:1},exposure:{value:spec.viewDay??1},paneSide:{value:side},hasImage:{value:+!!img}},
    vertexShader:`varying vec3 at;
    void main(){
     vec4 v=modelMatrix*vec4(position,1.);
     at=v.xyz;
     gl_Position=projectionMatrix*viewMatrix*v;
    }`,
    fragmentShader:`varying vec3 at;
    uniform sampler2D viewMap;
    uniform float localDay,exposure,paneSide,hasImage;
    uniform vec4 paneWeather,glassLights[4];
    void main(){
     vec3 ray=normalize(at-cameraPosition);
     vec3 dir=paneSide<.5?vec3(ray.x,ray.y,-ray.z):vec3(-ray.z,ray.y,-ray.x);
     // Slightly compress peripheral rays, as in a wide street photograph.
     // Offset each pane along the facade instead of repeating the
     // centre of the photograph in neighbouring rooms.
     vec2 base=vec2(paneSide<.5?at.x:-at.z,at.y-1.66);
     vec2 st=(dir.xy/(.32+.68*dir.z)+base*.045)*vec2(.273,.485)+vec2(.5);
     vec3 sky=mix(vec3(.039,.069,.124),vec3(.61,.789,.95),localDay);
     // Thin rain film, fixed beads and occasional downward tracks.
     float rain=paneWeather.y,bead=0.;
     if(rain>.06){
      vec2 p=base*vec2(21.,17.);
      float seed=fract(sin(floor(p.x)*7.197)*415.116);
      p.y+=smoothstep(.64,1.,seed)*(.794*paneWeather.w+.24*sin(paneWeather.w*2.));
      vec2 cell=floor(p);
      float mark=fract(sin(dot(cell,vec2(8.214,13.484)))*495.11);
      vec2 jitter=fract(vec2(mark*17.413+seed,mark*97.03))-.5;
      vec2 q=(fract(p)-.5-.642*jitter)*vec2(1.13,.95);
      float size=.073+.137*fract(mark*21.812);
      bead=(1.-smoothstep(.017,size,length(q)))*smoothstep(.0,.43,rain-1.71*mark);
      st+=q*.137*bead;
     }
     vec3 c=texture2D(viewMap,clamp(st,vec2(.004),vec2(.996))).rgb;
     float atten=(localDay+.108)/(exposure+.108);
     c*=min(4.6,atten);
     c=mix(c,c*vec3(.58,.718,1.146),1.-localDay);
     vec3 edge=mix(vec3(.061,.053,.041),vec3(.416,.456,.39),localDay);
     vec3 air=mix(edge,sky,smoothstep(-.16,.21,ray.y));
     c=mix(air,c,hasImage*(1.-smoothstep(.42,.51,max(abs(st.x-.5),abs(st.y-.5)))));
     c=mix(c,air,.025+.119*pow(1.-clamp(dir.z,0.,1.),2.));
     vec3 mirror=reflect(ray,paneSide<.5?vec3(0.,0.,1.):vec3(1.,0.,0.));
     float glints=.0;
     for(int j=0;j<4;j++){
      vec3 q=glassLights[j].xyz-at;
      float ahead=dot(q,mirror);
      vec3 dx=q-ahead*mirror;
      float r=dot(dx,dx);
      glints+=glassLights[j].w*step(.0,ahead)*(.31*exp(-36.*r)+.058*exp(-2.9*r));
     }
     c+=vec3(1.,.672,.296)*glints*(1.-.78*localDay);
     gl_FragColor=vec4(c*1.108+.16*sky*max(.0,ray.y)+bead*vec3(.085,.106,.127),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
   }))
   const plane=animated('face',null,x,y,z,w,h,1,mat)
   plane.rotation.y=side?pi/2:0
   panes.push(mat)
  }
  function bulb(x,y,z,power,range=5,color='#ffcf94',pendant=false){
   const light=new T.PointLight(color,0,range,1.86)
   light.position.set(x,y,z);scene.add(light)
   const mat=keep(new T.MeshBasicMaterial({color:'#fff6d6'}))
   const bulb=animated('ball',null,x,y,z,pendant?.175:.1,.128,pendant?.175:.1,mat)
   const key=lamps.length,on=spec.bulbs?.get(key)??spec.on
   const item={x,y,z,power,light,bulb,pendant,key,on,fade:+on};lamps.push(item)
   return item
  }
  const sky=new T.HemisphereLight(0xfff6ed,0xc4aa90,1),sun=new T.DirectionalLight(0xffebcb,1)
  scene.add(sky,sun,sun.target)
  sun.castShadow=true
  const reach=Math.max(W,Z)*1.23
  Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:.15,far:41})
  sun.shadow.mapSize.setScalar(lite?512:1024);sun.shadow.bias=-.00016;sun.shadow.normalBias=.008
  sun.shadow.camera.updateProjectionMatrix()
  sun.target.position.y=.87
  const spot=new T.SpotLight(0xffdbab,0,7.8,1.262,.58,1.65)
  spot.castShadow=!lite
  spot.shadow.mapSize.setScalar(512);spot.shadow.bias=-.00039;spot.shadow.normalBias=.006
  spot.shadow.camera.near=.09
  scene.add(spot,spot.target)
  const lastSun=V(10,10,10),solar=V(),axis=V()
  let mix=spec.on?1:0,lastSpot=false,nextCast=0,source=null,focus=1
  const at=()=>Rooms.active?.sitting||Rooms.active?.p
  function brightest(){
   const p=at()
   let best=null,score=Infinity
   for(const l of lamps){
    if(!l.on||!l.pendant)continue
    const q=!p?0:(p.x-l.x)**2+(p.z-l.z)**2+((p.z>spec.hall)!==(l.z>spec.hall)?16:0)
    const cost=(q+1.6)*(source===l?.726:1)/l.power
    if(cost<score)score=cost,best=l
   }
   return best
  }
  function update(dt,day){
   mix+=(Number(spec.on)-mix)*(1-Math.exp(-dt*15))
   const candidate=brightest()
   if(candidate!==source&&source)focus=Math.max(0,focus-dt*6.41)
   else focus=Math.min(1,focus+dt*6.41)
   if(candidate!==source&&(!source||!focus)){
    source=candidate
    spot.position.set(source?.x||0,(source?.y||2.43)-.126,source?.z||0)
    spot.target.position.set(spot.position.x,0,spot.position.z)
    renderer.shadowMap.needsUpdate=true
   }
   const clouds=Climate.state.sky
   const ambient=lamps.reduce((a,l)=>a+(l.on?l.power:0),0)/Math.max(1,lamps.reduce((a,l)=>a+l.power,0))
   const bounce=.78*mix+.22*ambient
   sky.intensity=.229+(1.085-.182*clouds)*day+.548*bounce
   glow.color.setScalar(spec.powered?.68+.324*mix:.18+.19*day)
   sky.color.setRGB(.396+.506*day+.264*mix,.508+.43*day+.121*mix,.943+.081*day-.188*mix)
   sky.groundColor.setRGB(.30+.386*day+.28*mix,.21+.364*day+.19*mix,.18+.243*day+.12*mix)
   // Rotate the actual solar vector into the local room basis.
   solar.copy(solarRay).transformDirection(spec.inverse)
   axis.set(solar.dot(spec.right),solar.y,solar.dot(spec.front)).normalize()
   const low=1-smooth(.04,.56,axis.y)
   sun.position.copy(axis).multiplyScalar(18).add(sun.target.position)
   sun.intensity=day*(1-.719*clouds)*(2.67+.837*low)*smooth(-.009,.083,axis.y)
   sun.color.setRGB(1,.912-.246*low,.777-.356*low)
   const strength=.49+.51*(1-day)
   spot.intensity=(source?.on?1:0)*7.2*focus*strength
   const moving=axis.distanceToSquared(lastSun)>(lite?.00049:.000058)
   // The room is static except for moving people, equipment and doors.
   // Give those a lower-rate depth pass instead of rebuilding it every frame.
   const dynamic=spec.time>=nextCast&&(day>.01||spec.on&&!lite)
   if(dynamic)nextCast=spec.time+(lite?.194:.091)
   if(moving&&day>.005||lastSpot!==spec.on||dynamic){
    renderer.shadowMap.needsUpdate=true;lastSun.copy(axis);lastSpot=spec.on
   }
   for(const l of lamps){
    l.fade+=(Number(l.on)-l.fade)*(1-Math.exp(-dt*15))
    const level=l.fade*strength
    l.light.intensity=l.power*level*(1+.108*low)
    if(l.key<4)glassLights.value[l.key].set(l.x,l.y,l.z,level)
    l.bulb.material.color.setRGB(.142+day*.297+level*2.437,.157+day*.239+level*1.657,.163+day*.166+level*.699)
   }
   for(const pane of panes)pane.uniforms.localDay.value=day
   for(const f of ticks)f(dt,day,mix)
  }
  function dispose(){
   sun.shadow.dispose();spot.shadow.dispose()
   for(const asset of assets)asset.dispose()
   assets.clear();groups.clear();scene.clear()
   ticks.length=lamps.length=points.length=solid.length=panes.length=0
  }
  return {spec,scene,theme,lite,unit,rnd,keep,groups,lights,lamps,panes,ticks,solid,points,tags,box,soft,tube,ball,part,
   rod,glowBox,glowBall,contact,obstacle,action,animated,print,sign,windowPlane,bulb,update,finish,dispose}
 }
 return {create,palette,prime}
})()
