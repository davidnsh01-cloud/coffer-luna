function geology(cells,T){
let V=(x,y,z)=>new T.Vector3(x,y,z),plates=[]
for(let i=0;i<31;i++){
let y=1-2*(i+.5)/31,q=Math.sqrt(1-y*y),a=i*2.39996
plates.push({n:V(q*Math.sin(a),y,q*Math.cos(a)),motion:V(Math.sin(i*71),Math.cos(i*51),Math.cos(i*39)).normalize()})}
for(let c of cells){
let {x,y,z}=c.v,p=V(x+.027*Math.sin(y*25+z*8),y+.025*Math.cos(z*32-x*6),z+.028*Math.cos(x*20+y*14)).normalize()
let a,b,max=-2,next=-2
for(let plate of plates){let d=p.dot(plate.n);if(d>max){b=a;next=max;max=d;a=plate}else if(d>next){b=plate;next=d}}
let stress=Math.max(0,Math.min(1,.5+.55*a.motion.clone().sub(b.motion).dot(b.n.clone().sub(a.n).normalize())))
let seam=Math.exp(-Math.pow((max-next)/.043,2)),ridge=seam*(.32+.68*stress)
let coast=c.near.some(n=>n.r<0),h=Math.max(0,c.h),rough=.72+.19*Math.cos(x*133-y*59)+.09*Math.sin(z*157)
c.massif=c.r<0?0:Math.min(1,(.14*h+ridge*.99)*rough*(coast?.44:1))
c.snow=c.massif>.68||Math.abs(y)>.87
c.high=c.massif>.38
c.relief=c.r<0?0:.22*h+c.massif*1.1
c.flow=1}
for(let c of cells.slice().sort((a,b)=>b.relief-a.relief)){
if(c.r<0)continue
let low=c.near.reduce((a,b)=>a.relief<b.relief?a:b)
if(low.relief<c.relief){low.flow+=c.flow;c.down=low}}
for(let c of cells)c.relief*=1-Math.min(.48,Math.log(c.flow)*.14)
}
function stoneHash(i,j,k){
let h=Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791)
h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b)
return ((h^(h>>>16))>>>0)/4294967296}
function granite(x,y,z){
const blend=(a,b,t)=>a+(b-a)*t
let i=Math.floor(x),j=Math.floor(y),k=Math.floor(z)
x-=i;y-=j;z-=k;x*=x*(3-2*x);y*=y*(3-2*y);z*=z*(3-2*z)
let a=blend(stoneHash(i,j,k),stoneHash(i+1,j,k),x),b=blend(stoneHash(i,j+1,k),stoneHash(i+1,j+1,k),x),d=blend(stoneHash(i,j,k+1),stoneHash(i+1,j,k+1),x),f=blend(stoneHash(i,j+1,k+1),stoneHash(i+1,j+1,k+1),x)
return blend(blend(a,b,y),blend(d,f,y),z)}
function climateOf(cell){
const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
let vx=cell.v.x,vy=cell.v.y,vz=cell.v.z
let tempWave=(granite(vx*3.8-4,vy*3.8+9,vz*3.8)-.5)*.13
let wet=granite(vx*5.2+11,vy*5.2,vz*5.2-7)
let lat=Math.abs(vy)+tempWave,m=cell.massif||0,coast=cell.near.some(n=>n.r<0)
let trop=1-smooth(.15,.36,lat)
let arid=smooth(.16,.30,lat)*(1-smooth(.38,.54,lat))*smooth(.48,.76,1-wet)*(1-smooth(.28,.52,m))*(coast?.35:1)
let boreal=smooth(.50,.70,lat)*(1-smooth(.74,.88,lat))
let cold=Math.min(1,smooth(.68,.84,lat)+smooth(.64,.86,m)*.85)
return {trop,arid,boreal,cold}
}
function planet(T){
const V=(...a)=>new T.Vector3(...a),verts=new T.IcosahedronGeometry(1,69).attributes.position,byKey=new Map(),cells=[],corners=[],land=[],groups=[]
let seed=594,rand=()=>((seed=seed*16807%2147483647)/2147483647)
function elevation({x,y,z}){return .54*Math.cos(6*x-2*y+3*z)+.55*Math.sin(6*y+2*z)+.49*Math.cos(5*z-4*x+2*y)+.27*Math.cos(14*x+8*z-10*y)+.22*Math.sin(19*y-8*x)+.1*Math.sin(32*x+15*y+7*z)*Math.cos(35*z)+.07*Math.cos(55*x-52*y)+.04*Math.sin(90*z+88*y)}
function vertex(i){let v=V().fromBufferAttribute(verts,i),k=v.toArray().map(n=>Math.round(n*1e5)).join(',')
if(!byKey.has(k)){
let {x,y,z}=v
v.add(V(.034*Math.sin(10*x+2*y),.033*Math.cos(10*y-2*z),.033*Math.sin(10*z-2*x))).normalize()
v.addScaledVector(V(rand()-.5,rand()-.5,rand()-.5),.0034).normalize()
let east=V(v.z,0,-v.x).normalize(),south=V().crossVectors(east,v).normalize()
let c={v,east,south,h:elevation(v),i:cells.length,pts:[],r:-1,near:[],d:10}
byKey.set(k,c);cells.push(c)}
return byKey.get(k)}
for(let j=0;j<verts.count;j+=3){
let a=vertex(j),b=vertex(j+1),c=vertex(j+2)
let v=V().add(a.v).add(b.v).add(c.v).normalize()
v.cells=[a,b,c];corners.push(v)
for(let p of v.cells)p.pts.push(v)}
for(let p of cells){
let angle=v=>Math.atan2(v.dot(p.south),v.dot(p.east))
p.pts.sort((a,b)=>angle(a)-angle(b))
p.pts.forEach((v,i)=>{let w=p.pts[(i+1)%p.pts.length];p.near.push(v.cells.find(c=>c!==p&&w.cells.includes(c)))})}
let ranked=cells.slice().sort((a,b)=>b.h-a.h);land.push(...ranked.slice(0,23754))
let start=land.find(p=>p.v.z>.7&&p.v.y>0&&p.h>.65)
for(let i=0;i<216;i++){let capital=start,max=-1;groups.push([])
for(let c of land){let d=c.v.distanceToSquared(capital.v);if(d<c.d){c.d=d;c.r=i}
let w=c.d*(c.h<.23?.64:1);if(w>max){max=w;start=c}}}
for(let c of land)groups[c.r].push(c)
let capitals=groups.map(g=>g.reduce((a,b)=>a.d<b.d?a:b))
groups.forEach(g=>g.length=0)
for(let c of land){
c.d=1e6
for(let [i,cap] of capitals.entries()){
let strength=i===0?1.25:.20+1.85*Math.pow((i*137%217)/216,1.15)
let d=c.v.distanceToSquared(cap.v)/strength
if(d<c.d){c.r=i;c.d=d}}
groups[c.r].push(c)}
let byId=new Map()
for(let [r,g] of groups.entries())g.sort((a,b)=>a.d-b.d).forEach((c,i)=>{c.id=r*1000+i;byId.set(c.id,c)})
function roadHash(a,b){let q=Math.sin(Math.min(a,b)*217.13+Math.max(a,b)*91.7)*43182.328;return q-Math.floor(q)}
function edgeCost(a,b){let elev=Math.max(0,(a.h+b.h)*.5-.82);return 1+elev*8+Math.abs(a.h-b.h)*4+roadHash(a.i,b.i)*.2}
for(let c of land)c.roadLinks=new Set()
function addRoad(a,b){a.roadLinks.add(b.id);b.roadLinks.add(a.id)}
for(let g of groups){
let unvisited=new Set(g)
while(unvisited.size){
let start=unvisited.values().next().value
let inTree=new Set([start]);unvisited.delete(start)
let candidates=[]
for(let n of start.near)if(n.r===start.r&&unvisited.has(n))candidates.push([edgeCost(start,n),start,n])
while(candidates.length){
let bestIdx=0;for(let k=1;k<candidates.length;k++)if(candidates[k][0]<candidates[bestIdx][0])bestIdx=k
let [,u,v]=candidates.splice(bestIdx,1)[0]
if(!unvisited.has(v))continue
addRoad(u,v);inTree.add(v);unvisited.delete(v)
for(let w of v.near)if(w.r===v.r&&unvisited.has(w))candidates.push([edgeCost(v,w),v,w])}}}
for(let a of land){
let same=a.near.filter(b=>b.r===a.r).sort((x,y)=>edgeCost(a,x)-edgeCost(a,y))
let want=a.id%1000<3?4:3
for(let b of same){
if(a.roadLinks.size>=want)break
if(a.roadLinks.has(b.id))continue
if(a.id%1000<3||a.roadLinks.size<2||Math.abs(a.h-b.h)<.24)addRoad(a,b)}}
let crossPairs=new Map()
for(let a of land)for(let b of a.near)if(b.r>=0&&a.r<b.r){
let k=a.r+':'+b.r;if(!crossPairs.has(k))crossPairs.set(k,[]);crossPairs.get(k).push([edgeCost(a,b),a,b])}
for(let list of crossPairs.values()){
list.sort((x,y)=>x[0]-y[0])
let [,a1,b1]=list[0];addRoad(a1,b1)
if(list.length>=6){
for(let k=1;k<list.length;k++){let [,a2,b2]=list[k];if(a2.v.distanceTo(a1.v)>.04){addRoad(a2,b2);break}}}}
// The same drainages and climate determine build rights on the LAN host.
geology(cells,T)
const catchments=[]
 // Follow the largest contributing stream back from each mouth.
 for(let end of land){
  if(!(end.down?.r<0)||end.flow<6)continue
  let chain=[end]
  while(true){
   const head=chain.at(-1)
   let next=head.near.filter(n=>n.down===head).sort((a,b)=>b.flow-a.flow||b.relief-a.relief)[0]
   if(!next)break
   chain.push(next)
  }
  if(chain.length<3)continue
  chain.reverse()
  catchments.push(chain)
  for(const c of chain)c.hasRiver=true
 }
for(const c of land)if(!c.hasRiver&&!c.high&&(c.id===0||c.i%3===1)&&!c.near.some(n=>n.r<0)&&climateOf(c).arid<.62)c.hasLake=true
return {cells,land,groups,byId,catchments,sea:ranked[23754].h}}
if(typeof module!=='undefined')module.exports=planet

