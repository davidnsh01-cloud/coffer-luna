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
return {cells,land,groups,byId,sea:ranked[23754].h}}
if(typeof module!=='undefined')module.exports=planet

function streetMap(T,E,c){let R=4000,V=(...a)=>new T.Vector3(...a),mix=(a,b,t)=>a.clone().lerp(b,t),seed,rand=()=>((seed=seed*16807%2147483647)/2147483647)
function clip(poly,x,z,d){
let out=[],a=poly.at(-1);if(!a)return out
let f=a.x*x+a.z*z-d
for(let b of poly){let h=b.x*x+b.z*z-d;if((f<=0)!=(h<=0))out.push(mix(a,b,f/(f-h)));if(h<=0)out.push(b);a=b;f=h}return out}
function localPoint(c,v){let k=R/v.dot(c.v);return V(k*v.dot(c.east),0,k*v.dot(c.south))}
let outer=c.pts.map(v=>localPoint(c,v)),poly=outer.map(v=>v.clone().multiplyScalar(E.extent(c.id))),area=0,limits=[]
poly.forEach((p,i)=>{let b=poly[(i+1)%poly.length],x=b.z-p.z,z=p.x-b.x,d=Math.hypot(x,z);area+=p.x*b.z-p.z*b.x;limits.push([x/d,z/d,(x*p.x+z*p.z)/d])})
let cap=E.capacity(c.id),kind=E.kindOf(c.id),step=Math.sqrt(area/2/(cap*1.25+16)/.94),ps=[],angle=c.i*2.4,co=Math.cos(angle),si=Math.sin(angle)
seed=c.i*97+13
for(let j=-36;j<=36;j++)for(let i=-36;i<=36;i++){
let a=(i+.17*Math.sin(j*.7)+.35*Math.sin(j*.27+i*.31)+(rand()-.5)*.29)*step,b=(j+.34*Math.sin(i*.45+j*.1)+(rand()-.5)*.28)*step*.94
if(kind===1){a=i*step;b=j*.94*step}
if(kind===2){a*=1.24;b/=.1+1.14}
if(kind===3){b+=.9*step*Math.sin(i*.41);a+=.6*step*Math.cos(j*.33)}
if(kind===4){a+=(j%2)*.44*step}
if(kind===5){a+=step*1.6*Math.sin(j*.24)}
let x=a*co-b*si,z=a*si+b*co
if(limits.every(([u,v,d])=>u*x+v*z<d-step*.32))ps.push({v:V(x,0,z),i,j,order:Math.max(...limits.map(([u,v,d])=>(u*x+v*z)/d))+.065*rand()+(kind===5?.38*Math.abs(i)/10:kind===2?.33*Math.abs(j)/10:kind===3?.17*Math.sin(i*.45):0)})}
ps.sort((a,b)=>a.order-b.order)
if(ps.length<cap)throw Error('small district '+c.id+' '+ps.length)
let tile={c,poly:outer,city:poly,lots:ps.slice(0,cap),nodes:[],edges:[],step,buildings:null,rotors:[]}
let vertices=new Map(),neighbors=new Map(ps.map(p=>[p.i*100+p.j,p]))
function node(v){
let k=Math.round(v.x*1000)+':'+Math.round(v.z*1000)
if(!vertices.has(k)){v.neighbors=[];v.num=vertices.size;vertices.set(k,v);tile.nodes.push(v)}
return vertices.get(k)}
for(let p of ps){
let {v,i,j}=p,cell=poly
for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
let n=neighbors.get((i+a)*100+j+b)
if(!n||n===p)continue
let x=n.v.x-v.x,z=n.v.z-v.z;cell=clip(cell,x,z,(x*(n.v.x+v.x)+z*(n.v.z+v.z))*.5)}
p.cell=cell.map(node);p.gate=p.cell[0]
for(let h=0;h<p.cell.length;h++){
let a=p.cell[h],b=p.cell[(h+1)%p.cell.length]
if(a===b||a.neighbors.includes(b))continue
a.neighbors.push(b);b.neighbors.push(a);tile.edges.push([a,b])}}
tile.ps=ps
for(let j=0;j<poly.length;j++){
let a=poly[j],b=poly[(j+1)%poly.length],dest=mix(a,b,.5)
let near=tile.nodes.reduce((u,v)=>v.distanceToSquared(dest)<u.distanceToSquared(dest)?v:u)
let path=route(tile.lots[0].gate,near);path.push(mix(outer[j],outer[(j+1)%outer.length],.5))
for(let h=1;h<path.length;h++){let u=path[h-1],v=path[h];tile.edges.push([u,v,true])}
if(!tile.highways)tile.highways=[];tile.highways.push(path)}
function route(a,b){
if(a===b)return [a]
let q=[a],from=new Map([[a,null]])
for(let i=0;i<q.length;i++){let u=q[i];if(u===b)break
for(let v of u.neighbors)if(!from.has(v)){from.set(v,u);q.push(v)}}
if(!from.has(b))return [a,b]
let path=[];for(let v=b;v;v=from.get(v))path.unshift(v);return path}
return tile}
if(typeof module!=="undefined")module.exports.streetMap=streetMap
