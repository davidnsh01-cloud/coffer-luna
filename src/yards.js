// Farm buildings retain the production field polygon and the crop meshes.
// The worker remains between the planted beds, behind the real front gate.
StreetLife.culture(2,d=>{
 const {h,l,A,B,C,u,features:{top},wood,ink,cream,pi,box,panel,ball,tube,disc,detail,glow,place,shade,motion,
  flower,beam,person,hours,sign,pot}=d
 const ochre='#eeac38',red='#ae4031',spruce='#2d5f51',iron='#465964'
 const stain=A?red:B?'#775038':spruce
 const bin='#9c6033'
 function stack(x,y,z,w=.204){
  box(bin,x,y+.069,z,w,.141,w*.931)
  for(let j of [-1,1])box(wood,x+j*w*.43,y+.074,z,.023,.139,w)
  for(let n of [-1,1])box('#d0965b',x,y+.078+n*.04,z+w*.481,w*.939,.034,.011)
  for(let j=0;j<4;j++)ball(j%2?'#ffc356':'#e66539',x+w*(j%2-.5)*.379,y+.161,z+w*(j<2?.2:-.2),.041)
 }
 if(A){
  const x=-.224,peak=.016+.745*(top+.507),cy=.016+.745*(.592+.163*l)
  for(let n=0;n<5;n++)box(bin,x,.18+n*.091,-.898,1.127,.018,.041)
  place(x,0,-.89,pi,()=>{
   for(const s of [-1,1]){
    box(cream,s*.512,.27,.022,.047,.418,.046)
    d.pane(s*.338,.296,.017,.124,.177,2,2,1,cream)
   }
   box('#983d2d',0,.271,.027,.357,.411,.039)
   for(const s of [-1,1])beam(cream,-s*.166,.094,.053,s*.166,.45,.053,.025)
  })
  // Split hayloft, cupola with a wind vane and enclosed corn elevator.
  if(l===1){
   box(cream,x,peak-.192,.01,.207,.152,.044)
   box(ink,x,peak-.192,.04,.174,.12,.018)
   for(let j=-1;j<=1;j++)box(cream,x+.044*j,peak-.192,.054,.021,.122,.016)
   box(red,x,peak+.056,-.354,.268,.178,.243)
   d.pane(x,peak+.089,-.226,.163,.07,3,1,2,cream)
   d.hipped(x,peak+.146,-.354,.357,.331,.11,iron)
  }else for(let s of [-1,1]){
   for(let i=0;i<4;i++)box(cream,x+s*.238,peak-.264+i*.042,.012,.067,.011,.021)
  }
  for(let j=0;j<9;j++){
   const a=j*2*pi/9
   tube('#c8c9c1',.691+.245*Math.cos(a),cy*.5+.047,-.55+.232*Math.sin(a),.009,cy-.061)
  }
  if(l<=2){
   d.ladder(.679,.102,-.302,cy-.043,.113,iron)
   for(let j=0;j<2;j++)stack(-.687+.191*j,.052,.081,.161)
  }
  for(let j=0;j<3;j++)box('#ebd692',.418,.153,-.008,.176,.015,.034,0,0,.065*j)
  d.drum(iron,.478,cy+.085,-.564,.037,.337,0,pi*.5)
  tube(iron,.327,.352+cy*.068,-.562,.046,cy+.081)
  box(iron,.343,cy+.093,-.57,.11,.107,.128)
  detail(()=>{
   for(const s of [-1,1]){
    tube(wood,.564+s*.101,.209,.089,.017,.349)
    ball('#ecb344',.566+s*.101,.405,.089,.029)
   }
   for(let n=0;n<5;n++)box('#db924c',.571,.155+n*.044,.099,.215,.014,.023)
  })
 }else if(B){
  const e=[0,.68,1.007,1.11,1.17][l]
  place(0,0,-.44,.127,()=>{
   for(let j of [-1,1]){
    d.drain(j*.538-.044,e+.056,.404,'#865637')
    box(bin,j*.52-.044,e-.072,.447,.044,.157,.058)
   }
   place(-.054,0,-.416,pi,()=>{
    for(let j of [-1,1]){
     d.pane(.244*j,.379,.012,.217,.247,2,2,1,bin)
     box(cream,.244*j,.234,.031,.297,.04,.078)
     if(l>1)d.pane(.244*j,e-.181,.017,.215,.217,2,2,2,spruce)
    }
   })
   // A dry-stone lean-to and tools under the kitchen eaves.
   for(let n=0;n<4;n++)for(let j=0;j<3;j++){
    if(n>1&&j===1)continue
    box(j%2?'#b08e6d':'#d2ad82',-.865+j*.122+(n%2)*.017,.158+n*.078,.408,.093,.047,.019)
   }
   for(let s of [-1,1]){
    box(wood,-.373+s*.066,.511,.472,.017,.162,.048)
    box('#e8bd7d',-.373+s*.066,.466,.502,.044,.048,.011)
   }
   d.pane(.449,.46,.204,.032,.264,1,2,2,wood)
   if(l>1)for(let s of [-1,1])box(spruce,s*.139+.187,e-.197,.431,.039,.247,.016)
  })
  if(l<3){
   // Even the first farm has a little orchard, stacked produce and a barrel.
   if(l===1){
    tube(bin,.697,.349,-.522,.048,.593)
    for(let n=0;n<8;n++){
     const x=.676+.13*Math.cos(n*2.43),z=-.529+.119*Math.sin(n*2.43),y=.575+.043*n
     ball(n%2?'#607d2e':'#83963a',x,y,z,.161,.148,.151)
     ball(n%2?'#e44e24':'#feb840',x+.033,y-.043,z+.141,.042)
    }
   }
   for(let j=0;j<2;j++)stack(.347+.238*j,.061,.027)
   d.pot(.787,.056,.035,.067)
  }
  for(let n=0;n<3;n++)tube('#ad5e2a',-.867,.137+n*.063,.062,.081,.058)
 }else{
  const x=-.264,e=top+.06
  for(let s of [-1,1]){
   for(let i=0;i<4;i++){
    const z=-.811+i*.223
    tube(leafTone(),x+s*.293,.254+top*.293,z,.011,top*.512)
    for(let j=0;j<3;j++){
     ball(j%2?'#91b644':'#64a54a',x+s*.293+(j%2?.037:-.036),.22+top*(.203+j*.162),z,.048,.032,.041)
     ball('#ee892a',x+s*.289,.21+top*(.194+j*.143),z+.023,.024)
    }
   }
   box(cream,x+s*.298,e-.033,-.433,.017,.029,.857)
   glow('#ffce75',x+s*.298,e-.054,-.433,.016,.014,.831)
   tube(wood,x+s*.477,.178,.051,.041,.224)
  }
  function leafTone(){return u?'#34824d':'#4e942d'}
  // A pitched roof vent opens towards midday.
  box(spruce,x,e+.388,-.519,.035,.042,.389)
  motion((m,t,j,hour=13)=>{
   const f=smooth(7,10,hour)-smooth(16,19,hour)
   return m.makeRotationZ(.56-.394*f).setPosition(x,e+.397,-.467)
  },()=>{
   box(spruce,-.012,.039,0,.027,.029,.326)
   box(spruce,-.244,.039,0,.023,.029,.326)
   for(const s of [-1,1])box(spruce,-.131,.04,.142*s,.253,.033,.019)
   d.add('#e0f4ec',greenhousePane,-.133,.041,0,.224,.273,1,-pi/2,0,0,greenhouseMat)
  },'roof vent')
  if(l<3){
   tube(spruce,.548,.284,-.535,.157,.413)
   for(let y of [.113,.253,.463])tube(iron,.548,y,-.535,.168,.024)
   tube('#91c8b5',.548,.499,-.535,.142,.023)
  }
  for(let x of [.377,.781])box(wood,x,.266,-.411,.034,.42,.041)
 }
 // A pump stands at the head of the beds. Each pass serves the next row;
 // the can tilts and pours only when the worker is facing the plants.
 tube('#356060',.149,.207,.124,.023,.274)
 beam(iron,.15,.337,.123,.046,.337,.119,.022)
 tube(iron,.046,.315,.119,.015,.051)
 box(ink,.154,.353,.149,.015,.021,.085)
 for(let side of [-1,1]){
  const x=side*.206
  for(let j of [-1,1])box(wood,x+.026*j,.223,.912,.01,.183,.012)
  box(cream,x,.289,.935,.091,.059,.014)
  ball(side<0?'#689042':A?ochre:'#ba4e27',x,.289,.945,.022,.019,.009)
 }
 // The three actual thresholds have different axes. All of them lead
 // to the strip between the front wall, the pump and the first raised bed.
 const angle=B?.127:0,dx=A?-.224:B?-.184*Math.cos(angle)+.454*Math.sin(angle):-.264
 const dz=A?.047:B?-.44+.184*Math.sin(angle)+.454*Math.cos(angle):.021
 const tx=dx+.099*Math.sin(angle),tz=dz+.099*Math.cos(angle)
 const pumpX=-.031,pumpZ=.144,across=Math.hypot(pumpX-tx,pumpZ-tz)
 const toPump=Math.atan2(pumpX-tx,pumpZ-tz)
 let last,actions
 function shift(t){
  if(last===t)return actions
  last=t
  const day=Math.floor(t/72),s=t-72*day
  const job=s<23?0:s<49?1:2,p=s-[0,23,49][job]
  const plot=((job+day*3)%8+8)%8,sign=plot%2?1:-1
  const first=.289+.172*((plot+1)%3),second=.289+.172*(plot%2+2)
  const go=(a,b)=>smooth(a,b,p)
  const span=(a,b,c,d)=>go(a,b)-go(c,d)
  const out=span(.72,1.962,16.32,17.67)
  const step=span(2.08,3.08,14.91,15.93)
  const row=span(5.218,7.361,12.26,14.28)
  const next=span(9.38,10.471,12.26,14.28)
  const turn=span(7.19,7.809,9.154,9.619)-span(10.159,10.71,11.916,12.579)
  const along=-.191+.29*out
  const x=dx+Math.sin(angle)*along+(pumpX-tx)*step-pumpX*row
  const z=dz+Math.cos(angle)*along+(pumpZ-tz)*step+(first-pumpZ)*row+(second-first)*next
  const pour=span(7.832,8.123,8.973,9.28)+span(10.73,11.013,11.74,12.047)
  const refill=span(3.264,3.557,4.65,4.927)
  const face=angle+(toPump-angle)*go(1.738,2.315)+(pi*.5-toPump)*go(2.751,3.284)
   -pi*.5*go(4.906,5.47)+sign*pi*.5*turn-sign*pi*go(12.057,12.645)
   +pi*.5*go(14.155,14.947)+(angle-pi*.5)*go(15.719,16.488)+sign*pi*go(19.4,21.6)
  const stride=.29*(go(.72,1.962)+go(16.32,17.67))+across*(go(2.08,3.08)+go(14.91,15.93))+
   (first-pumpZ)*go(5.218,7.361)+(second-first)*go(9.38,10.471)+(second-pumpZ)*go(12.26,14.28)
  const pace=span(.72,.92,2.914,3.08)+span(5.218,5.42,7.067,7.361)+span(9.38,9.57,10.27,10.471)
   +span(12.26,12.52,14.054,14.28)+span(14.91,15.1,15.79,15.93)+span(16.32,16.5,17.49,17.67)
  const door=span(.169,.927,1.895,2.63)+span(15.49,16.285,17.597,18.363)
  actions={x,z,y:B?.087+.033*(1-step):.09,face,pour,refill,door,stride,pace,p,job}
  return actions
 }
 // The garden hand and visitors use the same leaves.
 const {mx:X,my:Y}=d.metric
 const rush=(j,t,h)=>h!=null&&(h<6.18||h>19.62)?0:shift(t).door
 if(A){
  // The equipment barn keeps clearance for carts. Both grips, including
  // the one reached from indoors, share the same human datum.
  const sill=.071,height=.745*(.394+l*.062)-.006,span=.516,move=.165,grip=.139*X
  d.threshold(dx,sill,.043,.196,6,[0,grip,1.01*Y,.036,0,0,move],
   {width:span/X,height:height/Y,grip:1.01,kind:'barn',span,run:move})
  for(const s of [-1,1]){
   motion((m,t,j,h,away,entry=0)=>m.makeTranslation(dx+s*(.129+move*Math.max(smooth(0,1,entry),rush(j,t,h))),sill+height*.5,.043),()=>{
    box(red,0,0,0,.257,height,.033)
    for(let j=-2;j<=2;j++)box('#842e21',j*.049,0,.018,.006,height,.006)
    for(const n of [-1,1])beam(cream,-.115,n*(height/2-.016),.025,.115,-n*(height/2-.016),.025,.022)
    box(cream,-s*.12,0,.03,.013,height,.022)
    for(const a of [-1,1]){
     const gx=s*(grip-.129),gy=1.01*Y-height/2
     box(ink,gx,gy,a*.036,.039*X,.31*Y,.035*X)
     for(const q of [-1,1])box(iron,gx,gy+.132*Y*q,a*.025,.044*X,.034*Y,.024)
    }
   },'farm door',true)
  }
 }else if(B){
  place(0,0,-.44,.127,()=>StreetEntry.swing(d,-.184,.111,.454,.248,.491,'#754628',
   {priority:6,depth:.249,role:'farm door',rush}))
 }else{
  StreetEntry.sliding(d,dx,.091,.01,.288,(top+.06)*.867-.026,spruce,true,
   {sill:.091,face:.019,depth:.196,priority:6,role:'farm door',width:1.86,rush})
 }
 hours(6.18,19.62,()=>{
  // Refill under the fixed tap before leaving for two different rows.
  // While indoors the same actor remains behind the closed door.
  motion((m,t)=>m.makeScale(.008,.115*shift(t).refill+.001,.008).setPosition(.046,.285-.0575*shift(t).refill,.119),
   ()=>tube('#a3f4ff',0,0,0,1,1),'pump flow')
  motion((m,t)=>{
   const a=shift(t)
   return m.makeRotationY(a.face).setPosition(a.x,a.y,a.z)
  },()=>{
   person(0,0,0,0,A?'#285777':B?'#a24b35':'#35745c',{hat:'#f5c360',size:.88,work:true,
    stride:t=>shift(t).stride,step:t=>shift(t).pace,apron:'#b78053',
    reach:(t,side)=>1.213+.667*shift(t).pour+(side<0?.127:0),
    look:t=>.176*Math.sin(t*2.81)+.067*Math.sin(.948*t),nod:t=>.292*shift(t).pour+.173*shift(t).refill})
   const can=A?'#51a1ae':'#638a7e'
   motion((m,t)=>m.makeRotationX(.488*shift(t).pour).setPosition(.025,.117+.052*shift(t).pour,.073),()=>{
    tube(can,0,0,0,.033,.059)
    tube(ink,0,.029,0,.026,.01)
    beam(can,0,-.022,.02,0,.046,.095,.014)
    disc(cream,0,.044,.095,.015,.017)
    d.hoop(iron,0,.041,0,.026,.017,0)
   },'can')
   for(let n=0;n<6;n++)motion((m,t)=>{
    const r=(n/6+t*2.14)%1,f=smooth(.7,1,shift(t).pour)
    return m.makeScale(f+.001,f+.001,f+.001).setPosition(.025+.011*r*Math.sin(n*2),.162+.006*r-.124*r*r,.179+.128*r)
   },()=>ball('#9ae4f7',0,0,0,.008,.015,.008),'watering')
  },'gardener')
 },'watering shift')
 return Math.max(h,A&&l===1?1.046:C?top+.553:h)
})