// The original survey and its numbering stay fixed. Extend the perimeter
// outwards. Every shared spoke has one set of junctions, even where the
// two flanking blocks have a different number of plots along it.
function extendTown(E,tile,pinned,node,route){
 const {c,step,poly,lots,nodes}=tile,ratio=E.mapRadius/E.coreRadius
 const extra=E.capacity(c.id)-lots.length
 if(extra<=0)return tile
 const ring=poly.map(p=>p.clone().multiplyScalar(ratio))
 // The cadastral node table merges points on a 0.0001 grid. A corner
 // may already be represented by its neighbour. Use the same dictionary,
 // not a second tolerance test, or one triangle can slip between sectors.
 const corners=poly.map(v=>node(v).copy(v))
 const rim=nodes.filter(v=>pinned[v.num]&&!corners.includes(v)),spokes=[],columns=[],exits=[]
 tile.coreNodes=nodes.length
 tile.coreLots=lots.length
 tile.extensions=[]
 const paths=tile.highways.map((p,i)=>p.length?p:tile.optional[i])
 for(let j=0;j<poly.length;j++){
  const a=poly[j],b=poly[(j+1)%poly.length],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
  const dist=v=>((v.x-a.x)*dx+(v.z-a.z)*dz)/L
  const rimHere=rim.filter(p=>Math.abs((p.x-a.x)*dz-(p.z-a.z)*dx)<L*1e-7&&dist(p)>0&&dist(p)<L).sort((u,v)=>dist(u)-dist(v))
  rimHere.unshift(corners[j]);rimHere.push(corners[(j+1)%corners.length])
  const path=paths[j],f=path?Math.max(.15,Math.min(.85,dist(path.at(-1))/L)):.5
  // Keep all old junctions. Only reasonably spaced ones become new streets.
  let selected=[0],last=0
  for(let i=1;i<rimHere.length-1;i++){
   const q=dist(rimHere[i]),gap=q-dist(rimHere[last])
   if(gap<step*.62||L-q<step*.64)continue
   if(gap<step*.9&&dist(rimHere[i+1])-dist(rimHere[last])<step*1.12)continue
   selected.push(i);last=i
  }
  selected.push(rimHere.length-1)
  const n=selected.length-1
  let gateway=1
  for(let i=2;i<n;i++)if(Math.abs(dist(rimHere[selected[i]])-f*L)<Math.abs(dist(rimHere[selected[gateway]])-f*L))gateway=i
  let h=n>1?dist(rimHere[selected[gateway]])/L:.5
  // The last short segment leads to the exact same point as the adjacent town.
  const aim=Math.max(step*.6/L,Math.min(1-step*.6/L,f+(f<.5?.11:-.11)*step/L))
  const origin=spokes.length
  for(let i=0;i<n;i++){
   const from=rimHere[selected[i]],s=dist(from)/L
   const base=s*.7+i/n*.3,centre=h*.7+gateway/n*.3
   const t=path&&n>1?(i<=gateway?base*aim/centre:aim+(base-centre)*(1-aim)/(1-centre)):base
   const to=a.clone().lerp(b,t).multiplyScalar(ratio)
   spokes.push({from,to,mark:new Map([[0,from]])})
   columns.push({base:rimHere.slice(selected[i],selected[i+1]+1),depth:1})
  }
  if(path)exits[j]=origin+Math.min(gateway,n-1)
 }
 const cross=(a,b)=>a.x*b.z-a.z*b.x
 let sum=0
 for(let [i,col] of columns.entries()){
  const a=col.a=spokes[i],b=col.b=spokes[(i+1)%spokes.length]
  const area=Math.abs(cross(a.from,a.to)+cross(a.to,b.to)+cross(b.to,b.from)+cross(b.from,a.from))*.5
  const reach=(a.from.distanceTo(a.to)+b.from.distanceTo(b.to))*.5/step
  sum+=col.weight=.53*area/(step*step)+.47*reach
 }
 let left=extra,weight=sum
 for(let [i,col] of columns.entries()){
  const n=col.depth=Math.max(1,Math.min(left-(columns.length-i-1),Math.round(left*col.weight/weight)))
  left-=n;weight-=col.weight
  for(const ray of [col.a,col.b])for(let k=1;k<=n;k++){
   const f=k/n
   if(!ray.mark.has(f))ray.mark.set(f,node(ray.from.clone().lerp(ray.to,f)))
  }
 }
 // Fix the path from the existing trunk to the new border before adding
 // estate streets. Their shorter edges must never divert an old highway.
 for(const [j,idx] of exits.entries())if(idx!=null){
  const p=paths[j],ray=spokes[idx],dest=p.pop().multiplyScalar(ratio)
  const approach=route(p.at(-1),ray.from,null)
  let back=0
  for(let k=1;k<approach.length;k++)if(p.includes(approach[k]))back=k
  if(back)p.splice(p.indexOf(approach[back])+1)
  const spoke=[...ray.mark].sort((a,b)=>a[0]-b[0]).map(pair=>pair[1])
  const ext=[...approach.slice(back,-1),...spoke]
  p.push(...ext.slice(1),dest)
  if(tile.highways[j].length)tile.extensions.push(ext)
 }
 function side(s,start,end){
  return [...s.mark].filter(([f])=>f>=start&&f<=end).sort((a,b)=>a[0]-b[0]).map(p=>p[1])
 }
 tile.edges=tile.edges.filter(e=>!e[2])
 for(const {a,b,base,depth:n} of columns)for(let k=0;k<n;k++){
  const l=side(a,k/n,(k+1)/n),r=side(b,k/n,(k+1)/n)
  const cell=[...l,...r.reverse(),...(!k?base.slice(1,-1).reverse():[])]
  const v=l[0].clone().add(l.at(-1)).add(r[0]).add(r.at(-1)).multiplyScalar(.25)
  lots.push({v,cell,fit:E.polyFit(cell,step),gate:cell[0],order:1e3+lots.length,trim:(1+(ratio-1)*(k+.5)/n)/ratio})
  for(let m=0;m<cell.length;m++){
   const u=cell[m],w=cell[(m+1)%cell.length]
   if(u===w||u.neighbors.includes(w))continue
   u.neighbors.push(w);w.neighbors.push(u);tile.edges.push([u,w])
  }
 }
 for(const p of tile.highways)for(let k=1;k<p.length;k++)tile.edges.push([p[k-1],p[k],true])
 for(let i=0;i<tile.coreLots;i++)lots[i].trim/=ratio
 tile.poly=ring
 return tile
}

