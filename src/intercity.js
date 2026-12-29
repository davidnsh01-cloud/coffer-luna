// Intercity routing operates on the same links as streetMap, plus paid
// extensions. No remote tile, actor, mesh, ownership or shipment is created.
const Intercity=(()=>{
 const metres=v=>Math.round(v*R*StreetUnits.metres)
 const gap=(a,b)=>metres(a.v.distanceTo(b.v))
 const length=m=>m<1000?Math.round(m)+' м':(m/1000).toFixed(m<100000?1:0).replace('.',',')+' км'
 const folded=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'')
 let names
 function cities(from,query,limit,ownOnly=false){
  const key=folded(query),digits=/^\d+$/.test(key)
  if(!names)names=Array.from(byId.values(),c=>({c,key:folded(nameOf(c.id))}))
  // Keep only the nearest page. Name matches precede partial matches.
  const list=[]
  let count=0
  for(const row of names){
   const {c}=row
   if(c===from||ownOnly&&!me()?.ids?.includes(c.id))continue
   const term=digits?String(c.id):row.key
   if(key&&!term.includes(key))continue
   count++
   const rank=key?term===key?0:term.startsWith(key)?1:2:from.roadLinks.has(c.id)||s.towns[from.id]?.routes?.includes(c.id)?0:1
   const score=rank*5+c.v.distanceToSquared(from.v)
   if(list.length>=limit&&score>=list.at(-1).score)continue
   let n=list.length
   while(n&&list[n-1].score>score)n--
   list.splice(n,0,{c,score,metres:gap(from,c)})
   if(list.length>limit)list.pop()
  }
  return {count,list}
 }
 // A lazy, bidirectional road network. Settle city centres in increasing
 // distance from the destination. A wrong exit usually costs one lookup.
 // Geodesic estimates are for the itinerary only. Instructions always
 // use the pavement of the district the vehicle actually occupies.
 function tree(to,disabled=new Set()){
  const root=byId.get(to),cost=new Map(),next=new Map(),done=new Set(),heap=[],gates=new Map()
  function push(c,len,via){
   if(len>=(cost.get(c)??Infinity))return
   cost.set(c,len);next.set(c,via)
   let i=heap.length
   while(i){
    const up=(i-1)>>1
    if(heap[up].len<=len)break
    heap[i]=heap[up];i=up
   }
   heap[i]={c,len}
  }
  function pop(){
   const top=heap[0],end=heap.pop()
   if(heap.length){
    let i=0
    while(i*2+1<heap.length){
     let k=i*2+1
     if(k+1<heap.length&&heap[k+1].len<heap[k].len)k++
     if(heap[k].len>=end.len)break
     heap[i]=heap[k];i=k
    }
    heap[i]=end
   }
   return top
  }
  function pass(c,n,j){
   const t=s.towns[c.id]
   if(disabled.has(c.id+'/'+n.id))return false
   if(!c.roadLinks.has(n.id)&&!t?.routes?.includes(n.id))return false
   if(!t?.roads)return true
   if(!gates.has(c))gates.set(c,E.roadGates(t))
   return gates.get(c)[j]
  }
  if(root)push(root,0,null)
  return from=>{
   const origin=byId.get(from)
   if(!origin)return null
   while(!done.has(origin)&&heap.length){
    const {c,len}=pop()
    if(done.has(c))continue
    done.add(c)
    for(let j=0;j<c.near.length;j++){
     const n=c.near[j]
     if(n.r<0||done.has(n)||!pass(c,n,j)||!pass(n,c,n.near.indexOf(c)))continue
     push(n,len+gap(c,n),c)
    }
   }
   if(!done.has(origin))return null
   const ids=[]
   for(let c=origin;c;c=next.get(c))ids.push(c.id)
   return {ids,metres:cost.get(origin)}
  }
 }
 function plan(l,to){
  const disabled=new Set(),c=l.d.c
  // A bulldozed or unbuilt exit must never point at a bare boundary.
  for(const [j,n] of c.near.entries())if(n.r>=0&&!(l.d.exits[j]?.length>1))disabled.add(c.id+'/'+n.id)
  return tree(to,disabled)(l.id)
 }
 function version(ids){
  let result=''
  for(const id of ids){
   const t=s.towns[id]
   if(t)result+=id+JSON.stringify([t.routes,t.cuts,t.roads])
  }
  return result
 }
 function leg(l,q){
  let r=l.itinerary
  const prev=r?.to===q.id?r:null
  const city=prev?.from===l.id
  const refresh=!city||r.map!==l.district||l.elapsed>=r.check
  if(!refresh)return {q,v:r.v,trip:r}
  const valid=prev&&prev.ids.length&&prev.version===version(prev.ids)
  if(city&&r.map===l.district&&valid){
   r.check=l.elapsed+2
   return {q,v:r.v,trip:r}
  }
  const c=l.d.c,exit=next=>l.d.exits[c.near.findIndex(n=>n.id===next)]?.at(-1)
  // Carry the rest of the planned journey over a seam. Check the live
  // pavement first. A changed town or missed exit starts a fresh search.
  const carry=valid&&(city?prev.ids:prev.next===l.id?prev.ids.slice(1):null)
  const reuse=carry&&exit(carry[1])
  const planNow=reuse?{ids:carry,metres:prev.metres-(city?0:gap(byId.get(prev.from),c))}:plan(l,q.id)
  const ids=planNow?.ids||[],next=ids[1],v=exit(next)
  r=l.itinerary={...planNow,ids,from:l.id,map:l.district,next,to:q.id,v,version:version(ids),check:l.elapsed+(v?2:5)}
  if(prev&&next!=null){
   if(city?r.next!==prev.next:prev.next!==l.id)r.changed=l.elapsed
   else r.changed=prev.changed
  }
  return {q,v,trip:r}
 }
 // Draw only the visible approach on the opposite side of the boundary.
 // Keep its coordinates and the turn hints in separate tangent frames.
 function continuation(l,trip,ctx){
  const tile=cache.get(trip.next),host=l.d.c
  if(!tile?.root.visible||tile.streetEdge!==host)return
  const cell=tile.c,path=tile.exits[cell.near.indexOf(host)]
  if(!path||path.shortcut)return
  const shift=cell.origin.clone().sub(host.origin)
  ctx.save()
  ctx.transform(cell.east.dot(host.east),cell.east.dot(host.south),cell.south.dot(host.east),cell.south.dot(host.south),shift.dot(host.east),shift.dot(host.south))
  for(let i=path.length-1;i>=0;i--)ctx.lineTo(path[i].x,path[i].z)
  ctx.restore()
 }
 return {cities,gap,tree,plan,leg,length,continuation}
})()
