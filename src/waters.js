// The ocean triangle and the final river section agree on a dimensionless
// cross-channel distance. No second surface is drawn out at sea.
const WaterSkin=(()=>{
 function weather(sh){
  Object.assign(sh.uniforms,SurfaceKit.envUniforms,{rainWater:Climate.props.storm,breezeWater:Climate.props.treeWind})
 }
 const library=SurfaceKit.envCode+`
uniform vec4 rainWater,breezeWater;
vec2 waterXY(vec3 n) {
 return vec2(atan(n.z,n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.1415926+.5)*vec2(130.,65.);
}
// Short ripples are continuous in world space across municipal seams.
// The same sample at either end of a river belongs to the same wave.
vec3 freshWater(vec3 n,float shore,float salt,float pond,vec3 hit) {
 vec2 uv=waterXY(n);
 float t=tide;
 vec3 bed=texture2D(crags,uv*4.).rgb;
 vec3 surface1=texture2D(crags,uv*vec2(9.,19.)+bed.rg*.067+vec2(.009,.013)*t).rgb;
 vec3 surface2=texture2D(crags,uv*vec2(16.,42.)+surface1.rg*.017-vec2(.004,.019)*t).rgb;
 float glitter=smoothstep(.63,.85,surface1.g*.42+surface2.g*.58);
 float shallow=smoothstep(.19,1.05,shore+.16*(bed.r-.46));
 float pool=clamp((bed.g-.5)*.47+.16*surface1.r,0.,1.);
 vec3 clear=mix(vec3(.014,.193,.255),vec3(.012,.118,.189),pond);
 vec3 shelf=mix(vec3(.081,.469,.422),vec3(.091,.516,.448),pond);
 vec3 water=mix(clear,shelf,shallow*.91+pool);
 water=mix(water,vec3(.021,.502,.545)+shallow*vec3(.066,.098,.047),salt*.80);
 water*=.89+.17*bed.r+.097*surface1.g+.04*surface2.g;
 // Wind roughens two crossing wave trains. Use a radial frame so
 // specular reflections travel with the observer at any latitude.
 vec3 eye=cameraPosition-hit;
 float distanceW=length(eye);
 eye/=max(.0001,distanceW);
 float close=1.-smoothstep(6.,81.,distanceW);
 float gust=breezeWater.z;
 float storm=rainWater.z;
 vec3 east=normalize(vec3(-n.z,0.,n.x)+vec3(.000001));
 vec3 north=cross(n,east);
 vec2 slope=surface1.rg+surface2.gr-vec2(1.);
 float caustic=.0,crest=.0;
 if(close>.003){
  vec2 current=breezeWater.xy*.162+vec2(.042,.011);
  vec2 fineUV=uv*vec2(127.,235.)+t*current;
  vec3 grain=texture2D(crags,fineUV+slope*.141).rgb;
  vec3 wind=texture2D(crags,(fineUV.yx+vec2(.1,-.031)*t)*vec2(.787,1.551)).rgb;
  slope+=close*(grain.rg+wind.gr-vec2(1.))*(.39+.46*gust+.32*rainWater.y);
  // Break the flat near shore into crossing capillary waves. Phases
  // live on the globe rather than in a city UV patch. Fade frequencies
  // near grazing incidence, before they become narrower than a pixel.
  float nearEye=(1.-smoothstep(1.7,12.,distanceW))*smoothstep(.028,.19,abs(dot(eye,n)));
  if(nearEye>.001){
   vec3 phase=vec3(dot(n,vec3(.88,.39,.29)),dot(n,vec3(-.47,.81,.36)),dot(n,vec3(-.29,-.39,.87)));
   vec3 wave=sin(phase*vec3(123000.,204000.,303000.)+t*vec3(2.33,-3.14,4.11)+grain.rgb*2.07);
   vec2 ripple=wave.xy+.41*vec2(wave.z,-wave.z);
   slope+=nearEye*ripple*(.36+.44*gust);
   crest=nearEye*pow(max(0.,dot(wave,vec3(.46,.29,.25))),4.);
  }
  float film=abs(grain.r-.5+.17*(wind.b-.45));
  caustic=(1.-smoothstep(.006,.051,film))*close*shallow*shallow*(.24+.58*wind.g);
 }
 slope*=mix(.131,.082,pond)*(.617+.673*gust);
 vec3 normalL=normalize(n+east*slope.x+north*slope.y);
 vec3 bounce=reflect(-eye,normalL);
 float glint=pow(max(0.,dot(n,lightSpot)),70.);
 float foam=smoothstep(.76,.988,shore)*smoothstep(.44,.85,.66*surface2.r+.34*bed.r);
 float daylight=smoothstep(-.174,.192,dot(n,solarRay));
 float rimSun=1.-smoothstep(.07,.491,abs(dot(n,solarRay)));
 float h=clamp(dot(n,bounce),0.,1.);
 vec3 horizon=mix(vec3(.611,.816,.911),vec3(.958,.647,.364),rimSun*pow(max(0.,dot(solarRay,bounce)),3.));
 vec3 sky=mix(horizon,vec3(.084,.318,.623),smoothstep(.046,.76,h));
 sky=mix(sky,vec3(.368,.46,.519),.817*storm);
 float fresnel=.042+.958*pow(1.-clamp(abs(dot(eye,normalL)),0.,1.),4.);
 vec3 mirror=panorama(mat3(viewMatrix)*bounce,mat3(viewMatrix)*n,sky,1.-daylight);
 float sunW=pow(max(dot(bounce,solarRay),0.),mix(224.,88.,gust));
 float sparkle=(1.-storm)*sunW*(1.3+1.8*surface1.b)*daylight;
 water+=vec3(.31,.66,.59)*foam*(.18+.28*surface1.b)+vec3(.116,.231,.162)*caustic;
 water*=mix(1.,.767,storm);
 water+=vec3(.17,.29,.32)*crest;
 water=mix(water,mirror,clamp(fresnel*.846+(.14+.12*pond)*(1.-shallow),0.,.91));
 water+=vec3(.46,.72,.76)*(glitter*(.129+.427*glint)+glint*(.026+.079*surface1.g));
 water+=vec3(1.,.856,.628)*sparkle+vec3(.029,.056,.082)*pow(max(0.,dot(bounce,-solarRay)),97.)*(1.-daylight);
 return water;
}`
 // d is the actual animated wet sand boundary used by the surf. Keep
 // every seaward pixel untouched. Within the beach, let the incoming
 // breakers take over the colour and motion of the widening shallows.
 const atSea=`
 if(d<.006 && abs(alt)<1.85){
   float reach=max(0.,-zone-1.);
   float tideLine=reach/max(.001,reach-d);
   float spread=smoothstep(.18,1.,tideLine);
   float side=abs(alt+(.092*(curl.g-.5)+.12*(seaNoise.g-.5))*spread);
   float u=side/(1.+.36*spread+.13*smoothstep(.64,1.,tideLine));
   float apron=1.-smoothstep(.91,1.066,u);
   vec3 inlet=freshWater(normalW,u,1.,0.,loc);
   float surge=smoothstep(.16,.985,tideLine);
   vec3 breakers=mix(water,vec3(.72,.96,.89),smoothstep(.72,1.,u)*curl.r*.42);
   vec3 sandbar=mix(inlet,breakers,surge);
   // Replace the sand fraction, including the narrow anti-aliased line.
   // At the moving waterline the centre of the mouth is already pure surf.
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(sandbar,water,smoothstep(-.006,.0,d)),apron);
 }`
 const atLake=`
 float grain=.037*(d.r-.5)+.057*(b.g-.5);
 float rim=distWater+grain;
 float bank=1.-smoothstep(1.019,1.156,rim);
 float wet=1.-smoothstep(.97,1.004,rim);
 lakeMask=wet;
 // Terrain textures use unscaled coordinates. The camera and reflection
 // ray must both be in the scaled scene, including during a street visit.
 vec3 lake=freshWater(upDir,rim,0.,1.,wPos*basinScale);
 float pebbles=smoothstep(.67,.95,d.b)*smoothstep(.92,.985,distWater);
 vec3 gravel=mix(vec3(.155,.236,.078),vec3(.57,.464,.244),smoothstep(.24,.8,b.g+.30*cos(angle*3.+phase)));
 gravel=mix(gravel,vec3(.57,.52,.33),pebbles*.6);
 gravel*=.72+.26*d.r+.17*d.b;
 lake+=vec3(.04,.095,.076)*smoothstep(.913,.99,rim);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(gravel,lake,wet),bank);
 totalEmissiveRadiance=mix(totalEmissiveRadiance,lake*(.036+.115*(1.-sandNight)),wet);`
 // Refit the final bend after the road-aware search. It can arrive at
 // the beach nearly parallel to the beach, even with a good last point.
 function approach(d,lots,roads){
  const c=d.c,j=c.near.indexOf(c.down),p=d.waterLine
  const a=d.poly[j],b=d.poly[(j+1)%d.poly.length],end=p[48]
  const inward=V(a.z-b.z,0,b.x-a.x).normalize()
  if(inward.dot(end)>0)inward.negate()
  const k=37,first=p[k],fwd=first.clone().sub(p[k-1]).normalize()
  const dist=first.distanceTo(end)
  const edgeLimit=channelRadius(c.river,48)*1.26
  let best,score=Infinity
  for(const lead of [.51,.37,.26,.16]){
   const q=first.clone().addScaledVector(fwd,dist*.31)
   const toe=end.clone().addScaledVector(inward,Math.min(dist*.69,Math.max(lead*dist,1.25)))
   const next=[first]
   let cost=0,dir=fwd
   for(let n=1;n<=48-k;n++){
    const t=n/(48-k),mid=mix(q,toe,t)
    const v=mix(mix(mix(first,q,t),mid,t),mix(mid,mix(toe,end,t),t),t)
    if(n<48-k){
     const h=V().subVectors(v,end).dot(inward)
     const reach=Math.min(edgeLimit,(48-k-n)*dist/10)
     if(h<reach)v.addScaledVector(inward,(reach-h)*smooth(0,.52,t))
     if(!insideLot({cell:d.poly},v))cost+=400
     for(const lot of lots)cost+=33*Math.max(0,d.step*.66+1.7-v.distanceTo(lot.v))**2
     for(const e of roads){
      const gap=segPointDist(e.u.x,e.u.z,e.v.x,e.v.z,v.x,v.z)
      if(gap>3.2)continue
      const tangent=v.clone().sub(next.at(-1)).normalize()
      cost+=(3.2-gap)*(1+4*(e.x*tangent.x+e.z*tangent.z)**2)
     }
    }
    const now=v.clone().sub(next.at(-1)).normalize()
    cost+=3*(1-dir.dot(now))**2
    dir=now
    next.push(v)
   }
   cost+=10*(1+dir.dot(inward))
   if(cost<score){score=cost;best=next}
  }
  for(let i=k+1;i<48;i++)p[i]=d.channel[i]=best[i-k]
 }
 function open(c,width=channelRadius(c.river,48)){
  const ocean=c.down,j=ocean.near.indexOf(c)
  const a=ocean.pts[j],b=ocean.pts[(j+1)%ocean.pts.length]
  const half=.5*R*a.distanceTo(b)/width
  const v=ocean.first+j*3,relief=globe.geometry.attributes.uplift
  if(Math.abs(relief.getX(v+2)-half)<1e-5)return
  relief.setX(v,0);relief.setX(v+1,-half);relief.setX(v+2,half)
  relief.addUpdateRange?.(v,3)
  relief.needsUpdate=true
 }
 function stream(d){
  const {source,mouth}=d.c.river,points=d.waterLine
  if(mouth)open(d.c,d.channelWidths[48])
  const P=[],C=[],uv=[]
  const W=1.147
  // Overlap only the existing wet sand lip and the spherical projection error.
  const dirs=points.map((v,i)=>points[Math.min(i+1,48)].clone().sub(points[Math.max(i-1,0)]).normalize())
  const nodes=points.map((v,i)=>{
   const t=dirs[i],side=V(-t.z,0,t.x)
   const coast=i===48&&mouth
   const join=i===0&&!source||i===48
   const w=d.channelWidths[i]
   if(!join)return {v,side,w,t}
   const seam=i===0?d.riverStart:d.riverEnd
   const other=i===0?cells[d.c.river.previous]:d.c.down
   const j=d.c.near.indexOf(other)
   const tangent=V().subVectors(d.c.pts[j],d.c.pts[(j+1)%d.c.pts.length]).normalize()
   const f=V(tangent.dot(d.c.east),tangent.dot(d.c.v),tangent.dot(d.c.south))
   if(f.dot(side)<0)f.negate()
   const q=seam.clone().multiplyScalar(R+.103)
   const p=V(q.dot(d.c.east),q.dot(d.c.v)-R,q.dot(d.c.south))
   return {v:p,side:f,w,t,coast,join}
  })
  // Interpolate bank distance across the channel, including the spring.
  const bank=[-W,-.70,0,.70,W]
  // The last strip overlaps the sea by less than half a unit. Fade only
  // after the .24 sand lip, by physical distance, independent of mesh density.
  const lip=nodes[48],outward=V(lip.side.z,0,-lip.side.x).normalize()
  if(outward.dot(lip.v)<0)outward.negate()
  let prev
  function add(p,x,salt){
   const reach=salt>0?outward.x*(p.x-lip.v.x)+outward.z*(p.z-lip.v.z):-1
   P.push(...p.toArray());C.push(1,1,1,1);uv.push(x,salt,reach)
  }
  for(const [i,{v,side,w,t,coast,join}] of nodes.entries()){
   const row=bank.map(x=>{
    const q=v.clone().addScaledVector(side,w*x)
    if(coast){
     q.addScaledVector(outward,.46)
     q.y=surface(q,.031).y
    }
    return join?q:surface(q,.028)
   })
   const sal=k=>mouth?smooth(42,48,k):0
   if(prev)for(let k=0;k<4;k++){
    add(prev[k],bank[k],sal(i-1));add(prev[k+1],bank[k+1],sal(i-1));add(row[k],bank[k],sal(i))
    add(row[k],bank[k],sal(i));add(prev[k+1],bank[k+1],sal(i-1));add(row[k+1],bank[k+1],sal(i))
   }
   prev=row
  }
  if(source){
   const {v,side,w,t}=nodes[0]
   function point(i,r){
    const a=pi*i/32
    const size=w*(1+.053*Math.sin(a*5)*Math.sin(a))
    return surface(v.clone().addScaledVector(side,-size*r*Math.cos(a)).addScaledVector(t,-size*r*Math.sin(a)),.028)
   }
   for(let i=0;i<32;i++){
    const a=point(i,.7),b=point(i+1,.7),u=point(i,W),z=point(i+1,W)
    add(surface(v,.028),0,0);add(a,.7,0);add(b,.7,0)
    add(a,.7,0);add(u,W,0);add(z,W,0)
    add(a,.7,0);add(z,W,0);add(b,.7,0)
   }
  }
  const m=d.mouth=mesh(d.root,P,[])
  m.geometry.setAttribute('color',new T.Float32BufferAttribute(C,4))
  m.geometry.setAttribute('flowUV',new T.Float32BufferAttribute(uv,3))
  const mat=m.material
  mat.transparent=true;mat.depthWrite=false;m.renderOrder=-3;mat.polygonOffset=true
  mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-1;mat.forceSinglePass=true
  // Under the desktop reflection pass only, leave the RGB blend at
  // SrcAlpha but attenuate the destination mask by the river coverage.
  mat.blendSrcAlpha=T.ZeroFactor;mat.blendDstAlpha=T.OneMinusSrcAlphaFactor
  mat.customProgramCacheKey=()=>'selene_river_tide_4'
  mat.onBeforeCompile=sh=>{
   weather(sh)
   Object.assign(sh.uniforms,{tide,lightSpot,crags:{value:cragMap},solarRay:{value:solarRay}})
   sh.vertexShader='attribute vec3 flowUV; varying vec3 banks; varying vec3 riverWorld;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
#include <begin_vertex>
banks=flowUV;
riverWorld=(modelMatrix*vec4(position,1.)).xyz;`)
   sh.fragmentShader='varying vec3 riverWorld; varying vec3 banks; uniform sampler2D crags; uniform float tide; uniform vec3 solarRay,lightSpot;\n'+library+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec3 n=normalize(riverWorld);
vec2 loc=waterXY(n);
vec3 gravel=texture2D(crags,loc*7.).rgb;
vec3 small=texture2D(crags,loc*23.).rgb;
float salt=banks.y;
float u=abs(banks.x)+((gravel.g-.5)*.083+(small.r-.5)*.041)*(1.-salt);
float edge=smoothstep(.963,1.012,u);
vec3 water=freshWater(n,u,salt,0.,riverWorld);
vec3 silt=mix(vec3(.139,.174,.061),vec3(.466,.383,.18),smoothstep(.35,.82,gravel.r));
silt=mix(silt,vec3(.76,.642,.38),salt);
silt*=.84+.18*small.g+.22*small.b;
water=mix(water,silt,edge*(1.-salt));
vec3 coast=mix(vec3(.039,.071,.145),vec3(1.),smoothstep(-.19,.32,dot(n,solarRay)));
diffuseColor.rgb=water*coast;
diffuseColor.a*=(1.-smoothstep(.258,.444,banks.z))*(1.-smoothstep(mix(1.012,.91,salt),mix(1.14,1.066,salt),u));`)
  }
 }
 // Repeat the same dune fringe on the rural skirt and the town soil.
 // A change of tessellation or mesh must not leave a straight seam.
 // Interpolate distance before the easing curve. The two meshes do not
 // subdivide their common edge at the same intervals.
 function shoreGap(distance){return Math.min(0,distance-64)}
 function beach(shore){
  return `
 if(${shore}<-57.){
  float depth=1.-smoothstep(.86,6.82,${shore}+64.);
  float coarse=texture2D(crags,detailUV*.036).r;
  float scatter=clamp(depth+(.54*(coarse-.53)+.27*(gB-.5)+.11*(grain-.5))*smoothstep(.0,.27,depth),0.,1.);
  float cover=smoothstep(.025,.76,scatter);
  vec3 dune=mix(vec3(.38,.384,.14),vec3(.784,.626,.358),smoothstep(.12,.55,scatter));
  vec3 solar=mix(vec3(.039,.071,.145),vec3(1.),smoothstep(-.19,.32,dot(normalize(wPos),solarRay)));
  vec3 beachColor=mix(dune,vec3(.94,.77,.48),smoothstep(.64,1.,depth));
  beachColor*=.84+.17*gA+.088*grain+.053*coarse;
  outgoingLight=mix(outgoingLight,solar*beachColor,cover);
 }
 #include <opaque_fragment>`
 }
 function dunes(tile,streetUV,P){
  if(!tile.c.near.some(c=>c.r<0))return
  for(let j=0;j<P.length;j+=9){
   if(streetUV[j+2]!==0)continue
   let ground=true
   for(let i=j;i<j+9;i+=3){
    const h=P[i+1]-.075+(P[i]*P[i]+P[i+2]*P[i+2])/(2*R)
    if(Math.abs(h)>.001){ground=false;break}
   }
   if(ground)for(let i=j;i<j+9;i+=3)streetUV[i+2]=shoreGap(tile.beachGap(P[i],P[i+2]))
  }
 }
 function fringe(d,plant){
  const lake=d.lake,points=d.waterLine
  if(!lake&&!points)return
  const bushes=d.lots.filter(l=>l.k)
  const seed=d.c.i
  let order=0
  function patch(pt,tx,tz,r){
   const n=++order,roll=i=>stoneHash(seed,n*13+i,375)
   const h=roll(1)
   for(let i=0;i<(handheld?4:7);i++){
    const u=(roll(i+3)-.5)*r*6.6,v=(roll(i+13)-.16)*r*2.31
    const x=pt.x+tx*u-tz*v,z=pt.z+tz*u+tx*v
    const size=r*(i?.32+.55*roll(i+12):1)
    const p={x,z}
    if(!insideLot({cell:d.poly},p)||!d.clearSpace(x,z,size+.015))continue
    if(bushes.some(b=>{const q=b._spot||b.v;return Math.abs(x-q.x)<d.step*.37+size&&Math.abs(z-q.z)<d.step*.37+size}))continue
    if(d.beachGap(x,z)<.48)continue
    const kind=i?i===3?'gold':i===2&&h<.54?'stone':h>.35?'rush':'grass':h<.48?'stone':h>.9?'juniper':'rush'
    plant(kind,x,z,size,6.28*roll(i+71),roll(i+39),'bank')
   }
  }
  if(lake){
   const {axis,center,rx,rz}=lake
   const steps=Math.min(30,Math.round(2.1*rx+5))
   for(let i=0;i<steps;i++){
    const a=tau*(i+.26*stoneHash(i,seed,70))/steps,x=rx*Math.sin(a),z=rz*Math.cos(a)
    const v=V(x*axis.x-z*axis.z,0,z*axis.x+x*axis.z)
    const scale=lake.distance(center.x+v.x,center.z+v.z)
    const p=center.clone().addScaledVector(v,(1.122+.41/(.72*rz))/scale)
    const t=v.clone().normalize()
    patch(p,t.z,-t.x,.172+.155*stoneHash(i,seed,74))
   }
  }
  if(points)for(let i=1;i<48;i++){
   for(const sign of [-1,1]){
    if(stoneHash(i,seed,46+sign)>.39)continue
    const f=points[i+1].clone().sub(points[i-1]).normalize()
    const r=.149+.18*stoneHash(i,seed,59+sign)
    const p=points[i].clone().addScaledVector(V(-f.z,0,f.x),sign*(d.channelWidths[i]+r+.157))
    patch(p,sign*f.x,sign*f.z,r)
   }
  }
 }
 // Draw the shoreline before the streets so the same bridge visibly
 // crosses it on both displays. Cache by immutable shape, not by town id.
 const outlines=new WeakMap()
 function minimap(d,ctx,scale){
  function fill(shape,trace){
   if(!shape)return
   let path=outlines.get(shape)
   if(!path){
    path=new Path2D()
    trace(path);path.closePath()
    outlines.set(shape,path)
   }
   ctx.fillStyle='#186184';ctx.fill(path)
   ctx.lineWidth=2.7/scale;ctx.strokeStyle='#55b4cc';ctx.stroke(path)
  }
  fill(d.lake,path=>{
   const lake=d.lake,{x,z}=lake.center
   for(let i=0;i<96;i++){
    const a=i*Math.PI/48,u=Math.cos(a),v=Math.sin(a)
    const r=1/lake.distance(x+u,z+v)
    path.lineTo(x+r*u,z+r*v)
   }
  })
  fill(d.waterSegments,path=>{
   const points=d.waterLine
   for(const s of [1,-1])for(let j=0;j<points.length;j++){
    const i=s>0?j:points.length-1-j
    const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)]
    const x=b.x-a.x,z=b.z-a.z,r=s*d.channelWidths[i]/(Math.hypot(x,z)||1)
    path.lineTo(points[i].x+r*z,points[i].z-r*x)
   }
  })
 }
 return {minimap,weather,dunes,shoreGap,beach,fringe,open,approach,stream,library,atLake,atSea}
})()
