// Curtain walls share a material across the skyline. Panes, blinds and
// occupied floors are on the glass, so a tower needs no per-room meshes.
const skylineGlass=new T.ShaderMaterial({
 uniforms:{night:glazingNight},
 vertexShader:`
 varying vec2 st;
 varying vec3 pattern;
 varying vec3 incident;
 void main(){
  st=uv;pattern=instanceColor;
  mat4 mv=modelViewMatrix*instanceMatrix;
  vec3 u=normalize(mv[0].xyz),v=normalize(mv[1].xyz),w=normalize(mv[2].xyz);
  incident=vec3(u.z,v.z,w.z);
  gl_Position=projectionMatrix*mv*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform float night;
 varying vec2 st;
 varying vec3 pattern;
 varying vec3 incident;
 float hash21(vec2 p){return fract(sin(dot(p,vec2(61.9,397.3)))*14375.65);}
 void main(){
  vec2 count=pattern.rg;
  vec2 q=st*count;
  vec2 room=floor(q)+vec2(floor(pattern.b)*31.,fract(pattern.b)*313.);
  vec2 uv=fract(q);
  float curved=step(1.5,pattern.b),a=curved*st.x*6.283185;
  float vx=dot(incident.xz,vec2(cos(a),-sin(a)));
  float r=hash21(room),floorStyle=hash21(vec2(3.1,room.y));
  float sun=pow(max(0.,1.-abs(vx+.15)*1.5),4.);
  float skyline=.15+.28*hash21(vec2(floor((st.x+.24*vx)*count.x*.53),51.));
  float sky=smoothstep(skyline-.15,skyline+.08,st.y+.42*incident.y);
  vec3 tone=pattern.b<1.?vec3(.022,.205,.173):curved>.5?vec3(.028,.19,.345):vec3(.029,.06,.105);
  vec3 reflection=(tone*(.33+.31*sky+.32*r)+vec3(.12,.17,.185)*sky*sun+vec3(.036,.044,.05)*st.y);
  float blind=step(.72,r)*step(1.-.76*floorStyle,uv.y);
  float edge=1.-smoothstep(.935,.971,uv.y);
  vec3 pane=reflection+blind*vec3(.095,.08,.062);
  vec3 lamp=mix(vec3(.955,.504,.183),vec3(.9,.782,.53),floorStyle);
  lamp=mix(lamp,vec3(.23,.48,.68),step(.86,r));
  float open=step(.48,r+.18*(floorStyle-.5));
  float depth=.2+.8*smoothstep(.07,.67,uv.y);
  float strip=step(.19,uv.x)*step(uv.x,.82)*step(abs(uv.y-.814),.038);
  float curtain=.44*step(uv.x,r*.3)+blind*.43;
  vec3 interior=mix(tone*.12+.05*pane,lamp*(.73*depth+.56*strip)*(1.-curtain),open);
  vec3 glass=mix(pane,interior,night);
  vec2 jamb=min(uv,1.-uv);
  float mullion=smoothstep(.02,.056,jamb.x)*smoothstep(.095,.131,jamb.y)*edge;
  vec3 c=mix((.44*tone+.018)*(1.-.85*night),glass,mullion);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
})
const towerCurve=new T.CylinderGeometry(1,1,1,32,1,true)
DistrictPlans.register(27,['Городская высотка','Многоуровневая башня','Высотный комплекс','Небоскрёб с панорамой'],d=>{
 const {A,B,C,l,v,small,plus,full,deck,ink,deep,steel,silver,cream,porcelain,wood,teal,red,yellow,copper,pi,
  box,panel,drum,disc,ball,tube,add,glow,pool,shade,beam,place,detail,cap,ring,metal,bulb,oct,taper,base,paving,
  sign,pane,arch,plant,post,bench,flower,pine,bed,tree,pot,rail,flat,hoop,ladder,round}=d
 const trim=A?'#f2e6d4':B?'#ce9954':'#d7dedc',body=A?'#195858':B?'#674c35':'#265374'
 const trim2=A?'#ce8054':B?'#efd9ad':'#e6f3ee',neon=A?'#6ed8c5':B?'#ffc45f':'#a1e4ff'
 const H=[0,3.66,4.52,5.43,6.229][l],Z=-.123
 const tint=(nx,ny,id)=>new T.Color().setRGB(nx,ny,v+(id%52)/64)
 function volume(x,y,z,w,h,depth,rows,cols,id){
  box(body,x,y+h*.5,z,w-.012,h,depth-.012)
  for(let s of [-1,1]){
   add(tint(cols,rows,id+s+1),flat,x,y+h*.5,z+s*depth/2,w,h,.012,0,s>0?0:pi,0,skylineGlass)
   add(tint(Math.max(2,Math.round(cols*depth/w)),rows,id+s+3),flat,x+s*w/2,y+h*.5,z,depth,h,.012,0,s*pi*.5,0,skylineGlass)
   for(let b of [-1,1])panel(trim,x+w*.495*s,y+h*.5,z+depth*.495*b,.047,h+.033,.047)
  }
 }
 base(B?'#b9a592':'#aaaead',false)
 shade(0,.062,Z,2.166,1.968)
 paving(0,.771,.666,.311,B?'#dac499':'#d9d4c7')
 for(let side of [-1,1]){
  let x=side*.719
  bed(x,.668,.391,.491,'#517432')
  tree(x,.647,(side>0?.627:.714),B)
  flower(x,.106,.828,.101,side+1)
  if(plus)post(side*.43,.836,.42,body)
  bed(side*.746,-.785,.323,.25)
  pine(side*.749,.093,-.749,.741)
  bench(.877*side,.065,.129,-side*pi/2,.353,plus&&side>0?[6.2,22.8]:null)
  detail(()=>{
   for(let i=0;i<5;i++)box(steel,.799*side,.066,-.567+.113*i,.199,.009,.017)
  })
 }
 // A recessed double-height lobby, portico, doors and side display bays.
 const lobby=.657
 box(body,0,.354,Z,1.438,.581,1.332)
 box(deep,0,.113,Z,1.496,.103,1.39)
 for(let side of [-1,1])place(.723*side,0,Z,pi*side/2,()=>{
  pane(0,.374,.012,1.231,.399,7,2,2,body)
  for(let i=-2;i<=2;i++)panel(trim,i*.279,.356,.035,.035,.56,.049)
 })
 place(0,0,Z-.674,pi,()=>{
  pane(0,.388,.008,1.328,.416,7,2,1,ink)
  if(plus)for(let s of [-1,1])plant(.46*s,.158,.087,.288,s+1)
 })
 box(trim,0,lobby-.048,Z,1.535,.098,1.447)
 box(body,0,lobby+.009,Z,1.556,.045,1.458)
 StreetEntry.sliding(d,0,.117,.56,.474,.309,trim,true,{
  face:.607,sill:.117,depth:.19,width:1.96,role:'lobby glass'
 })
 box(deep,0,.273,.551,.452,.352,.017)
 for(let side of [-1,1]){
  pane(side*.508,.352,.553,.317,.365,2,2,1,ink)
  panel(trim2,side*.291,.336,.592,.086,.537,.111)
  panel(trim,side*.697,.342,.566,.069,.559,.088)
  pot(side*.443,.065,.614,.059,2)
 }
 box(body,0,.459,.683,.703,.052,.283)
 box(trim,0,.488,.681,.747,.023,.309)
 glow('#ffe084',0,.429,.68,.556,.01,.032)
 sign(A?'MORI':B?'REGENT':'AZURE',0,.552,.603,.514,.089,body,trim)
 pool(0,.115,.745,.936,.642)
 if(A){
  for(let i=-3;i<=3;i++)panel(trim2,i*.109,.511,.715,.03,.022,.274)
  for(let s of [-1,1]){
   beam(teal,s*.321,.589,.537,s*.321,.501,.791,.019)
   for(let i=0;i<4;i++)panel(trim2,s*(.528+i*.044),.357,.597,.018,.392,.028)
   glow('#ffda9a',s*.372,.315,.597,.029,.219,.032)
  }
 }else if(B){
  for(let s of [-1,1]){
   const x=s*.331
   panel('#825431',x,.311,.778,.046,.487,.049)
   for(let y of [.139,.419])panel(trim,x,y,.778,.065,.058,.074)
   panel(trim2,x,.403,.776,.066,.022,.076)
   glow('#ffce68',s*.488,.139,.581,.271,.04,.024)
   for(let i=0;i<4;i++)panel(trim,x+s*(.037+i*.044),.53+i*.013,.598,.032,.047+i*.023,.062)
  }
  for(let i=0;i<3;i++)box(i===1?'#825431':trim,0,.482+i*.024,.742,.772-i*.084,.027,.192-i*.027)
  for(let i=-5;i<=5;i++)glow('#ffd77a',i*.058,.462,.838,.026,.021,.014)
 }else{
  // Curved glass porte-cochere on split columns.
  for(let s of [-1,1]){
   for(let j of [-1,1])beam(trim,s*.342,.106,.811,s*(.338+j*.12),.469,.763,.029)
   for(let i=0;i<3;i++)box(trim2,s*.504,.276+.093*i,.608,.333,.012,.106)
  }
  add(body,round,0,.484,.688,.53,.043,.261)
  add(trim,round,0,.511,.688,.514,.017,.255)
  add(neon,round,0,.471,.688,.533,.012,.262,0,0,0,bulb)
 }
 // A lobby attendant scans the walk and acknowledges residents using
 // the entrance. Keep clear of the split columns and central door track.
 const staff=StreetLife.crew(d)
 staff.hours(6.2,22.8,()=>{
  staff.person(-.219,.068,.873,.742,body,{size:.97,hat:body,apron:trim,look:t=>.46*Math.sin(.742*t),
   greet:1.122,nod:t=>.121*d.ramp(.1,.74,Math.cos(t*.802))})
  if(plus)staff.person(.87,.106,.076,-pi/2,trim2,{seated:true,carry:body,look:t=>-.274+.23*Math.sin(t*.582),
   nod:t=>.14+.117*Math.cos(t*.771),size:.947,hairdo:1})
 },'atrium')
 function beacon(x,y,z,h){
  drum(steel,x,y+h*.347,z,.026,h*.694)
  drum(silver,x,y+h*.796,z,.014,h*.397)
  add('#ff5432',sphere,x,y+h,z,.035,.039,.035,0,0,0,bulb)
 }
 if(A){
  // The central service spine links alternating terraces. Each roof garden
  // has its own planting bed, stone coping, rail and illuminated soffit.
  const n=l+2,bottom=lobby+.019,step=(H-bottom)/n
  box(body,.064,H*.5,-.363,.626,H,.546)
  for(let j=0;j<n;j++){
   const y=bottom+step*j,b=j%2===0?1:-1,q=j/n,w=1.187-q*.317,x=b*(.082+q*.021),z=Z-.074*q,D=1.047-.173*q
   const f=z+D*.5
   volume(x,y,z,w,step-.039,D,4,8,j*6)
   for(let s of [-1,1]){
    panel(trim2,x+s*(w/2+.01),y+step*.5,z+.047,.039,step-.027,.109)
    for(let i=0;i<3;i++){
     const xx=x+s*(w*.483-.047*i)
     panel(trim2,xx,y+step*.5,f+.024,.019,step,.053)
    }
   }
   const u=x+b*.081,t=y+step
   box(trim,u,t-.025,z+.078,w+.257,.073,D+.233)
   panel(teal,u,t-.067,z+.077,w+.228,.019,D+.224)
   const g=u+b*(w/2+.025)
   for(let i=0;i<3;i++){
    const zz=z-.163+i*.284
    box('#704936',g,t+.054,zz,.19,.085,.282)
    ball(i===1?'#acc642':'#548441',g,t+.129,zz,.11,.094,.167)
    for(let a of [-1,1])ball(a>0?'#7fa53c':'#479340',g+.059*b,t+.097,zz+.088*a,.064,.074,.094)
   }
   for(let s of [-1,1]){
    const xx=g-b*.082,zz=s>0?z+.382:z-.184
    const pink=(j+(s>0?1:0))%3===0
    if(!pink&&s<0)pine(xx,t+.09,zz,.741)
    else{
     tube(wood,xx,t+.21,zz,.024,.347)
     for(let i=0;i<7;i++){
      const colors=pink?['#ee7096','#ffc9bc','#ec97ae']:['#86a539','#5c8e40','#c3bf48']
      ball(colors[i%3],xx+.065*Math.sin(i*2.4),t+.307+i*.022,zz+.061*Math.cos(i*2.4),.093,.101,.095)
     }
    }
   }
   rail(u,t+.011,f+.178,w+.163,8,teal)
   plant(u-.212*b,t+.009,f+.097,w*.54,j)
   for(let i=0;i<=6;i++){
    const xx=u+b*(w*.09+i*.069),zz=f+.127
    ball(i%2?'#84a836':'#557836',xx,t+.104,zz,.074,.096,.081)
    if(plus&&i%3!==2)for(let p=0;p<2+i%4;p++)ball(p%2?'#78a32d':'#517734',xx+.016*Math.sin(i+p),t+.064-p*.046,zz+.077,.04,.061,.047)
   }
   glow(neon,u,t-.052,f+.196,w*.681,.022,.017)
   if(plus){
    for(let i=0;i<5;i++){
     const zz=z+.011+i*.063
     for(let a=0;a<3-(i%2);a++)ball(a===2?'#8aaf36':'#5c893c',g+b*.109,t-.03-a*.06,zz,.042,.062,.059)
    }
   }
  }
  volume(.084,H,-.301,.583,.261,.54,1,5,44)
  box(trim,.084,H+.276,-.268,.742,.073,.666)
  if(plus){
   for(let s of [-1,1]){
    panel(trim2,.084+s*.23,H+.487,-.306,.039,.389,.412)
    for(let i=0;i<4;i++)box(trim,.084+s*.15,H+.666,-.475+i*.134,.364,.038,.031)
   }
   box('#4f7731',.084,H+.342,-.305,.428,.067,.416)
   pine(.059,H+.38,-.246,.314)
  }
  beacon(-.103,H+.305,-.492,full?.882:plus?.573:.328)
  return H+(full?1.25:plus?.954:.731)
 }
 if(B){
  // Art Deco stone piers grow into a fluted lantern. The shorter projecting
  // wings on the two axes leave a real stepped roof silhouette.
  const green='#22494a',stone='#deb477',bronze='#825431',base=.675
  function spandrel(x,y,z,w,depth,h,cols,idx,steps){
   volume(x,y,z,w,h,depth,Math.max(2,Math.round(h/.213)),cols,idx)
   for(let i=0;i<4;i++){
    const W=i%2?depth:w,D=i%2?w:depth
    place(x,y,z,i*pi/2,()=>{
     const face=D*.5
     for(let j=-steps;j<=steps;j++){
      const u=(W-.052)*j/(steps*2),e=Math.abs(j)===steps,h2=e?.063:.034
      box(stone,u,h*.5,face+.016,h2,h+.079,.055)
      if(e||j===0){
       panel(bronze,u,h*.5,face+.044,h2*.408,h+.114,.021)
       panel(trim2,u,h+.06,face+.02,h2*1.43,.121,.077)
       glow('#ffbe5e',u,h+.117,face+.024,h2*1.29,.026,.083)
      }
     }
    })
   }
   if(plus)for(let s of [-1,1])for(let i=0;i<2;i++){
    panel(bronze,x,y+.137+i*.183,z+s*(depth*.5+.023),w,.037,.062)
    glow('#ffd766',x,y+.085+i*.183,z+s*(depth*.5+.023),w-.06,.019,.052)
   }
   box(bronze,x,y+h,z,w+.134,.089,depth+.134)
   box(trim2,x,y+h+.054,z,w+.158,.027,depth+.153)
   box(green,x,y+h+.079,z,w+.107,.029,depth+.105)
  }
  const coreW=small?.769:.883
  spandrel(0,base,Z,coreW,coreW,H-base,6,1,2)
  for(let s of [-1,1]){
   spandrel(s*.553,base,Z,.297,.654,(H-base)*(small?.449:.572),2,4+s,1)
   spandrel(0,base,Z+s*.517,.568,.234,(H-base)*(small?.614:.742),4,8+s,1)
  }
  if(!small)spandrel(0,H+.065,Z,.528,.528,.352,4,27,2)
  const t=H+(small?.115:.527),h=plus?.446:.241
  drum(green,0,t+h*.5,Z,.294,h)
  for(let i=0;i<12;i++)place(0,t,Z,i*pi/6,()=>{
   panel(trim,0,h*.5,.292,.059,h+.074,.062)
   glow('#ffc665',.074,h*.538,.279,.04,h*.87,.016)
   if(full)beam(trim2,0,.04,.39,0,h+.119,.204,.049)
  })
  for(let j=0;j<5;j++){
   const r=.306-.047*j
   add(j%2?green:trim,oct,0,t+h+.031+j*.076,Z,r,.083,r,0,pi/8,0,metal)
  }
  beacon(0,t+h+.37,Z,full?.781:.443)
  return t+h+(full?1.21:.864)
 }
 // A rotating oval floorplate with two helical exoskeletons, a sky bar
 // and, at the highest level, a ringed rooftop landing pad.
 const start=.681,n=11+l*4,step=(H-start)/n
 function form(t){
  const r=1-.244*Math.sin(t*pi)+.042*Math.cos(t*2*pi)
  return [.658*r,.485*r,.173+t*(1+l*.473)]
 }
 function point(t,a){
  const [rx,rz,yaw]=form(t),x=(rx+.027)*Math.sin(a),z=(rz+.027)*Math.cos(a)
  return [x*Math.cos(yaw)+z*Math.sin(yaw),start+t*(H-start),Z+z*Math.cos(yaw)-x*Math.sin(yaw)]
 }
 for(let j=0;j<n;j++){
  const y=start+j*step,[rx,rz,yaw]=form((j+.5)/n)
  add(tint(24,1,j+1),towerCurve,0,y+step*.5,Z,rx,step+.011,rz,0,yaw,0,skylineGlass)
  add(j%4?porcelain:body,round,0,y+.018,Z,rx+.045,.044,rz+.045,0,yaw,0,metal)
  for(let a=0;a<4;a++){
   const from=point(j/n,a*pi/2),to=point((j+1)/n,a*pi/2)
   beam(trim2,...from,...to,.052)
  }
  if(plus&&j%4===0)add(neon,round,0,y+.049,Z,rx+.026,.018,rz+.027,0,yaw,0,bulb)
 }
 add(trim,round,0,H-.016,Z,.742,.041,.579,0,form(1)[2],0,metal)
 drum(body,0,H,Z,.595,.14)
 drum(trim2,0,H+.082,Z,.613,.051)
 add(tint(23,1,47),towerCurve,0,H+.213,Z,.519,.233,.519,0,0,0,skylineGlass)
 drum(body,0,H+.36,Z,.574,.081)
 drum(trim,0,H+.407,Z,.61,.034)
 hoop(neon,0,H+.083,Z,.61,.351)
 for(let i=0;i<14;i++)place(0,H,Z,pi*i/7,()=>{
  panel(trim2,0,.227,.522,.032,.253,.029)
  glow(neon,0,.437,.552,.048,.019,.033)
 })
 if(full){
  drum(ink,0,H+.434,Z,.491,.019)
  hoop('#f1cf56',0,H+.448,Z,.386,.113)
  for(let s of [-1,1])box(porcelain,s*.138,H+.45,Z,.064,.012,.431)
  box(porcelain,0,H+.451,Z,.287,.012,.066)
 }else{
  drum(body,0,H+.507,Z,.241,.213)
  add(trim,cap,0,H+.614,Z,.244,.174,.244,0,0,0,metal)
  if(plus)for(let i=0;i<5;i++)place(0,H+.443,Z,pi*i*.4,()=>plant(0,0,.371,.307,i))
 }
 beacon(-.54,H+.397,Z,full?.416:.525)
 return H+.987
})
// Pad-local launch origin is also used by the full flight camera.
const SpaceDock={mount:[-.09,.2885,-.054]}
const trackingBowl=new T.SphereGeometry(1,20,5,0,Math.PI*2,Math.PI/2,Math.PI/2)
const trackingDish=trackingBowl.clone()
for(let a=trackingDish.index.array,i=0;i<a.length;i+=3){
 const j=a[i];a[i]=a[i+2];a[i+2]=j
}
trackingDish.computeVertexNormals()
const fairing=new T.LatheGeometry([[1,0],[.988,.24],[.933,.446],[.778,.661],[.54,.824],[.292,.94],[.007,1]].map(([x,y])=>new T.Vector2(x,y)),20)
DistrictPlans.register(29,['Стартовый стол','Заправочный комплекс','Центр управления','Орбитальный космодром'],d=>{
 const {A,B,C,l,small,full,plus,deck,ink,deep,steel,silver,cream,porcelain,wood,teal,red,yellow,copper,pi,
  box,panel,drum,disc,ball,tube,add,glow,pool,shade,beam,place,detail,cap,ring,metal,bulb,oct,taper,base,brick,
  hipped,roof,rail,post,door,pane,arch,plant,sign,flat,warning,ladder,worker,guard,bollard,motion,ramp,hoop,tank}=d
 const white='#f1f1e7',black='#1b2733',color=A?'#d93822':B?'#307a77':'#2e4663',light=A?'#e4ddd6':B?'#c3d2c6':'#92b2c6'
 const bright=A?'#ff5331':B?'#df9329':'#25a4b3',structure=B?'#285755':'#495969'
 const [X,,Z]=SpaceDock.mount,x0=-.657
 const floor=.277,H=small?1.766:l===2?2.102:l===3?2.453:2.747
 const rad=C?.205:B?.196:.177,rh=H-floor,top=H+(C?.541:A?.458:.424)
 base('#878a8b',false)
 // Concrete blast pad with buried exhaust trench and a marked clear area.
 box(steel,X,.11,.227,.957,.102,1.31)
 box(deep,X,.164,.433,.511,.015,.923)
 for(let j=0;j<9;j++)box('#434c51',X,.179,.469+j*.053,.533,.023,.023)
 for(let s of [-1,1]){
  for(let j=0;j<8;j++)box(j%2?bright:white,X+s*.421,.168,.248+.081*j,.075,.018,.081)
  beam(yellow,X+s*.321,.182,.438,X+s*.321,.182,.865,.019)
  box(ink,X+s*.381,.144,.077,.115,.162,.683)
  if(plus)rail(X+s*.392,.167,.887,.137,1,yellow)
 }
 drum('#444d52',X,.193,Z,.463,.127)
 drum('#283340',X,.228,Z,.466,.012)
 drum('#b1b7b3',X,.25,Z,.454,.052)
 drum(deep,X,.279,Z,.317,.019)
 hoop('#e9ae49',X,.282,Z,.407,.19)
 for(let j=0;j<8;j++)place(X,.276,Z,j*pi*.25,()=>{
  panel(steel,0,.054,.373,.089,.133,.103)
  panel(yellow,0,.119,.348,.113,.046,.148)
  panel(ink,0,.149,.329,.077,.016,.084)
  panel(structure,0,.065,.427,.062,.096,.012)
  for(const u of [-1,1])panel(light,u*.045,.082,.427,.009,.042,.008)
  glow('#ffbf53',0,.067,.426,.063,.028,.012)
 })
 // The doors and service bridges open to the side for an actual expedition.
 const floors=2+l,Ht=H+(A?.142:B?-.013:.238),width=C?.292:B?.353:.316
 const step=(Ht-.174)/floors
 box(black,x0,.16,Z,width+.107,.2,.546)
 for(let i=0;i<floors;i++){
  const y=.191+i*step,c=A&&i%2?white:color
  for(let a of [-1,1]){
   for(let b of [-1,1]){
    const u=x0+width*.448*a
    panel(c,u,y+step/2,Z+b*.171,.039,step+.011,.039)
    panel(structure,u,y+.053,Z+b*.171,.049,.045,.049)
    beam(c,u,y,Z+.155*b,u,y+step,Z-.155*b,.016)
    if(!C||a===b)beam(c,x0+.441*width*a,y,Z+.17*b,x0-.441*width*a,y+step,Z+.17*b,.019)
   }
  }
  if(C){
   panel(structure,x0-.072,y+.5*step,Z,.162,step,.338)
   box(steel,x0-.091,y+.5*step,Z+.168,.116,step,.065)
   for(let j=0;j<4;j++)box(black,x0-.089,y+step*(.15+j*.21),Z+.201,.093,.027,.012)
  }else{
   panel(steel,x0-.016,y+step*.5,Z-.043,.037,step,.041)
   if(B)panel(light,x0+.016,y+step*.56,Z,.209,step*.713,.278)
  }
  panel(structure,x0,y,Z,width+.062,.039,.443)
  // Rear safety gallery facing the service tanks. Repeated elements use
  // the existing city batches, so a second pad needs no new materials.
  const edge=Z-.216
  panel('#303b49',x0,y-.017,edge,width+.063,.016,.018)
  panel(yellow,x0,y+.016,edge,width+.063,.007,.016)
  for(const h of [.048,.078])box(silver,x0,y+h,edge,width+.057,.005,.005)
  for(let j=-2;j<=2;j++)box(steel,x0+j*(width+.054)/4,y+.047,edge,.006,.064,.006)
  if(!small)rail(x0,y+.019,Z+.21,width+.044,4,bright)
  glow('#ffcf79',x0,y-.022,Z+.228,width*.622,.018,.023)
  if(i===floors-1||i===1||full&&i===3){
   const x=x0+.145,span=X-x-rad+.012
   place(x,y+.027,Z,0,()=>{
    motion((m,t,j,local,away)=>m.makeRotationY(away?pi*.5:0),()=>{
     panel(light,span*.5,.023,0,span,.057,.118)
     for(let a of [-1,1]){
      rail(span*.5,0,.054*a,span,3,bright)
      beam(color,0,-.146,.051*a,span*.853,.013,.051*a,.031)
     }
     panel(ink,span,.059,0,.039,.105,.126)
     panel(light,span+.021,.038,0,.009,.039,.113)
     panel(yellow,span+.024,.101,0,.009,.011,.124)
     for(const s of [-1,1]){
      panel(structure,span+.021,.064,s*.055,.013,.102,.013)
      drum(silver,span+.036,.067,s*.026,.018,.032,0,pi/2)
      drum(black,span+.053,.067,s*.026,.012,.004,0,pi/2)
     }
    })
   })
  }
 }
 // Outside the truss, a glazed service lift follows a work order. It
 // stops to inspect different floors, then returns to the ground landing.
 // During an expedition the gantry is secured and left unoccupied.
 const railX=x0-.238,railZ=Z+.055
 for(const s of [-1,1]){
  panel(structure,railX+.056,Ht*.498,railZ+.074*s,.026,Ht-.13,.019)
  for(let i=0;i<floors;i++){
   const y=.192+i*step
   panel(steel,railX+.089,y,railZ+.074*s,.081,.033,.025)
   box(white,railX+.062,y+.047,railZ+.077*s,.023,.035,.022)
  }
 }
 panel(structure,railX+.056,Ht-.028,railZ,.151,.113,.213)
 drum(black,railX+.005,Ht+.035,railZ,.04,.111,pi*.5)
 const shift=t=>{
  const slot=Math.floor(t/53),u=t-slot*53,station=1+((slot*3+l)%Math.max(1,floors-2))
  const climb=ramp(4.1,9.9,u)*station+ramp(17.7,23.9,u)*(floors-1-station)-ramp(33,43.4,u)*(floors-1)
  return .207+step*climb
 }
 motion((m,t,j,h,away)=>m.makeTranslation(railX,away?.207:shift(t),railZ),()=>{
  panel(black,0,.014,0,.133,.031,.196)
  box(bright,0,.105,0,.129,.159,.181)
  pane(0,.124,.092,.084,.073,2,1,2,ink)
  place(-.066,0,0,-pi/2,()=>pane(0,.125,.002,.131,.077,3,1,1,black))
  panel(white,0,.197,0,.141,.026,.211)
  glow('#ffd896',0,.04,.099,.088,.012,.012)
 },'gantry carriage')
 motion((m,t,j,h,away)=>{
  const y=(away?.207:shift(t))+.21,height=Math.max(.01,Ht-y)
  return m.makeScale(1,height,1).setPosition(railX,y+height/2,railZ)
 },()=>{for(let s of [-1,1])box(black,0,0,s*.032,.008,1,.008)},'hoist')
 // ID plate and floodlight rigs can still be recognised from a street.
 sign('01',x0,Ht-step*.636,Z+.287,.175,.15,structure,white)
 for(const s of [-1,1]){
  const x=x0+.119*s
  panel(steel,x,Ht-.041,Z+.263,.025,.1,.088)
  panel(ink,x,Ht-.062,Z+.319,.104,.065,.045)
  for(let j of [-1,1])glow('#ffeabe',x+.021*j,Ht-.062,Z+.345,.034,.04,.021)
 }
 panel(light,x0,Ht,Z,width+.078,.043,.471)
 for(let j=0;j<2;j++){
  const x=x0+width*(j?.24:.36)
  const y=.5*(Ht+.154)
  drum(j?steel:'#c9964a',x,y,Z-.096,.009,Ht-.154)
  for(let i=0;i<floors;i++)drum(ink,x,.26+i*step,Z-.096,.013,.023)
 }
 ladder(x0-width*.491,.24,Z+.209,Ht-.196,.066,silver)
 tube(steel,x0-.034,Ht+.159,Z-.122,.018,.347)
 glow('#ff4825',x0-.034,Ht+.332,Z-.122,.042,.058,.042)
 if(plus&&A){
  panel(color,x0,Ht+.096,Z+.091,width+.033,.162,.203)
  pane(x0,Ht+.113,Z+.195,width*.851,.082,4,1,2)
  panel(white,x0,Ht+.201,Z+.083,width+.082,.036,.272)
 }
 if(B){
  for(let s of [-1,1]){
   panel(color,x0+s*.15,Ht*.5,Z+.207,.043,Ht-.104,.047)
   for(let j=0;j<floors-1;j++)panel(light,x0,Ht-.224-step*j,Z+.198,.283,.035,.059)
   beam(structure,x0+s*.17,Ht,Z,x0,Ht+.226,Z,.031)
  }
  glow('#ff9c3d',x0,Ht+.243,Z,.044,.043,.057)
  box(teal,x0,Ht*.618,Z+.242,.218,.293,.131)
  pane(x0,Ht*.618+.043,Z+.312,.185,.096,3,1,2)
 }else if(C){
  panel(structure,x0-.107,Ht*.51,Z+.201,.117,Ht+.022,.116)
  panel(steel,x0-.108,Ht*.53,Z+.265,.056,Ht*.953,.037)
  for(let i=0;i<floors;i++)glow('#78dfff',x0-.107,.271+i*step,Z+.291,.031,step*.809,.022)
  beam(color,x0-.103,Ht+.298,Z+.132,x0+.113,Ht,Z+.132,.063)
  panel(color,x0-.103,Ht+.126,Z+.123,.08,.331,.126)
  if(plus){
   panel(silver,x0+.107,Ht+.061,Z,.251,.133,.213)
   for(let j=0;j<2;j++)panel(white,x0+.221,Ht-.061*j,Z-.199,.52,.046,.091)
  }
 }
 if(full&&A){
  // Cantilevered maintenance crane over the service tower.
  const h=Ht+.336
  panel(color,x0-.076,h-.127,Z-.176,.093,.378,.082)
  panel(bright,x0+.164,h,Z-.176,.696,.057,.07)
  for(let i=0;i<6;i++)beam(bright,x0-.168+i*.108,h+.032,Z-.176,x0-.068+i*.108,h+.122,Z-.176,.021)
  panel(bright,x0+.164,h+.119,Z-.176,.698,.026,.052)
  panel(structure,x0-.142,h-.035,Z-.176,.108,.115,.124)
  tube(black,x0+.462,h-.104,Z-.177,.009,.18)
  ball(yellow,x0+.462,h-.19,Z-.177,.023)
 }
 // The stowed-mission transform hides the rocket below the solid deck
 // without allocating a different material or a dynamic batch for each pad.
 motion((m,t,j,local,away)=>away?m.makeScale(.001,.001,.001).setPosition(X,.13,Z):m.identity(),()=>{
  const fuel=B?'#d6782f':C?'#abb8be':white,band=C?black:A?red:teal
  for(let i=0;i<4;i++){
   const a=i*pi/2+.785
   add(black,taper,X+.098*Math.sin(a),floor+.066,Z+.098*Math.cos(a),.062,.125,.062,0,0,0,metal)
  }
  drum(black,X,floor+.129,Z,rad+.013,.091)
  drum(fuel,X,floor+rh*.51,Z,rad,rh-.157)
  for(let j=0;j<(B?9:4);j++)drum(B?'#bf622c':silver,X,floor+.192+j*rh*(B?.08:.179),Z,rad+.004,.014)
  for(let s of [-1,1]){
   panel(band,X+s*rad*.901,floor+rh*.517,Z+.069,.031,rh*.724,.037)
   panel(white,X+s*rad*.95,floor+rh*.69,Z+.013,.022,rh*.32,.028)
  }
  drum(band,X,H-.251,Z,rad+.009,.105)
  drum(white,X,H-.123,Z,rad+.007,.168)
  drum(black,X,H-.043,Z,rad+.012,.044)
  const head=rad*(B?1.158:C?1:1.111)
  drum(white,X,H+.037,Z,head,.129)
  add(C?light:white,fairing,X,H+.098,Z,head,top-H-.099,head,0,0,0,metal)
  if(A){
   drum(red,X,H+.127,Z,head+.003,.043)
   disc(red,X,H-.122,Z+rad,.049,.019)
   add(red,fairing,X,top-.09,Z,.091,.112,.091)
  }else if(B){
   for(let i=0;i<8;i++)place(X,H+.043,Z,i*pi*.25,()=>panel(teal,0,0,head,.023,.076,.011))
   tube(steel,X,top+.05,Z,.015,.108)
  }else{
   for(let x of [-.079,0,.079])panel(black,X+x,H+.142,Z+.203-Math.abs(x)*.19,.059,.077,.021,0,x*4)
   for(let a of [-1,1]){
    panel(black,X+a*.234,H+.088,Z,.083,.209,.053,0,0,a*.222)
    panel(black,X+a*.234,floor+.271,Z,.118,.402,.063,0,0,a*.292)
   }
  }
  const count=B&&plus?4:C&&!plus?0:2
  for(let j=0;j<count;j++){
   const a=j*pi*2/count+(B&&plus?.84:-.666)
   place(X,0,Z,a,()=>{
    const r=B?.092:.078,x=rad+r+.013,h=rh*(C?.478:A?.645:.61)
    drum(black,x,floor+.076,0,r*.856,.118)
    drum(white,x,floor+.121+h*.5,0,r,h)
    for(let k of [.047,.371,.866])drum(k>.8?band:steel,x,floor+.113+h*k,0,r+.006,k>.8?.067:.02)
    add(B?teal:band,fairing,x,floor+.119+h,0,r,.24,r,0,0,0,metal)
    for(let t of [.135,.832])box(steel,x-r*.852,floor+.127+h*t,0,.122,.029,.057)
   })
  }
  // A small angular launch badge, painted close to the hull.
  panel(band,X,floor+.618*rh,Z+rad,.08,.14,.014,0,0,-.61)
  panel(white,X+.022,floor+.615*rh,Z+rad+.011,.019,.094,.011,0,0,-.612)
 })
 // Fuelling side, pipes and valves. The dish receives at the control
 // block across the service lane, clear of the rocket and its boosters.
 for(let i=0;i<(small?2:4);i++){
  const x=-.667+i*.387,y=deck+.044,h=(.362+.073*l)*(i%2?.869:1)
  box(structure,x,.098,-.722,.355,.074,.371)
  if(i<2||B)tank(x,y,-.716,.153,h,light,structure)
  else{
   drum(steel,x,y+.177,-.715,.084,.332)
   ball(white,x,y+.347,-.715,.18,.207,.181)
   hoop(bright,x,y+.353,-.715,.178,.418)
   drum(structure,x,y+.539,-.715,.039,.055)
  }
  beam(silver,x,y+.138,-.607,x,y+.138,-.468,.041)
  tube(bright,x,y+.146,-.483,.033,.167)
  hoop(color,x,y+.216,-.481,.061,.081)
 }
 for(let j=0;j<(plus?3:1);j++){
  const z=-.471-.046*j
  panel(j%2?bright:silver,-.036,.119+.041*j,z,1.541,.031,.036)
  for(let i=0;i<5;i++)box(structure,-.665+i*.33,.09+.023*j,z,.035,.07+.046*j,.068)
 }
 const U=.632,D=.027,F=D+.36,h=small?.453:l===2?.59:plus&&!full?.846:1.153
 function radar(x,y,z,s){
  drum(structure,x,y+.126*s,z,.057*s,.259*s)
  place(x,y,z,0,()=>{
   motion((m,t,j,h,away)=>{
    // Acquire the next sector, dwell, then lead a satellite across it.
    const time=t*(away?1.5:1),p=time%29,index=Math.floor(time/29)
    const az=i=>.19+.913*Math.sin(i*2.37+l*1.49)
    const angle=az(index)+(az(index+1)-az(index))*ramp(7,23,p)
    return m.makeRotationY(angle)
   },()=>{
    box(steel,0,.259*s,0,.219*s,.061*s,.078*s)
    const a=.761
    add(steel,trackingBowl,0,.383*s,0,.229*s,.127*s,.229*s,a,0,0,metal)
    add(white,trackingDish,0,.388*s,.004*s,.228*s,.125*s,.228*s,a)
    tube(light,0,.297*s,-.073*s,.038*s,.114*s)
    for(let i of [-1,1])beam(steel,i*.192*s,.373*s,0,0,.492*s,.109*s,.012*s)
    ball(color,0,.492*s,.111*s,.034*s)
   },'tracking dish')
  })
 }
 if(B){
  // The round tracking room looks over a low, ribbed assembly hall.
  const D=-.026
  drum(structure,U,.234,D,.304,.342)
  drum('#e9dbb8',U,.407,D,.289,.447)
  drum(structure,U,.455,D,.298,.031)
  if(plus){
   drum(light,U,h*.5,D,.27,h-.106)
   drum(color,U,h-.236,D,.318,.048)
  }
  const H=small?.636:plus?h:.733
  drum(structure,U,H-.082,D,.284,.188)
  for(let i=0;i<14;i++)place(U,H,D,i*pi/7,()=>{
   panel(cream,0,-.086,.286,.012,.167,.016)
   add(i%3?'#ffae00':'#13af00',flat,.061,-.09,.278,.114,.117,.013,0,.224,0,d.factoryGlass)
  })
  drum(color,U,H+.021,D,.331,.067)
  drum(cream,U,H+.057,D,.335,.018)
  add(color,cap,U,H+.061,D,.312,.09,.312)
  for(let i of [-1,1])place(U,H,D,i*pi/2,()=>{
   for(let j=-1;j<=1;j++)panel(cream,.093*j,-.312,.271,.019,.216,.022)
  })
  door(U,deck,.261,.162,.249,teal)
  if(plus)sign('NOVA',U,.421,.281,.347,.088,teal,cream)
  for(let i=0;i<2;i++)panel(color,U,.341+i*.024,.315,.23,.019,.131-i*.017)
  radar(U,H+.143,D,small?.818:1.067)
  for(let i=0;i<2;i++)tank(.851,deck,.411+i*.152,.057,.186,silver,teal)
 }else{
 const wall=A?'#e3dccc':B?'#c4beae':'#617b92'
 shade(U,.07,D,.884,1.226)
 box(wall,U,(h+deck)*.5,D,.538,h-deck,.72)
 box(structure,U,.119,D,.568,.1,.762)
 panel(color,U,h,D,.593,.072,.762)
 door(U+.102,.073,F+.014,.175,.264,structure)
 pane(U-.126,.239,F+.013,.143,.114,2,1,2,black)
 for(let i of [-1,1])place(U+.272*i,0,D,i*pi/2,()=>{
  pane(0,.277,.013,.568,.123,4,1,1)
  for(let j=0;j<5;j++)panel(steel,-.224+.107*j,.167,.032,.068,.049,.039)
  if(plus)pane(0,.524,.016,.564,.19,5,1,2)
  if(full)pane(.121,.783,.014,.32,.144,3,1,0)
 })
 if(!small)sign(A?'HOSHI':B?'NOVA':'ORBIT',U,.433,F+.019,.434,.105,color)
 if(plus){
  panel(light,U,h-.177,D+.14,.568,.264,.532)
  pane(U,h-.164,F+.043,.471,.143,6,1,2)
  panel(color,U,h-.043,D+.143,.622,.044,.603)
  panel(structure,U,h-.28,F+.06,.582,.044,.143)
  glow('#ffd587',U,h-.304,F+.077,.476,.023,.058)
 }
 if(full)ladder(U-.133,deck,D-.396,h-.055,.088,black)
 if(C){
  if(plus){
   for(let x of [-.226,.226])beam(silver,U+x,.244,F+.058,U+x,h-.271,F+.152,.033)
   panel(color,U,h-.052,F+.157,.591,.039,.198)
   pane(U,h-.168,F+.178,.535,.152,5,1,2)
   panel(light,U,h-.269,F+.149,.621,.047,.206)
   for(let s of [-1,1])place(U+s*.27,0,F+.1,pi*.5*s,()=>pane(0,h-.169,.007,.136,.148,1,1,1))
  }
  drum(structure,U,h+.103,D,.212,.157)
  add(white,cap,U,h+.176,D,.23,.248,.23)
  for(let i=0;i<5;i++)hoop(silver,U,h+.187+i*.042,D,.23*Math.cos(Math.asin((.011+i*.042)/.248)),.076)
  radar(-.701,.067,.341,.651)
 }else{
  radar(U,h+.023,D,small?.813:1.103)
  for(let j=0;j<3;j++)panel(silver,.428,.176,.477-.072*j,.026,.112,.027)
 }
 }
 for(let s of [-1,1]){
  const x=s>0?.888:-.907,z=s<0?.399:.54
  post(x,z,full?.663:.427,structure)
  if(plus){
   glow('#ffd791',s*.397-.089,.203,.419,.024,.025,.218)
   pool(s*.397-.089,.19,.541,.472,.571)
  }
  if(plus)warning(x,.185,z+.084,.218)
  if(full){
   const t=(A?.546:B?.453:.698)*l
   for(let n of [0,1])beam(steel,s*(.761+.136*n),.176,-.863,s*.856,t,-.85,.028)
   tube(structure,x,t+.167,-.85,.018,.412)
   for(let j=0;j<4;j++)panel(color,x,.363+j*.542,-.85,.112-.014*j,.049,.034)
   glow('#ff5937',x,t+.395,-.851,.036,.046,.038)
  }
 }
 // Separate the visitor entrance from the flame trench. The walk uses
 // the same x as districtGate, including on a plot rotated toward a bend.
 const gateX=.659
 box('#a4b1b6',gateX,.065,.678,.272,.008,.568)
 for(let i=0;i<7;i++)box('#c9c8b8',gateX,.073,.434+i*.081,.228,.012,.076)
 for(let s of [-1,1]){
  box(white,gateX+s*.123,.076,.67,.011,.007,.545)
  panel(structure,gateX+s*.143,.182,.901,.025,.242,.031)
  panel(silver,gateX+s*.144,.125,.901,.043,.127,.053)
  glow('#93ffa2',gateX+s*.144,.192,.932,.025,.014,.011)
 }
 panel(structure,gateX,.324,.898,.362,.054,.123)
 box(color,gateX,.361,.898,.38,.025,.139)
 glow('#ffe397',gateX,.297,.937,.263,.011,.029)
 sign('PAD 01',gateX,.335,.957,.237,.072,color,silver)
 pool(gateX,.083,.772,.382,.536)
 // Compact monitoring cabinet outside the walkway.
 const shack=.456
 box(structure,shack,.162,.744,.127,.204,.241)
 for(let i=0;i<4;i++)panel(silver,shack,.14+i*.022,.869,.095,.009,.008)
 panel(color,shack,.268,.744,.146,.022,.256)
 panel(ink,shack,.23,.869,.103,.04,.017)
 for(let i=-1;i<=1;i++)glow(i?'#67ffce':'#ffca54',shack+i*.029,.229,.881,.015,.014,.006)
 for(const z of [.686,.862])bollard(.885,z,.116)
 for(let i=0;i<5;i++){
  const z=.521+.079*i
  panel(cream,-.636,.065,z,.087,.008,.023,0,.26)
 }
 // A watch station beside the launch table. The operator moves between
 // a telemetry screen and a sampling valve, then shelters during flight.
 const face=-.722
 box(ink,face,.172,.598,.297,.216,.214)
 pane(face,.207,.706,.231,.088,3,1,2)
 panel(color,face,.288,.598,.328,.039,.251)
 sign('CTRL',face,.11,.715,.169,.056,color,cream)
 detail(()=>{
  for(const s of [-1,1])tube(silver,face+s*.123,.327,.514,.008,.128)
  for(let j=0;j<4;j++)box(steel,face-.121+j*.068,.227,.485,.028,.085,.014)
 })
 motion((m,t,j,h,away)=>{
  const u=t%38
  const p=ramp(6,10,u)-ramp(21,25,u)
  const turn=ramp(4.9,6.3,u)-ramp(9.55,11,u)-ramp(19.8,21.3,u)+ramp(24.74,26,u)
  const hide=away?.001:.506
  return m.makeRotationY(pi+turn*1.39+.24*Math.sin(.68*t)*(1.-Math.abs(turn)))
   .scale(V(hide,hide,hide)).setPosition(face+.079-.196*p,away?.032:.063+.006*Math.abs(turn*Math.sin(t*6.4)),.796)
 },()=>worker(0,0,0,0,true),'range engineer')

 return Math.max(top+.186,Ht+(full?.523:.416),h+.739)
})
