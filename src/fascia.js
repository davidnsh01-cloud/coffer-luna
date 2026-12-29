// Details in true metres relative to the operable door. All pieces join
// the district batches. The numbers share one small glyph sheet.
const Fascia=(()=>{
 const brass='#cb9955',bronze='#835333',ink='#192d35',edge='#39505a'
 const badge=new T.PlaneGeometry()
 const digits=[]
 function type(){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=384
  const c=sheet.getContext('2d')
  c.fillStyle='#17303a';c.fillRect(0,0,384,384)
  c.font='bold 86px "Segoe UI",sans-serif'
  c.textBaseline='middle';c.textAlign='center';c.fillStyle='#ffe9b9'
  for(let n=0;n<=10;n++){
   c.fillText(n===10?'№':n,48+96*(n%4),42+96*Math.floor(n/4),92)
   const v=Math.round(255*(1.055*Math.pow((n+.5)/11,1/2.4)-.055))
   digits.push('#'+v.toString(16).padStart(2,'0')+'ffff')
  }
  const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const mat=new T.MeshLambertMaterial({map:tex,emissive:0x080706})
  mat.onBeforeCompile=sh=>{
   sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>',`
    #include <color_vertex>
    float index=floor(instanceColor.r*11.);
    vMapUv=(vMapUv+vec2(mod(index,4.),3.-floor(index/4.)))*.25;
    vColor.rgb=vec3(1.);`)
  }
  mat.customProgramCacheKey=()=>'address-type'
  badge.userData.cityEffect=StreetLamps.lit(mat)
 }
 // A single depth-mapped reveal behind an open leaf. Camera rays intersect
 // a recessed entry hall, keeping sight lines continuous through moving doors
 // without constructing any geometry, furniture or lights for unvisited floors.
 const reveal=new T.PlaneGeometry()
 reveal.userData.cityEffect=new T.ShaderMaterial({
  uniforms:{night:glazingNight},
  vertexShader:`
   varying vec3 sight,gateTint;
   varying vec2 opening;
   void main(){
    mat4 mv=modelViewMatrix*instanceMatrix;
    vec4 p=mv*vec4(position,1.);
    // Interpolate the actual eye vector. Normalising the four corners before
    // projection bends the hall like a funhouse mirror near a moving leaf.
    vec3 e=projectionMatrix[2][3]<-.5?-p.xyz:vec3(0.,0.,1.);
    sight=vec3(-dot(normalize(mv[0].xyz),e),-dot(normalize(mv[1].xyz),e),dot(normalize(mv[2].xyz),e));
    opening=vec2(position.x*2.14*length(mv[0].xyz)/max(.00003,length(mv[1].xyz)),uv.y*2.14);
    gateTint=instanceColor;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform float night;
   varying vec3 sight,gateTint;
   varying vec2 opening;
   float panel(vec2 q,vec2 size){
    vec2 d=abs(q)-size;
    return 1.-smoothstep(-.013,.013,max(d.x,d.y));
   }
   void main(){
    vec3 v=normalize(vec3(sight.xy,max(.003,sight.z)));
    vec3 at=vec3(opening,0.);
    vec3 end=vec3(v.x<0.?-1.648:1.648,v.y<0.?0.:2.784,2.852);
    vec3 t=abs(end-at)/max(abs(v),vec3(.0001));
    float farT=min(t.x,min(t.y,t.z));
    vec3 p=at+farT*v;
    vec3 cream=vec3(.707,.573,.389);
    vec3 oak=vec3(.189,.081,.038);
    vec3 trim=gateTint*.612+vec3(.016);
    float edge=smoothstep(0.,.416,min(2.852-p.z,1.648-abs(p.x)));
    float fall=1.-smoothstep(.25,5.81,p.z);
    vec3 c;
    if(t.y<min(t.x,t.z)){
     if(v.y<0.){
      vec2 plank=p.xz*vec2(4.,.971);
      plank.y+=.474*floor(plank.x);
      vec2 seam=abs(fract(plank)-.5);
      c=mix(oak,cream,.25+.052*cos(36.*p.x))*(1.-.34*smoothstep(.459,.5,max(seam.x,seam.y)));
      float rug=panel(p.xz-vec2(0.,1.823),vec2(.837,1.47));
      c=mix(c,trim*.67+vec3(.008),rug);
      c+=cream*.37*panel(p.xz-vec2(0.,1.823),vec2(.78,1.39))*(1.-panel(p.xz-vec2(0.,1.823),vec2(.761,1.37)));
     }else{
      vec2 q=vec2(abs(p.x)-.956,mod(p.z,1.83)-.964);
      float d=length(q);
      c=cream*(.626+.421*exp(-4.*d))+vec3(2.,1.312,.517)*(1.-smoothstep(.059,.088,d));
     }
     c*=.714+.286*edge;
    }else{
     bool rear=t.z<t.x;
     float u=rear?p.x:p.z-1.396;
     float seam=abs(fract(2.77*u)-.5);
     c=mix(trim,cream,smoothstep(.923,.964,p.y));
     if(p.y<.941)c*=1.-.271*smoothstep(.45,.49,seam);
     if(p.y<.113||abs(p.y-.948)<.036||p.y>2.669)c=oak;
     if(rear){
      vec2 q=vec2(abs(u)-.857,p.y-1.045);
      c=mix(c,oak,panel(q,vec2(.633,1.133)));
      c=mix(c,trim*.672,panel(q,vec2(.563,1.088)));
      vec2 f=vec2(q.x,q.y-.445);
      vec3 glow=mix(vec3(.367,.541,.615),vec3(.964,.412,.112),night);
      glow*=.666+.58*smoothstep(-.264,.477,f.y);
      c=mix(c,glow,panel(f,vec2(.417,.476)));
      if(abs(q.x)<.014&&abs(f.y)<.471)c=oak;
      if(length(q-vec2(.451,.02))<.049)c=cream;
     }
     vec2 q=vec2(u,p.y-1.739);
     c=mix(c,oak,panel(q,vec2(.51,.369)));
     c=mix(c,vec3(.241,.442,.474),panel(q,vec2(.463,.326)));
     if(length(q-vec2(-.136,.1))<.091)c=vec3(1.,.634,.26);
     if(abs(u)<.46&&q.y<-.026+.07*sin(9.*u)&&q.y>-.319)c=trim*.62;
     c*=.691+.309*smoothstep(0.,.49,min(p.y,2.78-p.y));
    }
    float lit=exp(-1.9*abs(p.z-2.022));
    c*=(.293+.374*fall+.151*lit)*mix(vec3(1.),vec3(1.14,.83,.614),night);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
 function install(tile,p,site){
  const e=site.model.entryPlan
  if(!e?.entry||!p.plotOrigin)return
  const {mx:X,my:Y}=StreetEntry.metric(p.scale)
  const k=site.model.k,home=k===1,slider=e.entry.kind==='slide',seed=site.finish.seed>>>0
  const {height:H,width:W}=e.entry,a=W*.5
  const parent=group(p,e.x,e.sill,e.z)
  parent.rotation.y=Math.atan2(e.dx,e.dz)
  const stain=home?['#633825','#885531','#785338','#563b2c'][seed%4]:[ink,'#213839','#38343a','#474a4d'][seed%4]
  const accent=home||[5,9,11,13,16,18,19].includes(k)?brass:'#a2b2b4'
  const warm=home||[2,5,9,11,16,18,19,21,25].includes(k)
  const wall=home?bronze:edge
  const origin=V(e.x,e.sill,e.z).applyMatrix4(site.base),f=V(e.dx,0,e.dz).transformDirection(site.base)
  if(site.pop&&tile.popGroup)origin.add(tile.popGroup.position)
  const r=V(f.z,0,-f.x),M=StreetUnits.metres
  const point=(x,y,z)=>origin.clone().addScaledVector(f,z/M).addScaledVector(r,x/M).addScaledVector(V(0,1,0),y/M)
  const lights=site.frontLights=[]
  const shapeAt=(c,x,y,z,w,h,d,geo)=>{
   const m=shape(parent,c,x*X,y*Y,z*X,w*X,h*Y,d*X,geo)
   m.userData.entrySkin=true
   return m
  }
  const depth=shapeAt(home?'#537263':warm?'#395b54':'#355777',0,H*.5,-.046,W-.068,H-.039,.12,reveal)
  depth.castShadow=depth.receiveShadow=false
  const horizontal=(c,x,y,z,w,h,d)=>shapeAt(c,x,y,z,w,h,d)
  const pin=(x,y,z,l=.029)=>{shapeAt(accent,x,y,z,l,.019,l,cyl).rotation.x=Math.PI/2}
  // Slot, insulated transom, fasteners and copper drip. Above the tallest
  // open leaf and well clear of the player's path and the hand target.
  const width=W+(slider?.546:.322)
  horizontal(stain,0,H+.13,.033,width,.144,.201)
  horizontal(accent,0,H+.183,.139,width+.035,.024,.035)
  horizontal(ink,0,H+.087,.145,width-.053,.038,.026)
  if(slider){
   horizontal(stain,0,H+.149,.183,W+.494,.074,.299)
   horizontal(accent,0,H+.122,.324,W+.504,.027,.028)
   horizontal(ink,0,H+.055,.126,.229,.074,.079)
   horizontal('#aad8c7',0,H+.053,.169,.093,.026,.013)
   for(const q of [-1,1])horizontal(stain,q*(a+.201),H+.098,.118,.046,.132,.342)
  }else{
   for(const q of [-1,1]){
    const x=q*(a+.062)
    horizontal(stain,x,H*.5,.011,.076,H,.088)
    horizontal(accent,x+q*.028,H*.5,.058,.011,H-.068,.016)
    horizontal(wall,x,.127,.049,.094,.204,.082)
    pin(x,H-.094,.083,.017)
    if(q<0)for(const u of [.247,.961,1.841]){
     shapeAt(accent,x+.047,u,.064,.012,.129,.012,cyl)
     horizontal(ink,x+.047,u,.061,.032,.021,.027)
    }
   }
   const x=a+.062
   horizontal(ink,x,1.366,.082,.077,.169,.038)
   horizontal(accent,x,1.40,.106,.049,.015,.012)
   pin(x,1.346,.107,.017)
  }
  if(!digits.length)type()
  const id=String(site.index+1),unit=home?.086:.069,len=(id.length+1)*unit+.117
  const z=home?-.031/X:slider?.357:.174,xc=home?.195/X:0,yc=home?.236/Y:H+.143
  horizontal(ink,xc,yc,z-.042,len+.068,.168,.074)
  horizontal(accent,xc,yc,z,len+.039,.157,.019)
  horizontal('#17303a',xc,yc,z+.012,len+.018,.133,.014)
  for(let i=0;i<=id.length;i++){
   const glyph=i?Number(id[i-1]):10
   shapeAt(digits[glyph],xc+(i-id.length*.5)*unit,yc,z+.024,unit,.115,1/X,badge)
  }
  for(const s of [-1,1])pin(xc+s*(len*.5-.015),yc,z+.023,.008)
  const bulbs=warm?lamp:lampCool
  for(const s of [-1,1]){
   const x=s*(a+(slider?.217:.113)),y=H+(slider?.085:-.116)
   if(slider){
    horizontal(ink,x,y,.331,.132,.077,.071)
    horizontal(bulbs,x,y-.021,.371,.095,.037,.019)
    lights.push({point:point(x,y,.405),dir:f,warm})
   }else{
    horizontal(stain,x,y,-.017,.124,.313,.189)
    horizontal(accent,x,y+.099,.114,.081,.032,.133)
    shapeAt(bulbs,x,y,.172,.049,.191,.049,cyl)
    for(const q of [-1,1]){
     shapeAt(stain,x,y+.109*q,.172,.064,.041,.064,cyl)
     shapeAt(accent,x,y+.089*q,.172,.063,.013,.063,cyl)
     horizontal(stain,x+q*.044,y,.201,.011,.183,.018)
    }
    lights.push({point:point(x,y,.228),dir:f,warm})
   }
  }
  const xShade=slider?.131:.113
  for(const a of [-1,1]){
   const x=a*(W*.254+.025)
   horizontal(bulbs,x,H+.073,xShade,W*.264,.013,.044)
   pin(a*(width*.5-.034),H+.144,.148,.013)
  }
  // Directed spill for a lit lobby, separate from the two door lights.
  site.shopLight={point:point(0,1.66,.212),dir:f,warm,shop:!home}
 }
 function sill(p,x,y,z,w,h,yaw){
  const q=p.finish
  if(!q||w<.232||h<.151||y<.44||y>4.26||w>.997)return
  const c=q.wallPattern<3?'#e3d1ac':'#8d989b'
  const at=group(p,x,y,z);at.rotation.y=yaw
  for(const [color,height,depth,wide,thick,amount] of [
   [c,-h*.5-.011,.011,w+.028,.023,.057],
   ['#35464a',-h*.5-.026,.02,w+.015,.008,.033],
   ['#455052',h*.5+.008,.005,w+.021,.013,.031]
  ]){
   const obj=shape(at,color,0,height,depth,wide,thick,amount)
   obj.userData.entrySkin=true
  }
 }
 return {install,sill}
})()
