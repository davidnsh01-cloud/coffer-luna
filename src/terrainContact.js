// The cadastral builder uses distinct heights to identify overlapping
// paint and structural passes. Resolve them into one physical surface
// before uploading triangles or building the collision index.
const StreetGrade=(()=>{
 const road=.006,walk=.0158,lip=.0168,paint=.0079
 const top=h=>h<.0465?Math.max(.0009,road+(h-.047)*.31)
  :h<.05855?road+Math.min(.0023,(h-.047)*.196)
  :h<.063?walk+(h-.059)*.3333:h-.045
 function settle(tile,positions,start){
  const water=tile.channel||tile.lake
  for(let i=0;i<positions.length;i+=3){
   const x=positions[i],z=positions[i+2],ground=.075-(x*x+z*z)/(2*R)
   const h=positions[i+1]-ground,structure=i>=start
   const bridge=water&&(structure||h>.025)?deckLift(tile,x,z):0
   // Ground, short paths and the independent park bed keep their datum.
   const level=h>.025?top(h):structure?h-.045:h>.004?Math.min(h,.005):h
   positions[i+1]=ground+level+bridge
  }
 }
 // A connector only needs to clear the old kerb at the first junction.
 const link=(step,t)=>road+.00085+(lip-road)*(1-smooth(step*.19,step*.33,t))
 return {road,paint,walk,lip,settle,link}
})()
// Contact geometry lives in district space. Index the complete triangle
// arrays once, independently of Sight's changing draw range and index list.
// Reuse the same triangle height query for a tree and for the smaller
// props around it. A replaced geometry automatically gets a new index.
const mountainHeights=new WeakMap()
function groundSampler(d){
 const mesh=d.range.geometry
 if(!mountainHeights.has(mesh))mountainHeights.set(mesh,terrainContact(d,true))
 return mountainHeights.get(mesh)
}
function terrainContact(d,soilOnly=false){
 const bins=new Map(),cell=1.55
 const key=(x,z)=>Math.floor(x/cell)*65536+Math.floor(z/cell)
 const lo=v=>Math.floor(v/cell)
 function entry(k){
  let q=bins.get(k)
  if(!q){q={ground:[],paving:[],green:[],solid:[],trees:[]};bins.set(k,q)}
  return q
 }
 const base=(x,z)=>.075-(x*x+z*z)/(2*R)
 function index(geometry,soil,park=false){
  const v=geometry.attributes.position.array,indices=soil||park?geometry.index?.array:null
  const uv=geometry.attributes.street?.array
  const end=indices?.length||v.length/3
  for(let i=0;i<end;i+=3){
   const a=indices?indices[i]*3:i*3,b=indices?indices[i+1]*3:a+3,c=indices?indices[i+2]*3:a+6
   const x=v[a],z=v[a+2],dx=v[b]-x,dz=v[b+2]-z,ex=v[c]-x,ez=v[c+2]-z
   const det=dx*ez-dz*ex
   if(Math.abs(det)<.0000001)continue
   const tag=uv?uv[a+2]:0
   if(!soil&&!park){
    const elevation=v[a+1]-base(x,z)
    // Paint stripes, drain grates, guardrails and bridge trusses carry no load.
    if(!tag&&elevation>.007&&elevation<.0087)continue
    if(!tag&&elevation>.024&&!d.channel&&!d.lake)continue
    if(!tag&&elevation>.55)continue
   }
   const xmin=lo(Math.min(x,v[b],v[c])),xmax=lo(Math.max(x,v[b],v[c]))
   const zmin=lo(Math.min(z,v[b+2],v[c+2])),zmax=lo(Math.max(z,v[b+2],v[c+2]))
   for(let u=xmin;u<=xmax;u++)for(let w=zmin;w<=zmax;w++){
    const q=entry(u*65536+w)
    ;(soil?q.ground:park?q.green:q.paving).push(a,b,c)
   }
  }
  return {v,uv,grass:park?geometry.attributes.color?.array:null}
 }
 const soil=soilOnly?index(d.range.geometry,true):null
 const paving=!soilOnly&&index(d.pavement.geometry,false)
 const green=!soilOnly&&d.parkSurface&&index(d.parkSurface,false,true)
 function highest(x,z,geo,row,out){
  const {v,uv}=geo
  for(let k=0;k<row.length;k+=3){
   const a=row[k],b=row[k+1],c=row[k+2]
   const dx=x-v[a],dz=z-v[a+2],x1=v[b]-v[a],z1=v[b+2]-v[a+2],x2=v[c]-v[a],z2=v[c+2]-v[a+2]
   const inv=1/(x1*z2-z1*x2),s=(dx*z2-dz*x2)*inv
   if(s<-.0001||s>1.0001)continue
   const t=(dz*x1-dx*z1)*inv
   if(t<-.0001||s+t>1.0001)continue
   const y=v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1])
   if(y>out.y){
    out.y=y
    out.tag=uv?uv[a+2]:0
    out.natural=geo===soil
    if(soilOnly&&out.face){const f=out.face;f.a=a;f.b=b;f.c=c;f.s=s;f.t=t}
    if(geo===green)out.park=out.tag===7?(uv[a+1]?'snow':'dirt'):
      geo.grass&&geo.grass[a]>geo.grass[a+1]?'dirt':'grass'
   }
  }
 }
 if(soilOnly){
  const result={}
  return (x,z,fallback=-Infinity,face=null)=>{
   const layer=bins.get(key(x,z))
   if(!layer)return fallback
   result.y=-Infinity;result.face=face
   highest(x,z,soil,layer.ground,result)
   return Number.isFinite(result.y)?result.y:fallback
  }
 }
 const landY=groundSampler(d)
 const trunks=[...(d.streetTrunks||[]),...(d.forestTrunks||[])]
 const hull=StreetUnits.car,pad=.001+Math.hypot(hull.w,hull.l)*.5
 for(const [list,kind] of [[trunks,'tree'],[d.deadwood,'log'],[d.plotTimber,'log'],
    [d.boulders,'rock'],[d.gardenStones,'rock'],[d.parkObstacles,'park']])for(const o of list||[]){
  o.kind??=kind
  const r=Math.max(o.r,o.short||0)+pad
  for(let u=lo(o.x-r);u<=lo(o.x+r);u++)for(let w=lo(o.z-r);w<=lo(o.z+r);w++)
   entry(u*65536+w).solid.push(o)
 }
 for(const tree of trunks){
  const {x,z}=tree
  for(let u=lo(x-1.36);u<=lo(x+1.36);u++)for(let w=lo(z-1.36);w<=lo(z+1.36);w++)
   entry(u*65536+w).trees.push(tree)
 }
 const blank={ground:[],paving:[],green:[],solid:[],trees:[]}
 const at=(x,z)=>bins.get(key(x,z))||blank
 function strikes(x,z,r){
  for(const o of at(x,z).solid){
   const dx=x-o.x,dz=z-o.z
   if(dx*dx+dz*dz>=(o.r+r)**2)continue
   if(!o.short||((dx*o.cs-dz*o.sn)/(o.r+r))**2+((dz*o.cs+dx*o.sn)/(o.short+r))**2<1)return o
  }
  return null
 }
 function height(x,z,out){
  const q=at(x,z)
  out.y=landY(x,z);out.tag=0;out.park=null;out.natural=Number.isFinite(out.y)
  highest(x,z,paving,q.paving,out)
  if(q.green.length)highest(x,z,green,q.green,out)
  if(!Number.isFinite(out.y))out.y=base(x,z)-.036
  return out
 }
 function wooded(x,z){
  for(const tree of at(x,z).trees)if((x-tree.x)**2+(z-tree.z)**2<1.82)return true
  return false
 }
 return {height,strikes,wooded,trunks,base,solids:(x,z)=>at(x,z).solid}
}
