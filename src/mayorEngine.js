// Personal economy. Each player has one purse, car and workday across all
// their towns. Money, stock and titles are serialised by the same engine in
// local games and on the LAN host. Geometry never authorises a payment.
function municipalLife({book,types,graph,network,price,logTx,points,peopleOf,socialKey,remember,padConflict,kindOf}){
 const goods=['Хлеб','Фрукты','Кофе','Бензин'],pack=[6,4,4,5],wholesale=[4,5,6,2],retail=[2,3,3,4]
 const personal=k=>[33,34,39].includes(k),trade=book.business
 const work={2:['Собрать урожай',11],5:['Подать кофе',10],11:['Разобрать поставку',11],12:['Обработать груз',13],18:['Испечь хлеб',12],19:['Отобрать древесину',12],35:['Проверить привод',16],36:['Принять поставку',14]}
 const origins=[
  ['Последняя партия','После неудачной игры пришлось продать мастерскую. От неё остались ключи и привычка вести каждую покупку в тетради.','Открыть лавку'],
  ['Дорога домой','Годы за рулём закончились вместе с контрактом перевозчика. Старый универсал всё ещё заводится с первого раза.','Открыть АЗС'],
  ['Хлебный край','Семейную пекарню забрали за долги. Сохранился рецепт хлеба и адрес человека, который готов дать первую смену.','Заработать на сменах'],
  ['Чужие ключи','Десять съёмных квартир за шесть лет. В последний вечер соседка подарила росток базилика для своего подоконника.','Обзавестись домом'],
  ['Первый свет','Зимой в квартале погас свет. Соседи выбрали того, кто обошёл все дома с фонарём и списком адресов.','Помочь городу'],
  ['С чистого листа','Долги и выпивка отняли почти всё. Уже год каждый день начинается с пробежки и хлеба из маленькой пекарни.','Провести пять продаж']
 ]
 const names=['Ася','Тимур','Вера','Лев','Лина','Ян','Ада','Макс','Арина','Никита','Таисия','Эмиль','Мира','Алекс','Нина','Стас']
 const last=['Левин','Вега','Ори','Мельник','Рудник','Эвери','Сторож','Линд','Север','Ким','Норд','Грин','Соль','Тир','Арден','Фрост']
 const tokens=['в кармане билет на последний поезд','старый компас на шнурке','в багажнике гитара','на зеркале бумажный журавль','в бардачке карта детства','в записной книжке засушенный лист']
 function hash(key){
  let x=2166136261
  for(let i=0;i<key.length;i++)x=Math.imul(x^key.charCodeAt(i),16777619)
  x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b)
  return (x^(x>>>16))>>>0
 }
 function profile(p,uid,variant){
  if(!p||!p.ids?.length)return null
  if(!p.mayor){
   const home=p.ids[0],seed=hash(uid+'|'+home+'|'+(Number.isInteger(variant)?variant>>>0:0))
   p.mayor={seed,home,wallet:56,fuel:30,shifts:0,donated:0,sales:0,books:[],paint:seed%6,look:(seed>>>6)%8}
  }
  return p.mayor
 }
 function story(p){
  const m=p?.mayor
  if(!m)return null
  const n=m.seed,arc=n%origins.length,[title,history,goal]=origins[arc]
  const progress=[m.firstShop,m.firstStop,m.shifts>=2,m.firstHome,m.donated>=10,m.sales>=5][arc]
  return {title,history,goal,done:!!progress,token:tokens[(n>>>19)%tokens.length],name:p.nick||names[(n>>>8)%16]+' '+last[(n>>>13)%16],age:24+(n>>>18)%24}
 }
 function journal(m,t,delta,label){
  m.wallet+=delta
  m.books.unshift([t.id,t.day,delta,label])
  if(m.books.length>24)m.books.length=24
 }
 function setupTown(t){
  if(!t.roads)return
  t.workshop??={oil:0,petrol:0,pills:0,given:0,produced:0,refined:0,health:100,sick:0,tax:0}
  t.properties??={}
 }
 function appearance(t,i){return t.properties?.[i]?.style??((i+t.id+kindOf(t.id))%3)}
 function owned(t,i,owner){return Number.isInteger(i)&&t.properties?.[i]?.owner===owner}
 function buy(t,i,k,owner,person,a){
  if(!Number.isInteger(i)||!t.lots[i]||!personal(k))return 'Выбери участок'
  const [old,l]=t.lots[i],upgrade=!!old
  if(upgrade&&(k!==old||!owned(t,i,owner)||l>=4))return 'Нужен свой объект ниже четвёртого уровня'
  if(!upgrade&&(t.fields?.[i]||t.sites?.[i]||padConflict(t,[i],k)||graph(t).fit[i]<.52||a.gates[i]<0))return 'Выбери свободный участок вдоль дороги'
  const cost=price(t,k,l)
  if(person.wallet<cost)return 'Личных денег не хватает. Возьми смену в пекарне или на складе'
  journal(person,t,-cost,(l?'Улучшение · ':'')+types[k][0]+' № '+(i+1))
  t.lots[i]=[k,l+1];delete t.zones[i]
  if(!upgrade){
   const f=t.properties[i]={owner,kind:k,style:appearance(t,i),rev:1,plan:book.draft(k,person.seed)}
   if(trade(k)){
    Object.assign(f,{open:true,auto:false,price:retail.slice(),stock:[0,0,0,0],sales:0,gross:0,cost:0,receipts:[],queue:[],served:[],day:t.day})
    if(k===33)person.firstShop=true
    else person.firstStop=true
   }else person.firstHome=true
  }
  t.projectsBuilt=(t.projectsBuilt||0)+1
  points(t,l?7:4)
  return ''
 }
 function suggest(t,k,a){
  const g=graph(t),free=[],hasPad=t.lots.some(v=>v[0]===29)
  for(let i=0;i<t.lots.length;i++){
   if(t.lots[i][0]||t.zones[i]||t.sites?.[i]||t.fields?.[i]||g.fit[i]<.52||a.gates[i]<0)continue
   if(hasPad&&padConflict(t,[i],k))continue
   free.push({i,near:g.lots[i].some(v=>a.electric.circuit[v]!=null&&a.electric.live.includes(v)),wide:g.fit[i]>.82})
  }
  return free.sort((x,y)=>y.near-x.near||y.wide-x.wide||x.i-y.i).slice(0,12)
 }
 function hub(t,a,k){
  return t.lots.findIndex(([v],i)=>v===k&&a.gates[i]>=0&&a.electric.served[i])
 }
 function supported(f,g){return f.kind===34?g===3:f.kind===33&&Number.isInteger(g)&&g>=0&&g<3}
 function capacity(t,i,g){
  const f=t.properties?.[i],l=t.lots[i]?.[1]||1
  if(!f||!supported(f,g))return 0
  if(g===3)return l*60
  const shelves=f.plan.items.filter(item=>item[3]==='rack'||item[3]==='cooler').length
  return Math.min(120,pack[g]*(l+Math.min(8,shelves)))
 }
 function source(t,a,g){
  if(g===3&&t.workshop.petrol>=5){
   const well=hub(t,a,35);if(well>=0)return {i:well,unit:1,local:true}
  }
  const i=hub(t,a,12)
  if(i<0)return null
  const local=g===0&&t.inv[i]?.[1]>1||g===1&&t.goods[0]>2||g===2&&t.goods[2]>1
  return {i,unit:wholesale[g]-(local?1:0),local}
 }
 // Boxes are paid stock, but a customer can only buy displayed goods.
 // Hand-carrying one is local to the room. Closing it or losing a LAN
 // connection therefore cannot destroy a crate or duplicate its contents.
 function stored(f,g){return f.stock[g]+(f.boxed?.[g]||0)}
 function receive(f,g,qty){
  if(f.kind===33&&f.byHand)(f.boxed??=[0,0,0])[g]+=qty
  else f.stock[g]+=qty
 }
 // Seven actual game days per outlet. Purchases are recorded at
 // payment, never a second time at unloading or shelf placement.
 function till(t,f){
  const log=f.week??=[]
  while(log.length&&log[0].day<t.day-6)log.shift()
  if(log.at(-1)?.day!==t.day)log.push({day:t.day,paid:0,goods:0,tax:0,wages:0,checks:0,units:[0,0,0,0]})
  return log.at(-1)
 }
 // Price a whole trip without changing any stock. A terminal can fill
 // the last crates with imported goods. A well cannot sell terminal fuel.
 const maxPacks=3
 const salesTax=(f,gross)=>Math.floor((f.gross+gross)/8)-Math.floor(f.gross/8)
 function quote(t,m,a,i,g,count,mode){
  const f=t.properties?.[i],pickup=mode==='pickup'
  if(!f||!Number.isInteger(g)||!supported(f,g))return {error:'Нет такого товара'}
  if(!Number.isInteger(count)||count<1||count>maxPacks)return {error:'Проверь количество партий'}
  if(!pickup&&mode!=='courier')return {error:'Выбери способ доставки'}
  const vendor=source(t,a,g)
  if(!vendor||a.gates[i]<0)return {error:'Проверь питание и дорогу до склада'}
  const qty=pack[g]*count
  const available=!vendor.local?0:g===3?Math.floor(t.workshop.petrol/5):
   g===0?t.inv[vendor.i][1]-1:g===1?t.goods[0]-2:t.goods[2]-1
  const local=Math.max(0,Math.min(count,Math.floor(available)))
  if(g===3&&vendor.local&&local<count)return {error:'На промысле осталось '+local*5+' л'}
  const cost=count*wholesale[g]-local,total=cost+(pickup?0:count)
  const checks=g===3?count:qty,paid=checks*f.price[g]
  const tax=salesTax(f,paid),wages=f.auto?checks:0
  const q={vendor,count,qty,total,local,tax,wages,cost,paid,expected:paid-tax-wages-total,rev:f.orderRev||0}
  if(pickup&&m.cargo)q.error='Сначала отвези груз из багажника'
  else if(m.cargo?.id===t.id&&m.cargo.to===i&&m.cargo.g===g)q.error='Этот заказ уже в багажнике'
  else if(stored(f,g)+qty>capacity(t,i,g))q.error='Нет места. Уменьши партию или улучши здание'
  else if(m.wallet<total)q.error='Не хватает '+(total-m.wallet)+' ◈'
  return q
 }
 function deliver(t,m,a,i,f,g,mode,from,order){
  if(!supported(f,g))return 'Нет такого товара'
  if(mode==='unload'){
   const q=m.cargo
   if(!q||q.id!==t.id||q.to!==i||q.g!==g)return 'Здесь нечего разгружать'
   if(stored(f,g)+q.qty>capacity(t,i,g))return 'Освободи место'
   receive(f,g,q.qty);delete m.cargo;return ''
  }
  const count=order?.count===undefined?1:order.count,pickup=mode==='pickup'
  const q=quote(t,m,a,i,g,count,mode)
  if(q.error)return q.error
  const {vendor,total,qty,local,rev}=q
  if(pickup&&from!==vendor.i)return 'Забери груз у поставщика № '+(vendor.i+1)
  // Legacy single orders and the morning standing order have no client
  // quote. A new receipt must match the latest price and purchase number.
  if((count>1||order?.rev!==undefined||order?.total!==undefined)&&
     (order?.rev!==rev||order?.total!==total||from!==vendor.i))return 'Поставка изменилась. Проверь сумму ещё раз'
  if(local){
   if(g===3)t.workshop.petrol-=local*pack[g]
   else if(g===0)t.inv[vendor.i][1]-=local
   else t.goods[g===1?0:2]-=local
   const credit=local*vendor.unit
   t.cash+=credit
   logTx(t,'trade',credit,(pickup?'Самовывоз':'Поставка')+' · '+goods[g])
  }
  f.orderRev=rev+1
  if(pickup)m.cargo={id:t.id,to:i,g,qty,from:vendor.i}
  else receive(f,g,qty)
  journal(m,t,-total,goods[g]+' × '+qty+(pickup?' · склад':' · доставка'))
  f.cost+=total;till(t,f).goods+=total
  return ''
 }
 // The simulation settles the previous day before the morning schedules
 // are drawn. Link the visual trip to a real paid order at the same address.
 function errand(t,p,net){
  if(!p)return
  const recent=v=>v&&v.city===t.id&&v.day<=t.day&&v.day>=t.day-1
  const rx=p.medicine,q=p.basket
  if(recent(rx)&&net.access[rx.i]&&t.lots[rx.i]?.[0]===36)return {i:rx.i,kind:'medicine',title:'В аптеке',walk:'За лекарством',back:'Несёт лекарство домой'}
  if(recent(q)&&net.access[q.site]&&t.lots[q.site]?.[0]===(q.g===3?34:33))
   return {i:q.site,kind:['bread','fruit','coffee','fuel'][q.g],title:q.g===3?'На АЗС':'В магазине',walk:['За хлебом','За фруктами','За кофе','Едет за бензином'][q.g],back:q.g===3?'Бак заправлен':'Возвращается с покупками'}
  if(p.meal&&net.access[p.shop]&&[5,11,18,33].includes(t.lots[p.shop]?.[0])&&(t.day+p.identity)%3===0){
   const k=t.lots[p.shop][0]
   return {i:p.shop,kind:k===5?'lunch':k===18?'bread':'fruit',title:k===5?'В кафе':k===18?'В пекарне':'В магазине',walk:k===5?'Идёт на обед':k===18?'За хлебом':'За продуктами',back:k===5?'После обеда':'Возвращается с покупками'}
  }
 }
 function motorist(p){return p&&p.age>=18&&p.age<76&&((p.identity+2*(p.origin||0))%3===0||!!p.vehicle)}
 function syncCar(p){
  if(!motorist(p))return
  p.vehicle??={fuel:3+((p.identity+p.origin)%9),paint:(p.identity*7+p.origin)%6,bought:0}
  return p.vehicle
 }
 function ready(t,a,i,f=t.properties?.[i]){
  return !!(f?.open&&trade(f.kind)&&t.lots[i]?.[0]===f.kind&&a.electric.served[i]&&a.gates[i]>=0)
 }
 function newDay(f,t){
  if(f.day===t.day)return
  f.day=t.day;f.served=[];f.queue=[]
 }
 // The basket is an actual resident's order. A sale commits only if the
 // wallet, item, price and identity are still valid when the order is rung up.
 function queue(t,a,i,f=t.properties?.[i]){
  if(!f||!trade(f.kind))return []
  newDay(f,t)
  const out=f.queue=[]
  if(!ready(t,a,i,f))return out
  const ps=peopleOf(t),start=(t.day*7+i*5)%Math.max(1,ps.length)
  let left=f.stock.slice(),limit=(3+t.lots[i][1]*2+Math.min(3,f.plan.items.filter(v=>v[3]==='counter').length))
  for(let j=0;j<ps.length&&f.served.length+out.length<limit;j++){
   const n=(start+j)%ps.length,p=ps[n],key=socialKey(p)
   if(p.age<16||p.home>=0&&a.gates[p.home]<0||f.served.includes(key)||(f.kind===34?p.fillAt:p.foodAt)===t.id+'/'+t.day)continue
   const balance=t.wallets[n]??(12+n%9)
   const wants=f.kind===34?[3]:[0,1,2].map(v=>(v+p.identity+t.day)%3)
   for(const g of wants){
    const fuel=g===3,qty=fuel?5:1
    if(fuel&&(!motorist(p)||(p.vehicle?.fuel??3)>10))continue
    if(left[g]<qty||balance<f.price[g]||f.price[g]>retail[g]+(p.identity*7+t.day+i)%3)continue
    out.push({key,n,g,qty,bill:f.price[g]})
    left[g]-=qty;break
   }
  }
  return out
 }
 // Both a resident and a visiting player settle through this ledger. There
 // is no second payment on the seller's client or when a till is reopened.
 function recordSale(t,i,f,m,q,fee){
  const cost=q.bill,tax=salesTax(f,cost)
  f.stock[q.g]-=q.qty
  f.gross+=cost;f.sales++;m.sales++
  const today=till(t,f)
  today.paid+=cost;today.wages+=fee;today.tax+=tax;today.checks++;today.units[q.g]+=q.qty
  if(tax){t.workshop.tax+=tax;t.cash+=tax;logTx(t,'tax',tax,'Малый бизнес № '+(i+1))}
  if(fee)f.cost+=fee
  const profit=cost-fee-tax
  journal(m,t,profit,goods[q.g]+(q.n<0?' · гость':'')+' · № '+(i+1))
  f.receipts.unshift([t.day,q.n,q.g,cost,profit])
  if(f.receipts.length>12)f.receipts.pop()
 }
 const bagLimit=6,bagSize=m=>(m?.bag||[]).reduce((a,b)=>a+b,0)
 // The buyer supplies a product, the last displayed price and their own
 // sequence. Quantity, owner, money, stock and tax come from game state.
 function buyAt(t,a,i,k,buyer,seller){
  const f=t.properties?.[i],g=k?.g
  if(!buyer||!seller||!Number.isInteger(i)||!f||!trade(f.kind)||!supported(f,g)||!ready(t,a,i,f))return 'Точка не работает'
  const self=buyer===seller,fuel=g===3,qty=fuel?5:1
  if(self&&fuel)return 'Используй колонку для своей машины'
  if(k.rev!==(buyer.bagRev||0))return 'Покупка уже изменилась'
  const bill=self?0:f.price[g]
  if(k.price!==bill||k.kind!==f.kind||k.sale!==f.sales)return 'Касса обновилась. Проверь предложение ещё раз'
  if(!(f.stock[g]>=qty))return 'Товар закончился'
  if(fuel?buyer.fuel>40:bagSize(buyer)>=bagLimit)return fuel?'В баке нет места для 5 л':'Пакет полон. Угости соседей'
  if(buyer.wallet<bill)return 'Недостаточно личных средств'
  if(self){
   f.stock[g]-=qty
   f.withdrawn=(f.withdrawn||0)+qty
  }else{
   journal(buyer,t,-bill,goods[g]+' · покупка № '+(i+1))
   recordSale(t,i,f,seller,{n:-1,g,qty,bill},f.auto?1:0)
  }
  if(fuel)buyer.fuel=Math.min(45,buyer.fuel+qty)
  else (buyer.bag??=[0,0,0])[g]++
  buyer.bagRev=(buyer.bagRev||0)+1
  refresh(t,a)
  return ''
 }
 function share(t,m,who,k){
  const g=k?.g
  if(![0,1,2].includes(g)||!(m.bag?.[g]>0)||k.rev!==m.bagRev)return 'Заново выбери угощение'
  const p=peopleOf(t).find(v=>socialKey(v)===who)
  if(!p||p.treat?.city===t.id&&p.treat.day===t.day)return 'Выбери другого соседа'
  if(g===2&&p.age<18)return 'Предложи хлеб или фрукты'
  m.bag[g]--;m.bagRev++;m.shared=(m.shared||0)+1
  const hungry=!p.meal&&g!==2
  if(hungry){p.meal=true;delete p.shop}
  p.treat={day:t.day,city:t.id,g}
  remember(p,t.day,'Угощение от мэра · '+goods[g].toLowerCase()+(hungry?' · обед':''))
  return ''
 }
 function checkout(t,a,i,f,m,who,auto=false,travel){
  const q=queue(t,a,i,f)[0]
  if(!q||who!==q.key)return 'Покупатель уже ушёл или сменился'
  const ps=peopleOf(t),p=ps[q.n]
  const cost=q.bill
  t.wallets[q.n]=(t.wallets[q.n]??(12+q.n%9))-cost
  f.served.push(q.key)
  recordSale(t,i,f,m,q,auto?1:0)
  if(q.g===3){const car=syncCar(p);car.fuel+=q.qty;car.bought+=q.qty}
  p.basket={city:t.id,day:t.day,site:i,g:q.g,fuel:q.g===3,price:cost}
  p[q.g===3?'fillAt':'foodAt']=t.id+'/'+t.day
  if(q.g===0){p.loafDay=t.day;p.breadSite=p.basket}
  if(travel&&p.home>=0)travel(p.home,i,.5)
  if(f.sales%4===1)remember(p,t.day,goods[q.g]+' · № '+(i+1)+' · '+cost+' ◈')
  if(auto)queue(t,a,i,f)
  else refresh(t,a)
  return ''
 }
 function day(t,a,net,ps,m,travel){
  if(!t.roads)return
  setupTown(t)
  const x=t.workshop
  let pumps=0,labs=0,clinic=0,station=false,labSite=-1,gassing=false
  for(let i=0;i<t.lots.length;i++){
   const [k,l]=t.lots[i]
   if(!k||!net.access[i]||!a.electric.served[i])continue
   if(k===35)pumps+=l
   if(k===36&&a.utilities?.service[0].served[i]){labs+=l;if(labSite<0)labSite=i}
   if(k===7)clinic+=l
   if(k===34)station=true
   if(k===38)gassing=true
  }
  x.lastOil=Math.min(3*pumps,Math.max(0,40+16*pumps-x.oil))
  x.oil+=x.lastOil;x.produced+=x.lastOil
  const barrels=Math.min(x.oil,pumps*2,Math.max(0,Math.floor((140+pumps*35-x.petrol)/5)))
  x.oil-=barrels;x.petrol+=5*barrels;x.refined+=5*barrels;x.lastFuel=barrels*5
  x.lastPills=Math.min(4*labs,Math.max(0,60+12*labs-x.pills))
  x.pills+=x.lastPills
  x.associated=gassing&&pumps?Math.min(pumps,a.utilities?.service[3].homes||0):0
  if(x.associated){t.cash+=x.associated;logTx(t,'trade',x.associated,'Попутный газ · кварталы')}
  let sick=0,health=0,bought=0,treated=0,cars=0,parked=0
  x.visits=[]
  for(let i=0;i<ps.length;i++){
   const p=ps[i],car=syncCar(p)
   if(car){
    cars++
    // Drivers can import small amounts in a town without a local fuel market.
    if(!station&&car.fuel<2)car.fuel+=5
    car.fuel=Math.max(0,car.fuel-(p.bus!=null?0:p.job>=0?2:1))
    if(!car.fuel)parked++
   }
   let h=p.vital??(92+(p.identity%9)),home=p.home
   const pipe=a.utilities?.service
   const dry=home>=0&&pipe&&(!pipe[0].served[home]||!pipe[1].served[home])
   const exposed=a.electric.winter&&p.heating&&!(pipe?.[2].served[home]||pipe?.[3].served[home])
   const odds=4+(dry?7:0)+(exposed?6:0)+(net.smog[home]?3:0)+(p.age>=65?3:0)
   if(h>=72&&(hash(socialKey(p)+':'+t.day)%100)<odds){
    h=50+(p.identity%13);p.ill=t.day
    remember(p,t.day,'Простуда · нужно отдохнуть')
   }
   if(h<72){
    if(labs&&x.pills>0&&home>=0&&net.access[home]&&t.wallets[i]>=1){
     x.pills--;x.given++;t.wallets[i]--;bought++
     h+=28;p.medicine={day:t.day,i:labSite,city:t.id}
     if(x.visits.length<12)x.visits.push([i,labSite])
     travel(home,labSite,.4)
     remember(p,t.day,'Лекарство из аптеки № '+(labSite+1))
    }else h+=dry?2:4
    if(clinic&&net.care[home]&&treated<8*clinic){treated++;h+=10}
   }else h+=p.meal?3:1
   p.vital=Math.min(100,h);health+=p.vital
   if(h<72)sick++
   else delete p.ill
  }
  if(bought){t.cash+=bought;logTx(t,'trade',bought,'Аптека · '+bought+' упаковок')}
  Object.assign(x,{sick,health:Math.round(health/Math.max(1,ps.length)),cars,parked,bought,treated,day:t.day})
  if(!m)return
  for(const key in t.properties){
   const i=+key,f=t.properties[i]
   if(!trade(f.kind))continue
   // A standing order is opt-in per product. Only one pack per day,
   // never use the town treasury or the owner's last ten coins.
   if(f.repeat&&f.orderedDay!==t.day&&t.lots[i][1]>=2&&ready(t,a,i,f)){
    f.orderedDay=t.day
    for(let g=0;g<4;g++)if((f.repeat&(1<<g))&&supported(f,g)&&stored(f,g)*2<=pack[g]){
     const offer=source(t,a,g)
     if(offer&&m.wallet>=11+offer.unit)deliver(t,m,a,i,f,g,'courier')
    }
   }
   const q=queue(t,a,i,f).slice()
   if(f.auto)for(const order of q)if(checkout(t,a,i,f,m,order.key,true,travel))break
  }
 }
 // One car belongs to the player across every town. Old saves have no
 // bodywork entry and stay pristine until the first substantial impact.
 // The contact coordinates and normal are signed thousandths. Legacy LAN
 // clients supplied just a signed speed, which means a centred bumper hit.
 function impact(n){
  const old=Number.isInteger(n),km=old?n:n?.km
  if(!Number.isInteger(km)||Math.abs(km)<13||km>141||km< -23)return null
  if(old)return {km,x:0,z:Math.sign(km)*1000,nx:0,nz:Math.sign(km)*1000,width:1000}
  const {x,z,nx,nz,width}=n
  if(![x,z,nx,nz,width].every(q=>Number.isInteger(q)&&Math.abs(q)<=1000)||width<0||
   Math.abs(nx*nx+nz*nz-1e6)>1500||!(Math.abs(x)===1000&&x*nx>0||Math.abs(z)===1000&&z*nz>0))return null
  return {km,x,z,nx,nz,width}
 }
 function condition(m){
  const b=m?.bodywork,front=b?.front||0,rear=b?.rear||0
  const wear=Math.min(100,front+rear)
  const hits=b?.hits||[]
  if(!b?.hits)for(const [loss,sign] of [[front,1],[rear,-1]])if(loss){
   const km=Math.min(sign<0?23:141,12+Math.max(1,Math.round((Math.sqrt(.27**2+.0148*loss)-.27)/.0074)))
   hits.push({...impact(sign*km),loss,full:loss})
  }
  return {front,rear,wear,hits,revision:b?.revision||0,cost:Math.ceil(.12*wear)}
 }
 function storeHits(m,d,hits){
  const b={front:0,rear:0,revision:d.revision+1,hits}
  for(const h of hits)b[h.z>=0?'front':'rear']+=h.loss
  m.bodywork=b
 }
 function dent(m,n){
  const hit=impact(n),d=condition(m)
  if(!hit||d.wear===100)return 0
  const km=Math.abs(hit.km)-12
  const loss=Math.min(100-d.wear,Math.max(1,Math.round(km*.27+km*km*.0037)))
  const hits=[...d.hits,{...hit,loss,full:loss}]
  // Bound the saved geometry and remeshing work. Combine the closest pair
  // on the same half of the car, retaining the stronger point and all wear.
  if(hits.length>16){
   let best=Infinity,i,j
   for(let a=0;a<hits.length;a++)for(let b=0;b<a;b++){
    const u=hits[a],v=hits[b]
    if((u.z<0)!==(v.z<0))continue
    const dist=(u.x-v.x)**2+5*(u.z-v.z)**2+(u.nx-v.nx)**2+(u.nz-v.nz)**2
    if(dist<best){best=dist;i=a;j=b}
   }
   const u=hits[i],v=hits[j]
   hits[i]={...u.loss>=v.loss?u:v,loss:u.loss+v.loss,full:u.full+v.full}
   hits.splice(j,1)
  }
  storeHits(m,d,hits)
  return loss
 }
 function vehicleCommand(s,t,m,op,n,k){
  const d=condition(m)
  // A replay of a network message cannot charge twice, apply an old
  // collision after a repair, or repair a different state for a stale price.
  if(!Number.isSafeInteger(k)||k!==d.revision)return 'Состояние машины изменилось'
  if(op==='mayorImpact'){
   return dent(m,n)?'':'Проверь параметры удара'
  }
  if(!d.wear)return 'Машина уже в порядке'
  if(n==='workshop'){
   if(m.wallet<d.cost)return 'Не хватает личных денег на ремонт'
   journal(m,t,-d.cost,'Ремонт машины')
   m.bodywork={front:0,rear:0,revision:d.revision+1}
  }else if(n==='tools'){
   if(m.lastFix===(s.epoch||0))return 'Набор инструментов доступен завтра'
   let budget=24
   const hits=[]
   for(const hit of d.hits){
    const fixed=Math.min(budget,hit.loss)
    budget-=fixed
    if(hit.loss>fixed)hits.push({...hit,loss:hit.loss-fixed})
   }
   storeHits(m,d,hits)
   m.lastFix=s.epoch||0
  }else return 'Выбери способ ремонта'
  return ''
 }
 function command(s,u,p,t,a,op,n,k){
  setupTown(t)
  const m=profile(p,u),item=owned(t,n,u)?t.properties[n]:null,kind=t.lots[Number.isInteger(n)?n:-1]?.[0]
  if(op==='mayorImpact'||op==='mayorRepair')return vehicleCommand(s,t,m,op,n,k)
  if(op==='mayorShare')return share(t,m,n,k)
  if(op==='mayorStyle'){
   if(!Number.isInteger(n)||n<0||n>=8||!Number.isInteger(k)||k<0||k>=6)return 'Выбери образ и цвет машины'
   m.look=n;m.paint=k;return ''
  }
  if(op==='mayorGrant'){
   if(![5,10,25,50,100].includes(n)||m.wallet<n)return 'Проверь личный счёт'
   journal(m,t,-n,'Вклад в город');t.cash+=n;m.donated+=n
   logTx(t,'aid',n,'Личный вклад мэра');return ''
  }
  if(op==='mayorShift'){
   if(!Number.isInteger(n)||!work[kind]||a.gates[n]<0||!a.electric.served[n])return 'Нужна работающая смена'
   if(m.worked===(s.epoch||0))return 'Смена уже оплачена. Возвращайся завтра'
   const [title,wage]=work[kind]
   journal(m,t,wage+Math.min(4,Math.floor(m.shifts/5)),title+' · № '+(n+1))
   m.worked=s.epoch||0;m.shifts++;return ''
  }
  if(op==='mayorDrive'){
   // A distance report can only spend fuel, never create stock or credit.
   if(!Number.isInteger(n)||n<1||n>5000||!Number.isFinite(m.fuel))return 'Проверь расстояние'
   const left=Math.max(0,Math.round(m.fuel*10000)),spent=Math.min(left,n)
   m.fuel=(left-spent)/10000;m.odometer=(m.odometer||0)+spent
   return ''
  }
  if(op==='mayorFuel'){
   const roadside=n===-1
   if(!roadside&&(!item||kind!==34||!ready(t,a,n)||item.stock[3]<5))return 'Нужна работающая АЗС с запасом бензина'
   if(m.fuel>40)return 'В баке нет места для 5 л'
   const cost=roadside?7:2
   if(m.wallet<cost){
    if(!roadside||m.fuel>1||m.rescue===(s.epoch||0))return 'Нужны личные деньги'
    m.rescue=s.epoch||0;m.fuel+=1;return ''
   }
   if(!roadside){item.stock[3]-=5;queue(t,a,n,item)}
   m.fuel=Math.min(45,m.fuel+5);journal(m,t,-cost,roadside?'Канистра · 5 л':'Заправка · 5 л')
   return ''
  }
  if(op==='mayorFlat'){
   if(!Number.isInteger(n)||kind!==1||t.lots[n][1]!==1||t.properties[n]||a.gates[n]<0)return 'Выбери свободное одноэтажное жильё'
   // Purchase a private annex, never evict a family or take a tenant's title.
   if(m.wallet<32)return 'Нужно 32 ◈ на личном счёте'
   journal(m,t,-32,'Квартира · № '+(n+1));m.firstHome=true
   t.properties[n]={owner:u,kind,plan:book.draft(1,m.seed),style:appearance(t,n),rev:1}
   return ''
  }
  if(!item||item.kind!==kind)return 'Выбери свою недвижимость'
  if(op==='mayorPlan'){
   if(k?.rev!==item.rev)return 'Этот план уже изменился. Открой редактор ещё раз'
   const q=book.quote(item.plan,k.plan,kind)
   if(q.error)return q.error
   if(m.wallet<q.cost)return 'Нужно '+q.cost+' ◈ на личном счёте'
   const old=item.plan
   if(kind===1&&(old.w!==q.plan.w||old.h!==q.plan.h))return 'В квартире нельзя менять фундамент'
   item.plan=q.plan
   if(trade(kind)&&item.stock.some((v,g)=>stored(item,g)+(m.cargo?.id===t.id&&m.cargo.to===n&&m.cargo.g===g?m.cargo.qty:0)>capacity(t,n,g))){
    item.plan=old;return 'Не хватает полок для товара на складе или в пути'
   }
   item.rev++
   if(q.cost)journal(m,t,-q.cost,'Обустройство · № '+(n+1))
   return ''
  }
  if(op==='mayorFacade'){
   if(![0,1,2].includes(k))return 'Выбери фасад'
   item.style=k;item.rev++;return ''
  }
  if(op==='mayorSell'){
   if(m.cargo?.to===n&&m.cargo.id===t.id)return 'Сначала разгрузи багажник'
   if(item.stock?.some((v,g)=>stored(item,g)>0))return 'Сначала распродай товар'
   if(kind===1)journal(m,t,16,'Продажа квартиры')
   else{
    const value=Math.floor(types[kind][1]*t.lots[n][1]*.5)
    journal(m,t,value,'Продажа · № '+(n+1))
    t.lots[n]=[0,0];delete t.inv[n];delete t.mains?.taps[n]
   }
   delete t.properties[n]
   return ''
  }
  if(!trade(kind))return 'Выбери лавку или АЗС'
  if(op==='mayorOrder'){
   const error=deliver(t,m,a,n,item,k?.g,k?.mode,k?.from,k)
   if(error)return error
  }else if(op==='mayorRepeat'){
   if(t.lots[n][1]<2)return 'Регулярные поставки доступны со второго уровня'
   if(!supported(item,k?.g)||typeof k?.on!=='boolean')return 'Проверь вид товара'
   const bit=1<<k.g
   item.repeat=k.on?(item.repeat||0)|bit:(item.repeat||0)&~bit
  }else if(op==='mayorPacking'){
   if(kind!==33||typeof k!=='boolean')return 'Выбери способ выкладки'
   item.byHand=k
   if(!k&&item.boxed){
    for(let g=0;g<3;g++){item.stock[g]+=item.boxed[g];item.boxed[g]=0}
    item.crateRev=(item.crateRev||0)+1
   }
  }else if(op==='mayorUnpack'){
   const g=k?.g
   if(kind!==33||!item.byHand||!supported(item,g)||k?.rev!==(item.crateRev||0)||!(item.boxed?.[g]>=pack[g]))return 'Коробка уже разобрана'
   item.stock[g]+=pack[g];item.boxed[g]-=pack[g]
   item.crateRev=(item.crateRev||0)+1
   m.crates=(m.crates||0)+1
  }else if(op==='mayorPrice'){
   if(!supported(item,k?.g)||!Number.isInteger(k?.v)||k.v<2||k.v>8)return 'Допустимая цена от 2 до 8 ◈'
   item.price[k.g]=k.v
  }else if(op==='mayorOpen'||op==='mayorAuto'){
   if(typeof k!=='boolean')return 'Проверь режим'
   item[op==='mayorOpen'?'open':'auto']=k
  }else if(op==='mayorServe')return checkout(t,a,n,item,m,k)
  else return 'Действие недоступно'
  queue(t,a,n,item);return ''
 }
 function refresh(t,a){
  if(!t.properties)return
  for(const i in t.properties)if(trade(t.properties[i].kind))queue(t,a,+i)
 }
 return {goods,retail,pack,wholesale,work,bagLimit,bagSize,buyAt,profile,story,impact,condition,dent,setupTown,motorist,errand,appearance,personal,buy,suggest,capacity,stored,source,maxPacks,quote,ready,command,day,refresh,book}
}
if(typeof module!=='undefined')module.exports=municipalLife
