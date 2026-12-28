// Contact shading and highlight diffusion for close views. One depth
// buffer shared with the colour pass, no scene copies or normal prepass.
const StreetLens=(()=>{
 let view,glow,blit,sampler,screen,flat,high,failed=false
 let economy=false
 try{economy=localStorage.getItem('selene.rendering.v1')==='lite'}catch{}
 function toggle(){
  economy=!economy
  try{localStorage.setItem('selene.rendering.v1',economy?'lite':'auto')}catch{}
  if(economy)release()
  fast=slow=step=0
  const normal=Math.min(devicePixelRatio,handheld?mobileDpr:1.35)
  const ratio=economy?Math.min(devicePixelRatio,1):normal
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
  dirty=true;wakeWorld()
 }
 let n=0,m=0,last=0,lastHeight=0,slow=0,fast=0,step=0
 const projected=new T.Vector3()
 const u={
  sunDisc:{value:new T.Vector4()},
  wetView:{value:new T.Vector3()},wetUp:{value:new T.Vector3()},waveTime:{value:0},
  frameMap:{value:null},glareMap:{value:null},depthMap:{value:null},
  clipData:{value:new T.Vector4()},pixel:{value:new T.Vector2()},
  lightMix:{value:1},amount:{value:1}
 }
 const vertexShader=`varying vec2 v;
 void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`
 function filter(fragmentShader){
  return new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,depthTest:false,depthWrite:false,toneMapped:false})
 }
 function release(){
  view?.dispose();glow?.dispose();view=glow=null
  u.frameMap.value=u.depthMap.value=u.glareMap.value=null
  n=m=0
 }
 function reset(){
  release()
  screen?.geometry.dispose();sampler?.dispose();blit?.dispose()
  failed=false;fast=slow=step=0
 }
 function create(w,h){
  if(!screen){
   sampler=filter(`varying vec2 v;
   uniform sampler2D frameMap;
   uniform vec2 pixel;
   uniform float lightMix;
   void main(){
    vec2 p=pixel*1.12;
    vec3 c=.25*(texture2D(frameMap,v+p).rgb+texture2D(frameMap,v-p).rgb+
                 texture2D(frameMap,v+p*vec2(-1.,1.)).rgb+texture2D(frameMap,v+p*vec2(1.,-1.)).rgb);
    float gate=max(c.r,max(c.g,c.b));
    c*=smoothstep(.183+.43*lightMix,.94+.27*lightMix,gate);
    gl_FragColor=vec4(min(c,vec3(2.8)),1.);
   }`)
   blit=filter(`varying vec2 v;
   uniform sampler2D frameMap,depthMap,glareMap;
   uniform vec2 pixel;
   uniform vec4 clipData,sunDisc;
   uniform float lightMix,amount;
   uniform vec3 wetView,wetUp;uniform float waveTime;
   float depthAt(vec2 p){
    float z=texture2D(depthMap,p).x;
    return clipData.w>.5?clipData.x*clipData.y/(clipData.y-(clipData.y-clipData.x)*z):
      clipData.x+z*(clipData.y-clipData.x);
   }
   // Opposite slopes cancel on flat or inclined surfaces. Disregard
   // unrelated foreground silhouettes using a local metric depth range.
   float slopeAt(vec2 pt,float z,float r,float extent){
    float dz=z-depthAt(pt);
    float horizon=dz*inversesqrt(r*r+dz*dz+.000000001);
    // The range gate narrows at contact and broadens along the sample
    // spiral. A distant surface behind a silhouette cannot darken its rim.
    float reach=min(extent,.26*extent+3.8*r);
    return horizon*(1.-smoothstep(.25*reach,reach,abs(dz)));
   }
   float pairAt(vec2 center,vec2 direction,float z,float meters,float scale,float extent){
    // The colour pass can be smaller than the display. Depth is nearest
    // filtered, so a fractional offset on either side of a display pixel
    // can read two texels uphill but just one downhill. Sample symmetric
    // texel centres for every pair, including the oblique taps.
    vec2 offset=floor(direction*scale+.5);
    vec2 p=offset*pixel;
    float r=length(offset)*meters;
    float slope=slopeAt(center+p,z,r,extent)+slopeAt(center-p,z,r,extent);
    float bias=.047+min(.06,.018*meters/max(r,.0001));
    return min(1.36,max(0.,slope-bias));
   }
   // Short screen-space reflection trace on standing water only. A
   // depth discontinuity falls back to the angular skyline on the pavement.
   vec3 reflection(vec3 source,float depth,float strength,bool bank){
    vec3 p=vec3((v*2.-1.)*wetView.xy,-1.)*depth;
    vec3 ray=reflect(normalize(p),wetUp);
    if(bank){
     float ripple=sin(v.y*570.+v.x*43.+waveTime*2.5)+.5*sin(v.y*998.-v.x*16.-waveTime*4.1);
     ray=normalize(ray+wetUp*ripple*.008);
    }
    float horizontal=dot(ray,wetUp);
    if(horizontal<.022||ray.z>-.072)return source;
    float start=max(.044,.011*depth);
    float range=start;
    for(int k=0;k<12;k++){
     vec3 q=p+ray*range;
     vec2 uv=.5-.5*q.xy/(q.z*wetView.xy);
     if(min(uv.x,uv.y)<.002||max(uv.x,uv.y)>.998)break;
     float sampleZ=depthAt(uv);
     float diff=-q.z-sampleZ;
     if(diff>=.001){
      float low=range*.634,high=range;
      for(int i=0;i<3;i++){
       float mid=(low+high)*.5;
       q=p+ray*mid;
       uv=.5-.5*q.xy/(q.z*wetView.xy);
       sampleZ=depthAt(uv);
       diff=-q.z-sampleZ;
       if(diff>.0)high=mid;else low=mid;
      }
      float gap=abs(diff)/max(.001,depth);
      float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
      float fade=smoothstep(.008,.109,edge)*(1.-smoothstep(.065,.311,gap));
      fade*=smoothstep(.024,.163,range)*(.355+.53*(1.-horizontal));
      vec2 offset=vec2(.97,1.62)*pixel;
      vec3 ink=texture2D(frameMap,uv).rgb*.59+.205*(texture2D(frameMap,uv+offset).rgb+texture2D(frameMap,uv-offset).rgb);
      return mix(source,min(ink,vec3(1.82)),strength*fade*.639);
     }
     range*=1.58;
    }
    return source;
   }
   void main(){
    vec4 src=texture2D(frameMap,v);
    vec3 c=src.rgb;
    vec2 depthUV=(floor(v/pixel)+.5)*pixel;
    float z=depthAt(depthUV);
    float mask=0.;
    bool bank=wetView.z>1.5&&src.a<.15;
    if(wetView.z>.5&&src.a<.946&&z>.104&&z<(bank?24.:13.))
     c=reflection(c,z,bank?.78:clamp((1.-src.a)*1.21,0.,1.),bank);
    if(z<clipData.y*.999){
     float m=clipData.z*(clipData.w>.5?z:1.);
     float radius=clipData.w>.5?min(.26,.005+.10*z):.25;
     float span=clamp(radius*.47/m,2.,20.);
     float ao=pairAt(depthUV,vec2(1.,0.),z,m,max(1.25,.184*span),radius)
       +pairAt(depthUV,vec2(0.,1.),z,m,max(1.25,.184*span),radius)
       +pairAt(depthUV,vec2(.707,.707),z,m,span*.38,radius)
       +pairAt(depthUV,vec2(.707,-.707),z,m,span*.38,radius)
       +pairAt(depthUV,vec2(.382,.924),z,m,span*.69,radius)
       +pairAt(depthUV,vec2(.924,-.382),z,m,span*.69,radius)
       +pairAt(depthUV,vec2(.38,-.925),z,m,span,radius)
       +pairAt(depthUV,vec2(.925,.38),z,m,span,radius);
     mask=.64*(1.-exp(-.207*ao))*(1.-smoothstep(.023,.083,m));
    }
    vec2 d=pixel*5.8;
    vec3 halo=texture2D(glareMap,v).rgb*.16;
    halo+=(texture2D(glareMap,v+vec2(d.x,0.)).rgb+texture2D(glareMap,v-vec2(d.x,0.)).rgb+
           texture2D(glareMap,v+vec2(0.,d.y)).rgb+texture2D(glareMap,v-vec2(0.,d.y)).rgb)*.134;
    halo+=(texture2D(glareMap,v+d).rgb+texture2D(glareMap,v-d).rgb+
           texture2D(glareMap,v+vec2(-d.x,d.y)).rgb+texture2D(glareMap,v+vec2(d.x,-d.y)).rgb)*.076;
    c*=1.-mask*vec3(1.04,.987,.927);
    c+=halo*mix(.24,.069,lightMix);
    if(clipData.w>.5){
     // Subtle optical response, masked by actual depth at the solar disc.
     // Sample in screen space so a passing tree or roof cuts the flare.
     vec2 uv=v-.5;
     float edge=smoothstep(.03,.45,dot(uv,uv));
     vec3 gain=vec3(1.+.017*edge,1.+.007*edge,1.);
     c*=gain*(1.-.056*edge);
     float sat=dot(c,vec3(.27,.63,.10));
     c=mix(vec3(sat),c,1.049-.031*lightMix);
     if(sunDisc.z>.001){
      vec2 a=sunDisc.xy;
      vec2 k=vec2(1./sunDisc.w,1.);
      vec2 dx=k*vec2(.0064,.0),dy=k*vec2(0.,.0064);
      float sky=.4*step(.999998,texture2D(depthMap,a).r)
        +.15*(step(.999998,texture2D(depthMap,a+dx).r)+step(.999998,texture2D(depthMap,a-dx).r)
            +step(.999998,texture2D(depthMap,a+dy).r)+step(.999998,texture2D(depthMap,a-dy).r));
      float veil=sunDisc.z*sky;
      vec2 d=(v-a)/k,axis=(a-.5);
      float glare=.0045/(dot(d,d)+.022)+.016*exp(-7.2*abs(d.x)-122.*abs(d.y));
      float iris=1.-smoothstep(.046,.054,length((uv+axis*.86)/k));
      float iris2=1.-smoothstep(.087,.134,length((uv+axis*.49)/k));
      c+=veil*(vec3(1.,.793,.515)*glare+vec3(.006,.022,.015)*iris+vec3(.012,.006,.001)*iris2);
     }
    }
    float y=dot(c,vec3(.22,.69,.09));
    c=mix(vec3(y),c,.975+.05*(1.-lightMix));
    c*=mix(vec3(.987,1.056,1.085),vec3(1.099,1.073,1.034),smoothstep(.031,.48,y));
    c*=mix(1.072,1.,lightMix);
    vec3 low=c*mix(.951,1.,smoothstep(.012,.126,y));
    vec3 x=max(vec3(.0),low-.59);
    vec3 graded=min(low,vec3(.59))+.409*(1.-exp(-2.68*x));
    vec2 screenUV=v-.5;
    graded*=1.-.127*dot(screenUV,screenUV);
    gl_FragColor=vec4(mix(src.rgb,graded,amount),wetView.z>.5?1.:src.a);
    #include <colorspace_fragment>
   }`)
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
   screen=new T.Mesh(geom,blit);screen.frustumCulled=false
   flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
  }
  release()
  const depth=new T.DepthTexture(w,h,T.UnsignedIntType)
  high=renderer.extensions.has('EXT_color_buffer_float')
  const settings=high?{type:T.HalfFloatType}:{type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace}
  view=new T.WebGLRenderTarget(w,h,{...settings,depthTexture:depth,samples:Math.min(2,renderer.capabilities.maxSamples)})
  glow=new T.WebGLRenderTarget(Math.max(1,w>>2),Math.max(1,h>>2),{...settings,depthBuffer:false})
  u.frameMap.value=view.texture;u.depthMap.value=depth;u.glareMap.value=glow.texture
  u.pixel.value.set(1/w,1/h)
  n=w;m=h
 }
 // Queue the complete material set before the first draw of a floor.
 // Match the actual output target, including the direct/mobile path.
 function paint(world,camera){
  if(world!==scene&&!world.userData.prepared){
   renderer.compile(world,camera)
   world.userData.prepared=true
  }
  renderer.render(world,camera)
 }
 function draw(camera,day,zoom,dt,world=scene){
  const nativeW=cv.width,nativeH=cv.height,street=!!camera.isPerspectiveCamera
  const wanted=street?1:smooth(332,707,zoom)
  // Keep one colour space, depth buffer format and shader family for
  // the whole drive. Rendering directly to the canvas for 28 seconds
  // used to recompile every visible material and then switch back.
  if(failed||economy||handheld||wanted<.002||!renderer.capabilities.isWebGL2||
     nativeW*nativeH>3950000||nativeW<2||nativeH<2){
   if(view&&(zoom<115||nativeW*nativeH>3950000))release()
   paint(world,camera);return
  }
  if(nativeW!==last||nativeH!==lastHeight){
   slow=fast=step=0;last=nativeW;lastHeight=nativeH
  }
  if(view&&dt>0&&dt<.13&&!document.hidden&&!document.body.classList.contains('filming')){
   slow=Math.max(0,slow+(dt>.035?1:-.65))
   fast=Math.max(0,fast+(dt<.021?1:-2.5))
   // Hysteresis prevents a 30 Hz panel or occasional loading frame
   // from bouncing between quality levels. Text and controls stay native.
   if(slow>=90&&step<2){step++;fast=slow=0}
   if(fast>=360&&step>0){step--;fast=slow=0}
  }
  const scale=Math.min(1,Math.max(1-.095*step,540/Math.min(nativeW,nativeH)))
  const w=Math.round(nativeW*scale),h=Math.round(nativeH*scale)
  const reset=renderer.info.autoReset
  try{
   if(!view||w!==n||h!==m)create(w,h)
   u.clipData.value.set(camera.near,camera.far,2/(h*camera.projectionMatrix.elements[5]),street?1:0)
   u.lightMix.value=day;u.amount.value=wanted
   const disc=u.sunDisc.value
   disc.z=0
   if(world===scene&&street&&!StreetPlay.state?.roof&&day>.04&&Climate.state.sky<.62&&solarRay.dot(camera.up)>-.045){
    projected.copy(camera.position).add(solarRay).project(camera)
    const off=Math.max(Math.abs(projected.x),Math.abs(projected.y))
    if(projected.z<1&&off<1)disc.set(.5+.5*projected.x,.5+.5*projected.y,(1-smooth(.84,1,off))*smooth(.04,.53,day),w/h)
   }
   renderer.setRenderTarget(view)
   const trip=world===scene&&street&&StreetPlay.state
   const p=trip&&(trip.driving?trip.car:trip.player)
   const bank=p&&(trip.d?.lake||trip.d?.waterSegments)&&waterGap(trip.d,p.x,p.z,14)<14
   const surface=trip&&(bank||Climate.state.wet>.045)&&current()?.pavement?.material
   u.wetView.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5],surface?(bank?2:1):0)
   u.waveTime.value=tide.value
   if(surface){
    u.wetUp.value.copy(camera.up).transformDirection(camera.matrixWorldInverse)
    // Roads and lakes write a coverage mask to the existing alpha channel.
    // The river keeps its soft RGB blend with the surrounding ground.
    const restore=[]
    function mark(mat,mode){
     restore.push([mat,mat.blending]);mat.blending=mode
    }
    for(const d of cache.values())if(d.root.visible){
     if(d.pavement)mark(d.pavement.material,T.NoBlending)
     if(bank&&d.lake&&d.range?.material.opacity===1)mark(d.range.material,T.NoBlending)
     if(bank&&d.mouth)mark(d.mouth.material,T.CustomBlending)
    }
    Climate.props.wetCapture.value=1
    try{paint(world,camera)}
    finally{
     // Tiles may share a material. Unwind in reverse paint order.
     for(let i=restore.length-1;i>=0;i--){
      const [mat,blend]=restore[i]
      mat.blending=blend
     }
     Climate.props.wetCapture.value=0
    }
   }else paint(world,camera)
   renderer.info.autoReset=false
   screen.material=sampler
   renderer.setRenderTarget(glow);renderer.render(screen,flat)
   screen.material=blit
   renderer.setRenderTarget(null);renderer.render(screen,flat)
  }catch(e){
   failed=true;renderer.setRenderTarget(null);release()
   console.warn('SELENE: fallback to direct lighting',e.message)
   paint(world,camera)
  }finally{renderer.info.autoReset=reset}
 }
 // The driver cache distinguishes the linear HDR target from the sRGB
 // framebuffer. Link exactly the variant used on this device, plus its
 // two full-screen passes, before the player first walks into the scene.
 function prime(objects){
  const hdr=!failed&&!handheld&&!economy&&renderer.capabilities.isWebGL2&&cv.width*cv.height<=3950000
  const save=renderer.getRenderTarget()
  let windowPass
  try{
   // The handheld renderer normally draws directly to the screen. The
   // two panes at the first door still use a linear target, with a separate
   // program key for every outdoor material. Link those in parallel here.
   if(!hdr){
    windowPass=new T.WebGLRenderTarget(4,4)
    renderer.setRenderTarget(windowPass)
    renderer.compile(objects,cam,scene)
    renderer.setRenderTarget(save)
   }
   if(hdr){
    if(!view)create(4,4)
    renderer.setRenderTarget(glow)
    screen.material=sampler;renderer.compile(screen,flat)
    renderer.setRenderTarget(save)
    screen.material=blit;renderer.compile(screen,flat)
    renderer.setRenderTarget(view)
   }
   renderer.compile(objects,cam,scene)
   RoomKit.prime(cam)
  }finally{
   renderer.setRenderTarget(save)
   windowPass?.dispose()
   if(hdr&&view?.width===4)release()
  }
 }
 return {prime,draw,release,reset,toggle,get lite(){return economy},get label(){return economy?'Лёгкая':'Авто'},get active(){return !!view}}
})()