function streetMap(T,E,c){let R=E.coreRadius,V=(...a)=>new T.Vector3(...a),mix=(a,b,t)=>a.clone().lerp(b,t),seed,rand=()=>((seed=seed*16807%2147483647)/2147483647)
function clip(poly,x,z,d){
let out=[],a=poly.at(-1);if(!a)return out
let f=a.x*x+a.z*z-d
for(let b of poly){let h=b.x*x+b.z*z-d;if((f<=0)!=(h<=0))out.push(mix(a,b,f/(f-h)));if(h<=0)out.push(b);a=b;f=h}return out}
function localPoint(c,v){let k=R/v.dot(c.v);return V(k*v.dot(c.east),0,k*v.dot(c.south))}
let outer=c.pts.map(v=>localPoint(c,v)),poly=outer,area=0,limits=[]
poly.forEach((p,i)=>{let b=poly[(i+1)%poly.length],x=b.z-p.z,z=p.x-b.x,d=Math.hypot(x,z);area+=p.x*b.z-p.z*b.x;limits.push([x/d,z/d,(x*p.x+z*p.z)/d])})
let cap=E.coreCapacity(c.id),style=E.layout(c.id),step=Math.sqrt(area*.5/cap),angle=c.i*2.404+style*.35,co=Math.cos(angle),si=Math.sin(angle)
seed=c.i*97+13
let ps=[],size=Math.sqrt(cap),offset=(rand()-.5)*.38*size,other=(rand()-.5)*.28*size,side=rand()<.5?-1:1
function add(a,b){
let x=(a*co-b*si)*step,z=(a*si+b*co)*step
if(!limits.every(([u,v,d])=>u*x+v*z<d-.18*step))return
let u=a-offset,v=b-other,r=Math.hypot(u,v),river=Math.abs(v-2*Math.sin(u*.49))
let order=[r,Math.max(Math.abs(u)*.58,Math.abs(v)*1.28),Math.min(r,Math.hypot(u+size*.37*side,v-size*.15)+.6),river*1.8+Math.abs(u)*.34,Math.abs(r-size*.185)+.04*r,Math.min(Math.abs(u),Math.abs(v))*1.25+r*.46,Math.min(r,Math.hypot(u-size*.27,v+size*.24),Math.hypot(u+size*.31,v+size*.17)),Math.abs(v+u*.48)+Math.abs(u)*.23][style]
ps.push({v:V(x,0,z),order:order+rand()*.57,trim:Math.max(...limits.map(([u,v,d])=>(u*x+v*z)/d))})}
if(style===0||style===4){
add(offset,other)
for(let h=1;h<size*1.4;h++){let count=Math.round(h*6.6)
for(let j=0;j<count;j++){let a=j/count*2*Math.PI+h*.027,d=h*.91+.1*rand();add(offset+d*Math.cos(a),other+d*Math.sin(a))}}}
else for(let j=-45;j<=45;j++)for(let i=-45;i<=45;i++){
let a=i*.9,b=j*.92
if(style===1){a*=1.4;b/=1.4}
else if(style===3){b+=2*Math.sin(a*.49);a+=.34*Math.sin(j*.39)}
else if(style===5){a+=.16*Math.sin(j*.43);b+=.08*Math.cos(i*.65)}
else if(style===7){b+=(i%2)*.46;a+=.36*Math.cos(j*.46+i*.14)}
else{a+=(rand()-.5)*.59+.58*Math.sin(j*.3);b+=(rand()-.5)*.61+.73*Math.cos(i*.4)}
add(a,b)}
while(ps.length<cap){let a=(rand()-.5)*size,b=(rand()-.5)*size,x=(a*co-b*si)*step,z=(a*si+b*co)*step
if(ps.every(p=>(x-p.v.x)**2+(z-p.v.z)**2>step*step*.14))add(a,b)}
// Trim excess samples across the whole municipality, preserving complete coverage.
for(let i=ps.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[ps[i],ps[j]]=[ps[j],ps[i]]}
let keep=new Set(ps)
for(let gap of [1.01,1.7,10]){
if(keep.size<=cap)break
let cell=gap*step,g2=cell*cell,bk=new Map()
for(let q of keep){let k=Math.floor(q.v.x/cell)*4096+Math.floor(q.v.z/cell);if(!bk.has(k))bk.set(k,[]);bk.get(k).push(q)}
for(let p of ps){
if(keep.size<=cap)break
if(!keep.has(p))continue
let bx=Math.floor(p.v.x/cell),bz=Math.floor(p.v.z/cell),hit=false
for(let dx=-1;dx<=1&&!hit;dx++)for(let dz=-1;dz<=1&&!hit;dz++){
let arr=bk.get((bx+dx)*4096+(bz+dz));if(!arr)continue
for(let q of arr)if(q!==p&&keep.has(q)&&p.v.distanceToSquared(q.v)<g2){hit=true;break}}
if(hit)keep.delete(p)}}
ps=[...keep].sort((a,b)=>a.order-b.order)
let tile={c,poly:outer,city:outer.map(p=>p.clone().multiplyScalar(Math.min(.69,E.extent(c.id)*.66))),lots:ps,ps,nodes:[],edges:[],step,buildings:null,rotors:[],highways:[],optional:[]}
let vertices=new Map()
function node(v){
let k=Math.round(v.x*10000)+':'+Math.round(v.z*10000)
if(!vertices.has(k)){v.neighbors=[];v.num=vertices.size;vertices.set(k,v);tile.nodes.push(v)}
return vertices.get(k)}
let buckets=new Map(),stride=step*3,key=v=>Math.floor(v.x/stride)*512+Math.floor(v.z/stride)
for(let p of ps){let k=key(p.v);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(p)}
for(let p of ps){
let v=p.v,cell=poly,k=key(v)
function cut(n){
if(n===p)return
let x=n.v.x-v.x,z=n.v.z-v.z
cell=clip(cell,x,z,(x*(n.v.x+v.x)+z*(n.v.z+v.z))*.5)}
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let n of buckets.get(k+i*512+j)||[])cut(n)
if(cell.some(a=>a.distanceToSquared(v)>stride*stride*.25))for(let n of ps)if(n.v.distanceToSquared(v)>=stride*stride)cut(n)
p.cell=[...new Set(cell.map(node))];p.gate=p.cell[0]
for(let i=0;i<p.cell.length;i++){
let a=p.cell[i],b=p.cell[(i+1)%p.cell.length]
if(a===b||a.neighbors.includes(b))continue
a.neighbors.push(b);b.neighbors.push(a);tile.edges.push([a,b])}}
function hash(a,b){let q=Math.sin(Math.min(a,b)*217.13+Math.max(a,b)*91.7)*43182.328;return q-Math.floor(q)}
function gateway(a,b){return a.roadLinks?a.roadLinks.has(b.id):false}
let usedHw=new Set(),hwKey=(u,v)=>Math.min(u.num,v.num)+'/'+Math.max(u.num,v.num)
for(let j=0;j<poly.length;j++){
let next=c.near[j],a=poly[j],b=poly[(j+1)%poly.length],fraction=.19+.62*hash(c.i+11,next.i+11)
let f=c.i<next.i?fraction:1-fraction
let worldDest=c.pts[j].clone().lerp(c.pts[(j+1)%c.pts.length],f).normalize()
let dest=localPoint(c,worldDest)
if(next.r<0){tile.highways.push([]);continue}
let near=tile.nodes.reduce((u,v)=>v.distanceToSquared(dest)<u.distanceToSquared(dest)?v:u)
let path=route(tile.lots[0].gate,near,usedHw);path.push(dest);if(!(gateway(c,next)||gateway(next,c))){tile.optional[j]=path;tile.highways.push([]);continue}
for(let h=1;h<path.length-1;h++)usedHw.add(hwKey(path[h-1],path[h]))
for(let h=1;h<path.length;h++)tile.edges.push([path[h-1],path[h],true])
tile.highways.push(path)}

