// Drive real equipment in a batch, including transitions between orders.
// node districtMotionQA.cjs
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage()
  await page.goto(pathToFileURL('Selene.html').href)
  await page.waitForSelector('nav svg',{timeout:55000})
  const result=await page.evaluate(()=>{
   // Use a physical stop. Its two cars are now owned by the line, not
   // twelve unrelated joints in twelve different station models.
   s=E.fresh()
   const city=byId.get(10026),t=s.towns[city.id]=E.councilTown(s,city.id),net=E.network(t)
   const index=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&!t.sites?.[i]&&!t.fields?.[i]&&E.serviceFit(t,i))
   t.lots[index]=[25,1]
   Regional.sync()
   const districtTile=district(city),rail=districtTile.rail[0],line=rail.leg.line
   zoom=1680
   Railway.animate(districtTile,line.offset)
   const [car]=rail.coaches,attr=car.geometry.attributes
   const doors=[new T.Box3(),new T.Box3()]
   for(let n=0;n<attr.position.count;n++){
    const z=attr.control.getX(n)
    if(z&&attr.position.getX(n)<0)doors[+(z>0)].expandByPoint(V().fromBufferAttribute(attr.position,n))
   }
   const size=rail.end.size
   const tile={works:[],flues:[],factoryBatches:[],c:{i:4181,id:city.id},step:districtTile.step,ps:districtTile.ps,buildings:new T.Group()}
   const cases=[],failures=new Map()
   for(const k of [12,22,25,28])for(let style=0;style<3;style++)for(let l=1;l<=4;l++){
    const index=tile.works.length,root=new T.Group()
    root.position.x=index*2.5
    Industry.add(tile,root,k,l,index,style,false)
    cases.push({k,style,l,index,site:tile.works[index]})
   }
   Industry.finish(tile,tile.buildings,null)
   const close=(a,b=0,tol=.001)=>Math.abs(a-b)<tol
   const M=new T.Matrix4(),vertex=V()
   const stats={poses:0,orders:0,models:cases.length}
   let offset=0
   // Each lot starts at a different phase in the live district. Align the
   // start only for this test so a complete set of orders can be counted.
   for(const c of cases){
    const {index,site,k}=c
    site.phase=0
    const find=role=>site.model.joints.filter(a=>a.role===role)
    const single=role=>{
     const parts=find(role)
     if(parts.length!==1)throw Error('Role '+role+' in '+k)
     return parts[0]
    }
    const pos=j=>site.joints[j.index].elements
    const box=(joint,where=()=>true)=>{
     const parts=site.model.parts.filter(p=>p.joint===joint&&!p.mat.transparent&&where(p))
     if(!parts.length)throw Error('Empty part '+joint.role)
     const local=new T.Box3()
     for(const part of parts){
      const a=part.geo.getAttribute('position')
      for(let i=0;i<a.count;i++)local.expandByPoint(vertex.fromBufferAttribute(a,i).applyMatrix4(part.local))
     }
     const rect=new T.Box3()
     return ()=>rect.copy(local).applyMatrix4(site.joints[joint.index])
    }
    const check=(ok,label,value)=>{
     if(!ok&&!failures.has(label))failures.set(label,[k,c.style,c.l,offset,value])
    }
    const seen=new Set()
    c.end=()=>{check(seen.size===2,'incomplete task '+k,[...seen]);seen.clear();stats.orders++}
    // Check the data sent to WebGL as well as the local joint transforms.
    const sample=site.moving.filter(({part})=>part.joint.role).at(-1)
    c.verify=()=>{
     const {part,mesh,i}=sample
     mesh.getMatrixAt(i,M)
     const p=vertex.setFromMatrixPosition(M)
     M.multiplyMatrices(site.joints[part.joint.index],part.local)
     check(Math.hypot(p.x-M.elements[12],p.y-M.elements[13],p.z-M.elements[14])<.0001,'stale instance '+k)
     stats.poses++
    }
    if(k===12){
     const parcel=box(single('parcel')),doors=['receivingDoor','shippingDoor'].map(r=>box(single(r)))
     c.test=j=>{
      const a=parcel()
      const side=j.transfer===0?0:1,d=doors[side]()
      if(d.intersectsBox(a))check(false,'shutter hit',side)
      if(a.min.z<d.max.z&&a.max.z>d.min.z)seen.add(side)
      if(j.transfer>0&&j.transfer<1)check(a.min.z>.4&&a.max.y<.44&&close(a.min.y,.174,.003),'off scanner')
     }
    }else if(k===22){
     const wagon=single('wagon'),skip=single('skip'),ore=find('ore').map(x=>box(x))
     if(ore.length!==8)throw Error('Missing ore')
     const floor=box(wagon,p=>p.local.elements[13]<.055&&p.local.elements[13]>.039)
     c.test=j=>{
      const w=pos(wagon),s=pos(skip)
      if(s[13]>.56&&s[0]<.96){seen.add('tip');check(close(w[14],s[14]),'wagon not parked')}
      if(j.finish>8.1&&j.finish<11.5){
       seen.add('loaded')
       let min=Infinity
       for(const piece of ore){
        const p=piece()
        check(p.min.x>=w[12]-.145&&p.max.x<=w[12]+.145&&p.min.z>=w[14]-.169&&p.max.z<=w[14]+.169,'ore left wagon')
        min=Math.min(min,p.min.y)
       }
       const gap=min-floor().max.y
       check(Math.abs(gap)<.009,'ore unsupported',gap)
      }
     }
    }else if(k===25){
     const traveller=single('traveller')
     site.index=rail.stop.i
     const pieces=site.model.parts.filter(p=>p.joint===traveller&&!p.mat.transparent)
      .map(part=>box(traveller,p=>p===part))
     // Compute the opening from the actual vertices and shader uniform.
     const spans=[new T.Box3(),new T.Box3()]
     const local=V(site.base.elements[12],0,0)
     c.test=j=>{
      const {now}=rail,open=car.userData.control.x
      if(now.s>.001&&j.elapsed>7.2){
       seen.add('departure')
       check(pos(traveller)[0]<.005,'passenger missed train',pos(traveller)[0])
      }
      if(!now.active)return
      if(open>.004){
       seen.add('doors')
       check(now.leg.wait&&Math.abs(now.s)<1e-5,'doors open in motion',now.s)
       check(close(j.open,open),'boarding on wrong timetable')
      }
      if(j.step<=0||j.step>=1)return
      check(open>.999,'late opening')
      for(let k=0;k<2;k++){
       const b=spans[k].copy(doors[k])
       for(const p of [b.min,b.max]){
        p.z+=Railway.axle+(2*k-1)*open*Railway.doorSlide
        p.divideScalar(size).add(local)
        p.x+=.557;p.y+=.127
       }
      }
      for(const span of pieces){
       const p=span()
       check(!spans.some(b=>b.intersectsBox(p)),'door caught passenger',[open,p.min.z,p.max.z,p.min.x,p.max.x])
      }
     }
    }else if(k===28){
     const cab=single('tractor'),dolly=single('dolly'),load=single('container')
     const body=box(load),hook=box(single('spreader'))
     const deck=x=>box(x,p=>Math.abs(p.local.elements[13]-(x===cab?.211:.146))<.001)
     const from=deck(cab),to=deck(dolly)
     c.test=j=>{
      const x=pos(load),top=body().max.y
      if(j.lift===0){
       const tractor=!j.transfer,vehicle=pos(tractor?cab:dolly)
       check(close(vehicle[12],x[12])&&close(vehicle[14],x[14]),'container missed trailer')
       check(close(x[13],(tractor?from:to)().max.y,.006),'trailer contact')
       if(x[14]>.3)seen.add(tractor?'in':'out')
      }else{
       const a=hook()
       check(close((a.min.x+a.max.x)*.5,x[12])&&close((a.min.z+a.max.z)*.5,x[14])&&close(top,a.min.y,.004),'open spreader',a.min.y-top)
      }
     }
    }
   }
   for(let n=0;n<8;n++){
    line.offset=19*n+3
    for(let f=0;f<456;f++){
     offset=n*19+f/24
     Railway.animate(districtTile,offset)
     Industry.update(tile,1680,offset,true)
     for(const c of cases){c.test(c.site.job);c.verify()}
    }
    for(const c of cases)c.end()
   }
   return {stats,failures:Object.fromEntries(failures)}
  })
  console.log(JSON.stringify(result))
  if(Object.keys(result.failures).length)throw Error('Equipment lost alignment')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
