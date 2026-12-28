// Furniture in metres. Contact footprints are separate from trim and legs,
// so a knob never fences off an entire room and chairs have usable seats.
function roomFurniture(K){
 const {spec,theme:t,rnd,box,soft,tube,ball,part,rod,glowBox,contact,obstacle,action,animated,print,sign,bulb,ticks}=K
 const {PI:pi}=Math,{width:W,depth:Z,level,k}=spec
 const colors=[t.trim,t.accent,t.sun,t.seat,'#b97252','#8aa6a1','#415568','#f1d7a0','#b0b58b','#983d42']
 const pick=()=>colors[Math.floor(rnd()*colors.length)]
 const scroll=(c,g,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 // Two additional prints for the gallery and for homes with multiple
 // framed pieces. Natural frame coordinates keep the motifs independent
 // of the screen resolution or distance to the painting.
 function printSeries(g,w,h,marine){
  g.save()
  g.scale(w/600,h/320)
  const disc=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()}
  const poly=(c,...q)=>{
   g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1])
   for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1])
   g.closePath();g.fill()
  }
  if(marine){
   const sky=g.createLinearGradient(0,0,0,222)
   sky.addColorStop(0,'#133145');sky.addColorStop(1,'#749f9a')
   scroll(sky,g,0,0,600,320)
   for(let j=0;j<55;j++)disc('#e7dfb2',j*149%617,j*j*17%171,1.1+j%3*.26)
   disc('#f6e5b4',187,125,69)
   poly('#5a7774',0,187,66,162,165,189,273,176,339,207,600,148,600,232,0,232)
   scroll('#1d5364',g,0,207,600,113)
   for(let i=0;i<73;i++){
    const x=(37*i+3*i*i)%592
    scroll(x>115&&x<261?'#f4dda8':'#397f89',g,x,208+(27*i)%111,7+i%38,1+i%3)
   }
   poly('#0f303b',600,174,441,168,364,200,323,242,419,263,600,255)
   poly('#e6ddc1',432,187,452,67,468,67,486,187)
   poly('#b8533c',441,137,447,104,474,104,478,137)
   scroll('#133145',g,432,68,56,8)
   scroll('#fff2ac',g,443,46,34,22)
   poly('#142e39',431,46,460,23,489,46)
   poly('#ffefb858',443,47,443,64,282,128,287,102)
   for(let a=0;a<3;a++){
    const x=77+a*44,y=91-a*18
    poly('#133145',x,y,x+15,y+4,x+25,y-2,x+16,y+10)
   }
  }else{
   scroll('#e6b797',g,0,0,600,320)
   disc('#ffdf88',362,142,104)
   for(let j=0;j<3;j++){
    const tone=['#bd735f','#813f4a','#234357'][j]
    for(let i=0;i<16;i++){
     const x=-42+i*46-j*19,y=101+j*59+(i*31+j*53)%67
     scroll(tone,g,x,y,47,320-y)
     poly(tone,x,y+1,x+12,y-18-i%3*8,x+47,y+1)
     for(let n=0;n<2;n++)for(let m=0;m<3;m++)if((n*m+i+2*j+m)%3)scroll('#f2c28e',g,x+8+n*18,y+11+m*22,8,12)
    }
   }
   scroll('#203244',g,0,267,600,53)
   for(let j=0;j<3;j++){
    const x=21+201*j
    g.fillStyle='#f0a266';g.beginPath();g.arc(x+74,321,53,pi,2*pi);g.fill()
    scroll('#fae6bc',g,0,256+j*4,600,1.5)
   }
  }
  g.restore()
 }
 function art(x,y,z,w,h,angle=0,mode=0){
  const a=spec.scheme+mode+level
  const bright=a%3>0
  const c=Math.cos(angle),s=Math.sin(angle)
  part('box',t.oak,x,y,z,w+.086,h+.086,.043,0,angle,0,'oak')
  part('box',t.milk,x+s*.025,y,z+c*.025,w+.028,h+.028,.024,0,angle,0,'linen',false)
  print(x+s*.041,y,z+c*.041,w-.109,h-.109,angle,(g,w,h)=>{
   if(spec.kind==='gallery'&&(mode===5||mode===2))return printSeries(g,w,h,mode===5)
   if(mode>2&&a%3!==0&&spec.kind!=='gallery')return printSeries(g,w,h,a%3===1)
   const sky=g.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,bright?'#82b7c6':'#192349');sky.addColorStop(.62,bright?'#ffddb5':'#c8999a');sky.addColorStop(1,'#ddab77')
   scroll(sky,g,0,0,w,h)
   g.fillStyle=bright?'#ffda7d':'#fff1ca'
   g.beginPath();g.arc(w*(a%2?.691:.33),h*.369,Math.min(h,w)*.137,0,2*pi);g.fill()
   if(!bright)for(let j=0;j<60;j++)scroll('#fcf2c1',g,rnd()*w,.448*rnd()*h,1+rnd()*2,2)
   for(let i=0;i<4;i++){
    g.beginPath();g.moveTo(0,h)
    const tone=bright?['#b78d7b','#8b8480','#32676b','#173f46']:['#a0787b','#584466','#353657','#171f38']
    g.fillStyle=tone[i]
    for(let j=0;j<=44;j++){
     const u=j/44,q=Math.sin(u*8.37+1.75*i+a)
     const v=.402+.119*i+.073*q+.048*Math.sin(u*15+i)+.019*rnd()
     g.lineTo(u*w,v*h)
    }
    g.lineTo(w,h);g.fill()
   }
   scroll(bright?'#6fa0a1':'#363e66',g,0,h*.824,w,h*.19)
   for(let j=0;j<52;j++)scroll(j%3?'#d9c1a880':'#ffffff57',g,rnd()*w,h*(.824+.177*rnd()),w*.138*rnd(),h*.0037)
   g.fillStyle=bright?'#172d33':'#171d2c'
   for(let i=0;i<25;i++){
    const x=w*rnd(),v=h*(.025+.32*(Math.abs(x/w-.5)*2)**2)*(.41+rnd()*.7)
    g.beginPath();g.moveTo(x,h*.84-v);g.lineTo(x-v*.15,h*.84);g.lineTo(x+v*.15,h*.84);g.fill()
   }
  },false,512)
 }
 // A framed print, bent brass shelf brackets, stoneware and small plants.
 // This side of the room is also the stair enclosure in larger buildings.
 function featureWall(edge,z,kind,store){
  const coffee=kind==='cafe'&&!store
  const x=edge-.116,mid=z+1.892
  const length=2.321
  if(coffee){
   box(t.seat,x+.023,1.233,mid,.023,2.367,length+1.017,'oak')
   for(let n=-9;n<=9;n++)box(t.trim,x+.006,1.194,mid+n*.174,.015,2.299,.012,'oak',false)
   box(t.oak,x-.016,1.279,mid,.217,.049,length,'oak')
   for(const a of [-1,1]){
    const p=mid+a*.928
    rod(t.gold,x,1.068,p,x-.114,1.254,p,.014)
    box(t.gold,x-.017,1.158,p,.026,.213,.026,'steel')
    for(let i=0;i<3;i++){
     const u=p-i*a*.141
     tube(i%2?t.sun:t.milk,x-.038,1.429-i*.017,u,.106,.243-i*.034,'linen')
     tube(t.gold,x-.038,1.557-i*.034,u,.11,.02,'steel')
     box(t.seat,x-.093,1.421-i*.018,u,.007,.043,.06)
    }
   }
   const w=.776,h=.847,y=1.867
   box(t.oak,x-.038,y,mid,.044,h+.061,w+.063,'oak')
   print(x-.063,y,mid,w,h,-pi/2,(g,w,h)=>{
    scroll('#f8e9c9',g,0,0,w,h)
    g.fillStyle='#db854c';g.beginPath();g.arc(w*.5,h*.4,w*.327,0,2*pi);g.fill()
    g.strokeStyle='#243f38';g.lineWidth=w*.046
    g.beginPath();g.arc(w*.711,h*.511,w*.083,-pi/2,pi/2);g.stroke()
    g.fillStyle='#243f38';g.beginPath();g.arc(w*.472,h*.43,w*.249,0,pi);g.fill()
    scroll('#243f38',g,w*.197,h*.688,w*.583,h*.023)
    g.strokeStyle='#f8e9c9';g.lineWidth=w*.019
    for(let j=-1;j<=1;j++){
     const u=w*(.465+j*.088)
     g.beginPath();g.moveTo(u,h*.378);g.bezierCurveTo(u-.102*w,.312*h,u+.093*w,.243*h,u,.172*h);g.stroke()
    }
    g.fillStyle='#243f38';g.textAlign='center';g.textBaseline='middle'
    g.font='bold '+Math.round(h*.079)+'px Georgia,serif'
    g.fillText(k===18?'ХЛЕБ  И  СОЛЬ':'УТРО  В  SELENE',w*.5,h*.837,w*.842)
   },false,384)
   plant(x-.061,mid+.613,.377,1.309)
   cup(x-.046,1.307,mid-.561,t.sun)
   box(t.gold,x-.021,2.379,mid,.171,.051,.853,'steel')
  }else{
   art(x,1.791,mid+.204,1.608,.917,-pi/2,k+2)
   box(t.oak,x-.037,1.229,mid+.211,.181,.052,1.981,'oak')
   for(let j=0;j<4;j++){
    const p=mid-.557+j*.053
    box(colors[(j+spec.scheme+2)%colors.length],x-.044,1.379+.016*(j%2),p,.142,.247+.032*(j%2),.047,'linen')
    box(t.gold,x-.12,1.313,p,.003,.012,.041,'steel',false)
   }
   plant(x-.057,mid+.929,.402,1.263)
  }
 }
 function rug(x,z,w,d,c=t.seat){
  box(c,x,.007,z,w,.014,d,'linen',false)
  for(const a of [-1,1]){
   for(const j of [.067,.127]){
    box(t.milk,x,.015,z+a*(d*.5-j),w-2*j+.013,.002,.012,'linen',false)
    box(t.milk,x+a*(w*.5-j),.015,z,.012,.002,d-2*j+.01,'linen',false)
   }
   for(let j=-4;j<=4;j++)part('box',t.sun,x+.086*w*j,.016,z+a*(d*.5-.208),.059,.002,.059,0,pi/4,0,'linen',false)
  }
  for(let j=-1;j<=1;j++)part('box',t.accent,x+j*w*.215,.016,z,.278,.002,.278,0,pi/4,0,'linen',false)
 }
 function plant(x,z,s=1,y=0,flowers=false){
  part('pot',flowers?t.milk:t.accent,x,y+.209*s,z,.364*s,.412*s,.364*s,0,0,0,'stone')
  tube(t.oak,x,y+.412*s,z,.335*s,.016*s)
  tube(flowers?t.sun:t.milk,x,y+.387*s,z,.383*s,.044*s)
  const green=['#256451','#548453','#71954b','#839d57','#368267']
  for(let i=0;i<11;i++){
   const a=i*2.4+1.4*rnd(),q=Math.sin(a),p=Math.cos(a)
   const size=(.74+rnd()*.34)*s,dx=(.137+.152*rnd())*s,dy=size*(.32+.035*i)
   rod('#506540',x,y+.39*s,z,x+dx*q,y+.39*s+dy,z+dx*p,.008*s)
   part('leaf',green[i%5],x+q*dx,y+dy+.413*s,z+p*dx,.126*size,.383*size,.045*size,.643+i*.064,a,.18)
   if(flowers&&i%2===0)ball(i%3?t.sun:'#fff3d4',x+dx*q,y+dy+.504*s,z+dx*p,.137*s,.135*s,.19*s)
  }
  contact(x,z,.783*s,.709*s,y+.021)
  if(y<.01&&s>.54)obstacle(x,z,.346*s,.346*s)
 }
 function pendant(x,z,wide=false,power=7.6){
  const h=2.352
  tube(t.ink,x,2.738,z,.132,.054,'steel')
  tube(t.ink,x,2.64,z,.015,.23)
  tube(t.gold,x,h+.171,z,.072,.083,'steel')
  part('shade',wide?t.seat:t.trim,x,h+.078,z,wide?.531:.362,.187,wide?.531:.362,0,0,0,'steel',false)
  tube(t.gold,x,h-.017,z,wide?.535:.367,.014,'steel')
  return bulb(x,h-.074,z,power,5.75,'#ffce91',true)
 }
 function lamp(x,z,y=0,h=1.65){
  const s=h>1?.385:.242
  tube(t.ink,x,y+.035,z,s*.79,.064,'steel')
  tube(t.gold,x,y+h*.482,z,.029,h*.95,'steel')
  part('shade','#f8e3bd',x,y+h,z,s,s*.923,s,0,0,0,'linen',false)
  tube(t.gold,x,y+h+s*.469,z,.05,.046,'steel')
  contact(x,z,s*1.67,s*1.43,y+.019)
  const shade=bulb(x,y+h-s*.447,z,h>1?2.15:1.04,h>1?3.75:2.51,'#ffb56b')
  if(y===0)obstacle(x,z,s*.71,s*.71)
  const name=h>1?'торшер':'лампу'
  action(x,y+h-s*.434,z,()=>(shade.on?'Выключить ':'Включить ')+name,()=>{
   if(spec.powered===false)return spec.post('Нет электричества')
   shade.on=!shade.on
   spec.bulbs?.set(shade.key,shade.on)
  },1.931,'lamp')
  return shade
 }
 function cup(x,y,z,c=t.milk){
  tube(c,x,y+.056,z,.089,.111)
  tube('#594037',x,y+.114,z,.079,.002)
  part('hoop',c,x+.047,y+.056,z,.073,.074,.073)
 }
 function book(x,y,z,c=t.trim,a=0,w=.292){
  for(const i of [0,1])part('box',c,x,y+.003+.037*i,z,w,.006,w*1.208,0,a,0)
  part('box','#f6e8c5',x,y+.021,z,w-.011,.038,w*1.209-.009,0,a,0)
 }
 function shelves(x,z,w=1.84,h=2.084,stock=0){
  // Rear shelves are low sideboards under the window sill.
  if(z< -Z+.71)h=Math.min(h,1.177)
  const n=Math.floor(h/.34),d=stock?.394:.316
  box(t.oak,x,h*.5,z-d*.5+.022,w,h,.044,'oak')
  for(const a of [-1,1])box(t.wood,x+a*(w-.043)*.5,h*.5,z,.047,h,d,'oak')
  for(let j=0;j<=n;j++){
   const y=.059+(h-.079)*j/n
   box(t.wood,x,y,z,w,.039,d,'oak')
   if(j===n)break
   const gap=(h-.079)/n-.057
   if(stock){
    const size=stock===2?.28:.18,count=Math.floor((w-.138)/size)
    for(let i=0;i<count;i++){
     const u=x+size*(i-(count-1)*.5),v=y+.024
     if(stock===2){
      soft('#986039',u,v+.037,z,.261,.082,.337,'oak')
      for(const m of [-1,0,1])ball(j%2?t.sun:'#ca7140',u+.034*m,v+.10,z+.083*m,.17,.114,.117)
     }else{
      const c=colors[(j*2+Math.floor(i*.37))%colors.length],height=.81*gap
      if(j%2){
       tube(c,u,v+height*.48,z,.118,height)
       tube(t.milk,u,v+height*.71,z,.123,.039)
       tube(t.gold,u,v+height,z,.092,.018,'steel')
      }else{
       soft(c,u,v+height*.5,z,size-.018,height,.181,'paint')
       box(t.milk,u,v+height*.58,z+.092,.091,.061,.008)
      }
     }
    }
   }else{
    const empty=j===n-2||j===1
    let start=x-w*.5+.047
    const end=x+w*.5-(empty?.473:.055)
    while(start<end-.079){
     const a=.044+.054*rnd(),b=(.644+.34*rnd())*gap
     box(pick(),start+a*.5,y+.02+b*.5,z,a-.004,b,d*.771)
     box(j%2?t.gold:t.milk,start+a*.5,y+.045+b*.61,z+.39*d,a*.722,.013,.005)
     start+=a
    }
    if(empty)plant(x+w*.5-.244,z,.194,y+.021,true)
   }
  }
  contact(x,z,w*1.33,d*2.34);obstacle(x,z,w,d)
 }
 function table(x,z,w=1.3,d=.75,h=.755,stone=false){
  soft(stone?t.stone:t.wood,x,h-.036,z,w,.073,d,stone?'stone':'oak')
  for(const a of [-1,1])for(const b of [-1,1]){
   const u=x+a*(w*.5-.105),v=z+b*(d*.5-.105)
   box(stone?t.trim:t.oak,u,(h-.068)*.5,v,.059,h-.068,.059,'oak')
   contact(u,v,.295,.295,.022)
  }
  contact(x,z,w*1.39,d*1.68,.02);obstacle(x,z,w,d)
 }
 function sofa(x,z,w=2.37,c=t.seat){
  const occupied=w>1.82&&!K.guests?.some(p=>p.sofa)&&['cafe','clinic','lobby','home','gallery','garden','sky','transit'].includes(spec.kind)
  const side=spec.seed%2?1:-1
  contact(x,z,w*1.45,1.621,.019)
  for(const a of [-1,1])for(const b of [-1,1])tube(t.oak,x+a*(w*.5-.163),.098,z+b*.312,.067,.17,'oak')
  soft(c,x,.239,z,w,.271,.925)
  soft(c,x,.564,z-.396,w,.687,.237,'linen',-.1)
  const count=w>1.74?3:w>1.2?2:1
  for(let i=0;i<count;i++){
   const span=(w-.31)/count,u=x+(i-(count-1)*.5)*span
   soft(c,u,.421,z+.073,span-.009,.168,.739)
   part('pillow',c,u,.692,z-.232,span-.008,.519,.216,-.163,0,0,'linen')
  }
  for(const a of [-1,1]){
   soft(c,x+a*(w-.177)*.5,.475,z,.182,.456,.906)
   if(w>1.22&&(!occupied||a!==side))part('pillow',a<0?t.sun:t.milk,x+a*(w*.5-.431),.647,z+.007,.452,.441,.168,-.275,-a*.222,a*.261,'linen')
  }
  obstacle(x,z,w,.96)
  const free=occupied?x-w*.164*side:x
  if(occupied)Neighbours.guest(K,x+side*(w-.33)*.293,z+.079,-side*.12,spec.seed%3===1?'journal':'paper',.494).sofa=true
  action(free,.75,z+.365,'Присесть',s=>s.sit(free,z+.18,0,1.147),1.79,'seat')
 }
 function chair(x,z,turn=0,seat=true){
  const si=Math.sin(turn),co=Math.cos(turn)
  for(const a of [-1,1])for(const b of [-1,1]){
   const u=a*.193*co+b*.192*si,v=b*.192*co-a*.193*si
   rod(t.oak,x+u,.017,z+v,x+u*.863,.452,z+v*.863,.037,'oak')
  }
  soft(t.seat,x,.451,z,.482,.103,.489,'linen',0,turn)
  soft(t.seat,x-.205*si,.678,z-.205*co,.489,.468,.096,'linen',-.115,turn)
  contact(x,z,.94,.84,.021);obstacle(x,z,.483,.483)
  if(typeof seat==='string')Neighbours.guest(K,x+.061*si,z+.061*co,turn,seat,.495)
  else if(seat)action(x,.78,z,'Сесть на стул',s=>s.sit(x,z,turn,1.132),1.32,'seat')
 }
 function bed(x,z,w=1.85){
  contact(x,z,w*1.491,3.203)
  soft(t.oak,x,.233,z,w,.38,2.02,'oak')
  soft(t.seat,x,.662,z-.999,w+.169,1.257,.116)
  soft(t.milk,x,.491,z,w,.274,2.02)
  soft('#f1e5d1',x,.621,z+.172,w+.037,.169,1.732)
  soft(t.seat,x,.703,z+.686,w+.046,.092,.66)
  for(const a of [-1,1]){
   part('pillow','#fff9ec',x+a*w*.247,.731,z-.656,w*.431,.221,.502,-.174,-a*.03,0,'linen')
   soft(t.sun,x,.754,z+.652+a*.234,w+.044,.011,.022)
  }
  obstacle(x,z,w,2.071)
  action(x,.758,z+.802,'Отдохнуть',s=>s.sit(x,z-.431,0,1.235),1.884,'seat')
 }
 function cabinet(x,z,w=2.47,h=.907,d=.663){
  box(t.oak,x,h*.48,z,w-.06,h*.93,d-.052,'oak')
  const n=Math.max(1,Math.floor(w/.493))
  for(let i=0;i<n;i++){
   const u=x+(i-(n-1)*.5)*w/n
   box(i===0?t.trim:t.wood,u,h*.501,z+d*.484,w/n-.01,h-.107,.038,'oak')
   box(t.gold,u,h-.187,z+d*.527,.18,.025,.038,'steel')
  }
  soft(t.milk,x,h-.031,z,w+.037,.062,d+.071,'stone')
  contact(x,z,w*1.21,d*1.67);obstacle(x,z,w,d)
 }
 function basin(x,y,z){
  soft(t.ink,x,y+.008,z,.659,.019,.401,'steel')
  soft('#859397',x,y+.021,z,.594,.018,.338,'steel')
  tube(t.gold,x,y+.134,z-.229,.033,.273,'steel')
  rod(t.gold,x,y+.268,z-.229,x,y+.268,z-.029,.032)
  tube(t.gold,x,y+.249,z-.029,.032,.044,'steel')
  const water=animated('tube','#78cbce',x,y+.129,z-.029,.015,.208,.015)
  water.visible=false
  action(x,y+.241,z+.293,()=>water.visible?'Закрыть кран':'Открыть кран',()=>water.visible=!water.visible,1.47)
 }
 function stove(x,z){
  const iron='#29323a',edge='#55616a',brass='#d39a58',soot='#151618'
  contact(x+.114,z,1.943,1.318,.015)
  obstacle(x+.121,z,1.345,.754)
  box('#565559',x+.137,.028,z-.074,1.471,.057,1.013,'stone')
  for(const a of [-1,1])for(const b of [-1,1])box(iron,x+a*.322,.17,z+.223*b,.073,.249,.079,'steel')
  soft(iron,x,.664,z,.774,.882,.604,'steel')
  box(edge,x,.261,z,.837,.102,.699,'steel')
  box(iron,x,1.135,z,.847,.063,.704,'steel')
  box(edge,x,1.178,z,.817,.028,.661,'steel')
  for(const y of [.288,1.113])box(brass,x,y,z-.349,.789,.016,.013,'steel')
  box(soot,x,.746,z-.315,.642,.552,.064,'steel')
  box(soot,x,.746,z-.351,.563,.433,.027)
  for(const a of [-1,1]){
   box(edge,x+a*.317,.75,z-.36,.054,.614,.064,'steel')
   box(edge,x,.75+a*.27,z-.36,.636,.069,.064,'steel')
   tube(brass,x-.421,.755+a*.036,z-.388,.028,.311,'steel')
   box(iron,x+.572,.386,z+.27,.371,.681,.055,'steel')
  }
  for(let i=-3;i<=3;i++)box(soot,x+.068*i,.392,z-.311,.032,.089,.042)
  tube(iron,x,1.17+(spec.H-1.17)*.5,z+.116,.217,spec.H-1.164,'steel')
  for(const y of [1.234,1.692,spec.H-.071])tube(edge,x,y,z+.116,.244,.075,'steel')
  for(let j=0;j<3;j++)for(let a=0;a<2;a++){
   const u=x+.514+a*.161,y=.154+.14*j
   part('tube','#70493b',u,y,z,.161,.507,.161,pi/2,0,0,'oak')
   part('tube',a?'#cea574':'#eaaf73',u,y,z-.256,.135,.011,.135,pi/2,0,0,'oak')
  }
  const uniforms={sec:{value:0},lit:{value:0}}
  const hearth=K.keep(new T.ShaderMaterial({
   uniforms,side:T.DoubleSide,
   vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`
    uniform float sec,lit; varying vec2 at;
    void main(){
     vec2 p=at;
     float a=0.;
     for(int i=0;i<5;i++){
      float n=float(i),t=sec*(3.+.19*n)+n*8.24;
      float dx=p.x-.166*(n+1.)+.075*p.y*sin(t-p.y*7.);
      float top=.68+.256*sin(.69*t)+.052*sin(t*2.);
      a+=exp(-abs(dx)*(17.+p.y*16.))*max(0.,1.-p.y/top)*2.1;
     }
     a+=.311*exp(-12.*p.y);
     vec3 flame=vec3(.021,.016,.014)+a*vec3(2.87,.277,.016)+smoothstep(.3,1.38,a)*vec3(2.,1.07,.24);
     gl_FragColor=vec4(mix(vec3(.011,.012,.014),flame,lit),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`}))
  const flame=animated('face',null,x,.747,z-.372,.575,.459,1,hearth)
  flame.rotation.y=pi
  const fire=K.fire=new T.PointLight('#ff8b37',0,4.718,1.83)
  fire.position.set(x,.729,z-.661);K.scene.add(fire)
  ticks.push(()=>{
   const t=spec.time,hot=spec.powered===false
   uniforms.lit.value=+hot;uniforms.sec.value=t
   fire.intensity=hot?4.67+.34*Math.sin(t*11.76)+.413*Math.sin(t*5.334):0
  })
  action(x,.965,z-.413,()=>spec.powered===false?'Печь · расход дров':'Отопление дома',r=>{
   const town=cur(),grid=E.electricity(town,s)
   if(spec.powered!==false)return r.post('Дом подключён. Отопление электрическое, дрова не нужны.')
   const family=E.peopleOf(town).find(p=>p.home===r.g.index&&p.heating?.collect)?.heating
   const source=family?.source
   const text=family?source>=0?'Дрова из лесничества №'+(source+1):'Привозные дрова':grid.woods.length?'Дрова берут в лесничестве, пока есть запас.':'Нет лесничества. Дрова привозят издалека.'
   r.read('Дровяная печь',[text,'На семью в день · '+grid.fuel+' '+(grid.fuel===1?'связка':'связки'), 'Цена в городе · '+grid.fuel*2+' ◈. С доставкой · '+grid.fuel*4+' ◈','Чтобы вернуть электрическое отопление, открой «Сети» на карте города.'])
  },1.911,'stove')
 }
 function coffee(x,y,z){
  const chrome='#bdc7c5'
  soft(t.trim,x,y+.049,z,.469,.096,.414,'steel')
  soft(t.ink,x,y+.242,z-.118,.469,.431,.224,'steel')
  soft(t.accent,x,y+.419,z,.48,.172,.411,'steel')
  tube(chrome,x,y+.308,z+.099,.114,.069,'steel')
  tube('#533c32',x,y+.569,z-.066,.199,.133,'steel')
  tube(t.ink,x,y+.642,z-.066,.212,.022)
  for(let i=-1;i<=1;i++)ball(i===0?t.milk:t.gold,x+i*.133,y+.429,z+.204,.054,.054,.021)
  const ceramic=animated('mug',t.milk,x,y+.149,z+.103,.109,.111,.109)
  const handle=animated('hoop',t.milk,x+.063,y+.151,z+.098,.085,.083,.081)
  let returned=0
  const flow=animated('tube','#5d321c',x,y+.236,z+.103,.016,.12,.016)
  const brew=animated('tube','#7c4220',x,y+.195,z+.103,.096,.005,.096)
  const readyLED=animated('ball','#f2b450',x+.133,y+.429,z+.21,.036,.036,.017)
  for(let j=-3;j<=3;j++)box('#333938',x+.05*j,y+.097,z+.099,.027,.003,.175,'steel',false)
  const vapour=[]
  for(let i=0;i<4;i++){
   const m=K.keep(new T.MeshBasicMaterial({color:'#ffeace',transparent:true,depthWrite:false}))
   vapour.push(animated('leaf',null,x,y+.23,z+.153,.032,.058,.032,m))
  }
  let start=-100,ready=false
  flow.visible=brew.visible=false
  ticks.push(()=>{
   const t=spec.time-start,r=t%1
   ceramic.visible=handle.visible=spec.time>=returned
   flow.visible=t<2.58&&!ready
   const fill=smooth(.0,2.579,t)
   brew.visible=ready||flow.visible
   brew.position.y=y+.11+.082*fill
   flow.scale.y=.169-.082*fill
   flow.position.y=brew.position.y+flow.scale.y*.5
   readyLED.material.color.set(ready?'#72e6a2':flow.visible?'#ffca6a':'#594635')
   if(!ready&&t>=2.58&&t<12){
    ready=true;brew.visible=true
    spec.post('Кофе готов',1.65)
   }
   for(const [i,v] of vapour.entries()){
    v.visible=t<25&&t>2
    if(!v.visible)continue
    const k=(r+i*.25)%1
    v.position.set(x+.026*Math.cos(k*5.9+i),y+.218+k*.244,z+.151+.039*k)
    v.material.opacity=.248*Math.sin(pi*k)
   }
  })
  action(x,y+.344,z+.246,()=>spec.time<returned?'Горячий кофе':ready?'Взять кофе':spec.time-start<2.58?'Варится кофе…':'Сварить кофе',s=>{
   if(spec.time<returned||s.cup?.until>spec.time)return
   if(ready){
    start=-100;ready=brew.visible=false
    s.drink(ceramic.position)
    returned=s.cup.until
    return
   }
   if(spec.time-start>=2.58)start=spec.time
  },1.63,'coffee')
 }
 function board(x,y,z,w,title,lines,style='board',angle=0){
  const depth=.072,h=w*.586,si=Math.sin(angle),co=Math.cos(angle)
  part('soft',style==='board'?t.oak:t.ink,x,y,z,w+.063,h+.062,depth,0,angle,0,'steel')
  let enabled=true,page=0
  const draw=(g,w,h)=>{
   const black=style==='board'
   scroll(black?'#1c403b':'#13263b',g,0,0,w,h)
   if(!enabled)return
   const content=typeof lines==='function'?lines(page):lines
   scroll(black?'#f6d497':'#e2ba70',g,w*.06,h*.104,w*.027,h*.091)
   g.font='bold '+Math.round(h*.102)+'px "Segoe UI",sans-serif'
   g.fillStyle='#faf2dd';g.textBaseline='middle';g.fillText(title,w*.118,h*.145,w*.825)
   scroll(black?'#e7ddbd':'#5d99a4',g,w*.06,h*.247,w*.873,h*.005)
   const size=Math.min(.098,.612/content.length)
   g.font='600 '+Math.round(h*size)+'px "Segoe UI",sans-serif'
   for(let i=0;i<content.length;i++){
    g.fillStyle=i%2?'#dfbf83':'#e2eee6'
    g.fillText(content[i],w*.068,h*(.351+i*.65/content.length),w*.864)
   }
  }
  const face=print(x+.038*si,y,z+.038*co,w,h,angle,draw,style!=='board',640)
  return {face,next(){page++;face.userData.repaint(draw)},toggle(){enabled=!enabled;face.userData.repaint(draw)},get enabled(){return enabled}}
 }
 function consoleDesk(x,z,title,lines,btn='Обновить экран'){
  table(x,z,1.839,.821,.766)
  box(t.ink,x,.78,z-.12,.388,.029,.274,'steel')
  box(t.ink,x,.931,z-.16,.104,.281,.065,'steel')
  const monitor=board(x,1.247,z-.116,1.039,title,lines,'screen')
  soft('#344552',x,.79,z+.228,.514,.03,.178,'steel')
  for(let j=-5;j<=5;j++)for(let k=-1;k<=1;k++)box('#738183',x+.043*j,.816,z+.223+.043*k,.039,.011,.038)
  soft(t.milk,x+.394,.803,z+.231,.087,.064,.126)
  cup(x-.753,.767,z+.129,t.accent)
  chair(x+.284,z+.976,pi-.256)
  action(x,1.225,z+.235,btn,s=>{
   monitor.next()
   if(typeof lines!=='function')s.read(title,lines)
  },2.297,'screen')
 }
 function clock(x,y,z){
  tube(t.oak,x,y,z,.486,.066,'oak',pi/2)
  tube(t.milk,x,y,z+.035,.427,.019,'paint',pi/2)
  for(let i=0;i<12;i++){
   const a=i*pi/6
   ball(t.trim,x+.183*Math.cos(a),y+.183*Math.sin(a),z+.049,.013)
  }
  const hrs=animated('box',t.trim,x,y,z+.062,.018,.124,.015)
  const min=animated('box',t.accent,x,y,z+.069,.011,.174,.015)
  ticks.push(()=>{
   const hour=solarHour(center)
   for(const hand of [hrs,min]){
    const a=hour*(hand===hrs?pi/6:2*pi)
    hand.rotation.z=-a
    hand.position.x=x+hand.scale.y*.5*Math.sin(a);hand.position.y=y+hand.scale.y*.5*Math.cos(a)
   }
  })
 }
 function lounge(x,z,w=2.191,small=false){
  rug(x,z+.97,w+.71,2.936,spec.scheme%2?t.trim:'#bc7d53')
  sofa(x,z,w)
  table(x,z+1.455,w*.557,.71,.396)
  book(x-.189,.403,z+1.41,t.trim,-.171)
  cup(x+.166,.402,z+1.486)
  plant(x+.381,z+1.347,.267,.401,true)
  action(x-.177,.585,z+1.591,'Читать газету',s=>s.paper(),1.343,'paper')
  if(!small)lamp(x-w*.5-.275,z+.042)
 }
 function kitchen(x,z,w=2.66){
  cabinet(x,z,w)
  basin(x-.21,.912,z+.049)
  coffee(x+w*.33,.914,z)
  plant(x-w*.385,z,.333,.918,true)
  if(z< -Z+.8){
   // Keep the view over the sink clear. Crockery and herbs sit on
   // the counter, leaving the reveal and window frame unobstructed.
   box(t.milk,x,1.046,z-.31,w-.071,.258,.026,'tile',false)
   for(let i=0;i<3;i++)cup(x+.286+i*.148,.918,z-.151,pick())
   soft(t.oak,x+.423,.919,z+.118,.436,.023,.214,'oak')
   return
  }
  box(t.oak,x,1.631,z-.169,w,.046,.235,'oak')
  for(let i=0;i<6;i++)cup(x-1.09+i*.129,1.66,z-.147,pick())
  // Open shelving, glazed tile and the same 91 cm working height.
  box(t.milk,x,1.247,z-.309,w-.089,.665,.03,'tile',false)
  for(let j=0;j<3;j++){
   const at=x-.775+j*.56
   box(j===2?t.trim:t.wood,at,2.147,z-.156,.547,.58,.314,'oak')
   box(j===2?t.seat:t.oak,at,2.147,z+.008,.496,.526,.02,'oak')
   box(t.gold,at,1.951,z+.036,.144,.022,.029,'steel')
  }
  K.rod(t.ink,x-.257,1.459,z-.198,x+.386,1.459,z-.198,.021)
  for(let i=0;i<3;i++){
   const off=x-.108+.162*i
   box(i===0?t.accent:t.wood,off,1.348,z-.177,.026,.221,.019,'oak')
   ball(i===0?t.sun:t.oak,off,1.198,z-.177,.069,.117,.036)
  }
  for(let j=0;j<3;j++)tube(pick(),x+w*.319-j*.164,1.757,z-.166,.123,.221)
 }
 function bath(x,z,w){
  cabinet(x+.25,z+.44,1.28,.856,.511)
  basin(x+.25,.862,z+.464)
  box(t.oak,x+.25,1.751,z+.136,.872,.821,.044,'oak')
  box('#b1c8ce',x+.25,1.751,z+.164,.774,.729,.022,'steel')
  for(let i=0;i<2;i++)part('box','#dfece8',x+.203+i*.161,1.739,z+.178,.071,.651,.004,0,0,-.29,'steel',false)
  const u=x-w*.5+.493
  soft(t.milk,u,.503,z+.255,.495,.814,.26,'stone')
  ball(t.milk,u,.275,z+.489,.51,.441,.657)
  soft(t.milk,u,.457,z+.528,.528,.063,.607,'stone')
  obstacle(u,z+.456,.53,.819)
  const v=x+w*.5-.448
  if(w>3.34){
   soft(t.stone,v,.059,z+.717,.758,.116,1.257,'stone')
   tube(t.gold,v,1.264,z+.124,.03,1.612,'steel')
   rod(t.gold,v,2.069,z+.124,v,2.069,z+.482,.032)
   tube(t.gold,v,2.053,z+.484,.189,.035,'steel')
   const curtain=animated('soft',t.seat,v,1.069,z+1.22,.744,1.839,.039)
   let open=false
   action(v,1.248,z+1.23,()=>open?'Задвинуть шторку':'Отодвинуть шторку',()=>open=!open)
   ticks.push(dt=>{
    curtain.scale.x+=((open?.15:.744)-curtain.scale.x)*(1-Math.exp(-dt*8))
    curtain.position.x=v+(.744-curtain.scale.x)*.5
   })
   obstacle(v,z+.715,.756,1.26)
  }
  rug(x,z+1.398,1.248,.648)
 }
 return {stove,art,featureWall,rug,plant,pendant,lamp,cup,book,shelves,table,sofa,chair,bed,cabinet,basin,coffee,board,consoleDesk,clock,lounge,kitchen,bath,pick}
}
