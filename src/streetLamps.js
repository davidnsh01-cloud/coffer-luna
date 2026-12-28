// Lighting a whole town with one lookup. The regular lamp spacing limits
// a surface to two significant sources. Positions stay in town space even
// when the camera passes from a globe to an individual pavement.
const StreetLamps=(()=>{
 const eye={value:new T.Matrix4()},power={value:0},bounds={value:new T.Vector4()}
 const pos=new T.Vector3(),dir=new T.Vector3(),world=new T.Matrix4()
 const inverseScale=new T.Matrix4()
 // View-space fragments are enlarged on the street. Return them to
 // unscaled district coordinates before sampling the light grid.
 function lampFrame(d,observer){
  const k=observer?1/StreetUnits.scale:1
  inverseScale.makeScale(k,k,k)
  // Intercity vehicle poses still use survey coordinates. Only the
  // view-to-lamp transform includes the inverse render scale.
  world.copy(d.root.matrix).invert()
  eye.value.multiplyMatrices(world,inverseScale).multiply((observer||cam).matrixWorld)
 }
 const enabled=new WeakSet()
 let grid,bodies,ids,count,cost,owner,geometry
 const lamps={value:null},traffic={value:null},on={value:0}
 const beam={value:new T.Vector4()},axis={value:new T.Vector4()}
 const profile=new Uint8Array(48),beamMask=new T.DataTexture(profile,48,1,T.RedFormat)
 beamMask.minFilter=beamMask.magFilter=T.LinearFilter
 profile.fill(255);beamMask.needsUpdate=true
 const positions={streetRain:Climate.props.storm,headlights:beam,beamAxis:axis,beamStop:{value:beamMask},lampEye:eye,lampPower:power,lampBounds:bounds,lampGrid:lamps}
 Object.assign(glassInputs,{lampGrid:lamps,lampBounds:bounds,lampEye:eye,lampPower:power})
 function table(w,h){
  const tex=new T.DataTexture(new Float32Array(w*h*4),w,h,T.RGBAFormat,T.FloatType)
  tex.magFilter=tex.minFilter=T.NearestFilter;tex.generateMipmaps=false
  tex.needsUpdate=true
  return tex
 }
 function assign(d,fx){
  const n=handheld?96:176,slots=handheld?4:8
  const points=fx.lampLocalPts.concat(d.pathLights||[])
  const paths=d.pathLights
  fx.pathCount=paths?.length||0
  if(!grid){
   grid=lamps.value=table(n,2*n)
   bodies=traffic.value=table(2*slots+1,260)
   ids=new Int16Array(n*n*2)
   count=new Uint8Array(260);cost=new Float32Array(260*slots)
  }
  const a=grid.image.data
  a.fill(8192);ids.fill(-1)
  let x=Infinity,z=Infinity,r=-Infinity,b=-Infinity
  for(const l of points){
   x=Math.min(x,l.x);z=Math.min(z,l.z);r=Math.max(r,l.x);b=Math.max(b,l.z)
  }
  x-=2;z-=2
  const pitch=Math.max(r+2-x,b+2-z)/n,reach=2+pitch*.71
  bounds.value.set(x,z,1/(n*pitch),1/(2*R))
  for(let i=0;i<points.length;i++){
   const l=points[i]
   for(let j=Math.max(0,Math.floor((l.z-z-reach)/pitch));j<=Math.min(n-1,Math.floor((l.z-z+reach)/pitch));j++){
    for(let k=Math.max(0,Math.floor((l.x-x-reach)/pitch));k<=Math.min(n-1,Math.floor((l.x-x+reach)/pitch));k++){
     const X=x+(k+.5)*pitch,Z=z+(j+.5)*pitch
     let o=(j*n+k)*4
     const delta=(l.x-X)**2+(l.z-Z)**2
     if(delta>reach*reach)continue
     if(delta<(a[o]-X)**2+(a[o+1]-Z)**2){
      a[o+2]=a[o];a[o+3]=a[o+1];ids[o/2+1]=ids[o/2]
     }else{
      o+=2
      if(delta>=(a[o]-X)**2+(a[o+1]-Z)**2)continue
     }
     ids[o/2]=i;a[o]=l.x;a[o+1]=l.z
    }
   }
  }
  // The second half records the actual emitter elevation, including a
  // lamp at the end of a sloping street or on a riverside pier.
  for(let i=0;i<ids.length;i++)if(ids[i]>=0){
   const j=ids[i],offset=4*n*n+i*2
   a[offset]=points[j].y
   a[offset+1]=j>=fx.lampLocalPts.length?1:0
  }
  grid.needsUpdate=true
  geometry={slots,x,z,pitch,n,points,paths,street:fx.lampLocalPts.length}
  owner=fx
 }
 // Keep existing steering, wind, facade and glazing shader edits intact.
 // Both Lambert and Standard supply the surface normal and position in
 // view space after wheel rotations, batching and skeletal poses.
 function lit(material,roadbed=false){
  if(!material||enabled.has(material)||(!material.isMeshLambertMaterial&&!material.isMeshStandardMaterial&&!material.isMeshPhongMaterial))return material
  enabled.add(material)
  const before=material.onBeforeCompile,program=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>program+'|avenue-5'+(roadbed?'-terrain':'')
  material.onBeforeCompile=function(sh,r){
   before.call(this,sh,r)
   Object.assign(sh.uniforms,positions,NightField.uniforms)
   sh.fragmentShader=`uniform mat4 lampEye;
   uniform float lampPower;
   uniform vec4 streetRain;
   uniform vec4 headlights,beamAxis;
   uniform sampler2D beamStop;
   uniform vec4 lampBounds;
   uniform sampler2D lampGrid;
    ${NightField.shader}
    vec3 lampBounce(vec3 point,vec3 norm,vec2 at,vec2 info,vec3 viewDirection){
     vec2 reach=at-point.xz;
     float radius=dot(reach,reach);
     if(radius>2.72)return vec3(0.);
     float down=info.x-point.y;
     vec3 offset=vec3(reach.x,down,reach.y);
     float d2=dot(offset,offset);
     vec3 L=offset*inversesqrt(max(.0001,d2));
     float spread=.077+.923*smoothstep(-.147,.41,L.y);
     float cover=1.-smoothstep(.476,2.55,d2);
     float front=.036+.979*max(0.,dot(norm,L));
     float ambient=.132*(1.-max(0.,norm.y))*(1.-smoothstep(.0,.452,-down));
     float spec=pow(max(0.,dot(norm,normalize(L+viewDirection))),19.)*.113;
     float light=(front*spread+ambient+spec)*cover*.43/(.109+d2);
     if(info.y>.5)light*=.628*(1.-smoothstep(.38,1.46,d2));
     vec3 warm=mix(vec3(1.,.468,.211),vec3(1.,.779,.478),1.-smoothstep(.0,1.,d2));
     return warm*light;
    }
    vec3 wetLight(vec3 point,vec3 n,vec3 viewer,vec2 at,vec2 info,float ratio){
     vec3 r=vec3(at.x-point.x,info.x-point.y,at.y-point.z);
     float d2=dot(r,r);
     if(d2>6.47||d2<.012||n.y<.73)return vec3(0.);
     vec3 dir=r*inversesqrt(d2);
     vec3 h=normalize(dir+viewer);
     float width=dot(h,n);
     float sheen=pow(max(0.,width),mix(57.,282.,ratio));
     float fall=(1.-smoothstep(1.34,6.47,d2))/(1.+.67*d2);
     float halo=pow(max(0.,dot(reflect(-viewer,n),dir)),24.)*.053;
     return vec3(1.,.497,.188)*fall*(1.-info.y*.46)*((.16+ratio*.551)*sheen+halo);
    }
   `+sh.fragmentShader.replace('#include <opaque_fragment>',`
   if(headlights.w>.001){
    vec3 delta=(lampEye*vec4(-vViewPosition,1.)).xyz-headlights.xyz;
    float s=dot(delta.xz,beamAxis.xy)-${(.214*StreetUnits.car.body).toFixed(6)};
    if(s>0.&&s<5.){
     float across=dot(delta.xz,vec2(beamAxis.y,-beamAxis.x));
     float height=delta.y-s*beamAxis.z-across*beamAxis.w;
     float range=texture2D(beamStop,vec2(.5+.55*across/(s+.18),.5)).r*5.;
     float aperture=.073+s*.408;
     float d=abs(abs(across)-${(.083*StreetUnits.car.body).toFixed(6)})/aperture;
     float falloff=1.-smoothstep(.18,1.,d);
     float cutoff=(1.-smoothstep(-.018,.084+s*.072,height))*smoothstep(-.146-s*.42,-.043,height);
     float stop=1.-smoothstep(range-.02,range+.19,s);
     vec3 n=normalize(mat3(lampEye)*normal);
     vec3 toSource=normalize(vec3(-delta.x,-delta.y+.034,-delta.z));
     float dotL=max(0.,dot(n,toSource));
     float intensity=stop*cutoff*falloff*headlights.w*smoothstep(.0,.164,s)*(1.-smoothstep(2.17,5.,s));
     vec3 light=mix(vec3(1.,.68,.35),vec3(1.,.95,.83),1.-.5*d);
     outgoingLight+=light*(diffuseColor.rgb+vec3(.013))*(.54+dotL*1.56)*intensity*1.78/(.479+.385*s*s);
    }
   }
   if(lampPower>.001||extraLight>.001){
    vec3 point=(lampEye*vec4(-vViewPosition,1.)).xyz;
    vec2 uvLights=(point.xz-lampBounds.xy)*lampBounds.z;
    vec3 norm=normalize(mat3(lampEye)*normal);
    vec3 toViewer=normalize(mat3(lampEye)*vViewPosition);
    if(lampPower>.001&&all(greaterThan(uvLights,vec2(0.)))&&all(lessThan(uvLights,vec2(1.)))){
     uvLights.y*=.5;
     vec4 lights=texture2D(lampGrid,uvLights);
     vec4 levels=texture2D(lampGrid,uvLights+vec2(0.,.5));
     vec3 local=lampBounce(point,norm,lights.xy,levels.xy,toViewer)+lampBounce(point,norm,lights.zw,levels.zw,toViewer);
     outgoingLight+=lampPower*local*(diffuseColor.rgb+vec3(.014,.012,.009))*${roadbed?'.717':'1.'};
    }
    ${roadbed?`
    if(lampPower>.001&&streetRain.x>.02&&all(greaterThan(uvLights,vec2(0.)))&&uvLights.x<1.&&uvLights.y<.5){
     vec4 bulbs=texture2D(lampGrid,uvLights);
     vec4 heights=texture2D(lampGrid,uvLights+vec2(0.,.5));
     float filmQ=streetRain.x;
     outgoingLight+=lampPower*filmQ*(wetLight(point,norm,toViewer,bulbs.xy,heights.xy,filmQ)+wetLight(point,norm,toViewer,bulbs.zw,heights.zw,filmQ));
    }`:''}
    if(extraLight>.001)outgoingLight+=extraLight*streetRadiance(point,norm,toViewer,diffuseColor.rgb,${roadbed?'1.':'0.'});
   }
   #include <opaque_fragment>`)
  }
  material.needsUpdate=true
  return material
 }
 function cast(point,tx,tz,w,l,h,walking){
  const {x,z,n,pitch,slots,points}=geometry
  const col=Math.floor((point.x-x)/pitch),row=Math.floor((point.z-z)/pitch)
  if(col<0||row<0||col>=n||row>=n)return
  const off=2*(row*n+col),data=bodies.image.data
  for(let j=0;j<2;j++){
   const i=ids[off+j]
   if(i<0)break
   if(i>=geometry.street)continue
   const light=points[i],dx=point.x-light.x,dz=point.z-light.z,d2=dx*dx+dz*dz
   if(d2>2.68||Math.abs(point.y-light.y+.32)>.22)continue
   const first=i*slots
   let s=first+count[i]
   if(count[i]<slots)count[i]++
   else{
    s=first
    for(let k=first+1;k<first+slots;k++)if(cost[k]>cost[s])s=k
    if(d2>=cost[s])continue
   }
   cost[s]=d2
   const o=8*s+4*(i+1)
   data[o]=dx;data[o+1]=dz;data[o+2]=w;data[o+3]=l
   data[o+4]=tx;data[o+5]=tz;data[o+6]=h;data[o+7]=walking?1:0
  }
 }
 function animate(d,fx){
  const report=fx.lampMotion??={peds:0,cars:0,shadows:0}
  report.peds=report.cars=report.shadows=0
  if(!d.fleet)return
  count.fill(0);bodies.image.data.fill(0)
  for(const p of d.fleet.people)if(p.visible&&p.v&&!p.sit){
   cast(p.v,0,1,.032,.037,.148,true);report.peds++
  }
  const trip=StreetPlay.state
  if(trip?.ready&&trip.d===d&&trip.car){
   const c=trip.drawCar||trip.car
   cast(pos.set(c.x,c.y??trip.chassis.y,c.z),Math.sin(c.yaw),Math.cos(c.yaw),StreetUnits.car.w*.5,StreetUnits.car.l*.49,.202*StreetUnits.car.body,false);report.cars++
  }
  for(const v of d.fleet.vehicles){
   const a=v.pose||v.visitPose
   if(!a?.local||v.parked)continue
   cast(a.local,Math.sin(a.yaw),Math.cos(a.yaw),v.w*.493,v.l*.49,Math.min(.238,v.h+.034),false)
   report.cars++
  }
  for(const v of worldVehicles)if(v.pose){
   pos.copy(v.pose).applyMatrix4(world)
   if(Math.abs(pos.x)+Math.abs(pos.z)>160||Math.abs(pos.y)>2)continue
   dir.copy(v.pose.f).transformDirection(world)
   cast(pos,dir.x,dir.z,v.w*.493,v.l*.49,v.h+.032,false);report.cars++
  }
  for(let i=0;i<fx.lampLocalPts.length;i++)if(count[i]){
   const o=i*(geometry.slots*2+1)*4,p=fx.lampLocalPts[i],a=bodies.image.data
   a[o]=p.x;a[o+1]=p.z;a[o+2]=count[i]
   report.shadows+=count[i]
  }
  on.value=report.shadows?1:0
  if(on.value)bodies.needsUpdate=true
 }
 function update(d,strength,z){
  const fx=d?._fx
  power.value=on.value=0
  const trip=StreetPlay.state,observer=StreetPlay.eye()
  beam.value.w=0
  const headlight=Math.max(strength,trip?.roof||0)
  if(observer&&trip.ready&&trip.driving&&trip.d===d&&headlight>.002){
   const c=trip.drawCar||trip.car,district=trip.district
   const f=c===trip.car?trip.chassis:c,sn=Math.sin(c.yaw),cs=Math.cos(c.yaw)
   beam.value.set(c.x,f.y+StreetUnits.car.body*(.091+.214*Math.sin(f.pitch)),c.z,headlight)
   axis.value.set(sn,cs,Math.tan(f.pitch)-.012,Math.tan(f.roll))
   // Occlusion fan in local space. Lamps light a facade but stop behind
   // it. Reuse the collision grid and skip work while parked.
   const prev=trip.beamAt
   if(!prev||Math.abs(prev.x-c.x)+Math.abs(prev.z-c.z)+Math.abs(prev.yaw-c.yaw)>.012){
    for(let i=0;i<profile.length;i++){
     const dir=((i+.5)/profile.length-.5)/.55
     let t=.066
     for(;t<5;t+=.092){
      const a=(t+.18)*dir
      if(district.walls(c.x+(t+.214*StreetUnits.car.body)*sn+a*cs,c.z+(t+.214*StreetUnits.car.body)*cs-a*sn,.047))break
     }
     profile[i]=Math.min(255,Math.ceil((t+.065)*51))
    }
    beamMask.needsUpdate=true;trip.beamAt={...c}
   }
   lampFrame(d,observer)
  }
  NightField.update(d,fx?.group.visible?fx:null,strength,z,trip)
  if(fx&&strength>.002&&z>=185&&!beam.value.w)lampFrame(d,observer)
  if(!fx?.group.visible||!(fx.lampLocalPts.length||d.pathLights?.length)||z<205||strength<=.002)return
  if(owner!==fx||geometry.paths!==d.pathLights)assign(d,fx)
  power.value=strength*smooth(205,547,z)
  if(z>(handheld?674:402))animate(d,fx)
 }
 function drop(fx){
  NightField.drop(fx)
  if(owner===fx){owner=geometry=null;power.value=on.value=0}
 }
 // Soft silhouette in just the pool of the lamp that casts it. Cars are
 // oriented boxes, people have rounded shoulders and a shorter footprint.
 function shade(sh,fx){
  const slots=handheld?4:8
  Object.assign(sh.uniforms,{lampCasters:traffic,lampCasting:on})
  sh.vertexShader='varying vec3 poolSpot;\n'+sh.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   poolSpot=vec3((instanceMatrix*vec4(position,1.)).xz,(float(gl_InstanceID)+.5)/260.);
  `)
  sh.fragmentShader=`varying vec3 poolSpot;
   uniform sampler2D lampCasters;
   uniform float lampCasting;
   vec4 recordAt(float col){
    return texture2D(lampCasters,vec2((col+.5)/${slots*2+1}.0,poolSpot.z));
   }
   float occultation(){
    vec4 info=recordAt(0.);
    vec2 ground=poolSpot.xy-info.xy;
    float light=1.;
    for(int k=0;k<${slots};k++){
     if(float(k)>=info.z)break;
     vec4 shape=recordAt(1.+float(k)*2.);
     vec4 axis=recordAt(2.+float(k)*2.);
     float along=clamp(dot(ground,shape.xy)/max(.00001,dot(shape.xy,shape.xy)),1.,.441/max(.117,.441-axis.z));
     vec2 foot=ground/along-shape.xy;
     vec2 offset=vec2(dot(foot,axis.yx*vec2(1.,-1.)),dot(foot,axis.xy));
     float roundEdge=mix(.029,.033,axis.w);
     vec2 s=abs(offset)-shape.zw+roundEdge;
     float dist=length(max(s,vec2(0.)))+min(max(s.x,s.y),0.)-roundEdge;
     float penumbra=.014+.027*(along-1.)+.015*dot(shape.xy,shape.xy);
     light=min(light,.174+.826*smoothstep(-penumbra,penumbra,dist));
    }
    return light;
   }
  `+sh.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   if(lampCasting>.5)diffuseColor.a*=occultation();
  `)
  fx.casterUniform=sh.uniforms.lampCasting
 }
 function pause(){power.value=beam.value.w=on.value=0;NightField.disable()}
 return {update,lit,shade,drop,pause,project:lampFrame}
})()
