// Continuous head surface. Horizontal coordinates in this frame follow the
// moving head, including at profile angles and while looking at another walker.
const PortraitArt=(()=>{
 const sat=v=>Math.max(0,Math.min(1,v))
 const ease=t=>(t=sat(t),t*t*(3-2*t))
 function head(profile,crew=false){
  const shape=[[-22,.3,.25,9],[-21.6,4.4,4,9.2],[-20.2,8,8,7.75],[-18,11.4,11.1,5],
   [-15.3,13.96,14.3,2.2],[-12,15.2,16.8,.3],[-8,16.3,18.45,-.51],[-4,17.25,19.74,-1.4],
   [1,17.75,20.4,-1.85],[6,17.89,21.07,-1.92],[11.4,17.79,20.8,-2],[16,16.68,19.3,-2.1],
   [19.5,14.2,16.56,-2.2],[22,10.61,12.49,-2.1],[23.86,6.7,7.5,-1.7],[24.7,.05,.1,-1.6]]
  const rows=[]
  for(let i=0;i<shape.length-1;i++){
   const l=shape[i],r=shape[i+1],n=Math.ceil((r[0]-l[0])/(crew?4:i>3&&i<10?.85:1.78))
   for(let j=0;j<n;j++)rows.push(l.map((x,k)=>x+(r[k]-x)*j/n))
  }
  rows.push(shape.at(-1))
  return profile(rows,crew?24:56,(x,y,z,c,j,angle)=>{
   // Spend samples on the bridge, nostrils, lip arc and eyelids.
   const a=angle-.604*Math.sin(angle)
   c=Math.cos(a)
   const r=rows[j],front=ease((c-.015)*1.45)
   x=r[1]*Math.sin(a);z=r[3]+r[2]*c
   const u=Math.abs(x),g=(X,Y,W,H)=>Math.exp(-(((u-X)/W)**2+((y-Y)/H)**2))
   const eye=g(7.03,1.3,4.42,2.9),brow=g(7,5,5.4,2.5)
   const cheeks=g(9.21,-4,4.74,4.65)
   const nose=g(0,-4.41,2.11,1.94)*3.57+g(0,-1.4,2.02,5.38)*2.65+g(2.13,-5.73,1.19,1.15)*1.86
   const smileY=-10.88+u*u*.025
   const lips=g(0,smileY+.53,5.62,.75)*.895+g(0,smileY-1,4.22,.97)*1.02
   const muzzle=1.21*g(0,-10.38,6.24,4.23)
   const lid=.7*g(7.03,1.18,2.97,1.62)
   z+=front*(nose+brow*.635+cheeks*1.2+lips+muzzle+lid-eye*1.96+.67*g(0,-18,5.5,2))
   return [x,y,z,1-front*(.115*eye+.06*g(0,-7.12,2.82,.83)+.058*g(0,-13.24,4,1.65)+.055*ease((-14-y)*.14))]
  })
 }
 // Tangent frames parallel-transport a tapered lock along a cubic curve.
 // This preserves the silhouette at the temples, under clips and at the nape.
 function haircut(style){
  const points=[],cols=[],indices=[]
  let k=0
  function comb(a,b,c,d,r=2.1,w=.72,body=.6,n=8){
   const curve=new T.CubicBezierCurve3(...[a,b,c,d].map(t=>new T.Vector3(...t)))
   const grey=.804+.15*Math.sin(++k*25.71),sides=7
   let side=new T.Vector3(a[0],a[1]*.5,a[2]).normalize()
   const base=points.length/3
   for(let i=0;i<=n;i++){
    const t=i/n,p=curve.getPoint(t),dir=curve.getTangent(t)
    if(Math.abs(side.dot(dir))>.99)side.set(0,0,1)
    const axis=new T.Vector3().crossVectors(dir,side).normalize()
    side.crossVectors(axis,dir).normalize()
    const amp=r*(.1+Math.sin(Math.PI*(.06+t*.94))**body)
    for(let j=0;j<sides;j++){
     const angle=j*Math.PI*2/sides
     const q=p.clone().addScaledVector(side,w*amp*Math.cos(angle)).addScaledVector(axis,amp*Math.sin(angle))
     const shade=grey*(.79+.17*Math.cos(angle)+.29*Math.sin(Math.PI*t)+.085*Math.sin(3*angle+1.91*k))
     points.push(q.x,q.y,q.z);cols.push(shade,shade,shade)
     if(i){
      const a=base+(i-1)*sides+j,b=base+(i-1)*sides+(j+1)%sides
      indices.push(a,b,a+sides,b,b+sides,a+sides)
     }
    }
   }
  }
  const long=style===1||style===2||style===5||style===7||style===11,curly=style===3||style===6||style===7
  // A full back layer and a pair of locks swept forward over each ear.
  for(let i=0;i<13;i++){
   const a=(i-6)*.275,x=Math.sin(a),z=-Math.cos(a),off=1.65*Math.sin(i*4.2)
   const y=long?(style===5?-47:style===2||style===11?-23:-36)+off*2:-12+off+Math.abs(x)*5
   comb([x*9,21,z*12],[x*23,18,z*25-3],[x*(long?19:21),long?-22:-2,z*24-4],[x*(long?22:15)+off,y,z*(long?14:16)-2],long?5.21:3.15,.64,.36)
  }
  if(curly){
   for(let i=0;i<22;i++){
    const a=i*2.39996,x=Math.cos(a),z=Math.sin(a),d=8+11*i/22,h=25.8-14*i/22
    comb([x*d*.69,h-4,z*d],[x*d+z*11,h+10,z*d-x*11],[x*(d+9)-z*12,h+2,z*(d+9)+x*12],[x*(d-1)-z*4,h-5,z*(d-1)+x*4],4.16,.77,.56)
   }
  }
  if(style===9||style===10){
   // Tapered sides and a swept part. Keep the crown full from profile.
   const s=style===9?1:-1
   for(let j=0;j<13;j++){
    const a=j/12,level=(style===9?13.53:8.7)+a*(style===9?12:17)
    comb([s*(11+a*4),level-2.64,14-a*9],[s*(3-a*5),level+12,24-a*23],
     [-s*(12+a*9),level+8.96,22-a*19],[-s*(18.38-a*5),level-6-a*1.9,8-a*21],3.09,.75,.57,10)
    if(j%3===1)comb([s*9,18,12-a*8],[s*18,21,13-a*11],[s*21,14,11-a*13],[s*19,3,5-a*11],2.94,.737)
   }
  }else if(style===11){
   for(let j=-6;j<=6;j++){
    const u=j/6
    comb([u*5,24,3],[u*18,22,21-5*u*u],[u*17,13,22-8*u*u],[u*15.2,9.04+2.64*u*u+1.63*u,18.6-7.4*u*u],2.89,.882,.617)
   }
   for(const s of [-1,1])for(let j=0;j<5;j++){
    const d=j*3.6
    comb([s*12,21,6],[s*(21+d*.4),12,18-d],[s*(21+d*.11),-14,14-d],[s*15.8,-22-j*.622,10-d],3.35,.964,.62,11)
   }
  }else if(style!==8&&style!==6){
   const fringe=style===2||style===3,bob=style===1||style===5
   for(let i=0;i<8;i++){
    const j=i/7,n=fringe?9:17
    comb([7-j*3,18+j*5.8,11-6*j],[1,20+j*10,24-j*6.4],[-13-j*9,fringe?14:17+j*10.2,23-j*15],[-n-3*j,fringe?8+j*4:6+j*9,fringe?18-j*11:8-j*13],2.88,.715,.65)
    if(i%2===0)comb([5,18+5*j,11-8*j],[13,25+3*j,21-6*j],[18+j*3,19,12-j*7],[17.6,7+j*4,6-11*j],3,.74,.54)
   }
   for(const s of [-1,1]){
    const len=bob||style===7?-32:style===2?-19:style===4?-15:-5
    for(let i=0;i<3;i++){
     const t=i*2.63
     comb([s*11,18,10],[s*(18.76+t*.47),8,16-t],[s*(16+t*.65),1+len*.54,5-t],[s*(16+1.7*i),len+t,7+t],i?2.47:1.27,.72,.8)
    }
   }
  }
  if(style===0||style===4){
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6,x=10.2*Math.cos(a),u=9.92*Math.sin(a)
    if(style===4)comb([0,14,-18],[x+3,22+u,-36],[x*.75-4,-23+u,-25],[6+x*.57,-39+u,-23],3.53,.84,.53,10)
    else comb([x*.65,17,-16+u*.52],[x*1.45,20,-21+u*1.45],[x,34,-21+u],[u*.32,30,-21-x*.31],4.13,.88,.52,9)
   }
  }
  const m=new T.BufferGeometry()
  m.setIndex(indices);m.setAttribute('position',new T.Float32BufferAttribute(points,3))
  m.setAttribute('color',new T.Float32BufferAttribute(cols,3));m.computeVertexNormals()
  return m
 }
 // Anatomy and paint share model coordinates with the sculpt. Eye aperture,
 // gaze, expression and the lip gap stay independent of the mesh transforms.
 const face=`
 vec3 baseSkin=diffuseColor.rgb;
 vec4 fleck=texture2D(filmGrain,p.xy*vec2(.047,.059)+.011*p.z)-.5;
 float u=abs(p.x),v=p.y,front=smoothstep(3.,9.,p.z);
 float aa=clamp(.49*max(fwidth(p.x),fwidth(p.y)),.038,1.5);
 float feminine=irisTint.a,freckles=looks.z;
 float mature=max(0.,features.x),youth=max(0.,-features.x);
 float seed=looks.x,smile=looks.y+.258*features.y;
 float x=u-7.12-.396*features.z,sgn=p.x<0.?-1.:1.;
 float jaw=1.-smoothstep(-22.,-9.,v);
 float flush=exp(-dot(vec2(x-2.86,v+4.),vec2(x-2.86,v+4.)*.047));
 float socket=exp(-dot(vec2(x*.19,(v-1.85)*.31),vec2(x*.19,(v-1.85)*.31)));
 vec3 skin=baseSkin*(1.+.118*fleck.r+.069*fleck.g-jaw*.087);
 skin*=mix(vec3(1.),vec3(1.119,.762,.762),clamp(.91*flush+.27*smoothstep(14.,17.,u),0.,1.));
 skin*=mix(vec3(1.),vec3(.814,.574,.54),socket*.81);
 skin+=vec3(.014,.004,.002)*flush;
 float no=length(vec2(u*.414,(v+4.3)*.52));
 skin+=vec3(.073,.041,.025)*exp(-no*no);
 skin*=mix(vec3(1.),vec3(1.06,.815,.788),1.-smoothstep(.74,1.94,no));
 float nostril=length(vec2((u-1.67)*1.29,(v+6.26-.24*(u-1.67))*3.65));
 skin*=1.-.787*(1.-smoothstep(.326,1.+1.9*aa,nostril));
 float dots=smoothstep(.296,.408,fleck.r+.208*fleck.g)*flush;
 skin*=1.-.29*dots*freckles;
 float blush=1.-smoothstep(0.,1.,length((vec2(u,v)-vec2(10.87,-4.1))/vec2(6.36,4.89)));
 skin*=mix(vec3(1.),vec3(1.098,.887,.902),blush*.746);
 float warm=1.-smoothstep(0.,3.21,abs(u-1.9));
 skin*=1.+.043*warm*exp(-.091*(v+1.8)*(v+1.8));
 float moustache=(1.-smoothstep(.59,1.31,abs(v+8.842+.126*u)))*(1.-smoothstep(4.25,7.1,u))*smoothstep(.08,1.33,u);
 float ridge=-15.86+smoothstep(3.27,16.,u)*9.81+.64*fleck.g+.62*features.w;
 float whiskers=.5+.5*sin(9.31*u+.312*v+fleck.g*3.7);
 float mask=1.-smoothstep(ridge-.44,ridge+.57+aa,v);
 mask=max(mask,.89*moustache);
 mask*=smoothstep(-1.1,5.6,p.z);
 float wool=clamp(mask*(.87+.52*fleck.r+.34*fleck.g+.179*whiskers),0.,1.);
 float ageFade=mature*(1.-smoothstep(.128,.673,aa));
 float fold=abs(v+2.497-.072*(x-.14)*(x-.14));
 float crow=abs(abs(v-1.532)-.399*(x-3.774));
 float lowerFold=(1.-smoothstep(.018,.428+aa,fold))*(1.-smoothstep(2.,4.04,abs(x)));
 float creaseSide=(1.-smoothstep(.0,.258+aa,crow))*smoothstep(3.76,5.1,x)*(1.-smoothstep(5.1,7.6,x));
 float smileLine=abs(u-4.76+(v+6.9)*.382);
 float nasolabial=(1.-smoothstep(.0,.496+aa,smileLine))*(1.-smoothstep(1.68,4.51,abs(v+8.7)));
 skin*=1.-ageFade*(.202*lowerFold+.157*creaseSide+.154*nasolabial);
 skin=mix(skin,hairTint.rgb*(.76+.43*fleck.g),wool*hairTint.a);
 vec3 browCol=hairTint.rgb*.51+vec3(.009,.003,.003);
 float arc=5.74+looks.w*x+.498*features.w+(.847+.414*features.z)*(1.-.054*(x-.75)*(x-.75))+.24*sgn*seed;
 float hairWidth=(.912-.243*feminine)*(.92-.4*smoothstep(0.,4.7,x));
 hairWidth*=1.-smoothstep(3.34,5.1,abs(x));
 float brow=(1.-smoothstep(hairWidth*.56-aa,hairWidth+aa,abs(v-arc)))*(1.-smoothstep(4.315,5.31,abs(x)));
 skin=mix(skin,browCol,brow*(.965+.088*fleck.g));
 // Aperture cut between the two curved lids.
 float w=3.64+.423*feminine+.313*seed+.116*youth,q=x/w;
 float y=v-1.195+.491*youth-q*(.37+seed*.279+.31*features.w);
 float chord=pow(max(0.,1.-q*q),.722);
 float openEye=expression.x*(1.-.103*mature+.14*youth-.085*features.y);
 float upper=(1.58+.41*feminine+.235*seed)*chord*openEye-.37*(1.-openEye);
 float lower=-(1.193+.27*feminine+.1*seed)*chord*openEye-.37*(1.-openEye);
 float cut=max(max(y-upper,lower-y),abs(x)-w);
 float white=1.-smoothstep(-aa,aa,cut);
 vec2 ret=vec2(x*sgn-expression.y+sgn*.268,y-expression.z-.245);
 float rad=length(ret),ir=1.53+.38*feminine+.116*youth-.068*mature;
 vec3 eye=vec3(.804,.778,.695)*clamp(.868+.134*(upper-y)-.201*q*q,.41,1.);
 vec3 iris=irisTint.rgb*(1.83-.77*ret.y+.27*fleck.x)+vec3(.018,.027,.034);
 iris*=.41+.59*(1.-smoothstep(ir*.64,ir,rad));
 iris=mix(iris,vec3(.009,.007,.012),1.-smoothstep(.49*ir-aa,.59*ir+aa,rad));
 eye=mix(eye,iris,1.-smoothstep(ir-aa,ir+aa,rad));
 eye*=.675+.325*smoothstep(.14,.94,upper-y);
 float flash=(1.-smoothstep(.25-aa,.418+aa,length(ret-vec2(-.619,.62))))+
          .86*(1.-smoothstep(.10-aa,.194+aa,length(ret-vec2(.634,-.704))));
 eye+=vec3(1.29,1.35,1.46)*flash;
 skin=mix(skin,eye,white);
 float edge=(1.-smoothstep(3.68,4.38+.65*feminine,abs(x)));
 float crease=(1.-smoothstep(.032,.32+aa,abs(y-upper-1.06)))*chord*openEye;
 skin*=1.-.28*crease;
 float lash=1.-smoothstep(.141-aa,.32+aa+.164*feminine+.139*q,abs(y-upper-.042));
 float lid=1.-smoothstep(.045-aa,.212+aa,abs(y-lower));
 skin=mix(skin,vec3(.028,.013,.021),edge*max(.986*lash,.384*lid));
 // Cupid's bow, soft lower lip and an opening for speech.
 float a=u/(5.66+.55*smile+.461*features.z-.441*youth);
 float centre=-10.91+.352*features.w+smile*a*a*1.13+.128*sgn*seed*a;
 float gap=expression.w*(1.-smoothstep(.4,1.,a));
 float lip=v-centre;
 float top=(1.34+.215*feminine-.39*exp(-u*u*1.32))*(1.-smoothstep(.27,1.01,a));
 float down=(1.57+.35*feminine)*(1.-smoothstep(.19,1.03,a));
 top*=1.-.192*mature+.132*features.y;
 down*=1.-.17*mature+.166*features.y;
 float lipEnd=1.-smoothstep(.87,1.1+aa*.125,a);
 float upperMask=1.-smoothstep(-aa,aa,max(lip-top,-lip-.21));
 float lowerMask=1.-smoothstep(-aa,aa,max(-down-lip-gap,lip+gap));
 vec3 lipColor=mix(baseSkin*vec3(.868,.448,.405),baseSkin*vec3(.934,.232,.28),feminine);
 lipColor=mix(lipColor,baseSkin*vec3(.831,.429,.461),.568*youth+.251*mature);
 skin=mix(skin,lipColor*.734,upperMask*lipEnd);
 skin=mix(skin,lipColor*1.13+vec3(.051,.026,.028),lowerMask*lipEnd);
 skin+=vec3(.091,.057,.053)*lipEnd*(1.-smoothstep(.0,.419+aa,abs(lip+gap+1.001)))*(1.-smoothstep(.87,3.41,u));
 float mouth=1.-smoothstep(.113-aa,.318+aa,max(lip,-lip-gap));
 skin=mix(skin,vec3(.082,.018,.023),lipEnd*mouth);
 skin+=vec3(.40,.344,.263)*lipEnd*smoothstep(.63,1.2,gap)*(1.-smoothstep(.24,.41+aa,abs(lip+.32)));
 diffuseColor.rgb=mix(baseSkin,skin,max(front,mask*hairTint.a));
 `
 return {head,haircut,face}
})()
