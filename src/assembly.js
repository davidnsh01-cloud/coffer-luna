// Port-based editing. No mesh, UI or save dependencies. An edit returns a
// new list only after checking contacts, envelope and catalogue limits.
const Assembly=(S=>{
 const P=S.PART_BY_ID
 const axes=[[1,0],[0,1],[-1,0],[0,-1]]
 const x=p=>p.gx+p.def.w/2,z=p=>p.gz+p.def.w/2
 const axis=(a,b)=>x(a)===x(b)&&z(a)===z(b)
 const position=(key,X,Y,Z)=>[key,X-P[key].w/2,Y,Z-P[key].w/2]
 const bottom=p=>p.gy+p.def.h
 const boxError='Нет места · удали лишнюю деталь или выбери другой стык'
 const fresh=()=>[['pod',-1,0,-1]]
 const unpack=bp=>bp.map(S.pack)
 function scene(bp){
  const items=unpack(bp),pod=items.find(p=>p.def.crew)
  const core=items.filter(p=>!p.def.radial&&axis(p,pod)).sort((a,b)=>a.gy-b.gy)
  const tanks=core.filter(p=>p.def.cat==='tanks')
  return {items,pod,core,tanks}
 }
 function check(bp,indices=[],extra={}){
  if(!S.bounds(bp))return {error:'Предел ангара · до 80 деталей и 68 м по вертикали'}
  const items=unpack(bp)
  for(let i=0;i<items.length;i++){
   for(let j=0;j<i;j++)if(S.partsOverlap(items[i],items[j]))return {error:boxError}
  }
  // Permit an unfinished stage. Free-floating parts and broken diameter
  // changes are never inserted silently, even by the quick-build buttons.
  for(const i of indices)if(items.length>1&&!items.some(p=>p.i!==i&&S.partsTouch(items[i],p)))return {error:'Нет подходящего крепления'}
  return {bp,indices,list:indices.map(i=>bp[i]),...extra}
 }
 // Components hang from the central spine. A tall side booster can cross
 // several axial joints. Move the entire attached block with its own tank.
 function flanks(graph,host){
  if(host.def.cat!=='tanks')return new Set()
  const group=new Set(graph.items.filter(p=>p.def.radial&&S.partsTouch(p,host)))
  for(const p of group)for(const q of graph.items){
   if(group.has(q)||axis(q,graph.pod))continue
   if(S.partsTouch(p,q))group.add(q)
  }
  return group
 }
 function translate(graph,out,from,dy){
  const moved=new Set()
  for(const p of graph.core)if(p.gy>=from){
   moved.add(p)
   for(const q of flanks(graph,p))moved.add(q)
  }
  for(const p of moved)out[p.i][2]+=dy
 }
 // Route a legal change in diameter via one or two actual catalogue parts.
 function bridge(a,b,assist){
  if(!a||!b||S.axisMate({def:a},{def:b}))return []
  const joint=[]
  if(a.thrust&&!b.isSep&&assist&&!a.solid)joint.push(a=P['sep_'+a.bottom])
  if(!a||!a.bottom||!b.top||a.bottom===b.top&&!S.axisMate({def:a},{def:b}))return null
  if(a.bottom!==b.top){
   if(!assist||a.thrust)return null
   let direct=P['ad_'+a.bottom+b.top]
   if(direct)joint.push(direct)
   else{
    const pair=[P['ad_'+a.bottom+4],P['ad_4'+b.top]]
    if(!pair.every(Boolean))return null
    joint.push(...pair)
   }
  }
  let prev=a
  for(const d of [...joint,b]){
   if(d!==prev&&!S.axisMate({def:prev},{def:d}))return null
   prev=d
  }
  return joint
 }
 function splice(graph,at,d,replace=false,assist=true){
  const {items,core,pod}=graph
  const out=items.map(p=>p.raw.slice())
  const top=core[at-1],old=replace?core[at]:null,lower=core[at+(replace?1:0)]
  if(old?.def.crew)return {error:'Капсула задаёт ось сборки'}
  const before=bridge(top?.def,d||lower?.def,assist),after=d?bridge(d,lower?.def,assist):[]
  if(!before||!after)return {error:'Этот стык не подходит · проверь диаметр и порядок деталей'}
  const parts=[...before,...(d?[d]:[]),...after],height=parts.reduce((n,v)=>n+v.h,0)
  // Keep the capsule at its datum when changing the escape system.
  let y=top?bottom(top):(lower?.gy??0)-height
  if(lower&&top)translate(graph,out,lower.gy,y+height-lower.gy)
  const drop=new Set(),indices=[]
  const append=part=>{
   const p=position(part.id,x(pod),y,z(pod))
   let i=out.length
   if(old&&part===d){
    i=old.i;out[i]=p
    const offset=(part.w-old.def.w)/2
    for(const side of flanks(graph,old)){
     if(part.cat!=='tanks')return false
     out[side.i][1]+=Math.sign(x(side)-x(pod))*offset
     out[side.i][3]+=Math.sign(z(side)-z(pod))*offset
     out[side.i][2]+=y+part.h-bottom(old)
    }
   }else out.push(p)
   indices.push(i);y+=part.h
   return true
  }
  if(old&&!d){
   drop.add(old.i)
   for(const p of flanks(graph,old))drop.add(p.i)
  }
  for(const part of parts)if(!append(part))return {error:'Сначала сними боковые крепления с бака'}
  const bp=out.filter((p,i)=>!drop.has(i))
  const added=before.concat(after).map(p=>p.id)
  const result=check(bp,indices.map(i=>bp.indexOf(out[i])),{added})
  // A replacement must not knock a short leg or clamp off its tank.
  if(!result.error&&old&&d){
   const now=unpack(bp)
   for(const v of flanks(graph,old))if(v.def.radial&&!S.partsTouch(now[old.i],now[v.i]))return {error:'Боковые опоры не помещаются на этом баке'}
  }
  return result
 }
 function radial(graph,d,{at=-1,sym=2,dir=0,gy,kit=false}={}){
  const {items,tanks,pod}=graph,selected=items[at],clamp=selected?.def.isRadialSep
  const host=clamp?tanks.find(t=>S.partsTouch(t,selected)):tanks.includes(selected)?selected:
   d.isLegs?tanks[0]:tanks.at(-1)
  if(!host)return {error:'Выбери центральный бак для крепления'}
  if(clamp)dir=direction(selected,pod)
  const base=bottom(host),limit=host.gy
  const side=kit||d.solid||clamp&&!d.radial
  if(side&&!d.solid&&!kit&&d.cat!=='tanks')return {error:'На боковой отделитель поставь бак или ускоритель'}
  if(!side&&!d.radial)return {error:'Для этого узла нужен боковой отделитель'}
  if(!side&&host.def.h<d.h)return {error:'Выбери бак подлиннее для бокового монтажа'}
  const out=items.map(p=>p.raw.slice()),indices=[],added=[]
  const add=(k,X,Y,Z)=>{
   indices.push(out.length);out.push(position(k,X,Y,Z))
  }
  for(let j=0;j<sym;j++){
   const [dx,dz]=axes[(dir+j*4/sym)%4]
   const put=(k,y,gap=0)=>{
    const r=(host.def.w+P[k].w)/2+gap
    add(k,x(host)+dx*r,y,z(host)+dz*r)
   }
   if(!side){
    put(d.id,Math.min(base-d.h,Math.max(limit,gy??base-d.h)))
    continue
   }
   if(host.def.h<2)return {error:'Для отделителей нужен более длинный бак'}
   const mount=items.find(p=>p.def.isRadialSep&&S.partsTouch(host,p)&&direction(p,pod)===(dir+j*4/sym)%4)
   const y=mount?.gy??Math.max(limit,base-Math.max(3,Math.min(host.def.h,Math.round((kit?7:d.h)*.5))))
   if(!mount){put('sep_r',y);added.push('sep_r')}
   if(kit){
    const offset=Math.max(y+2,Math.min(y+4,base))
    put('cone',offset-5,1);put('t_lg',offset-4,1);put('e_main',offset,1)
   }else{
    const tail=graph.core.find(v=>v.gy===base&&v.def.thrust)
    put(d.id,d.solid?Math.min(y-1,base+(tail?.def.h||0)-d.h):Math.min(y,Math.max(base-d.h,y+2-d.h)),1)
   }
  }
  return check(out,indices,{added})
 }
 function direction(p,pod){return axes.findIndex(([dx,dz])=>dx===Math.sign(x(p)-x(pod))&&dz===Math.sign(z(p)-z(pod)))}
 function sidePeers(graph,p,sym){
  const {items,pod}=graph,turn=direction(p,pod)
  const r=Math.hypot(x(p)-x(pod),z(p)-z(pod))
  return items.filter(v=>v.id===p.id&&v.gy===p.gy&&Math.hypot(x(v)-x(pod),z(v)-z(pod))===r&&
   (direction(v,pod)-turn)%(4/sym)===0)
 }
 function outer(graph,p,d,where,sym){
  const {items}=graph,out=items.map(v=>v.raw.slice()),indices=[]
  for(const q of sidePeers(graph,p,sym)){
   if(where==='replace'){
    if(q.def.w!==d.w||q.def.solid!==d.solid)return {error:'Сними блок перед сменой диаметра'}
    const delta=d.h-q.def.h
    for(const v of items)if(axis(v,q)&&v.gy>=bottom(q))out[v.i][2]+=delta
    out[q.i][0]=d.id
    if(d.solid)out[q.i][2]-=delta
    indices.push(q.i)
   }else{
    indices.push(out.length)
    out.push(position(d.id,x(q),where==='above'?q.gy-d.h:bottom(q),z(q)))
   }
  }
  return check(out,indices)
 }
 function remove(bp,at,sym=2){
  const graph=scene(bp),{items,core,pod}=graph,p=items[at]
  if(!p||p.def.crew)return {error:'Капсула задаёт ось сборки'}
  if(core.includes(p)){
   let result=splice(graph,core.indexOf(p),null,true,false)
   if(!result.error)return result
   // Keep an open joint editable when removing an adapter/separator.
   const out=items.map(q=>q.raw.slice()),skip=flanks(graph,p)
   skip.add(p)
   translate(graph,out,bottom(p),-p.def.h)
   return check(out.filter((v,i)=>!skip.has(items[i])))
  }
  const group=new Set(sidePeers(graph,p,sym))
  if(p.def.isRadialSep||!p.def.radial)for(const q of group)for(const v of items)
   if(!axis(v,pod)&&S.partsTouch(v,q))group.add(v)
  return check(items.filter(p=>!group.has(p)).map(p=>p.raw))
 }
 function plan(bp,key,{at=-1,where='below',sym=2,dir=0,gy,assist=true}={}){
  const kit=key==='sidepair',d=P[kit?'t_lg':key]
  if(!d||![1,2,4].includes(sym)||![0,1,2,3].includes(dir))return {error:'Выбери модуль и симметрию'}
  if(!bp.length&&d.crew)return check(fresh(),[0])
  if(!bp.some(v=>P[v[0]]?.crew))return {error:'Сначала установи капсулу'}
  const graph=scene(bp),{items,core}=graph,p=items[at]
  if(d.crew)return {error:'Капсула уже установлена'}
  if(where==='side'||kit)return radial(graph,d,{at,sym,dir,gy,kit})
  if(p&&!p.def.radial&&!core.includes(p)&&!d.radial)return outer(graph,p,d,where,sym)
  if(d.radial||d.solid)return {error:'Установи сбоку от бака'}
  if(where==='replace'&&(!p||!core.includes(p)))return {error:'Сначала выбери деталь на ракете'}
  if(p&&!core.includes(p))return {error:'Выбери узел на центральной оси'}
  if(d.isChute&&items.some(q=>q!==p&&q.def.isChute))return {error:'Парашют уже установлен'}
  if(d.isShield&&items.some(q=>q!==p&&q.def.isShield))return {error:'Тепловой щит уже установлен'}
  if(d.isFairing&&items.some(q=>q!==p&&q.def.isFairing))return {error:'Головной обтекатель уже есть'}
  const index=p?core.indexOf(p)+(where==='below'?1:0):where==='above'?0:core.length
  return splice(graph,index,d,where==='replace',assist)
 }
 // Only offer an explicit repair. A legacy project is never silently
 // charged for changed hardware, and an active mission is never refitted.
 function repair(bp){
  let out=S.fitStack(bp)
  for(let i=0;i<5&&S.bounds(out);i++){
   const craft=S.design({bp:out})
   let extra=null
   for(const [j,st] of craft.stages.entries()){
    const p=st.parallel
    if(!p)continue
    const axial=craft.stages[j+1]
    const short=p.initial*p.isp/p.booster*axial.thrust/axial.isp-p.main
    if(!(short>1e-6))continue
    const tank=axial.parts.find(v=>P[v[0]].cat==='tanks')
    if(!tank)break
    const options=S.PARTS.filter(v=>v.cat==='tanks'&&v.w===P[tank[0]].w).sort((a,b)=>a.fuel-b.fuel)
    const d=options.find(v=>v.fuel>=short)||options.at(-1)
    const at=out.findIndex(v=>v.join()===tank.join())
    if(at>=0)extra=plan(out,d.id,{where:'above',at})
    break
   }
   if(!extra?.bp)break
   out=extra.bp
  }
  return S.bounds(out)?out:bp
 }
 function steps(index=3){
  const bp=S.PRESETS[index].cfg.bp,groups=[]
  const use=(test,label)=>{
   const parts=bp.filter(test)
   if(parts.length)groups.push({parts,label})
  }
  const one=(id,label)=>use(p=>p[0]===id,label||P[id].desc)
  one('pod')
  for(const part of bp){
   const [id]=part,d=P[id]
   if(d.crew||d.radial||d.solid)continue
   use(p=>p===part,d.isSep&&!d.isFairing?'Отделит отработавшую ступень':d.desc)
   if(id==='t_md')one('legs','Четыре опоры · раскроются перед касанием')
  }
  use(p=>P[p[0]].solid||P[p[0]].isRadialSep,'Два ускорителя с парными узлами сброса')
  use(p=>P[p[0]].fin,'Стабильность при взлёте в плотной атмосфере')
  return groups
 }
 // A private, disposable flight with the same staging, fuel, heating
 // and landing rules as Solo and LAN. A small time slice per call lets
 // the inspector cancel or yield to pointer events between burns.
 function forecast(cfg,target='moon',level=1){
  const m=S.createMission(cfg,true,target)
  const town={mission:m,lots:[[29,level]],minerals:[0,0]}
  const session={towns:[town]}
  let reason='',cycles=0
  function next(){
   if(reason||m.phase==='done'||m.phase==='lost')return true
   S.runFlights(session,Math.min(.45,88/(m.warp||1)))
   if(m.phase==='lost')reason=m.reason||'Миссия прервана'
   else if(m.phase==='landed'){
    if(m.body!==target)reason='Корабль сел вне заданной цели'
    else if(!m.capacity)S.launchReturn(m)
    else Object.assign(m,{phase:'drill',sub:'drill',age:0,progress:0,ore:0})
   }else if(m.phase==='loaded')S.launchReturn(m)
   else if(m.phase==='done')return true
   if(!reason&&++cycles>=8800)reason='Путь не завершён за время расчёта'
   return !!reason
  }
  return {m,next,get reason(){return reason}}
 }
 return {fresh,scene,plan,remove,steps,direction,repair,forecast}
})(typeof Space!=='undefined'?Space:require('./space.js'))
if(typeof module!=='undefined')module.exports=Assembly
