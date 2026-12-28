// Small businesses share a threshold with the pedestrian network. The
// pavement and both seats at the café remain available to real residents.
StreetLife.culture(5,d=>{
 const {v,l,u,A,B,C,h,features:{top},box,tube,disc,glow,cream,ink,wood,place,panel,shade,beam,ball,
  sign,motion,fine,detail,flower,pot,hours,sliding,post,pool,condenser,drain,pi}=d
 const colour=['#134e4a','#7a3429','#285779'][v],accent=['#dc432a','#da7734','#29887c'][v]
 const brand=['SORA','BEAN','DELI'][v],cream2='#fbe6c2',line='#532818'
 sliding(0,.079,.634,.312,.458,wood,false)
 sign(brand,0,.757,.683,.543,.129,colour,B?cream:wood)
 for(let j of [-1,1]){
  const x=j*.43
  // Lit pastry cabinet with shelves seen through the same glass as a shop.
  for(let t=0;t<2;t++){
   const y=.199+t*.181
   box(wood,x,y,.608,.392,.019,.058)
   glow('#ffc262',x,y-.014,.613,.345,.01,.025)
   for(let n=-2;n<=2;n++){
    const x1=x+n*.072
    if(t===0){
     ball(B?'#df9142':n%2?'#b55233':'#ead19b',x1,y+.043,.615,.03,.027,.019)
     if(B)detail(()=>ball(cream,x1,y+.06,.625,.014,.007,.009))
    }else{
     box([accent,cream,u===1?'#c69354':'#53af98'][(n+u+2)%3],x1,y+.052,.609,.043,.082,.035)
     box(cream,x1,y+.041,.629,.037,.019,.009)
    }
   }
  }
  drain(j*.797,top,-.714,ink)
  if(l>1){
   // The vertical lanterns keep a pictogram on the side facing the road.
   disc('#ffcd6a',j*.72,.96,.831,.061,.015)
   disc(colour,j*.72,.96,.841,.046,.009)
   tube(cream,j*.72,.961,.855,.029,.039)
   for(let n=0;n<3;n++)glow('#ffdf9c',j*.72,.799+n*.031,.839,.076-n*.009,.012,.013)
  }
  // Glazed ground floor, contrasting jambs and a long window bench.
  box(wood,j*.79,.205,-.095,.069,.044,1.054)
  for(let n=0;n<4;n++){
   const z=-.515+n*.25
   box(colour,j*.826,.145,z,.086,.171,.137)
   box(cream,j*.848,.239,z,.118,.019,.161)
  }
  if(A||C){
   const x=j*.812
   for(let n=0;n<6;n++)box(A?wood:colour,x,.48,.511-n*.041,.047,.438,.023)
  }
  // The cushions line up with the four resident seats in cafePoint.
  // Tables, feet, dishes and pot rims use physical metres.
  const {mx,my}=d.metric,base=.051
  const width=.253/mx+.743
  place(j*.4805,base,.77,0,()=>{
   d.solid('banquette',0,.228,0,width,.456,.514)
   box(wood,0,.382,0,width,.086,.507)
   box(colour,0,.624,-.249,width,.512,.087,-.103)
   box(wood,0,.901,-.283,width+.024,.042,.087)
   for(const side of [-1,1]){
    const x=side*(width/2-.234)
    box(ink,x,.175,0,.076,.35,.398)
   }
   box(cream,0,.444,0,width-.041,.068,.457)
  },mx,my)
  for(const arm of [-1,1]){
   const x=j*(.4805+arm*.1265)
   place(x,base,.77+.696*mx,0,()=>{
    const width=Math.min(.991,.24/mx)
    d.solid('table',0,.376,0,width,.752,.621)
    tube(ink,0,.358,0,.052,.71)
    tube(ink,0,.019,0,.196,.038)
    box(wood,0,.728,0,width,.048,.621)
    detail(()=>{
     tube(cream,-.178,.764,.028,.108,.021)
     tube(j>0?cream:'#cc793f',-.178,.818,.028,.051,.094)
     tube('#643518',-.178,.866,.028,.041,.004)
     tube(cream,.135,.765,0,.149,.024)
     ball(arm===1?'#dc8744':'#d6a25f',.143,.819,.008,.12,.057,.082)
     for(let i=-1;i<=1;i++)ball(i?'#c83429':accent,.161+i*.039,.871,0,.019,.02,.02)
    })
   },mx,my)
  }
  detail(()=>{
   for(let n=0;n<4;n++)flower(j*.857,.246,-.51+n*.249,.062,n+u)
  })
 }
 pool(0,.069,.771,1.569,.473)
 if(A){
  for(let j=0;j<6;j++){
   const x=-.635+j*.254
   box('#a42d24',x,.548,.847,.227,.091,.023)
   box(cream,x,.546,.863,.017,.057,.012)
   box(cream,x,.557,.863,.091,.014,.012)
  }
 }else if(B){
  for(let j=-5;j<=5;j++){
   const x=j*.14
   disc(j%2?cream:'#ee9b46',x,.581,.839,.071,.018)
  }
  if(l===1)for(let j=0;j<5;j++)box('#97432f',0,.964+j*.017,-.605+j*.088,1.691,.025,.04,-.26)
 }else{
  for(let j=-5;j<=5;j++){
   const x=.137*j
   box('#126c68',x,.565,.845,.127,.061,.018)
   ball(cream,x,.559,.857,.018,.017,.013)
  }
 }
 if(l===1){
  if(B){
   for(let j=-7;j<=7;j++)for(let s of [-1,1])
    box('#d36b3e',j*.109,top+.239,-.12+s*.35,.021,.027,.752,s*.256)
   box('#893621',0,top+.335,-.12,1.762,.053,.087)
   box(line,-.488,top+.305,-.38,.139,.324,.136)
   box(cream,-.488,top+.467,-.38,.177,.049,.164)
   box(ink,-.488,top+.496,-.38,.089,.019,.089)
  }else if(A){
   for(let j of [-1,1])box(colour,0,top+.191,-.116+j*.595,1.605,.056,.057)
   box('#633724',-.241,top+.217,-.16,.701,.086,.346)
   for(let n=0;n<7;n++)flower(-.484+.081*n,top+.265,-.204+.076*(n%2),.08,u+n)
   box(cream,.409,top+.219,-.437,.286,.176,.293)
   tube(ink,.409,top+.318,-.438,.119,.041)
   for(let n=-2;n<=2;n++)box('#a4ada7',.408+n*.041,top+.343,-.438,.017,.016,.154)
  }else{
   for(let x of [-.418,0,.418]){
    box('#80bdbc',x,top+.215,-.225,.013,.011,.797,.094)
    for(let j=0;j<4;j++)box('#80bdbc',x,top+.245-j*.018,-.541+j*.195,.375,.012,.008)
   }
   box(colour,0,top+.177,.407,1.418,.113,.21)
   for(let n=0;n<10;n++)flower(-.621+n*.139,top+.233,.406,.074,n+u)
  }
  // One-storey shopfront. A bracket sign reads from both directions.
  beam(ink,-.707,.763,.534,-.707,.763,.947,.022)
  tube(ink,-.708,.845,.895,.012,.195)
  disc(cream,-.704,.967,.881,.131,.048)
  disc(colour,-.704,.967,.913,.111,.038)
  d.hoop(cream,-.646,.961,.942,.03,.041,0)
  box(cream,-.712,.965,.94,.106,.067,.021)
  box(cream,-.71,.913,.939,.141,.012,.017)
  for(let n=-1;n<=1;n++)box('#edab64',-.71+n*.028,1.024,.942,.011,.036,.014,0,0,-.21)
 }else{
  if(l!==4)for(let n=-4;n<=4;n++)flower(n*.154,top+(l===3?.138:.291),.51,.058,u+n+4)
  for(let s of [-1,1])for(let n=0;n<4;n++){
   const z=-.473+n*.24
   box(wood,s*.794,.782+(top-.777)*.51,z,.036,.026,.206)
  }
  if(l===3){
   hours(8,21.2,()=>{
    d.person(-.38,top+.19,.189,pi,'#f9be59',{seated:true,size:.93,hairdo:2,look:t=>Math.sin(.4*t)*.31})
    d.person(.38,top+.19,-.394,0,colour,{seated:true,size:.94,carry:cream,look:t=>-.042+.312*Math.cos(.63*t)})
   })
  }
 }
 if(l===4){
  for(let j=0;j<5;j++){
   const x=-.57+j*.217
   ball('#ffda97',x,top+1.069,.264,.016)
  }
  if(B)for(let j=0;j<12;j++)box('#c27048',-.668+j*.095,top+.369,.109,.018,.018,.731,.64)
 }
 place(0,0,-.806,pi,()=>{
  box(ink,.386,.319,.046,.026,.503,.025)
  box(cream,.41,.456,.042,.311,.173,.016)
  d.pane(.405,.456,.053,.25,.128,2,1,1,ink)
  if(l>=2){
   d.pane(.356,1.103,.013,.487,.343,3,2,1,colour)
   if(l>=3)d.pane(0,top-.172,.017,1.267,.165,6,1,2,wood)
  }
 })
 // Wind-chime in the entrance. The rear exhaust runs only during service.
 tube(ink,.253,.492,.813,.006,.165)
 motion((m,t)=>m.makeRotationZ(.176*Math.sin(2.875*t)*Math.sin(.63*t)).setPosition(.253,.413,.813),()=>{
  ball(accent,0,-.031,0,.027,.037,.027)
  box(cream,0,-.092,0,.027,.064,.006)
 },'chime')
 if(l>=2)for(let x of [.1,.46]){
  motion((m,t,j,hour=12)=>m.makeRotationZ(hour<6||hour>22?0:t*4.4).setPosition(x,1.061,-.979),()=>{
   for(let n=0;n<3;n++)box('#9cacaa',0,0,0,.186,.017,.011,0,0,n*pi/3)
   disc(ink,0,0,0,.027,.019)
  },'vent')
 }
 return Math.max(h,B&&l===1?top+.497:h)
})

