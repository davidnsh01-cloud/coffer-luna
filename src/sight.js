// Conservative culling inside a town, retaining a single draw per material.
// Keep the visible instances at the start of each buffer,
// with the rest still resident for the next pan or zoom.
const Sight=(()=>{
 const f=new T.Frustum(),matrix=new T.Matrix4(),clip=new T.Matrix4()
 const partition=new WeakMap(),plants=new WeakMap()
 function view(d,camera=cam){
  if(camera===cam)camera=StreetPlay.localEye()||cam
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  if(d)clip.multiply(d.root.matrix)
  f.setFromProjectionMatrix(clip)
  return fits
 }
 function fits(x,y,z,r){
  for(const p of f.planes){
   const n=p.normal
   if(x*n.x+y*n.y+z*n.z+p.constant < -r)return false
  }
  return true
 }
 function swap(a,i,j,size){
  let x=i*size,y=j*size
  for(let k=0;k<size;k++,x++,y++){
   const t=a[x];a[x]=a[y];a[y]=t
  }
 }
 function pack(mesh,tags,moves,visible){
  let i=0,j=tags.length-1,changed=false
  while(i<=j){
   if(visible(tags[i])){i++;continue}
   if(!visible(tags[j])){j--;continue}
   if(moves){
    const a=moves.get(i),b=moves.get(j)
    if(a){a.i=j;moves.set(j,a)}else moves.delete(j)
    if(b){b.i=i;moves.set(i,b)}else moves.delete(i)
   }
   swap(mesh.instanceMatrix.array,i,j,16)
   if(mesh.instanceColor)swap(mesh.instanceColor.array,i,j,3)
   const finish=mesh.geometry.attributes.finish
   if(finish)swap(finish.array,i,j,1)
   const tmp=tags[i];tags[i]=tags[j];tags[j]=tmp
   i++;j--;changed=true
  }
  mesh.count=i
  if(changed){
   mesh.instanceMatrix.clearUpdateRanges()
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   if(mesh.geometry.attributes.finish)mesh.geometry.attributes.finish.needsUpdate=true
  }
  return changed
 }
 // Each matrix belongs to a model and one detail level. The animation
 // bindings follow the instance if it moves to another buffer slot.
 function bind(mesh,items,links){
  const tags=new Uint32Array(items.length)
  for(let i=0;i<items.length;i++)tags[i]=4*items[i].site.rank+items[i].part.lod
  if(links)mesh.instanceMatrix.onUpload(()=>{mesh.userData.repacked=false})
  partition.set(mesh,{tags,links})
 }
 const siteBox=new T.Box3()
 function buildings(tile,lod,time,clock,observer=StreetPlay.localEye(),launch=false){
  const cull=!launch&&!!tile.root&&tile.works.length>3&&lod>0
  if(observer)eyeLocal.copy(observer.position).applyMatrix4(matrix.copy(tile.root.matrix).invert())
  if(cull){view(tile,observer||cam);lightPlanes(tile)}
  let changed=tile.clipLod!==lod
  tile.clipLod=lod
  for(const site of tile.works){
   const b=site.base.elements
   // A low sun can throw a tall building's shadow into a view that
   // completely excludes the building. Test the footprint swept in
   // the actual light direction, keeping the other sides tightly culled.
   const h=Math.abs(b[5])*(site.model.h||2)
   const pad=Math.max(2,Math.hypot(b[0],b[2])*1.62,site.model.k===3?StreetUnits.local(18)+Math.hypot(b[0],b[2])*.48:0)
   siteBox.min.set(b[12]-pad,b[13]-.13,b[14]-pad)
   siteBox.max.set(b[12]+pad,b[13]+h+.12,b[14]+pad)
   const range=observer?siteBox.distanceToPoint(eyeLocal):0
   const sleeping=!!(cull&&!site.pop&&(!lit(siteBox,range<9)||range>31))
   const level=range>16?0:range>(handheld?5.5:8.2)?Math.min(1,lod):lod
   if(sleeping!==site.sleeping||site.drawLevel!==level)changed=true
   site.sleeping=sleeping;site.drawLevel=level
  }
  if(!changed)return
  const show=tag=>{const site=tile.works[tag>>>2];return !site.sleeping&&(tag&3)<=site.drawLevel}
  for(const mesh of tile.factoryBatches){
   const info=partition.get(mesh)
   if(!info)continue
   const {tags,links}=info
   if(pack(mesh,tags,links,show)){
    // The first upload after a shuffle is complete. Following frames
    // update only the visible animated spans.
    if(links)mesh.userData.repacked=true
    mesh.userData.stamp=time;mesh.userData.clock=clock
    if(links){
     const ranges=mesh.userData.ranges
     ranges.length=0
     for(let i=0;i<tags.length;i++)if(links.has(i)){
      const r=ranges.at(-1)
      if(r&&i*16-r.start-r.count<=48)r.count=16*(i+1)-r.start
      else ranges.push({start:16*i,count:16})
     }
    }
   }
   mesh.visible=mesh.count>0
  }
 }
 // World-space radii around long, thin meshes grow as if the lamp post
 // or fence were equally wide and tall. Project the actual local box.
 const lightSpace=new T.Matrix4(),ray=new T.Vector3(),sweep=new Float32Array(6)
 function lightPlanes(tile){
  // No geometry behind the eye can cast a directional shadow at night.
  // Keep the ordinary camera bounds for architecture and vegetation.
  if(!sun.intensity){sweep.fill(0);return}
  ray.subVectors(sun.target.position,sun.position).transformDirection(lightSpace.copy(tile.root.matrix).invert())
  for(let i=0;i<6;i++)sweep[i]=Math.max(0,f.planes[i].normal.dot(ray))/Math.max(.06,-ray.y)
 }
 function lit(bounds,cast){
  const {min,max}=bounds
  // Also keep geometry upstream of a visible patch of ground. Extra
  // reach covers sloping ground and the penumbra outside a shadow texel.
  const reach=cast?Math.max(0,max.y+.59):0
  for(let i=0;i<6;i++){
   const p=f.planes[i],{x,y,z}=p.normal
   if(x*(x<0?min.x:max.x)+y*(y<0?min.y:max.y)+z*(z<0?min.z:max.z)+p.constant+.38+reach*sweep[i]<0)return false
  }
  return true
 }
 function zones(mesh){
  const geo=mesh.geometry
  mesh.computeBoundingSphere()
  if(!geo.boundingBox)geo.computeBoundingBox()
  const n=mesh.count,tags=new Uint32Array(n)
  const map=new Map(),groups=[],blocks=new Map()
  const box=new T.Box3(),unit=geo.boundingBox,cell=2.4
  for(let i=0;i<n;i++){
   mesh.getMatrixAt(i,matrix)
   box.copy(unit).applyMatrix4(matrix)
   const size=Math.max(box.max.x-box.min.x,box.max.y-box.min.y,box.max.z-box.min.z)
   const x=Math.floor((box.min.x+box.max.x)*.5/cell),z=Math.floor((box.min.z+box.max.z)*.5/cell)
   // Group by approximate screen size as well as position. A distant
   // door handle should not keep drawing an entire block of fittings.
   const band=size<.071?0:size<.193?1:2
   const key=3*(65536*x+z)+band
   if(!map.has(key)){
    map.set(key,groups.length)
    const group={bounds:box.clone(),show:true,band}
    groups.push(group)
    // Index only static instances. The visible set changes with the eye,
    // but these larger bounds need building just once per scenery buffer.
    const id=Math.floor(x/4)*65536+Math.floor(z/4)
    if(!blocks.has(id))blocks.set(id,{bounds:new T.Box3(),groups:[],outside:false})
    blocks.get(id).groups.push(group)
   }
   const j=tags[i]=map.get(key)
   groups[j].bounds.union(box)
  }
  const regions=Array.from(blocks.values())
  for(const region of regions)for(const g of region.groups)region.bounds.union(g.bounds)
  const ref={tags,groups,regions}
  plants.set(mesh,ref)
  return ref
 }
 const eyeLocal=new T.Vector3()
 // Exact squared point-to-box distance in district coordinates. In the
 // street camera this replaces thousands of clamps and roots per frame.
 function gap2({min,max}){
  const {x,y,z}=eyeLocal
  const dx=x<min.x?min.x-x:x>max.x?x-max.x:0
  const dz=z<min.z?min.z-z:z>max.z?z-max.z:0
  const dy=y<min.y?min.y-y:y>max.y?y-max.y:0
  return dx*dx+dy*dy+dz*dz
 }
 const crown=geo=>geo===oakLeaves||geo===firLeaves||!!geo.userData.winter
 // Choose casters once for the displayed view. Packing a secondary
 // frustum (window, survey or shadow pass) must not toggle the light.
 function canopyShadows(tile,z,observer){
  if(!tile.woodsGroup?.visible)return
  for(const mesh of tile.woodsGroup.children)if(mesh.isInstancedMesh&&crown(mesh.geometry))
   mesh.castShadow=!handheld&&!!(observer||z>935)
 }
 // A cheap, solid silhouette remains beyond the live crown budget.
 // Copy the immutable tree transforms before the visibility partition
 // rearranges them. Both representations use the same spatial groups.
 const silhouettes=new WeakMap()
 function distantCanopy(source,info,root){
  const geometry=source.geometry
  let shape=silhouettes.get(geometry)
  if(!shape){
   const box=geometry.boundingBox,span=box.getSize(V()),middle=box.getCenter(V())
   const cone=geometry===firLeaves||geometry.userData.winter
   shape=cone?new T.ConeGeometry(.48,.97,6,1,true):new T.IcosahedronGeometry(.488,0)
   shape.scale(span.x,span.y,span.z);shape.translate(middle.x,middle.y,middle.z)
   silhouettes.set(geometry,shape)
  }
  const count=info.tags.length,mesh=new T.InstancedMesh(shape,handheld?mobileLeaves:woodMat,count)
  mesh.name='distant-crowns';mesh.farCrown=true
  mesh.instanceMatrix.array.set(source.instanceMatrix.array)
  const color=new T.Color()
  for(let i=0;i<count;i++){
   source.getColorAt(i,color)
   if(geometry.userData.winter)color.multiplyScalar(.60)
   else color.multiplyScalar(.89)
   mesh.setColorAt(i,color)
  }
  // The first rendered prefix can face away from the next bend. Cache
  // the bounds of the entire immutable forest before pack changes count.
  mesh.computeBoundingSphere()
  mesh.receiveShadow=true;mesh.visible=false
  root.add(mesh)
  return {mesh,tags:info.tags.slice(),fresh:true}
 }
 function scenery(tile,zoom,observer=StreetPlay.localEye()){
  if(observer)eyeLocal.copy(observer.position).applyMatrix4(matrix.copy(tile.root.matrix).invert())
  let started=false
  for(const root of [tile.woodsGroup,tile.gardens,tile.buildings]){
   if(!root?.visible)continue
   for(const mesh of root===tile.buildings?tile.staticScenery||[]:root.children){
    if(!mesh.isInstancedMesh||mesh.farCrown||!mesh.visible||mesh.instanceMatrix.count<14)continue
    let info=plants.get(mesh)
    if(!info&&zoom<74)continue
    if(!started){view(tile,observer||cam);lightPlanes(tile);started=true}
    info??=zones(mesh)
    const {tags,groups}=info
    let changed=false
    const foliage=crown(mesh.geometry)
    if(observer&&foliage&&root===tile.woodsGroup&&mesh.instanceColor&&!info.distant)
     info.distant=distantCanopy(mesh,info,root)
    const distant=observer&&info.distant
    if(info.distant&&!observer)info.distant.mesh.visible=false
    let farChanged=distant?.fresh
    const reach=mesh.name==='grass'?6.7:foliage?(handheld?13:17.5):root===tile.gardens?9:31
    const reach2=reach*reach,small=6.2*6.2,horizon=distant?31*31:reach2
    const omit=zoom<144&&root===tile.woodsGroup
    for(const region of info.regions){
     const outside=!!observer&&zoom>=74&&gap2(region.bounds)>=horizon
     if(outside&&region.outside)continue
     region.outside=outside
     for(const g of region.groups){
      const distance=observer&&!outside?gap2(g.bounds):0
      const limit=g.band===0?small:g.band===1?169:reach2
      const show=zoom<74||!outside&&(!omit||g.band!==0)&&distance<Math.min(reach2,limit)&&lit(g.bounds,mesh.castShadow&&distance<81)
      if(g.show!==show){g.show=show;changed=true}
      if(distant){
       const far=!show&&!outside&&distance>=Math.min(reach2,limit)&&distance<horizon&&lit(g.bounds,false)
       if(g.far!==far){g.far=far;farChanged=true}
      }
     }
    }
    if(changed)pack(mesh,tags,null,i=>groups[i].show)
    if(distant){
     if(farChanged)pack(distant.mesh,distant.tags,null,i=>groups[i].far)
     distant.fresh=false;distant.mesh.visible=distant.mesh.count>0
    }
   }
  }
 }
 // Road, verge, deck and meadow triangles share a transparent material.
 // Keep each contiguous run in generation order, even where a line or
 // kerb overlaps another surface. Only the draw indices change with view.
 const streets=new WeakMap()
 function pavement(tile,zoom,camera=cam){
  const g=tile.pavement.geometry,n=g.attributes.position.count
  const near=zoom>=425&&!tile.inProgress
  let info=streets.get(g)
  if(!info){
   if(!near||n<4500||g.index)return
   const a=g.attributes.position.array,runs=[]
   for(let first=0;first<n;){
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
    const end=Math.min(first+144,n)
    let i=first
    do{
     const j=i*3
     const l=Math.min(x0,a[j],a[j+3],a[j+6]),r=Math.max(x1,a[j],a[j+3],a[j+6])
     const t=Math.min(z0,a[j+2],a[j+5],a[j+8]),b=Math.max(z1,a[j+2],a[j+5],a[j+8])
     if(i>first&&(r-l>6||b-t>6))break
     x0=l;x1=r;z0=t;z1=b
     y0=Math.min(y0,a[j+1],a[j+4],a[j+7])
     y1=Math.max(y1,a[j+1],a[j+4],a[j+7])
     i+=3
    }while(i<end)
    runs.push({first,end:i,x:(x0+x1)*.5,y:(y0+y1)*.5,z:(z0+z1)*.5,
     r:Math.hypot(x1-x0,y1-y0,z1-z0)*.5+.12,show:false})
    first=i
   }
   const index=new T.BufferAttribute(n<65535?new Uint16Array(n):new Uint32Array(n),1)
   g.setIndex(index.setUsage(T.DynamicDrawUsage))
   info={runs,full:false,fresh:true}
   streets.set(g,info)
  }
  if(!near&&info.full)return
  if(near)view(tile,camera)
  let changed=info.fresh
  for(const q of info.runs){
   const show=!near||fits(q.x,q.y,q.z,q.r)
   if(q.show!==show){q.show=show;changed=true}
  }
  if(!changed)return
  let count=0
  const index=g.index
  for(const q of info.runs)if(q.show)for(let i=q.first;i<q.end;i++)index.array[count++]=i
  info.full=count===n;info.fresh=false
  g.setDrawRange(0,count)
  if(count){
   index.clearUpdateRanges()
   index.addUpdateRange(0,count)
   index.needsUpdate=true
  }
 }
 // Anchor the directional shadow map to texel centres in the light plane.
 // Work about a nearby fixed origin, otherwise a tiny solar rotation at
 // planetary radius would move the texel grid across the entire facade.
 const u=new T.Vector3(),v=new T.Vector3(),local=new T.Vector3()
 function shadow(at,dir){
  const light=sun.shadow.camera,texel=2*light.right/(scene.scale.x*sun.shadow.mapSize.x)
  u.crossVectors(light.up,dir)
  if(u.lengthSq()<1e-9)return
  u.normalize();v.crossVectors(dir,u)
  local.copy(at).multiplyScalar(.125).round().multiplyScalar(-8).add(at)
  const x=local.dot(u),y=local.dot(v)
  at.addScaledVector(u,Math.round(x/texel)*texel-x)
  at.addScaledVector(v,Math.round(y/texel)*texel-y)
 }
 // Each window sees a different frustum. Feed its camera to the existing
 // packing code in survey coordinates, including the road index buffer.
 function windowView(d,observer){
  if(!observer)return
  pavement(d,1580,observer)
  buildings(d,2,simTime,solarHour(d.c.v),observer)
  scenery(d,1580,observer)
 }
 return {view,pavement,bind,buildings,canopyShadows,scenery,shadow,windowView}
})()
