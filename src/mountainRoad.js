// One district-space alignment for the excavation, lining, lighting, rain
// shelter and vehicle clearance. All distances include the spherical grade.
const MountainRoad=(()=>{
 function station(p,x,z){return (x-p.mid.x)*p.axis.x+(z-p.mid.z)*p.axis.z}
 function offset(p,x,z){return Math.abs((x-p.mid.x)*p.axis.z-(z-p.mid.z)*p.axis.x)}
 function point(p,s,r=0,h=0){
  const {mid,axis}=p
  return surface(V(mid.x+axis.x*s+axis.z*r,0,mid.z+axis.z*s-axis.x*r),StreetGrade.road+h)
 }
 function survey(d,candidate,geometry){
  const p={...candidate}
  p.axis=V(p.axis.x,0,p.axis.z).normalize()
  p.width=roadHalf(d.step,2)+.148
  p.rise=.254
  p.start=station(p,p.a.x,p.a.z)
  p.end=station(p,p.b.x,p.b.z)
  const terrain=groundSampler({range:{geometry}})
  // Intersect the curved crown with the triangles. A horizontal ray starts
  // a metre too high on the steep side of a long district tangent plane.
  function cover(t,r=0){
   const q=point(p,t,r,p.width+p.rise)
   return terrain(q.x,q.z)-q.y
  }
  if(cover(0)<.09)return null
  const ends=[]
  for(const side of [-1,1]){
   const limit=Math.min(p.half+3,(side<0?-p.start:p.end)-.12)
   let inner=0,outer=0
   for(let i=1;i<=64;i++){
    outer=limit*i/64
    if(cover(outer*side)<0)break
    inner=outer
   }
   if(inner===outer)return null
   for(let i=0;i<12;i++){
    const t=(inner+outer)*.5
    if(cover(t*side)<0)outer=t
    else inner=t
   }
   ends.push(side*(outer+inner)*.5)
  }
  if(ends[1]-ends[0]<p.width*3)return null
  p.mouths=ends.map(t=>point(p,t,0,p.width+p.rise))
  p.lo=Math.max(p.start+.04,ends[0]-.32)
  p.hi=Math.min(p.end-.04,ends[1]+.32)
  p.pitch=(p.hi-p.lo)/Math.max(2,Math.round((p.hi-p.lo)/1.24))
  // A bridge ramp or another tunnel portal cannot occupy this bore.
  for(let t=p.lo;t<=p.hi+.01;t+=.25){
   const q=point(p,t)
   if(d.lake&&waterGap(d,q.x,q.z)<p.width+2.8)return null
  }
  return p
 }
 // One long triangle can span a hairpin even when every terrain vertex
 // clears the road. Compute local cuts only for the contributing summits,
 // leaving the neighbouring tunnel and the rest of the ridge intact.
 function approaches(d,p,geometry){
  const soil=groundSampler({range:{geometry}}),cuts=new Map(),face={}
  const v=geometry.attributes.position.array,cols=geometry.userData.edgeSamples
  const count=v.length/3,fan=count/d.poly.length
  function keep(i,h){
   cuts.set(i,Math.min(h,cuts.get(i)??Infinity))
   // Adjacent terrain fans use duplicate positions along their seam.
   const col=i%(cols+1)
   if(col===0||col===cols){
    const j=(i+(col===0?cols-fan:fan-cols)+count)%count
    cuts.set(j,Math.min(h,cuts.get(j)??Infinity))
   }
  }
  function sample(x,z){
   if(cleared(p,x,z))return
   const diff=soil(x,z,-Infinity,face)-surface({x,z},StreetGrade.road-.0012).y
   if(diff<=0)return
   const trio=[[face.a,1-face.s-face.t],[face.b,face.s],[face.c,face.t]]
   let support=0
   for(const q of trio){
    const i=q[0],h=v[i+1]-.075+(v[i]**2+v[i+2]**2)/(2*R)
    q.push(h)
    if(h>0)support+=h*q[1]
   }
   const fraction=Math.max(0,1-(diff+.009)/Math.max(.00001,support))
   for(const [i,weight,h] of trio)if(h>0&&weight>.0001)keep(i/3,h*fraction)
  }
  const shoulder=roadHalf(d.step,2)+.042
  for(const path of d.exits)if(path)for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   if(a===p.a&&b===p.b||segPointDist(a.x,a.z,b.x,b.z,p.mid.x,p.mid.z)>38)continue
   const len=a.distanceTo(b)
   if(len<.0001)continue
   const u=(b.x-a.x)/len,v=(b.z-a.z)/len,n=Math.ceil(len/.098)
   for(let j=0;j<=n;j++)for(const r of [-shoulder,-.16,0,.16,shoulder])
    sample(a.x+u*len*j/n+v*r,a.z+v*len*j/n-u*r)
  }
  return cuts
 }
 function cleared(p,x,z,pad=0){
  if(!p||offset(p,x,z)>p.width+.08+pad)return false
  const t=station(p,x,z)
  return t>=p.start-pad&&t<=p.end+pad
 }
 function wall(p,x,z,r){
  if(!p)return false
  const t=station(p,x,z)
  if(t<p.lo-r||t>p.hi+r){
   if(t<p.start-r||t>p.end+r)return false
   const side=(x-p.mid.x)*p.axis.z-(z-p.mid.z)*p.axis.x
   return p.wings.some(q=>t>q.start-r&&t<q.end+r&&q.side*side>p.width+.006-r&&q.side*side<p.width+.07+r)
  }
  const a=offset(p,x,z)
  return a>p.width-.018-r&&a<p.width+(t<p.lo+.27||t>p.hi-.27?.112:.049)+r
 }
 // Collision rectangles share the inner surface, portal thickness and wings
 // of wall(). Bumpers can hit the end face as well as the long side.
 function colliders(p){
  const boxes=[],{x:ux,z:uz}=p.axis
  function part(side,start,end,inner,outer){
   const t=(start+end)*.5,q=side*(p.width+(inner+outer)*.5)
   const w=(outer-inner)*.5,h=(end-start)*.5
   boxes.push({x:p.mid.x+ux*t+uz*q,z:p.mid.z+uz*t-ux*q,ux,uz,w,h,r:Math.hypot(w,h)})
  }
  for(const side of [-1,1]){
   part(side,p.lo,p.hi,-.018,.049)
   part(side,p.lo,p.lo+.27,.049,.112)
   part(side,p.hi-.27,p.hi,.049,.112)
  }
  for(const q of p.wings||[])part(q.side,q.start,q.end,.006,.07)
  return boxes
 }
 function shelter(p,x,z){
  if(!p||offset(p,x,z)>p.width)return 0
  const t=station(p,x,z)
  return smooth(-.08,.41,Math.min(t-p.lo,p.hi-t))
 }
 // Compose with the snow, terrain and headlamp variants. Do not reuse a
 // shader compiled for a different climate or for a different surface.
 function weather(u,p){
  if(p){
   u.tubeAxis.value.set(p.mid.x,p.mid.z,p.axis.x,p.axis.z)
   u.tubeBounds.value.set(p.lo,p.hi,p.width)
  }else u.tubeBounds.value.z=0
 }
 function bind(mat,p,mode){
  const before=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'|mountain-3-'+mode
  mat.onBeforeCompile=function(sh,r){
   before.call(this,sh,r)
   sh.uniforms.tunnelLine={value:p?new T.Vector4(p.mid.x,p.mid.z,p.axis.x,p.axis.z):new T.Vector4(0,0,0,1)}
   sh.uniforms.tunnelSection={value:p?new T.Vector4(p.lo,p.hi,p.width,p.pitch):new T.Vector4(0,0,0,1)}
   sh.fragmentShader='uniform vec4 tunnelLine,tunnelSection;\n'+sh.fragmentShader
   if(mode==='rock'){
    sh.uniforms.excavation={value:p?new T.Vector3(p.start-.012,p.end+.012,p.rise+StreetGrade.road+.075):new T.Vector3()}
    sh.fragmentShader='uniform vec3 excavation;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     if(tunnelSection.z>0.){
     vec2 trench=hill.xz-tunnelLine.xy;
     float atBore=dot(trench,tunnelLine.zw);
     float boreX=dot(trench,vec2(tunnelLine.w,-tunnelLine.z));
     float boreY=hill.y+dot(hill.xz,hill.xz)/${(2*R).toFixed(5)}-excavation.z;
     if(atBore>excavation.x && atBore<excavation.y &&
        (atBore<tunnelSection.x||atBore>tunnelSection.y?abs(boreX):length(vec2(boreX,max(0.,boreY))))<tunnelSection.z+.012)discard;
     }
    `)
    return
   }
   if(mode==='road'){
    // Damp tyre tracks just inside the portal, dry paving farther in.
    sh.fragmentShader=sh.fragmentShader.replace('float skyExposure=1.;',`
     float skyExposure=1.;
     if(tunnelSection.z>0.){
      vec2 q=roadPoint-tunnelLine.xy;
      float t=dot(q,tunnelLine.zw);
      float sideD=abs(dot(q,vec2(tunnelLine.w,-tunnelLine.z)));
      skyExposure=1.-smoothstep(-.06,1.18,min(t-tunnelSection.x,tunnelSection.y-t))*(1.-smoothstep(tunnelSection.z,tunnelSection.z+.04,sideD));
     }`)
   }
   if(mode==='wall'){
    sh.vertexShader='varying vec2 roadPoint;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n roadPoint=position.xz;')
    sh.fragmentShader='varying vec2 roadPoint;\n'+sh.fragmentShader
   }
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
    if(tunnelSection.z>0.){
    vec2 tubeP=roadPoint-tunnelLine.xy;
    float distanceS=dot(tubeP,tunnelLine.zw)-tunnelSection.x;
    float entryDist=min(distanceS,tunnelSection.y-tunnelSection.x-distanceS);
    float lateral=abs(dot(tubeP,vec2(tunnelLine.w,-tunnelLine.z)));
    float roofShade=smoothstep(-.14,.89,entryDist)*(1.-smoothstep(tunnelSection.z+.014,tunnelSection.z+.12,lateral));
    float lampDist=abs(fract(distanceS/tunnelSection.w)-.5);
    float lampZone=exp(-19.*lampDist*lampDist);
    vec3 sodium=vec3(1.,.75,.49)*(.162+.283*lampZone);
    outgoingLight=mix(outgoingLight,outgoingLight*.117+diffuseColor.rgb*(vec3(.081,.1,.15)+sodium),roofShade);
    ${mode==='road'?'lensFilm*=1.-roofShade;':''}
    }
    #include <opaque_fragment>`)
  }
 }
 function shade(d){bind(d.pavement.material,d.pass,'road')}
 function lining(d,p){
  const root=d.bore=group(d.root),P=[],C=[],L=[],K=[],w=p.width,h=p.rise
  const colors=new Map()
  function quad(a,b,c,e,color,lit=false){
   if(!colors.has(color))colors.set(color,new T.Color(color))
   const tint=colors.get(color),v=lit?L:P,rgb=lit?K:C
   tri(a,b,c,tint,v,rgb);tri(a,c,e,tint,v,rgb)
  }
  function strip(a,b,u,v,pigment,lit=false){
   quad(point(p,a,...u),point(p,a,...v),point(p,b,...v),point(p,b,...u),pigment,lit)
  }
  function arch(r){
   const out=[[-r,-.064],[-r,h]]
   for(let i=1;i<=24;i++)out.push([-r*Math.cos(i*pi/24),h+r*Math.sin(i*pi/24)])
   out.push([r,-.064])
   return out
  }
  const inner=arch(w),outer=arch(w+.047),rim=arch(w+.107),groove=arch(w-.009)
  const count=Math.round((p.hi-p.lo)/p.pitch)
  // Sections share exact endpoints. No coplanar overlay and no opposed
  // horizontal half shells meeting above the carriageway.
  for(let i=0;i<count;i++){
   const a=p.lo+i*p.pitch,b=a+p.pitch,s=(a+b)*.5
   for(let k=0;k<inner.length-1;k++){
    const side=k===0||k===inner.length-2
    strip(a,b,inner[k],inner[k+1],side?'#939ba0':k<5||k>20?'#737d84':'#515c67')
    strip(a,b,outer[k+1],outer[k],'#7e898d')
    if(i){
     strip(a-.009,a+.009,groove[k],groove[k+1],'#383f46')
    }
   }
   for(const sign of [-1,1]){
    const x=(w-.006)*sign,r=(w-.018)*sign
    strip(a,b,[x,.022],[x,.071],'#434c56')
    strip(a,b,[x,.071],[x,.085],'#e1c585')
    strip(a,b,[x,.169],[x,.198],'#697a82')
    strip(a,b,[r,-.025],[r,.022],'#606a70')
    strip(a,b,[r,.022],[w*sign,.022],'#aea99a')
    strip(s-.018,s+.018,[r,.048],[r,.077],'#ffc874',true)
    strip(s-.132,s+.132,[sign*(w-.025),h+.026],[sign*(w-.066),h+.117],'#363e47')
    strip(s-.101,s+.101,[sign*(w-.044),h+.043],[sign*(w-.063),h+.089],'#ffe2ae',true)
   }
  }
  for(const sign of [-1,1]){
   const a=sign<0?p.lo:p.hi,b=a-sign*.255
   for(let k=0;k<inner.length-1;k++){
    const pigment=k===0||k===inner.length-2?'#747f83':k%3?'#a6afa9':'#b1b8b3'
    for(const [t,section] of [[a,inner],[b,outer]])
     quad(point(p,t,...section[k]),point(p,t,...section[k+1]),point(p,t,...rim[k+1]),point(p,t,...rim[k]),pigment)
    strip(a,b,rim[k],rim[k+1],'#859192')
   }
   for(const side of [-1,1]){
    for(let k=0;k<4;k++){
     const z=a+sign*.003,y=k*.054
     quad(point(p,z,side*(w+.019),y),point(p,z,side*(w+.08),y+.026),point(p,z,side*(w+.08),y+.08),point(p,z,side*(w+.019),y+.054),k%2?'#eab14f':'#35393e')
    }
   }
  }
  // The outer slope can meet the foot of the road tens of metres before
  // the crown. Close each exposed cut with a retaining wall that follows
  // the actual height of that bank, including asymmetric approaches.
  p.wings=[]
  for(const sign of [-1,1]){
   const a=sign<0?p.lo:p.hi,end=sign<0?p.start:p.end
   const n=Math.max(1,Math.ceil(Math.abs(end-a)/.136))
   for(const side of [-1,1]){
    const x=side*(w+.006),outerX=side*(w+.070)
    const bank=[],soil=groundSampler(d)
    let last=0,first=n
    for(let i=0;i<=n;i++){
     const s=a+(end-a)*i/n
     const q=point(p,s,x),r=point(p,s,outerX)
     const z=Math.max(soil(q.x,q.z)-q.y,soil(r.x,r.z)-r.y)
     if(z>-.006){last=i;first=Math.min(first,i)}
     bank.push([s,Math.max(.045,z+.028)])
    }
    if(last<first)continue
    first=Math.max(0,first-1);last=Math.min(n,last+1)
    const x0=bank[first][0],x1=bank[last][0]
    p.wings.push({side,start:Math.min(x0,x1),end:Math.max(x0,x1)})
    for(let i=first;i<last;i++){
     const [s0,h0]=bank[i],[s1,h1]=bank[i+1]
     const v=Math.max(h0,h1,bank[i-1]?.[1]||0)+.008,u=Math.max(h0,h1,bank[i+2]?.[1]||0)+.008
     for(const r of [x,outerX]){
      quad(point(p,s0,r,-.079),point(p,s0,r,v-.024),point(p,s1,r,u-.024),point(p,s1,r,-.079),'#788187')
      quad(point(p,s0,r,v-.024),point(p,s0,r,v),point(p,s1,r,u),point(p,s1,r,u-.024),'#aeb7b5')
     }
     quad(point(p,s0,x,v),point(p,s0,outerX,v),point(p,s1,outerX,u),point(p,s1,x,u),'#939b9b')
     for(const [s,y] of [[s0,v],[s1,u]])if(s===x0||s===x1)
      quad(point(p,s,x,-.079),point(p,s,x,y),point(p,s,outerX,y),point(p,s,outerX,-.079),'#828987')
    }
   }
  }
  const wall=mesh(root,P,C,true)
  bind(wall.material,p,'wall')
  StreetLamps.lit(wall.material)
  mesh(root,L,K)
 }
 function attach(d){
  d.pass=d._roadPass
  bind(d.range.material,d.pass,'rock')
  if(!d.pass)return
  if(!d.bore)lining(d,d.pass)
 }
 // Compile with the opening landscape so even the first snow-to-grass
 // crossing can reuse the same GPU programs in both districts.
 function prime(group,geo){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  bind(mat,null,'wall')
  StreetLamps.lit(mat)
  const shell=new T.Mesh(geo,mat)
  shell.receiveShadow=true
  group.add(shell,new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 }
 return {survey,approaches,attach,shade,cleared,wall,colliders,shelter,weather,bind,prime}
})()
