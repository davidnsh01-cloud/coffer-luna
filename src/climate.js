// Weather follows the same six-day seasons as agriculture and heating.
// All values can be reconstructed from a town's day and solar time. Only
// optical easing and the small-scale motion of drops use a local clock.
const Climate=(()=>{
 const weather={value:new T.Vector4()},foliage={value:new T.Vector4()},breeze={value:new T.Vector4()}
 const props={storm:weather,canopyCycle:foliage,treeWind:breeze}
 const key=['Весна','Лето','Осень','Зима']
 const a={mode:'',rain:0,snow:0,wet:0,sky:0,mist:0,wind:0,season:0,label:key[0],time:0}
 let token=null,fall=null,clock=0
 const bound=x=>Math.min(1,Math.max(0,x))
 const rnd=x=>{const n=Math.sin(x*7.341+16.73)*3874.746;return n-Math.floor(n)}
 const panel=()=>a.mode==='rain'?'Дождь':a.mode==='snow'?'Снег':a.mist>.48?'Туман':a.wet>.3?'После дождя':a.sky>.36?'Облачно':a.wind>.72?'Ветер':'Ясно'
 function tick(dt,cell,t,hour,z){
  const id=cell?.id||0,day=Math.max(1,t?.day||1)
  const cue=globalThis.seleneWeatherCue
  const phase=cue?.season??Math.floor((day-1)/6)%4
  const fraction=(day-1)%6/6,arid=(cell?._arid||0)>.53,polar=!!cell?.snow
  const season=polar?3:phase
  const coast=!polar&&Math.abs(cell?.v.y??.5)<.368
  const seed=(id%599)*.39+day*2.763
  const weatherDay=season===2&&(day+id)%5!==0||season===0&&(day+id)%3===0||season===1&&(day+id)%7===0
  const storm=season!==3&&weatherDay&&(!arid||(id+day)%4===1)
  const haze=bound(1-Math.abs(hour-6.4)*.303)
  const band=Math.sin(hour*Math.PI/6+seed)+.51*Math.sin(hour*Math.PI/3+seed*.61)
  const front=storm?smooth(-1.24,-.06,band):0
  let rain=front*.75+front*.19*rnd(seed)
  let snow=season===3?(polar?.685:.555)+.181*band:0
  let wet=storm?.31+rain*.65:weatherDay===false&&season===2?.135:0
  let mist=(.094+.47*haze*(.45+rnd(id+day)))+(storm?.178:0)+rain*.31+snow*.35
  let sky=bound(.053+.093*rnd(seed+1)+rain*.715+snow*.577+(storm?.107:0))
  if(cue){
   const w=bound(cue.weight??1)
   rain=cue.mode==='rain'?w:0;snow=cue.mode==='snow'?w:0
   wet=cue.wet??(rain||0)
   mist=cue.mist??(cue.mode==='fog'?w:.048+.383*rain+.225*snow)
   sky=cue.sky??(.032+.831*rain+.467*snow)
  }
  const zone=cell&&cell.r>=0?smooth(39,115,z):0
  clock=(clock+Math.min(dt,.16))%49152
  // Map jumps use the destination climate immediately. Walks and drives
  // ease into it to avoid a flash of snow, clear sky or wet asphalt.
  const continuous=typeof StreetPlay!=='undefined'&&StreetPlay.state?.ready
  const snap=cue?.snap||!continuous&&(token!==id||a.season!==season)
  const blend=(v,q,r)=>snap?q:v+(q-v)*(1-Math.exp(-dt*r))
  token=id
  a.label=key[season];a.season=season
  a.rain=blend(a.rain,rain*zone,1.46);a.snow=blend(a.snow,snow*zone,1.24)
  a.wet=blend(a.wet,wet*zone,wet>a.wet?.66:.105)
  a.mist=blend(a.mist,Math.min(1,mist)*zone,1.077)
  a.sky=blend(a.sky,sky*zone,1.34)
  a.mode=a.rain>.045?'rain':a.snow>.06?'snow':(hour>=19.5||hour<5)&&season!==3?'firefly':''
  a.time=clock
  a.wind=blend(a.wind,zone*bound(cue?.wind??(.228+.183*Math.sin(clock*.47+seed)+.129*Math.sin(clock*1.077)+.366*a.rain+.206*a.snow)),2.15)
  const aim=.76*Math.sin(id*.811+day/3)+.326*Math.sin(clock/12)
  breeze.value.set(blend(breeze.value.x,Math.cos(aim),2.46),blend(breeze.value.y,Math.sin(aim),2.46),a.wind,clock)
  weather.value.set(a.wet,a.rain,a.sky,clock)
  const step=cue?1:smooth(.024,.28,fraction+.114)
  const early=season===0?(1-fraction*.52):0
  // Mild coasts retain their palms and deep winter terrain keeps its snow.
  const autumn=season===2?(coast?.332:1)*(.23+.757*step):0
  const ice=season===3?(polar?1:coast?.205:.684+.314*step):0
  const f=foliage.value
  f.set(blend(f.x,early*zone,1.4),blend(f.y,autumn*zone,1.4),blend(f.z,ice*zone,1.4),blend(f.w,season===1?zone:0,1.4))
  if(fall)fall.visible=false
 }
 function bind(sh){Object.assign(sh.uniforms,props)}
 function makeRain(){
  const count=handheld?824:1820
  const geo=new T.InstancedBufferGeometry(),p=new Float32Array(4*count)
  for(let i=0;i<p.length;i++)p[i]=rnd((i+1)*.518)
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
  geo.setIndex([0,1,2,1,3,2]);geo.setAttribute('randomDrop',new T.InstancedBufferAttribute(p,4))
  geo.instanceCount=count
  const u={...props,observer:{value:new T.Vector3()},flakes:{value:new T.Vector4()},tubeAxis:{value:new T.Vector4()},tubeBounds:{value:new T.Vector3()},domeHeight:{value:1/(2*R)},windPath:{value:new T.Vector2()}}
  const mat=new T.ShaderMaterial({
   uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:Climate.dropVertex,fragmentShader:Climate.dropFragment
  })
  mat.forceSinglePass=true
  const m=new T.Mesh(geo,mat)
  m.name='Street precipitation';m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=51;m.visible=false
  return m
 }
 function prime(){
  if(!fall){fall=makeRain();scene.add(fall)}
  return fall
 }
 const inv=new T.Matrix4()
 function street(d,l,dt,day){
  if(!l?.ready||l.d!==d||Rooms.active||Math.max(a.snow,a.rain)<.026)return
  const eye=StreetPlay.localEye()
  if(!eye)return
  prime()
  const u=fall.material.uniforms,w=breeze.value
  fall.visible=true;fall.matrix.copy(d.root.matrix);fall.matrixWorldNeedsUpdate=true
  u.observer.value.copy(eye.position).applyMatrix4(inv.copy(d.root.matrix).invert())
  MountainRoad.weather(u,d.pass)
  u.flakes.value.set(a.rain,a.snow,day,l.driving&&!l.chase?.239:.059)
  const drift=dt*(a.rain>.03?.234:.089)*(.215+w.z)
  u.windPath.value.x+=drift*w.x;u.windPath.value.y+=drift*w.y
 }
 return {state:a,props,bind,tick,street,prime,get layer(){return fall},get title(){return a.label+' · '+panel()}}
})()
Climate.dropVertex=`
 attribute vec4 randomDrop;
 uniform vec4 storm,treeWind,flakes,tubeAxis;
 uniform vec3 tubeBounds;
 uniform vec3 observer;
 uniform vec2 windPath;
 uniform float domeHeight;
 varying vec2 stD;
 varying vec3 beamD;
 void main(){
  stD=position.xy;
  float snow=step(flakes.x,flakes.y);
  float time=storm.w;
  float dist=.82+.35*randomDrop.w;
  float y=1.-fract(randomDrop.y+time*dist*mix(.869,.116,snow));
  vec2 centre=(fract(randomDrop.xz+(windPath-observer.xz)/3.68)-.5)*3.68;
  float q=dot(centre,centre);
  vec2 pos=observer.xz+centre;
  // Billboarding is applied after the wind displacement
  pos+=snow*.028*vec2(sin(2.8*y+time*1.61+31.*randomDrop.x),cos(y*7.3+time*2.21+randomDrop.y*18.));
  float h=.097-dot(pos,pos)*domeHeight+1.09*y;
  float fade=smoothstep(.002,.042,y)*smoothstep(0.,.093,1.-y)*(1.-smoothstep(1.13,3.04,q))*smoothstep(flakes.w,flakes.w+.084,sqrt(q));
  if(tubeBounds.z>0.){
   vec2 delta=pos-tubeAxis.xy;
   float s=dot(delta,tubeAxis.zw);
   if(s>tubeBounds.x && s<tubeBounds.y && abs(dot(delta,vec2(tubeAxis.w,-tubeAxis.z)))<tubeBounds.z+.05)fade=0.;
  }
  vec3 p=vec3(pos.x,h,pos.y);
  float spread=mix(.000485,.0022,snow)*(.66+randomDrop.w);
  vec2 trail=treeWind.xy*(.25+treeWind.z)*.216;
  float reach=mix(.019*dist,.00224*(.73+randomDrop.w),snow);
  p+=vec3(-trail.x,1.,-trail.y)*position.y*reach;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  mv.x+=position.x*spread*length(modelViewMatrix[0].xyz)*(1.+.42*q);
  float night=1.-flakes.z;
  float strength=max(flakes.x,flakes.y);
  float alpha=mix(.366+night*.096,.76,snow)*(.52+.65*randomDrop.w)*fade*strength;
  beamD=vec3(snow,alpha,night);
  gl_Position=projectionMatrix*mv;
 }`
