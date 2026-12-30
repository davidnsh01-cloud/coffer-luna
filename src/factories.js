// SELENE • regional production buildings. Local units cover a 2 x 2 lot, front is +Z.
// Plans carry only matrices, material keys and joints. All lots in a district share
// the actual GPU batches, including the animated equipment.
const Industry=(()=>{
const stages={
 ...DistrictPlans.stages,
 10:['Механическая мастерская','Механический цех','Сборочная линия','Завод точных деталей'],
 20:['Лесопильная рама','Распиловочный цех','Линия сушки','Лесопильный комбинат'],
 21:['Столярная мастерская','Мебельный цех','Линия сборки мебели','Мебельная фабрика'],
 23:['Литейная мастерская','Плавильный цех','Прокатная линия','Сталелитейный комбинат'],
 24:['Автомастерская','Кузовной цех','Сборочный конвейер','Автомобильный завод']
}
const has=k=>Object.hasOwn(stages,k)
const plans=new Map(),M=()=>new T.Matrix4(),workerPitch=M()
const steel='#667583',ink='#273343',deep='#14202b',silver='#c6cdd0',chalk='#ffefd1',ochre='#e7ae55'
const red='#c54830',yellow='#ffb31c',teal='#24656b',copper='#a77743',wood='#bd7739'
function ramp(a,b,t){
 const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
// A lot receives a production order, moves it to dispatch, then waits for the
// next order. Each window has its own arrival time, speeds and inspection wait.
// Sampling the simulation clock makes the yard seekable, including on LOD changes.
function dispatch(time,job){
 const n=Math.floor(time/19),seed=job.seed||0,rnd=s=>Math.abs(Math.sin((n+1)*12.1741+s*21.32+seed*1.597))%1
 const t=time-19*n-2.3*rnd(1),test=.25+1.45*rnd(2)
 const u=t/(.88+.172*rnd(3)),v=u-test
 job.start=u;job.finish=v
 job.batch=((n+seed)%4+4)%4
 job.feed=ramp(0,2.8,u)
 job.reach=ramp(1.67,3.06,u)-ramp(9.65,11.43,v)
 job.catch=ramp(3.12,4.5,u)-ramp(7.82,9.12,v)
 job.transfer=ramp(5.64,6.99,v)
 job.lift=ramp(4.59,5.55,v)-ramp(7.01,7.8,v)
 job.leave=ramp(9.26,12.5,v)
 job.return=ramp(10.68,12.42,v)
 job.press=ramp(.23,1.36,u)-ramp(1.54,2.54,u)
 job.travel=job.transfer-job.return
 job.fork=ramp(2.81,4.44,u)-ramp(7.89,9.21,v)
 job.drive=ramp(1.29,2.81,u)-ramp(9.24,10.76,v)
 job.inspect=ramp(2.67,2.81,u)-ramp(4.53,4.97,v)
 job.accept=ramp(6.65,7.04,v)-ramp(12.41,12.83,v)
 job.doorIn=ramp(0,.28,u)-ramp(2.29,3.13,u)
 job.doorOut=ramp(7.86,8.82,v)-ramp(12.1,12.94,v)
 return job
}
const pi=Math.PI,flat=new T.PlaneGeometry(),round=new T.CylinderGeometry(1,1,1,16)
round.userData.support=true
const taper=new T.CylinderGeometry(.78,1,1,20),cap=new T.SphereGeometry(1,12,5,0,pi*2,0,pi/2)
const elbow=new T.TorusGeometry(1,.38,8,10,pi/2),ring=new T.TorusGeometry(1,.14,6,16)
function prism(points){
 const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
}
const tooth=prism([[-.5,0],[.5,0],[.5,1]]),gable=prism([[-.5,0],[.5,0],[0,1]])
const half=new T.CircleGeometry(.5,20,0,pi)
const metal=new T.MeshStandardMaterial({color:0xffffff,roughness:.46,metalness:.22})
// Wide sky reflections on brushed tanks and ducts. No extra environment
// texture or point lights are needed for a street of workshops.
metal.onBeforeCompile=shader=>{
 shader.uniforms.shopNight=glazingNight
 shader.fragmentShader='uniform float shopNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  float glint=pow(max(0.,dot(normal,normalize(vec3(-.33,.29,.92)))),18.);
  float rim=pow(1.-abs(normal.z),3.);
  outgoingLight+=diffuseColor.rgb*(.48*glint+.15*rim+.044)*(1.-.73*shopNight);
  #include <opaque_fragment>
 `)
}
const bulb=new T.MeshBasicMaterial({color:0xffffff})
bulb.userData.architecturalLight=true
// A reusable, mipmapped masonry pattern. Cylinder and gable walls use the
// same palette, with more courses on the tall chimney.
function makeBrick(nx,ny){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d'),w=512/nx,h=512/ny
 ctx.fillStyle='#935442';ctx.fillRect(0,0,512,512)
 for(let j=0;j<ny;j++)for(let k=0;k<=nx;k++){
  const x=(k-(j%2)*.5)*w,y=j*h
  ctx.fillStyle=['#bb5740','#c76548','#c15d45','#cb704d','#af533f'][(k%nx*17+j*123+(k%nx)*j*3)%5]
  ctx.fillRect(x+1.25,y+1.25,w-2.5,h-2.5)
  ctx.fillStyle='rgba(255,210,145,.26)';ctx.fillRect(x+1.35,y+1.25,w-2.7,1.45)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
 const mat=new T.MeshLambertMaterial({map})
 if(nx===8)mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec3 lengths=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   vMapUv*=vec2(abs(normal.x)>.5?lengths.z:lengths.x,abs(normal.y)>.5?lengths.z:lengths.y)*1.98;
  `)
 }
 return mat
}
let brickWall,brickChimney
const brickBand=new T.CylinderGeometry(.991,1,1,20)
const factoryGlass=new T.ShaderMaterial({
 uniforms:glassInputs,vertexShader:`
 ${paneVertex}
 varying vec2 q;varying vec3 tint;varying float angle;
 void main(){
  mat4 mv=modelViewMatrix*instanceMatrix;
  paneFrame(mv,position);
  q=uv;tint=instanceColor;angle=normalize(mv[0].xyz).z;
  gl_Position=projectionMatrix*mv*vec4(position,1.);
 }`,
 fragmentShader:`
 varying vec2 q;varying vec3 tint;varying float angle;uniform float night;
 ${paneFragment}
 void main(){
  float sky=smoothstep(.08,.88,q.y);
  float s=q.x-q.y*.38+angle*.31;
  float glint=.095*(1.-smoothstep(.0,.105,abs(s-.22)))+.05*(1.-smoothstep(.005,.024,abs(s-.38)));
  float bay=floor((q.x-.05*angle)*11.);
  float height=fract(sin(bay*51.75)*442.82)*.35+.08;
  float inside=(.37+.63*smoothstep(height,height+.025,q.y))*(.63+.37*sin(3.14159*q.y));
  float strip=.56*(1.-smoothstep(.012,.058,abs(q.y-.735)))*step(.28,fract(q.x*4.+angle*.17));
  float shelf=step(.72,fract(q.y*3.1))*step(.32,fract((q.x-angle*.076)*8.));
  float pendant=1.-smoothstep(.065,.23,length(vec2(fract(q.x*5.+.14)-.5,(q.y-.73)*3.9)));
  float post=1.-smoothstep(.028,.046,abs(fract(q.x*7.+angle*.47)-.5));
  float bottles=(1.-smoothstep(.09,.105,abs(q.y-.349)))*step(.47,fract(q.x*17.));
  vec3 warm=vec3(1.,.454,.118)*max(.04,(inside+strip+.68*pendant-.2*shelf-.19*bottles)*(1.-.37*post));
  warm+=vec3(.46,.66,.2)*pendant;
  vec3 reflect=mix(vec3(.013,.042,.077),vec3(.134,.444,.712),sky)+glint;
  vec3 c=mix(reflect,warm,tint.r*.67)*(1.-.28*smoothstep(.86,1.,q.y));
  c=mix(c,.071*reflect+warm*(.32+.72*tint.g),night);
  gl_FragColor=vec4(c+.708*paneLight(),1.);
  #include <colorspace_fragment>
 }`
})
function washMaterial(glow){
 return new T.ShaderMaterial({uniforms:{night:glazingNight},transparent:true,depthWrite:false,blending:glow?T.AdditiveBlending:T.NormalBlending,
  vertexShader:`varying vec2 st;
    void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float night;varying vec2 st;void main(){
   float falloff=max(0.,1.-dot(st,st));
   gl_FragColor=vec4(${glow?'1.,.53,.186,.47':'.076,.047,.026,.51'});
   gl_FragColor.a*=falloff*falloff${glow?'*(.082+.918*night)':''};
  }`})
}
const shadow=washMaterial(false),aura=washMaterial(true)
factoryGlass.userData.portPane=true
shadow.userData.portSkip=aura.userData.portSkip=true
const colorCache=new Map()
function tint(c){
 if(!colorCache.has(c))colorCache.set(c,new T.Color(c))
 return colorCache.get(c)
}
function plan(k,l,v,features,metric){
 const design=features?[k,l,v,features.h,features.variant,features.family,features.form,features.winter?1:0].join('/'):k*100+l*10+v
 // Fit is continuous across districts. Keep the reusable prototype set
 // bounded; existing buildings retain their own plan after eviction.
 const key=design+':'+metric.sx.toFixed(3)+':'+metric.sy.toFixed(3)
 if(plans.has(key))return plans.get(key)
 if(plans.size>=240)plans.delete(plans.keys().next().value)
 const A=v===0,B=v===1,C=v===2,custom=!!features||!!DistrictPlans.stages[k]
 const logs=k===20,furniture=k===21,foundry=k===23,cars=k===24
 const full=l===4,plus=l>=3,small=l===1
 const body=A?(logs?'#d1af78':cars?'#cedbea':furniture?'#f3daa8':'#f2e4c8'):B?'#b9573d':logs?'#446a5e':cars?'#36577d':furniture?'#625046':'#424f61'
 const trim=A?(logs?'#486046':cars?'#245481':furniture?'#944e37':teal):B?'#ffd9a3':'#9ba7af'
 const accent=logs?'#67864b':furniture?'#b45a36':cars?'#2583a0':foundry?'#be4c27':trim
 const deck=.061,low=small?.575:l===2?.775:l===3?.925:1.024
 const flues=[],parts=[],joints=[],props=[]
 let basis=M(),joint=null,detail=0,hasClock=false,entryPlan=null
 // Keep the actual sill and normal in plot space, including rotated wings.
 function threshold(x,sill,z,depth=.171,priority=0,grip=null,entry=null){
  const p=V(x,sill,z).applyMatrix4(basis),f=V(0,0,1).transformDirection(basis)
  const score=priority+f.z*3+p.z-Math.abs(p.x)*.29
  const plan={x:p.x,sill:p.y,z:p.z,dx:f.x,dz:f.z,depth,score,v,l,grip,entry}
  if(!entryPlan||entryPlan.score<score)entryPlan=plan
  return ()=>plan===entryPlan
 }
 function add(c,geo,x,y,z,w,h,d,rx=0,ry=0,rz=0,mat=cityMaterial){
  const transform=M().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(V(w,h,d)).setPosition(x,y,z)
  // Keep silhouettes, chimneys and main glazing at map scale. Small
  // fittings share the same batches but their instances come last.
  const extent=Math.max(w,h,d),fineOnly=detail||geo===oakLeaves||mat===shadow||mat===aura||extent<.071
  const span=geo===flat?Math.min(w,h):Math.max(Math.min(w,h),Math.min(h,d),Math.min(w,d))
  // Long posts, trusses and spars still carry a roof when their thickness
  // is sub-pixel. Retain the structural shapes, skip the surface fittings.
  const support=extent>=.281&&span>=(geo===cyl||geo===round?.021:.029)
  const lod=custom?
    fineOnly?2:support?0:span<.025||extent<.09?2:extent<.228||span<.051?1:0
    :fineOnly?2:extent<.23&&geo!==round&&geo!==cap?1:0
  parts.push({c:tint(c),geo,mat,lod,joint,local:transform.premultiply(basis)})
 }
 function place(x,y,z,angle,draw,ax=1,ay=1){
  const prev=basis
  basis=prev.clone().multiply(M().makeRotationY(angle).setPosition(x,y,z))
  if(ax!==1||ay!==1)basis.scale(V(ax,ay,ax))
  draw();basis=prev
 }
 // Compose a moving part in its own local frame, including rotated wings
 // and the hands of workers on a moving cart.
 function localMotion(fn,draw,role,leaf){
  const b=basis.clone(),inv=b.clone().invert()
  motion((m,t,j,local,away,entry)=>fn(m,t,j,local,away,entry).multiply(inv).premultiply(b),draw,role,leaf)
 }
 function motion(fn,draw,role,leaf=false){
  const previous=joint
  joint={fn,parent:previous,index:joints.length,role,leaf}
  joints.push(joint)
  draw();joint=previous
 }
 function fine(draw,threshold=1){
  const prev=detail;detail=Math.max(detail,threshold)
  draw();detail=prev
 }
 const box=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(c,cube,x,y,z,w,h,d,rx,ry,rz)
 const panel=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(c,cube,x,y,z,w,h,d,rx,ry,rz,metal)
 const drum=(c,x,y,z,r,h,rx=0,rz=0)=>add(c,round,x,y,z,r,h,r,rx,0,rz,metal)
 const ball=(c,x,y,z,r,h=r,d=r)=>add(c,sphere,x,y,z,r,h,d)
 const tube=(c,x,y,z,r,h)=>add(c,cyl,x,y,z,r,h,r)
 const glow=(c,x,y,z,w,h,d)=>add(c,cube,x,y,z,w,h,d,0,0,0,bulb)
 const disc=(c,x,y,z,r,depth)=>drum(c,x,y,z,r,depth,pi/2)
 const shade=(x,y,z,w,d)=>add('#ffffff',flat,x,y,z,w,d,0.01,-pi/2,0,0,shadow)
 const pool=(x,y,z,w,d)=>add('#ffffff',flat,x,y,z,w,d,.01,-pi/2,0,0,aura)
 function brick(x,y,z,w,h,d){
  brickWall??=makeBrick(8,19)
  add('#ffffff',cube,x,y,z,w,h,d,0,0,0,brickWall)
 }
 function face(x,y,z,w,h,d){if(B)brick(x,y,z,w,h,d);else box(body,x,y,z,w,h,d)}
 function glass(x,y,z,w,h,columns=3,rows=2,hot=false){
  box(ink,x,y,z,w+.026,h+.026,.028)
  add(hot?'#ffc900':'#08ac00',flat,x,y,z+.015,w,h,.012,0,0,0,factoryGlass)
  for(let j=1;j<columns;j++)box(ink,x+w*(j/columns-.5),y,z+.019,.012,h,.013)
  for(let j=1;j<rows;j++)box(ink,x,y+h*(j/rows-.5),z+.019,w,.012,.013)
  box(trim,x,y-h*.5-.015,z+.018,w+.051,.023,.062)
 }
 function rail(x,y,z,w,n=3,color=yellow){
  box(color,x,y+.112,z,w,.014,.013)
  fine(()=>box(color,x,y+.056,z,w,.009,.011))
  for(let j=0;j<=n;j++)box(color,x+w*(j/n-.5),y+.054,z,.012,.117,.013)
 }
 // Keep furniture and low railings independent of detail levels.
 function solid(kind,x,y,z,w,h,depth,angle=0,occupied=null,oval=false){
  const m=M().makeRotationY(angle).scale(V(w,h,depth)).setPosition(x,y,z)
  props.push({kind,local:m.premultiply(basis),occupied,oval})
 }
 function lampAt(x,y,z){
  box(ink,x,y+.041,z+.03,.019,.083,.023)
  box(ink,x,y+.079,z+.077,.018,.023,.108)
  add(ink,cone,x,y+.047,z+.126,.056,.062,.056)
  add('#ffdc81',sphere,x,y+.007,z+.126,.034,.043,.034,0,0,0,bulb)
  add('#ffffff',flat,x,y,z+.168,.31,.31,.01,0,0,0,aura)
 }
 function warning(x,y,z,h){
  box(ink,x,y,z,.068,h,.047)
  const n=Math.floor(h/.104)
  for(let j=0;j<n;j++)box(yellow,x,y-h/2+(j+.5)*h/n,z+.026,.084,.04,.008,0,0,.66)
 }
 function plant(x,y,z,w,type=0){
  box(B?wood:chalk,x,y+.043,z,w,.086,.128)
  box('#604735',x,y+.086,z,w-.02,.009,.118)
  const n=Math.ceil(w/.067)
  for(let j=0;j<n;j++){
   const u=x+w*((j+.5)/n-.5)
   ball(j%2?'#40682e':'#658732',u,y+.124,z,.058,.05,.058)
   ball(['#fae7b8','#ee6f93','#9570c6','#ffbd46'][(j+type)%4],u,y+.159,z+.014,.034,.044)
  }
 }
 function tree(x,z,r,evergreen=false){
  shade(x,deck+.002,z,r*.49,r*.38)
  tube('#6c432c',x,deck+r*.174,z,r*.036,r*.345)
  parts.at(-1).kindHint='tree'
  if(evergreen){
   add('#58862c',firLeaves,x,deck+.097,z,.192*r,.618*r,.192*r,0,x*11,0,foliageMat)
   add('#3b692d',cone,x,deck+r*.32,z,.138*r,.518*r,.138*r)
  }else{
   for(let j=-1;j<=1;j++){
    box('#70452b',x+j*r*.054,deck+r*.275,z,r*.03,r*.26,r*.029,0,0,-j*.51)
    for(let a=0;a<5;a++){
     const angle=a*2.4+j,rr=.084*r
     const u=x+r*.093*j+rr*Math.sin(angle),v=deck+r*(.42+.035*a-.079*Math.abs(j)),w=z+rr*Math.cos(angle)
     fine(()=>add((A?['#ec5a83','#ff99b0','#f77b98','#ffc8cc','#ffbac9']:['#638d31','#49762e','#95ae47','#719939','#b7c561'])[a],oakLeaves,u,v,w,r*.136,r*.128,r*.129,0,angle,0,foliageMat))
     ball((A?['#e95f85','#fc97ad','#ffc3c5','#d34c6f','#ffb4c4']:['#87a431','#496c2e','#9bb442','#74892f','#acbc4b'])[a],x+r*.099*j+rr*Math.sin(angle),deck+r*(.39+.032*a-.074*Math.abs(j)),z+rr*Math.cos(angle),r*.102,r*.103,r*.103)
    }
   }
  }
 }
 function worker(x,y,z,yaw,vest=false,cart=false){
  place(x,y,z,yaw,()=>{
   const coat=vest?'#ff6c1d':'#2c5979',pants='#2b3b50',staff=StreetPeople.uniform()
   shade(0,.007,0,.189,.119)
   // A dispatched crew watches the load and signs off on handover.
   // A static post alternates observations, radio and inspection notes.
   const salt=8.1*x+4.7*z+k*.229
   const work=(t,j)=>{
    if(j?.inspect!=null)return j.inspect
    const u=(t+salt+29)%29
    return ramp(1,2,u)-ramp(5,6.4,u)+ramp(18.4,19.1,u)-ramp(20.8,21.6,u)
   }
   const call=(t,j)=>{
    if(j?.accept!=null)return j.accept
    const a=(t+salt+29)%29
    return ramp(9.4,10.5,a)-ramp(13.3,14.2,a)
   }
   for(const s of [-1,1]){
    const foot=()=>{
     staff.dress(add,pants,s*.014,.062,s*.008,.023,.106,.025,0,0,.07*s,staff.thigh)
     staff.dress(add,'#241f22',s*.018,.01,.008+s*.012,.021,.019,.043,0,0,0,staff.boot)
    }
    if(cart)localMotion((m,t,j)=>{
     const phase=4*pi*j.travel
     return m.makeTranslation(s*.028*Math.sin(phase),.017*Math.max(0,s*Math.sin(phase)),0)
    },foot)
    else foot()
    if(cart){
     staff.dress(add,coat,s*.031,.17,.051,.02,.106,.023,-1.47,0,0,staff.sleeveMesh)
     ball('#eab481',s*.037,.163,.099,.01,.012)
    }else{
     localMotion((m,t,j,h,away,entry=0)=>{
      const log=work(t,j),radio=call(t,j),check=s===1?1.267+.142*Math.sin(t*5.34):1.136
      const raise=s===1?.38+log*check+radio*1.803+.336*entry:.32+log*check
      return m.makeRotationX(-raise).setPosition(s*.029,.178,0)
     },()=>{
      staff.dress(add,coat,0,-.042,0,.02,.103,.022,0,0,0,staff.sleeveMesh)
      ball('#eab481',0,-.088,0,.01,.013)
      if(s===1){
       box(ink,0,-.082,.013,.028,.047,.022)
       box(silver,0,-.111,.013,.006,.024,.006)
      }else{
       box('#3e4e59',.014,-.073,.014,.063,.062,.009)
       box('#e4dcbb',.014,-.07,.021,.052,.048,.004)
      }
     },s>0?'radio':'clipboard')
    }
   }
   staff.dress(add,coat,0,.148,0,.055,.096,.036)
   tube('#cc8657',0,.19,0,.011,.036)
   add('#ffe684',residentShape,0,.145,0,.056,.011,.038)
   localMotion((m,t,j,h,away,entry=0)=>{
    const look=cart?(j?.travel||0)-.5:(j?.transfer??ramp(-.66,.66,Math.sin(t*.418+salt)))-.5
    const angle=look*(1-entry)+Math.sign(-x)*entry*.541
    const turn=cart?0:work(t,j)*.306
    return m.makeRotationY(angle).multiply(workerPitch.makeRotationX(turn))
     .setPosition(0,.193,0)
   },()=>{
    staff.features(add,0,.021,.003,'#de9062','#633428',.909,0,true)
    add(yellow,cap,0,.032,0,.0197,.0151,.02)
    tube(yellow,0,.032,.004,.021,.00289)
   },'inspection')
   fine(()=>{for(const s of [-1,1])box(chalk,.015*s,.162,.022,.007,.031,.004)})
  },7.2*metric.mx,7.55*metric.my)
 }

 function crate(x,y,z,w=.172,h=.167,d=.166){
  box('#bd7b3e',x,y+h/2,z,w,h,d)
  for(const s of [-1,1]){
   box('#e5ac65',x+s*w*.407,y+h/2,z,.018,h+.014,d+.015)
   box('#df9f55',x,y+h*(.5+s*.42),z+d*.5,w,.017,.016)
  }
  fine(()=>{
   for(let j=1;j<=2;j++)box('#8f542c',x,y+h*j/3,z+d*.5,w-.049,.005,.004)
   box('#f0ddae',x+.017,y+h*.57,z+d*.5+.004,w*.24,h*.27,.005)
  })
 }
 function pallet(x,z,w,d){
  shade(x,deck+.005,z,w*1.44,d*1.38)
  for(const s of [-1,1])box('#855132',x+s*w*.328,deck+.021,z,w*.136,.042,d)
  box('#dfa35b',x,deck+.049,z,w,.024,d)
 }
 // Select finishes by order, never by frame. Only the small moving
 // workpiece changes colour, after it has cleared both shutter planes.
 function finishOrder(colors){
  if(joint?.role==='pallet')parts[parts.length-1].swatches=colors.map(tint)
 }
 function load(x,y,z){
  if(logs){
   for(let j=0;j<3;j++){
    const u=x+((j%2)-.5)*.092*(j<2),b=y+.052+(j===2?.077:0)
    disc('#76442d',u,b,z,.05,.307)
    finishOrder(['#76442d','#56311b','#a26037','#71462a'])
    disc('#edbe78',u,b,z+.155,.042,.011)
    finishOrder(['#edbe78','#e1a362','#ffce91','#cd8141'])
    fine(()=>disc('#b57443',u,b,z+.161,.023,.003))
   }
  }else if(furniture){
   box('#9a4b2e',x,y+.121,z,.23,.242,.136)
   for(let j=0;j<3;j++){
    box(j%2?'#d48a4f':'#da9956',x,y+.042+j*.077,z+.073,.209,.068,.023)
    finishOrder([j%2?'#d48a4f':'#da9956','#f2c883','#754433','#527b77'])
    box(ink,x,y+.042+j*.077,z+.091,.057,.011,.013)
   }
   box(wood,x,y+.25,z,.25,.022,.156)
  }else if(foundry||C&&!cars){
   drum('#87919b',x,y+.102,z,.103,.184,0,pi/2)
   finishOrder(['#87919b','#8b9aa7','#5b6976','#c0ced2'])
   for(const s of [-1,1]){
    drum(ink,x+s*.093,y+.102,z,.066,.012,0,pi/2)
    drum(deep,x+s*.1,y+.102,z,.038,.004,0,pi/2)
    drum(silver,x+s*.047,y+.102,z,.108,.009,0,pi/2)
    finishOrder([silver,'#e7a52a','#86cad8','#98512e'])
   }
  }else if(cars){
   box('#d44632',x,y+.083,z,.195,.081,.328)
   finishOrder(['#d44632','#229991','#f6b82f','#42629c'])
   box('#254253',x,y+.146,z-.021,.162,.068,.182)
   box('#eb5133',x,y+.185,z-.03,.168,.024,.146)
   finishOrder(['#eb5133','#e6e1d1','#f0bc47','#354663'])
   for(const j of [-1,1]){
    for(const t of [-1,1])drum('#212533',x+j*.092,y+.051,z+t*.11,.041,.029,0,pi/2)
    glow('#fff0ae',x+j*.058,y+.09,z+.165,.048,.021,.008)
   }
  }else{
   crate(x,y,z)
   box('#f19333',x-.046,y+.119,z+.089,.033,.051,.007)
   finishOrder(['#f19333','#498291','#b74b43','#429053'])
  }
 }
 function forklift(x,z){
  // Cab faces -X. The moving carriage fits between the two pallet runners.
  place(x,deck,z,-pi/2,()=>{
   shade(0,.005,.044,.308,.495)
   box(yellow,0,.092,-.026,.175,.109,.214)
   box(ink,0,.137,-.012,.145,.043,.136)
   box(ink,0,.19,-.061,.12,.096,.033)
   box('#1b4787',0,.181,.002,.082,.07,.063)
   for(let i of [-1,1])box(ink,i*.079,.196,.079,.011,.164,.012)
   for(const s of [-1,1]){
    box(ink,.069*s,.202,-.072,.015,.156,.015)
    box(steel,.062*s,.16,.108,.012,.276,.024)
    // The chassis stays on the apron. A telescoping reach carriage clears
    // both roller beds. The forks slide into the pallet before taking weight.
    const extension=j=>(.558-(feedX+.25+2*spacing*j.transfer))*j.fork
    motion((m,t,j)=>m.makeTranslation(-extension(j),.119+j.lift*raise,0),()=>{
     box(ink,.048*s,0,.236,.014,.015,.251)
     box(ink,.048*s,.043,.117,.016,.094,.016)
    },'fork')
    motion((m,t,j)=>m.makeScale(.016+extension(j),1,1).setPosition(-extension(j)*.5,.119+j.lift*raise,0),()=>{
     box(steel,.048*s,.061,.114,.016,.026,1)
     box(yellow,.048*s,.032,.114,.014,.015,1)
    })
    for(const t of [-1,1]){
     drum(deep,s*.091,.054,t*.083-.011,.046,.034,0,pi/2)
     drum(yellow,s*.111,.054,t*.083-.011,.023,.008,0,pi/2)
    }
   }
   box(yellow,0,.292,-.005,.179,.025,.203)
   box(ink,0,.229,.111,.147,.019,.019)
   ball('#cf884e',0,.226,.002,.032,.04)
   add(yellow,cap,0,.25,.002,.04,.027,.042)
   box('#ea7520',0,.317,-.056,.029,.031,.028)
  })
 }
 function van(x,z){
  place(x,deck,z,-.22,()=>{
   const paint=cars?'#326ca1':logs?'#45784e':furniture?'#a26235':'#b53627'
   shade(0,.005,0,.356,.622)
   box(paint,0,.127,0,.212,.147,.407)
   box(paint,0,.213,-.084,.215,.148,.234)
   box(ink,0,.226,.097,.201,.106,.128)
   box(paint,0,.289,.083,.216,.024,.158)
   box('#a9cdce',0,.232,.161,.171,.067,.01)
   box(paint,0,.232,.169,.012,.079,.011)
   box(ink,0,.132,.212,.089,.091,.013)
   box(silver,0,.065,.214,.229,.022,.019)
   for(const s of [-1,1]){
    glow('#ffe6a4',s*.078,.148,.21,.033,.028,.012)
    box('#608599',s*.104,.23,.094,.009,.067,.091)
    box(logs?'#325340':cars?'#284e75':'#8b2b25',s*.108,.19,-.087,.006,.131,.188)
    box(paint,s*.112,.188,-.087,.008,.112,.172)
    box(silver,s*.112,.179,.059,.008,.013,.031)
    box(ink,s*.117,.212,.132,.039,.013,.011)
    box(silver,s*.139,.232,.132,.012,.041,.025)
    fine(()=>{
     for(let j=0;j<5;j++)box(steel,0,.09+j*.017,.222,.081,.006,.011)
     box(chalk,0,.073,.226,.057,.017,.007)
    })
    for(const t of [-1,1]){
     drum(ink,s*.102,.061,t*.13,.052,.044,0,pi/2)
     drum(silver,s*.128,.061,t*.13,.028,.008,0,pi/2)
    }
   }
  })
 }
 const crane=C&&!small,fork=A&&plus,hand=!crane&&!fork
 const spacing=.153,feedX=(C?-.186:A?.089:0)-spacing,receiveX=feedX+spacing*2
 const dockZ=crane?.519:.685
 const loadH=logs?.181:furniture?.263:cars?.201:foundry||C?.212:.176
 const pad=.163,sill=pad+.043
 const grip=sill+loadH+.052,raise=crane?.153:fork?.096:0,deepZ=-.375
 function transferY(j){return pad+raise*j.lift}
 function lane(x,out){
  const z0=-.529,z1=hand?dockZ-.197:dockZ+.189
  const len=z1-z0,z=(z1+z0)/2,w=.253
  for(const side of [-1,1]){
   box(steel,x+side*w*.5,.13,z,.018,.047,len)
   box(C?yellow:silver,x+side*w*.5,.155,z,.020,.009,len+.002)
   for(let i=0;i<3;i++)box(ink,x+side*w*.39,.092,z0+.032+i*(len-.064)/2,.019,.065,.022)
  }
  box(ink,x,.124,z,w,.04,len)
  fine(()=>{
   const count=Math.ceil(len/.047)
   for(let i=0;i<count;i++)drum(silver,x,.144,z0+(i+.5)*len/count,.018,w-.014,0,pi/2)
   for(const s of [-1,1])box(chalk,x+s*.032,.165,.247,.011,.005,.101,0,s*(out?-.77:.77))
  })
  shade(x,deck+.006,z,w*1.32,len*1.27)
  // The only reset point is behind the closed roller shutters. No duplicate
  // copy of the load on the carrier, even while the operator is waiting.
  motion((m,t,j)=>{
   const open=out?j.doorOut:j.doorIn
   return m.makeScale(1,1-.96*open,1).setPosition(x,pad+(lintel-pad)*(.5+.48*open),-.137)
  },()=>{
   panel('#39444a',0,0,0,.294,lintel-pad,.029)
   for(let i=-2;i<=2;i++)box('#69747c',0,i*(lintel-pad)*.18,.017,.286,.009,.008)
   box(yellow,0,(pad-lintel)*.47,.021,.281,.016,.009)
  },out?'exitShutter':'entryShutter')
  box(ink,x,lintel-.014,-.102,.286,.027,.053)
  // Fixed dark lenses, with the emissive face brought forward only while
  // the order is inspected or accepted. Colour changes require no point lights.
  box(ink,x,lintel+.008,Z+.056,.211,.055,.022)
  for(let i of [-1,1])box(steel,x+i*.073,lintel+.008,Z+.068,.018,.024,.006)
  motion((m,t,j)=>{
   const lit=out?j.accept:Math.max(j.inspect,j.doorIn)
   return m.makeTranslation(x,lintel+.008,Z+.056+.017*lit)
  },()=>{
   glow(out?'#75f298':'#ffaf35',0,0,0,.112,.026,.006)
  },out?'accepted':'checking')
 }
 function processLine(){
  lane(feedX,false);lane(receiveX,true)
  box(steel,bay,(pad+lintel)/2,-.132,.011,lintel-pad,.051)
  motion((m,t,j)=>m.makeTranslation(feedX+2*spacing*j.transfer,transferY(j),deepZ+(dockZ-deepZ)*(j.feed-j.leave)),()=>{
   for(let s of [-1,1])box('#8e5631',0,.013,s*.09,.234,.025,.027)
   box('#d59f59',0,.034,0,.244,.018,cars||logs?.33:.229)
   load(0,.043,0)
   if(crane){
    for(let s of [-1,1]){
     box(steel,s*.127,.043+loadH*.5,0,.012,loadH+.026,.036)
     box(steel,s*.063,.043+loadH+.03,0,.147,.013,.039,0,0,-s*.269)
    }
    panel(yellow,0,.043+loadH+.051,0,.106,.017,.075)
   }
  },'pallet')
  if(hand){
   motion((m,t,j)=>m.makeTranslation(feedX+2*spacing*j.travel,0,dockZ),()=>{
    box(yellow,0,.132,0,.275,.036,.37)
    box(steel,-.151,.17,0,.018,.107,.024,0,0,.353)
    box(steel,-.17,.216,0,.022,.021,.153)
    for(const s of [-1,1])for(const a of [-1,1])disc(ink,s*.106,.092,a*.138,.034,.024)
    for(let i=-3;i<=3;i++)drum(silver,0,.148,.05*i,.015,.256,0,pi/2)
    worker(-.268,deck,0,pi/2,false,true)
   },'cart')
  }
  if(fork)motion((m,t,j)=>m.makeTranslation(.718-.16*j.drive,0,dockZ),()=>forklift(0,0))
 }
 function gantry(h){
  const park=receiveX+.1
  motion((m,t,j)=>m.makeTranslation(park+(feedX+2*spacing*j.transfer-park)*j.reach,0,dockZ),()=>{
   box('#c66c12',0,h-.061,0,.157,.092,.137)
   box(yellow,0,h-.073,.069,.128,.057,.015)
   for(let s of [-1,1])disc(ink,s*.052,h-.033,.082,.018,.017)
   const hook=j=>(1-j.catch)*(h-.209)+j.catch*(grip+.036+raise*j.lift)
   motion((m,t,j)=>{
    const len=h-.097-hook(j)
    return m.makeScale(1,len,1).setPosition(0,h-.097-len/2,0)
   },()=>{
    for(let s of [-1,1])box(ink,s*.027,0,0,.009,1,.012)
   })
   motion((m,t,j)=>m.makeTranslation(0,hook(j),0),()=>{
    panel(ink,0,-.021,0,.119,.019,.088)
    box(yellow,0,.011,0,.109,.047,.074)
    for(let k=-1;k<=1;k++)box(ink,k*.033,.01,.04,.013,.041,.008,0,0,.511)
    for(let s of [-1,1])disc(steel,s*.027,.032,.023,.019,.028)
   },'grab')
  })
 }
 function clock(x,y,z,r){
  disc(ink,x,y,z,r+.016,.039)
  if(cars||logs){
   disc(cars?'#30628b':'#2c5a34',x,y,z+.023,r,.023)
   if(logs){
    for(let j=0;j<12;j++){
     const a=j*pi/6
     box('#c2c9cc',x+.771*r*Math.cos(a),y+.771*r*Math.sin(a),z+.04,r*.221,r*.242,.012,0,0,a+.36)
    }
    disc(silver,x,y,z+.046,r*.709,.017)
    disc(wood,x,y,z+.055,r*.295,.021)
    disc(chalk,x,y,z+.071,r*.103,.01)
   }else{
    add(silver,ring,x,y,z+.054,r*.727,r*.727,.073,0,0,0,metal)
    for(let j=0;j<3;j++)box(chalk,x,y,z+.062,r*1.45,.018,.014,0,0,j*pi/3)
    disc('#1a3f5e',x,y,z+.07,r*.255,.016)
   }
   return
  }
  disc('#f7dfb3',x,y,z+.023,r,.023)
  for(let j=0;j<12;j++){
   const a=j*pi/6
   box(ink,x+r*.811*Math.sin(a),y+r*.811*Math.cos(a),z+.038,.011,.029,.007,0,0,-a)
  }
  hasClock=true
  for(let i=0;i<2;i++){
   const len=r*(i?.73:.52)
   motion((m,t,job,hour=10.1)=>m.makeRotationZ(-hour*pi*(i?2:1/6)).setPosition(x,y,z+.043+i*.009),()=>{
    box(ink,0,len*.426,0,i?.011:.017,len,.009)
   })
  }
  disc('#594131',x,y,z+.048,.019,.014)
 }
 function ivy(x,y,z,length){
  const n=Math.ceil(length/.054)
  for(let j=0;j<=n;j++){
   const u=x+.025*Math.sin(j*.92),h=y-j*.052
   ball(j%2?'#426227':'#718e23',u,h,z,.049,.058,.041)
   fine(()=>ball(j%3?'#9eaf3d':'#558128',u+.033*Math.cos(j*2),h+.015,z+.035,.033,.032))
  }
 }
 function turbine(x,y,z){
  drum(ink,x,y+.031,z,.099,.061)
  drum(silver,x,y+.065,z,.116,.029)
  drum(deep,x,y+.084,z,.094,.021)
  motion((m,t)=>m.makeRotationY(t*2.86).setPosition(x,y+.107,z),()=>{
   for(let j=0;j<3;j++)panel(silver,0,0,0,.167,.021,.026,.1,pi*j/3)
  })
  drum(steel,x,y+.116,z,.028,.043)
 }
 function stack(x,z,top,r,banded=true){
  const brickStack=B&&banded,foot=deck+.01,barrel=top-foot-.064,rr=brickStack?r*.78:r
  if(brickStack){
   brickChimney??=makeBrick(13,44)
   add('#ffffff',taper,x,foot+barrel/2,z,r,barrel,r,0,0,0,brickChimney)
  }else drum(A?red:B?'#ad5733':ink,x,foot+barrel/2,z,r,barrel)
  const base=low-.036
  drum(steel,x,base,z,r+.031,.115)
  for(let j=0;j<2;j++){
   const y=top-.19-.27*j
   if(y<=base+.072)continue
   if(brickStack){
    const band=r*(1-.22*(y-foot-.035)/barrel)+.0031
    add('#ffdab5',brickBand,x,y,z,band,.073,band)
   }else drum(chalk,x,y,z,r+.003,.127)
  }
  drum(deep,x,top-.042,z,rr+.009,.068)
  drum(steel,x,top-.014,z,rr+.013,.028)
  drum('#0b1118',x,top+.001,z,rr*.891,.006)
  flues.push({x,y:top+.005,z,r:rr})
  if(!B&&banded&&plus){
   const h=top-.416
   drum(steel,x,h,z,r+.061,.028)
   add(yellow,ring,x,h+.097,z,r+.052,r+.052,.037,pi/2)
   for(let j=0;j<6;j++)box(yellow,x+(r+.048)*Math.sin(j*pi/3),h+.056,z+(r+.048)*Math.cos(j*pi/3),.012,.114,.012)
   fine(()=>{
    for(let s of [-1,1])box(yellow,x-r-.033,(h+.116)/2,z+s*.033,.011,h-.094,.011)
    for(let j=0;j<15;j++)box(yellow,x-r-.033,h-j*.081,z,.014,.012,.077)
   })
  }
 }


 if(custom){
  // Animate nested groups in local coordinates for all registered plans.
  // Some silhouettes consist of many short components. The author can
  // reserve a minimum subset independently of the per-instance size test.
  const retain=(draw,level=0)=>{
   const first=parts.length
   draw()
   for(let n=first;n<parts.length;n++)parts[n].lod=Math.min(level,parts[n].lod)
  }
  function platform(...args){
   box(...args)
   parts[parts.length-1].platform=true
  }
  const d={solid,features,metric,k,l,v,A,B,C,deck,small,plus,full,retain,platform,threshold,steel,ink,deep,silver,chalk,ochre,red,yellow,teal,copper,wood,
   add,box,panel,drum,disc,ball,tube,glow,shade,pool,place,fine,motion:localMotion,glass,rail,lampAt,warning,
   brick,plant,tree,worker,crate,pallet,clock,ivy,turbine,stack,van,guard,bollard,sideWindow,ducts,dispatch,ramp,
   flat,round,taper,cap,elbow,ring,metal,bulb,glassMat:factoryGlass,factoryGlass,shadow,aura,gable,half,tooth}
  const h=DistrictPlans.draw(d)
  const result={k,v,parts,joints,props,flues,h,hasClock,station:k===25,fire:k===14,entryPlan,entrance:!!entryPlan,dispatch:d.orders?dispatch:null,continuous:!!d.continuous}
  plans.set(key,result)
  return result
 }

 // A single unbroken opening, with enough depth to see the workbench,
 // rollers and machines between the jambs from either side.
 const X=C?-.186:0,Z=.12,back=-.668,span=C?1.304:1.602
 const left=X-span/2,right=X+span/2,bay=A?.089:X,opening=B?.683:.719
 const lintel=small?(furniture?.51:.473):l===2?(crane?.583:.533):.611
 const bd=(Z+back)/2,bw=Z-back
 box(B?'#d1b89b':'#bfbcb1',X,.029,bd,span,.07,bw)
 box(B?'#cbb49a':'#b0ad9f',0,.027,.526,1.862,.066,.827)
 shade(X,deck+.001,-.225,2.39,1.847)
 shade(bay,deck+.002,Z+.016,.966,.561)
 fine(()=>{
  if(B){
   for(let j=0;j<12;j++){
    const z=Z+(j+.45)*.067
    for(let i=0;i<11;i++){
     const u= -.9+i*.168+(j%2)*.081
     box(['#cdb59b','#dac2a1','#d1b99d','#d8bd99'][(i*13+j*7+i*j)%4],u,deck+.002,z,.161,.005,.063)
    }
   }
  }else{
   for(let x of [-.71,-.36,0,.36,.71])box('#968c7e',x,deck+.001,.56,.006,.002,.745)
   for(let z of [.37,.665,.872])box('#968c7e',0,deck+.001,z,1.89,.002,.007)
  }
 })
 // Meet the back wall at its inner edge. A return extending all the
 // way through it would paint two sets of bricks on the rear elevation.
 face(X,(deck+low)/2,back+.052,span,low-deck,.104)
 for(const s of [-1,1]){
  const end=s<0?left:right,jamb=bay+s*opening/2
  const x=(end+jamb)/2,w=Math.abs(end-jamb)
  face(x,(deck+low)/2,bd+.052,w,low-deck,bw-.104)
  box(A?teal:B?'#a8886c':ink,x,.162,Z+.005,w,.204,.029)
  box(A?teal:B?'#997961':ink,end,.162,bd,.023,.203,bw)
  if(s===-1){
   // A small side entrance for the shift crew, outside the loading bay.
   const entryX=B?-.609:x-.008,at=Z+.073
    StreetEntry.swing({metric,box,add,threshold,motion:localMotion},entryX,.081,at+.01,.211,.392,ink,{role:'staff door'})
    box(trim,entryX,.419,at+.018,.255,.035,.131)
    glow('#ffdc92',entryX,.393,at+.049,.144,.015,.023)
  }
  if(!B){
   fine(()=>{
    for(let i=0;i<Math.ceil(w/.053);i++)box(A?'#d6c3ab':'#303b4b',end-s*(i+.43)*.052,(low+.232)/2,Z+.004,.009,low-.232,.016)
    for(let i=0;i<15;i++)box(A?'#d6c3ab':'#303b4b',end,(low+.232)/2,back+i*.053,.017,low-.232,.012)
   })
   box(trim,end,low*.5+.034,Z,.049,low-.055,.065)
   box(trim,end,low*.5+.034,back,.051,low-.051,.062)
  }
  box(ink,jamb,(deck+lintel)/2,Z-.114,.045,lintel-deck,.264)
  if(A)warning(jamb,(deck+lintel)/2,Z+.046,lintel-deck)
  else if(!B)panel(steel,jamb,(deck+lintel)/2,Z+.032,.069,lintel-deck,.062)
  const xw=bay+s*(opening/2-.018)
  for(let j=0;j<2;j++){
   panel(steel,xw,lintel-.098-j*.091,-.078,.023,.063,.211)
   box(j?'#e79731':'#6bad6a',xw,lintel-.098-j*.091,.032,.016,.034,.017)
  }
  panel(ink,xw,lintel*.47,-.118,.018,lintel-.118,.122)
 }
 face(bay,(lintel+low)/2,bd+.052,opening,low-lintel,bw-.104)
 box(ink,bay,lintel+.005,Z+.021,opening+.057,.06,.055)
 box('#2e2a28',bay,(deck+lintel)/2,back+.113,opening,lintel-deck,.039)
 if(!B)for(let j of [-1,1])box(yellow,bay+j*(opening/2-.014),deck+.004,.425,.016,.006,.59)
 box('#68605b',bay,deck+.003,Z-.212,opening,.006,.446)
 processLine()
 pool(bay,deck+.009,Z+.07,.94,1.08)
 pool(bay,deck+.01,.566,1.052,.704)
 add('#ffffff',flat,bay,.319,Z+.036,.84,.608,.012,0,0,0,aura)
 if(!A)for(const s of [-1,1])lampAt(bay+s*(opening/2+.075),lintel-.086,Z+.032)
 // Shared switchgear, safety bollards and bracing.
 function cabinet(x,z,h=.263){
  panel(steel,x,deck+h*.5,z,.142,h,.089)
  panel(silver,x,deck+h*.51,z+.046,.12,h*.91,.021)
  box(ink,x+.041,deck+h*.44,z+.065,.01,.046,.01)
  box(yellow,x-.015,deck+h*.674,z+.066,.034,.032,.006,0,0,pi/4)
  for(let j=0;j<3;j++)box(ink,x-.014,deck+.029+j*.015,z+.061,.068,.005,.01)
 }
 function bollard(x,z,h=.157){
  drum(ink,x,deck+.009,z,.035,.019)
  drum(B?ink:yellow,x,deck+h*.5,z,.02,h)
  for(let j=0;j<2;j++)drum(B?steel:ink,x,deck+h*(.35+j*.48),z,.022,.027)
 }
 function guard(x,z,w){
  solid('rail',x,.15,z,w+.036,.157,.04)
  for(const u of [x-w/2,x+w/2])bollard(u,z,.107)
  drum(yellow,x,.17,z,.021,w,0,pi/2)
  for(let i=-1;i<=1;i++)drum(ink,x+i*w*.316,.17,z,.022,w*.132,0,pi/2)
 }
 function ribRoof(x,y,z,w,d,h,rim){
  add(rim,gable,x,y,z,w,h,d)
  for(let s of [-1,1]){
   const slope=-s*Math.atan2(h,w/2),len=Math.hypot(w/2,h)
   panel(rim,x+s*w*.25,y+h*.5+.014,z,len+.047,.04,d+.058,0,0,slope)
   panel(trim,x+s*w*.25,y+h*.5+.015,z+d/2+.036,len+.051,.042,.022,0,0,slope)
   fine(()=>{
    for(let j=0;j<11;j++)box(steel,x+s*w*.25,y+h*.5+.039,z+(j/10-.5)*d,len+.035,.012,.013,0,0,slope)
   })
  }
  panel(ink,x,y+h+.035,z,.067,.036,d+.088)
 }
 function sideWindow(s,x,y,z,w,h,cols=4,rows=2,hot=false){
  place(x,y,z,s*pi/2,()=>glass(0,0,0,w,h,cols,rows,hot))
 }
 function ducts(x,y,z,h,r,c,side){
  // Flanged pipe and elbow returning horizontally to the main building.
  const radius=r/.38,dx=side*radius
  drum(c,x,y+h/2,z,r,h)
  for(let j=0;j<=3;j++)drum(trim,x,y+h*j/3,z,r+.011,.023)
  add(c,elbow,x-dx,y+h,z,radius,radius,radius,0,side<0?pi:0,0,metal)
  drum(c,x-dx-side*.125,y+h+radius,z,r,.251,0,pi/2)
  drum(trim,x-dx-side*.06,y+h+radius,z,r+.011,.023,0,pi/2)
 }
 if(A){
  const n=small?1:full?3:2,section=(span-.303)/n,top=small?.172:.217
  // Daylight workshop. The glazing occupies the vertical face of each sawtooth.
  for(let j=0;j<n;j++){
   const x=left+section*(j+.5)
   add(chalk,tooth,x,low,bd,section,top,bw)
   panel(logs?'#36483b':furniture?'#955038':cars?'#314c64':'#2b5864',x-.009,low+top*.5+.019,bd,Math.hypot(section,top)+.055,.032,bw+.071,0,0,Math.atan2(top,section))
   panel(teal,x+section/2,low+top+.03,bd,.043,.04,bw+.087)
   sideWindow(1,x+section/2+.006,low+top*.57,bd,bw-.044,top*.81,6,2)
   fine(()=>{
    for(let j=-2;j<=2;j++)box('#c3b297',x+j*section*.17,low+top*(.25+j*.085),Z+.006,.01,top*(.5+j*.17),.014)
   })
  }
  panel(teal,right-.136,low+.017,bd,.354,.05,bw+.067)
  fine(()=>{
   for(let i=0;i<=6;i++)box('#347278',right-.289+.047*i,low+.046,bd,.013,.013,bw+.075)
  })
  if(l>=2)turbine(right-.133,low+.041,-.114)
  if(full)turbine(right-.133,low+.041,-.442)
  for(const s of [-1,1])sideWindow(s,s<0?left-.011:right+.011,low*.664,bd,bw-.188,low*.28,5)
  if(!small){
   const ox=-.523,oz=.267,oy=low-.284
   box(trim,ox,oy,oz-.051,.702,.074,.398)
   glass(ox,oy+.158,oz+.115,.606,.241,4,2,true)
   for(const side of [-1,1])sideWindow(side,ox+side*.312,oy+.158,oz-.022,.248,.239,2,2,true)
   box(trim,ox,oy+.331,oz-.025,.687,.084,.368)
   for(let s of [-1,1])box(teal,ox+.319*s,oy+.167,oz+.119,.035,.288,.034)
   for(let i=0;i<12;i++)box('#2c737a',ox+(i-5.5)*.056,oy+.33,oz+.164,.012,.069,.013)
   if(full){
    panel(silver,ox+.117,oy+.444,oz+.022,.229,.15,.143)
    for(let j=0;j<5;j++)box(steel,ox+.117,oy+.401+j*.019,oz+.094,.167,.009,.006)
    rail(ox-.202,oy+.371,oz+.137,.262,2)
    plant(ox-.202,oy+.371,oz+.024,.191)
    plant(ox+.223,oy+.037,oz+.179,.143)
   }
  }
  // Keep conduits left of the staff door and the switchboard between
  // the right jamb and the loading bay, including on a narrow site.
  for(const x of [-.752,-.708])drum(steel,x,low*.421,.18,.016,low*.667)
  cabinet(-.374,.207)
  lampAt(-.355,lintel-.091,Z+.016)
  lampAt(.641,lintel-.022,Z+.018)
  panel(trim,bay,lintel+.078,Z+.136,.825,.042,.303,.165)
  for(let j=-6;j<=6;j++)panel(trim,bay+.061*j,lintel+.101,Z+.136,.01,.011,.301,.165)
  box(yellow,bay,lintel+.035,Z+.28,.82,.025,.023)
  if(plus)glass(.443,low-.161,Z+.018,.529,.197,5,2)
  stack(-.644,-.756,low+.789+(full?.164:0),.087)
  if(l>=2)stack(-.31,-.778,low+.826+(full?.125:0),.087)
  if(l>=2&&!logs&&!furniture){
   pallet(.643,.363,.293,.29)
   load(.643,deck+.063,.363)
   if(plus&&!logs&&!cars&&!furniture)load(.643,deck+.263,.363)
  }
  if(!plus){pallet(.637,.692,.272,.234);crate(.637,deck+.069,.692)}
  tree(-.701,.659,.875)
  plant(-.761,deck,.844,.308,2)
  if(full){guard(.309,.898,.432);plant(.764,deck,.868,.232,1)}
  if(plus)worker(-.379,deck,.554,1.673)
  bollard(-.299,.303)
 }

 if(B){
  const crown=low+(small?.046:.197),pitch=small?.153:.272,stone='#eec18c'
  const slate=logs?'#406455':furniture?'#8d4a34':cars?'#254c69':foundry?'#52423e':'#454759'
  function arch(x,y,z,w,h,capH,n,bayOpen=false){
   // Semicircular fanlight and individually angled stone voussoirs.
   const spring=y+h
   if(!bayOpen){
    glass(x,y+h/2,z,w,h,n,Math.max(2,Math.round(h/.122)),true)
    add(ink,half,x,spring,z+.019,w+.034,2*capH+.026,.01)
    add('#debd00',half,x,spring,z+.022,w,2*capH,.01,0,0,0,factoryGlass)
    for(let j=1;j<n;j++){
     const dx=j/n*2-1,dh=capH*Math.sqrt(1-dx*dx)
     box(ink,x+dx*w/2,spring+dh/2,z+.032,.013,dh,.014)
    }
    box(ink,x,spring,z+.029,w,.017,.022)
   }else{
    add('#332c28',half,x,spring,z+.012,w,2*capH,.01)
    for(let i=0;i<3;i++)glow('#ffc160',x+(i-1)*.135,spring+.033,z+.019,.097,.027,.017)
   }
   const count=n*2+3,rx=w*.5+.036,ry=capH+.028
   for(let j=0;j<count;j++){
    const a=pi*(j+.5)/count
    const length=Math.hypot(rx*Math.sin(a),ry*Math.cos(a))*pi/count
    box(j===(count>>1)?'#ffe3b0':j%2?stone:'#f6d5a4',x+rx*Math.cos(a),spring+ry*Math.sin(a),z+.032,length*.973,(j===(count>>1)?.09:.057),.072,0,0,Math.atan2(-ry*Math.cos(a),rx*Math.sin(a)))
   }
  }
  // Wider central nave and twin flanking wings.
  for(let s of [-1,1]){
   const x=s*.619
   ribRoof(x,low,bd,.389,bw,.137,slate)
   for(const u of [s*.787,s*.431]){
    brick(u,low/2+.015,.145,.079,low-.031,.129)
    for(let y of [.127,low-.014])box(stone,u,y,.15,.109,y<.2?.155:.07,.16)
   }
   if(s>0)arch(x,.202,.137,.179,small?.163:.196,.083,2)
   if(plus)arch(x,.62,.136,.182,low-.75,.106,2)
   if(!small&&s>0)plant(x,.147,.215,.213,1)
   for(let j=0;j<3;j++){
    const z=back+.141+j*.247
    place(s*(.804),0,z,s*pi/2,()=>arch(0,low*.29,.01,.132,low*.47,.083,2))
   }
   if(!small)box(stone,s*.367,lintel*.54,Z+.054,.057,lintel-.024,.115)
  }
  brick(0,(lintel+crown)/2,.127,.861,crown-lintel,.138)
  brick(0,low+.5*(crown-low),bd,.868,crown-low,bw)
  add('#ffffff',gable,0,crown,bd+.036,.863,pitch,bw+.081,0,0,0,brickWall)
  ribRoof(0,crown+.003,bd+.033,.89,bw+.088,pitch,slate)
  // Brick tympanum sits in front of the roof slab.
  add('#ffffff',gable,0,crown-.001,.219,.864,pitch,.023,0,0,0,brickWall)
  for(let s of [-1,1]){
   box(stone,s*.222,crown+pitch/2+.013,.239,Math.hypot(.473,pitch),.044,.058,0,0,-s*Math.atan2(pitch,.445))
   brick(s*.423,crown/2+.033,.2,.069,crown-.036,.062)
   for(let h of [.142,crown])box(stone,s*.423,h,.2,.106,h<.2?.147:.085,.118)
   for(let j=1;j<5;j++)box('#a8442e',s*j*.079,crown+(1-j*.182)*pitch-.044,.232,.039,.082,.026)
  }
  box(stone,0,crown+pitch+.035,.216,.098,.132,.12)
  box('#ffe4b2',0,crown+pitch+.099,.219,.129,.053,.149)
  arch(0,deck,.203,opening,lintel-deck-.025,.081,5,true)
  if(!small){
   const h=crown-.163-lintel-.223
   if(h>.01)arch(0,lintel+.126,.205,.568,h,.133,6)
   clock(0,crown+.045,.256,small?.087:.123)
  }
  if(small)clock(0,crown-.006,.26,.085)
  stack(.606,-.762,crown+.689+(full?.253:0),.143)
  if(full)stack(-.555,-.601,crown+.3,.075,false)
  if(plus){
   const x=.847
   ducts(x,.231,-.181,low-.415,.054,'#7d9886',1)
   ducts(x,.163,.047,low*.361,.044,'#778a74',1)
   drum('#879e80',x,.263,.029,.088,.362)
   for(let j of [0,1])drum(copper,x,.115+j*.284,.029,.096,.021)
   disc(chalk,x,.356,.123,.042,.017)
   box(ink,x,.363,.135,.009,.043,.013,0,0,.832)
  }
  if(full){
   // Twin skylights set into the slate roof.
   for(let s of [-1,1]){
    const a=-s*Math.atan2(pitch,.445)
    panel(ink,s*.239,crown+pitch*.5+.056,-.301,.224,.033,.406,0,0,a)
    for(let i=0;i<5;i++)panel('#96acb6',s*.239,crown+pitch*.5+.081,-.448+i*.075,.203,.016,.059,0,0,a)
   }
   ivy(-.387,1.176,.271,.532);ivy(-.777,.723,.251,.419)
   ivy(-.486,1.105,.238,.352)
   plant(.628,.571,.221,.303,1)
   for(let j=0;j<7;j++)ball('#b76bcc',.724+.023*Math.sin(j),.729-.031*j,.304,.031,.038)
  }
  if(l>=2)van(.586,.52)
  if(!logs&&!furniture){
   pallet(-.837,.475,.211,.406)
   crate(-.837,.125,.384)
   crate(-.837,.125,.57)
   if(!small)crate(-.837,.295,.384)
  }
  if(plus)worker(.841,deck,.43,-1.159)
  for(let s of [-1,1]){
   bollard(s*.309,.89,.14)
   plant(.741*s,deck+.04,.859,.303,s+1)
   for(let j=0;j<7;j++)ball(['#ef6c93','#ffa5b2','#ffd581'][j%3],s*.741+.115*Math.cos(j*2.4),.267+.027*Math.sin(j*3.5),.889+.023*Math.sin(j*2.4),.035,.032)
   box('#87592d',.741*s,deck+.02,.859,.283,.054,.12)
   for(let j=0;j<2;j++)box(ink,.741*s,.124+.047*j,.859,.314,.012,.138)
   if(full){
    drum(ink,s*.837,.289,.627,.016,.44)
    drum(ink,s*.837,.114,.627,.041,.12)
    add('#ffce70',sphere,s*.837,.532,.627,.046,.082,.046,0,0,0,bulb)
    add(ink,cone,s*.837,.624,.627,.068,.078,.068)
    drum(ink,s*.837,.473,.627,.055,.021)
    pool(s*.837,deck+.009,.627,.539,.652)
   }
  }
 }
 if(C){
  const main=low+.099,ridge=main+.218
  box(body,X,low+.051,bd,span,.102,bw)
  ribRoof(X,main,bd,span,bw,.211,'#434e62')
  add(body,gable,X,main,Z+.015,span-.041,.212,.022)
  fine(()=>{
   for(let j=1;j<=21;j++){
    const r=(j/22-.5)*span,h=.211*(1-Math.abs(j/11-1))
    box('#273643',X+r,main-.043+h/2,Z+.029,.009,h+.105,.011)
   }
  })
  if(!small){
   glass(X,main-.138,Z+.032,span-.219,.188,9,2,true)
   for(const s of [-1,1])sideWindow(s,X+s*span*.5,main-.147,bd,bw-.087,.159,5,2,true)
   panel(ink,X,lintel+.037,.185,.857,.071,.197)
   cabinet(X+.506,.197,.322)
  }
  if(full){
   box(ink,X,ridge+.083,bd-.062,.555,.213,.562)
   glass(X,ridge+.11,bd+.222,.475,.103,5,1)
   panel('#435263',X,ridge+.212,bd-.062,.637,.044,.621)
   for(let j=-3;j<=3;j++)panel(steel,X+j*.091,ridge+.241,bd-.062,.014,.017,.625)
   for(let j=0;j<3;j++)panel(steel,X+.282,ridge+.046+j*.052,bd-.062,.021,.021,.531)
  }
  stack(-.665,-.789,main+.874,.083)
  if(l>1)stack(-.323,-.786,main+.863,.086)
  // Riveted tanks, gauge hoops and service platforms on the utility side.
  const tanks=full&&!logs?3:plus?2:1
  for(let j=0;j<tanks;j++){
   const x=.698,z=.088-j*.341,h=low+.257+(j===1?.218:j===0?0:-.057)
   drum('#a3b1b6',x,(h+deck)/2,z,.159,h-deck)
   add(silver,cap,x,h,z,.159,.106,.159,0,0,0,metal)
   for(let a=0;a<=4;a++)drum(steel,x,deck+.047+(h-deck-.054)*a/4,z,.164,.018)
   drum(ink,x,h+.084,z,.092,.097)
   drum(silver,x,h+.142,z,.116,.022)
   drum(steel,x,h+.184,z,.051,.078)
   drum(silver,x,h+.22,z,.071,.022)
   add(yellow,ring,x,h+.224,z,.134,.134,.036,pi/2)
   for(let a=0;a<6;a++)box(yellow,x+.123*Math.cos(a*pi/3),h+.182,z+.123*Math.sin(a*pi/3),.011,.092,.012)
  }
  ducts(.677,.121,.289,main*.496,.061,silver,1)
  drum(steel,.299,.121+main*.496+.061/.38,.199,.072,.201,pi/2)
  disc(ink,.299,.121+main*.496+.061/.38,.143,.091,.047)
  panel(steel,.691,.283,.274,.377,.039,.198)
  rail(.702,.304,.353,.34,3)
  if(plus){
   ducts(.897,.192,.069,main*.546,.037,steel,1)
   place(.906,0,-.248,pi/2,()=>rail(0,.493,0,.811,5))
   panel(ink,.865,.47,-.248,.147,.056,.839)
  }
  if(!small){
   const h=.935+(furniture?.043:0)
   for(let s of [-1,1]){
    const x=bay+(s<0?-.681:.539)
    box(steel,x,.096,.446,.161,.072,.183)
    box(yellow,x,h*.5+.056,.446,.079,h-.098,.104)
    for(let j of [-1,1])box('#ffb625',x,h*.5+.047,.446+j*.097,.044,h-.071,.039,-j*.281)
    box('#d57913',x,h-.048,.446,.144,.059,.173)
    box(yellow,x-s*.064,h-.12,.446,.068,.245,.068,0,0,s*.737)
    for(let j=0;j<3;j++)box('#c57915',x,h*.211+j*.116,.446,.023,.024,.289-j*.061)
   }
   panel('#c77614',bay,h,.446,1.285,.096,.144)
   for(let j=-3;j<=3;j++){
    panel(yellow,bay+.183*j,h,.522,.014,.096,.018)
    fine(()=>disc(steel,bay+.183*j,h,.532,.009,.01))
   }
   for(let j of [-1,1])box(yellow,bay,h+.055*j,.446,1.327,.027,.198)
   rail(bay,h+.071,.536,1.261,7,'#ffcf28')
   gantry(h)
  }
  worker(.229,deck,.736,-1.796,true)
  if(plus)worker(-.573,deck,.62,1.381,true)
  guard(.401,.907,.402)
  tree(-.821,.693,.928,true)
  if(l>=2)tree(.791,.675,.756,true)
  for(let s of [-1,1]){
   plant(.765*s,deck,.842,.246,2)
   for(let j=0;j<3;j++)ball(j%2?'#93836a':'#af9a84',s*(.659+.098*j),.098,.902,.056,.063)
  }
 }


 // Production-specific machinery and cargo remain recognisable across regions.
 // We reserve the actual driveway and the two paths either side of the belt.
 function timberRack(x,z,n){
  for(let a of [-1,1]){
   box('#76462c',x+a*.143,.115,z,.037,.108,.23)
   box(steel,x+a*.155,.196,z-.079,.017,.253,.017)
  }
  for(let j=0;j<n;j++){
   for(let a of [-1,1])box(j%2?'#e3ac68':'#bc783e',x,.177+j*.045,z+a*.046,.342,.038,.082)
  }
  box(ink,x,.195+n*.045,z,.379,.023,.259,.091)
 }
 function chair(x,z){
  for(let s of [-1,1]){
   box(wood,x+s*.073,.209,z-.072,.022,.277,.023)
   box(wood,x+s*.073,.127,z+.069,.022,.136,.022)
  }
  box('#cd8d48',x,.174,z,.182,.03,.173)
  box('#486e6e',x,.201,z,.161,.03,.166)
  for(let j=0;j<3;j++)box('#cd8d48',x,.254+j*.036,z-.074,.178,.026,.024)
 }
 function endWall(){
  const top=low*.701
  if(!small)glass(X,top,0,span*.62,.183,7,2)
  for(let a of [-1,1]){
   box(steel,X+a*.512,.244,.01,.038,.376,.061)
   panel(accent,X+a*.187,.288,.01,.327,.193,.04)
   for(let j=0;j<5;j++)panel(ink,X+a*.187,.226+.031*j,.034,.295,.014,.019)
  }
  if(!small)panel(steel,X,.411,.052,.717,.026,.117,.147)
 }
 place(2*X,0,back-.011,pi,endWall)
 // Regional workshops have a common site envelope. The roof fittings,
 // sign and side equipment show what the factory makes from a distance.
 if(logs){
  // Timber frame, façade battens and an open-ended stack of drying lumber.
  if(!C){
   for(let j of [-1,1]){
    const x=j*(B?.414:.784)
    box('#75412c',x,low*.533,.185,.053,low-.08,.062)
    for(let r of [.185,.412])box(ink,x,r,.189,.065,.028,.069)
   }
   if(!small){
    const y=B?low+.203:low-.052
    for(let j=0;j<7;j++)box(j%2?'#784324':'#955c35',-.239+j*.079,y,.243,.062,.047,.035)
   }
  }
  if(B)place(-.824,0,.448,pi/2,()=>timberRack(0,0,plus?5:3))
  else if(A)timberRack(.656,.399,plus?5:3)
  else timberRack(.647,-.576,4)
  const bladeX=bay-(C?.361:.369)
  box(wood,bladeX,.197,.227,.102,.269,.159)
  motion((m,t,j)=>m.makeRotationX(j.feed*8*pi).setPosition(bladeX,.352,.215),()=>{
   drum(silver,0,0,0,.109,.018,0,pi/2)
   for(let j=0;j<12;j++)box(steel,0,.102*Math.cos(j*pi/6),.102*Math.sin(j*pi/6),.022,.029,.019,.261+j*pi/6)
   drum(ink,0,0,0,.029,.033,0,pi/2)
  })
  if(!small){
   const x=X+.031
   for(let j=0;j<5;j++)box('#95512d',x+(j-2)*.14,low+.009,back-.052,.074,.273,.221)
   panel('#49503a',x,low+.166,back-.092,.783,.037,.27,.185)
  }
 }else if(furniture){
  if(!C){
   const start=lintel+(B?.087:.139)
   for(let j=0;j<11;j++){
    const x=bay+(j-5)*.069,c=j%2?'#2f7569':'#f4dfad'
    box(c,x,start,.291,.069,.028,.213,.222)
    box(c,x,start-.044,.394,.069,.061,.019)
   }
   if(plus)for(let j of [-1,1]){
    const x=bay+j*.405
    box('#855439',x,start-.081,.298,.017,.012,.24,.647)
   }
  }
  chair(B?-.836:A?.685:.443,B?.415:A?.405:.701)
  if(plus){
   for(let s of [-1,1]){
    const x=s<0?left+.053:right-.053
    box(wood,x,low*.678,Z+.11,.068,low*.543,.083)
    for(let j=0;j<5;j++)box('#9a4b2e',x,low*.56+j*.074,Z+.161,.112,.042,.04)
   }
  }
 }else if(cars){
  // A counterweighted spot-welding arm reaches only as far as the
  // workpiece. The yellow break in the stripe marks the operator area.
  const x=bay-.372,z=B?.308:.286,sign=1
  drum(ink,x,.096,z,.067,.066)
  drum('#e97a22',x,.199,z,.046,.163)
  disc(ink,x,.291,z,.058,.089)
  motion((m,t,j)=>m.makeRotationZ(sign*(.13-.492*j.press)).setPosition(x,.288,z),()=>{
   box('#ea781d',0,.077,0,.062,.173,.057)
   disc('#404758',0,.158,0,.053,.071)
   disc(silver,0,.158,.036,.024,.008)
   box('#f59225',sign*.093,.158,0,.173,.042,.044)
   drum(ink,sign*.156,.137,0,.029,.069)
   tube(silver,sign*.156,.097,0,.011,.043)
  })
  if(!small&&!B){
   const x=A?.474:X
   const y=A?low-.076:low+.136
   const z=A?.202:.187
   disc(ink,x,y,z,.087,.027)
   disc(silver,x,y,z+.018,.062,.017)
   for(let i=0;i<3;i++)box('#306e95',x,y,z+.032,.105,.019,.01,0,0,i*pi/3)
   disc(chalk,x,y,z+.043,.017,.006)
  }
 }else if(foundry){
  for(let s of [-1,1]){
   const x=bay+s*(opening*.5+.014)
   box('#753320',x,.171,.184,.086,.217,.059)
   for(let j=0;j<2;j++)glow('#ffad41',x,.151+j*.048,.217,.053,.016,.009)
  }
  if(!small){
   for(let j of [-1,1]){
    const u=left-.059
    drum(copper,u,low*.778,-.183+.172*j,.044,low*.416)
    drum(silver,u,low*.914,-.183+.172*j,.055,.023)
    drum('#4f5050',u,low*1.02,-.183+.172*j,.057,.036)
   }
  }
  const x=bay+(B?-.425:.401),z=.272
  drum(ink,x,.143,z,.078,.163)
  drum(copper,x,.238,z,.091,.052)
  add('#ff830b',round,x,.266,z,.073,.016,.073,0,0,0,bulb)
  add('#ffffff',flat,x,.312,z+.074,.419,.431,.018,0,0,0,aura)
  for(let s of [-1,1])disc(steel,x+s*.072,.206,z+.065,.021,.038)
  if(plus){
   for(let j=0;j<3;j++){
    const u=left-.061-j*.023
    drum(j%2?'#bb6840':steel,u,low*.504,-.364+.113*j,.026,low*.918)
    for(let r of [.19,.49,.88])drum(copper,u,r*low,-.364+.113*j,.036,.031)
   }
  }
 }
 if(full){
  // Service grilles and platform work lamps.
  for(let i=0;i<2;i++){
   const z=-.533+i*.221
   place(left-.022,0,z,-pi/2,()=>{
    panel(steel,0,.298,.01,.183,.162,.074)
    for(let j=0;j<6;j++)box(ink,0,.246+j*.019,.055,.142,.012,.022)
   })
  }
  if(!B)for(let s of [-1,1]){
   const x=bay+s*(C?.516:.325)
   const y=C?.692:lintel+.018
   if(C)box(ink,x,y+.029,.344,.12,.043,.152)
   glow('#ffe68a',x,y,.301,.079,.013,.032)
   add('#ffffff',flat,x,y-.036,.325,.362,.227,.018,0,0,0,aura)
   pool(x,deck+.012,.508,.564,.534)
  }
 }

 // Utility yard behind each building. Distinct material stacks are visible
 // from the streets behind the plant too.
 const service=B?-.084:.316
 if(logs){
  for(let j=0;j<(plus?2:1);j++)place(service-.142+j*.314,deck,-.792,pi/2,()=>load(0,0,0))
 }else if(furniture){
  for(let i=0;i<l+2;i++)box(i%2?'#daa15a':'#b66c37',service,.091+i*.046,-.789,.571,.044,.216)
  for(let j of [-1,1])box(steel,service+j*.191,deck+(l+2)*.023,-.789,.024,(l+2)*.046+.016,.229)
 }else if(foundry){
  for(let j=-1;j<=1;j++)load(service+.211*j,deck,-.781)
 }else{
  for(let j=0;j<=1;j++)cabinet(service+j*.189-.153,-.781,.286+j*.132)
 }
 const h=Math.max(...flues.map(f=>f.y))
 const result={k,v,parts,joints,props,flues,h,dispatch,hasClock,production:true,entryPlan,entrance:!!entryPlan}
 plans.set(key,result)
 return result
}

// Small prelit volume impostor. A lobe cluster is sampled only once on the CPU,
// then the whole district's stack plumes can drift in one instanced draw.
let cloudMap
function cotton(){
 const n=112,data=new Uint8Array(n*n*4),lobes=[[0,0,.72,.06]]
 for(let j=0;j<9;j++){
  const a=j*2.39996,r=.25+.12*(.5+.5*Math.sin(j*13))
  lobes.push([.55*Math.sin(a),.537*Math.cos(a),r,.21*Math.sin(j*5)])
 }
 for(let i=0;i<n*n;i++){
  const x=((i%n)+.5)*2/n-1,y=(Math.floor(i/n)+.5)*2/n-1
  let d=0,value=0
  for(const [a,b,r,off] of lobes){
   const u=x-a,v=y-b,t=r*r-u*u-v*v
   if(t<=0)continue
   const z=Math.sqrt(t)
   d=Math.max(d,z)
   const mix=Math.min(1,z*.84/r)
   value=Math.max(value,(.63+.31*(v-.72*u+.59*z)/r+.13*off)*mix+.38*(1-mix))
  }
  const light=Math.min(1,Math.max(0,value*.76+.19+.22*y-.094*x))
  const alpha=Math.max(0,Math.min(1,d*4.9))*(1-Math.max(0,(x*x+y*y-.59)/.46))
  for(let j=0;j<3;j++)data[i*4+j]=Math.round(255*light)
  data[i*4+3]=Math.round(Math.max(0,255*alpha))
 }
 const map=new T.DataTexture(data,n,n)
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
const clockTime={value:0}
let vapor
function smokeMaterial(){
 if(vapor)return vapor
 cloudMap??=cotton()
 return vapor=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{puff:{value:cloudMap},time:clockTime,night:glazingNight},
  vertexShader:`
   uniform float time;varying vec2 q;varying float alpha;
   void main(){
    if(instanceColor.b<0.){gl_Position=vec4(2.,2.,2.,1.);q=uv;alpha=0.;return;}
    bool smallFire=instanceColor.g>1.5;
    float seed=fract(instanceColor.g);
    bool base=instanceColor.r<0.;
    float age=base?.017:fract(time*.161+instanceColor.r);
    float salt=seed*125.31;
    float w=age*age*.82+age*.49;
    float lift=age*(1.64-.633*age);
    float dx=.037*sin(age*17.+salt+time)+.071*sin(age*9.+time);
    float dz=.087*sin(age*9.+salt-time*.42);
    float size=instanceColor.b*(1.61+age*3.7)+age*.34;
    vec3 drift=vec3(w+age*dx,lift+age*.084*sin(11.*age+salt),-.284*w+age*dz);
    if(smallFire){drift*=vec3(.665,.812,.696);size*=.71;}
    mat4 mv=modelViewMatrix*instanceMatrix;
    vec4 eye=mv*vec4(drift,1.);
    float a=seed*6.283+age*.68;
    vec2 xy=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy;
    eye.xy+=xy*size*length(mv[0].xyz)*vec2(1.16,1.);
    alpha=base?.79:(.66+.17*sin(salt))*(1.-smoothstep(.58,1.,age))*smoothstep(-.04,.072,age);
    if(smallFire)alpha*=.44;
    q=uv;
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   uniform sampler2D puff;uniform float night;varying vec2 q;varying float alpha;
   void main(){
    vec4 d=texture2D(puff,q);
    vec3 c=mix(vec3(.31,.279,.278),vec3(1.,.963,.913),d.r);
    c=mix(c,c*vec3(.31,.393,.483),night);
    gl_FragColor=vec4(c,d.a*alpha);
   }`
 })
}
function add(tile,p,k,l,i,v,pop,features){
 const model=plan(k,l,v,features,StreetEntry.metric(p.scale))
 p.updateMatrix()
 const base=p.matrix.clone()
 const site={rank:tile.works.length,model,base,pop,index:i,pad:k===29,plumes:[],phase:((i*91+tile.c.i)%103)*.271}
 site.storeys=RoomPlans.storeys(k,l,v,features)
 site.finish=p.finish||Finishes.address(tile.c,i,k)
 tile.works.push(site)
 if(tile.lots?.[i]){
  tile.lots[i].entryPlan=model.entryPlan
  tile.lots[i].stoop=null
  StreetEntry.install(tile,p,site)
  Fascia.install(tile,p,site)
 }
 if(p.stoveFlue){site.stove=true;if(tile.power?.served[i]===false||(i+tile.c.i)%3===0)tile.flues.push({site,mouth:p.stoveFlue.clone().applyMatrix4(base),r:.021+.007*(i%3)})}
 for(const f of model.flues){
  const mouth=V(f.x,f.y,f.z).applyMatrix4(base)
  tile.flues.push({site,mouth,r:f.r})
 }
 return model.h
}
const matrix=M(),scale=V()
function pose(site,time,local,doorsOnly=false){
 const t=time+site.phase,job=doorsOnly?site.job:site.model.station?(site.job||{step:0,green:false}):site.model.dispatch?.(t,site.job??={seed:site.model.production?Math.floor(site.phase*19):0})
 for(const joint of site.model.joints){
  if(doorsOnly&&!joint.leaf)continue
  const parent=joint.parent?site.joints[joint.parent.index]:site.base
  const interest=joint.role==='cat'||joint.role==='tail'?site.catInterest||0:0
  joint.fn(site.joints[joint.index],t,job,local,site.away,Math.max(site.entry||0,site.guestOpen||0,interest)).premultiply(parent)
 }
}
function assemble(tile,root,pop){
 const groups=new Map()
 for(const site of tile.works)if(site.pop===pop){
  site.joints=site.model.joints.map(()=>M())
  site.moving=[]
  pose(site,0)
  for(const part of site.model.parts){
   const id=part.geo.id+':'+part.mat.id
   if(!groups.has(id))groups.set(id,{...part,items:[]})
   groups.get(id).items.push({site,part})
  }
 }
 if(!groups.size)return
 for(const {geo,mat,items} of groups.values()){
  items.sort((a,b)=>a.part.lod-b.part.lod||Number(!!a.part.joint)-Number(!!b.part.joint))
  const mesh=new T.InstancedMesh(geo,mat,items.length)
   StreetLamps.lit(mesh.material)
  mesh.name='industry'
  mesh.userData.detail=items[0].part.lod
  mesh.userData.levels=[items.filter(a=>a.part.lod===0).length,items.filter(a=>a.part.lod<=1).length,items.length]
  mesh.receiveShadow=!mat.transparent
  mesh.castShadow=!mat.transparent&&mat!==factoryGlass&&mat!==bulb&&!mesh.userData.detail
  const links=items.some(i=>i.part.joint)?new Map():null
  for(let i=0;i<items.length;i++){
   const {site,part}=items[i]
   if(part.joint){
    const ref={mesh,i,part}
    site.moving.push(ref);links.set(i,ref)
   }
   mesh.setMatrixAt(i,matrix.multiplyMatrices(part.joint?site.joints[part.joint.index]:site.base,part.local))
   const solid=(mat===cityMaterial||mat===metal)&&!part.joint
   const roundSite=site.model.k===15||isPark(site.model.k)
   const original=solid&&roundSite?Finishes.architecturalColor(site.finish,part.c,part.local):part.c
   const swatch=tile.c.snow&&solid?SnowWorld.panelColor(site.model.k,original,part.local,geo):original
   mesh.setColorAt(i,tile.power?.served[site.index]===false&&(mat===bulb||mat.userData?.architecturalLight)?new T.Color(.06,.058,.05):swatch)
   if(geo===cube&&solid&&swatch===original){
    const e=part.local.elements
    scale.setFromMatrixScale(part.local)
    Finishes.surface(mesh,i,site.finish,part.c,scale.x,scale.y,scale.z,e[13],Math.abs(e[1])+Math.abs(e[9])>.076)
   }
  }
  // Reserve contiguous upload ranges per LOD for moving parts only.
  const ranges=mesh.userData.ranges=[]
  for(let i=0;i<items.length;i++)if(items[i].part.joint){
   const recent=ranges.at(-1)
   if(recent&&recent.start+recent.count===16*i)recent.count+=16
   else ranges.push({start:16*i,count:16})
  }
  if(ranges.length)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  Sight.bind(mesh,items,links)
  mesh.computeBoundingSphere()
  mesh.boundingSphere.radius+=.62
  root.add(mesh)
  tile.factoryBatches.push(mesh)
 }
 const sources=tile.flues.filter(f=>f.site.pop===pop),n=handheld?13:22
 if(!sources.length)return
 const plume=new T.InstancedMesh(flat,smokeMaterial(),sources.length*(n+1))
 plume.name='factorySmoke'
 // Ground decals and the glass layer are transparent too. Composite vapor
 // after those, retaining the depth test against trees, roofs and chimneys.
 plume.renderOrder=6
 const params=new T.Color()
 let idx=0
 for(const {site,mouth,r} of sources){
  // Local wind belongs to the whole district, independently of lot rotation.
  scale.setFromMatrixScale(site.base)
  matrix.makeRotationY(1.54+.18*Math.sin(tile.c.i)).scale(scale).setPosition(mouth)
  site.plumes.push({mesh:plume,start:idx,count:n+1,r})
  for(let j=0;j<=n;j++){
   plume.setMatrixAt(idx,matrix)
   params.setRGB(j===n?-1:(site.phase+idx*.0011+j/n)%1,(idx*.618034+site.phase)%1+(site.stove?2:0),r)
   plume.setColorAt(idx++,params)
  }
 }
 plume.computeBoundingSphere()
 plume.boundingSphere.radius+=3.6
 root.add(plume)
 tile.factoryBatches.push(plume)
}
function finish(tile,root,pop){
 if(!tile.works.length)return
 assemble(tile,root,false)
 if(pop)assemble(tile,pop,true)
}
function update(tile,zoom,time,active,town,launch=false){
 clockTime.value=DistrictPlans.clock.value=time
 // At district borders the camera may be looking back into a neighbouring
 // street. Honour the frustum and let that street retain its close details.
 const visible=active||tile.buildings?.visible
 const lod=!visible||zoom<225?0:zoom>(handheld?680:455)?2:1
 for(const mesh of tile.factoryBatches)if(mesh.name==='factorySmoke')mesh.visible=zoom>115
 if(!tile.buildings?.visible)return
 const local=lod===2&&tile.c.v?solarHour(tile.c.v):undefined
 Sight.buildings(tile,lod,time,local,undefined,launch)
 for(const site of tile.works){
  if(!site.moving||(!site.moving.length&&!site.plumes.length))continue
  // A closed enterprise cannot send up smoke. Visual state follows the
  // existing business rule even when the player reopens it without rebuilding.
  const closed=!site.stove&&(tile.power?.served[site.index]===false||!!town&&E.closed(town,site.index))
  if(closed!==!!site.closed){
   site.closed=closed
   for(const {mesh,start,count,r} of site.plumes){
    for(let j=start;j<start+count;j++)mesh.instanceColor.setZ(j,closed?-r:r)
    mesh.instanceColor.needsUpdate=true
   }
  }
  const walker=site.model.k===1&&StreetPlay.state
  const bench=walker&&(walker.rest||walker.rise)
  const cat=bench&&walker.d===tile&&bench.b?.site?.i===site.index
   ? (walker.rest?smooth(.039,.43,walker.elapsed-bench.start):1-smooth(0,.375,walker.elapsed-bench.start)):0
  const handleChanged=(site.lastGuest||0)!==(site.guestOpen||0)||cat!==(site.catInterest||0)
  if(site.sleeping&&!handleChanged&&!site.pad)continue
  // Power loss stops the machines. A visitor can still push a door
  // open or leave. Advance just the leaves during a manual passage.
  const lot=site.model.entrance&&tile.lots?.[site.index]
  const visitor=(lot?.visitorUntil||0)>time
  const movingDoor=handleChanged||!!(closed&&lod===2&&site.last!==time&&(visitor||site.entry>0))
  const clockMoved=site.model.hasClock&&site.local!==local
  let moveCarrier=false
  if(site.pad){
   // The carrier and maintenance arms also respond to a multiplayer
   // launch when the local service lift and tracking dish are paused.
   const m=town?.mission,away=launch||!!m&&m.sub!=='pad'&&!['done','lost','ready'].includes(m.phase)
   if(!movingDoor&&away===!!site.away&&(lod!==2||closed||site.last===time&&!clockMoved))continue
   moveCarrier=away!==!!site.away
   site.away=away
  }else if(!movingDoor&&((lod!==2&&!(site.model.continuous&&zoom>76))||closed||site.last===time&&!clockMoved||!site.moving.length))continue
  site.lastGuest=site.guestOpen
  if(site.model.k===1)site.catInterest=cat
  if(site.model.entrance){
   // An arriving resident requests the actual doors of this lot. A second
   // visitor holds both leaves open, including across an exchange of trips.
   const delta=Math.max(0,Math.min(.22,time-(site.last??time)))
   let entry=(site.entry||0)+(visitor?2.28:-2.427)*delta
   if(lot&&lot.handTime===time)entry=Math.max(site.entry||0,lot.handEntry)
   site.entry=Math.max(0,Math.min(1,entry))
   if(lot)lot.leafOpen=Math.max(site.entry,site.guestOpen||0)
  }
  if(site.model.fire){
   const doors=tile.fireDoors?.get(site.index)
   site.away=!!doors?.some(d=>d.scale.y<.98)
  }
  if(!closed&&site.model.station)site.job=Railway.visit(tile,site.index,online?Regional.time():time)
  site.last=time;site.local=local
  // With power off, still park the carrier and service bridges exactly
  // once when entering/leaving flight. The display ship must not remain
  // superimposed on the physical ship during a rehearsal.
  const stationary=closed&&!moveCarrier
  pose(site,time,local,stationary)
  const repaint=!closed&&site.model.production&&site.batch!==site.job.batch
  if(repaint)site.batch=site.job.batch
  for(const {mesh,i,part} of site.moving){
   if(stationary&&!part.joint.leaf)continue
   if(repaint&&part.swatches){
    mesh.setColorAt(i,part.swatches[site.batch])
    mesh.instanceColor.needsUpdate=true
   }
   mesh.setMatrixAt(i,matrix.multiplyMatrices(site.joints[part.joint.index],part.local))
   if(handleChanged||mesh.userData.stamp!==time||mesh.userData.clock!==local){
    const attr=mesh.instanceMatrix
    // A camera change can occur between two renders, or a shadow-only
    // frame can skip a batch. Do not narrow a pending full upload.
    attr.clearUpdateRanges()
    if(!mesh.userData.repacked)for(const {start,count} of mesh.userData.ranges)attr.addUpdateRange(start,count)
    attr.needsUpdate=true;mesh.userData.stamp=time;mesh.userData.clock=local
   }
  }
 }
}
return {has,stages,add,finish,update,aura,shadow}
})()