// Fire appliance movements and sliding doors are owned by driveFleet.
// The bay warning lanterns use the real door opening, including the return.
StreetLife.culture(14,d=>{
 const {l,v,u,A,B,C,h,features:{double,mid,w,top},wood,steel,ink,pi,cream,chalk,box,panel,beam,glow,ball,disc,tube,
  motion,place,detail,hours,sign,pane,person,brick,flower,drain,shade,ladder,pot,clock}=d
 const red='#b52d24',hose='#e7aa32',coal='#2d343c',brickRed='#9a422e',ceramic=['#dfcfb9','#f2d098','#8a5034'][v]
 const trim=[red,'#d19c63','#334a53'][v],n=double?2:1
 // Dispatch desk beside the apparatus lanes, even after the second bay opens.
 const staffX=double?.746:.22,staffZ=double?-.067:.087
 if(double){
  box(ceramic,staffX,.259,-.312,.259,.381,.456)
  panel(trim,staffX,.459,-.303,.286,.047,.513)
 }
 d.door(staffX,.067,staffZ,.182,.342,coal,2)
 if(!double){
  // Dispatch office and a glazed training room next to the single bay.
  const end=l===1?-.847:-.235,face=.047,z=(end+face)*.5,depth=face-end
  const xx=.405,cap=l===1?.598:.65
  if(B)brick(xx,(cap+.069)*.5,z,.693,cap-.069,depth)
  else box(ceramic,xx,(cap+.069)*.5,z,.693,cap-.069,depth)
  panel(trim,xx,cap,z,.774,.058,depth+.046)
  panel(steel,xx,cap+.043,z,.706,.039,depth-.041)
  pane(xx+.066,.326,face+.012,.288,.297,3,2,2,coal)
  for(let j of [-1,1])box(trim,xx+j*.316,.33,face+.026,.047,.511,.043)
  // The sill belongs under the dispatch window. Extending the plinth
  // across the office would put it in front of the opening staff door.
  box(cream,xx+.086,.124,face+.06,.346,.106,.073)
  if(l===1||C){
   place(xx+.347,0,z,pi*.5,()=>{
    pane(0,.321,0,depth*.781,.281,l===1?5:2,2,1,coal)
    box(wood,0,.146,.039,depth*.914,.053,.105)
   })
  }
  sign('FIRE',xx,.55,face+.035,.312,.094,red,cream)
  if(l===1){
   d.condenser(.59,.784,-.411,.273)
   box(ink,.588,.745,-.578,.239,.167,.386)
   if(B){
    brick(.252,.541,-.641,.317,.974,.369)
    box(cream,.252,1.016,-.641,.389,.049,.441)
    d.hipped(.252,1.043,-.641,.428,.468,.19,'#405f51')
    clock(.252,.842,-.437,.104)
   }else if(A){
    box(cream,.287,.779,-.521,.341,.31,.445)
    d.pane(.287,.791,-.291,.266,.186,3,1,1,ink)
    for(let j=0;j<3;j++)box(red,.287,.962+j*.032,-.531,.436-j*.061,.032,.531-j*.045)
    tube(ink,.286,1.081,-.55,.012,.164)
   }else{
    for(let i of [-1,1]){
     box('#3b5961',.235,.816,-.354+i*.196,.342,.068,.448,.295*i)
     box('#314457',.235,.865,-.35+i*.196,.28,.04,.34,.295*i)
    }
    for(let j=0;j<6;j++)box(wood,.079+.064*j,.722,-.309,.027,.176,.059)
   }
  }
  box(steel,.567,.106,.171,.309,.082,.143)
  for(let j=0;j<5;j++)ball(j%2?'#6f963a':'#486b28',.436+j*.065,.171,.168,.046,.058,.054)
  if(l===1){
   // Hose cart, valve key and rescue lockers.
   for(let s of [-1,1]){
    d.add(ink,shopTyre,.761+s*.087,.128,.536,.058,.058,.051,0,pi/2)
    beam(ink,.761+s*.069,.124,.562,.761+s*.069,.263,.412,.016)
   }
   for(let j=-3;j<=3;j++)d.drum(hose,.759+j*.017,.193,.53,.078,.016,0,pi/2)
   for(let s of [-1,1])d.drum(red,.759+s*.076,.193,.53,.096,.023,0,pi/2)
   for(let j=0;j<2;j++){
    box(ink,.844,.238,-.263+j*.122,.129,.32,.102)
    box(hose,.845,.213,-.209+j*.122,.092,.027,.021)
   }
  }
 }
 // Portal trim and a row of station chevrons. Nothing protrudes into a bay.
 for(let j=0;j<n;j++){
  const x=j===0?-.276:.276
  for(let side of [-1,1]){
   const a=x+side*.258
   for(let k=0;k<4;k++)box(k%2?ink:hose,a,.145+k*.057,.002,.045,.034,.043,0,0,side*.439)
   box(steel,x+side*.166,.633,.048,.104,.081,.066)
   disc(red,x+side*.166,.635,.089,.035,.022)
   motion((m,t,j,hour,awake)=>m.makeTranslation(x+side*.166,.636,awake?.107:.047),()=>{
    glow('#ff5227',0,0,0,.062,.036,.031)
   },'departure lamp')
  }
  sign(j?'02':'01',x,.537,-.005,.096,.043,ink,cream)
  d.pool(x,.074,.26,.493,.581)
 }
 // Timber or brick cladding on the side elevation, locker ventilation
 // and a ladder anchored to the rear. All installations face outwards.
 place(mid,0,-.867,pi,()=>{
  for(let side of [-1,1]){
   const x=side*w*.366
   drain(x,top,.012,steel)
   pane(x*.58,.357,.013,w*.239,.162,2,1,1,ink)
  }
  ladder(0,.078,.062,top+.063,.128,steel)
  if(l>1)pane(0,.936,.004,w*.863,.227,double?7:4,1,2,ink)
  box(ink,0,.573,.012,w*.839,.04,.066)
 })
 for(let side of [-1,1]){
  const x=mid+side*w*.5
  if(side===1&&!double)continue
  for(let n=0;n<7;n++){
   const y=.143+n*.073
   if(B)box(brickRed,x+side*.006,y,-.451,.018,.021,.639)
   else box(C?wood:steel,x+side*.011,.367,-.694+n*.081,.026,.533,.025)
  }
  panel(trim,x+side*.022,.602,-.453,.086,.051,.728)
  if(l>1)for(let j=0;j<3;j++)box(ink,x+side*.024,.933,-.644+j*.211,.021,.322,.032)
 }
 if(l>=2){
  box(cream,mid,1.128,-.051,w+.024,.023,.124)
  if(C)for(let s of [-1,1])for(let i=0;i<7;i++){
   const x=mid+s*(.015+i*.079)*w
   panel('#46576b',x,top+.307-Math.abs(x-mid)*.471-.23*(1.197-w),-.45,.019,.016,.917)
  }
  if(B){
   for(let j=0;j<2;j++)box(steel,mid+.121,top+.188+j*.026,-.635,.181,.013,.146)
   const x=l===2?.36:.766,H=l===4?1.688:1.004
   for(let sign of [-1,1]){
    pane(x+.081*sign,H-.438,-.306,.066,.123,1,1,1,coal)
    box(cream,x+.144*sign,H*.419,-.308,.033,H*.771,.036)
   }
  }
  if(A){
   const x=l===2?.36:.766,H=l===4?1.688:1.004
   for(let j=1;j<H/.324;j++)for(let s of [-1,1]){
    panel(ink,x+s*.14,.124+.327*j,-.517,.018,.014,.398)
    panel('#e4a540',x+s*.141,.16+.327*j,-.509,.018,.011,.435)
   }
  }
 }
 if(double)d.flag(-.872,.956,-.185,C?'#487592':red,.156)
 else{
  tube(ink,-.865,.578,-.698,.014,1.024)
  d.flag(-.865,.985,-.695,C?'#539d99':red,.192)
 }
 if(C&&l===4)for(let j=0;j<4;j++){
  motion((m,t)=>m.makeRotationZ(.087+.15*Math.sin(2.18*t-j*.41)).setPosition(.739-j*.071,1.785-j*.012+.037*j*Math.sin(t*2.18-j*.41)*.25,-.619),
   ()=>d.drum(j%2?cream:red,0,0,0,.071-j*.013,.092,0,pi*.5),'windsock')
 }
 // A crew member checks the manifold and the spares, outside the route.
 hours(6.21,21.61,()=>{
  person(.809,.074,.41,-2.778,'#1c3048',{size:.931,hat:hose,bag:steel,greet:1.02,
   gesture:t=>.16+.821*Math.max(0,Math.cos(.683*t)),look:t=>.51*Math.sin(t*.904)})
 },'crew')
 detail(()=>{
  for(let s of [-1,1]){
   for(let j=0;j<3;j++)flower(s*(.69+j*.092),.157,.867,.056,(j+u)%3)
   for(let i=0;i<3;i++)box('#d9b46c',s*.536,.076,.195+i*.064,.061,.008,.024,0,s*.417)
  }
  for(let j=0;j<5;j++){
   const z=.173+j*.064,x=.661+.027*Math.sin(j*.65)
   box(wood,x,.122,z,.032,.127,.053)
   box(hose,x,.176,z,.044,.012,.061)
  }
 })
 return Math.max(h,l===1?1.276:top+.341)
})
