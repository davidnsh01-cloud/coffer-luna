// Below-grade networks have their own rights of way. Repaving does not dig up
// installed pipes. A source must still have a functioning road and electricity.
function municipalPipes({types,graph,search,back,link,logTx}){
 const names=['Вода','Канализация','Тепло','Газ'],source=[15,17,37,38],units=[100,200,128,180],price=[2,2,3,3]
 const tones=['#56bcff','#c19976','#ff9066','#efd769']
 const owns=(t,i)=>types[t.lots[i]?.[0]]?.[3]>0||t.lots[i]?.[0]===39
 function start(t){
  if(t.mains||!t.roads||!t.lots)return
  // Original municipal pipes remain under the original roads, including
  // branches beside existing farm entrances. New streets have no free run.
  const links={},taps={}
  for(const e in t.roads)if(t.roads[e]>0)links[e]=3
  for(const [i,[k]] of t.lots.entries())if(k)taps[i]=3
  t.mains={links,taps}
 }
 function read(t,net,elec,layout){
  if(!t.mains||!t.roads||t.previewPowerGraph&&!layout)return null
  const g=layout||graph(t),{links,taps}=t.mains,service=[],suppliers=names.map(()=>[]),dest=[]
  let households=0,total=0
  for(let i=0;i<t.lots.length;i++){
   const [k,l]=t.lots[i]
   if(!k||!(net.gates[i]>=0))continue
   const ch=source.indexOf(k)
   if(ch>=0&&elec.served[i])suppliers[ch].push(i)
   dest.push(i)
   if(owns(t,i)){households++;total+=types[k][3]*l}
  }
  const cold=new Set(elec.houses),relief=[],supply=Math.max(1,total)
  let bad=0,central=0
  for(let c=0;c<4;c++){
   const bit=1<<c,live=new Set(),served=[],pumping=[],components=[],start=suppliers[c]
   let delivered=0,capacity=0,homes=0
   if(start.length){
    const root=new Map()
    for(const i of start){
     const gate=net.gates[i]
     if(!root.has(gate)){
      const label=components.length,area=new Set([gate])
      for(const v of area){
       live.add(v);root.set(v,label)
       for(const n of g.adj[v])if(links[link(v,n)]&bit)area.add(n)
      }
      components.push({capacity:0,used:0})
     }
     const region=components[root.get(gate)]
     const amount=Math.round((units[c]*t.lots[i][1]+(c===0&&i===start[0]?120:0))*(t.fund?.[0]??100)/100)
     region.capacity+=amount;capacity+=amount
    }
    let beds=0
    for(const i of dest){
     const gate=net.gates[i],plant=types[t.lots[i][0]],has=!!((taps[i]??3)&bit)||start.includes(i)
     const upper=beds+plant[3]*t.lots[i][1],allocated=Math.round(t.pop*upper/supply)-Math.round(t.pop*beds/supply)
     beds=upper
     if(!has||!live.has(gate))continue
     const zone=components[root.get(gate)]
     const need=owns(t,i)?(plant[3]?allocated:1):c===2||c===3?1:0
     pumping[i]=true
     if(zone.used+need>zone.capacity&&!start.includes(i))continue
     zone.used+=need;delivered+=need;served[i]=true
     if(owns(t,i))homes++
    }
   }
   service.push({live:[...live],served,pumping,homes,capacity,delivered,sources:start})
  }
  for(const i of dest)if(owns(t,i)){
   if(!service[0].served[i]||!service[1].served[i])bad++
   if(service[2].served[i]||service[3].served[i]){
    central++
    if(cold.has(i))relief.push(i)
   }
  }
  return {service,households,bad,central,relief,bonus:Math.floor(5*central/Math.max(1,households)),penalty:Math.ceil(10*bad/Math.max(1,households))}
 }
 function plan(t,a,c,n,mode='tap'){
  if(!Number.isInteger(c)||!names[c]||!t.mains||!a.utilities||!['tap','close','pair','cut'].includes(mode))return null
  const g=graph(t),bit=1<<c,{links,taps}=t.mains,st=a.utilities.service[c],add=mode==='pair'||mode==='tap'
  const at=mode==='tap'||mode==='close',keyed=i=>Number.isInteger(i)&&i>=0&&!!t.lots[i]?.[0]
  let begin,end,path=[],cost=0
  if(at){
   if(!keyed(n)||st.sources.includes(n))return null
   end=a.gates[n]
   if(!add){
    if(!((taps[n]??3)&bit))return null
    return {c,n,path:[],edges:[],cost:0,at,add}
   }
   if(end<0||!st.live.length||st.served[n])return null
   begin=st.live
  }else{
   if(!Array.isArray(n)||n.length!==2||n[0]===n[1]||!n.every(v=>Number.isInteger(v)&&v>=0&&g.adj[v]))return null
   begin=[n[0]];end=n[1]
  }
  const tree=search(g,begin,(e,d)=>(links[e]&bit)?(add?.025:1)*d:!add?Infinity:(t.roads[e]?1:t.walk?.[e]?1.45:2.2)*d,v=>v===end)
  path=back(tree,end)
  if(!path.length)return null
  const edges=[]
  for(let j=1;j<path.length;j++){
   const e=link(path[j-1],path[j])
   if(!!(links[e]&bit)===add)continue
   edges.push(e)
   if(add)cost+=Math.max(1,Math.ceil(price[c]*g.length[e]*(t.roads[e]?1:1.6)*(links[e] ? .68 : 1)))
  }
  if(at&&!((taps[n]??3)&bit))cost+=2
  if(!edges.length&&!cost)return null
  return {c,n,path,edges,cost,at,add}
 }
 function command(t,a,n,k){
  const q=plan(t,a,k?.c,n,k?.mode)
  if(!q)return 'Нет подходящего участка. Проверь источник, питание и трассу'
  if(t.cash<q.cost)return 'Не хватает '+(q.cost-t.cash)+' ◈ в казне'
  const bit=1<<q.c,{links,taps}=t.mains
  function set(map,key){const v=q.add?(map[key]||0)|bit:(map[key]||0)&~bit;if(v)map[key]=v;else delete map[key]}
  if(q.at)taps[q.n]=q.add?(taps[q.n]??3)|bit:(taps[q.n]??3)&~bit
  for(const e of q.edges)set(links,e)
  t.cash-=q.cost
  if(q.cost)logTx(t,'build',-q.cost,names[q.c]+' · подземная линия')
  return ''
 }
 return {start,read,plan,command,source,names,tones}
}
if(typeof module!=='undefined')module.exports=municipalPipes
