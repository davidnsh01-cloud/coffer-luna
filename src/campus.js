// Schoolyard and university quadrangle. Building masses and floor
// spacing live in fragment.js. This layer shares the production batches.
StreetLife.culture(8,d=>{
 const {v,l,A,B,C,u,features:{floors,top},h,box,panel,beam,ball,tube,disc,glow,detail,place,motion,flag,
  clock,ink,cream,wood,brick,sign,pane,bike,flower,pot,drain,person,bunting,hours}=d
 const trim=['#266451','#80372a','#156c87'][v],butter=B?'#ffe5ae':'#fff1d0',ochre='#d38b42'
 const face=-.34
 // Enclosed stairwell, rear clerestory and service entrance.
 place(0,0,-.955,Math.PI,()=>{
  box(trim,0,top*.5+.024,.013,.202,top-.019,.042)
  for(let i=0;i<floors;i++){
   const y=.06+i*(top-.06)/floors
   pane(0,y+(top-.06)/floors*.5,.038,.133,.281,2,2,2,ink)
   for(let n of [-3,-2,-1,1,2,3]){
    box(butter,n*.241,y+.078,.011,.186,.037,.043)
    box(trim,n*.241,y+.208,.01,.017,.183,.021)
   }
  }
  for(let s of [-1,1])drain(s*.837,top,.014,trim)
 })
 // A projecting entrance bay, a clock above it and a hall along the
 // side. Broad horizontal brick bands give the school its own silhouette.
 if(B)brick(0,top*.51,-.327,.412,top-.11,.081)
 else box(A?'#c4853f':'#f8d275',0,top*.51,-.327,.412,top-.11,.081)
 box(ink,0,.223,-.271,.286,.324,.044)
 d.sliding(0,.114,-.214,.27,.263,ink)
 for(const side of [-1,1]){
  box(butter,side*.193,top*.5+.024,face+.067,.052,top-.02,.081)
  box(butter,side*.146,.239,-.207,.018,.267,.037)
  drain(side*.858,top+.021,-.302,trim)
  for(let i=0;i<floors;i++){
   box(butter,side*.53,.059+i*(top-.06)/floors,face,.663,.036,.082)
   if(!B){
    const y=.069+i*(top-.06)/floors
    box(wood,side*.482,y+.041,face+.025,.44,.042,.062)
    for(let j=-2;j<=2;j++)ball(j%2?'#699242':'#b4c450',side*.482+j*.076,y+.079,face+.043,.046,.042,.047)
   }
  }
 }
 box(trim,0,.419,-.196,.543,.064,.243)
 box(cream,0,.404,-.073,.517,.014,.013)
 glow('#ffcd6c',0,.38,-.108,.282,.019,.023)
 for(let j=0;j<3;j++)box('#d5ba99',0,.076-j*.009,-.148+j*.055,.358,.052,.053)
 const dial=top-.194
 for(let n=1;n<floors-1;n++)pane(0,.05+(n+.5)*(top-.06)/floors,-.267,.262,.244,3,2,2,trim)
 if(l===4&&B){
  box(trim,0,dial,-.245,.346,.3,.082)
  sign('1864',0,dial,-.192,.278,.121,trim)
 }else{
  disc(butter,0,dial,-.251,.17,.038)
  clock(0,dial,-.222,.126)
 }
 const front=top+.018
 box(trim,0,front,-.3,.447,.052,.22)
 if(B){
  for(const s of [-1,1])beam(cream,0,front+.122,-.194,.24*s,front+.021,-.194,.038)
  if(l<4)box('#a15d38',0,front+.056,-.21,.214,.07,.05)
 }else{
  for(const j of [-1,0,1])box(A?'#367960':'#ee9044',j*.128,front+.052,-.295,.096,.053,.256)
 }
 if(l===1){
  // A music room fills the old strip of empty grass. Keep the sport
  // court, approach and both basket backboards entirely open.
  box(B?'#c96b48':cream,-.684,.28,-.136,.384,.436,.429)
  box(trim,-.684,.516,-.136,.443,.078,.498)
  box('#ebcc89',-.684,.565,-.122,.365,.034,.382)
  pane(-.684,.285,.078,.272,.253,3,2,1,trim)
  place(-.493,0,-.116,Math.PI*.5,()=>pane(0,.285,0,.308,.253,3,2,2,trim))
  pot(-.689,.065,.188,.076,1)
 }
 if(l===4&&!B)flag(-.68,top+.411,-.616,'#d33d2f',.208)
 else{
  tube('#4e4135',.848,.521,.65,.012,.907)
  flag(.846,.889,.651,trim,.139)
  ball(ochre,.848,.994,.65,.023)
 }
 if(l>1){
  for(let j=0;j<2;j++){
   motion((m,t,job,hour)=>{
    const a=hour!=null&&(hour<8||hour>18)?0:(.14+.17*Math.sin(.62*t+2*j))*.97*Math.sin(3.71*t+2.6*j)
    return m.makeRotationX(a).setPosition(.144+j*.128-.064,.372,.832)
   },()=>{
    box('#ab3829',0,-.223,0,.092,.018,.073)
    for(const s of [-1,1])box(ink,s*.039,-.111,0,.007,.225,.009)
   },'swing')
  }
 }
 detail(()=>{
  // Court fence and bags. The game below moves the net on contact.
  for(let i=1;i<=3;i++)box(trim,.635,.187,-.29+i*.206,.014,.236,.017)
  // Leave the approach between the path and the school hall open.
  for(let i=0;i<3;i++)box('#507971',.224+i*.145,.17,-.051,.009,.181,.018)
  for(let n=0;n<2;n++)box(trim,.369,.131+n*.117,-.051,.303,.011,.013)
  bike(-.595,.081,.804,-.02,trim)
  bike(-.619,.081,.711,.195,ochre)
  for(let k=0;k<3;k++){
   box(['#237283','#ec9d37','#c54635'][k],.885,.13,.076+k*.127,.103,.144,.108)
   box(cream,.885,.169,.138+k*.127,.061,.019,.012)
  }
  if(l>1)bunting(-.248,.547,-.099,.512,6,.052)
  for(let j=0;j<3;j++)flower(.857,.069,.81+j*.058,.059,j+u)
 })
 // Each possession ends in a catch. On the next play the two pupils
 // exchange roles and attack the other basket. Coordinates match the
 // painted court, rim and ground in streetBuilding().
 {
  let last,play
  function game(t){
   if(last===t)return play
   last=t
   const half=8.21,turn=Math.floor(t/half),side=turn%2?-1:1,p=t-half*turn
   const cx=.116,cz=.298,hoop=cx+.412*side
   const ease=(a,b)=>smooth(a,b,p)
   const span=(a,b,c,d)=>ease(a,b)-ease(c,d)
   const dribble=p<1.96?1-((p/.49)%1*2-1)**2:0
   const up=span(1.97,2.38,2.58,3.12)
   const jump=q=>q>0&&q<1?4*q*(1-q):0
   const cut=span(.14,1.91,3.23,4.62),cover=span(.54,1.785,2.28,3.46)
   const gather=span(2.45,3.42,3.99,4.81)
   const pass=span(4.48,4.83,5.11,5.41)
   const reply=span(5.91,6.26,6.56,7.01)
   const onBall=span(5.085,5.423,6.26,6.52)
   const h1=.084+.079*jump((p-2.116)/.564)
   const h2=.084+.04*jump((p-2.284)/.48)
   const shooter={
    x:cx+side*(-.25+.251*cut),z:cz-side*(.086-.046*cut),
    y:h1,heading:side*pi*.5-.106*cut-.28*span(4.39,5.41,6.5,7.66),
    stride:.259*(ease(.14,1.91)+ease(3.23,4.62)),
    step:span(.14,.42,1.6,1.91)+span(3.23,3.52,4.39,4.62),
    arm:1.45-.748*dribble+1.011*up-.72*span(2.96,3.25,4.65,5.41)+.45*reply,
    attention:.36*up+.262*onBall
   }
   const defender={
    x:cx+side*(.25-.099*cover+.089*gather),z:cz+side*(.086+.046*cover-.073*gather),
    y:h2,heading:-side*pi*.5+.236*span(.1,.75,7.14,8.17)-.117*cover-3.19*gather,
    stride:.126*(ease(.54,1.785)+ease(2.28,3.46))+.117*(ease(2.45,3.42)+ease(3.99,4.81)),
    step:span(.54,.79,1.45,1.785)+span(2.28,2.61,3.12,3.46)+span(3.99,4.19,4.61,4.81),
    arm:1.45-.791*span(.15,.52,2.61,3.59)+1.82*span(1.72,2.43,2.62,3.23)
     +.42*pass-.91*span(5.045,5.41,6.35,6.961),
    attention:.69*gather-.144*cover
   }
   // The ball leaves the hand at the apex of the jump. The rim guides
   // its descent into a short, lower rebound, followed by two passes.
   const hand=(a,r=.077)=>[a.x+r*Math.sin(a.heading),a.y+.131,a.z+r*Math.cos(a.heading)]
   const a=hand(shooter,.077-.019*up),b=hand(defender)
   a[1]+=.052*up-.11*dribble
   const arc=(x,y,u,h)=>[x[0]+(y[0]-x[0])*u,x[1]+(y[1]-x[1])*u+4*h*u*(1-u),x[2]+(y[2]-x[2])*u]
   const rim=[hoop,.322,cz],floor=[hoop-side*.014,.106,cz]
   let point
   if(p<2.4)point=a
   else if(p<3.153)point=arc([cx+side*.0587,.346,cz-side*.034],rim,(p-2.4)/.753,.175)
   else if(p<3.348)point=arc(rim,floor,(p-3.153)/.195,.008)
   else if(p<3.809)point=arc(floor,b,(p-3.348)/.461,.061)
   else if(p<4.824)point=b
   else if(p<5.438)point=arc(b,a,(p-4.824)/.614,.052)
   else if(p<6.278)point=a
   else if(p<6.666)point=arc(a,[cx,.106,cz],(p-6.278)/.388,.028)
   else if(p<7.127)point=arc([cx,.106,cz],b,(p-6.666)/.461,.043)
   else point=b
   play={point,side,shooter,defender,net:span(3.16,3.245,3.294,3.544)}
   return play
  }
  for(const s of [-1,1]){
   detail(()=>motion((m,t,j,h)=>{
    const f=(h==null||h>=7.75&&h<=18.2)&&game(t).side===s?play.net:0
    return m.makeScale(1+.12*f,1+.27*f,1+.12*f).setPosition(.116+s*.412,.321,.298)
   },()=>{
    for(let j=0;j<7;j++)beam('#fff2df',.038*Math.sin(j*.898),0,.037*Math.cos(j*.898),
     .029*Math.sin(j*.898+.27),-.056,.029*Math.cos(j*.898+.27),.0035)
   },'net'))
  }
  hours(7.75,18.2,()=>{
  for(const s of [-1,1]){
   const actor=t=>game(t).side===s?play.defender:play.shooter
   motion((m,t)=>{
    const a=actor(t)
    return m.makeRotationY(a.heading).setPosition(a.x,a.y,a.z)
   },()=>person(0,0,0,0,s<0?'#246ba1':'#e3742e',{
    size:s<0?.818:.839,hat:s<0?cream:null,hairdo:s<0?0:1,skin:s<0?'#edbd8e':'#b87951',
    stride:t=>actor(t).stride,step:t=>actor(t).step,ground:false,
    reach:(t,r)=>actor(t).arm+(r<0?.093:0),look:t=>-s*actor(t).attention
   }),'player')
   motion((m,t)=>m.makeTranslation(actor(t).x,.087,actor(t).z),()=>d.shade(0,0,0,.187,.136),'court shadow')
  }
  motion((m,t)=>m.makeRotationZ(-4.419*t).setPosition(...game(t).point),()=>{
   ball('#ee7529',0,0,0,.028)
   for(const a of [0,pi*.5])d.add('#78391d',shopTyre,0,0,0,.0263,.0263,.012,0,a,0)
  },'court')
  motion((m,t)=>{
   const [x,y,z]=game(t).point,r=.988-.73*y
   return m.makeScale(r,1,r).setPosition(x,.086,z)
  },()=>d.shade(0,0,0,.093,.085),'ball shadow')
 },'recess')
 }
 return Math.max(h,top+.304)
})

