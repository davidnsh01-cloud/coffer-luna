// True local spaceport in the launch camera. No city is cloned into save
// data. The flight renderer borrows the already batched street geometry,
// and owns only a shallow view and a handful of materials.
const LaunchGround=(()=>{
 const V3=(...q)=>new T.Vector3(...q),unit=StreetUnits.metres
 let live=null,checked=null,anchor=null
 const previews=new WeakMap()
 function clear(){
  if(!live)return
  live.root.removeFromParent()
  for(const pair of live.links)if(pair.model.isInstancedMesh)pair.model.dispose()
  for(const m of live.materials.values())m.dispose()
  for(const g of live.own)g.dispose()
  if(live.pad){live.pad.last=NaN;live.pad.away=true}
  if(live.d.rehearsal)releaseTrial(live.d)
  live=null
 }
 function horizon(lat,lon,normal,out){
  const east=lat.clone().addScaledVector(normal,-lat.dot(normal)).normalize()
  const south=V3().crossVectors(east,normal).normalize()
  if(south.dot(lon)<0){south.negate();east.negate()}
  return out.setFromRotationMatrix(new T.Matrix4().makeBasis(east,normal,south)).invert()
 }
 // The local artwork ends exactly at sharedGate. Continue only exits
 // that have an intact road. These distant strips are painted directly
 // on the relief and never modify the navigable street graph.
 function approaches(port){
  if(port.approaches)return port.approaches
  const {cell,d,p}=port,ways=[]
  for(const [i,path] of d.exits.entries()){
   if(!path?.length||cell.near[i].r<0)continue
   const end=path.at(-1),towards=localPoint(cell,cell.near[i].v).sub(end).setY(0).normalize()
   ways.push(new T.Vector4(unit*(end.x-p.x),unit*(end.z-p.z),towards.x,towards.z))
  }
  port.shoulder=unit*roadHalf(d.step,3)
  return port.approaches=ways
 }
 const curve=x=>smooth(10,430,x)*(37*Math.sin(.007*x)+22*Math.sin(.015*x))
 function distanceToExits(ways,x,z){
  let nearest=Infinity
  for(const road of ways){
   const u=x-road.x,v=z-road.y,dist=u*road.z+v*road.w
   if(dist<-10)continue
   nearest=Math.min(nearest,Math.abs(u*road.w-v*road.z-curve(dist)))
  }
  return nearest
 }
 // Extend from the exact outside vertices of this city's countryside.
 // Each spoke uses the neighbour in that direction, including open water.
 function surroundings(port){
  const {d,cell:c,p}=port,geo=d.range.geometry
  const {position:pos,color:tint}=geo.attributes,cols=geo.userData.edgeSamples||24
  const ring=cols*c.pts.length,side=pos.count/c.pts.length
  const P=[],C=[],F=[],U=[],woods=[],ways=approaches(port)
  const tmp=new T.Color(),sea=new T.Color(0x155982),surf=new T.Color(0x57b6bd)
  const forest=new T.Color(0x395839),hill=new T.Color(0x999a86),snow=new T.Color(0xe5eff8)
  const tundra=new T.Color(0x859898),meadow=new T.Color(0x648953)
  const wet=new T.Color(c.snow?0x9baebb:0xb3a781),foam=new T.Color(0xbee5e6),water=new T.Color()
  const hasSea=c.near.some(k=>k.r<0)
  const adjacent=index=>c.near[(index+c.near.length)%c.near.length]
  const steps=[0,12,32,57,92,136,195,260,335,420,510,610,725,850,985,1140,1300,1500,1730,2010,2350,2760,3220,3750,4390,5110,5980,6970,8120,9420,10930,12600,14500]
  for(let r=0;r<steps.length;r++){
   for(let j=0;j<ring;j++){
    const h=Math.floor(j/cols),u=j%cols,a=c.near[h],i=(h+1)*side-(cols+1)+u
    const w=steps[r],x=pos.getX(i)*unit,y=pos.getY(i)*unit,z=pos.getZ(i)*unit
    const len=Math.hypot(x,z),dx=x*(1+w/len),dz=z*(1+w/len),q=granite(dx*.0027,dz*.0027,c.i*.042),w1=granite(dx*.0067,dz*.0067,c.id*.071)
    // Blend from one neighbour into the next near a corner. A strip of
    // broken rock, sand or ice replaces the polygon-shaped coast of the cell.
    const fade=smooth(0,165,w),t=u/cols,b=adjacent(h+(t<.5?-1:1))
    const weight=.5*(1-smooth(0,.36,Math.min(t,1-t)))
    const ocean=(a.r<0?1-weight:0)+(b.r<0?weight:0)
    const c0=(a.snow?.89:c.snow?.55:0)*(1-weight)+(b.snow?.89:c.snow?.55:0)*weight
    const relief=((a.massif||0)*(1-weight)+(b.massif||0)*weight)*1.1
    const mass=granite(dx*.0012,dz*.0012,c.id*.029)
    const promontory=26+189*q*q+98*mass+33*w1
    const shelf=w-promontory
    const shore=hasSea?smooth(.394,.648,ocean+.41*(.5-mass)+.14*(.5-q))*smooth(-39,38,shelf):0
    const rad=Math.hypot(dx,dz)
    const height=(1-shore)*((17+96*relief+160*smooth(800,4400,w))*(.34*q+.66*mass)**1.85+w1*9+32*q*q)
    const base=-(rad*rad)/(2*R*unit)
    const landH=base+(1-fade)*(y+len*len/(2*R*unit))+height*fade
    tmp.copy(meadow).lerp(forest,smooth(.24,.77,w1*.43+q*.57)).lerp(tundra,c0)
    tmp.lerp(hill,smooth(35,92,height)).lerp(snow,Math.max(smooth(73,155,height),c0)).multiplyScalar(.8+w1*.29)
    if(shore>0){
     water.copy(surf).lerp(sea,smooth(0,860,shelf)).multiplyScalar(.81+q*.23+w1*.113)
     water.lerp(foam,1-smooth(5,83,shelf))
     tmp.lerp(wet,Math.min(shore,1-shore)*1.64).lerp(water,shore)
    }
    tmp.lerp(new T.Color().fromBufferAttribute(tint,i),1-fade)
    // Patchy forests rather than a hard end to the trees at the city border.
    const density=shore>.01||height>113||steps[r]>2300?0:smooth(.31,.683,w1*.58+q*.42)
    tmp.multiplyScalar(1-.16*density*fade)
    woods.push(density)
    P.push(dx-unit*p.x,landH-unit*p.y,dz-unit*p.z)
    C.push(tmp.r,tmp.g,tmp.b);U.push(dx/347,dz/347)
    if(r){
     const k=r*ring+j,b=r*ring+(j+1)%ring
     F.push(k-ring,b-ring,k,k,b-ring,b)
    }
   }
  }
  // Sample actual triangles so tree bases remain planted on sloping ground.
  // The distant silhouettes share the terrain draw call, including its fade.
  let trees=0
  const faces=F.length,budget=handheld?960:2048
  function pine(x,y,z,height,radius,phase,cold){
   const base=P.length/3,h=height
   for(let j=0;j<4;j++){
    const turn=phase+j*Math.PI*.5
    P.push(x+Math.cos(turn)*radius,y,z+Math.sin(turn)*radius)
    U.push(0,0)
    if(cold)C.push(.086,.126,.155)
    else C.push(.021,.066,.032)
   }
   P.push(x,y+h,z);U.push(0,0)
   if(cold)C.push(.784,.841,.872)
   else C.push(.068,.204,.097)
   for(let j=0;j<4;j++)F.push(base+j,base+4,base+(j+1)%4)
  }
  // Sample the whole belt. Filling triangles in radial order first would
  // spend the draw budget on a solid ring at the municipal boundary.
  const stride=faces/3-1,faceCount=faces/3
  let skip=Math.floor(stride*.618034)
  const gcd=(x,y)=>y?gcd(y,x%y):x
  while(gcd(skip,faceCount)!==1)skip++
  for(let f=0;f<faceCount&&trees<budget;f++){
   const i=(f*skip%faceCount)*3
   const [a,b,k]=[F[i],F[i+1],F[i+2]]
   const cover=Math.min(woods[a],woods[b],woods[k])
   if(cover<.048)continue
   const band=Math.floor(Math.max(a,b,k)/ring)
   const count=cover*(handheld?1.9:3.2)*smooth(0,97,steps[band])
   for(let j=0;j<count&&trees<budget;j++){
    if(count-j<stoneHash(i+27,j,c.i+7))continue
    const u=Math.sqrt(stoneHash(i+99,j+71,c.i)),v=stoneHash(i+34,j,c.i+43)
    const resolve=k0=>P[a*3+k0]*(1-u)+P[b*3+k0]*(1-v)*u+P[k*3+k0]*u*v
    const x=resolve(0),z=resolve(2)
    if(distanceToExits(ways,x,z)<port.shoulder+6.7)continue
    const h=4.4+9.5*stoneHash(i,j,321)
    pine(x,resolve(1)-.67,z,h,h*(.254+.13*stoneHash(i,j,46)),i*.743,c.snow)
    trees++
   }
  }
  port.forestCount=trees
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(F);g.computeVertexNormals()
  if(g.attributes.normal.getY(2)<0){
   for(let i=0;i<faces;i+=3)[F[i],F[i+1]]=[F[i+1],F[i]]
   g.setIndex(F);g.computeVertexNormals()
  }
  return g
 }
 // Spatial detail anchored to the same ground across the city edge.
 function soil(mat,port){
  const roads=port?approaches(port):[]
  mat.userData.slide={value:V3()}
  mat.customProgramCacheKey=()=>'launch-soil-2-'+roads.length
  mat.onBeforeCompile=s=>{
   s.uniforms.field={value:cragMap};s.uniforms.slide=mat.userData.slide
   s.vertexShader='varying vec3 cityLocal;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n cityLocal=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='varying vec3 cityLocal; uniform sampler2D field; uniform vec3 slide;\n'+s.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\n vec2 fuv=cityLocal.xz-slide.xz; vec3 soil=texture2D(field,fuv*.00041).rgb; vec3 micro=texture2D(field,fuv*.0029+soil.r*.023).rgb; diffuseColor.rgb*=.65+.26*soil.r+.26*micro.r+.15*micro.g;')
   if(roads.length){
    s.uniforms.routes={value:roads};s.uniforms.verge={value:port.shoulder}
    s.fragmentShader='uniform vec4 routes['+roads.length+'];uniform float verge;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float width=max(.17,min(9.,length(fwidth(fuv))*.67));
      float way=0.,mark=0.;
      for(int i=0;i<${roads.length};i++){
       vec4 road=routes[i];vec2 pos=fuv-road.xy;
       float lengthwise=dot(pos,road.zw);
       if(lengthwise< -23.)continue;
       float turn=smoothstep(10.,430.,lengthwise)*(37.*sin(.007*lengthwise)+22.*sin(.015*lengthwise));
       float gap=abs(dot(pos,vec2(road.w,-road.z))-turn);
       float fade=1.-smoothstep(1350.,3120.,lengthwise);
       way=max(way,fade*(1.-smoothstep(max(.0,verge-width),verge+width,gap)));
       mark=max(mark,fade*(1.-smoothstep(.052,.125+width,gap))*step(.565,fract(.129*lengthwise))/(1.+width));
      }
      outgoingLight=mix(outgoingLight,vec3(.052,.063,.071)*(.83+.39*micro.g)+mark*.42,way);
      #include <opaque_fragment>
    `)
   }
  }
  return mat
 }
 // A rehearsal can use an existing launch site or try the very same
 // access road, feeder and parcel the planner quotes. No world command.
 function rehearse(m,selected){
  const owned=Object.values(s.towns).filter(t=>t.lots?.some(([k])=>k===29))
  const built=owned.map(t=>t.id)
  const choices=new Set([...(built.includes(selected)?[selected]:[]),...built,selected,10026,10025,0])
  for(const i of choices){
   const cell=byId.get(i)
   if(!cell||cell.r<0)continue
   const town=townOf(i),built=town.lots.findIndex(([k])=>k===29)
   if(built>=0&&s.towns[i]){
    m.homeId=i;m.launchSite=built;return true
   }
   let t={fund:[100,100,100],...town,lots:town.lots.slice(),walk:{...town.walk}}
   if(!t.electric){
    const g=E.streetGraph(E.groundMap(t))
    t=E.inheritedLines(t,t.roads||E.starter(t,g),g).t
   }
   const plan=E.padQuote(t,s)
   if(!plan)continue
   t.roads=plan.roads;t.electric={...t.electric,lines:plan.lines}
   for(const e in t.walk)if(t.roads[e])delete t.walk[e]
   t.lots[plan.n]=[29,1]
   m.homeId=i;m.launchSite=plan.n
   // render() interpolates the ship by shallow copying the mission.
   // Keep the trial town out of mission JSON and the live tile cache.
   m.trialPad=true
   previews.set(m.cfg,t)
   return true
  }
  return false
 }
 // Direct links on a fresh world have no player-selected city. Start
 // at a sunlit regional centre instead of an arbitrary night-side tile.
 function launchCity(){
  if(s.towns[id]||currentCell?.r>=0&&zoom>34)return id
  if(!['1','launch','approach'].includes(new URLSearchParams(location.search).get('hangar')))return id
  const bright=[10026,0].map(i=>byId.get(i)).find(c=>c&&sunlight(c.v)>.7)
  return (bright||land.find(c=>E.hub(c.id)&&sunlight(c.v)>.82))?.id??id
 }
 function trialDistrict(cell,t){
  const saved=seed
  let d
  try{
   d=drain(districtSteps(cell,null,0,false,t))
   buildModels(d)
   return d
  }catch(error){
   if(d)releaseTrial(d)
   throw error
  }finally{seed=saved}
 }
 function releaseTrial(d){
  d.signalLED?.material.dispose()
  dispose(d.root)
 }
 function prefab(m,scene,t){
  const cell=byId.get(m.homeId)
  if(!cell||!t)return null
  const n=m.launchSite??t.lots.findIndex(([k])=>k===29)
  if(n<0||t.lots[n]?.[0]!==29||m.homeId!==id&&m.launchSite==null)return null
  let d=m.trialPad?trialDistrict(cell,t):cache.get(m.homeId)
  if(!m.trialPad&&(d?.inProgress||d?.buildings&&d.signature!==signature(t))){
   if(d&&activeJob?.d===d)activeJob=null
   drop(d);d=null
  }
  d??=district(cell)
  if(!d?.buildings)buildModels(d)
  const pad=d.works.find(q=>q.index===n&&q.pad)
  if(!pad){if(d.rehearsal)releaseTrial(d);return null}
  // The launch table is shared with DistrictPlans[29], including a moved
  // public court. Placement is in city units, along the local radial.
  const p=V3(...SpaceDock.mount).applyMatrix4(pad.base)
  if(pad.pop&&d.popGroup)p.add(d.popGroup.position)
  const normal=globalPoint(cell,p),q=horizon(cell.east,cell.south,normal,new T.Quaternion())
  anchor={id:t.id,n,normal,q}
  const root=new T.Group(),links=[],materials=new Map(),own=[]
  root.name='Космоцентр · '+nameOf(t.id)
  root.scale.setScalar(unit)
  scene.add(root)
  d.root.visible=true
  d.buildings.visible=true;d.buildings.scale.y=1
  if(d.popGroup){d.popGroup.visible=true;d.popGroup.scale.y=1}
  if(d.woodsGroup){d.woodsGroup.scale.y=1;d.woodsGroup.visible=true}
  if(!d.fleet&&current()===d)spawnPeople()
  Sight.pavement(d,160);Sight.scenery(d,100)
  Industry.update(d,810,m.time,true,t,true)
  d.root.updateWorldMatrix(true,true)
  const inv=d.root.matrixWorld.clone().invert()
  const include=(obj,tag)=>{
   if(!obj)return
   obj.traverse(src=>{
    if(!src.isMesh&&!src.isLineSegments||Array.isArray(src.material)||src.name==='factorySmoke'||src.geometry===shopSpill)return
    const g=src.geometry,m=src.material
    if(!m||!g.attributes.position||m.isSpriteMaterial||m.userData?.portSkip||m.transparent&&m.isShaderMaterial&&tag!=='land')return
    const pane=m.userData?.portPane||g===paneGeo||g===roundPane||g===displayGeo
    const bulb=m.userData?.architecturalLight||m.emissive?.getHex()||src===d.signalLED
    const rgb=!!g.attributes.color&&m.vertexColors
    const sign=m.map?.isCanvasTexture
    const key=sign?'sign'+m.id:tag==='land'?'land':tag==='streets'?'streets':src.isLineSegments?'line'+m.color.getHexString():pane?'glass':bulb?'light':(rgb?'tint':'mat')+(!src.isInstancedMesh&&m.color?m.color.getHexString():'')
    if(!materials.has(key)){
     const settings={color:src.isInstancedMesh?0xffffff:m.color??0xffffff,vertexColors:rgb,side:T.DoubleSide}
     let material=sign?new T.MeshLambertMaterial({...settings,map:m.map}):src.isLineSegments?new T.LineBasicMaterial({color:m.color??0xdbcbad}):pane||bulb?new T.MeshBasicMaterial(settings):new T.MeshLambertMaterial(settings)
     if(tag==='land'||tag==='streets')soil(material)
     materials.set(key,material)
    }
    const mat=materials.get(key)
    let obj
    if(src.isInstancedMesh){
     obj=new T.InstancedMesh(g,mat,1)
     obj.instanceMatrix=src.instanceMatrix;obj.instanceColor=src.instanceColor
     obj.count=src.count
     obj.frustumCulled=false
     if(pane&&src.instanceColor){
      const color=new T.Color()
      obj.instanceColor=src.instanceColor.clone()
      for(let j=0;j<obj.instanceColor.count;j++)obj.setColorAt(j,color.set(src.instanceColor.getX(j)>.06?'#ffcf86':'#4d697b'))
     }
    }else obj=src.isLineSegments?new T.LineSegments(g,mat):new T.Mesh(g,mat)
    obj.matrixAutoUpdate=false;obj.matrix.multiplyMatrices(inv,src.matrixWorld)
    obj.name=tag
    obj.receiveShadow=!!obj.isMesh&&!bulb&&!pane
    obj.castShadow=obj.receiveShadow&&(tag==='city'||tag==='trees')&&(!src.userData.detail||src.userData.detail<2)
    root.add(obj)
    links.push({src,model:obj,tag,detail:src.userData.detail||0})
   })
  }
  include(d.range,'land');include(d.pavement,'streets')
  include(d.details?.[1],'lanes')
  include(d.buildings,'city');include(d.popGroup,'city')
  include(d.woodsGroup,'trees')
  if(d.fleet)include(d.fleet.crowd,'traffic')
  const nearby=d.lots.filter(h=>h.k&&h.k!==29),focus=V3()
  for(const h of nearby)focus.add(h._spot||h.v)
  focus.multiplyScalar(1/Math.max(1,nearby.length))
  // Score sightlines from outside the pad. The tower is on -X and
  // the city faces the exhaust trench only on some parcels.
  const bearing=Math.atan2(p.x-focus.x,p.z-focus.z),front=Math.atan2(pad.base.elements[8],pad.base.elements[10])
  const tower=front-Math.PI*.5
  const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
  let view=front,best=-Infinity
  for(let j=-32;j<=32;j++){
   const a=bearing+j*.045
   // Keep the truss and the ends of the retracted bridges off the nose.
   const side=Math.abs(angle(a-tower))
   if(side<.86||side>2.48)continue
   let score=-Math.abs(j)*.24
   for(const lot of nearby){
    const h=lot._spot||lot.v,delta=Math.abs(angle(a-Math.atan2(p.x-h.x,p.z-h.z)))
    if(delta<.31)score+=(lot.k===3?.25:1)*(1-smooth(.14,.31,delta))
   }
   if(score>best){best=score;view=a}
  }
  const half=Math.hypot(pad.base.elements[0],pad.base.elements[2])*unit
  let liveTime=m.time
  // A camera dispatch never ticks the economy. Moving stock and the pad
  // rig keep their original animation data, even when the main canvas sleeps.
  return {d,t,p,cell,pad,root,links,materials,own,view,half,n,normal,q,bearing,time:liveTime,frames:0,sim:0,mats:materials}
 }
 function resolve(scene,m,alt){
  if(m.body!=='earth'||alt>5500||m.phase==='back'){
   if(live)clear()
   checked=null;return null
  }
  const t=m.trialPad?previews.get(m.cfg):s.towns[m.homeId],key=[m.homeId,m.launchSite,!!m.trialPad,t?.lots.length,t?.lots.findIndex(([k])=>k===29)].join(':')
  if(live&&((m.trialPad?live.t!==t:live.d!==cache.get(m.homeId))||live.d.buildings!==live.source||live.key!==key))clear()
  if(!live&&checked!==key){
   checked=key;anchor=null
   live=prefab(m,scene,t)
   if(live){live.source=live.d.buildings;live.key=key;checked=null}
  }
  return live
 }
 function show(a,mission,base,day,dt){
  const h=mission.height||0,d=a.d
  a.root.visible=base.visible&&h<4360
  if(!a.root.visible)return
  a.root.position.copy(base.position).addScaledVector(a.p,-unit)
  for(const mat of a.materials.values())if(mat.userData.slide)mat.userData.slide.value.copy(base.position)
  a.frames++;a.sim+=Math.min(.12,dt)
  if(a.sim>(h<600?.042:.153)||a.frames===1){
   if(d.fleet&&current()===d&&h<1280){
    animatePeople(a.sim,cam)
    d.fleet.crowd.updateWorldMatrix(true,true)
   }
   Industry.update(d,h>900?255:825,mission.time,true,a.t,true)
   a.sim=0
  }
  for(const {src,model,detail,tag} of a.links){
   model.visible=tag==='traffic'?h<1280:tag==='lanes'?h<2050:detail<2||h<950
   if(src.isInstancedMesh){
    model.count=src.count
    if(tag==='city'&&(src.geometry===cube||src.geometry===paneGeo||src.geometry===displayGeo)&&src.name!=='industry')model.count=src.instanceMatrix.count
   }
  }
  a.materials.get('glass')?.color.setRGB(.63+.18*(1-day),.71+.25*(1-day),.76+.24*(1-day))
  const f=smooth(2040,4360,h)
  if(f>0||a.fade){
   for(const m of a.materials.values()){
    if(m.transparent!==(f>0)){m.transparent=f>0;m.needsUpdate=true}
    m.opacity=1-f
   }
   a.fade=f
  }
 }
 function release(){clear();checked=null;anchor=null}
 return {launchCity,rehearse,resolve,show,release,surroundings,soil,get current(){return live},get anchor(){return anchor}}
})()