function route(a,b,reuseSet){
if(a===b)return [a]
let abx=b.x-a.x,abz=b.z-a.z,abLen=Math.hypot(abx,abz)||1
let dist=new Map([[a,0]]),from=new Map([[a,null]]),heap=[[0,a]]
let push=(d,v)=>{heap.push([d,v]);let i=heap.length-1;while(i){let p=(i-1)>>1;if(heap[p][0]<=d)break;heap[i]=heap[p];i=p}heap[i]=[d,v]}
while(heap.length){
let [d,u]=heap[0],last=heap.pop()
if(heap.length){let i=0;while(2*i+1<heap.length){let k=2*i+1;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;if(last[0]<=heap[k][0])break;heap[i]=heap[k];i=k}heap[i]=last}
if(u===b)break
if(d>dist.get(u))continue
let prev=from.get(u)
for(let v of u.neighbors){
let k=hwKey(u,v),segLen=u.distanceTo(v),c=segLen*(reuseSet?.has(k)?.74:1)
if(prev){let u1x=u.x-prev.x,u1z=u.z-prev.z,l1=Math.hypot(u1x,u1z)||1,u2x=v.x-u.x,u2z=v.z-u.z,l2=Math.hypot(u2x,u2z)||1;c+=Math.max(0,1-(u1x*u2x+u1z*u2z)/(l1*l2))*step*.55}
c+=(Math.abs(((u.x+v.x)*.5-a.x)*abz-((u.z+v.z)*.5-a.z)*abx)/abLen)*.12
let nd=d+c
if(nd<(dist.get(v)??Infinity)){dist.set(v,nd);from.set(v,u);push(nd,v)}}}
if(!from.has(b))return [a,b]
let path=[];for(let v=b;v;v=from.get(v))path.unshift(v);return path}
// Redistribute land between neighbouring blocks without renumbering the graph.
const pinned=new Uint8Array(tile.nodes.length),adjacent=tile.nodes.map(()=>[])
for(const v of tile.nodes)if(limits.some(([x,z,d])=>x*v.x+z*v.z>d-.002*step))pinned[v.num]=1
for(const p of ps)for(let j=0;j<p.cell.length;j++)adjacent[p.cell[j].num].push([p,j])
const focus=ps.slice(0,Math.min(ps.length,170))
const coreLimit=ps[Math.min(118,ps.length-1)]?.order ?? Infinity
const active=[...new Set(focus.flatMap(p=>p.cell))].filter(v=>!pinned[v.num])
const delta=new Float64Array(tile.nodes.length*2)
const pending=new Float64Array(delta.length),reject=new Set()
function turn(a,b,c){return (b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x)}
function legal(v){
 for(const [p,j] of adjacent[v.num]){
  const r=p.cell,n=r.length,a=r[(j+n-1)%n],b=r[(j+1)%n]
  if(turn(a,v,b)<0||turn(r[(j+n-2)%n],a,v)<0||turn(v,b,r[(j+2)%n])<0||
    turn(a,v,p.v)<=0||turn(v,b,p.v)<=0)return false
 }
 return true
}
for(let pass=0;pass<15;pass++){
 delta.fill(0)
 for(const p of focus){
  const ring=p.cell,v=p.v
  let dx=0,dz=0
  for(let j=0;j<ring.length;j++){
   const a=ring[j],b=ring[(j+1)%ring.length]
   const ex=b.x-a.x,ez=b.z-a.z,len=Math.sqrt(ex*ex+ez*ez)
   if(len<.00001)continue
   const nx=ez/len,nz=-ex/len,gap=(a.x-v.x)*nx+(a.z-v.z)*nz
   const target=step*(p.order<coreLimit ? .51 : .405)
   if(gap>=target)continue
   const push=Math.min(.08*step,(target-gap)*.31)*Math.min(1,len/(step*.26))
   dx-=nx*push;dz-=nz*push
   for(const end of [a,b]){
    const q=end.num*2
    delta[q]+=nx*push;delta[q+1]+=nz*push
   }
  }
  const x=v.x,z=v.z
  v.x+=dx*.68;v.z+=dz*.68
  for(let j=0;j<ring.length;j++)if(turn(ring[j],ring[(j+1)%ring.length],v)<=0){v.x=x;v.z=z;break}
 }
 for(const v of active){
  const q=v.num*2,x=v.x,z=v.z
  let dx=delta[q]*.64,dz=delta[q+1]*.64
  if(style===1){
   const u=(co*x+si*z)/step-offset,w=(co*z-si*x)/step-other
   const f=step*.026*Math.max(0,1-Math.abs(w)/(size*.51))
   dx-=f*(.59*u*co+w*si);dz+=f*(w*co-.59*u*si)
  }
  pending[q]=x;pending[q+1]=z
  v.x=x+dx;v.z=z+dz
 }
 // Move parallel streets as a unit. Backtrack around a constrained corner.
 for(let test=0;test<6;test++){
  reject.clear()
  for(const v of active)if(!legal(v)){
   reject.add(v)
   for(const n of v.neighbors)if(!pinned[n.num]&&pending[n.num*2]!==0)reject.add(n)
  }
  if(!reject.size)break
  for(const v of reject){
   const q=v.num*2
   v.x=test>=3?pending[q]:(v.x+pending[q])*.5
   v.z=test>=3?pending[q+1]:(v.z+pending[q+1])*.5
  }
  if(test===5)for(const v of active){v.x=pending[v.num*2];v.z=pending[v.num*2+1]}
 }
}
// A long rectangular block needs space for a foundation between both
// pavements. Spread the short axis through the centre. Move neighbouring
// corners together, feather the change into the outskirts and pin the rim.
if(style===1){
 const scale=.225,amount=new Float64Array(tile.nodes.length)
 function shift(v){
  const w=(co*v.z-si*v.x)/step-other
  let dx=-si*w*step*scale,dz=co*w*step*scale,limit=1
  for(const [nx,nz,d] of limits){
   const push=dx*nx+dz*nz
   if(push<=0)continue
   limit=Math.min(limit,.4*Math.max(0,d-v.x*nx-v.z*nz)/push)
  }
  return step*w*scale*limit
 }
 for(const v of tile.nodes)if(!pinned[v.num])amount[v.num]=shift(v)
 // All displacements are parallel. Each corner's signed area is
 // therefore linear in three shifts. Project a bend back into its
 // legal half-plane without pushing either end of a border segment.
 const rules=[]
 for(const {cell} of ps)for(let j=0;j<cell.length;j++){
  const a=cell[j],b=cell[(j+1)%cell.length],c=cell[(j+2)%cell.length]
  const area=turn(a,b,c)
  const ab=co*(b.x-a.x)+si*(b.z-a.z),bc=co*(c.x-b.x)+si*(c.z-b.z)
  const i=a.num,k=b.num,l=c.num
  const x=pinned[i]?0:bc,y=pinned[k]?0:-ab-bc,z=pinned[l]?0:ab
  const sq=x*x+y*y+z*z
  // Collinear neighbours can share an edge on both sides. Do not
  // require a positive turn where the original corner is flat.
  if(sq>1e-12)rules.push({i,k,l,x,y,z,min:Math.min(1e-6,area*.5)-area,inv:1/sq})
 }
 let ready=false
 for(let pass=0;pass<640;pass++){
  let worst=0
  for(const {i,k,l,x,y,z,min,inv} of rules){
   const deficit=min-(x*amount[i]+y*amount[k]+z*amount[l])
   if(deficit<=0)continue
   worst=Math.max(worst,deficit)
   const d=deficit*inv
   amount[i]+=x*d;amount[k]+=y*d;amount[l]+=z*d
  }
  if(worst<1e-7){ready=true;break}
 }
 if(ready){
  const move=(p,y)=>{p.x-=si*y;p.z+=co*y}
  for(const v of tile.nodes)move(v,amount[v.num])
  for(const p of ps){
   move(p.v,shift(p.v))
   if(p.cell.some((a,j)=>turn(a,p.cell[(j+1)%p.cell.length],p.v)<=0)){
    p.v.set(0,0,0)
    for(const v of p.cell)p.v.add(v)
    p.v.multiplyScalar(1/p.cell.length)
   }
  }
 }
}
return extendTown(E,tile,pinned,node,route)}
if(typeof module!=="undefined")module.exports.streetMap=streetMap