// The eye-level motif changes with the campus: paper lights and a curved
// bridge, a sandstone college with a coat of arms, or a public observatory.
StreetLife.culture(13,d=>{
 const {l,v,A,B,C,u,h,features:{top,floors},ink,cream,wood,steel,box,ball,panel,place,detail,tube,
  beam,disc,shade,sign,bike,clock,pane,person,flag,flower,post,pot,motion,drain,hours,glow,water,pi=Math.PI}=d
 const frame=['#73331e','#f9d7a2','#503429'][v],trim=['#146053','#303f60','#188383'][v]
 const gold='#f7b736',pitch=.417
 const wall=B?'#aa5238':cream
 // A deep entrance with lights, and a reading room in the centre.
 if(B){
  if(l<4){
   d.brick(0,top*.5+.195,-.202,.411,top-.266,.208)
   for(let n=1;n<floors-1;n++)d.arch(0,.102+n*pitch,-.093,.166,.291,2,trim)
   const y=top-.153
   clock(0,y,-.083,.116)
   box(frame,0,top+.048,-.201,.508,.049,.278)
   for(const s of [-1,1])beam(trim,0,top+.204,-.085,s*.276,top+.062,-.085,.051)
   box(frame,0,top+.108,-.116,.231,.068,.059)
  }else{
   clock(0,top+.37,-.036,.153)
   for(const s of [-1,1])box(trim,s*.059,top+.014,-.05,.079,.104,.044)
  }
  for(const s of [-1,1]){
   tube(frame,s*.217,.25,-.088,.032,.327)
   for(let j of [.105,.39])box(cream,s*.217,j,-.088,.09,.043,.091)
  }
  box(frame,0,.438,-.091,.577,.059,.201)
  sign('ALMA',0,.437,.016,.316,.061,trim,frame)
 }else{
  if(C){
   box(trim,0,.434,-.074,.597,.035,.318)
   for(const s of [-1,1])beam(ink,s*.229,.57,-.214,s*.229,.436,.062,.012)
   for(let n=1;n<floors;n++){
    box(wood,0,.24+n*pitch,-.202,.206,.303,.116)
    for(let j=-1;j<2;j++)box('#d19455',j*.06,.24+n*pitch,-.126,.025,.304,.039)
   }
   panel(trim,0,top+.047,-.201,.376,.15,.118)
   sign('NOVA',0,top+.048,-.142,.352,.108,trim,trim)
  }else{
   // Deep joints of the timber gallery, a pair of hanging lanterns.
   for(let s of [-1,1]){
    for(let n=0;n<floors;n++){
     const y=.13+pitch*n
     for(let j=0;j<6;j++)box(frame,s*(.278+.097*j),y,-.213,.016,.118,.029)
     for(let a of [-1,1])box(frame,s*.518,y+a*.06,-.213,.531,.021,.033)
     box('#c98947',s*.518,y+.066,-.202,.529,.011,.031)
    }
    box(frame,s*.285,.27,-.11,.046,.389,.06)
    for(const y of [.099,.394])box(trim,s*.285,y,-.11,.082,.042,.074)
    tube(frame,s*.192,.368,-.02,.011,.109)
    d.add('#f64b24',sphere,s*.192,.316,-.02,.033,.056,.033,0,0,0,d.bulb)
   }
   sign('MORI',0,.692,-.222,.353,.143,trim,gold)
  }
 }
 glow('#ffcc75',0,.388,-.086,.239,.017,.057)
 d.sliding(0,.073,-.103,.316,.316,ink)
 // The rear is often the first view on a curved road. Glazed stair,
 // window reveals and book stacks keep the silhouette useful from there.
 place(0,0,-.902,pi,()=>{
  for(let s of [-1,1]){
   drain(s*.797,top,.028,frame)
   for(let n=0;n<floors;n++){
    const y=.279+n*pitch
    pane(s*.461,y,.013,.49,.261,4,2,n%2?2:1,B?cream:frame)
    box(frame,s*.461,y-.154,.031,.567,.042,.077)
   }
  }
  box(trim,0,top*.5+.051,.027,.29,top-.04,.094)
  for(let i=0;i<floors;i++)pane(0,.241+i*pitch,.079,.214,.293,2,2,2,trim)
 })
 for(const side of [-1,1]){
  const x=.653*side,built=side<0?l>1:l>2
  const rows=built?(l===4&&side>0?floors:floors-1):floors
  const cap=.06+rows*pitch,face=built?.365:-.26
  if(B){
   for(let j=0;j<rows;j++){
    const y=.06+j*pitch
    box(frame,x,y+.397,face+.016,.449,.037,.059)
    for(let u of [-1,1])box(frame,x+.201*u,y+.177,face+.008,.032,.334,.036)
   }
   if(built)box(trim,x,cap+.006,face+.024,.487,.056,.105)
  }else if(built){
   drain(x+.189*side,cap,face+.048,frame)
   for(let j=0;j<rows;j++){
    const y=.06+j*pitch
    if(!C||j>1)box(trim,x,y+.098,face+.056,.421,.044,.081)
    if(A)for(let n=-2;n<=2;n++)box(frame,x+.079*n,y+.225,face+.067,.018,.273,.032)
   }
  }
  detail(()=>{
   for(let j=0;j<5;j++)flower(side*(.31+j*.112),.157,.902,.049,u+j)
   if(!built){
    post(side*.389,-.04,.44,frame)
    pot(side*.51,.065,.222,.067,side+2)
   }
   if(B||C)for(let a=0;a<3;a++)box(B?cream:trim,x,.102+a*.036,face+.048-a*.025,.362,.022,.091)
  })
 }
 if(A&&l>1){
  water(0,.095,.254,.318,'#389fa4')
  for(let j=0;j<6;j++){
   const s=j%2?1:-1,r=.211-j*.018
   motion((m,t)=>{
    const a=.337*t+j*2.39+.184*Math.sin(t*.91+j)
    return m.makeRotationY(pi/2+a*s+.156*Math.sin(t*5+j)).setPosition(r*Math.sin(a*s),.108,.254+r*Math.cos(a))
   },()=>{
    ball(j%3?'#f26427':'#ffe7bf',0,0,0,.016,.01,.036)
    ball('#ffe4ae',0,0,-.037,.011,.008,.011)
   },'koi')
  }
  for(let j=0;j<5;j++)tube('#99bf45',.192+(j%2)*.037,.112,.117+j*.046,.025,.007)
 }else if(B&&l>1){
  water(0,.15,.259,.197)
  for(let j=0;j<8;j++){
   const a=j*pi/4
   for(let n=0;n<4;n++){
    motion((m,t)=>{
     const f=(n*.25+t*1.71)%1,r=.086+f*.083
     return m.makeTranslation(r*Math.cos(a),.32+.104*f-.254*f*f,.259+r*Math.sin(a))
    },()=>ball(n%2?'#91e1ec':'#d6f6ff',0,0,0,.009,.018,.009),'jet')
   }
  }
 }else if(C){
  if(l<4){
   // Roof garden study table and an angled solar trellis.
   for(let j=0;j<4;j++){
    box(j%2?trim:'#216384',-.541+j*.158,top+.231,-.646,.15,.038,.369,.232)
    for(let s of [-1,1])box(frame,-.541+j*.158,top+.126-s*.026,-.646+s*.131,.025,.148-s*.048,.028)
   }
   for(let i=0;i<2;i++){
    const x=.411+i*.199
    box(wood,x,top+.113,-.66,.108,.09,.36)
    for(let n=0;n<3;n++)flower(x,top+.171,-.766+n*.101,.064,u+n)
   }
  }else{
   const x=.409,z=-.51
   motion((m,t,j,hour=0)=>{
    // The slit follows the night sky. Stow above the parapet by day.
    const a=Math.cos(hour*Math.PI/12),track=Math.sin(hour*Math.PI/12)
    return m.makeRotationY(1.41*track*smooth(-.3,.23,a)+.112*Math.sin(t*.076)).setPosition(x,top+.421,z)
   },()=>{
    d.add('#bbcbd4',siloDome,0,0,0,.312,.303,.312)
    box(ink,0,.119,.22,.141,.263,.11,-.55)
    for(const [t,r,h,c] of [[.29,.057,.349,ink],[.448,.075,.086,gold],[.501,.054,.026,'#163149']])
     d.drum(c,0,.028+t*.554,t*.832,r,h,.983)
   },'observatory')
  }
 }
 if(l===1)bike(-.31,.067,.155,-.68,trim)
 detail(()=>{
  for(const s of [-1,1]){
   const x=s*.158
   box(frame,x,.136,.859,.039,.146,.036)
   box(trim,x,.215,.86,.069,.03,.062)
   glow('#ffc567',x,.249,.86,.042,.044,.037)
   box(ink,x,.278,.86,.067,.016,.065)
  }
 })
 // Readers turn a page. A classmate with a bag stops at the path.
 hours(6.65,21.5,()=>{
  person(-.404,.081,.616,.138,trim,{seated:true,carry:'#be5739',hairdo:1,size:.916,look:t=>.157*Math.sin(.8*t)})
  person(.408,.081,.611,-.301,'#e37b34',{seated:true,carry:'#37587f',hairdo:2,size:.909})
  person(.209,.065,.709,-2.31,u===1?'#438069':'#824477',{size:.936,bag:wood,look:t=>.54*Math.sin(.776*t),gesture:t=>.567*Math.max(0,Math.cos(t))})
  for(let j=0;j<2;j++){
   motion((m,t)=>{
    const f=(t*.154+j*.611)%1
    return m.makeRotationZ(2.86*smooth(.1,.21,f)).setPosition(j?.382:-.392,.189,.689)
   },()=>box(cream,.02,.004,.004,.038,.008,.035,.21),'page')
  }
 })
 return Math.max(h,B&&l===4?top+1.216:h)
})
