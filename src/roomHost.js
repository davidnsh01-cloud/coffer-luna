// Hosts are local to a visit. Reuse the outdoor face, clothing and stature,
// without advancing the city's pathfinding while a floor is occupied.
function roomHost(K,client=null){
 const {scene,spec,theme:t,contact,action,obstacle}=K
 const {kind,k,level,rightEdge:R,hall,depth:Z,seed}=spec
 const visitors=K.guests||[]
 if(kind==='home'){
  if(!visitors.length)return
  const residents={parent:scene,indoors:true}
  let tick=-1
  K.ticks.push(()=>{
   if(!Rooms.active||spec.time<tick)return
   tick=spec.time+(K.lite?.041:.018)
   StreetPeople.begin(residents)
   for(const guest of visitors)Neighbours.sit(residents,guest,spec.time)
   StreetPeople.finish(residents)
  })
  K.keep({dispose:()=>{visitors.length=0;StreetPeople.release(residents)}})
  return
 }
 const role=({garden:'Садовник',gallery:'Куратор',cafe:k===27?'Бариста':'',study:k===27?'Библиотекарь':''})[kind]||
  ({5:'Бариста',7:'Администратор',8:'Преподаватель',11:'Продавец',13:'Преподаватель',14:'Диспетчер',16:'Портье',
  18:'Пекарь',19:'Лесничий',25:'Дежурный',26:'Диспетчер',28:'Экспедитор',29:'Инженер',32:'Дежурный',35:'Оператор',36:'Фармацевт',37:'Теплотехник',38:'Диспетчер газа'})[k]||
  ({office:'Сотрудник',sky:'Экскурсовод',lobby:'Консьерж',work:'Мастер'})[kind]||'Сотрудник'
 const pos=V(),color=new T.Color(),q=new T.Quaternion(),mat=new T.Matrix4(),axes=new T.Euler(),scale=V()
 const host={parent:scene,indoors:true}
 let p={age:23+seed%31,identity:(seed+spec.id)%11761,origin:spec.id,actTime:0}
 const name=residentFirst(p)
 p.look=residentLook(p)
 const formal=kind==='office'||kind==='lobby'||kind==='transit'
 let female=p.look.woman
 const food=kind==='cafe'
 const style=female?([0,4,5,2,1,7][seed%6]):([6,2,5,3][seed%4])
 Object.assign(p.look,{style,hat:0,accessory:seed%3===1?3:female?4:0,pattern:formal?5:food?1:seed%5,outfit:formal?1:food?3:2,
  coat:k===7||k===36?'#d9f2ea':[35,37,38].includes(k)?'#cc692b':formal?'#284159':food?t.seat:k===14?'#bb4d3c':p.look.coat,accent:food?'#f6dbad':t.milk})
 if(p.look.accessory===4)p.look.accessory=5
 let x=R-2.944,z=hall+2.03
 if(k===11){x=R-1.895;z=hall+1.123}
 else if(food){x=R-2.806;z=hall+1.506}
 else if(kind==='work'){x=R-3.491;z=hall+2.46}
 else if(kind==='study'){x=spec.cx+.784;z=Z-1.963}
 else if(kind==='transit'){x=R-3.284;z=hall+1.722}
 else if(kind==='office'){x=spec.cx+1.478;z=hall+2.766}
 else{x=R-3.026;z=hall+1.954}
 const origin=V(x,.009,z)
 let model=StreetPeople.stature(p)/278,width=p.look.width*(female?77:84)
 const rotation=new T.Quaternion(),up=V(0,1,0)
 let yaw=-.292,speak=-1,line=0,at=0,previous=0
 if(!client){contact(x,z,.786,.537,.022);obstacle(x,z,.416,.333)}
 function draw(slot,c,x,y,z,w,h,l,pitch=0,roll=0){
  pos.set(x*model,y*model,z*model).applyQuaternion(rotation).add(origin)
  q.setFromEuler(axes.set(pitch,0,roll,'YXZ')).premultiply(rotation)
  mat.compose(pos,q,scale.set(model*w,model*h,model*l))
  StreetPeople.bodyPart(host,slot,mat,color.set(c))
 }
 function update(dt){
  const r=Rooms.active
  if(!r)return
  const time=spec.time
  if(time<at)return
  dt=Math.min(.14,time-previous);previous=time
  at=time+(K.lite?.031:.015)
  if(client){
   if(!client.person){
    if(host.portraits||host._people||host.visibleClient){StreetPeople.begin(host);StreetPeople.finish(host);host.visibleClient=false}
    return
   }
   p=client.person;female=p.look.woman
   model=StreetPeople.stature(p)/278;width=p.look.width*(female?77:84)
   x=client.x;z=client.z;origin.set(x,.008,z)
   host.visibleClient=true
  }
  const player=r.sitting||r.p
  const dx=player.x-x,dz=player.z-z,near=Math.hypot(dx,dz)<3.812
  const v=near?Math.atan2(dx,dz):-.266+.338*Math.sin(seed+.491*time)
  const dYaw=Math.atan2(Math.sin(v-yaw),Math.cos(v-yaw))
  yaw+=dYaw*(1-Math.exp(-Math.max(dt,.014)*3.36))
  if(client)yaw=client.yaw
  rotation.setFromAxisAngle(up,yaw)
  const talking=time<speak,idle=.0015*Math.sin(1.327*time+.56)
  const voice=talking?smooth(.0,.248,speak-time)*smooth(.0,.39,3.254-(speak-time)):0
  const chat=voice*(.792+.176*Math.sin(4.3*time))+.026*Math.sin(1.522*time)
  p.status=talking?'Беседует в парке':'На работе'
  p.actTime=time
  const stride=client?.moving?Math.sin(client.stride):0
  const bob=.0061+idle*.566+.0028*Math.abs(stride)
  StreetPeople.begin(host)
  StreetPeople.portrait(host,p,origin,Math.sin(yaw),Math.cos(yaw),0,model*1000,bob,p.look.coat,p.identity,true)
  const {skin,pants,coat}=p.look
  for(const side of [-1,1]){
   const leg=side*(female?14.3:16.6),a=(side>0?.014:-.037)+side*stride*.36
   const long=p.look.outfit===2
   draw(5,pants,leg,(long?89.5:102)+Math.abs(stride)*1.6,side*(-2.7+stride*8.6),female?26.1:28.4,long?51:76,28.6,a)
   draw(6,pants,leg,42+Math.max(0,-stride*side)*4.24,side*(-3.11+stride*23),22.4,69.4,23.8,a*.77)
   draw(8,'#2b2120',leg,11.3+Math.max(0,-stride*side)*5.1,6.4+side*(-3.13+stride*33),20.2,20.67,43.71)
   const gesture=side>0?(client?.reach||chat):chat*.192
   const u=side*width*.392,y=208+bob*1000,a1=-.078-.636*gesture+side*stride*.23,a2=-.191-2.347*gesture+side*stride*.194
   const ey=y-55*Math.cos(a1),ez=-55*Math.sin(a1)
   const hy=ey-51*Math.cos(a2),hz=ez-51*Math.sin(a2)
   const out=side*11.23*gesture
   const wrist=u+out+side*1.86
   if(client?.bag&&side===1){
    draw(5,'#d1a15d',wrist+8.82,hy-41,hz+4,31,45,49)
    for(const handle of [-1,1])draw(7,'#b8945b',wrist+8,hy-9,hz+handle*8.2,2,26,3,handle*-.36)
   }
   draw(7,coat,u,(y+ey)*.5,ez*.5,female?20:22,66,21,a1,.068*side)
   draw(7,food?skin:coat,u+side*1.86+out*.5,(ey+hy)*.5,(ez+hz)*.5,food?14.4:17.4,59,16.6,a2,.089*side*gesture)
   draw(3,skin,wrist,hy,hz,5.23,9.4,7.31,a2)
   draw(3,skin,wrist-side*4,hy+1,hz+6,2.48,6.528,2.816,a2-.308)
   for(let j=-1;j<3;j++){
    const reach=10.5-Math.abs(j)*.712,offset=3.31*j-1.63
    draw(3,skin,wrist-side*.74,hy-reach*Math.cos(a2)-offset*Math.sin(a2),hz-reach*Math.sin(a2)+offset*Math.cos(a2),2.471,6.58-.51*Math.abs(j),1.85,a2)
   }
  }
  for(const guest of visitors)Neighbours.sit(host,guest,time)
  StreetPeople.finish(host)
 }
 if(!client)action(x,1.527,z,()=>speak>spec.time?name+' · Слушать':'Поговорить · '+name,r=>{
  const intro=role+' · '+name
  if(kind==='transit'&&line%2){line++;r.transit(E.types[k][0]);return}
  const phrases={
   garden:['Здесь можно выбрать свет для оранжереи.','У правой клумбы три варианта подсветки.'],
   gallery:['У скульптуры слева есть кнопка пуска.','В архиве можно почитать записи о городе.'],
   cafe:k===11?['На кассе можно посмотреть городские поставки.','Нужна работа? Разбери поставку у фруктов.']:['Кофемашина свободна. Чашка уже на месте.','Забери кофе, когда закончится подача.'],
   office:['На экране есть свежая сводка города.','За столом можно сесть и сменить сводку.'],
   lobby:['Рад'+(female?'а':'')+' видеть тебя в городе '+nameOf(r.id)+'!','Лестница справа от входа. Можно выбрать этаж на панели.'],
   transit:['Подойди к табло, там есть справочная.','Хочешь узнать про маршруты?'],
   work:['Стенд готов. Нажми кнопку на его передней панели.','Сейчас мы работаем в тестовом режиме.'],
   study:['Можешь открыть книгу на парте.','В библиотеке есть городской атлас.'],
   clinic:['Кабинет справа, палата слева.','В зале можно присесть.'],
   sky:['У телескопа можно сменить данные на экране.','Посмотри в окно, отсюда видно окрестности.']
  }
  const what=({
   35:['Скважина даёт нефть, затем мы выпускаем бензин.','На табло видно, сколько горючего готово для АЗС.'],
   36:['Аптеке нужны электричество и чистая вода.','Запас упаковок можно сверить у кассы.'],
   37:['Тепло уходит по подземным трубам.','В разделе «Сети» видно, каким домам его ещё не хватает.'],
   38:['У нас можно сверить расход газа по городу.','Проведи ветку к дому на схеме газовой сети.']
  })[k]||phrases[kind]||phrases.office
  speak=spec.time+3.254
  r.post(intro+'    ·    '+what[line++%what.length],3.586)
 },2.241,'talk')
 K.ticks.push(update)
 K.keep({dispose:()=>{visitors.length=0;StreetPeople.release(host)}})
}
