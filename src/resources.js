// Natural resources. The lookout, log crib and headframe fit inside the
// parcel, including the outer rails and the articulated parts of the lift.
DistrictPlans.register(19,['Домик лесника','Лесная станция','Дозорная вышка','Управление лесничества'],d=>{
 const {A,B,C,l,small,plus,full,deck,wood,cream,ink,edge,copper,deep,teal,steel,red,porcelain,silver,pi,
  box,beam,ball,tube,drum,add,disc,panel,glow,shade,pool,place,detail,brick,ring,oct,flat,bulb,
  base,post,pine,fence,flower,tree,paving,bed,roof,hipped,door,pane,arch,lampAt,plant,pot,bench,rail,ladder,worker}=d
 const timber=A?'#653927':B?'#875032':'#6f2f24',paint=A?'#34625b':B?'#3f6040':'#263e4d',beamCol=A?'#613322':B?'#633826':'#44312a'
 const x=small?-.098:-.254,F=.158,z=-.247,w=small?.882:1.031,t=small?.608:l===2?.782:full?1.027:.898
 const b=x+w*.5,a=x-w*.5
 base(B?'#78a048':A?'#668f47':'#729547',false)
 shade(x,.066,z,w*1.64,1.466)
 for(let i=0;i<6;i++){
  const u=x*(1-i/5)
  box(i%2?'#cdac79':'#dbbd8e',u,.069,.412+i*.09,.246,.014,.084,0,-.065)
  if(i!==0)ball('#8a7666',u+.152,.086,.428+i*.087,.033,.022,.028)
 }
 function logStack(X,Z,L,count){
  shade(X,.066,Z,.855,.622)
  for(let s of [-1,1]){
   box(beamCol,X,.102,Z+s*.119,.554,.079,.032)
   box(beamCol,X+s*.263,.185,Z,.029,.221,.106)
  }
  for(let i=0;i<count;i++)for(let j=0;j<4-i;j++){
   const dx=X+(j-(3-i)*.5)*.122,y=.201+i*.105,dz=Z+.024*Math.sin(i*2+j*4)
   disc((i+j)%2?'#734331':'#955a36',dx,y,dz,.062,L)
   disc('#e7b26a',dx,y,dz+L*.5,.053,.017)
   detail(()=>{
    disc('#bc7c38',dx,y,dz+L*.5+.01,.029,.006)
    disc('#f2be83',dx,y,dz+L*.5+.014,.018,.003)
   })
  }
  if(count>1)for(let s of [-1,1])box(ink,X+s*.248,.192,Z,.019,.114,.023)
 }
 const height=full?1.547:1.209
 function watchtower(){
  const u=.566,v=-.453,h=height,frame=B?timber:C?steel:edge
  shade(u,deck+.006,v,1.053,1.088)
  for(let i=0;i<4;i++)place(u,0,v,pi*i/2,()=>{
   box('#948c78',.211,.128,.211,.129,.127,.124)
   beam(frame,.211,.172,.211,.155,h,.155,.058)
   const floors=full?3:2
   for(let n=0;n<floors;n++){
    const y=.21+n*(h-.232)/floors,y1=.21+(n+1)*(h-.232)/floors
    const span=.211-.057*n/floors,span1=.211-.057*(n+1)/floors
    box(frame,0,y,span,span*2+.052,.049,.047)
    beam(frame,-span,y,span,span1,y1,span1,.031)
    if(i!==0)beam(frame,span,y,span,-span1,y1,span1,.027)
    box(C?'#f3a22b':'#3a3832',span,y+.007,span,.08,.042,.079)
   }
  })
  for(let j=0;j<15;j++){
   const y=.179+(h-.211)*j/14,a=j*.466
   box(wood,.081*Math.sin(a)+u,y,v+.081*Math.cos(a),.128,.027,.172,0,a)
  }
  tube(steel,u,h*.5,v,.019,h-.04)
  box(beamCol,u,h,v,.704,.079,.703)
  box(wood,u,h+.042,v,.683,.029,.677)
  for(let k=0;k<4;k++)place(u,0,v,k*pi/2,()=>{
   rail(0,h+.057,.325,.661,6,C?'#ffe2a1':ink)
   pane(0,h+.286,.219,.356,.218,4,1,2,beamCol)
   box(timber,.211,h+.245,.214,.039,.396,.049)
   box(cream,0,h+.151,.212,.426,.038,.024)
   for(let s of [-1,1])beam(beamCol,s*.163,h-.271,.162,s*.259,h-.04,.29,.039)
  })
  box(timber,u,h+.261,v,.433,.409,.432)
  if(C){
   panel(paint,u,h+.48,v,.623,.074,.638,.106)
   box('#e98734',u,h+.438,v+.306,.635,.041,.037)
  }else hipped(u,h+.479,v,.669,.685,A?.233:.201,paint)
  if(full){
   const top=h+(C?.592:.684)
   tube(steel,u,top+.129,v,.013,.349)
   box('#df5d2a',u+.106,top+.201,v,.21,.109,.015)
   box(cream,u+.106,top+.209,v+.011,.156,.016,.01)
   glow('#ffba42',u,top+.327,v,.041,.036,.042)
   for(let s of [-1,1])disc(ink,u-.119+s*.024,h+.235,v+.321,.021,.107)
   box(silver,u-.119,h+.176,v+.314,.019,.106,.022)
  }
 }
 // Deep porch with wood piles and split rafters.
 box('#786e5b',x,.134,z+.043,w+.051,.146,.971)
 box(B?'#eac48c':A?'#dfbd86':'#91382c',x,(t+.169)*.5,z,w,t-.169,.816)
 box(beamCol,x,.234,z,w+.028,.104,.842)
 for(let s of [-1,1]){
  const u=x+s*w*.5
  place(u,0,z,s*pi*.5,()=>{
   for(let n=0;n<6;n++){
    const y=t*(.31+n*.119)
    box(timber,0,y,.008,.839,.026,.034)
   }
   pane(0,t*.647,.039,.435,Math.min(.218,t*.31),A?5:3,2,2,beamCol)
   box(wood,0,t*.647-.128,.078,.498,.034,.101)
   if(!small)plant(0,t*.647-.106,.105,.324,s+1)
  })
  for(let j of [-1,1])box(beamCol,u,(t+.145)/2,z+j*.401,.047,t-.105,.058)
 }
 place(x,0,z-.411,pi,()=>{
  for(let j of [-1,1])pane(j*.214,.389,.014,.248,.18,3,2,j>0?2:0,edge)
  if(!small){
   for(let j=0;j<6;j++){
    box(j%3===0?'#985126':wood,(j%2)*.009,.11+j*.031,.115,.631,.024,.158)
    for(let i=0;i<4;i++)box('#e2ab65',(i-1.5)*.146,.11+j*.031,.195,.132,.019,.007)
   }
   for(let s of [-1,1]){
    box(timber,s*.249,.08,.127,.051,.049,.168)
    box(ink,s*.188,.188,.202,.016,.188,.014)
    box(ink,s*.188,.284,.123,.016,.015,.163)
    if(plus)tube(copper,s*.417,t*.491,.039,.017,t*.844)
   }
   box(paint,0,.501,.067,.688,.024,.111,.1)
  }
  if(plus)pane(0,t-.151,.016,.694,.148,6,1,1,timber)
 })
 // A central stair carries the entrance. The timber deck abuts its sides.
 const gap=1.89*d.metric.mx,flank=(w+.08-gap)*.5
 if(flank>0)for(let s of [-1,1])for(let j=0;j<4;j++)
  box(wood,x+s*(gap+flank)*.5,.224,.183+j*.058,flank,.034,.055)
 door(x,.233,F+.016,.212,.321,beamCol)
 for(let s of [-1,1]){
  const u=x+s*(w*.288)
  pane(u,.418,F+.017,.214,.191,B?2:3,2,2,beamCol)
  if(B)for(let j of [-1,1])box('#415634',u+j*.133,.413,F+.021,.039,.223,.031)
  box(wood,u,.309,F+.049,.25,.025,.095)
  if(!small)plant(u,.296,F+.101,.224,s+2)
  box(beamCol,x+s*w*.439,.414,.357,.035,.41,.034)
  beam(beamCol,x+s*w*.439,.474,.357,x+s*w*.309,.619,.357,.026)
  if(plus)rail(x+s*w*.32,.228,.379,w*.283,4,beamCol)
 }
 if(A){
  hipped(x,t,z,w+.16,.978,.29,paint,timber)
  hipped(x,.629,.192,w+.144,.616,.133,paint,timber)
  for(let j=-4;j<=4;j++)box(wood,x+.107*j,.58,.421,.025,.028,.137,.273)
  if(!small)for(let j of [-1,1]){
   add('#ed5826',sphere,x+.198*j,.5,.377,.049,.074,.046,0,0,0,bulb)
   tube(ink,x+.198*j,.569,.377,.016,.066)
  }
  if(plus)pane(x,t-.138,F+.024,w-.159,.15,9,1,2,timber)
  if(full)for(let j of [-1,1])plant(x+.341*j,t-.336,.338,.224,j+1)
 }else{
  const ridge=C?.464:.364
  roof(x,t,z,w+.171,.971,ridge,paint,A?cream:timber)
  if(B){
   arch(x,t+.031,F+.063,.204,.204,2,paint)
   for(let j of [-1,1])beam(cream,x+j*w*.513,t+.016,F+.089,x,t+ridge+.039,F+.089,.036)
   if(plus){pane(x,t-.146,F+.013,.681,.171,6,1,2,timber);plant(x,t-.361,F+.104,.674)}
  }else{
   pane(x,t+.084,F+.065,.35,.173,3,1,2,cream)
   beam(cream,x,t+.216,F+.088,x,t+.416,F+.088,.031)
   if(plus){
    pane(x,t-.153,F+.016,.784,.221,5,1,2,timber)
    box(cream,x,t-.276,F+.045,.892,.037,.076)
   }
   for(let j of [-1,1])box(cream,x+w*.484*j,(t+.167)/2,F+.017,.041,t-.146,.027)
  }
  box(B?timber:paint,x,.643,.289,w+.147,.045,.341,.177)
  for(let i=0;i<9;i++)box(wood,x+(i-4)*w/8,.666,.288,.014,.013,.336,.177)
  lampAt(x-.125,.494,.222)
 }
 const ch=t+(C?.411:.324)
 brick(a+.189,ch-.151,-.451,.117,.416,.131)
 box(cream,a+.189,ch+.047,-.451,.154,.051,.16)
 tube(ink,a+.189,ch+.082,-.451,.042,.037)
 pool(x,.076,.483,.737,.542)
 if(plus)watchtower()
 else{
  pine(.683,deck,-.608,1.127);pine(.741,deck,-.202,.815)
  if(!small)tree(.522,-.507,.821)
 }
 logStack(.504,.533,.387,small?1:full?3:2)
 worker(.256,deck,.278,-.257)
 if(full){
  // Splitting block, axe, ranger and trail marker.
  drum('#784926',.211,.142,.777,.083,.141)
  drum('#d39752',.211,.218,.777,.081,.022)
  box(wood,.193,.314,.763,.024,.237,.019,0,0,.319)
  box(ink,.219,.25,.761,.086,.065,.028,0,0,-.246)
  box(silver,.249,.237,.765,.039,.066,.029,0,0,-.246)
  // Keep the ranger outside the splitting block.
  box(wood,-.407,.264,.732,.03,.401,.03)
  for(let i of [-1,1]){
   box(paint,-.407+i*.06,.349+i*.044,.732,.251,.064,.032,0,0,.071*i)
   box(cream,-.405+i*.079,.349+i*.044,.75,.104,.012,.007)
  }
 }
 if(!small)post(.862,.693,.43,edge)
 pine(-.803,deck,.534,.886);pine(-.573,deck,.749,.532)
 if(!C)pine(.791,deck,.185,.699)
 for(let i=0;i<5;i++)flower(-.785+i*.122,.081,.854-.061*(i%2),.068+.031*(i%2),i)
 if(C)fence(.599,deck,.859,.467,4,timber)
 return plus?height+(full?1.065:.728):Math.max(t+.51,1.134)
})
DistrictPlans.register(22,['Шахтный двор','Подъёмная шахта','Рудная сортировка','Горный комбинат'],d=>{
 const {A,B,C,deck,l,small,full,plus,steel,ink,deep,wood,cream,silver,porcelain,copper,yellow,red,pi,
  add,box,ball,tube,disc,drum,glow,panel,shade,pool,place,detail,cap,ring,beam,base,brick,tank,warning,
  sign,roof,pane,ladder,worker,rail,post,bollard,fence,glass,arch,hipped,lampAt,hoop,ramp,motion}=d
 const c=A?'#ca4226':B?'#5a714b':'#ed9623',frame=A?'#4b525a':B?'#6a402e':'#303744'
 const wall=(x,y,z,w,h,r)=>B?brick(x,y,z,w,h,r):box(A?'#eee1b8':'#5d6d78',x,y,z,w,h,r)
 const x=-.47,z=.428,u=.36,h=[1.173,1.468,1.776,1.974][l-1],high=small?.634:l===2?.83:plus&&!full?1.029:1.218
 const shaft=.134,top=small?.632:.786
 base(B?'#a48766':'#958e82',false)
 shade(x,.065,.016,1.32,1.78)
 shade(.372,.066,-.394,1.48,1.511)
 for(let j=0;j<4;j++){
  const a=j%2?-.851:-.649,t=j<2?-.692:-.519
  ball('#5c5c58',a,.133,t,.106,.089,.109)
  ball('#a39b84',a+.104,.085,t+.121,.079,.055,.074)
 }
 // Two rails, with the loader entirely on the shaft side. The cart runs
 // under the sorting hall and comes out empty for the next dispatch.
 for(let j=0;j<14;j++)box('#704526',u,.079,-.727+j*.115,.481,.042,.052)
 for(let s of [-1,1])panel(steel,u+s*.139,.114,.016,.032,.055,1.598)
 box('#46362f',u,.176,.801,.423,.137,.044)
 for(let j of [-1,1])box(c,u+.103*j,.189,.827,.056,.101,.024,0,0,-.3)
 // Three-dimensional bin, guide rails and ventilation room.
 const depth=.757,F=-.096
 for(let s of [-1,1]){
  wall(u+s*.351,.317,F-depth*.5,.214,.504,depth)
  box(ink,u+s*.351,.183,F,.228,.207,.037)
  warning(u+s*.257,.314,F+.041,.437)
 }
 d.door(u-.351,deck,F+.042,.175,.346,frame,1)
 box(ink,u,.283,-.816,.871,.407,.072)
 wall(u,(high+.551)/2,F-depth*.5,.935,high-.551,depth)
 box(ink,u,.539,F+.012,.947,.058,.068)
 for(let j=0;j<2;j++)glow('#ffd980',u+(j-.5)*.273,.53,F+.056,.191,.017,.024)
 if(!small){
  if(B)for(let s of [-1,1])arch(u+s*.239,.654,F+.039,.211,high-.605,2)
  else pane(u,high-.157,F+.012,.746,.157,6,2,2)
  place(.841,0,-.468,pi/2,()=>{
   pane(.003,.333,0,.431,.175,3,2,1)
   if(plus)pane(0,high-.189,.006,.509,.219,4,2,2)
   for(let j=0;j<3;j++)tube(steel,-.288+j*.064,high*.492,.045,.022,high-.098)
  })
  place(u,0,-.859,pi,()=>{
   pane(0,high-.184,0,.686,.184,5,1,2)
   for(let s of [-1,1]){
    tube(s===1?c:steel,.363*s,high*.471,.031,.023,high*.761)
    for(let i=0;i<3;i++)tube(ink,.363*s,.167+i*high*.283,.031,.034,.021)
    if(plus)disc(c,.296*s,.475,.052,.042,.036)
   }
   if(full){
    panel(c,0,.557,.067,.671,.035,.097,.09)
    for(let j of [-1,1])d.extractor(.173*j,.735,.012)
   }
   for(let i of [-1,1]){panel(steel,i*.161,.312,.043,.223,.294,.111);for(let j=0;j<5;j++)box(ink,i*.161,.203+j*.049,.101,.173,.024,.018)}
  })
 }
 if(B){
  roof(u,high,-.486,1.015,.889,.263,'#3e5247')
  if(!small)d.clock(u,high+.064,.012,.091)
  if(full){
   brick(.637,high+.217,-.663,.177,.519,.172)
   box(cream,.637,high+.469,-.663,.211,.053,.21)
   tube(ink,.637,high+.508,-.663,.071,.032)
  }
 }else{
  panel(c,u,high,-.47,1.005,.079,.883)
  if(!small)d.turbine(.612,high+.048,-.31)
  if(plus){
   panel(ink,u,.704,F+.066,.951,.049,.177)
   rail(u,.735,F+.161,.889,8,c)
   ladder(.798,.103,.049,.707,.095,c)
  }
  if(full){
   if(A){wall(.274,high+.168,-.487,.611,.306,.378);pane(.274,high+.197,-.292,.514,.168,4,1,2);hipped(.274,high+.333,-.487,.694,.521,.148,frame)}
   else{
    for(let i=0;i<2;i++)tank(.171+i*.348,high+.045,-.603,.143,.353+i*.177,silver,ink)
    rail(.255,high+.035,-.124,.572,6,yellow)
   }
  }
 }
 // Headframe, bed plates, struts and counterweight winches.
 for(let side of [-1,1]){
  const xs=x+side*.244
  for(let end of [-1,1]){
   const zz=end>0?.204:-.371
   box('#6d6b68',xs,.153,zz,.165,.176,.196)
   beam(frame,xs,.224,zz,x+side*.183,h-.076,.312,.074)
   box(c,xs,.231,zz,.136,.033,.152)
  }
  for(let i=0;i<l+1;i++){
   const y=.243+(h-.32)*i/(l+1),y1=y+(h-.32)/(l+1)
   const leg=a=>-.371+(a-.224)/(h-.3)*.683
   const X=x+side*(.244-.061*i/(l+1))
   beam(frame,X,y,leg(y),X,y,.204,.036)
   beam(B?wood:steel,X,y,leg(y),X,y1,.262,.034)
   if(i<l-1)beam(frame,X,y,.232,X,y1,leg(y1),.029)
  }
 }
 if(plus){
  ladder(-.722,.214,.264,h-.38,.098,B?ink:yellow)
  panel(ink,x,h-.347,.14,.648,.062,.396)
  rail(x,h-.317,-.052,.603,6,c)
  for(let s of [-1,1])place(x+.313*s,0,.135,pi/2,()=>rail(0,h-.313,0,.358,4,c))
 }
 if(A){
  // Vermilion girder, riveted lightning caps and a wall-mounted gauge.
  for(let s of [-1,1]){
   const a=x+.232*s
   box(c,a,(h+.142)*.5,.239,.061,h-.203,.053)
   for(let i=0;i<4;i++)box(steel,a,.329+i*(h-.369)/4,.241,.081,.049,.07)
  }
  box(cream,u,.637,F+.034,.381,.107,.059)
  for(let j=0;j<4;j++)box(ink,u-.133+j*.084,.642,F+.069,.04,.036,.011)
  for(let i=0;i<6;i++)panel(steel,u-.289+.116*i,high+.026,F+.007,.023,.044,.171)
  if(plus){
   ladder(.726,high+.011,-.149,.24,.096,ink)
   for(let s of [-1,1])tube(frame,.865,.494,-.416+s*.092,.021,.752)
  }
 }else if(C){
  // Containerised compressor and the external return pipe.
  tank(-.183,deck,-.414,.179,high*.758,silver,ink)
  drum(steel,-.102,high*.784,-.417,.053,.353,0,pi/2)
  panel(ink,u-.204,high+.065,-.208,.376,.082,.142)
  for(let j=0;j<7;j++)panel(silver,u-.361+j*.052,high+.118,-.213,.023,.044,.143)
  for(let j=0;j<3;j++)panel(c,.855,.337+j*.081,-.134,.044,.032,.154)
  if(plus)for(let j=0;j<7;j++)box(steel,.211+j*.071,.644,F+.009,.031,.078,.019)
 }else{
  for(let s of [-1,1]){
   box(cream,u+s*.419,high*.5+.055,F+.038,.035,high-.101,.056)
   if(plus)box(cream,u+s*.241,high-.188,F+.06,.206,.033,.025)
  }
  if(full)d.ivy(.779,high,-.037,.579)
 }
 const R=small?.138:.211
 panel(frame,x,h,.209,.632,.092,.352)
 disc(steel,x+R,h,z-.101,.061,.219)
 function rise(j){return ramp(.44,3.63,j.start)-ramp(8.065,11.17,j.finish)}
 function tilt(j){return -1.34*(ramp(4.24,5.83,j.finish)-ramp(6.432,7.927,j.finish))}
 function roll(j){return ramp(1.31,4.002,j.start)-ramp(8.088,11.502,j.finish)}
 d.orders=true
 motion((m,t,j)=>m.makeRotationZ(-rise(j)*(top-shaft)/R).setPosition(x+R,h,z),()=>{
  add(c,ring,0,0,0,R,R,.284)
  add(ink,ring,0,0,-.02,R*.83,R*.83,.117)
  disc(steel,0,0,0,.066,.093)
  for(let i=0;i<4;i++)box(c,0,0,0,R*1.823,.022,.031,0,0,i*pi/4)
  disc(cream,0,0,.061,.038,.036)
 })
 if(full||B){
  const y=h+R+.113
  for(let s of [-1,1])beam(frame,x+s*.27+.052,h-.015,.184,x+s*.27+.052,y,.292,.044)
  for(let s of [-1,1]){
   beam(frame,x+.29*s+.056,h-.032,.235,x+.29*s+.056,y,.434,.038)
   beam(frame,x+.29*s+.056,y-.12,.347,x+.15*s+.056,y,.437,.033)
  }
  if(C){
   panel(c,x+.057,y,.238,.728,.049,.506,-.09)
   for(let j=0;j<6;j++)box('#f1b947',x-.25+j*.124,y+.033,.238,.017,.021,.501,-.09)
  }else if(A)hipped(x+.057,y,.248,.726,.545,.177,c,frame)
  else roof(x+.057,y,.248,.726,.545,.177,'#314346',cream,false)
  for(let s of [-1,1])glow('#ffe0a1',x+s*.189,y-.028,.488,.121,.024,.041)
 }
 // Shaft rim and ore chute.
 box(ink,x,.097,z,.423,.075,.426)
 for(let s of [-1,1]){
  box(steel,x+s*.206,.165,z,.041,.153,.429)
  box(c,x,.149,z+s*.2,.419,.116,.044)
  for(let j=-2;j<=2;j++)box(ink,x+j*.074,.146,z+.221,.039,.096,.014,0,0,.411)
 }
 const edgeX=x+.19,edgeY=top-.049,lastX=u-.061,lastY=.454
 beam(steel,edgeX,edgeY,z,lastX,lastY,z,.19,.036)
 for(let j of [-1,1])beam(c,edgeX,edgeY+.025,z+j*.103,lastX,lastY+.025,z+j*.103,.027,.088)
 for(let j=0;j<2;j++)beam(frame,.015,.109,.241,edgeX+.139+j*.21,edgeY-.112-j*.063,.385,.039)
 // Winch lifts a filled skip, tips it into the chute and lowers it empty.
 motion((m,t,j)=>{
  const h0=shaft+(top-shaft)*rise(j),len=h-h0
  return m.makeScale(1,len,1).setPosition(x,h-len*.5,z)
 },()=>{for(let s of [-1,1])box(ink,0,0,s*.106,.013,1,.012)})
 motion((m,t,j)=>m.makeRotationZ(tilt(j)).setPosition(x,shaft+(top-shaft)*rise(j),z),()=>{
  box('#66513f',0,-.07,0,.249,.029,.235)
  for(let s of [-1,1]){
   panel(steel,s*.121,0,0,.023,.126,.242)
   box(c,0,0,s*.117,.263,.154,.015)
   for(let k of [-1,1])box(ink,k*.083,0,s*.128,.017,.14,.014)
   disc(ink,0,0,s*.135,.035,.015)
  }
 },'skip')
 const length=z+.534
 motion((m,t,j)=>m.makeTranslation(u,.18,z-length*(1-roll(j))),()=>{
  panel(steel,0,.046,0,.328,.032,.369)
  for(let s of [-1,1]){
   box(c,s*.157,.111,0,.031,.151,.365)
   box(frame,0,.111,s*.182,.325,.151,.025)
   for(let i of [-1,1])drum(ink,s*.141,.002,i*.128,.042,.037,0,pi/2)
   for(let i=-1;i<=1;i++)box(steel,i*.094,.114,s*.197,.017,.142,.014)
  }
 },'wagon')
 // Each rock is a single instance all the way from the shaft to the shed.
 // The replacement occurs under the shed roof and below the shaft lip.
 for(let i=0;i<8;i++){
  const dx=((i%3)-1)*.063,dz=(Math.floor(i/3)-1)*.062,dy=.016+.037*(i%2)
  motion((m,t,j)=>{
   const a=tilt(j),r=rise(j),b=j.finish-.068*i
   const f=ramp(5.17,5.852,b),g=ramp(5.852,6.78,b),q=ramp(6.78,7.234,b)
   let X=x+dx*Math.cos(a)-dy*Math.sin(a),Y=shaft+(top-shaft)*r+dx*Math.sin(a)+dy*Math.cos(a)
   X+=(edgeX-X)*f+(lastX-edgeX)*g+(u+dx-lastX)*q
   // The bottom course settles on the bed at .242. The higher rocks
   // come to rest between it, before the loaded wagon pulls away.
   const bed=.242+.042+.037*(i%2)
   Y+=(edgeY+.061-Y)*f+.072*Math.sin(f*pi)+(lastY-edgeY)*g
   Y+=(bed-lastY-.061)*q*q+.012*Math.sin(pi*ramp(7.234,7.443,b))
   const fade=.06+.94*ramp(.12,.598,j.start)
   return m.makeScale(fade,fade,fade).setPosition(X,Y,z+dz-(q===1?length*(1-roll(j)):0))
  },()=>ball(['#51392a','#806452','#5a5551','#a78c69'][i%4],0,0,0,.046,.049,.047),'ore')
 }
 for(let s of [-1,1]){
  tank(-.499+.146*s,.077,-.66,.13,small?.293:.53,B?copper:steel,ink)
  bollard(.686+.131*s,.801)
 }
 for(let i=0;i<6;i++)ball(['#76635b','#a68267','#594840'][i%3],-.757+.065*i,.12+(.108*(i%2)),.789,.126,.089,.117)
 if(!small){worker(-.128,deck,.771,-.666,true);lampAt(-.026,.424,-.037)}
 if(full){post(.839,.338,.438);glow('#f77b28',x-.294,h,.354,.052,.063,.064)}
 pool(x,.071,.611,.908,.665)
 return h+R+((full||B)?.36:.079)
})
