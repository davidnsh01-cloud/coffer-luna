// One plan in metres drives the editor, the first-person room and the footprint on the street.
// Cells count from the entrance, row 0 faces the street. An edge (x,y,0) is the
// left side, (x,y,1) the front side. A missing segment is a full-width passage.
const PlotBook=(()=>{
 const unit=1.48
 // Key, label, replacement cost, public / domestic use, plan colour
 const catalog=[
  ['rack','Стеллаж',4,1,'#dda15b'],['counter','Касса',5,1,'#4babb4'],['cooler','Витрина',7,1,'#99d3cb'],
  ['table','Стол',3,3,'#ce9972'],['seat','Кресло',3,3,'#d6825f'],['lamp','Торшер',2,3,'#e9c36d'],
  ['fern','Растение',1,3,'#6cbb89'],['bed','Кровать',7,2,'#a1bceb'],['sofa','Диван',5,2,'#8297c4'],
  ['pantry','Кухня',6,2,'#80b2a2'],['book','Книги',4,3,'#b2977e'],['radio','Радиола',4,3,'#ce8052'],
  ['cabinet','Шкаф',4,2,'#b7856c'],['fridge','Холодильник',5,2,'#bdd6da'],['desk','Верстак',5,2,'#d2a776']
 ]
 const byKey=Object.fromEntries(catalog.map(x=>[x[0],x]))
 const business=k=>k===33||k===34
 function draft(k,style=0){
  const trade=business(k),w=7,h=trade?5:6
  let walls=[],items=trade?[[1,3,0,'rack'],[5,2,3,'counter'],[6,4,0,'fern']]:
    [[1,5,0,'bed'],[0,1,1,'pantry'],[4,4,0,'sofa'],[5,2,0,'table'],[6,5,0,'fern'],[3,5,0,'lamp']]
  if(k===34)items=[[0,1,1,'rack'],[2,3,0,'counter'],[0,4,0,'fern']]
  if(!trade)walls=[[0,3,1],[1,3,1],[3,3,0],[3,4,0],[3,5,0]]
  return {w,h,walls,items,finish:style%4}
 }
 // Presets produce ordinary plans. No hidden construction path or preset
 // identifier in saves. The same validation and price apply after edits.
 function reflect(plan){
  const {w}=plan
  return {...plan,items:plan.items.map(([x,y,t,k])=>[w-1-x,y,(4-t)%4,k]),
   walls:plan.walls.map(([x,y,d])=>[w-x-d,y,d])}
 }
 function presets(k,finish=0){
  const plans=[]
  const add=(title,w,h,walls,items)=>plans.push([title,{w,h,walls,items,finish}])
  plans.push([business(k)?k===33?'У прилавка':'Касса у окна':'С отдельной спальней',draft(k,finish)])
  if(k===33){
   add('Вдоль витрин',7,5,[],[[0,2,1,'rack'],[3,4,0,'cooler'],[6,2,3,'rack'],[1,1,1,'counter'],[5,4,0,'fern']])
   add('Лавка с кладовой',7,5,[[3,4,0],[3,3,0],[0,3,1],[2,3,1]],[[1,4,0,'book'],[4,4,0,'rack'],[6,4,0,'fern'],[5,1,3,'counter'],[0,1,1,'rack']])
   add('Островной зал',9,6,[],[[0,2,1,'cooler'],[2,3,0,'rack'],[4,3,0,'rack'],[6,3,0,'rack'],[1,5,0,'book'],[7,1,3,'counter'],[8,5,0,'fern'],[4,5,0,'lamp']])
  }else if(k===34){
   add('Линейная касса',7,5,[],[[2,3,0,'counter'],[4,3,0,'rack'],[6,2,3,'rack'],[0,4,0,'fern']])
   add('Зона отдыха',7,5,[[3,4,0],[3,3,0]],[[6,1,3,'rack'],[5,3,0,'counter'],[2,3,0,'seat'],[1,2,1,'table'],[0,4,0,'lamp'],[2,1,2,'seat'],[4,4,0,'fern']])
   add('Дорожный павильон',9,5,[[3,4,0],[3,3,0]],[[0,2,1,'rack'],[1,4,0,'radio'],[4,4,0,'rack'],[6,3,0,'counter'],[8,4,3,'lamp'],[7,1,2,'seat'],[1,1,2,'fern']])
  }else{
   add('Светлая студия',7,6,[],[[0,3,1,'bed'],[5,5,0,'pantry'],[5,2,3,'sofa'],[3,4,0,'table'],[0,5,0,'fern'],[1,1,0,'lamp']])
   add('Домашний кабинет',7,6,[[4,3,1],[6,3,1],[4,3,0],[4,4,0],[4,5,0],[2,0,0],[2,1,0]],[[6,5,0,'bed'],[4,5,0,'lamp'],[0,5,0,'pantry'],[3,5,0,'sofa'],[1,3,0,'table'],[0,0,2,'desk'],[0,2,1,'book'],[6,1,3,'fern']])
   add('Кухня и гостиная',7,6,[[2,4,0],[2,5,0],[2,2,0],[0,2,1],[2,0,0],[1,2,1]],[[0,5,0,'bed'],[0,2,1,'lamp'],[4,5,0,'pantry'],[6,5,0,'fridge'],[4,3,0,'table'],[6,1,3,'sofa'],[4,0,2,'radio'],[0,0,1,'fern']])
   if(k===39){
    add('Малый дом',5,5,[[2,3,0],[2,4,0]],[[0,4,0,'bed'],[4,4,0,'pantry'],[1,1,2,'table'],[4,2,3,'sofa'],[0,2,0,'fern']])
    add('Семейный дом',9,6,[[3,3,0],[3,4,0],[3,5,0],[0,3,1],[2,3,1],[6,3,0],[6,4,0],[6,5,0],[6,3,1],[8,3,1]],[[0,5,0,'bed'],[8,5,0,'bed'],[2,5,0,'book'],[6,5,0,'lamp'],[4,5,0,'sofa'],[4,3,0,'table'],[8,1,3,'pantry'],[8,2,3,'fridge'],[0,0,1,'fern'],[2,1,1,'seat']])
   }
  }
  return plans
 }
 const wallKey=(x,y,d)=>x+16*y+256*d
 function analyse(raw,k){
  const fail=error=>({error})
  if(!raw||typeof raw!=='object')return fail('Выбери план')
  const {w,h,finish}=raw
  if(![5,7,9].includes(w)||!Number.isInteger(h)||h<4||h>8||![0,1,2,3].includes(finish))return fail('Проверь размер фундамента')
  if(!Array.isArray(raw.items)||!Array.isArray(raw.walls)||raw.items.length>28||raw.walls.length>60)return fail('Лимит на этаж — 28 предметов и 60 перегородок')
  let walls=[],items=[],edges=new Set(),used=new Set(),counts={},value=w*h,door=w>>1
  const cell=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<w&&y>=0&&y<h
  for(const v of raw.walls){
   if(!Array.isArray(v)||v.length!==3)return fail('Проверь перегородки')
   const [x,y,d]=v
   if(!cell(x,y)||![0,1].includes(d)||!(d?y:x)||edges.has(wallKey(x,y,d)))return fail('Эта стена за пределами этажа или уже есть в плане')
   edges.add(wallKey(x,y,d));walls.push([x,y,d]);value++
  }
  for(const v of raw.items){
   if(!Array.isArray(v)||v.length!==4)return fail('Предмет вне участка')
   const [x,y,r,key]=v
   if(!cell(x,y))return fail('Предмет вне участка')
   const i=x+w*y,def=typeof key==='string'&&Object.hasOwn(byKey,key)&&byKey[key]
   if(![0,1,2,3].includes(r)||!def||!(def[3]&(business(k)?1:2)))return fail('Выбери подходящую мебель в пределах помещения')
   if(i===door||used.has(i))return fail('Оставь свободный вход и по одному предмету в клетке')
   if(key==='bed'){
    const a=x+[0,1,0,-1][r],b=y+[-1,0,1,0][r],j=a+b*w
    if(!cell(a,b)||j===door||used.has(j)||edges.has(wallKey(Math.max(a,x),Math.max(b,y),a===x?1:0)))return fail('Для кровати нужны две клетки подряд')
    used.add(j)
   }
   if(key==='lamp'&&(counts.lamp||0)>=4)return fail('До четырёх торшеров на этаж')
   used.add(i);items.push([x,y,r,key]);value+=def[2];counts[key]=(counts[key]||0)+1
  }
  // Validate every free cell plus a walkable side for each item. A decorative
  // corner may be occupied, but never allow furniture to seal off a room.
  const open=new Set([door]),touchable=new Set()
  for(const i of open){
   const x=i%w,y=(i/w)|0
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const a=x+dx,b=y+dy,j=a+b*w
    if(!cell(a,b)||edges.has(wallKey(Math.max(x,a),Math.max(y,b),dy?1:0)))continue
    if(used.has(j))touchable.add(j);else open.add(j)
   }
  }
  if(open.size+used.size!==w*h)return fail('Оставь проход в каждую комнату. Убери секцию стены или мебель')
  if(touchable.size!==used.size)return fail('К каждому предмету нужен подход хотя бы с одной стороны')
  if(business(k)&&(!counts.counter||!counts.rack&&k===33))return fail(k===33?'Нужны касса и стеллаж':'Оставь хотя бы одну кассу')
  return {plan:{w,h,finish,walls,items},counts,value,area:Math.round(w*h*unit*unit),open:[...open]}
 }
 function quote(old,next,k){
  const a=analyse(next,k)
  if(a.error)return a
  const b=analyse(old,k)
  if(b.error)return b
  // No cash-out on removing furniture. Rearrangement and rotations are free.
  let cost=Math.max(0,(next.w*next.h-old.w*old.h))*2+Math.max(0,next.walls.length-old.walls.length)+(next.finish===old.finish?0:3)
  for(const [key,n] of Object.entries(a.counts))cost+=Math.max(0,n-(b.counts[key]||0))*byKey[key][2]
  return {...a,cost}
 }
 return {unit,catalog,byKey,draft,presets,reflect,analyse,quote,business,wallKey}
})()
if(typeof module!=='undefined')module.exports=PlotBook