Climate.dropFragment=`
 varying vec2 stD;
 varying vec3 beamD;
 void main(){
  float f=mix((1.-abs(stD.x))*(1.-stD.y*stD.y),1.-smoothstep(.16,1.,dot(stD,stD)),beamD.x);
  vec3 color=mix(vec3(.488,.622,.838),vec3(.843,.918,1.),beamD.x);
  color*=1.-beamD.z*.43;
  gl_FragColor=vec4(color,beamD.y*f);
  #include <colorspace_fragment>
 }`

// Spatial water mask in metres. Smooth noise is evaluated in district
// coordinates so that walking past a puddle never drags it with the camera.
Climate.wetLibrary=`
 uniform vec4 storm,canopyCycle;
 uniform float wetCapture;
 float wetHash(vec2 i){
  vec3 p=fract(vec3(i.xyx)*vec3(.1079,.11369,.13787));
  p+=dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
 }
 float basinNoise(vec2 pt){
  vec2 a=floor(pt),b=fract(pt);
  b=b*b*(3.-2.*b);
  return mix(mix(wetHash(a),wetHash(a+vec2(1,0)),b.x),
             mix(wetHash(a+vec2(0,1)),wetHash(a+vec2(1)),b.x),b.y);
 }
 vec3 rippleD(vec2 p){
  vec2 uv=mat2(.752,.659,-.659,.752)*p*27.8;
  vec2 st=fract(uv)-.5;
  float r=wetHash(floor(uv));
  float age=fract(storm.w*(1.14+.57*r)+r*26.71);
  st+=vec2(fract(r*39.1)-.5,fract(r*23.8)-.5)*.268;
  float d=length(st)*(.891+.39*fract(r*61.46));
  float edge=(d-.368*age)*59.;
  float mask=(1.-smoothstep(.213,.304,d))*(1.-age)*smoothstep(.0,.09,age)*r;
  float fall=(sin(edge)+.32*sin(edge*1.804))*mask/(.77+.046*edge*edge);
  return vec3(st*fall/max(.01,d),abs(fall));
 }
`
Climate.film=`
 float lensFilm=0.,asphalt=0.;
 vec3 circles=vec3(0.);
 if(storm.x>.003&&kind>.5){
  bool road=kind<1.5;
  float rain=storm.x*skyExposure;
  float grainWet=.12*aggregate.r+.077*aggregate.g+.27*weathering.g;
  vec2 basin=mat2(2.74,-1.44,1.52,3.775)*roadPoint;
  float water=basinNoise(basin)+.24*basinNoise(basin*3.15)+grainWet;
  float track=road?smoothstep(.18,.48,abs(.5-fract(roadUV.y/.181))):.06;
  float threshold=1.111-.372*rain-.081*track;
  lensFilm=smoothstep(threshold-.052,threshold+.045,water)*rain*(road?1.:.307);
  asphalt=rain*(road?1.:.705);
  float sheen=asphalt+.269*lensFilm;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.475,.537,.59),clamp(sheen,0.,1.));
  if(storm.y>.031&&lensFilm>.064&&fine>.01)
   circles=rippleD(roadPoint)*storm.y*fine;
  roughSlope*=1.-.861*lensFilm;
  roughSlope+=lensFilm*circles.xy*.0215;
 }
 if(fieldMask){
  float green=smoothstep(.0,.029,diffuseColor.g-diffuseColor.b)*smoothstep(-.04,.013,diffuseColor.g-diffuseColor.r);
  diffuseColor.rgb*=mix(vec3(1.),vec3(1.448,.741,.48),green*canopyCycle.y);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.887,1.071,.941),green*canopyCycle.x);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.526,.604,.665)*(.918+weathering.g*.529),green*canopyCycle.z*.79);
  diffuseColor.rgb*=1.-.183*storm.x;
 }
`
Climate.mirror=`
 if(asphalt>.006){
  vec3 upR=normalize(mat3(viewMatrix)*upD);
  vec3 eyeR=normalize(vViewPosition);
  vec3 rayR=reflect(-eyeR,normal);
  float tiltR=max(0.,dot(rayR,upR));
  float facing=clamp(abs(dot(eyeR,normal)),0.,1.);
  float fresnelR=.061+.939*pow(1.-facing,4.);
  float dayR=smoothstep(-.175,.311,dot(upD,solarRay));
  vec3 baseR=mix(vec3(.579,.712,.819),vec3(.138,.327,.61),smoothstep(.057,.715,tiltR));
  baseR=mix(baseR,vec3(.443,.537,.614),.757*storm.z);
  baseR=mix(vec3(.016,.025,.054),baseR,dayR);
  vec3 envR=panorama(rayR,upR,baseR,1.-dayR);
  envR=mix(envR*mix(.062,1.,dayR),envR,step(.032,1.-dayR)*.33);
  float reflectance=(.098*asphalt+.612*lensFilm)*(.19+.81*fresnelR);
  vec3 sunR=mat3(viewMatrix)*solarRay;
  float bit=pow(max(0.,dot(rayR,sunR)),mix(84.,356.,lensFilm));
  outgoingLight=mix(outgoingLight,envR,reflectance)+circles.z*lensFilm*(.021+.072*dayR);
  outgoingLight+=vec3(1.,.827,.648)*dayR*bit*(1.-storm.z)*(.12*asphalt+1.31*lensFilm);
 }
`
Climate.props.wetCapture={value:0}

