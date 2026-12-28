const RoomWork=(()=>{
 const industry={
  2:['Рассадник','Запустить полив','Влажность грунта','green','#547446'],
  3:['Машинное отделение','Проверить турбину','Обороты ротора','fan','#396a81'],
  10:['Сборочный цех','Включить пресс','Тест пресса','press','#bd633d'],
  12:['Сортировочный зал','Запустить ленту','Сортировка груза','cargo','#db973e'],
  14:['Пожарный пост','Проверить насос','Давление в насосе','pump','#b0463e'],
  15:['Фильтровальная','Открыть клапан','Поток воды','pump','#34888c'],
  17:['Насосный зал','Включить аэрацию','Объём воздуха','pump','#366b79'],
  19:['Питомник','Включить орошение','Влажность грунта','green','#52714b'],
  20:['Распиловочная','Включить пилораму','Скорость реза','saw','#bb8544'],
  21:['Столярная','Проверить станок','Шлифовка','saw','#906138'],
  22:['Рудный двор','Загрузить руду','Масса породы','cargo','#735461'],
  23:['Литейная','Прогреть печь','Температура','press','#9c4e37'],
  24:['Автомастерская','Проверить подъёмник','Высота платформы','car','#385682'],
  28:['Пакгауз','Отправить контейнер','Погрузка','cargo','#257183']
 }
 function machinery(K,F,x,z){
  const {spec,box,part,tube,soft,rod,ball,contact,obstacle,glowBox,ticks,action,animated,theme:t}=K
  const {k}=spec,[name,verb,stat,category,c]=industry[k]
  const lift=category==='car',width=lift?4.436:2.571,depth=lift?2.077:1.464,edge=z+depth*.5
  box(t.ink,x,.127,z,width,.254,depth,'steel')
  box(c,x,.289,z,width,.13,depth-.02,'steel')
  contact(x,z,width*1.421,depth*1.366);obstacle(x,z,width,depth)
  for(const a of [-1,1])for(let i=0;i<5;i++)part('box',t.sun,x+a*(width*.493-.094)-a*i*.103,.137,edge+.01,.048,.167,.015,0,0,.317)
  let start=-20
  const change=[],meter=F.board(x,1.832,spec.hall+.119,1.109,stat,['Тестовый стенд','Ожидание'],'screen')
  box(t.ink,x,.413,edge+.07,.089,.766,.105,'steel')
  soft(t.accent,x,.724,edge+.119,.769,.334,.171,'steel')
  const button=animated('ball',t.sun,x+.272,.744,edge+.209,.109,.104,.081)
  const bar=animated('box','#92ff93',x-.297,.746,edge+.214,.008,.071,.032)
  const status=K.keep(new T.MeshBasicMaterial({color:'#80f5c5'}))
  bar.material=status
  action(x,.93,edge+.254,()=>spec.time-start<7?'Остановить':verb,s=>{
   start=spec.time-start<7?-20:spec.time
   meter.face.userData.repaint((g,w,h)=>{
    g.fillStyle='#143442';g.fillRect(0,0,w,h)
    g.fillStyle=spec.time-start<7?'#9cffe2':'#e4d2a1'
    g.font='bold 59px "Segoe UI",sans-serif';g.textAlign='center'
    g.fillText(stat,w*.5,h*.397,w*.927);g.fillText(spec.time-start<7?'Проверка':'Готово',w*.5,h*.694,w*.893)
   })
  },2.26,'machine')
  if(category==='green'){
   for(let i=0;i<4;i++)F.plant(x+(i-1.5)*.585,z,.762,.364,k===2)
   for(const a of [-1,1])tube(t.ink,x+a*1.17,1.069,z-.13,.064,1.496,'steel')
   rod(t.gold,x-1.181,1.80,z-.1,x+1.181,1.80,z-.1,.071)
   for(let i=0;i<16;i++){
    const p=animated('leaf','#86dcec',x+(i-7.5)*.147,1.35,z-.116,.027,.124,.027)
    change.push((u,time)=>{p.visible=u>0;p.position.y=1.725-((time*1.39+.337*i)%1)*.712})
   }
  }else if(category==='fan'){
   tube(c,x,1.181,z-.117,1.696,.587,'steel',pi*.5)
   tube(t.ink,x,1.181,z+.178,1.46,.076,'steel',pi*.5)
   for(let i=0;i<5;i++){
    const vane=animated('soft',t.milk,x,1.17,z+.269,.168,.548,.056)
    change.push((u,time)=>{
     const a=i*pi*.4+time*3.74
     vane.position.x=x+.417*Math.sin(a);vane.position.y=1.181+.417*Math.cos(a);vane.rotation.z=-a-.203
    })
   }
   tube(t.gold,x,1.181,z+.298,.31,.145,'steel',pi*.5)
  }else if(category==='pump'){
   for(const a of [-1,1]){
    tube(c,x+.557*a,1.033,z-.037,.745,1.337,'steel')
    for(let i=0;i<3;i++)tube(t.stone,x+.557*a,.499+i*.531,z-.037,.77,.062,'steel')
    rod(t.gold,x+.557*a,1.718,z,x+.557*a,1.959,z,.121)
    const wheel=animated('hoop',t.accent,x+.557*a,.962,z+.362,.418,.418,.46)
    const lever=animated('box',t.gold,x+.557*a,.962,z+.362,.381,.047,.042)
    change.push((u,time)=>wheel.rotation.z=lever.rotation.z=time*a*2.58)
   }
   rod(t.gold,x-.608,1.963,z,x+.608,1.963,z,.12)
  }else if(category==='car'){
   // Reuse the touring car's immutable geometry and maps. No extra car
   // rig, duplicate textures, street-light shader or live driver simulation.
   const car=spec.carModel().clone(true),mats=new Map()
   car.visible=true;car.rotation.set(0,-pi/2,0)
   car.scale.multiplyScalar(StreetUnits.metres)
   car.position.set(x,.387,z)
   car.traverse(o=>{
    if(!o.isMesh)return
    if(o.renderOrder===7){o.visible=false;return}
    const m=o.material
    if(m.isMeshStandardMaterial){
     if(!mats.has(m))mats.set(m,K.keep(new T.MeshPhongMaterial({vertexColors:m.vertexColors,color:m.color,map:m.map,side:m.side,specular:0x424d53,shininess:46})))
     o.material=mats.get(m)
    }
   })
   K.scene.add(car)
   const rail=animated('soft','#363f4e',x,.365,z,4.326,.068,1.961)
   for(const a of [-1,1]){
    const piston=animated('tube','#a9b2b5',x+.861*a,.327,z,.161,.03,.161)
    change.push(u=>{piston.scale.y=.03+.61*u;piston.position.y=.33+.305*u})
   }
   change.push(u=>{car.position.y=.39+.61*u;rail.position.y=.357+.61*u})
  }else if(category==='cargo'){
   for(let i=-5;i<=5;i++)tube(t.stone,x+.225*i,.457,z,.163,.924,'steel',pi/2)
   for(let i=0;i<3;i++){
    const parcel=animated('soft',k===22?'#625048':k===28?t.seat:t.wood,x,.802,z,.493,.506,.701)
    const band=animated('box',t.ink,x,.802,z,.078,.512,.707)
    change.push((u,time)=>{
     const p=(i/3+time/7)%1
     parcel.position.x=band.position.x=x+2.218*p-1.109
     parcel.scale.x=.493*Math.min(1,p*15,(1-p)*15)+.01
    })
   }
  }else{
   for(const a of [-1,1])box(t.ink,x+a,.978,z-.277,.153,1.359,.299,'steel')
   box(c,x,1.625,z-.147,2.273,.249,.563,'steel')
   tube(t.gold,x,1.24,z,.171,.654,'steel')
   const saw=category==='saw',head=animated(saw?'tube':'soft',saw?'#c3bcb1':c,x,1.22,z,.881,saw?.077:.247,saw?.881:.529)
   if(saw)head.rotation.x=pi*.5
   const load=animated('box',saw?t.wood:k===23?'#ef672c':t.stone,x,.534,z+.113,1.284,.293,.436)
   const mark=animated('box',t.ink,x,1.17,z+.056,.076,.706,.04)
   mark.visible=saw
   change.push((u,time)=>{
    head.position.y=mark.position.y=1.267-(saw?.332:.434)*u
    mark.rotation.z=time*7.23
    load.position.x=x+(saw?Math.sin(time*1.833)*.49:0)
    if(k===23)load.material.emissive.setRGB(1.314*u,.236*u,.034*u)
   })
  }
  let last=false
  ticks.push(()=>{
   const elapsed=spec.time-start,on=elapsed<7,time=on?elapsed:0
   if(!on&&last){
    spec.post('Проверка завершена')
    meter.face.userData.repaint((g,w,h)=>{
     g.fillStyle='#143442';g.fillRect(0,0,w,h);g.fillStyle='#9cffe2';g.font='bold 51px "Segoe UI",sans-serif'
     g.fillText('Готово   100 %',w*.18,h*.515,w*.708)
    })
   }
   last=on
   const u=Math.sin(time*pi/7)**2
   bar.scale.x=.042+.394*u;bar.position.x=x-.276+.197*u
   button.material.color.set(on?'#6bea94':t.sun)
   for(const move of change)move(u,time)
  })
 }
 return {industry,machinery}
})()
