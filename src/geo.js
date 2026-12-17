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
return {cells,land,groups,byId,sea:ranked[23754].h}}
if(typeof module!=='undefined')module.exports=planet

function streetMap(T,E,c){let R=4000,V=(...a)=>new T.Vector3(...a),mix=(a,b,t)=>a.clone().lerp(b,t),seed,rand=()=>((seed=seed*16807%2147483647)/2147483647)
function clip(poly,x,z,d){
let out=[],a=poly.at(-1);if(!a)return out
let f=a.x*x+a.z*z-d
for(let b of poly){let h=b.x*x+b.z*z-d;if((f<=0)!=(h<=0))out.push(mix(a,b,f/(f-h)));if(h<=0)out.push(b);a=b;f=h}return out}
function localPoint(c,v){let k=R/v.dot(c.v);return V(k*v.dot(c.east),0,k*v.dot(c.south))}
let outer=c.pts.map(v=>localPoint(c,v)),poly=outer,area=0,limits=[]
poly.forEach((p,i)=>{let b=poly[(i+1)%poly.length],x=b.z-p.z,z=p.x-b.x,d=Math.hypot(x,z);area+=p.x*b.z-p.z*b.x;limits.push([x/d,z/d,(x*p.x+z*p.z)/d])})
let cap=E.capacity(c.id),style=E.layout(c.id),step=Math.sqrt(area*.5/cap),angle=c.i*2.404+style*.35,co=Math.cos(angle),si=Math.sin(angle)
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
return tile}
if(typeof module!=="undefined")module.exports.streetMap=streetMap