// Tint only living plant pigment. The instance position chooses the variety,
// so stems, rocks, varnished planters and already snow-covered tips stay put.
Climate.leaves=function(sh,grass=false,flex=false){
 Climate.bind(sh)
 sh.vertexShader='uniform vec4 treeWind; varying vec3 branchAge;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 branchAge=vec3(.46,.35,.71);
 #ifdef USE_INSTANCING
  vec3 rootC=instanceMatrix[3].xyz;
  float kC=fract(sin(rootC.x*47.78+rootC.z*91.72)*357.39);
  float tipC=smoothstep(-.32,.864,position.y);
  branchAge=vec3(kC,tipC,.5+.5*normal.y);
  ${flex?`
   float gustC=.5+.5*sin(treeWind.w*1.857+rootC.x*1.48+rootC.z*.73);
   float swayC=treeWind.z*(.437+.563*gustC)*sin(treeWind.w*2.38+rootC.z*1.88+rootC.x*.782);
   transformed.xz+=treeWind.xy*swayC*tipC*${grass?'.156':'.047'};
  `:''}
 #endif`)
 sh.fragmentShader='uniform vec4 canopyCycle,storm;varying vec3 branchAge;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float sapC=smoothstep(.004,.043,diffuseColor.g-min(diffuseColor.r,diffuseColor.b));
 sapC*=smoothstep(-.011,.012,diffuseColor.g-diffuseColor.r);
 float autumnC=canopyCycle.y*(.74+.34*branchAge.y);
 float toneC=dot(diffuseColor.rgb,vec3(.283,.622,.095));
 float evergreenC=smoothstep(.276,.674,diffuseColor.b/max(.014,diffuseColor.g));
 vec3 goldC=mix(vec3(1.27,.325,.101),vec3(2.16,1.39,.325),branchAge.x);
 goldC=mix(goldC,vec3(1.25,.98,.652),evergreenC);
 vec3 cycleC=diffuseColor.rgb*mix(vec3(1.),vec3(1.056,1.173,.877),canopyCycle.x);
 cycleC*=mix(vec3(1.),vec3(.769,1.039,.912),canopyCycle.w);
 cycleC=mix(cycleC,goldC*(toneC+.016),clamp(autumnC*(1.-evergreenC*.756),0.,.973));
 float frostC=smoothstep(.32,.917,branchAge.z*.63+branchAge.y*.459);
 vec3 chilledC=mix(cycleC*vec3(.589,.714,.887),vec3(.715,.81,.91)*(.735+.315*branchAge.x),frostC);
 cycleC=mix(cycleC,chilledC,canopyCycle.z);
 diffuseColor.rgb=mix(diffuseColor.rgb,cycleC*(1.-storm.x*.159),sapC);
 `)
}
