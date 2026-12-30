// World-space sky for the perspective camera. Solar elevation follows the
// same observer as the clock, shadows and map. No backdrop image or network.
const airNoiseGLSL=`
   float hash(vec3 p){
    p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);
    return fract((p.x+p.y)*p.z);
   }
   float noise(vec3 p){
    vec3 b=floor(p),r=fract(p);r=r*r*(3.-2.*r);
    vec3 i=vec3(1.,0.,0.);
    return mix(mix(mix(hash(b),hash(b+i),r.x),mix(hash(b+i.yxz),hash(b+i+i.yxz),r.x),r.y),
      mix(mix(hash(b+i.zyx),hash(b+i+i.zyx),r.x),mix(hash(b+i.zyx+i.yxz),hash(b+1.),r.x),r.y),r.z);
   }
`
function makeStreetSky(){
 const u={...Climate.props,winter:{value:0},vacuum:{value:0},dip:{value:0},upVec:{value:V()},sunVec:{value:V()},moonVec:{value:V()},time:{value:0},day:{value:1},haze:{value:new T.Color()}}
 const dome=new T.Mesh(new T.SphereGeometry(32,30,16),new T.ShaderMaterial({
  uniforms:u,side:T.BackSide,depthWrite:false,depthTest:false,
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec3 ray;
   uniform vec3 upVec,sunVec,moonVec,haze;
   uniform float day,time,vacuum,winter,dip;
   uniform vec4 storm,treeWind;
   ${airNoiseGLSL}
   void main(){
    vec3 d=normalize(ray);
    float skyY=dot(upVec,d),h=max(.0,skyY),s=max(.0,dot(d,sunVec));
    // From a launch camera the haze follows the curved limb. Keeping
    // it at the horizontal plane drew a second horizon through the ship.
    float air=max(.0,skyY+sin(dip));
    float ht=smoothstep(-.04,.9,h);
    float elevation=dot(sunVec,upVec);
    float reddening=smoothstep(-.194,.031,elevation)*(1.-smoothstep(.024,.34,elevation));
    float thinAir=1.-exp(-4.45*air);
    vec3 zenith=mix(vec3(.0013,.0048,.019),vec3(.022,.141,.386),day);
    vec3 sky=mix(haze,zenith,.47*thinAir+.53*pow(min(1.,air),.59));
    sky+=vec3(.066,.078,.111)*day*pow(s,3.)*(.82+.18*ht);
    sky+=vec3(.368,.111,.056)*reddening*pow(s,3.)*exp(-4.7*h);
    float dusk=day*(1.-day)*4.;
    sky+=dusk*pow(s,5.)*vec3(.81,.223,.03)*(1.-ht);
    if(winter>.5){
     sky=mix(sky,sky*vec3(.83,.956,1.10)+vec3(.055,.09,.117)*thinAir*day,.48);
     if(day<.45&&h>.035){
      vec3 polarEast=normalize(d-dot(d,upVec)*upVec+vec3(.00001));
      float arc=dot(polarEast,normalize(cross(upVec,vec3(.517,.203,.671))));
      float wave=sin(3.3*arc+.073*time)+.371*sin(7.3*arc+.151*time);
      float band=h-.383-.135*wave;
      float threads=.32+.68*noise(polarEast*vec3(89.,104.,128.)+vec3(.049*time));
      float light=smoothstep(-.09,.016,band)*exp(-7.13*max(0.,band));
      light+=.3*smoothstep(.11,.15,band)*exp(-16.*max(0.,band-.16));
      sky+=mix(vec3(.023,.215,.161),vec3(.181,.07,.239),smoothstep(.035,.266,band))*threads*light*(1.-smoothstep(.09,.45,day))*smoothstep(.04,.17,h);
     }
    }
    if(day<.48){
     float cloudBand=dot(d,normalize(vec3(.367,.615,-.572)));
     float scatter=exp(-19.*abs(cloudBand+.059*noise(d*7.)))*(.04+.96*noise(d*13.));
     sky+=vec3(.012,.017,.037)*scatter*smoothstep(.09,.52,h)*(1.-smoothstep(.0,.43,day));
     vec3 grid=d*265.;float k=hash(floor(grid));
     float f=length(fract(grid)-.5);
     sky+=vec3(.84,.87,1.)*smoothstep(.989,1.,k)*(1.-smoothstep(.035,.32,f))*smoothstep(.02,.26,h)*(1.-smoothstep(0.,.48,day));
     float r=length(d-moonVec)*97.;
     if(r<1.){
      vec3 n=normalize((d-moonVec)*97.-moonVec*sqrt(max(0.,1.-r*r)));
      float terrain=.6+.4*noise(7.*n)+.11*noise(n*21.);
      sky+=vec3(.83,.852,.93)*smoothstep(-.05,.16,dot(n,sunVec))*(1.-smoothstep(.89,1.,r))*terrain;
     }
     sky+=vec3(.07,.09,.15)*exp(-r*.37)*.5*(1.-dot(moonVec,sunVec));
    }
    vec3 sunlight=mix(vec3(1.,.914,.766),vec3(1.21,.586,.246),reddening);
    float solar=smoothstep(-.056,.028,elevation);
    float rayFalloff=.021/(.0085+1.-s);
    sky+=sunlight*solar*(.26*pow(s,19.)+.39*pow(s,86.)+.57*rayFalloff+3.4*smoothstep(.999925,.999976,s));
    vec3 clearSky=sky;
    if(h>.015&&dip<.197){
     // A broad, high cirrus veil above the lower, self-shaded banks.
     // Both fields travel in world space, independently of the player's yaw.
     vec3 p=d*(1.13/(h+.063))+time*vec3(.0044,.00017,-.0025);
     vec3 q=p+time*vec3(-.0006,.0002,.0022);
     float wisps=noise(q*vec3(1.13,7.68,3.41)+.59*noise(q*.89));
     float veil=smoothstep(.51,.92,wisps)*smoothstep(.03,.42,h);
     sky=mix(sky,vec3(.849,.897,.971)*(.07+.93*day),veil*(.06+.19*day));
     vec3 warp=vec3(.338,-.311,.247)*noise(p*1.59);
     p+=warp;
     float lo=noise(p);
     float billow=noise(2.3*p+.39*lo);
     float crisp=noise(4.81*p+.62*billow);
     float m=.26*billow+.136*crisp+.078*noise(10.7*p)+.035*noise(23.1*p);
     float a=.51*lo+m;
     float fade=smoothstep(.016,.143,h);
     float cloud=smoothstep(.496,.655,a)*fade;
     vec3 reach=(sunVec-d*dot(sunVec,d))*.32;
     float towards=.66*noise(p+reach)+.34*noise(2.3*p+.39*lo+reach*.78);
     float bright=smoothstep(.155,.88,.555+1.91*(.66*lo+.34*billow-towards)+.23*(crisp-.5)-.29*(a-.59));
     float rim=(1.-smoothstep(.576,.742,a))*pow(s,4.);
     vec3 mist=mix(vec3(.008,.016,.043),vec3(.298,.395,.546),day);
     vec3 white=mix(vec3(.046,.063,.106),vec3(1.13,1.063,.946),day);
     vec3 light=mix(mist,white,bright);
     light*=1.-.23*smoothstep(.573,.847,a);
     light+=sunlight*rim*(day*.41+.68*reddening)+vec3(.522,.162,.075)*reddening*(.14+.86*s);
     light+=vec3(.091,.126,.188)*pow(max(0.,dot(d,moonVec)),12.)*(1.-day)*bright;
     sky=mix(sky,light,cloud*(.815+.164*a));
     // A gilded edge at grazing sun and soft scattering below the base.
     sky+=sunlight*solar*(.073+.25*reddening)*pow(s,11.)*fade*4.*cloud*(1.-cloud);
     sky+=vec3(.18,.21,.32)*dusk*(1.-s)*exp(-12.*abs(h-.114));
    }
    sky=mix(sky,clearSky,smoothstep(.084,.197,dip));
    if(storm.z>.006){
     vec3 ceiling=mix(vec3(.021,.033,.058),vec3(.393,.448,.507),day);
     float body=.5+.5*noise(d*5.+vec3(storm.w*.021,0.,0.));
     ceiling*=mix(.71,1.11,body)*mix(1.18,.825,h);
     sky=mix(sky,ceiling,storm.z*(.77+.17*smoothstep(.06,.67,h)));
     sky=mix(sky,haze,storm.z*.58*exp(-8.*h));
    }
    gl_FragColor=vec4(mix(sky,vec3(.0015,.0035,.008),vacuum),1.);
    #include <colorspace_fragment>
   }`}))
 dome.renderOrder=-900;dome.frustumCulled=false
 const cloud=new T.Color(),cloudDay=new T.Color(.44,.52,.63),cloudNight=new T.Color(.031,.047,.077)
 const fog=new T.FogExp2(0xadc9db,.047),day=new T.Color(0xa6cbe3),night=new T.Color(0x172945),dusk=new T.Color(0xfdae80)
 function update(camera,daylight){
  dome.position.copy(camera.position)
  u.upVec.value.copy(camera.up);u.sunVec.value.copy(solarRay)
  u.moonVec.value.copy(ephemeris.moonBody).addScaledVector(camera.up,-1).normalize()
  u.time.value=ticker;u.day.value=daylight;u.winter.value=Climate.props.canopyCycle.value.z*smooth(.75,.78,Math.abs(camera.up.y))
  fog.color.copy(night).lerp(day,daylight).lerp(dusk,daylight*(1-daylight)*2.7)
  const a=Climate.state
  fog.color.lerp(cloud.copy(cloudNight).lerp(cloudDay,daylight),.868*a.sky)
  fog.density=(.041+.026*(1-daylight)+.121*a.mist+.027*a.snow)/StreetUnits.scale
  u.haze.value.copy(fog.color)
 }
 return {dome,fog,update}
}