// A neighbourhood grocer, a market hall and a solar supermarket.
// Street furniture stays within the plot so the parking apron can be on
// either side without changing the pedestrian or vehicle entrance.
StreetLife.culture(11,d=>{
 const {l,v,u,h,A,B,C,features:{top,w,door},ink,wood,cream,detail,box,shade,disc,beam,ball,tube,panel,glow,pool,
  place,motion,pot,person,hours,drain,sign,flower,pi,sliding}=d
 const colour=['#195357','#3d5939','#265569'][v],accent=['#d34332','#bc5d39','#1d9487'][v],gold='#f4ad35'
 const coral='#ce4430',leaf='#548030'
 const brand=['MOMO','PERA','SOL'][v]
 sliding(door,.122,.311,.297,top-.139,colour)
 // Fascia, animated entrance, protective impact rails, lane lights.
 const sx=B?-.354:C&&l>2?-.344:-.349
 sign(brand,sx,top+.029,.353,.31,.103,colour,colour)
 if(C||A){
  for(let s of [-1,1]){
   box(cream,s*(w+.031),top+.032,-.25,.042,.034,1.15)
   box(accent,s*(w+.048),top+.069,-.25,.022,.039,1.149)
  }
 }
 for(let s of [-1,1]){
  const x=w*s
  drain(x,top,-.779,ink)
  box(colour,x,.109,.31,.093,.109,.112)
  glow('#ffdfa7',x,.558,.338,.032,.072,.038)
  const t=s<0?-w:door+.161,f=s<0?door-.161:w
  if(f-t>.24){
   for(let i of [-1,1]){
    const cx=(t+f)/2
    box(cream,cx,.307+i*.108,.319,f-t-.07,.015,.019)
    for(let j=-1;j<=1;j++)box([gold,leaf,coral][j+1],cx+(f-t)*.196*j,.152+i*.006,.332,.041,.019,.016)
   }
  }
 }
 // Non-public loading entrance. Grille, two ventilated cold rooms and
 // utility trunking on the back work at street height from the other side.
 place(0,0,-.808,pi,()=>{
  box(ink,-.316,.297,.017,.381,.49,.041)
  for(let n=0;n<7;n++)box('#768885',-.316,.113+n*.062,.044,.327,.057,.031)
  glow('#ffdc89',-.316,.563,.051,.222,.016,.046)
  for(let n=0;n<2;n++)d.condenser(.09+n*.25,.296,.055,.241)
  box(colour,.217,.433,.021,.538,.038,.091)
  if(B&&l>2){
   const y=top+(l===4?.441:.353)
   for(let s of [-1,1])d.pane(.331*s,y,.01,.332,.293,2,2,1,wood)
  }
 })
 function basket(x,y,z,c){
  // Small produce, separate timber boards and legs sized independently
  // of the storefront. Feet penetrate the paving by 15 mm.
  const {mx:X,my:Y}=d.metric
  const board=(c,u,v,t,w,h,l)=>box(c,x+u*X,y+v*Y,z+t*X,w*X,h*Y,l*X)
  board('#825437',0,.45,0,1.095,.088,.647)
  board('#70452d',0,.633,0,1.14,.064,.672)
  for(const a of [-1,1]){
   for(const j of [-1,1])board(wood,.50*a,.325,.266*j,.083,.68,.082)
   board('#90603a',.534*a,.711,0,.047,.18,.674)
   for(let i=0;i<2;i++)board(i?'#bd824b':'#a37043',0,.656+.083*i,a*.314,1.14,.075,.042)
   board('#c9985a',0,.79,.312*a,1.158,.029,.048)
  }
  board(cream,0,.70,.347,.22,.121,.019)
  for(let j=0;j<3;j++)board(wood,(j-1)*.048,.702,.36,.016,.052,.009)
  d.fine(()=>{
   for(let j=0;j<3;j++)for(let n=0;n<6;n++){
    const u=(n-2.5)*.157+((j%2)-.5)*.037,v=(j-1)*.169
    const r=.071+.008*Math.sin(n*1.73+j*3.05)
    ball((j*7+n)%5?c:c===coral?'#b63122':c===leaf?'#9eae44':'#e79228',
     x+u*X,y+(.657+r)*Y,z+v*X,r*X,r*Y,r*X)
    if((n+j)%3===0)board('#45713e',u+.007,.653+2*r,v,.044,.018,.027)
   }
  })
 }
 if(A){
  // A shelf of returned bottles and a lattice screen for the coolers.
  const cap=top+.123
  for(let n=0;n<9;n++)box('#b26c41',-.44+n*.111,cap+.104,.227,.023,.192,.046)
  box(wood,.002,cap+.216,.232,.953,.03,.055)
  if(l<3){
   box('#f3d3a5',-.194,cap+.072,-.419,.453,.141,.447)
   tube(ink,-.194,cap+.161,-.419,.159,.041)
   motion((m,t)=>m.makeRotationY(t*3.9).setPosition(-.194,cap+.191,-.419),()=>{
    for(let j=0;j<3;j++)box('#92adad',0,0,0,.259,.018,.039,0,j*pi/3)
   },'fan')
   box('#6f8679',.274,cap+.062,-.263,.291,.113,.628)
   for(let n=-2;n<=2;n++)box(ink,.268,cap+.131,-.28+.094*n,.243,.022,.031)
  }else{
   box(cream,.422,cap+.061,-.149,.341,.122,.332)
   for(let k=0;k<3;k++)box('#345785',.314+k*.112,cap+.147,-.145,.095,.018,.32,.109)
  }
  if(l<4){
   for(let j=0;j<3;j++)basket(-.396,j===2?.055:.0645,.442+j*.11,[coral,'#83ae44',gold][j])
   box(ink,-.539,.219,.506,.034,.309,.032)
   sign('BIO',-.535,.369,.521,.186,.072,colour)
  }
  if(l<2){
   basket(.363,.0645,.499,leaf)
   basket(.367,.055,.675,'#c88f33')
  }
  if(l>2){
   for(let j=-2;j<=2;j++)glow('#ffb765',.59+j*.041,.324,.601,.013,.013,.014)
   if(l>3){
    for(let j=-3;j<=3;j++)flower(-.341+j*.093,cap+.024,-.068,.064,j+4)
    for(let j=0;j<3;j++)box(colour,-.341,cap+.096+j*.048,.031,.714,.031,.023)
   }
  }
 }else if(B){
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)basket(-.409+i*.214,j?.055:.0645,.492+j*.177,[coral,leaf,gold,'#e08446'][i*2+j])
  if(l===1){
   d.canopy(-.164,top-.092,.326,.817,.266,colour,cream,.117,91)
   pot(.626,.062,.461,.115,2)
  }
  if(l<=2){
   const z=-.463,y=top+.273
   box(wallTone(),-.682,y,z,.137,.529,.146)
   box(cream,-.682,y+.291,z,.178,.062,.187)
   tube(accent,-.682,y+.341,z,.041,.1)
   for(let j=-3;j<=3;j++)box(wood,j*.191,top+.121,.351,.021,.089,.039)
  }
  function wallTone(){return u===2?'#986754':'#c6704a'}
  if(l>2)for(let sign of [-1,1]){
   const y=top+(l===4?.443:.373)
   for(let n=-1;n<=1;n++)box(wood,sign*.718,y,-.253+n*.124,.015,.281,.023)
   for(let n of [-1,1])ball(leaf,.326*sign+n*.135,y-.124,.365,.068,.079,.059)
  }
 }else{
  if(l<3){
   const y=top+.168
   for(let i=0;i<4;i++){
    const x=-.491+i*.332
    box('#284b6f',x,y+.083,-.327,.301,.041,.741,.18)
    box('#79a4b0',x,y+.11,-.327,.012,.014,.721,.18)
    for(let j=-2;j<=2;j++)box('#79a4b0',x,y+.11-j*.024,-.324+j*.135,.305,.007,.008)
    for(let j of [-1,1])box(ink,x,y+.037-j*.019,-.32+j*.219,.091,.072-j*.035,.039)
   }
   box(accent,0,y+.035,.271,1.212,.072,.149)
   for(let j=-4;j<=4;j++)ball(j%2?'#609042':'#9dc133',j*.131,y+.123,.258,.093,.089,.072)
   if(l===1)for(let j=0;j<2;j++)basket((-2.956+1.18*j)*d.metric.mx,.0645,.536,[leaf,coral][j])
  }
  if(l>2){
   sign('MARKET',.251,top+.178,.392,.467,.102,colour)
   for(let n=0;n<5;n++)box(wood,-.696+n*.092,top+.147,.35,.027,.148,.053)
  }
  if(l>=2){
   glow('#ffcd8b',-.508,.463,.427,.206,.016,.044)
   shade(.463,.061,.685,.791,.41)
  }
 }
 for(let s of [-1,1]){
  const x=s*(A&&l>3?.91:.886)
  if(s===-1&&A&&l>3)continue
  tube(ink,x,.144,.829,.025,.184)
  tube('#ecac50',x,.196,.829,.028,.041)
  disc(cream,x,.2,.848,.01,.011)
 }
 // Delivery checklist. The clerk checks one shelf, marks the stock sheet
 // and turns to the next. Customers approach along the cleared centre aisle.
 hours(7.35,20.3,()=>{
  const x=A?(l===4?.523:-.431):B?-.37:-.282,z=C?.803:B?.854:.872
  const head=t=>{const a=(t+u*2.73)%19;return .63*(smooth(1,2,a)-smooth(5.6,6.5,a))-.51*(smooth(10,10.9,a)-smooth(15,16.6,a))}
  const mark=t=>.472*(.5+.5*Math.sin(t*6))*smooth(.11,.86,Math.sin(t*.731))
  if(A&&l>3)person(x,.056,z,pi,colour,{size:.994,hat:accent,work:true,greet:-.826,apron:accent,look:head,gesture:mark})
  else person(x,.056,z,A?pi-.477:B?pi-.65:-2.413,cream,{hat:colour,hairdo:2,size:.932,work:true,apron:colour,
    greet:x<0?-.76:.82,nod:t=>.201*(.56+Math.cos(t*.804)),bag:accent,look:head,gesture:mark,carry:accent})
  if(C&&l>1)person(.564,.107,.706,.52,'#31928c',{seated:true,look:t=>.56*Math.sin(t*.59),carry:gold})
 },'stock')
 return Math.max(h,A?top+.395:B?top+.674:l<3?top+.429:h)
})
