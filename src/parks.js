// Walk surfaces share the live Parkland plan. Keep the front gate, walking ring
// and eye-level clearance free even on the most elaborate garden layout.
;(()=>{
const PI=Math.PI
const jets=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(),new T.Vector3(0,2,.5),new T.Vector3(0,0,1)),12,.032,5,false)
const stream=new T.ShaderMaterial({
 uniforms:{time:DistrictPlans.clock,night:glazingNight},
 vertexShader:`
 varying vec2 st;varying vec3 tint;
 void main(){
  st=uv;tint=instanceColor;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 varying vec2 st;varying vec3 tint;uniform float time,night;
 void main(){
  float flow=.5+.5*sin(st.x*51.-time*12.+sin(st.y*6.28)*1.47);
  gl_FragColor=vec4(mix(tint,vec3(.8,.97,1.),flow*flow*.74)*(1.-night*.44),1.);
  #include <colorspace_fragment>
 }`
})
// A shared ring of inset pavers uses vertex colour; no per-paver draw calls.
function paverRing(){
 const position=[],colors=[],n=56
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){
  const h=2*PI/n,angle=(i+.5*(j%2))*h,a=angle+.003,b=angle+h-.003
  const u=.578+j*.088,v=u+.083
  const shade=((i+3*j)%7)*.016+.833
  for(let [t,r] of [[a,u],[a,v],[b,v],[a,u],[b,v],[b,u]]){
   position.push(Math.sin(t)*r,0,Math.cos(t)*r)
   colors.push(shade,shade,shade)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
const pavers=paverRing(),stoneMat=new T.MeshLambertMaterial({vertexColors:true})
// Folded, tapered fronds, with a few cut leaflets on each edge.
// A whole frond is one instanced low-poly mesh, including the midrib.
function frond(){
 const pos=[],tint=[]
 const tip=t=>[0,1.92*t-2.01*t*t,t]
 const tri=(a,b,c,l)=>{
  pos.push(...a,...b,...c)
  for(let i=0;i<3;i++)tint.push(l*(i===2?.78:.98),l,l*.86)
 }
 const n=7
 for(let i=0;i<n;i++)for(let s of [-1,1]){
  const t=i/n,u=(i+1)/n,d=.076*Math.sin(PI*t)
  const edge=(f,r)=>[s*r,tip(f)[1]-r*.61,f]
  tri(tip(t),tip(u),edge(u,.074*Math.sin(u*PI)),.89)
  tri(tip(t),edge(u,.074*Math.sin(u*PI)),edge(t,d),.91)
  const a=edge(t,d*.49),b=edge(Math.min(t+.147,.999),d*.67)
  const c=edge(t+.148,.154*(.36+.64*Math.sin(PI*t)))
  if(i<n-1)tri(a,b,c,.94+(i%3)*.063)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.computeVertexNormals()
 return g
}
const palmLeaf=frond()
// Use the same local frame for a round footprint and its visual mesh.
// Nested place() transforms, parcel rotation and regional scale are applied once.
function oval(d,kind,x,y,z,rx,h,rz=rx,turn=0){
 d.solid(kind,x,y,z,2*rx,h,2*rz,turn,null,true)
}
function boulder(d,color,x,y,z,rx,ry,rz,turn){
 const geo=Math.sin(turn*8.7)>0?schist:flint
 d.retain(()=>d.add(color,geo,x,y,z,rx,ry,rz,0,turn,0,stoneFinish),1)
 oval(d,'rock',x,y,z,rx*.927,ry*1.56,rz*.932,turn)
}
function garden(d){
 const {A,B,C,k,l,v,small,plus,full,shade,post,flower,detail,bench,box,tube,ball,beam,pine,glow,
 add,place,cream}=d
 const botanical=k===31,big=k===30,waterColor=A?'#3aaea7':B?'#48b5cd':'#2babb8'
 const wood=A?'#963c25':B?'#754429':'#ad6b3d',trim=A?'#423c38':B?'#2a625a':'#275469',gold='#ce9342'
 const path=A?'#e9cb9f':B?'#efdab7':'#e9dcc3',base=A?'#648e3a':B?'#58823b':'#62964c'
 const shrub=(x,z,w,h,D,c='#487734')=>{
  box(c,x,.074+h/2,z,w,h,D)
  box('#679942',x,.069+h,z,w+.005,.027,D+.006)
 }
 function blossom(x,y,z,r,m){
  const set=[['#6e9936','#9fbe4f','#608937'],['#e9779f','#ffb6c2','#bf4867'],['#527531','#82a139','#6c8d31'],
    ['#c35428','#ef8437','#cb6530'],['#4b8c62','#74ab5b','#437848']][m]
  const trunk=m===4?'#cab996':'#764428'
  tube(trunk,x,y+r*1.19,z,.034,r*2.39)
  for(let i=0;i<3;i++){
   const a=2.094*i+x*16,dx=Math.sin(a)*r*.456,dz=Math.cos(a)*r*.443,h=y+r*(2.128+i*.265)
   beam(trunk,x,y+r*1.307,z,x+dx,h,z+dz,.035)
   d.retain(()=>ball(set[i],x+dx,h,z+dz,r*.697,r*.836,r*.673),i===2?1:0)
   detail(()=>add(set[i],oakLeaves,x+dx,h,z+dz,r*.764,r*.872,r*.707,0,a,0,foliageMat))
  }
  d.retain(()=>ball(set[1],x,y+r*2.993,z,r*.736,r*.793,r*.781))
  detail(()=>add(set[1],oakLeaves,x,y+r*3,z,r*.813,r*.844,r*.876,0,r*61,0,foliageMat))
 }
 function palm(x,y,z,h,r){
  const top=y+h
  tube('#855238',x,y+h/2,z,.027,h)
  for(let i=0;i<4;i++)tube('#b68a58',x,top-(i+.5)*h*.195,z,.031,.023)
  for(let i=0;i<15;i++){
   const fill=['#539c40','#97af2b','#407430','#2b7c48'][i%4]
   const len=r*(.792+.071*(i%4)),elevation=-.57+.843*(i%5)/4
   d.retain(()=>add(fill,palmLeaf,x,top,z,len,len,len,elevation,i*2.399,0,foliageMat),i<8&&r>.17?0:1)
  }
  ball('#90ab35',x,top+.021,z,r*.274,r*.547,r*.268)
  for(let i=0;i<3;i++)ball('#bd762f',x+.034*Math.sin(2.1*i),top-.016,z+.034*Math.cos(2.1*i),.028)
 }
 function jet(x,y,z,a,h,len,w=.184){
  d.retain(()=>detail(()=>add('#77daec',jets,x,y,z,w,h,len,0,a,0,stream)),1)
 }
 function disk(c,x,y,z,r,h){
  add(c,parkDisc,x,y,z,r,h,r)
 }
 function gate(x,z,h){
  box(trim,x,.07+h*.5,z,.065,h,.065)
  box(gold,x,.078+h,z,.079,.02,.082)
  if(B||botanical)ball(cream,x,.12+h,z,.047)
  else glow('#ffca6c',x,.043+h,z+.032,.037,.044,.018)
 }
 if(d.features?.commons){
  disk(base,0,.072,0,.579,.073)
  return {trim,gold,wood,path,base,waterColor,shrub,blossom,palm,jet,disk}
 }
 // A freestanding sample in the catalogue has no surveyed parcel.
 box('#44653d',0,.02,0,1.957,.055,1.955)
 box(base,0,.053,0,1.947,.041,1.937)
 disk('#b39e82',0,.08,0,.849,.023)
 // A single surface for the whole circular walk, warm grout in the joints.
 add(path,pavers,0,.094,0,1,.132,1,0,0,0,stoneMat)
 disk(base,0,.099,0,.579,.019)
 box(path,0,.083,.889,.289,.024,.189)
 for(let i=0;i<3;i++)box('#ac9678',0,.096,.847+.051*i,.288,.003,.006)
 shade(0,-.001,0,2.36,2.366)
 for(let s of [-1,1]){
  for(let t of [-1,1]){
   const i=(s===1?1:0)+(t===1?2:0),x=s*.731,z=t*.728,r=(t<0?.193:.163)-((s<0)?.009:0)
   const m=A?[1,2,3,1][i]:B?[0,2,1,4][i]:[4,0,2,3][i]
   shade(x,.076,z,.527,.493)
   if((C&&botanical)||(botanical&&t>0&&s>0))palm(x,.077,z,t<0?.668:.428,.212)
   else if((C&&t<0&&!botanical)||(A&&s<0&&t<0&&big))pine(x,.074,z,i===1?.962:.833)
   else blossom(x,.074,z,r,m)
   if(!small){
    shrub(.689*s,.889*t,.383,.089,.104)
    flower(s*.872,t<0?.085:.081,t*.577,.097,(l+i+v)%4)
   }
   if(plus){
    flower(.536*s,.084,.762*t,.081,(v+(s>0?2:0))%4)
   }
  }
  bench(.903*s,.074,.014,-s*PI/2,.356)
  post(.862*s,.347,l>=3?.49:.412,trim,.074)
  if(plus)post(.866*s,-.352,.474,trim,.074)
  gate(s*.203,.923,!small?.19:.123)
  if(full){
   shrub(s*.372,.918,.274,.095,.088)
   shrub(.913*s,-.658,.083,.137,.453)
   for(let j=0;j<4;j++)ball(j%2?'#ef7d59':'#ffd548',s*(.267+j*.063),.187,.917,.034,.038,.033)
  }
 }
 if(plus){
  bench(0,.076,-.909,0,.368)
  for(let s of [-1,1])flower(s*.341,.081,-.879,.088,v+1)
 }
 return {trim,gold,wood,path,base,waterColor,shrub,blossom,palm,jet,disk}
}
// Small parks keep a shared path and public entrance. The objects inside
// the inner 0.57 plot units are independent of the shape of the walk.
const valance=new T.CylinderGeometry(.182,1,1,2,1,true,0,PI/6)
function commons(d,g){
 const {features,l,A,B,v,small,plus,full,cream,ink,pi,box,beam,tube,glow,ball,add,detail,place,retain,motion,water,cap}=d
 const {gold,trim,wood,path,disk,jet,waterColor}=g
 const green=A?'#1f796f':B?'#426986':'#23888b'
 const red=A?'#d14231':B?'#a4333e':'#e46c32'
 const brass='#f2b547',black='#30394a',saffron='#f69d2c',pine='#294b43'
 // Scaled to the same seated height as a pupil. The seat and rider share
 // a single transform, including the hand contacts on both swing chains.
 function rider(y,coat,hat,hold){
  const skin=B?'#d79768':A?'#f4b882':'#a76849'
  box(coat,0,y+.054,0,.084,.094,.063)
  box(skin,0,y+.132,.011,.075,.075,.074)
  box('#452a24',0,y+.14,-.021,.083,.076,.031)
  ball(hat,0,y+.171,0,.059,.043,.057)
  detail(()=>{
   box(hat,0,y+.159,.045,.083,.011,.047)
   for(const s of [-1,1]){
    box('#3e2e2b',s*.018,y+.133,.049,.007,.012,.005)
    const x=hold?s*.072:s*.045,z=hold?.002:.056
    beam(coat,s*.041,y+.086,0,x,y+.061,z,.028)
    ball(skin,x,y+.058,z,.015)
    beam(ink,s*.034,y+.014,0,s*.044,y-.004,.055,.031)
    beam(ink,s*.044,y-.002,.055,s*.046,y-.052,.073,.027)
    box(cream,s*.046,y-.053,.083,.031,.022,.043)
   }
  })
 }
 if(features?.form==='play'){
  disk(green,0,.114,0,.546,.038)
  disk('#ebba76',0,.137,0,.526,.016)
  // A-frame and hanging seat, with a slowly varying swing amplitude.
  const seat=green,x=.199,z=-.037,h=.58
  oval(d,'deck',0,.135,0,.527,.02)
  d.solid('swing',x,.287,z,.169,.136,.102)
  disk('#ca7152',x,.15,z,.257,.012)
  for(const s of [-1,1]){
   for(const j of [-1,1]){
    const a=x+s*.153
    d.solid('post',a,.248,z+j*.166,.043,.21,.088)
    beam(wood,a,.144,z+j*.197,a,h,z,.035)
    box(green,a,.169,z+j*.19,.052,.06,.052)
   }
   beam(red,x+s*.153,.334,z-.124,x+s*.153,.334,z+.124,.021)
  }
  box(red,x,h,z,.389,.039,.047)
  place(x,h-.022,z,0,()=>{
   const theta=t=>Math.sin(t*2.431)*(.47+.134*Math.sin(t*.447)+.124*Math.sin(t*.155))
   motion((m,t)=>m.makeRotationX(theta(t)),()=>{
    for(const s of [-1,1])beam(black,s*.072,0,0,s*.072,-.291,0,.01)
    box(seat,0,-.298,0,.17,.022,.098)
    box(brass,0,-.295,.046,.17,.024,.018)
    rider(-.286,'#4b6ba9',saffron,true)
   },'swing')
  })
  // Little lookout tower and a shallow curved chute with raised sides.
  place(-.22,0,-.122,0,()=>{
   d.solid('slide',0,.306,0,.251,.294,.231)
   d.solid('slide',0,.265,.261,.187,.212,.353)
   d.solid('slide',0,.246,-.19,.245,.205,.176)
   box(wood,0,.413,0,.253,.047,.224)
   for(const s of [-1,1])for(const j of [-1,1]){
    box(green,s*.111,.39,j*.095,.032,.507,.031)
    box(brass,s*.111,.52,j*.095,.049,.045,.041)
   }
   for(const s of [-1,1]){
    box(red,s*.116,.482,0,.029,.123,.194)
    beam(cream,s*.12,.164,-.274,s*.12,.445,-.105,.024)
   }
   for(let j=0;j<5;j++)box(wood,0,.181+j*.052,-.269+j*.033,.251,.024,.057)
   const pts=[[.092,.432],[.146,.412],[.306,.227],[.391,.197],[.448,.194]]
   for(let j=1;j<pts.length;j++){
    const [z,y]=pts[j-1],[w,h]=pts[j]
    beam(brass,0,y,z,0,h,w,.169,.016)
    for(const s of [-1,1])beam(red,s*.086,y+.023,z,s*.086,h+.023,w,.019,.054)
   }
   box(green,0,.639,0,.293,.04,.266)
   add(red,cone,0,.729,0,.209,.163,.197,0,.48)
   ball(brass,0,.823,0,.033)
   if(!small){
    tube(brass,0,.883,0,.009,.144)
    box(green,.064,.939,0,.128,.063,.013)
   }
  })
  if(plus)for(const s of [-1,1])place(s*.122,0,.419,0,()=>{
   tube(wood,0,.177,0,.033,.08)
   tube(s>0?green:red,0,.235,0,.064,.053)
   if(full)ball(cream,0,.277,0,.034)
  })
  return small?.862:.993
 }
 if(features?.form==='carousel'){
  // The platform coasts to a stop for boarding. Cabin lights and the
  // marquee stay on the stationary canopy above the rotating horses.
  const skirt=.71+.018*l
  oval(d,'carousel',0,.169,0,.541,.11)
  disk(green,0,.125,0,.551,.051)
  disk(brass,0,.161,0,.496,.027)
  disk('#894429',0,.191,0,.475,.041)
  disk('#d5924e',0,.214,0,.461,.015)
  if(!small)for(let j=0;j<20;j++)place(0,0,0,j*pi/10,()=>glow('#ffb44c',0,.189,.473,.022,.023,.013))
  tube(green,0,.44,0,.108,.596)
  for(const y of [.258,.596,skirt-.064])tube(gold,0,y,0,.126,.038)
  for(let j=0;j<6;j++)place(0,0,0,j*pi/3,()=>{
   box(cream,0,.435,.099,.06,.278,.024)
   glow('#ffd66b',0,.453,.115,.047,.074,.009)
  })
  const turn=t=>{
   const s=Math.min(21,Math.max(0,t%27-3)),a=s<3?s*s/6:s>18?18-(21-s)**2/6:s-1.5
   return a*pi*2/9
  }
  motion((m,t)=>m.makeRotationY(turn(t)),()=>{
   const n=plus?6:4
   for(let j=0;j<n;j++)place(0,0,0,2*pi*j/n,()=>{
    const R=.349
    tube(gold,.071,.467,R,.011,.522)
    place(0,.344,R,pi/2,()=>{
     motion((m,t)=>m.makeTranslation(0,.041*Math.sin(j*pi+3*turn(t)),0),()=>{
      const hide=j%2?'#b77142':'#fff2d4',mane=j%2?'#603123':'#98582d'
      ball(hide,0,0,0,.066,.06,.121)
      box(j%2?green:red,0,.047,-.009,.108,.029,.121)
      beam(hide,0,0,.06,0,.091,.104,.067)
      ball(hide,0,.094,.127,.043,.048,.058)
      box(mane,0,.106,.088,.061,.039,.043)
      beam(mane,0,.019,-.076,0,-.051,-.139,.035)
      for(const s of [-1,1]){
       beam(hide,s*.03,-.016,.052,s*.031,-.062,.114,.026)
       beam(hide,s*.03,-.016,-.063,s*.032,-.079,-.068,.026)
       if(!small)box(ink,s*.037,.104,.132,.007,.013,.011)
      }
      if(j===0||j===n/2||full&&j===1)rider(.064,j?red:green,j?green:brass,false)
     },'horse')
    })
   })
  },'roundabout')
  disk(green,0,skirt-.008,0,.515,.083)
  disk(gold,0,skirt-.047,0,.519,.021)
  retain(()=>{
   for(let j=0;j<12;j++){
    const a=pi*j/6
    add(j%2?cream:red,valance,0,skirt+.153,0,.525,.238,.525,0,a)
    place(0,0,0,a+pi/12,()=>{
     ball(j%2?red:cream,0,skirt+.016,.492,.136,.056,.042)
     if(!small)glow('#ffcf75',0,skirt-.019,.528,.027,.037,.016)
    })
   }
  })
  tube(brass,0,skirt+.279,0,.103,.036)
  add(green,cap,0,skirt+.294,0,.083,.068,.083)
  tube(gold,0,skirt+.415,0,.009,.207)
  ball(gold,0,skirt+.516,0,.023)
  box(red,.073,skirt+.464,0,.146,.075,.014)
  if(full)glow('#f5cc40',.147,skirt+.465,0,.022,.074,.016)
  return skirt+.546
 }
 if(features?.form==='stream'){
  // A low stepped spring, with two drifting fish in front of the bridge.
  disk(trim,0,.114,0,.547,.054)
  water(0,.147,0,.529,waterColor)
  for(let j=0;j<26;j++){
   const a=j*pi/13
   const x=.526*Math.sin(a),z=.526*Math.cos(a)
   if(Math.abs(z-.049)>.13)boulder(d,j%3?'#8c7965':'#bba381',x,.154,z,.065+.014*Math.cos(3*a),.056+.016*Math.cos(3*a),.063,a)
  }
  for(let j=0;j<3;j++){
   const r=.184-j*.024,h=.193+j*.101,x=-.12+.071*j,z=-.243-.058*j
   boulder(d,'#777e71',x,h-.053,z,r*1.27,.137,r*.93,j*.471)
   disk(j%2?'#8f9790':'#9e9b8a',x,h+.034,z,r,.045)
   water(x,h+.058,z,r*.91,waterColor)
   const bottom=j?h-.056:.144
   box('#89dcd3',x-.027,(bottom+h+.06)*.5,z+r*.91,.116,h+.06-bottom,.024,-.12)
   detail(()=>{
    for(let i=0;i<5;i++)ball('#d2f7eb',x-.069+.023*i,bottom+.014,z+r,.027,.014+.007*(i%2),.029)
   })
  }
  // Slender pines grow from the rear stones, leaving a view under the arch.
  for(const s of [-1,1]){
   const x=s*.263,z=-.266,h=.35+(s>0?.16:0)+l*.041
   tube(wood,x,h*.5+.103,z,.029,h)
   oval(d,'tree',x,h*.5+.103,z,.029,h)
   for(let j=0;j<3;j++){
    const u=x+(j%2?.088:-.06)
    beam(wood,x,h-.071+j*.067,z,u,h+j*.067,z-.025,.021)
    add([pine,'#49854d','#83a83d'][j],oakLeaves,u,h+.037+j*.067,z-.021,.155-j*.018,.081,.106)
   }
  }
  const rail=A?red:B?green:wood
  const deck=j=>.202+.112*(1-(j/6)**2)
  for(let j=-6;j<=6;j++){
   const x=j*.063,h=deck(j)
   d.solid('deck',x,h,.049,.064,.031,.164)
   if(j%3===0)for(const s of [-1,1])d.solid('post',x,h+.045,.049+s*.078,.022,.164,.026)
   box(wood,x,h,.049,.063,.031,.164,0,0,-j*.095)
   for(const s of [-1,1]){
    if(j%3===0){
     box(rail,x,h+.045,.049+s*.078,.023,.164,.025)
     ball(brass,x,h+.13,.049+s*.078,.017)
    }
    if(j<6)beam(rail,x,h+.11,.049+s*.078,x+.063,deck(j+1)+.11,.049+s*.078,.018)
   }
  }
  for(const s of [-1,1]){
   place(.311*s,.158,.239,0,()=>{
    for(let j=0;j<4;j++)tube('#65923d',.037*j*s-.08*s,.007,j*.027,.041,.011)
    ball('#faa4a7',-.037*s,.036,.026,.031,.03,.043)
   })
   motion((m,t)=>{
    const a=t*(s>0?.51:-.644)+(s>0?pi:0)
    return m.makeRotationY(Math.atan2(-.183*Math.sin(a),.078*Math.cos(a))+(s<0?pi:0))
     .setPosition(.183*Math.cos(a),.159,.288+.077*Math.sin(a))
   },()=>{
    ball(s>0?red:brass,0,0,0,.019,.007,.044)
    ball(cream,0,.003,.012,.021,.006,.009)
    box(s>0?red:brass,0,0,-.043,.031,.008,.022)
   },'fish')
  }
  if(plus)for(const s of [-1,1]){
   tube(trim,.438*s,.231,-.071,.026,.181)
   glow('#ffe59b',.438*s,.346,-.071,.07,.076,.068)
   box(pine,.438*s,.398,-.071,.103,.029,.103)
  }
  if(full)jet(.063,.446,-.372,-.27,.144,.162)
  return .82+.042*l
 }
}
DistrictPlans.register(6,['Сквер у воды','Цветущий сквер','Сад фонтанов','Вечерняя площадь'],d=>{
 const {A,B,C,l,small,plus,full,steel,silver,ink,cream,porcelain,leaf,sea,brick,teal,pi,detail,box,tube,ball,place,
  drum,add,glow,shade,pool,beam,hoop,cap,water,oct,flower,bulb,ring,taper,metal,dome,post,plant}=d
 const {wood,path,trim,gold,base,waterColor,jet,disk}=garden(d)
 if(d.features?.form&&d.features.form!=='fountain')return commons(d,{wood,path,trim,gold,base,waterColor,jet,disk})
 const r=.295+.041*l
 oval(d,'fountain',0,.164,0,r+.025,.123)
 disk(trim,0,.138,0,r+.017,.076)
 disk(path,0,.164,0,r+.008,.071)
 disk(B?gold:trim,0,.195,0,r+.017,.027)
 disk(cream,0,.214,0,r+.025,.021)
 water(0,.225,0,r-.014,waterColor)
 if(plus){
  const bg=A?'#6b8755':B?'#815238':'#c0814d'
  for(let i=0;i<12;i++)place(0,0,0,(i+.5)*pi/6,()=>{
   box(bg,0,.184,r+.011,.042,.079,.028)
   if(i%3===1)glow('#fec265',0,.186,r+.026,.028,.047,.017)
  })
  pool(0,.251,.035,r*2.62,r*2.56)
 }
 for(let i=0;i<(small?6:12);i++){
  let a=i*(small?pi/3:pi/6)+pi/12,R=.535
  const x=R*Math.sin(a),z=R*Math.cos(a)
  if(full&&i%3===0)flower(x,.11,z,.069,1+i%3)
  else{
   ball(i%2?'#538533':'#75a436',x,.148,z,.071,.058,.076)
   detail(()=>{for(let j=-1;j<=1;j++)ball(i%2?'#ffefcd':'#ec7459',x+j*.032,.191-j*j*.011,z+.028*Math.sin(i+j),.024,.029,.029)})
  }
 }
 if(A){
  // Bamboo cascade, stepping rocks and a lit stone lantern.
  for(let i=0;i<8;i++){
   const a=i*2.4015,R=.067+.072*(i%3)
   boulder(d,i%2?'#757267':'#9c9a86',R*Math.cos(a),.241,R*Math.sin(a)-.046,.096,.057+i*.024,.098,a)
  }
  const h=.36+l*.111,x=.081,z=-.064
  add('#b2a68c',taper,x,h*.5+.113,z,.084,h-.21,.086)
  for(let i=0;i<3;i++)add(i===2?'#615754':'#8b8376',oct,x,h-.082+i*.047,z,.107+.023*i,.048,.1+.023*i)
  d.retain(()=>glow('#ffd56e',x,h+.114,z,.159,.174,.159))
  for(let s of [-1,1])for(let a of [-1,1])box(trim,x+s*.084,h+.113,z+a*.084,.025,.196,.026)
  box('#645449',x,h+.206,z,.272,.032,.265)
  d.retain(()=>add('#39494a',cone,x,h+.292,z,.215,.188,.219,0,.323))
  tube(gold,x,h+.389,z,.034,.063)
  ball(gold,x,h+.425,z,.03)
  for(let i=0;i<l+1;i++){
   const u=-.122-.043*(i%2),v=-.102+.082*i,Y=h+.035-.053*i
   tube(i%2?'#71923a':'#96a441',u,Y*.5+.105,v,.026,Y-.213)
   tube('#394e28',u,Y+.004,v,.023,.007)
   for(let j=0;j<2;j++)tube('#677132',u,Y-.092-.073*j,v,.028,.015)
   if(i===0||i===2){
    beam('#b9a647',u,Y-.037,v,u,Y-.068,v+.115,.044)
    beam('#a3e1ec',u,Y-.064,v+.116,u,.234,v+.146,.016)
    ball('#e1f5e6',u,.229,v+.146,.047,.014,.037)
   }
  }
  if(!small)for(let i=0;i<5;i++){
   const a=i*.667-.992
   const u=(r-.095)*Math.cos(a),v=(r-.088)*Math.sin(a)
   tube('#80a835',u,.238,v,.053,.009)
   if(i%2===0)ball('#f5a9b7',u,.259,v,.029,.032,.029)
  }
  if(full)for(let s of [-1,1])jet(s*.067,.23,.118,s*.662,.213,.221)
  return Math.max(.856,h+.482)
 }
 if(B){
  const n=small?1:l===2?2:3
  drum('#bd9257',0,.286,0,.117,.106)
  for(let j=0;j<n;j++){
   const y=.294+j*.177,r=.193-j*.041
   d.retain(()=>add('#e0b37c',taper,0,y+.069,0,r*.511,.157,r*.518))
   for(let a=0;a<8;a++)place(0,0,0,a*pi/4,()=>tube(cream,0,y+.071,r*.453,.016,.137))
   drum(gold,0,y+.129,0,r*.819,.05)
   d.retain(()=>disk(cream,0,y+.151,0,r,.026))
   water(0,y+.168,0,r-.018)
   if(!small)for(let a=0;a<6;a++){
    const t=(a+j*.5)*pi/3
    const y0=j===0?.224:y-.008
    beam('#b3e7eb',Math.sin(t)*r,y+.16,Math.cos(t)*r,Math.sin(t)*(r+.031),y0,Math.cos(t)*(r+.031),.013)
   }
  }
  const y=.294+n*.177
  d.retain(()=>tube(gold,0,y+.077,0,.047,.162))
  d.retain(()=>add('#ffc674',sphere,0,y+.187,0,full?.111:.072,full?.111:.072,full?.111:.072,0,0,0,bulb))
  if(full)for(let i=0;i<2;i++)add(gold,ring,0,y+.187,0,.156,.159,.112,i?-.663:.663,.271)
  for(let i=0;i<4+l*2;i++){
   const a=i*pi*2/(4+l*2)
   jet(.142*Math.sin(a),.229,.142*Math.cos(a),a,.161+.049*l+(i%2?.063:0),r-.186)
   ball('#d2f4f3',Math.sin(a)*(r-.048),.234,Math.cos(a)*(r-.048),.029,.017,.031)
  }
  return Math.max(.837,y+.389)
 }
 const h=.586+l*.072
 drum(ink,0,.272,0,.142,.11)
 drum(gold,0,.345,0,.123,.047)
 for(let i=0;i<l;i++){
  const a=(i-1.5)*.497
  add([sea,gold,'#d75632',ink][i],ring,0,h-.057,0,.264,.321,.309,a,i*.41,-a*.723,metal)
 }
 // The whole armillary sphere sits on one stand. Duplicating those
 // legs for every ring left several finishes at the same depth.
 for(const s of [-1,1]){
  beam(steel,s*.059,.341,0,s*.039,h-.215,s*.051,.036)
  if(plus)ball(gold,s*.039,h-.215,s*.051,.027)
 }
 add('#ffcb61',sphere,0,h-.057,0,.103,.114,.103,0,0,0,bulb)
 for(let i=0;i<l*2+2;i++){
  const a=i*pi/(l+1)
  jet(.082*Math.sin(a),.236,.082*Math.cos(a),a,.176+(i%2?.081:0),r-.142)
 }
 return Math.max(.887,h+.364)
})
// Curved eaves, a cast-iron octagonal pavilion and a tensile canopy use
// different profiles, all within the existing circular pedestrian route.
function curvedTile(){
 const g=new T.BoxGeometry(1,1,1,8,1,8),a=g.attributes.position
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i),top=a.getY(i)>0
  const y=top?1:.14*((x*x+z*z)*4-1)
  a.setXYZ(i,top?x*.38:x,y,top?z*.22:z)
 }
 g.computeVertexNormals();return g
}
function sail(){
 const g=new T.BoxGeometry(1,1,1,8,1,8),a=g.attributes.position
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i)
  a.setXYZ(i,x*(.878+.488*z*z),x*z*.576+(.015*a.getY(i)),z*(.82+.72*x*x))
 }
 g.computeVertexNormals();return g
}
const upturn=curvedTile(),awning=sail(),bandRoof=new T.CylinderGeometry(.217,1,1,8)
DistrictPlans.register(30,['Парк отдыха','Садовый павильон','Парк с эстрадой','Праздничный парк'],d=>{
 const {A,B,C,l,small,plus,full,steel,silver,ink,cream,porcelain,leaf,sea,teal,pi,detail,box,tube,ball,place,arch,
  drum,disc,add,glow,shade,pool,beam,hoop,cap,water,oct,flower,bulb,ring,taper,metal,dome,post,plant,rail,fence,pine,bench,flat}=d
 const {wood,path,trim,gold,base,waterColor,jet,disk}=garden(d)
 if(A){
  // Timber pavilion on stone piles. A bowed plank bridge connects the path
  // to its deck without putting any part of the roof across the promenade.
  const red='#c6422b',blue='#263f48',black='#352e2c',Z=-.176,h=.479+l*.081
  disk('#756a54',0,.139,0,.535,.08)
  water(0,.186,0,.509,'#319f9d')
  for(let i=0;i<20;i++){
   const a=.267+i*(2*pi-.534)/19
   boulder(d,i%3?'#777569':'#968a75',.534*Math.sin(a),.187,.534*Math.cos(a),.069,.056+(i%3)*.017,.061,a)
  }
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    const x=(.212+.056*j)*s,z=.251-j*.142
    tube(j%2?'#6ca93c':'#559049',x,.202,z,.045,.012)
    if(j%2)ball('#f88da5',x,.221,z,.031,.038,.036)
   }
   for(let j of [-1,1]){
    const x=s*.209,z=Z+.149*j
    oval(d,'post',x,.27,z,.042,.22)
    d.retain(()=>tube(ink,x,.199,z,.049,.166))
    tube(red,x,(h+.261)*.5,z,.029,h-.261)
    for(let y of [.32,h-.047])tube(gold,x,y,z,.036,.029)
    box(black,x,h-.077,z,.052,.036,.153)
    box(red,x,h-.032,z,.168,.044,.06)
   }
   if(plus){
    tube(gold,.272*s,h-.101,Z+.191,.007,.132)
    add('#ff9d50',sphere,.272*s,h-.203,Z+.191,.047,.076,.047,0,0,0,bulb)
    tube(ink,.272*s,h-.262,Z+.191,.028,.023)
   }
   place(.238*s,0,Z,pi/2,()=>rail(0,.289,0,.291,4,red))
  }
  box(black,0,.247,Z,.553,.044,.404)
  box(wood,0,.279,Z,.561,.029,.417)
  d.solid('deck',0,.279,Z,.561,.04,.417)
  detail(()=>{for(let i=0;i<11;i++)box('#bf7853',0,.294,Z-.185+.037*i,.551,.011,.031)})
  fence(0,.301,Z-.17,.442,6,red,.127)
  if(!small){
   const x=-.08
   drum(black,x,.344,Z,.033,.091)
   drum('#c78751',x,.391,Z,.095,.017)
   oval(d,'table',x,.35,Z,.095,.091)
   for(let a of [-1,1])drum(cream,x+a*.046,.415,Z,.014,.029)
   for(let a of [-1,1])box('#e4a848',x+a*.145,.319,Z,.082,.039,.111)
  }
  // Curvature is shared by planks, handrails and post footings.
  const bridge=i=>[.181+.127*i+.077*Math.sin(i*pi),.561-.532*i]
  for(let i=0;i<12;i++){
   const [y,z]=bridge((i+.5)/12),[dy,dz]=bridge(i/12)
   d.solid('deck',0,y,z,.232,.033,.046)
   for(const s of [-1,1])d.solid('rail',s*.116,y+.066,z,.022,.13,.046)
   d.retain(()=>box('#ca7741',0,y,z,.232,.033,.043,Math.atan2(y-dy,dz-z)))
   for(let s of [-1,1]){
    const x=s*.116,[a,b]=bridge((i+1)/12)
    beam(red,x,dy+.116,dz,x,a+.116,b,.022)
    beam(red,x,dy-.01,dz,x,a-.01,b,.024)
    if(i%3===0){
     box(red,x,dy+.055,dz,.023,.169,.023)
     ball(gold,x,dy+.144,dz,.018)
    }
   }
  }
  for(let i=0;i<(full?2:1);i++){
   const s=i?.638:1,y=h+i*.217,R=.709*s,D=.521*s
   box(red,0,y-.028,Z,R*.843,.067,D*.839)
   box(gold,0,y+.004,Z,R*.888,.022,D*.883)
   add(blue,upturn,0,y,Z,R,.215*s,D)
   for(let side of [-1,1]){
    beam('#63767c',-R*.179,y+.223*s,Z+side*D*.092,-R*.5,y+.034*s,Z+side*D*.5,.017)
    beam('#63767c',R*.179,y+.223*s,Z+side*D*.092,R*.5,y+.034*s,Z+side*D*.5,.017)
    for(let j=0;j<7;j++)beam('#536668',R*(j-3)*.143,y+.009,Z+side*D*.495,R*(j-3)*.057,y+.212*s,Z+side*D*.109,.009)
   }
   box(blue,0,y+.224*s,Z,R*.556,.044,.077)
  }
  tube(gold,0,h+(full?.424:.29),Z,.019,.146)
  ball(gold,0,h+(full?.493:.366),Z,.034)
  pool(0,.229,.008,.756,.728)
  return Math.max(1.016,h+(full?.552:.433))
 }
 if(B){
  const green='#226157',brass='#bb8034',steel='#2a4748'
  const h=.673+.071*l,r=.361
  for(let i=0;i<3;i++)add(i===1?'#b58962':path,oct,0,.139+.059*i,0,.526-i*.031,.063,.526-i*.031,0,pi/8)
  add('#a9693c',oct,0,.285,0,.411,.033,.411,0,pi/8)
  for(let j=0;j<3;j++)oval(d,'deck',0,.139+.059*j,0,.51-j*.031,.063)
  oval(d,'deck',0,.285,0,.401,.033)
  for(let i=0;i<8;i++)place(0,0,0,i*pi/4,()=>{
   const x=.141,z=.341
   oval(d,'post',x,.366,z,.037,.224)
   tube(green,x,.277+(h-.277)*.5,z,.025,h-.246)
   add(cream,taper,x,.356,z,.042,.147,.042)
   for(let u of [.438,h-.112,h-.036])tube(brass,x,u,z,.033,.029)
   for(let a of [-1,1])beam(green,x,h-.154,z,x+a*.11,h-.017,z,.019)
   if(i!==0){
    rail(0,.305,z,.259,5,green)
    detail(()=>{for(let j=0;j<3;j++)hoop(brass,(j-1)*.079,.379,z,.037,.054,0)})
   }
   if(plus){
    tube(ink,0,h-.081,z+.029,.007,.126)
    add('#ffe196',sphere,0,h-.136,z+.029,.038,.046,.038,0,0,0,bulb)
   }
  })
  if(!small){
   // Upright piano, its keys, pedals and a piano stool.
   place(-.034,.309,-.136,.324,()=>{
    box('#422c24',0,.114,0,.367,.231,.126)
    box('#8c5436',0,.187,.067,.315,.082,.019)
    box('#3d2623',0,.233,0,.398,.022,.143)
    box(ink,0,.127,.083,.347,.022,.083)
    box(cream,0,.139,.108,.307,.011,.047)
    for(let i=-6;i<=6;i++)if(i%4!==0)box(ink,.023*i,.147,.094,.011,.013,.031)
    for(let s of [-1,1])box(brass,.027*s,.019,.097,.018,.016,.056)
    tube(steel,0,.052,.213,.016,.094)
    drum(wood,0,.102,.213,.073,.021)
   })
  }
  for(let i=0;i<8;i++){
   const a=i*pi/4+.3927
   if(i!==0&&i!==7)flower(.527*Math.sin(a),.128,.527*Math.cos(a),.069,i%4)
  }
  add(green,oct,0,h,0,.481,.064,.481,0,pi/8)
  add(brass,oct,0,h+.036,0,.474,.023,.474,0,pi/8,0,metal)
  add('#347a69',bandRoof,0,h+.189,0,.512,.314,.512,0,pi/8,0,metal)
  for(let i=0;i<8;i++)place(0,h,0,i*pi/4+pi/8,()=>{
   beam(brass,0,.047,.511,0,.354,.109,.019)
   if(plus)ball(gold,0,.054,.504,.027)
  })
  if(full){
   add(cream,oct,0,h+.408,0,.11,.138,.11)
   for(let i=0;i<6;i++)place(0,h,0,i*pi/3,()=>glow('#ffcf83',0,.417,.109,.057,.096,.016))
   add(green,bandRoof,0,h+.542,0,.159,.154,.159)
  }
  tube(gold,0,h+(full?.663:.394),0,.016,.17)
  ball(gold,0,h+(full?.756:.478),0,.041)
  pool(0,.313,0,.813,.795)
  return h+(full?.835:.547)
 }
 // Open-air amphitheatre with a saddle roof and terraced seats.
 const h=.578+.071*l,seaBlue='#297583'
 disk('#8c755b',0,.132,0,.54,.061)
 disk('#d8c3a0',0,.164,0,.519,.026)
 box(wood,0,.21,-.201,.766,.118,.354)
 oval(d,'deck',0,.164,0,.519,.026)
 d.solid('deck',0,.21,-.201,.766,.15,.354)
 for(let i=-5;i<=5;i++)box(i%2?'#d99a58':'#b87540',i*.069,.276,-.2,.064,.019,.352)
 for(let s of [-1,1]){
  for(let j of [-1,1]){
   const x=.443*s,z=-.129+.241*j,y=h+s*j*.144
   oval(d,'post',x*.833,.31,z,.044,.286)
   beam(trim,x*.876,.218,z,x,y,z,.037)
   beam(path,x*.729,.238,z,x,y-.012,z,.029)
   tube(ink,x,y,z,.023,.099)
   ball(gold,x,y+.062,z,.024)
  }
  box(ink,.296*s,.381,-.244,.105,.194,.101)
  for(let j=0;j<2;j++)disc(steel,.296*s,.345+j*.083,-.188,.039,.02)
 }
 // Suspended shade includes its four edge cables and festoon lights.
 add(small?cream:full?'#e99546':'#f4cb8a',awning,0,h,-.129,.886,1,.482)
 for(let s of [-1,1]){
  for(let j=0;j<8;j++){
   const t=j/8-.5,T=t+.125
   const f=u=>[.886*u,h+u*s*.288,-.129+.241*s*(.82+.72*u*u)]
   beam(trim,...f(t),...f(T),.019)
   if(plus&&s===1){
    const [x,y,z]=f(t+.062)
    tube(ink,x,y-.036,z,.006,.073)
    add('#ffe361',sphere,x,y-.073,z,.022,.03,.022,0,0,0,bulb)
   }
  }
 }
 if(!small){
  for(let j=0;j<11;j++){
   const x=(j-5)*.055,H=.131+.18*(.5+.5*Math.cos(j*.703))
   panelBack(x,H)
  }
  function panelBack(x,H){
   box(seaBlue,x,.287+H/2,-.351,.042,H,.028)
   glow('#8ddacc',x,.281+H,-.351,.043,.013,.033)
  }
  tube(ink,-.071,.413,-.109,.008,.257)
  drum(steel,-.071,.297,-.109,.035,.02)
  beam(ink,-.071,.528,-.095,-.037,.549,-.143,.02)
 }
 for(let j=0;j<(small?1:2);j++){
  const y=.209+j*.052,r=.309+j*.144
  for(let i=-4;i<=4;i++)place(0,0,0,i*.289,()=>{
   const w=r*.266
   d.solid('seat',0,y+.018,r,w+.009,.12,.112)
   box(cream,0,y-.003,r,w+.009,.091+j*.077,.103)
   box(wood,0,y+.059,r,w,.034,.112)
   if(plus)box(i%3?'#df9653':teal,0,y+.096,r+.049,w,.074,.022)
  })
 }
 if(full){
  for(let s of [-1,1]){
   flower(.529*s,.112,.029,.071,1)
   plant(.23*s,.267,-.407,.27,2)
   box(seaBlue,.224*s,.502,-.36,.071,.407,.037)
  }
 }
 pool(0,.292,-.196,.845,.525)
 return Math.max(.993,h+.267)
})
const barrel=new T.CylinderGeometry(1,1,1,20,1,true,0,PI)
const greenhouseWall=new T.CylinderGeometry(1,1,1,24,1,true)
const geoCells=new Map()
const gardenGlass=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{night:glazingNight},
 vertexShader:`
 varying vec3 tone;varying float f;varying vec2 uv0;
 void main(){
  mat4 mv=modelViewMatrix*instanceMatrix;
  vec3 n=normalize(mat3(mv)*normal);
  f=abs(n.z);tone=instanceColor;uv0=uv;
  gl_Position=projectionMatrix*mv*vec4(position,1.);
 }`,
 fragmentShader:`
 varying vec3 tone;varying float f;varying vec2 uv0;uniform float night;
 void main(){
  float frost=pow(1.-f,1.7)*.41;
  float glint=1.-smoothstep(.008,.049,abs(.64-f+.093*uv0.y));
  vec3 c=mix(tone,vec3(.81,.994,.963),.47*glint+.68*frost);
  float lantern=.42+.58*abs(cos(uv0.x*18.8496));
  float wall=1.-smoothstep(.24,.94,uv0.y);
  vec3 indoor=mix(vec3(.042,.231,.198),vec3(.74,.407,.117),wall*lantern);
  gl_FragColor=vec4(c*(1.-night*.74)+night*indoor*.43,.267+frost+.214*glint);
  #include <colorspace_fragment>
 }`
})
DistrictPlans.register(31,['Сад редких растений','Оранжерея','Коллекция тропиков','Ботанический комплекс'],d=>{
 const {A,B,C,l,small,plus,full,steel,silver,ink,cream,porcelain,leaf,teal,pi,detail,box,tube,ball,place,
  drum,add,glow,shade,pool,beam,hoop,cap,water,oct,flower,bulb,ring,taper,metal,dome,post,plant,pane,
  rail,fence,pine,bench,flat,half,sign,door,disc,awning:canopy}=d
 const {wood,path,trim,gold,base,waterColor,jet,disk,palm}=garden(d)
 const c=A?'#1c655f':B?'#235946':'#d9ddda',light=A?'#a8cda7':B?'#f5d79d':'#407482'
 const sky=A?'#62d5be':B?'#7adad3':'#70c5e4'
 function fern(x,y,z,r,seed){
  for(let i=0;i<7;i++){
   const a=seed+.897*i,h=r*(.57+.16*(i%3))
   add(['#6aa63a','#9eaf3e','#347633','#43852b'][(i+seed)%4],sphere,x+r*.36*Math.sin(a),y+.59*h,z+r*.36*Math.cos(a),r*.264,h*.792,r*.216,.54+(i%2)*.41,a,0)
   if(i%3===2)ball(i===2?'#f27d1c':'#f06274',x+r*.498*Math.sin(a),y+h,z+r*.52*Math.cos(a),r*.163,r*.197,r*.154)
  }
 }
 function entry(z,h,w,word){
  for(let j=0;j<2;j++)box(j?cream:light,0,.132+.041*j,z+.05-j*.031,w+.113-j*.034,.045,.144-j*.036)
  box(c,0,.168+h*.5,z,w+.036,h,.078)
  for(let s of [-1,1]){
   pane(w*.236*s,.163+h*.484,z+.04,w*.373,h*.794,1,2,2,ink)
   panelHandle(w*.068*s)
  }
  function panelHandle(x){box(gold,x,.161+h*.442,z+.076,.013,.071,.02)}
  box(c,0,h+.162,z+.052,w+.077,.025,.145,.081)
  glow('#ffd581',0,h+.145,z+.074,w,.014,.019)
  pool(0,.186,z+.097,.429,.433)
  if(plus&&!(B&&full))sign(word,0,.218+h,z+.057,w+.083,.081,trim,gold)
 }
 disk(B?gold:trim,0,.122,0,.557,.051)
 disk(path,0,.148,0,.547,.024)
 shade(0,.162,0,1.124,1.124)
 for(let side of [-1,1]){
  for(let i=0;i<3;i++){
   const x=side*(.229+i*.102),z=.431-.104*i
   flower(x,.162,z,.092,(i+l)%4)
   if(plus)detail(()=>fern(x-side*.031,.166,z+.032,.116,i))
  }
  if(plus)place(side*.325,0,.399,side*.6,()=>{
   box(wood,0,.217,0,.024,.163,.024)
   box(cream,0,.306,0,.156,.072,.016,-.38)
   for(let i=0;i<2;i++)box(gold,-.005,.296+.022*i,.013-i*.009,.094-.018*i,.008,.007,-.38)
  })
 }
 for(let j=0;j<9;j++){
  const a=j*2.4
  add('#659737',sphere,Math.cos(a)*.173,.269+.013*(j%3),Math.sin(a)*.171-.054,.092,.137,.071,.008,a,.319)
 }
 for(let s of [-1,1]){glow('#ffe4a8',s*.108,.354,-.14,.041,.112,.049);pool(s*.104,.368,.054,.47,.432)}
 if(A){
  // Curved timber-and-glass houses linked by side galleries.
  function vault(x,z,r,h,depth,main){
   const y=.163+h,F=z+depth/2
   d.solid('greenhouse',x,.196+h*.5,z,2*r+.011,h,depth+.01)
   box(c,x,.19,z,r*2+.013,.064,depth+.025)
   add(sky,barrel,x,y,z,r,depth,r,0,pi/2,pi/2,gardenGlass)
   for(let s of [-1,1]){
    const u=x+s*r,w=z+s*depth/2
    add(sky,half,x,y,w,2*r,2*r,.016,0,s>0?0:pi,0,gardenGlass)
    add(sky,flat,x,.16+h/2,w,2*r,h,.02,0,s>0?0:pi,0,gardenGlass)
    add(sky,flat,u,.16+h/2,z,depth,h,.02,0,pi*s*.5,0,gardenGlass)
    box(wood,u,y,z,.021,.024,depth+.026)
    box(c,u,y-h*.47,z,.026,.021,depth+.026)
   }
   const n=main?4:2
   for(let j=0;j<=n;j++){
    const zz=F-j*depth/n,frame=(j===0||j===n)?c:light
    for(let s of [-1,1])d.retain(()=>box(frame,x+s*r,.16+h/2,zz,.018,h,.017),j===0||j===n?0:1)
    for(let i=0;i<10;i++){
     const point=a=>[x+r*Math.cos(a),y+r*Math.sin(a),zz]
     d.retain(()=>beam(frame,...point(i*pi/10),...point((i+1)*pi/10),.015),j===0&&main?0:j===0||j===n?1:2)
    }
   }
   for(let j=1;j<6;j++){
    const a=j*pi/6
    box(j===3?c:light,x+r*Math.cos(a),y+r*Math.sin(a),z,.012,.015,depth+.014)
   }
   if(main){
    palm(x+.055,.211,z-.083,h*.964,.127)
    if(!small)palm(x-.093,.211,z+.036,h*.819,.103)
    for(let j=-1;j<=1;j++)fern(x+j*.114,.23,z+.063,.123,3+j)
    for(let s of [-1,1])glow('#ffda80',s*.09,y+.1,z,.018,.019,depth*.761)
    box(wood,x,y+r+.024,z,.124,.034,depth*.861)
    for(let i=0;i<6;i++)box(light,x,y+r+.046,z+depth*(i-.5*5)/7,.138,.018,.032,.147)
    entry(F,.284,.224,'MIDORI')
    if(full)for(let s of [-1,1]){
     tube(c,x+.138*s,y+.19,F,.014,.278)
     ball(gold,x+.138*s,y+.348,F,.027)
     glow('#ffdf8a',x+.138*s,y+.22,F,.022,.06,.022)
    }
   }else{
    for(let j=-1;j<=1;j++)fern(x,.215,z+.117*j,.117,3+j)
    plant(x,.166,F+.037,r*1.618,1)
   }
  }
  const h=.297+.092*l
  vault(0,-.051,.218,h,.635,true)
  for(let s of [-1,1]){
   if(l>=3||l===2&&s<0)vault(.339*s,-.081,.124,h*.544,.391,false)
   else {
    pine(.339*s,.163,-.139,.593)
    fern(.335*s,.168,.036,.127,2)
   }
   if(plus)fern(.168*s,.171,-.399,.14,1)
  }
  return Math.max(.945,.201+h+(full?.387:.286))
 }
 if(B){
  // A Victorian palm house. The cast iron ribs follow the glass, leaving
  // clear sightlines to the indoor palms, large ferns and lantern.
  const r=.226+.025*l,y=.393+.071*l,z=-.066
  oval(d,'greenhouse',0,.296,z,r+.022,.24)
  disk(cream,0,.228,z,r+.027,.126)
  disk(c,0,.274,z,r+.031,.049)
  add(sky,greenhouseWall,0,(y+.251)*.5,z,r,y-.251,r,0,0,0,gardenGlass)
  add('#8fdacd',dome,0,y,z,r,r*.942,r,0,0,0,gardenGlass)
  palm(.057,.266,z-.045,y*.733,.183)
  palm(-.11,.267,z+.025,y*.556,.111)
  for(let i=0;i<8;i++){
   const a=.785*i
   fern(Math.sin(a)*r*.681,.293,z+Math.cos(a)*r*.646,.109,i)
  }
  for(let i=0;i<12;i++)place(0,0,z,i*pi/6,()=>{
   d.retain(()=>box(c,0,(y+.25)*.5,r,.019,y-.25,.021),i%2?1:0)
   box(light,0,y-.036,r,.037,.067,.037)
   const f=t=>[0,y+r*.934*Math.sin(t),r*Math.cos(t)]
   for(let j=0;j<6;j++)d.retain(()=>beam(c,...f(j*pi/12),...f((j+1)*pi/12),.016),i%2?2:1)
   if(plus)glow('#ffe596',0,y+.039,r+.007,.021,.054,.022)
  })
  hoop(c,0,(y+.25)*.5,z,r+.002,.165)
  hoop(gold,0,y-.081,z,r+.005,.244)
  hoop(c,0,y,z,r+.016,.566)
  hoop(light,0,y+.61*r,z,.773*r,.197)
  const capY=y+r*.875
  if(!small){
   disk(c,0,capY+.018,z,.152,.063)
   drum(gold,0,capY+.11,z,.109,.137)
   for(let i=0;i<8;i++)place(0,capY,z,i*pi/4,()=>glow('#ffdd95',0,.119,.109,.06,.099,.019))
   add(c,cap,0,capY+.175,z,.149,.129,.149)
   tube(gold,0,capY+.341,z,.013,.132)
   ball(gold,0,capY+.418,z,.032)
  }else ball(gold,0,capY+.052,z,.051)
  if(plus)for(let s of [-1,1]){
   const x=.368*s,t=.436,z=-.068
   disk(c,x,.204,z,.158,.086)
   fern(x,.261,z,.162,3)
   add(sky,greenhouseWall,x,.333,z,.14,.191,.14,0,0,0,gardenGlass)
   add(sky,dome,x,t,z,.145,.179,.145,0,0,0,gardenGlass)
   for(let i=0;i<8;i++)place(x,0,z,i*pi/4,()=>{
    box(c,0,.333,.139,.017,.221,.018)
    beam(c,0,t,.141,0,t+.129,.093,.014)
    beam(c,0,t+.129,.093,0,t+.184,0,.014)
   })
   hoop(gold,x,t,z,.151,.225)
   ball(gold,x,t+.194,z,.024)
  }
  entry(r+z+.043,.288,.214,'PALMA')
  if(full){
   for(let s of [-1,1]){
    tube(c,.174*s,.339,.353,.021,.369)
    ball(gold,.174*s,.537,.353,.031)
   }
   box(c,0,.496,.346,.423,.028,.159)
   add(cream,bandRoof,0,.562,.34,.232,.116,.123)
   box(c,0,.632,.342,.108,.023,.077)
   sign('PALMA',0,.497,.459,.28,.076,c,gold)
  }
  return Math.max(.969,capY+(small?.122:.483))
 }
 // Climate domes. Build triangular glass cells between staggered rings.
 function domeCell(x,z,r,h,b,smallDome){
  const rows=smallDome?3:4,sides=smallDome?8:12
  oval(d,'greenhouse',x,b,z,r+.01,h)
  const color=smallDome?'#7dcdbf':sky
  const frame=smallDome?'#d1ddc0':c
  disk(light,x,(.158+b)/2,z,r+.012,b-.151)
  disk(c,x,b,z,r+.013,.029)
  if(!smallDome){
   palm(x+.017,b,z-.124,h*.658,.17)
   palm(x-.124,b,z+.046,h*.456,.105)
  }
  for(let i=0;i<6;i++){
   const a=i*pi/3
   fern(x+r*.577*Math.sin(a),b+.023,z+r*.49*Math.cos(a),r*.327,i)
  }
  const key=rows*100+sides
  if(!geoCells.has(key)){
   const coords=[]
   for(let i=0;i<rows;i++)for(let j=0;j<sides;j++){
    const a=grid(i,j),b=grid(i,j+1),f=grid(i+1,j),g=grid(i+1,j-1)
    coords.push(...a,...b,...f)
    if(i<rows-1)coords.push(...a,...f,...g)
   }
   const mesh=new T.BufferGeometry()
   mesh.setAttribute('position',new T.Float32BufferAttribute(coords,3))
   mesh.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:coords.length/3},(_,j)=>[(coords[3*j]+1)*.5,coords[3*j+1]]).flat(),2))
   mesh.computeVertexNormals()
   geoCells.set(key,mesh)
  }
  function grid(i,j){
   const a=(j+i*.5)*pi*2/sides,t=i*pi*.5/rows
   return [Math.sin(a)*Math.cos(t),Math.sin(t),Math.cos(t)*Math.cos(a)]
  }
  add(color,geoCells.get(key),x,b,z,r,h,r,0,0,0,gardenGlass)
  function pt(i,j){
   const [u,v,w]=grid(i,j)
   return [x+r*u,b+h*v,z+r*w]
  }
  const thickness=smallDome?.01:.013
  for(let i=0;i<rows;i++)for(let j=0;j<sides;j++){
   const a=pt(i,j),u=pt(i+1,j)
   beam(frame,...a,...pt(i,j+1),thickness)
   d.retain(()=>beam(frame,...a,...u,thickness),smallDome?2:j%3?1:0)
   if(i+1<rows)beam(frame,...pt(i,j+1),...u,thickness)
   if(i===2&&!smallDome&&j%2===0)add('#bef5c9',sphere,...a,.017,.021,.017,0,0,0,bulb)
  }
  drum(light,x,b+h,z,.05,.041)
  glow('#a1eddb',x,b+h+.027,z,.053,.027,.053)
 }
 const h=.346+l*.087,r=.306+l*.025,Z=-.073
 domeCell(0,Z,r,h,.234,false)
 for(let s of [-1,1]){
  const x=s*.343
  if(plus||(s<0&&l===2))domeCell(x,.145,.168,.271,.206,true)
  else fern(x,.173,.216,.115,4)
 }
 entry(Z+r,.222,.193,'BIOS')
 if(full){
  const y=h+.25
  for(let s of [-1,1])tube(light,s*.086,y+.032,Z,.009,.117)
  drum(gold,0,y+.083,Z,.123,.024)
  add(sky,cap,0,y+.094,Z,.088,.067,.088)
 }
 return Math.max(.953,h+(full?.447:.326))
})
})()
