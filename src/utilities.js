// Electricity, drinking water and wastewater have different silhouettes, even
// on the map. Moving parts use district time and stop with the simulation.
;(()=>{
 const blade=new T.ExtrudeGeometry(new T.Shape([[.019,.044],[-.04,.054],[-.079,.284],[-.022,.804],[.012,1],[.041,.992],[.049,.361]].map(p=>new T.Vector2(...p))),{depth:1,bevelEnabled:false}).translate(0,0,-.5)
 function solar(d,x,y,z,w,depth,n=3){
  const {box,panel,steel,ink,detail}=d
  panel(steel,x,y,z,w,.033,depth,.273)
  const stride=w/n
  for(let i=0;i<n;i++){
   const u=x+w*((i+.5)/n-.5)
   panel('#1d467b',u,y+.024,z+.006,stride-.014,.018,depth-.022,.273)
   detail(()=>{
    box('#4a7090',u,y+.036,z+.01,.006,.008,depth-.02,.273)
    for(let j of [-1,0,1])box('#6081a6',u,y+.036-j*depth*.067,z+.01+depth*.241*j,stride-.016,.007,.005,.27)
   })
  }
  for(let s of [-1,1])box(ink,x+s*w*.39,y-.052,z-.014,.019,.133,.028)
 }
 function switches(d,x,z,n,cap){
  const {steel,ink,copper,silver,red,yellow,box,panel,drum,disc,detail,shade,deck,beam}=d
  shade(x,deck+.009,z,n*.361,.489)
  box('#6a7472',x,deck+.018,z,.201*n+.046,.039,.277)
  for(let j=0;j<n;j++){
   const u=x+(j-(n-1)*.5)*.201,h=cap+(j%2)*.054
   panel(steel,u,h/2+.093,z,.188,h,.196)
   box(ink,u,h/2+.092,z+.1,.133,h*.764,.019)
   for(let k=0;k<6;k++)box(silver,u,h*(.185+k*.129)+.095,z+.114,.127,h*.052,.013)
   for(let s of [-1,1]){
    drum('#73604b',u+s*.049,h+.153,z,.021,.122)
    for(let i=0;i<3;i++)drum('#b47742',u+s*.049,h+.123+.033*i,z,.034,.014)
    if(s===-1&&j)beam(ink,u-.152,h+.191+(j%2?-.054:.054),z,u-.049,h+.191,z,.012)
   }
  }
 }
 DistrictPlans.register(3,['Ветрогенератор','Ветровая станция','Ветропарк','Энергетический узел'],d=>{
  const {A,B,C,deck,full,plus,small,l,ink,deep,cream,porcelain,red,steel,yellow,teal,wood,silver,copper,pi,
   box,panel,ball,add,disc,tube,drum,glow,shade,pool,place,taper,metal,ring,cap,oct,bulb,beam,detail,
   base,bed,paving,plant,door,pane,arch,flue,guard,rail,post,pot,worker,tree,pine,roof,hipped,ladder,
   flower,fence,motion}=d
  d.continuous=true
  const color=A?'#cc4128':B?'#2b594e':'#ef941d'
  // A small town turbine has a physical hub height independent of its
  // cadastral setback. Scale both axes of the blade circle together.
  const hubMetres=[25,32,40,48][l-1],ht=deck+hubMetres*d.metric.my
  const sweepRadius=[8.8,11.6,14.6,17.35][l-1]
  base(B?'#80a24b':A?'#7c984e':'#81965e',false)
  paving(0,.626,.246,.645,'#d6c6a3')
  for(let s of [-1,1])for(let i=0;i<3;i++)flower(s*(.771-i*.187),.061,.824-.053*(i%2),.059+i*.014,i+(s>0))
  function rotor(x,y,z,r,speed,second=false){
   const radius=second?.065:.094,reach=(second?6.6:sweepRadius)
   const post=Math.max(r*.135,(second?.576:.72+.009*hubMetres)*d.metric.mx)
   d.solid('turbine',x,deck+.33*d.metric.my,z,.332,.66*d.metric.my,.332)
   shade(x,.067,z,.65,.679)
   drum(steel,x,.096,z,.193,.07)
   drum(cream,x,.137,z,.156,.048)
   add(porcelain,taper,x,y*.5+.062,z,post,y-.126,post,0,0,0,metal)
   for(let i of [0,1]){
    drum(color,x,.203+i*.106,z,post*1.061,.054)
    if(A)drum(red,x,y-.147-i*.088,z,post*.829,.039)
   }
   if(!second){
    box(ink,x,.258,z+r*.135,.072,.167,.028)
    box(cream,x,.258,z+r*.135+.015,.048,.143,.009)
    box(steel,x,.127,z+r*.135+.048,.114,.051,.108)
    for(let j=0;j<5;j++)box(silver,x-.056+.027*j,.16,z+r*.135+.041,.012,.013,.082)
    if(plus){
     drum(steel,x,y*.49,z,.154,.026)
     d.hoop(color,x,y*.49+.102,z,.148,.19)
     for(let j=0;j<8;j++)box(color,x+.145*Math.sin(j*pi/4),y*.49+.053,z+.145*Math.cos(j*pi/4),.011,.101,.011)
     ladder(x,y*.49+.049,z-.093,y*.51-.108,.067,steel)
    }
   }
   box(porcelain,x,y,z-.037,2.19*radius,1.658*radius,4.57*radius)
   box(color,x,y,z-.247*(radius/.094),2.26*radius,1.69*radius,.042)
   for(let j=0;j<4;j++)box(steel,x,y-.031+j*.02,z-.078,2.22*radius,.01,.158)
   glow('#ff4429',x,y+radius,z-.134,.049,.036,.047)
   const hub=z+Math.max(radius*2.374,post+.065)
   disc(steel,x,y,hub-.039,radius*.79,.133)
   const spin=new T.Matrix4()
   motion((m,t)=>m.makeScale(reach*d.metric.mx/r,reach*d.metric.my/r,1).multiply(spin.makeRotationZ(speed*(second?1:.81)*t+.074*Math.sin(.32*t)+x*12)).setPosition(x,y,hub),()=>{
    for(let j=0;j<3;j++){
     const a=j*pi*2/3
     add(porcelain,blade,0,0,0,r,r,.027,0,0,a,metal)
     for(let f of [.811,.923]){
      const dx=.011*r
      box(color,dx*Math.cos(a)-r*f*Math.sin(a),r*f*Math.cos(a)+dx*Math.sin(a),0,r*(f>.88?.042:.063),r*.061,.031,0,0,a-.09)
     }
    }
   },second?'auxiliary rotor':'wind rotor')
   ball(porcelain,x,y,hub+.012,radius,radius,radius*1.33)
   disc(color,x,y,hub+radius*1.294,radius*.443,.027)
  }
  if(B){
   // A lowland wind park. Keep the regional green paint and a planted
   // control-room roof, with the same geared three-blade hub as the coast.
   const x=-.212,z=-.358,r=small?.563:.692
   rotor(x,ht,z,r,.978)
   const mint='#37a18c',graphite='#334d58'
   drum(mint,x,.243,z,r*.147,.027)
   for(let j=0;j<3;j++)drum(j===2?color:mint,x,ht-.13-.054*j,z,r*(.118+.002*j),.019)
   // Local wind sensor, nacelle vents and maintenance hatch.
   detail(()=>{
    tube(steel,x,ht+.13,z-.034,.008,.11)
    beam(steel,x-.069,ht+.184,z-.034,x+.069,ht+.184,z-.034,.012)
    for(const side of [-1,1]){
     ball(graphite,x+.067*side,ht+.184,z-.034,.021,.015,.013)
     box(steel,x+side*.06,.232,z+.147,.009,.105,.011)
    }
    box(yellow,x,.309,z+.149,.033,.042,.01)
    beam(ink,x-.007,.301,z+.156,x+.008,.321,z+.156,.006)
   })
   const bx=.583,h=small?.365:plus?.559:.451
   paving(bx-.111,.647,.246,.433,'#d6c6a3')
   shade(bx,.068,.231,1.059,1.041)
   panel('#f5ecd4',bx,(h+deck)*.5,.199,.586,h-deck,.627)
   box(color,bx,deck+.043,.207,.611,.087,.644)
   door(bx-.111,deck,.527,.172,.249,graphite,2)
   pane(bx+.113,h*.531+.038,.533,.181,.136,3,1,2,ink)
   place(.895,0,.213,pi/2,()=>pane(0,h*.51+.041,0,.407,.149,4,1,1))
   panel(color,bx,h,.206,.674,.049,.689)
   panel(mint,bx,h+.031,.206,.628,.017,.65)
   if(!small){
    solar(d,bx,h+.122,.179,.513,.365,3)
    for(let n=0;n<6;n++)box(wood,.87,h*.48+.036,.042+n*.066,.037,h-.14,.016)
    glow('#ffe5a0',bx-.107,h-.039,.552,.145,.028,.027)
    plant(bx+.12,.148,.583,.188,0)
    post(-.872,.723,.507)
   }
   switches(d,-.527,.341,small?2:3,small?.198:.269)
   fence(-.53,deck,.646,.733,6,color,.151)
   if(plus){
    // Battery cabinets and a separate metering frame behind the substation.
    panel(steel,.549,.104,-.571,.666,.103,.469)
    for(let j=0;j<(full?3:2);j++){
     const u=.342+j*.209
     panel(porcelain,u,.372,-.561,.192,.486,.347)
     box(color,u,.617,-.56,.193,.033,.351)
     box(ink,u,.415,-.381,.122,.187,.014)
     for(let k=0;k<5;k++)box(silver,u,.353+.027*k,-.371,.11,.011,.008)
     glow('#66f1c7',u,.544,-.377,.053,.016,.018)
    }
    if(full){rail(bx,h+.024,-.103,.603,4,steel);ladder(.896,deck,.433,h+.068,.062,steel)}
   }else pine(.62,deck,-.529,.949)
   worker(.056,deck,.226,-1.106,true)
   return ht+sweepRadius*d.metric.my+.036
  }
  const x=A?-.274:.253,z=A?-.17:-.37,r=small?.523:.639
  rotor(x,ht,z,r,A?1.04:.883)
  if(plus&&A)rotor(.567,ht*.628,-.492,.346,1.481,true)
  if(plus&&C){
   // Vertical-axis auxiliary generator with curved vanes.
   const u=-.528,v=-.51,b=full?.951:.744
   drum(steel,u,.167,v,.199,.22);drum(porcelain,u,.431,v,.105,.413)
   for(let j=0;j<2;j++)drum(color,u,.307+j*.292,v,.108,.045)
   drum(ink,u,.641+b*.5,v,.036,b+.091)
   motion((m,t)=>m.makeRotationY(1.53*t).setPosition(u,.641,v),()=>{
    for(let j=0;j<3;j++)place(0,0,0,j*2*pi/3,()=>{
     for(let k=0;k<8;k++){
      const s=k/8,e=s+.125
      d.retain(()=>beam(k===0||k===7?color:porcelain,.246*Math.sin(s*pi),s*b,0,.246*Math.sin(e*pi),e*b,0,.092,.037))
     }
     box(steel,.126,b*.5,0,.252,.022,.029)
    })
   })
   glow('#f43f26',u,.71+b,v,.039,.037,.036)
  }
  const bx=A?.523:-.53,h=small?.377:l===2?.522:.641
  shade(bx,.068,.325,1.04,.893)
  box(A?'#e9d9b6':'#426271',bx,h*.5+.033,.285,.658,h-.067,.552)
  door(bx+(A?-.136:.154),deck,.562,.187,.262,A?red:teal,2)
  pane(bx+(A?.124:-.124),h*.565+.032,.574,.216,.124,3,1,2,ink)
  place(bx+(A?.336:-.336),0,.299,A?pi/2:-pi/2,()=>pane(0,.251,.005,.373,.133,3,1,1))
  if(A){
   hipped(bx,h,.291,.765,.663,.159,'#304f58')
   for(let i of [-1,1])box('#6e4231',bx+i*.313,h*.5+.04,.583,.029,h-.031,.041)
   if(!small){
    for(let j=0;j<4;j++)box('#684431',bx-.229+.155*j,h+.113,.287,.019,.027,.358,.369)
    box(wood,bx,h-.054,.607,.713,.047,.132)
    glow('#ffc766',bx-.146,h-.076,.632,.177,.022,.039)
   }
   if(full){
    tree(.793,-.126,.626)
    plant(bx+.124,.161,.618,.269)
   }
  }else{
   panel(ink,bx,h,.291,.756,.639*.12,.63)
   box(yellow,bx,h-.041,.599,.716,.029,.021)
   if(!small)solar(d,bx,h+.14,.32,.616,.433,4)
   if(full){rail(bx,h+.041,.004,.673,5,steel);place(-.869,0,.345,-pi/2,()=>ladder(0,deck,0,h+.07,.089,steel));plant(bx-.124,.169,.628,.246)}
  }
  const s=A?-1:1
  if(A&&plus){for(let t of [-1,1]){beam(steel,x,.911,z,x+t*.191,.101,z,.051);beam(red,x+.139*t,.323,z,x-.108*t,.47,z,.026)}}
  switches(d,s*.502,.397,small?2:3,!small?.271:.192)
  if(!small){
   fence(s*.527,deck,.659,.702,6,ink,.182)
   post(s*.875,.656,.418)
   if(!plus)pine(-s*.662,.063,-.485,1.04)
  }
  worker(s*.181,deck,.18,-s*1.016,true)
  if(full){
   for(let j=0;j<2;j++)pine(s*(.791-j*.188),deck,-.683,.894-.181*j)
   // The windsock is clear of both rotor planes.
   tube(steel,-s*.858,.62,-.708,.016,1.122)
   for(let i=0;i<5;i++)drum(i%2?porcelain:red,-s*(.842-.056*i),1.164-.011*i,-.708,.061-.009*i,.059,0,pi*.5-s*.175)
  }
  return ht+sweepRadius*d.metric.my+.036
 })
 function flowPipe(d,x,y,z,X,Y,Z,r,c){
  const {panel,drum,ball,steel,metal,add}=d
  // Concrete elbows at right angles to the feed manifolds.
  const dy=Y-y,dx=X-x,dz=Z-z
  if(Math.abs(dy)>.001)drum(c,x,y+dy*.5,z,r,Math.abs(dy))
  if(dx||dz){
   add(c,cyl,x+dx*.5,Y,z+dz*.5,r,Math.hypot(dx,dz),r,Math.PI/2,Math.atan2(dx,dz),0,metal)
   ball(c,x,Y,z,r*1.09)
   ball(c,X,Y,Z,r*1.09)
  }
 }
 function balcony(d,x,y,z,r,c,n=12){
  const {drum,hoop,box,pi,steel}=d
  drum(steel,x,y,z,r,.028)
  hoop(c,x,y+.139,z,r-.012,.227)
  for(let j=0;j<n;j++){
   const a=j*pi*2/n
   box(c,x+(r-.012)*Math.cos(a),y+.071,z+(r-.012)*Math.sin(a),.015,.145,.015)
  }
 }
 DistrictPlans.register(15,['Насосная станция','Станция фильтрации','Водонапорная башня','Городской водоканал'],d=>{
  const {A,B,C,l,small,plus,full,ink,steel,silver,teal,cream,porcelain,copper,wood,red,yellow,deck,pi,deep,
   box,ball,add,tube,disc,drum,beam,panel,glow,detail,place,taper,cap,metal,bulb,round,oct,ring,shade,pool,
   base,bed,paving,plant,pot,post,fence,tree,flower,worker,roof,hipped,arch,brick,rail,tank,door,pane,lampAt,
   water,hoop,ladder,ivy,warning}=d
  const color=A?'#1a6f76':B?'#296354':'#2b7aa3',coat=A?'#eaddbf':B?'#dcbd8b':'#ecf3f1'
  const x=B?-.356:-.407,z=-.327,h=[.824,1.079,1.338,1.59][l-1],r=small?.315:.372
  base('#9aaf79',false)
  shade(x,.069,z,1.335,1.35)
  paving(.036,.686,.239,.504,'#f9e4bc')
  box('#b9b6a8',0,.071,-.12,1.792,.038,1.528)
  // Tower, with the main visible from the yard and the tank access stairs
  // on the opposite side.
  drum(ink,x,.123,z,r+.064,.074)
  if(B){
   // Tapered brick standpipe with a projecting octagonal copper roof.
   const bodyH=h-.227
   add('#a94f34',oct,x,.155+bodyH*.5,z,r-.056,bodyH,r-.056,0,pi/8)
   for(let i=0;i<8;i++){
    const a=i*pi/4
    place(x,0,z,a,()=>{
     const b=(r-.056)*.921
     brick(0,.155+bodyH*.5,b,.748*(r-.056),bodyH,.023)
     if(i===0)door(0,.169,b+.027,.175,.254,color,2)
     else arch(0,.284,b+.023,.118,bodyH-.238,2,color,'#eed2ac')
     if(i===0&&plus){pane(0,.796,b+.026,.119,.36,2,2,2);box(cream,0,1.021,b+.027,.189,.041,.067)}
     box(cream,.371*(r-.056),.155+bodyH*.5,b,.027,bodyH,.056)
     box(cream,0,h-.047,r-.053,.058,.139,.179,-.439)
    })
   }
   for(let j of [0,1])drum(cream,x,h-.069+j*.091,z,r+.041,.05)
   add('#a64732',oct,x,h+.164,z,r+.047,.298,r+.047,0,pi/8)
   for(let j=0;j<8;j++)place(x,0,z,j*pi/4,()=>{
    const pos=(r+.047)*.924
    pane(0,h+.162,pos+.014,.165,.134,3,1,2,cream)
    box(cream,.144,h+.165,pos,.042,.304,.043)
   })
   drum(color,x,h+.331,z,r+.088,.063)
   add(color,cone,x,h+.492,z,r+.089,.329,r+.089)
   drum(copper,x,h+.672,z,.019,.141)
   ball('#e7ad42',x,h+.766,z,.039)
   if(plus){
    for(let k=0;k<4;k++){
     place(x,0,z,pi*.25+pi*.5*k,()=>{
      for(let j=0;j<=3;j++)box('#cc8e5f',0,.334+j*.242,r-.043,.149,.019,.018)
     })
    }
   }
   if(full){ivy(x-.167,1.062,.001,.562);ivy(x-.229,.944,-.046,.374)}
  }else if(A){
   for(let j=0;j<4;j++){
    const a=pi*.5*j+pi*.25,dx=Math.sin(a),dz=Math.cos(a)
    beam(steel,x+.321*dx,.146,z+.321*dz,x+.214*dx,h,z+.214*dz,.056)
    drum(ink,x+.318*dx,.181,z+.318*dz,.067,.132)
    if(!small)for(let g=0;g<2;g++){
     const a0=.244+g*(h-.317)*.5,a1=a0+(h-.317)*.5
     beam(color,x+(.307-.042*g)*dx,a0,z+(.307-.042*g)*dz,x+(.265-.042*g)*dz,a1,z-(.265-.042*g)*dx,.026)
    }
   }
   drum(color,x,h/2,z,.067,h-.106)
   drum(silver,x,h*.433,z,.071,.055)
   ladder(x+.157,.173,z+.182,h-.152,.106,ink)
   add(coat,round,x,h+.111,z,r,.427,r,0,0,0,metal)
   add(coat,cap,x,h-.099,z,r,.168,r,pi,0,0,metal)
   add(coat,cap,x,h+.324,z,r,.196,r,0,0,0,metal)
   for(let y of [-.096,.32])drum(color,x,h+y,z,r+.009,.024)
   drum(color,x,h+.109,z,r+.008,.205)
   drum(color,x,h+.532,z,.139,.096)
   drum(porcelain,x,h+.585,z,.158,.022)
   if(plus){hoop(yellow,x,h+.451,z,r*.927);for(let i=0;i<10;i++)box(yellow,x+r*.917*Math.cos(i*.628),h+.381,z+r*.917*Math.sin(i*.628),.012,.136,.012)}
  }else{
   drum('#d5d3c4',x,h*.5+.096,z,.176,h-.122)
   for(let j=0;j<8;j++){
    const a=pi*j/4
    box('#2f546e',x+.179*Math.sin(a),h*.5+.018,z+.179*Math.cos(a),.053,h-.254,.025,0,a)
    if(plus)box('#93cadb',x+.194*Math.sin(a),h*.5+.016,z+.194*Math.cos(a),.022,h-.348,.016,0,a)
   }
   add(porcelain,taper,x,h-.119,z,.343,.383,.343,pi,0,0,metal)
   drum(silver,x,h+.028,z,r+.057,.042)
   drum(color,x,h+.163,z,r+.033,.245)
   for(let j=0;j<12;j++)box('#214257',x+(r+.03)*Math.sin(j*pi/6),h+.155,z+(r+.03)*Math.cos(j*pi/6),.017,.236,.018,0,j*pi/6)
   drum(porcelain,x,h+.319,z,r+.076,.069)
   add('#89bdc5',cap,x,h+.351,z,r+.051,.091,r+.051,0,0,0,metal)
   if(full){
    for(let j=0;j<10;j++){
     const a=j*pi/5,dx=Math.sin(a),dz=Math.cos(a)
     box(silver,x+dx*.154,.561,z+dz*.154,.021,.739,.026,0,a)
     beam(color,x+dx*.172,h-.614,z+dz*.172,x+dx*.393,h-.279,z+dz*.393,.041)
    }
   }
   if(plus){tube(steel,x,h+.572,z,.019,.301);glow('#ff6c3a',x,h+.74,z,.046,.043,.046)}
  }
  if(!B){
   // Drop emblem, clean and legible from both sides.
   for(let s of [-1,1]){
    const r0=r+(C?.049:.021)
    place(x,0,z+s*r0,s>0?0:pi,()=>{
     if(plus)add('#fdf0c8',round,0,h+.136,.005,.086,.018,.086,pi/2,0,0,bulb)
     else disc(cream,0,h+.136,.005,.086,.018)
     ball('#21bde2',0,h+.117,.019,.044,.045,.018)
     add('#21bde2',cone,0,h+.161,.02,.041,.081,.018)
     ball('#c5f4ff',-.015,h+.119,.037,.009,.013,.005)
    })
   }
   if(plus)for(let i=0;i<10;i++){
    const a=i*pi/5,r0=r+(C?.045:.014)
    box(ink,x+Math.sin(a)*r0,h+.269,z+Math.cos(a)*r0,.046,.025,.033,0,a)
    add('#ffdc96',sphere,x+Math.sin(a)*r0,h+.254,z+Math.cos(a)*r0,.017,.013,.014,0,0,0,bulb)
   }
   if(full){
    tube(steel,x-.131,h*.399,z+.184,.024,h*.756)
    flowPipe(d,x-.131,.204,z+.183,x-.131,h*.701,.273,.021,silver)
    drum(silver,x-.131,(h*.701+.265)*.5,.273,.021,h*.701-.265)
    for(let i=0;i<3;i++)drum(color,x-.131,.302+i*.374,.273,.036,.034)
   }
  }
  if(full&&!B)balcony(d,x,h-.276,z,r+.052,yellow,12)
  // Pump house, filters, service pipe with a valve wheel.
  const bx=.461,bz=-.469,top=small?.527:plus?.812:.697
  if(B)brick(bx,(top+.092)/2,bz,.742,top-.092,.653)
  else box(coat,bx,(top+.092)/2,bz,.742,top-.092,.653)
  if(C){
   panel(color,bx,top,bz,.819,.084,.733)
   if(plus)solar(d,bx,top+.14,bz,.687,.397)
  }else if(A)hipped(bx,top,bz,.819,.747,.179,color)
  else roof(bx,top,bz,.851,.756,.256,color)
  door(.268,.089,-.137,.201,.337,color)
  if(B)arch(.634,.204,-.129,.222,.291,2)
  else pane(.636,.334,-.138,.259,.189,3,2,2)
  place(.836,0,bz,pi/2,()=>pane(0,.342,0,.436,.178,4,2,2))
  place(.441,0,-.807,pi,()=>{
   pane(.028,.321,0,.461,.189,4,2)
   if(plus)plant(.025,.097,.072,.396,3)
   for(let s of [-1,1]){
    tube(B?copper:steel,.317*s,top*.5+.046,.028,.017,top-.103)
    for(let y of [.159,.387])tube(ink,.317*s,y,.029,.022,.022)
   }
   if(full)box(color,.03,.477,.066,.576,.024,.141,.129)
  })
  if(plus&&A){
   for(let i of [-1,1]){
    box(wood,bx+i*.335,top*.5+.04,-.128,.047,top-.062,.055)
    box(wood,bx+i*.335,.182,-.126,.065,.216,.066)
   }
   panel(color,bx,.552,-.092,.782,.029,.163,.13)
   for(let j=0;j<6;j++)box('#395744',bx-.303+j*.12,.532,-.011,.056,.047,.028)
  }
  if(plus&&C){
   for(let j=0;j<5;j++)box(color,bx-.266+j*.148,.55,-.114,.097,.034,.068)
   panel(steel,.857,.433,-.407,.043,.351,.088)
   for(let j=0;j<2;j++)drum(color,.874,.388,-.634+j*.119,.024,.6)
   rail(.466,top+.046,-.145,.695,6,steel)
  }
  if(!small){
   pane(.454,top-.119,-.132,.629,.122,5,1,2)
   lampAt(.128,.451,-.119)
  }
  for(let j=0;j<(full?3:plus?2:1);j++){
   const u=.319+.204*j
   tank(u,.101,.252,.091,.281+j*.047,A?porcelain:B?'#679895':'#abd0dd',color)
   flowPipe(d,u,.228,.247,u,.231,.409,.021,silver)
  }
  flowPipe(d,.143,.082,.409,.789,.231,.409,.026,color)
  disc(steel,.709,.23,.448,.031,.132)
  add(red,ring,.709,.23,.525,.079,.079,.054)
  for(let t of [0,1])box(red,.709,.23,.528,.15,.011,.012,0,0,pi*t*.5)
  drum(cream,-.391,.171,.374,.282,.163)
  drum(color,-.391,.254,.374,.291,.024)
  water(-.391,.269,.374,.255,'#31bed4')
  hoop(silver,-.391,.279,.374,.265,.167)
  for(let i of [-1,1]){
   const u=-.391+i*.159
   flowPipe(d,u,.104,.082,u,.387,.278,.032,steel)
   drum('#85dbea',u,.31,.278,.018,.131)
   drum('#bbf7ee',u,.371,.278,.034,.049)
  }
  if(!small)post(-.83,.212,.473)
  worker(.236,deck+.028,.635,1.981)
  if(full){
   fence(.642,deck,.641,.51,5,color)
   pot(.782,deck,.732,.069)
   if(B)tree(-.731,.708,.761)
   else d.pine(-.76,deck,.714,.857)
  }
  for(let s of [-1,1])for(let i=0;i<3;i++)flower(s*(.312+.167*i),deck,.836-.062*(i%2),.078+i*.014,i+1)
  return h+(B?.815:C&&plus?.793:.613)
 })
 DistrictPlans.register(17,['Фильтровальная площадка','Аэрационная станция','Биологическая очистка','Комплекс очистки стоков'],d=>{
  const {A,B,C,deck,full,plus,small,l,ink,cream,porcelain,silver,teal,copper,wood,steel,yellow,red,deep,pi,
   add,drum,disc,tube,box,panel,ball,shade,pool,cap,metal,bulb,ring,oct,beam,base,brick,ladder,detail,
   plant,post,flower,water,hoop,door,pane,arch,rail,worker,place,roof,hipped,glow,tree,motion,tank,ivy}=d
  const color=A?'#207971':B?'#4a5b63':'#276aa0',accent=A?'#d64d2b':B?'#e09c36':'#1da795'
  const skin=A?'#f2e1be':B?'#bb5b3e':'#e8efec'
  base(B?'#b39c84':'#a4afa8',false)
  shade(0,.063,-.366,2.474,1.656)
  const length=small?1.162:1.605,front=-.234,z=-.543,high=small?.52:l===2?.681:plus&&!full?.847:.988
  const x=small?.061:0
  if(B){
   brick(x,high*.5+.026,z,length,high-.076,.607)
   for(let a of [-1,1]){
    roof(x+a*length*.25,high-.017,z,length*.5+.062,.704,.218,color)
    arch(x+a*length*.25,.189,front,small?.197:.266,high-.183,2)
    for(let j=0;j<=2;j++)box(cream,x+a*length*.5,.136+j*(high-.146)*.5,z,.066,.041,.639)
   }
   if(!small){
    brick(.544,high+.172,-.682,.242,.572,.21)
    for(let i=0;i<2;i++)box(cream,.544,high+.35+i*.113,-.682,.269,.034,.246)
    drum(ink,.544,high+.481,-.682,.077,.043)
   }
   if(full){ivy(-.783,high,-.163,.551);ivy(-.697,high-.054,-.179,.338)}
  }else{
   box(skin,x,high*.5+.03,z,length,high-.06,.597)
   if(A){
    hipped(x,high,z,length+.149,.729,.19,'#2b4f5a')
    for(let i of [-1,1])box(wood,x+i*(length*.5-.045),high*.5+.032,front,.047,high-.056,.067)
    if(plus){
     box(color,x,high+.141,z,.668,.244,.418)
     pane(x,high+.176,z+.209,.565,.123,5,1,1)
     hipped(x,high+.272,z,.779,.514,.14,'#385156')
    }
   }else{
    box(color,x,high,z,length+.119,.092,.699)
    if(!small)solar(d,.273,high+.169,z,.843,.452,4)
    if(plus){
     tank(-.578,high+.047,z,.199,.231,'#6fabb0',color)
     ladder(-.769,.124,front+.026,high,.103,accent)
    }
   }
   if(small)for(const s of [-1,1])pane(x+s*.307,high-.153,front,.293,.153,2,1,1)
   else pane(x,high-.153,front,length-.236,.17,8,1,2)
   if(plus)for(let i=0;i<7;i++)box(color,x-.627+.211*i,high-.319,front+.023,.143,.047,.059)
  }
  if(plus){
   for(let t of [-1,1]){
    const u=t*.747
    box(B?cream:color,u,high*.5+.048,front+.018,.046,high-.055,.061)
    for(let i=0;i<2;i++)box(ink,u,.16+.241*i,front+.034,.065,.041,.043)
   }
   if(B){
    for(let j of [-1,1]){
     const u=j*.404
     box(cream,u,high-.228,front+.039,.24,.037,.045)
     box(cream,u,high-.42,front+.039,.24,.037,.045)
    }
    box(color,0,.553,front+.074,.343,.043,.216,.112)
    disc(copper,0,.823,front+.056,.126,.039)
    disc(cream,0,.823,front+.079,.107,.014)
    for(let j=-1;j<=1;j++)box(color,0,.823+j*.033,front+.09,.124,.012,.014)
   }
   if(C)for(let i=0;i<3;i++){
    const z0=-.763+i*.089
    panel(steel,.861,.391,z0,.033,.613,.047)
    for(let q of [0,1])panel(color,.859,.197+.347*q,z0,.042,.039,.054)
   }
   if(A)for(let i of [-1,1]){d.lampAt(i*.195,.432,front-.013);panel(color,i*.419,high-.072,front+.085,.399,.014,.147,.122)}
  }
  door(x,.094,front,.217,small?.295:.321,color)
  if(!small){
   for(let s of [-1,1]){
    const u=length*.5*s+x
    place(u,0,z,s*pi/2,()=>{
     pane(0,high*.58,.004,.39,.163,4,1,1)
     for(let i=0;i<3;i++)box(steel,0,.116+i*.043,.018,.342,.018,.043)
    })
    if(!B){
     pane(x+s*.455,.253,front,.357,.135,3,1,0)
     if(full)plant(x+s*.452,.295,front+.064,.365)
    }
   }
  }
  place(x,0,-.852,pi,()=>{
   pane(.04,.344,0,length-.22,.192,7,2,1)
   if(plus)for(let i of [-1,1])pane(i*.418,.678,0,.506,.143,5,1,2)
   // Return manifold, shutoff wheels and the filter service cabinets.
   for(let s of [-1,1]){
    const a=(length*.5-.044)*s
    tube(B?copper:color,a,high*.5+.032,.043,.021,high-.047)
    drum(steel,a,.21,.043,.029,.033)
    box(ink,a,.339,.031,.078,.026,.041)
    if(!small){
     panel(steel,.419*s,.143,.05,.228,.144,.078)
     for(let j=0;j<3;j++)box(ink,.419*s,.1+.033*j,.096,.177,.016,.015)
     if(plus){
      const u=.189*s,y=.51
      disc(silver,u,y,.041,.022,.08)
      add(red,ring,u,y,.092,.056,.056,.055)
      for(let i of [0,1])box(red,u,y,.095,.105,.008,.013,0,0,i*pi/2)
     }
    }
   }
   if(plus){
    box(color,0,.511,.031,1.434,.037,.037)
    for(let j of [-1,0,1])box(silver,.523*j,.511,.039,.031,.066,.057)
    if(full)d.extractor(0,.718,.016)
   }
  })
  // Clarifier gantry, radial scraper and effluent launder. The skimmer pivots
  // around the hub, never translates through the perimeter handrail.
  function basin(u,w,r,dir){
   const h=small?.246:plus?.33:.288
   shade(u,.063,w,r*3.22,r*3.22)
   drum('#73695b',u,.117,w,r+.011,.101)
   drum(B?'#cda985':'#b6c2bb',u,(h+.11)*.5,w,r,h-.11)
   drum(color,u,h-.067,w,r+.016,.041)
   drum(porcelain,u,h-.016,w,r+.009,.033)
   water(u,h+.002,w,r-.034,dir>0?'#338d8d':'#6fbec0')
   hoop(steel,u,h+.016,w,r-.017,.201)
   for(let j=0;j<10;j++){
    const a=j*pi*.2
    box(steel,u+r*Math.sin(a),h*.51+.058,w+r*Math.cos(a),.021,h-.129,.032,0,a)
   }
   if(plus){
    hoop(accent,u,h+.143,w,r-.008,.229)
    for(let j=0;j<14;j++)box(accent,u+(r-.008)*Math.cos(j*pi/7),h+.081,w+(r-.008)*Math.sin(j*pi/7),.012,.138,.012)
   }
   const skin=B?copper:steel
   motion((m,t)=>m.makeRotationY(dir*(.116*t+u*5)).setPosition(u,h,w),()=>{
    box(skin,0,.053,0,r*1.779,.038,.097)
    box(cream,0,.076,0,r*1.53,.01,.081)
    box(accent,r*.434,.021,0,r*.872,.038,.037)
    box('#ecf3cd',r*.48,.016,.026,r*.733,.011,.031)
    for(let j of [-1,1])rail(j*r*.449,.081,-.038,r*.67,3,accent)
    if(full)box(ink,-r*.721,.105,.014,.065,.079,.061)
   })
   drum(ink,u,h+.083,w,.079,.148)
   drum(silver,u,h+.175,w,.063,.067)
   drum(accent,u,h+.205,w,.081,.033)
   glow('#d8ffbc',u,h+.254,w,.036,.073,.038)
   for(let j=0;j<3;j++){
    const t=j*2.4,dx=.168*Math.cos(t),dz=.168*Math.sin(t)
    for(let a=0;a<4;a++)ball('#9ddbd1',u+dx+.034*Math.sin(a*2.4),h+.011,w+dz+.038*Math.cos(a*2.4),.012+a*.003,.007,.011)
   }
  }
  basin(-.433,.441,.384,1)
  if(!small)basin(.433,.441,.384,-1)
  else{
   box(steel,.422,.178,.416,.676,.229,.657)
   for(let j=0;j<4;j++){
    const u=.184+.158*j
    box('#458b7f',u,.303,.416,.122,.019,.581)
    for(let i=0;i<5;i++)ball('#97bc68',u,.336,.204+i*.109,.045,.058,.055)
   }
   rail(.427,.292,.742,.666,6,color)
  }
  for(let s of [-1,1]){
   const x=s*.541
   if(!B||!plus)flowPipe(d,x,.076,-.044,x,.335,.14,.043,silver)
   else flowPipe(d,x,.081,-.083,x,.377,.168,.042,copper)
   for(let j=0;j<2;j++)drum(color,x,.104+.154*j,!B||!plus?-.044:-.083,.053,.033)
  }
  if(plus){
   for(let j of [-1,1]){
    const x=j*.856
    tank(x,deck,-.073,.118,.422,silver,color)
    flowPipe(d,x,.478,-.073,x*.715,.569,-.112,.027,color)
    post(x,.774,.496)
   }
   // Service walks flank the pedestrian entrance.
   for(let j of [-1,1]){
    box(ink,j*.474,.157,-.023,.601,.042,.145)
    rail(.474*j,.179,.044,.572,6,accent)
   }
   for(let j=0;j<3;j++)box(silver,-.258,.153-j*.037,.087+j*.059,.139,.037,.096)
  }
  if(plus)worker(.412,.178,-.04,.061,true)
  if(full){
   if(A)for(let j of [-1,1])d.lampAt(j*.679,.516,-.192)
   if(C){d.turbine(-.247,high+.053,-.559);d.turbine(-.247,high+.053,-.305)}
   for(let j of [-1,1])for(let i=0;i<2;i++)flower(j*(.667+i*.136),deck,.862,.071,i+2)
  }
  return high+(B?.535:A?.466:.698)
 })
})()
