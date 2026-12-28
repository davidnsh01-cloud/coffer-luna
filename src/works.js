// Street and railway construction. The world owns all validation and costs.
const Works=(()=>{
 const names=['Снести','Грунтовка','Улица с сетями','Проспект','Пешеходная тропа']
 const cash=v=>v+' ◈'
 function text(parent,value){
  const el=document.createElement('p')
  el.textContent=value;parent.append(el);return el
 }
 function start(op){
  edit(op,0,op==='strip'?'Снос и замена дорог':'Новый вокзал')
  $('#hint').textContent=op==='strip'?'Нажми на участок улицы между перекрёстками':'Выбери пустой участок у дороги'
 }
 function nearEdge(t,d,v){
  let best=null,gap=d.step*.25
  for(const [a,b] of d.edges){
   const key=E.link(a.num,b.num),k=t.roads[key]||(t.walk?.[key]?4:0)
   if(!k)continue
   const dx=b.x-a.x,dz=b.z-a.z
   const u=Math.max(0,Math.min(1,((v.x-a.x)*dx+(v.z-a.z)*dz)/(dx*dx+dz*dz||1)))
   const h=Math.hypot(a.x+u*dx-v.x,a.z+u*dz-v.z)
   if(h<gap){gap=h;best={a,b,k,key}}
  }
  return best
 }
 function site(t,i,h){
  return t.lots[i]?.[0]===0&&!t.fields?.[i]&&!t.zones?.[i]&&!t.sites?.[i]&&h.access[i]&&E.serviceFit(t,i)
 }
 function pick(d,a){
  const kind=tool.op
  if(kind!=='strip'&&kind!=='station')return false
  const t=cur(),arr=[],hint=$('#hint')
  if(trace){dispose(trace);trace=null}
  gesture.hit=null
  if(kind==='strip'){
   const edge=nearEdge(t,d,a)
   if(!edge){hint.textContent='Нажми ближе к дороге';return true}
   const {a:u,b:v,k}=edge
   const n=[u.num,v.num],p=E.proposal(t,...n,0)
   if(p.path.length!==2){hint.textContent='На этом отрезке есть узел. Выбери часть улицы';return true}
   gesture.hit={n,k}
   hint.textContent=names[k]+' · выбрать участок'
   for(const f of [0,-.08,.08]){
    const off=V(v.z-u.z,0,u.x-v.x).normalize().multiplyScalar(f*d.step)
    seg(arr,surface(u.clone().add(off),.27),surface(v.clone().add(off),.27))
   }
  }else{
   const i=d.lots.findIndex(p=>insideLot(p,a)),p=d.lots[i]
   if(!p||!site(t,i,E.network(t))){hint.textContent='Нужен свободный участок с подъездом';return true}
   gesture.hit={i}
   p.cell.forEach((v,j)=>seg(arr,surface(v,.27),surface(p.cell[(j+1)%p.cell.length],.27)))
   hint.textContent='Вокзал · № '+(i+1)+' · '+cash(E.price(t,25,0))
  }
  trace=lines(d.root,arr,kind==='strip'?0xff7155:0x6effd3)
  return true
 }
 function finish(e){
  if(!tool||!['strip','station'].includes(tool.op))return false
  preview(e)
  const hit=gesture.hit,kind=tool.op
  gesture=null
  if(hit){
   if(kind==='strip')street(hit.n,hit.k)
   else confirmStation(hit.i)
  }
  return true
 }
 function clearPreview(){if(trace){dispose(trace);trace=null}}
 function street(n,k){
  const key=E.link(...n),tid=id
  const impact=E.impact(cur(),E.proposal(cur(),...n,0))
  box(k?names[k]:'Участок освобождён','')
  if(k){
   const count=impact.lost.length
   const p=text(dlg,count?'После сноса без подъезда или сетей останутся здания ('+count+'). Участки '+impact.lost.slice(0,7).map(v=>'№ '+(v+1)).join(', ')+(count>7?'…':''):'Здания сохранят подключение к центру.')
   if(count)p.style.color='#ffc49a'
   btn(dlg,'Снести этот участок',()=>change(0),'danger').id='confirmStrip'
  }
  text(dlg,k?'Заменить прямо на месте':'На прежнем месте можно проложить новую дорогу.')
  for(const type of [2,3,1,4]){
   if(k===type||k&&k!==4&&type===4)continue
   const offer=E.proposal(cur(),...n,type)
   if(offer.edges.size!==1)continue
   const lost=E.impact(cur(),offer).lost.length
   btn(dlg,names[type]+' · '+cash(offer.cost)+(lost?' · отключений '+lost:''),()=>change(type),'slim').id='repave'+type
  }
  btn(dlg,k?'Отмена':'Продолжить снос',()=>{clearPreview();dlg.close()})
  if(!k)btn(dlg,'Проложить другую улицу',()=>edit('avenue',2,'Улица с сетями'),'action')
  async function change(type){
   if(id!==tid||!own()||!tool||tool.op!=='strip')return
   if((cur().roads[key]||(cur().walk?.[key]?4:0))!==k)return note('Улица уже изменилась')
   if(await act('road',n,type)){
    clearPreview();rebuild();side.hidden=true
    if(type){dlg.close();note(names[type]+' · готово')}
    else street(n,0)
   }
  }
 }
 function confirmStation(i){
  const t=cur(),cost=E.price(t,25,0)
  box('Построить вокзал','')
  text(dlg,nameOf(t.id)+' · участок № '+(i+1)+'. В казне '+cash(t.cash)+'.')
  btn(dlg,'Построить за '+cash(cost),async()=>{
   if(id!==t.id)return
   if(await act('railStation',i)){
    clearPreview();if(tool)endTool()
    rebuild(i);rail(i)
   }
  },'action').id='confirmStation'
  btn(dlg,'Выбрать другой участок',()=>{clearPreview();if(tool)dlg.close();else start('station')})
 }
 function rail(index){
  if(!own())return note('Чтобы прокладывать линии, возьми управление городом')
  const t=cur(),net=E.network(t)
  const stations=t.lots.flatMap(([k],i)=>k===25?[i]:[])
  const i=stations.includes(index)?index:stations.find(j=>net.access[j]&&!E.closed(t,j))
  box('Железная дорога','')
  text(dlg,nameOf(id)+' · '+cash(t.cash)+' в казне')
  btn(dlg,'Новый вокзал · '+cash(E.price(t,25,0)),()=>start('station'),'action').id='placeStation'
  if(!stations.length){
   const d=E.groundMap(t)
   const candidates=d.lots.map((p,j)=>site(t,j,net)?j:-1).filter(v=>v>=0).sort((a,b)=>d.lots[a].v.lengthSq()-d.lots[b].v.lengthSq())
   text(dlg,'Выбери свободный участок у дороги. После строительства укажи станцию назначения.')
   for(const j of candidates.slice(0,3))btn(dlg,'Участок № '+(j+1)+' у дороги',()=>confirmStation(j),'slim').classList.add('suggestStation')
   return
  }
  for(const n of stations){
   const ready=net.access[n]&&!E.closed(t,n)
   const b=btn(dlg,'Вокзал № '+(n+1)+(ready?n===i?' · выбран':'':' · нет доступа'),()=>rail(n),n===i?'active':'slim')
   b.disabled=!ready
  }
  for(const [key,l] of Object.entries(s.railLines||{})){
   if(l.from!==id&&l.to!==id)continue
   const active=Regional.lines.find(q=>q.project===key)
   const dest=l.from===id?l.to:l.from
   text(dlg,nameOf(dest)+' · '+(active?'поездов '+active.shifts.length:'временно без движения'))
   if(active)btn(dlg,'Ехать в поезде',()=>{dlg.close();Departures.follow(active)},'action').classList.add('testRide')
   if(l.from===id||l.j!==-1)btn(dlg,'Закрыть линию',()=>{
    box('Закрыть линию','')
    text(dlg,nameOf(id)+' — '+nameOf(dest)+'. Поезда перестанут ходить. Стоимость путей не возвращается.')
    btn(dlg,'Закрыть',async()=>{if(id===t.id&&await act('closeRail',key))rail(i)},'danger').id='confirmClosure'
    btn(dlg,'Оставить',()=>rail(i))
   },'slim').classList.add('closeProject')
  }
  if(i==null)return
  text(dlg,'Новое направление. Для свободного города в смету входит посадочная платформа.')
  const input=document.createElement('input')
  input.type='search';input.placeholder='Город или номер';input.id='railSearch';input.style.width='100%'
  input.setAttribute('aria-label','Город назначения')
  const rows=document.createElement('div')
  dlg.append(input,rows)
  const home=byId.get(t.id)
  const area=[home],seen=new Set(area)
  for(const c of area){
   if(area.length>=72)break
   for(const z of c.near)if(z.r>=0&&!seen.has(z)){seen.add(z);area.push(z)}
  }
  const list=[...new Set([...Object.values(s.towns).map(t=>byId.get(t.id)),...area])].filter(c=>c&&c!==home)
  function show(){
   const q=input.value.toLowerCase().trim()
   rows.replaceChildren()
   let count=0
   const choices=q?cells.filter(c=>c.r>=0&&c!==home&&(String(c.id)===q||nameOf(c.id).toLowerCase().includes(q))).sort((a,b)=>home.v.dot(b.v)-home.v.dot(a.v)).slice(0,12):list
   for(const c of choices){
    if(count>=8)break
    const dst=s.towns[c.id],options=dst?dst.lots.flatMap(([k],v)=>k===25?[v]:[]):[-1]
    if(!options.length&&q)text(rows,nameOf(c.id)+' · в городе нужен вокзал')
    for(const j of options){
     const n=[i,c.id,j],offer=E.railOffer(s,id,n)
     if(offer.error){if(q)text(rows,nameOf(c.id)+' · '+offer.error);continue}
     count++
     const b=btn(rows,nameOf(c.id)+(j<0?' · платформа':' · № '+(j+1))+' · '+cash(offer.cost),()=>quote(n,offer),'slim')
     b.dataset.to=c.id
    }
   }
   if(!rows.children.length)text(rows,'Нет доступных направлений. Попробуй другое название.')
  }
  input.oninput=show;show()
 }
 function quote(n,offer){
  const {from,to,path,j}=offer.line
  box('Новая линия','')
  text(dlg,path.map(i=>nameOf(cells[i].id)).join('  →  '))
  text(dlg,'Два пути · перегонов '+(path.length-1)+(j<0?' · новая платформа':'')+'. В казне '+cash(cur().cash)+'.')
  btn(dlg,'Проложить пути · '+cash(offer.cost),async()=>{
   if(id===from&&await act('layRail',n,offer.cost)){
    rail(n[0]);note('Линия открыта · '+nameOf(to))
   }
  },'action').id='confirmTrack'
  btn(dlg,'Назад',()=>rail(n[0]))
 }
 return {start,pick,finish,rail,nearEdge}
})()
