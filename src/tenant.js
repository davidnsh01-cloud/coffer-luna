// A room is materialised from the owner's small floor plan only on entry.
// The editor and this builder share a grid in metres and identical wall edges.
const Tenant=(()=>{
 const U=PlotBook.unit,pi=Math.PI,half=pi/2
 const home=k=>k===1||k===39
 const local=(plan,i)=>({x:(i%plan.w+.5-plan.w*.5)*U,z:(plan.h*.5-.5-Math.floor(i/plan.w))*U})
 function shell(spec,property,address){
  if(!property||property.kind!==spec.k)return spec
  const q=property.plan,W=q.w*U/2,Z=q.h*U/2,mine=property.owner===uid
  const title=mine?(spec.k===1?'Моя квартира':'Мой дом'):'В гостях'
  return {...spec,address,custom:q,width:W,depth:Z,area:Math.round(W*Z*4),wing:false,hall:0,divider:0,style:mine?(home(spec.k)?'Мой проект':'Своя планировка'):'План владельца',
   scheme:q.finish,cx:0,rightEdge:W,stairs:false,layout:6,main:home(spec.k)?title:spec.k===34?'Касса АЗС':'Торговый зал',kind:home(spec.k)?'home':'store'}
 }
 function outline(K,F,wall,windowBay){
  const {spec:s,theme:t,box}=K,{width:W,depth:Z,custom:q}=s
  for(const a of [-1,1]){
   wall(t.wall,a*(W+.552)*.5,Z,W-.552,.169,false)
   windowBay(a*W/2,-Z,W,0,t.wall,false,home(s.k))
   windowBay(-W,a*Z/2,Z,1,t.wall,false,home(s.k))
  }
  wall(t.wall,W,0,.157,2*Z,false)
  const x0=-W,z0=Z
  // Merge adjacent spans. On a free end the cap and panelling extend
  // past the plaster by 14 and 9 mm so their end faces never coincide.
  const spans=new Set(q.walls.map(([a,b,d])=>a+'/'+b+'/'+d))
  for(const [a,b,d] of q.walls){
   const has=step=>spans.has((a+step*d)+'/'+(b+step*(1-d))+'/'+d)
   if(has(-1))continue
   let cells=1
   while(has(cells))cells++
   const length=U*cells,xx=x0+U*(a+.5*d*cells),zz=z0-U*(b+(d?0:cells*.5))
   wall(t.wall,xx,zz,d?length:.113,d?.113:length)
   if(d){
    box(t.trim,xx,.47,zz,length+.018,.84,.127,'oak')
    box(t.gold,xx,.909,zz,length+.028,.022,.162,'steel')
   }else{
    box(t.trim,xx,.47,zz,.127,.84,length+.018,'oak')
    box(t.gold,xx,.909,zz,.162,.022,length+.028,'steel')
   }
  }
  const room=home(s.k)
  for(const a of [-1,1])for(const b of [-1,1])F.pendant((a>0?W:-W)*.527,b*Z*.494,a<0,room?7.9:10.34)
  F.art(W-.106,1.65,-Z*.344,1.44,.91,-half,1)
  F.clock(0,2.21,-Z+.097)
  if(!room){
   K.brand=s.k===34?MainStreet.stationName(currentCell,current()?.lots?.[s.address],cur().properties?.[s.address],s.address)+'  •  95':'ЛАВКА'
   K.sign(.015,2.264,-Z+.17,2.11,.348,0,K.brand,t.trim,t.milk,true)
  }
  for(const a of [-1,1]){
   box(t.wood,W-.024,1.271,a*Z*.73,.11,2.533,.144,'oak')
   box(t.trim,.002,2.691,a*Z*.728,W*2,.121,.162,'oak')
  }
  K.tags.push([0,Z-.936,s.main])
 }
 function furniture(K,F){
  const {spec:s,theme:t,soft,contact,obstacle,action,part}=K
  const q=s.custom,f=()=>s.id===id?cur().properties?.[s.address]:null
  const mine=()=>f()?.owner===uid
  const show=()=>mine()?MayorDesk.property(s.address):MayorDesk.shopping(s.address)
  let stocks=0
  for(const [a,b,turn,key] of q.items){
   const pos=local(q,b*q.w+a),yaw=turn*half,co=Math.cos(yaw),sn=Math.sin(yaw)
   let {x,z}=pos
   const X=(u,v)=>x+co*u+sn*v,Z=(u,v)=>z+co*v-sn*u
   const rect=(color,u,y,v,w,h,d,mat='oak',shape='box',tilt=0)=>part(shape,color,X(u,v),y,Z(u,v),w,h,d,tilt,yaw,0,mat)
   const label=(u,y,v,w,h,text,c=t.trim)=>K.sign(X(u,v),y,Z(u,v),w,h,yaw,text,c,t.milk,true)
   const bounds=(w,d)=>{
    contact(x,z,(turn%2?d:w)+.45,(turn%2?w:d)+.43,.016)
    obstacle(x,z,turn%2?d:w,turn%2?w:d)
   }
   const use=(txt,fn,r=1.91,role='object',height=1.08)=>action(x,height,z,txt,fn,r,role)
   if(key==='lamp'){F.lamp(x,z);continue}
   if(key==='fern'){F.plant(x,z,.966,0,true);continue}
   if(key==='bed'){
    x+=sn*U/2;z+=co*U/2
    bounds(1.26,2.11)
    rect(t.oak,0,.706,-.994,1.28,1.231,.092)
    rect(t.trim,0,.287,0,1.255,.316,2.053)
    rect('#fff5df',0,.51,0,1.214,.221,1.959,'linen','pillow')
    rect(t.seat,0,.612,.307,1.238,.152,1.357,'linen','pillow')
    rect(t.accent,0,.682,.755,1.231,.031,.322,'linen','soft')
    for(let d of [-1,1])rect(t.milk,d*.283,.665,-.665,.555,.164,.39,'linen','pillow',-.103)
    use('Отдохнуть',r=>r.sit(x,z,yaw,.899),2.04,'seat')
   }else if(key==='seat'||key==='sofa'){
    const w=key==='seat'?.921:1.342
    bounds(w,.767)
    for(const side of [-1,1]){
     for(const edge of [-1,1])rect(t.oak,(w*.5-.146)*side,.131,.249*edge,.062,.243,.063)
     rect(t.seat,(w*.5-.079)*side,.428,0,.166,.483,.765,'linen','soft')
     rect(t.seat,side*w*.154,.421,.096,w*.366,.146,.527,'linen','pillow')
    }
    rect(t.seat,0,.266,0,w-.056,.242,.743,'linen','soft')
    rect(t.seat,0,.676,-.299,w,.71,.19,'linen','pillow',-.096)
    rect(t.accent,w*.265,.717,-.148,.293,.298,.119,'linen','pillow',-.193)
    use('Сесть',r=>r.sit(x+sn*.099,z+co*.099,yaw,1.226),1.71,'seat')
   }else if(key==='table'||key==='desk'){
    const w=key==='table'?1.18:1.299,h=key==='table'?.754:.894
    bounds(w,.746)
    for(let i of [-1,1])for(let j of [-1,1])rect(t.oak,i*w*.391,h/2,j*.272,.074,h,.076)
    rect(t.wood,0,h-.038,0,w,.076,.74)
    F.book(X(.279,-.078),h+.028,Z(.279,-.078),t.trim,yaw)
    F.cup(X(-.298,0),h,Z(-.298,0))
    use(key==='table'?'Почитать новости':mine()?'Открыть чертёж':'План этажа',r=>key==='table'?r.paper():mine()?MayorDesk.design(s.address):Rooms.floorMap())
   }else if(['rack','cooler','book','cabinet'].includes(key)){
    const rack=key==='rack'||key==='cooler',closed=key==='cabinet',steel=key==='cooler'
    const frame=steel?t.ink:t.oak
    bounds(1.226,.454)
    rect(frame,0,.907,-.207,1.216,1.811,.061)
    for(const dir of [-1,1])rect(frame,dir*.573,.948,0,.07,1.884,.459)
    for(let j=0;j<=4;j++)rect(steel?t.milk:t.wood,0,.176+j*.412,0,1.176,.063,.463)
    if(closed){
     for(let i of [-1,1]){
      rect(t.wood,i*.279,.986,.198,.546,1.604,.067)
      rect(t.gold,i*.071,.974,.25,.024,.144,.054,'steel')
     }
     if(mine())use('Сменить образ',()=>MayorDesk.style())
    }else if(rack){
     label(0,1.781,.244,1.109,.157,s.k===34?'В ДОРОГУ':steel?'СВЕЖЕЕ':'ЛАВКА')
     if(steel)rect('#fbf7d4',0,1.69,.173,1.07,.044,.045)
     const number=stocks++
     stockDisplay(K,f,number,X,Z,yaw)
     use(()=>!mine()?'Купить продукты':Rooms.active?.parcel?'Выложить · '+E.life.goods[Rooms.active.parcel.g]:'Запасы и поставки',
       r=>mine()?fillRack(r,()=>MayorDesk.supply(s.address)):show(),1.92,'stock')
    }else{
     for(let j=0;j<4;j++)for(let l=0;l<11;l++){
      const h=.208+K.rnd()*.128
      rect([t.trim,t.milk,t.accent,t.seat,t.gold][(j*3+l)%5],(l-5)*.089,.217+h/2+j*.412,.042,.078,h,.228,'linen')
      rect(t.gold,(l-5)*.089,.266+j*.412,.157,.058,.02,.005)
     }
     use('Открыть газету',r=>r.paper())
    }
   }else if(key==='counter'){
    bounds(1.354,.673)
    rect(t.oak,0,.422,0,1.301,.816,.606)
    for(let j=-6;j<=6;j++)rect(t.wood,j*.092,.416,.311,.079,.707,.021)
    rect('#ece6da',0,.913,0,1.362,.112,.684,'stone','soft')
    rect(t.ink,.291,1.022,.044,.295,.104,.211,'steel')
    rect(t.ink,.291,1.164,.044,.092,.213,.07,'steel')
    rect(t.ink,.291,1.281,.044,.487,.281,.051,'steel','soft',.115)
    rect('#81e5d2',.291,1.281,.075,.418,.223,.016,'paint','box',.115)
    rect('#36454c',-.253,.986,.055,.311,.025,.258,'steel')
    rect('#cd604d',-.253,1.001,.064,.194,.006,.019)
    label(0,.55,.356,.731,.183,'КАССА')
    if(!K.register){K.register={a,b,x,z,turn};checkoutDisplay(K,f,X,Z,yaw)}
    use(()=>{
     if(!mine())return s.k===34?'Купить бензин':'Купить продукты'
     const o=f()?.queue?.[0]
     if(!o)return 'Открыть кассу'
     return K.line?.waiting?'Принять '+o.bill+' ◈ · '+E.life.goods[o.g]:'Касса · '+f().queue.length+' в очереди'
    },r=>mine()&&K.line?.waiting?MayorDesk.ring(s.address):show(),2.03,'till')
   }else{
    const fridge=key==='fridge',radio=key==='radio'
    const w=fridge?.769:1.162,h=fridge?1.902:.906
    bounds(w,.676)
    rect(fridge?t.milk:t.wood,0,h/2,0,w,h,.652,fridge?'steel':'oak','soft')
    rect(fridge?t.trim:t.oak,0,h*.588,.332,w-.04,.038,.034)
    if(fridge){
     rect(t.ink,-.251,h*.783,.366,.035,.351,.053,'steel')
     label(0,1.612,.349,.266,.111,'ICE')
     use('Проверить запасы',r=>r.read('Кухня',[nameOf(id),'Запас еды в городе · '+E.stats(cur(),sWorld()).food]))
    }else{
     rect(t.milk,0,h+.031,0,w+.071,.059,.714,'stone')
     if(radio){
      rect('#865135',0,1.191,0,.72,.458,.286,'oak','soft')
      rect('#402f29',0,1.19,.146,.623,.358,.02)
      for(let i=0;i<9;i++)rect('#ae8548',-.239+i*.038,1.19,.165,.012,.312,.019)
      for(let j of [-1,1])rect('#dbc284',.216,1.186+.082*j,.175,.088,.088,.031,'steel','ball')
      use('Радио · звуки города',()=>WorldAudio.play('radio'))
     }else{
      F.basin(x,h+.058,z)
      F.cup(X(.453,0),h+.063,Z(.453,0))
      use('Налить кофе',r=>r.drink(V(X(.453,0),h+.15,Z(.453,0))))
     }
    }
   }
  }
  if(!home(s.k))K.line=customers(K,f)
  if(s.k===33)deliveries(K,f)
 }
 // The delivery hatch shares the reserved entrance cell. It cannot be
 // walled away by editing the sales floor. Stock moves only at a shelf.
 function deliveries(K,query){
  const {spec:s,theme:t}=K,x=.638,z=s.depth-.17
  const at=()=>Rooms.active?.K===K?Rooms.active:null
  const next=()=>{
   const f=query()
   return f?.owner===uid&&f.byHand?f.boxed?.findIndex(n=>n>0)??-1:-1
  }
  K.box(t.trim,x,1.37,z,.178,.58,.12,'steel')
  K.glowBox('#57acd7',x,1.429,z-.062,.146,.368,.019)
  for(const j of [-1,1])K.box(t.milk,x+j*.022,1.462,z-.074,.069,.011,.012)
  K.box(t.ink,x,1.166,z-.064,.114,.074,.016,'steel')
  const ready=K.animated('ball','#fcbe67',x,1.166,z-.075,.046,.046,.023)
  K.ticks.push(()=>{ready.visible=next()>=0})
  const label=()=>at()?.parcel?'Вернуть коробку':next()>=0?'Взять · '+E.life.goods[next()]:'Поставки'
  const slot=K.action(x,1.411,z-.094,label,r=>{
   if(r.parcel){r.parcel.drop(r);r.post('Коробка у входа');return}
   const g=next()
   if(g<0){MayorDesk.supply(s.address);return}
   const grip=K.bundle??=makeParcel(K)
   grip.show(r,g,query().crateRev||0)
   r.post('К стеллажу · '+E.life.goods[g]+' × '+E.life.pack[g],1.34)
   WorldAudio.play('crate')
  },1.58,'box')
  slot.enabled=()=>query()?.owner===uid&&!!query()?.byHand
 }
 function makeParcel(K){
  const root=new T.Group(),up=V(),motion=V(),seq=new T.Quaternion(),pose=new T.Euler()
  K.scene.add(root);root.visible=false
  const mat=K.keep(new T.MeshPhongMaterial({shininess:14})),m=new T.Matrix4(),shade=new T.Color()
  function batch(shape,w){
   const mesh=K.keep(new T.InstancedMesh(K.unit[shape],mat,w))
   mesh.count=0;mesh.frustumCulled=false;root.add(mesh)
   return (c,x,y,z,w,h,d,angle=0)=>{
    m.makeRotationZ(angle).scale(up.set(w,h,d)).setPosition(x,y,z)
    mesh.setMatrixAt(mesh.count,m);mesh.setColorAt(mesh.count++,shade.set(c))
   }
  }
  const wood=batch('soft',50),oval=batch('ball',64),cloth=MayorDesk.dye||'#34505b',skin=MayorDesk.skin
  wood('#855537',0,-.065,0,.393,.018,.264)
  for(const a of [-1,1]){
   for(let j=0;j<3;j++){
    const c=['#af7848','#c69059','#d59f67'][j]
    wood(c,0,j*.046-.044,.126*a,.41,.041,.012)
    wood(c,.192*a,j*.046-.044,0,.014,.041,.249)
   }
   for(const b of [-1,1]){
    wood('#ae7445',a*.179,0,.11*b,.026,.152,.023)
    oval('#6c5c50',a*.179,.043,b*.133,.008,.008,.002)
   }
   oval(skin,a*.219,-.018,.057,.049,.112,.098,-a*.187)
   oval(skin,a*.201,.037,.055,.031,.069,.034,a*.78)
   for(let n=0;n<4;n++)oval(skin,a*.214,-.036,.009+.021*n,.034,.072,.021,-a*.32)
   oval(cloth,a*.245,-.105,.105,.094,.194,.099,a*.338)
  }
  wood('#377967',0,.003,.136,.137,.069,.006)
  for(let j=-2;j<=2;j++)wood('#fff2ce',j*.018,.002,.141,.012,.038-.005*Math.abs(j),.004)
  const base=[root.children[0].count,root.children[1].count]
  function fill(g){
   root.children.forEach((b,i)=>{b.count=base[i]})
   for(let j=0;j<E.life.pack[g];j++){
    const x=g===0?(j%3-1)*.112:(j%2-.5)*.148,z=(Math.floor(j/(g===0?3:2))-.5)*.108
    if(g===0){
     oval('#ba743c',x,.036,z,.122,.123,.10,-.24)
     for(let k=-1;k<=1;k++)oval('#ebbb75',x+.008,.092-.005*Math.abs(k),z+k*.024,.076,.009,.012,-.24)
    }else if(g===1){
     oval(j%3?'#c84326':'#eca331',x,.047,z,.117,.116,.111)
     oval('#698437',x+.016,.107,z,.053,.015,.018,.44)
    }else{
     wood('#23544b',x,.038,z,.128,.154,.091)
     wood('#dcbd7f',x,.102,z,.134,.024,.096)
    }
   }
   for(const b of root.children){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
  }
  const carrying={g:null,root,
   show(r,g,rev){
    fill(g);Object.assign(carrying,{g,rev,since:r.time,busy:false});r.parcel=carrying;root.visible=true
   },
   drop(r){root.visible=false;r.parcel=null},
   pose(r,stride){
    const f=cur().properties?.[r.g.index]
    if(!f?.byHand||!(f.boxed?.[this.g]>0)||this.rev!==(f.crateRev||0)){this.drop(r);return}
    const age=Math.min(1,Math.max(0,(r.time-this.since)*3.7)),beat=r.travel*5.23
    const bob=stride*Math.sin(beat)
    const tall=r.eye.aspect<1,depth=tall?.784:.628
    const y=(tall?-.424:-.276)-.303*(1-age)**2+.007*bob
    // Camera-relative tabletop space avoids clipping through a shelf on approach.
    const scale=.398
    root.scale.setScalar(scale)
    motion.set(.009*bob,y,-depth).multiplyScalar(scale)
    root.position.copy(r.eye.position).add(motion.applyQuaternion(r.eye.quaternion))
    seq.setFromEuler(pose.set(.056+.013*Math.cos(beat)*stride,.014*bob,-.014*bob))
    root.quaternion.copy(r.eye.quaternion).multiply(seq)
   }
  }
  return carrying
 }
 async function fillRack(r,show){
  const q=r.parcel
  if(!q){show();return}
  if(q.busy)return
  q.busy=true
  const done=await act('mayorUnpack',r.spec.address,{g:q.g,rev:q.rev})
  q.busy=false
  if(Rooms.active!==r)return
  if(done){
   q.drop(r);WorldAudio.play('crate')
   r.post('На полке · '+E.life.goods[q.g]+' × '+E.life.pack[q.g],1.71)
  }
 }
 // The customer and cashier see the same order from opposite sides.
 function checkoutDisplay(K,query,X,Z,yaw){
  const blank=()=>{}
  const screen=K.print(X(.291,.087),1.281,Z(.291,.087),.424,.224,yaw,blank,true,256)
  const back=K.print(X(.291,.013),1.281,Z(.291,.013),.385,.184,yaw+pi,blank,true,256)
  const goods=[]
  function product(g,shape,color,u,y,v,w,h,l,tilt=0){
   const el=K.animated(shape,color,X(u,v),y,Z(u,v),w,h,l)
   el.rotation.set(0,yaw,tilt,'YXZ');el.visible=false;goods.push([g,el])
  }
  const u=-.226
  product(0,'ball','#c47f3e',u,1.079,.064,.311,.15,.174)
  for(const j of [-1,0,1])product(0,'ball','#edc078',u+j*.068,1.143,.063,.025,.021,.082,j*.14)
  for(const j of [-1,1]){
   product(1,'ball',j>0?'#b9442c':'#ed9541',u+j*.054,1.062,.062,.107,.114,.105)
   product(1,'leaf','#70873e',u+j*.054+.011,1.12,.062,.054,.013,.027,.4)
  }
  product(2,'soft','#335a4a',u,1.125,.061,.16,.245,.11)
  product(2,'soft','#f5e2b7',u,1.117,.117,.135,.091,.012)
  product(2,'soft','#a87245',u,1.254,.061,.165,.022,.106)
  product(3,'soft','#d4ceaf',u,1.018,.061,.148,.019,.174)
  let prev
  K.ticks.push(()=>{
   const f=query(),item=K.line?.waiting&&f?.queue?.[0],lit=K.spec.powered
   const key=String(lit)+'/'+(item?item.key+'/'+item.g+'/'+item.bill:f?.open?'ready':'off')
   if(key===prev)return
   prev=key
   for(const [g,el] of goods)el.visible=!!item&&item.g===g
   const render=(ctx,w,h)=>{
    ctx.fillStyle='#0c2931';ctx.fillRect(0,0,w,h)
    if(!lit)return
    ctx.fillStyle='#85cfb7';ctx.fillRect(0,0,w,6)
    ctx.font='600 23px system-ui';ctx.fillText(item?E.life.goods[item.g].toUpperCase():K.brand,16,41)
    ctx.fillStyle='#e3f8cc';ctx.font='bold 42px system-ui'
    ctx.fillText(item?item.bill+' ◈':f?.open?'ГОТОВО':'ПАУЗА',16,94)
    ctx.fillStyle=item?'#ffc66a':'#78d6bc';ctx.fillRect(w-46,h-34,23,9)
   }
   screen.userData.repaint(render);back.userData.repaint(render)
  })
 }
 function sWorld(){return s}
 function stockDisplay(K,query,number,X,Z,yaw){
  const plans=K.spec.custom.items.filter(v=>v[3]==='rack'||v[3]==='cooler').length
  const mat=K.keep(new T.MeshPhongMaterial({shininess:21}))
  const m=new T.Matrix4(),color=new T.Color(),size=V(),batches=[]
  const make=(geo,capacity)=>{
   const batch=K.keep(new T.InstancedMesh(geo,mat,capacity))
   batch.count=0;batch.frustumCulled=false;batch.castShadow=batch.receiveShadow=true
   K.scene.add(batch);batches.push(batch)
   return (c,x,y,z,w,h,d,skew=0)=>{
    m.makeRotationY(yaw+skew).scale(size.set(w,h,d)).setPosition(X(x,z),y,Z(x,z))
    batch.setMatrixAt(batch.count,m);batch.setColorAt(batch.count++,color.set(c))
   }
  }
  const box=make(K.unit.soft,98),oval=make(K.unit.ball,162)
  const general=K.spec.k===33
  const tags=general?[0,1,2].map((g,j)=>K.sign(X(-.32,.239),.176+(2-j)*.412,Z(-.32,.239),.309,.064,yaw,'','#fae8bc','#413727')):[]
  let sig='',price=''
  function load(){
   const f=query()
   if(!f)return
   if(general&&price!==f.price.join()){
    price=f.price.join()
    tags.forEach((tag,g)=>tag.userData.repaint((p,w,h)=>{
     p.fillStyle='#f5dfb7';p.fillRect(0,0,w,h)
     p.fillStyle='#3f3626';p.textAlign='center';p.textBaseline='middle';p.font='bold '+Math.round(h*.61)+'px "Segoe UI", sans-serif'
     p.fillText(E.life.goods[g]+'    '+f.price[g]+' ◈',w/2,h/2,w*.93)
    }))
   }
   const next=general?f.stock.join():f.stock[3]
   if(next===sig)return
   sig=next
   for(const batch of batches)batch.count=0
   // One unit corresponds to one facing, with the surplus in the back row.
   // The last loaf appears once, even if a second rack is added.
   for(let row=0;row<4;row++){
    const g=[2,1,0,0][row],n=Math.ceil((f.stock[g]-number)/plans)
    const units=general?row===3?n-6:row===2?Math.min(n,6):n:4
    for(let j=0;j<Math.min(12,units);j++){
     const k=j%6,u=(k-(Math.min(units,6)-1)*.5)*.172,y=.209+row*.412,z=j<6?.115:-.075
     if(!general){
      box(['#25455c','#cb743b','#43846d','#b29446'][row],u,y+.11,z,.126,.208,.128)
      box('#f6e4bf',u,y+.103,z+.061,.109,.076,.013)
      box('#353b38',u,y+.234,z,.073,.046,.071)
     }else if(g===0){
      oval(['#b2622b','#c77b38','#a96032'][k%3],u,y+.058,z,.164,.116,.142,.15)
      for(let a=-1;a<=1;a++){
       oval('#813f1d',u+a*.034,y+.11-Math.abs(a)*.006,z,.02,.009,.07,.28)
       oval('#eabb78',u+a*.034+.004,y+.112-Math.abs(a)*.006,z,.014,.008,.064,.28)
      }
     }else if(g===1){
      const h=.108+.009*(k%3)
      oval(['#c2462c','#dca434','#b83828','#8eac49'][k%4],u,y+h*.51,z,.125,h,.123,.13*k)
      box('#745238',u,y+h,z,.009,.038,.008)
      oval('#68813c',u+.022,y+h+.009,z,.057,.017,.027,.61)
     }else{
      box(j%2?'#24544b':'#8c4c36',u,y+.117,z,.135,.222,.127)
      box('#f6e5c7',u,y+.126,z+.066,.116,.089,.015)
      oval('#53402c',u,y+.123,z+.075,.041,.025,.009)
      box('#eaaf62',u,y+.227,z,.133,.03,.091)
     }
    }
   }
   for(const batch of batches){
    batch.instanceMatrix.needsUpdate=true
    if(batch.instanceColor)batch.instanceColor.needsUpdate=true
    batch.visible=batch.count>0
   }
  }
  K.ticks.push(load);load()
 }
 // One actual customer at a time follows walkable cell centres to the till.
 // On payment the same person carries the goods back out before the next
 // customer enters. A checkout is never triggered from a render tick.
 // Navigation is baked only for the currently occupied sales floor. Fine
 // samples within each 1.48 m cell let a customer pass another person.
 // Players can walk right up to the customer's solid outline. If they
 // enter our larger walking buffer, allow a step out (including along a
 // tangent), never a step in. Test the swept segment, not only its end.
 function spaceToPass(a,dx,dz,p,gap){
  const x=a.x-p.x,z=a.z-p.z,v=x*dx+z*dz
  if(v>=-1e-10){
   // A rounded rectangular footprint is a little wider at the corners.
   const u=Math.sign(x)*Math.max(0,Math.abs(x)-.186)
   const w=Math.sign(z)*Math.max(0,Math.abs(z)-.168)
   return x*x+z*z>=gap*gap||u*dx+w*dz>=-1e-10
  }
  const f=Math.min(1,-v/(dx*dx+dz*dz))
  return (x+dx*f)**2+(z+dz*f)**2>=gap*gap
 }
 function aisles(K){
  const {width:W,depth:Z,custom:q}=K.spec
  const step=U/4,cols=q.w*4+1,rows=q.h*4+1,nodes=[],radius=.221
  const obstacles=K.solid.slice()
  function free(x,z){
   if(Math.abs(x)>W-.32||Math.abs(z)>Z-.32)return false
   for(const b of obstacles){
    const u=Math.max(b.a-x,0,x-b.b),v=Math.max(b.c-z,0,z-b.e)
    if(u*u+v*v<radius*radius)return false
   }
   return true
  }
  function clear(a,b,p){
   const dx=b.x-a.x,dz=b.z-a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.084))
   if(p&&!spaceToPass(a,dx,dz,p,.545))return false
   for(let j=1;j<=n;j++){
    const x=a.x+dx*j/n,z=a.z+dz*j/n
    if(!free(x,z))return false
   }
   return true
  }
  const refs=new Map()
  for(let r=1;r<rows-1;r++)for(let c=1;c<cols-1;c++){
   const x=(c-cols*.5+.5)*step,z=Z-r*step
   if(!free(x,z))continue
   const node={x,z,edges:[],id:nodes.length},num=r*cols+c
   for(const offset of [1,cols,cols-1,cols+1]){
    const prev=refs.get(num-offset)
    if(prev&&clear(prev,node)){node.edges.push(prev);prev.edges.push(node)}
   }
   refs.set(num,node);nodes.push(node)
  }
  // Suggest a cashier position only when it can be reached from the
  // door on this particular edited floor. Never mark the far side of a wall.
  const reg=K.register,door={x:0,z:Z-.394},open=new Set()
  for(const n of nodes)if(n.x*n.x+(n.z-door.z)**2<.62**2&&clear(door,n))open.add(n)
  let nearest=Infinity
  for(const n of open){
   for(const v of n.edges)open.add(v)
   const x=reg.x-n.x,z=reg.z-n.z,h=reg.turn*half
   const depth=x*Math.sin(h)+z*Math.cos(h),side=x*Math.cos(h)-z*Math.sin(h)
   if(depth<.72||depth>1.45||Math.abs(side)>.48)continue
   const score=(depth-1.075)**2+side*side
   if(score>=nearest||!clear(n,{x:reg.x-x*.61/depth,z:reg.z-z*.61/depth}))continue
   nearest=score;K.clerkPoint={x:n.x,z:n.z}
  }
  function route(actor,goal,p){
   const queue=[],walked=new Map(),target=goal.turn!=null
   let best=null,score=Infinity
   for(const n of nodes){
    if((n.x-actor.x)**2+(n.z-actor.z)**2<.62**2&&clear(actor,n,p)){
     queue.push(n);walked.set(n,null)
    }
   }
   for(let i=0;i<queue.length;i++){
    const n=queue[i],x=n.x-goal.x,z=n.z-goal.z,d2=x*x+z*z
    if(target?d2<1.56**2:d2<.38**2){
     // Never interact through the partition behind a till.
     let blocked=false
     if(target)for(let j=1;j<10&&!blocked;j++){
      const xx=n.x-x*j/10,zz=n.z-z*j/10
      for(const b of obstacles)if(b.wall&&xx>b.a&&xx<b.b&&zz>b.c&&zz<b.e){blocked=true;break}
     }
     const dist=Math.sqrt(d2)
     const front=target?(Math.cos(goal.turn*half)*z+Math.sin(goal.turn*half)*x)/Math.max(.01,dist):0
     const approach=target?Math.min(2,Math.hypot(n.x-p.x,n.z-p.z)):0
     const mark=target?Math.abs(dist-.982)+.54*(1-front)-.34*approach+i*.00042:dist
     if(!blocked&&mark<score){score=mark;best=n}
    }
    for(const v of n.edges){
     if(walked.has(v)||(v.x-p.x)**2+(v.z-p.z)**2<.60**2)continue
     walked.set(v,n);queue.push(v)
    }
   }
   if(!best)return []
   let path=[]
   for(let n=best;n;n=walked.get(n))path.unshift(n)
   // Smooth only where the whole swept circle clears walls and the player.
   const polyline=[]
   for(let j=0;j<path.length;){
    let k=path.length-1
    while(k>j&&!clear(polyline.at(-1)||actor,path[k],p))k--
    polyline.push(path[k]);j=k+1
   }
   return polyline
  }
  return route
 }
 function customers(K,query){
  const reg=K.register,plan=K.spec.custom,w=plan.w
  if(!reg||!query())return null
  const aisle=aisles(K)
  const shelves=plan.items.filter(v=>v[3]==='rack'||v[3]==='cooler').map(([x,y,turn])=>({...local(plan,x+w*y),turn}))
  const door={x:0,z:K.spec.depth-.394}
  const row={...door,yaw:pi,moving:0,waiting:false,person:null,bag:false,phase:''}
  const stop=K.obstacle(0,0,.37,.33),actor={...row}
  const hide=()=>{stop.a=stop.b=stop.c=stop.e=100;row.waiting=false;actor.person=null;row.person=null;row.phase=''}
  hide()
  let key=null,retry=0,travel=0,hold=0,target=null,path=[],next=0
  function go(phase,to){
   row.phase=phase;target=to;path=[];hold=next=0
  }
  K.ticks.push(dt=>{
   const f=query(),q=f?.queue?.[0],t=K.spec.time
   if(!f||!Rooms.active)return
   const p=Rooms.active.p
   if(!key){
    if(!q||!K.spec.powered||t<retry||Math.hypot(p.x-door.x,p.z-door.z)<.76)return
    const person=cur().families[q.n]
    if(!person||E.socialKey(person)!==q.key)return
    key=q.key;row.waiting=false
    Object.assign(actor,door,{person:{...person,look:residentLook(person)},bag:false,yaw:pi,reach:0})
    row.person=person
    if(shelves.length&&q.g!==3)go('pick',shelves[(q.n+q.g)%shelves.length])
    else go('till',reg)
   }
   if(row.phase!=='leave'&&(!K.spec.powered||q?.key!==key)){
    row.waiting=false
    actor.bag=f.receipts.some(r=>r[0]===cur().day&&r[1]===cur().families.indexOf(row.person))
    go('leave',door)
   }
   actor.moving=0;actor.reach=0
   const turn=(x,z)=>{
    const angle=Math.atan2(x,z)-actor.yaw
    actor.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*10)
   }
   if(hold||row.waiting){
    turn(target.x-actor.x,target.z-actor.z)
    if(row.phase==='pick'){
     actor.reach=Math.sin(Math.min(pi,Math.max(0,hold-t)*pi/.86))
     if(t>hold)go('till',reg)
    }else if(row.waiting)actor.reach=.36+.18*Math.sin(t*2)
   }else{
    if(!path.length&&t>=next){path=aisle(actor,target,p);next=t+.49}
    const point=path[0]
    if(point){
     const x=point.x-actor.x,z=point.z-actor.z,len=Math.hypot(x,z)
     const dist=Math.min(len,1.43*Math.min(.07,dt))
     if(len>.016){
      const nx=actor.x+dist*x/len,nz=actor.z+dist*z/len
      if(!spaceToPass(actor,nx-actor.x,nz-actor.z,p,.536)){path=[];next=t+.26}
      else{actor.x=nx;actor.z=nz;travel+=dist;actor.moving=1;turn(x,z)}
     }else if(path.shift()&&!path.length){
      if(row.phase==='leave'){hide();key=null;retry=t+.56;return}
      if(row.phase==='pick')hold=t+.86
      else{row.waiting=true;hold=0}
     }
    }else if(row.phase==='pick')go('till',reg)
   }
   Object.assign(stop,{x:actor.x,z:actor.z,a:actor.x-.186,b:actor.x+.186,c:actor.z-.168,e:actor.z+.168})
   actor.stride=travel*5.83;row.x=actor.x;row.z=actor.z;row.moving=actor.moving;row.bag=actor.bag
  })
  roomHost(K,actor)
  return row
 }
 function workstation(K){
  const {spec,theme:t}=K
  if(spec.custom||spec.level!==1||spec.address==null)return
  const job=E.life.work[spec.k],depot=spec.k===12||spec.k===35
  if(!job&&!depot)return
  const x=spec.cx+.873,z=spec.depth-.145
  K.box(t.ink,x,1.47,z,.401,.492,.116,'steel')
  K.glowBox('#85daca',x,1.505,z-.062,.329,.296,.021)
  for(let j=0;j<3;j++)K.box(t.trim,x,1.443+j*.057,z-.077,.198,.024,.01)
  K.action(x,1.463,z-.091,depot?'Поставки и подработка':job[0]+' · +'+job[1]+' ◈',r=>MayorDesk.job(spec.address),1.85,'job')
 }
 return {shell,outline,furniture,workstation}
})()
