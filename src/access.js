// Vehicle access uses the final painted street. Keep the parcel and graph IDs
// stable for old saves, including lots relocated to a more suitable block.
const MotorAccess=(()=>{
 const rad=Math.PI/2
 // Connected service aprons share the same surveyed kerb, ramp and
 // stall as their returning ambulances and neighbourhood patrols.
 function apron(d,p,masts){
  if(!p.facePoint||!p.frontA||!p.frontB)return
  const patrol=p.k===32,offset=patrol?.588:.456
  const center=p._spot||p.v,size=d.step*plotScale(p.k)*(p._spotSetback??1)
  const axis=p.facePoint.clone().sub(center).normalize(),right=V(axis.z,0,-axis.x)
  const stall=center.clone().addScaledVector(axis,offset*size).addScaledVector(right,.635*size)
  const a=renderedAxis(d,p.frontA),b=renderedAxis(d,p.frontB),edge=b.clone().sub(a)
  const len=edge.length()
  if(len<.51)return
  edge.divideScalar(len)
  const along=stall.clone().sub(a).dot(edge),room=Math.min(len*.485,.47)
  const mouth=a.clone().addScaledVector(edge,Math.max(room,Math.min(len-room,along)))
  const span=mouth.clone().sub(stall),depth=span.dot(axis),x=-span.dot(right)
  const key=E.link(p.frontA.num,p.frontB.num),level=d._streets[key]||2
  const walk=roadHalf(d.step,level)+d.step*(level>1?walkRatio:.024)
  const start=size*(.945-offset)
  const end=depth-walk/Math.max(.72,Math.abs(edge.dot(right)))+.038
  const rise=siteRise(p.k,size),lift=siteLevel(p.k,rise)+.077*rise-StreetGrade.road-.001
  if(depth<=0||Math.abs(x)>Math.min(size*.84,depth*.51))return
  if(patrol){
   if(size<.49||depth<.61||Math.abs(x)>.18||!shoreClear(d,stall.x,stall.z,.21))return
   if(masts.some(v=>segPointDist(mouth.x,mouth.z,stall.x,stall.z,v.x,v.z)<.172))return
   for(let s=.16;s<depth;s+=.183){
    const at=stall.clone().addScaledVector(axis,s)
    if(!shoreClear(d,at.x,at.z,.174))return
   }
  }
  d.addPavement(stall,mouth,size*.276)
  return {kind:p.k,axis,x,stall,mouth,size,start,end,lift}
 }
 function ambulanceRamp(model,bay){
  const {size,start,end,lift}=bay
  if(end<=start+.009)return
  const rise=siteRise(bay.kind,size),span=end-start
  const run=span/size,fall=(lift+StreetGrade.road+.001-StreetGrade.lip)/rise
  const length=Math.hypot(run,fall),angle=Math.atan2(fall,run)
  const segment=(color,x,w,h,offset)=>{
   const dy=offset-h*.5
   const y=.077-fall*.5+Math.cos(angle)*dy
   const z=.945+run*.5+Math.sin(angle)*dy
   shape(model,color,x,y,z,w,h,length).rotation.x=angle
  }
  segment('#747579',.635,.541,.026,-.001)
  if(run>.115)for(const s of [-1,1])segment('#eee8d7',.635+s*.228,.014,.004,.003)
 }
 function plan(d,town){
  const gates=d.carGates=[]
  const lots=d.ps
  const masts=[]
  for(const ctl of new Set(d.controls?.values()))for(const {dir,stop,h} of ctl.heads)
   masts.push(ctl.v.clone().addScaledVector(dir,stop-.065).addScaledVector(V(dir.z,0,-dir.x),h+d.step*(walkRatio-.006)))
  for(const [i,p] of lots.entries()){
   p.medical=p.k===7&&town.lots[i]?.[1]>=3?apron(d,p,masts):null
   p.patrol=p.k===32?apron(d,p,masts):null
  }
  const edges=new Map()
  for(const [a,links] of d._roadAdj)for(const [b,lv,key] of links)if(a.num<b.num){
   const A=d.roadCenters.get(a),B=d.roadCenters.get(b)
   if(!A||!B||A===B)continue
   const length=A.distanceTo(B)
   if(length<.64)continue
   edges.set(key,{A,B,a,b,lv,key,length,u:B.clone().sub(A).normalize()})
  }
  function place(p,i){
   const c=p._spot||p.v
   const size=d.step*plotScale(p.k)*(p._spotSetback??p.setback??p.fit??1)
   const face=p.facePoint?.clone().sub(c).normalize(),r=face&&V(face.z,0,-face.x)
   let best=null
   if(!face)return
   for(let j=0;j<p.cell.length;j++){
    const edge=edges.get(E.link(p.cell[j].num,p.cell[(j+1)%p.cell.length].num))
    if(!edge)continue
    const {A,B,u,length,lv}=edge,h=roadHalf(d.step,lv),walk=h+d.step*(lv>1?walkRatio:.024)
    const mid=c.clone().sub(A).dot(u),axis=c.clone().sub(A).addScaledVector(u,-mid)
    const distance=axis.length()
    if(distance<walk+.35||!Number.isFinite(mid))continue
    axis.normalize()
    const same=edge.a===p.frontA&&edge.b===p.frontB||edge.b===p.frontA&&edge.a===p.frontB
    // Keep zebra crossings clear. On a straight uninterrupted kerb even
    // short frontages can have their own entrance beside the front walk.
    const room=node=>{
     const degree=d._roadAdj.get(node)?.length||0
     if(degree>=3)return h+.51
     if(degree===1)return .295
     const arc=d.turns.get(node)
     if(arc)return Math.max(.34,Math.min(.72,arc[0].distanceTo(node)+.18))
     return .37
    }
    const lo=room(edge.a),hi=length-room(edge.b)
    if(lo>hi+.04)continue
    const signs=p.bay?[p.bay.side*r.dot(u)>0?-1:1,p.bay.side*r.dot(u)>0?1:-1]:((i&1)?[1,-1]:[-1,1])
    const visited=new Set()
    for(const delta of [size+.275,size+.466,size*.807,size*.611,size*.483,size+.71,size+.965,.16,0]){
     for(const sgn of signs){
      const t=Math.max(lo,Math.min(hi,mid+delta*sgn)),side=t-mid
      const tag=Math.round(t*150)
      if(visited.has(tag))continue
      visited.add(tag)
      const mouth=A.clone().addScaledVector(u,t)
      if(same&&Math.abs(side)<.324||p.bay&&mouth.distanceTo(p.bay.mouth)<.25+p.bay.half)continue
      if(gates.some(g=>g.mouth.distanceToSquared(mouth)<.20&&g.axis.dot(axis)>.15))continue
      const pos=mouth.clone().addScaledVector(axis,walk+.065)
      if(!insideLot(p,pos)||!shoreClear(d,pos.x,pos.z,.26))continue
      const along=pos.clone().sub(c),front=along.dot(face),across=along.dot(r)
      if(same&&p.k===14&&Math.abs(across)<size*.67+.17)continue
      if(same&&(p.patrol||p.k===7&&town.lots[i]?.[1]>=3)&&Math.abs(across-size*.635)<.34)continue
      // A whole 0.56 deep box fits the longest bus, both reveals and the
      // stopping margin. Reserve its oriented footprint, including eaves.
      // If neither frontage fits, use an actual neighbourhood garage.
      if(same&&Math.abs(across)<.287)continue
      const depth=.56,wr=.235,half=depth*.5+.036
      const curb0=walk+.052
      const entrance=mouth.clone().addScaledVector(axis,curb0)
      const center=entrance.clone().addScaledVector(axis,depth*.5)
      const deltaV=center.clone().sub(c)
      const sideGap=size+.016
      if([u,axis,r,face].every(n=>Math.abs(n.dot(deltaV))<
       sideGap*(Math.abs(n.dot(face))+Math.abs(n.dot(r)))+wr*Math.abs(n.dot(u))+half*Math.abs(n.dot(axis))))continue
      if(waterGap(d,mouth.x,mouth.z)<h+.04||deckLift(d,mouth.x,mouth.z)>.002)continue
      if(masts.some(v=>segPointDist(mouth.x,mouth.z,entrance.x,entrance.z,v.x,v.z)<.271))continue
      let free=0
      for(const along of [0,.105]){
       const start=entrance.clone().addScaledVector(axis,along)
       const tail=start.clone().addScaledVector(axis,depth+.039)
       if(!insideLot(p,start)||!insideLot(p,tail))break
       if(![-1,1].every(s=>[start,tail].every(v=>insideLot(p,v.clone().addScaledVector(u,wr*s)))))break
       if(!d.clearSpace(start.x+axis.x*.198,start.z+axis.z*.198,.203)||
          !d.clearSpace(tail.x,tail.z,.221)||!shoreClear(d,tail.x,tail.z,.245))break
       if(d.reservedSite?.(start,tail,wr,p))break
       if(gates.some(g=>g.entrance.distanceToSquared(start)<2&&
        [start,tail,center].some(v=>segPointDist(g.entrance.x,g.entrance.z,g.end.x,g.end.z,v.x,v.z)<.51)))break
       free=depth+along
      }
      if(!free)continue
      const head=free-depth,curb=curb0+head
      entrance.addScaledVector(axis,head)
      const end=entrance.clone().addScaledVector(axis,depth)
      const score=free*.97+Math.min(.85,Math.min(t,length-t))*.95+(same?.28:0)
       -Math.abs(side)*.196-(p.bay&&across*p.bay.side>0?.35:0)
      if(best&&score<=best.score)continue
      const stall=mouth.clone().addScaledVector(axis,curb+.316)
      best={edge,mouth,entrance,end,stall,axis,depth,walk,h,curb,index:i,score,free,side:across,lot:p}
     }
     if(best&&best.score>1.43)break
    }
    if(best&&best.score>1.43&&same)break
   }
   return best
  }
  for(const [i,p] of lots.entries()){
   p.carGate=p.parkingHost=null
   if(!p.k||town.sites?.[i]||isPark(p.k)||p.k===25||p.k===29)continue
   const g=place(p,i)
   if(!g)continue
   gates.push(g);p.carGate=g
   d.addPavement(g.mouth,g.entrance.clone().addScaledVector(g.axis,g.depth),.217)
  }
  // Rear or riverbank plots share the closest legal ramp. A garage must
  // never be drawn across a bridge, a footpath or the neighbour's land.
  for(const p of lots)if(p.k&&!p.carGate){
   const c=p._spot||p.v
   let best=Infinity
   for(const g of gates){
    const cost=g.entrance.distanceToSquared(c)
    if(cost>=best)continue
    best=cost;p.parkingHost=g.lot
   }
   if(p.parkingHost)p.parkingHost.carGate.shared=true
  }
 }
 function host(p){return p?.carGate?p:p?.parkingHost||p}
 function edgeOf(d,p){return host(p)?.carGate?.edge}
 function point(lot,home){
  const g=lot.carGate
  const q=(home?g.stall:g.mouth).clone()
  q.portal=g;q.drive=true;q.roadLevel=g.edge.lv
  if(home)q.garage=lot
  return q
 }
 function route(d,a,b){
  a=host(a);b=host(b)
  if(!a?.carGate||!b?.carGate||a===b)return null
  const A=a.carGate,B=b.carGate
  // A special forecourt uses a temporary edge object for the same street.
  if(A.edge===B.edge||A.edge.a===B.edge.a&&A.edge.b===B.edge.b||
     A.edge.a===B.edge.b&&A.edge.b===B.edge.a){
   if(A.mouth.distanceTo(B.mouth)<.66)return null
   // A midpoint marks the one road segment between two driveways.
   const middle=mix(A.mouth,B.mouth,.5);middle.roadLevel=A.edge.lv
   return [point(a,true),point(a,false),middle,point(b,false),point(b,true)]
  }
  let shortest=Infinity,path=null
  // Use both ends of the access edge. Forcing its first vertex used to
  // send cars past a door and immediately back along the very same edge.
  for(const start of [A.edge.a,A.edge.b])for(const end of [B.edge.a,B.edge.b]){
   const nodes=roadRoute(d._roadAdj,start,end)
   if(!nodes)continue
   const out=join(d,a,b,nodes)
   if(!out||out.length<5)continue
   let cost=0
   for(let j=2;j<out.length-1;j++)cost+=out[j-1].distanceTo(out[j])
   if(cost<shortest){shortest=cost;path=out}
  }
  return path
 }
 function join(d,a,b,nodes){
  const out=a?[point(a,true),point(a,false)]:[]
  for(const node of nodes){
   const v=d.roadCenters.get(node)||node
   if(out.length&&v.distanceToSquared(out.at(-1))<.000025)continue
   out.push(v)
  }
  if(b)out.push(point(b,false),point(b,true))
  for(let i=1;i<out.length-1;i++){
   const v=out[i]
   if(v.drive)continue
   const a=v.clone().sub(out[i-1]),b=out[i+1].clone().sub(v)
   if(a.dot(b)<-.947*Math.sqrt(a.lengthSq()*b.lengthSq())||Math.min(a.lengthSq(),b.lengthSq())<1e-6){
    out.splice(i,1);i=Math.max(0,i-2)
   }
  }
  if(out.length<3)return null
  // Keep the actual corner control node for signs, no duplicated fillet or
  // logical (pre-merge) coordinates in the steering distance table.
  return out
 }

 function build(d,root){
  const sites=d.carGates||[]
  d.parkingDoors=null
  if(!sites.length)return
  for(const g of sites){
   const {axis,entrance,curb,depth,h,lot,index}=g,k=lot.k
   const base=surface(entrance,StreetGrade.road+.002),p=group(root,base.x,base.y,base.z)
   p.rotation.y=Math.atan2(-axis.x,-axis.z)
   const box=(color,x,y,z,sx,sy,sz)=>shape(p,color,x,y,z,sx,sy,sz)
   const palette=k===1?['#a06448','#365463','#7c8d52']:k===2||k===19?['#78533d','#77513b','#535c4d']:
    k===7||k===8||k===13?['#447d83','#5b8089','#48657a']:k===12||k>=20&&k<=24?['#bd792d','#425369','#3b5861']:['#476270','#485766','#384c61']
   const region=cafeStyle(d.c),privateBay=!g.shared&&(k===1||k===2)
   const salt=(index+d.c.r*7)%7
   const tileRoof=['#914830','#685055','#384957','#52665e','#94412c','#455277','#725142'][salt]
   const edge=privateBay?tileRoof:palette[region]
   const stone=privateBay?['#f3e2c5','#facfa4','#fff1d8'][region]:'#e4dac1'
   const w=.416,roof=.276
   const span=curb-h,walk=g.walk-h,lip=streetPalette[d.cityStyle].walk
   // Flush apron. Keep the same pavement and coursing across the driveway.
   box('#aaa396',0,.0001,(span-walk-depth)*.5,w+.018,.007,span-walk+depth)
   box(lip,0,.0004,span-walk*.5,w+.014,.008,walk+.004)
   for(const i of [-1,0,1])box('#a3917e',i*.108,.0059,span-walk*.5,.003,.002,walk-.006)
   const twin=privateBay||salt<3
   for(const side of [-1,1]){
    box('#e7dbbf',side*(w*.5-.012),.007,span*.5,.02,.005,span)
    box(stone,side*(w*.5-.021),roof*.5,-depth*.5,.042,roof,depth)
    box(edge,side*(w*.5-.022),privateBay?.026:.037,.006,.045,privateBay?.052:.074,.022)
    if(!privateBay)box('#f0c272',side*(w*.5-.022),.068,.021,.03,.032,.009)
    box('#363e47',side*(w*.5-.046),roof*.5,-depth*.535,.009,roof-.012,depth*.92)
   }
   box('#192633',0,.011,-depth*.48,w-.087,.01,depth)
   box('#111c26',0,roof*.5,-depth+.009,w-.038,roof,.024)
   // Rear elevations face neighbouring gardens and classrooms. Keep
   // the dark reveal inside and finish the dry side like the main lot.
   const rear=-depth-.008,metal=privateBay?'#785241':'#485965'
   box(stone,0,roof*.51,rear,w-.011,roof*.956,.012)
   box(metal,0,.028,rear-.008,w,.039,.011)
   box(edge,-.143,.135,rear-.012,.014,.226,.013)
   const glass=privateBay?'#79a5b1':'#344758'
   box(metal,.018,.164,rear-.009,.225,.089,.011)
   box(glass,.018,.164,rear-.015,.205,.072,.009)
   if(privateBay){
    box('#fbe3b6',.018,.162,rear-.021,.009,.078,.008)
    box('#fbe3b6',.018,.164,rear-.022,.205,.009,.007)
    box('#a36949',.018,.116,rear-.016,.238,.012,.025)
   }else{
    for(let j=-1;j<=1;j++)box('#91a09e',.018,.166+j*.023,rear-.023,.205,.008,.009)
   }
   for(const side of [-1,1]){
    const x=w*.5*side
    box(metal,x,.025,-depth*.5,.012,.034,depth)
    box(edge,x,.167,-depth*.559,.011,.066,depth*.54)
    for(const k of [-1,1])box('#8bb1b7',x+side*.006,.169,-depth*(.559+.122*k),.011,.045,depth*.213)
   }
   box(edge,0,roof,-.5*depth+.005,w+.037,.038,depth+.05)
   box(lamp,0,roof-.024,-.021,.194,.011,.012)
   if(privateBay){
    if(k===2||salt!==1){
     box(stone,0,roof+.026,-depth*.5,w,.01,depth)
     for(const side of [-1,1]){
      box(edge,side*(w*.25+.007),roof+.064,-depth*.5,w*.5+.053,.024,depth+.076).rotation.z=-side*.382
      box('#f3dfb7',side*(w*.25+.005),roof+.052,.035,w*.5+.052,.02,.016).rotation.z=-side*.382
     }
     box('#383e41',0,roof+.109,-depth*.5,.023,.023,depth+.082)
     for(const z of [.003,-depth-.004]){
      box(stone,0,roof+.038,z,w*.59,.039,.019)
      box(stone,0,roof+.065,z,w*.29,.023,.017)
     }
     box(metal,0,roof+.043,.017,.07,.034,.016)
    }else{
     box('#6f8650',0,roof+.035,-depth*.50,w,.034,depth)
     for(let j=-2;j<=2;j++)for(const off of [.15,.43,.72]){
      const z=-depth*(off+(j%2?.07:0))
      shape(p,j%2?'#668e44':'#8caa53',j*.074,roof+.061,z,.061,.046,.077,oakLeaves)
      if(j&1)shape(p,'#fff1b8',j*.074,roof+.105,z,.015,.019,.016,sphere)
     }
    }
    // Private bays use timber doors and one porch light instead of a parking sign.
    box('#3d4a4b',-.17,roof-.051,.024,.026,.068,.031)
    box(lamp2,-.17,roof-.052,.036,.019,.038,.02)
   }else{
    box('#d5d4c6',0,roof+.024,-.5*depth,w+.004,.012,depth+.002)
    const x=g.side<0?-.141:.141
    box('#255881',x,roof+.035,.027,.085,.094,.023)
    box('#fbf3d5',x-.016,roof+.034,.041,.009,.061,.007)
    for(const y of [.036,.062])box('#fbf3d5',x,roof+y,.041,.033,.009,.007)
    box('#fbf3d5',x+.016,roof+.049,.041,.009,.034,.007)
    if([10,12,15,17,20,21,22,23,24,26,28,29].includes(k)){
     box('#91999a',0,roof+.051,-depth*.63,.22,.05,.116)
     for(let j=-2;j<=2;j++)box('#414e52',j*.035,roof+.079,-depth*.63,.016,.008,.093)
    }else if(!twin){
     // Solar carport with a sloping blue-black glass canopy.
     for(const s of [-1,1]){
       const panel=group(p,s*.094,roof+.065,-depth*.5)
       panel.rotation.x=.136
       shape(panel,'#284663',0,0,0,.176,.024,depth*.8)
       shape(panel,'#557493',0,.0135,0,.004,.004,depth*.78)
       for(const end of [-1,1])shape(panel,'#5a7286',0,.0135,end*depth*.132,.172,.004,.004)
      }
     box(edge,0,roof+.058,-depth*.86,.347,.064,.021)
    }else{
     const z=-depth*(twin?.77:.58)
     box('#976c4d',0,roof+.044,z,.364,.038,.096)
     for(let j=-2;j<=2;j++)shape(p,j%2?'#659347':'#98ae4c',j*.068,roof+.08,z,.056,j?.052:.067,.063,oakLeaves)
     for(const j of [-1,1])shape(p,salt%2?'#f58465':'#fff1cc',j*.093,roof+.117,z+.018,.019,.024,.018,sphere)
    }
   }
   g.slat=privateBay?['#975d37','#69432f','#3f594d','#624a39','#505e66','#905535','#96563a'][salt]:twin?'#4a5a66':'#47636a'
   g.tint=privateBay?'#dfb785':'#94b3bd'
   g.open=0;g.roof=roof;g.width=w;g.origin=base;g.rotation=p.rotation.y
  }
 }
 function shutters(d,root){
  if(!d.carGates?.length)return
  const n=d.carGates.length
  // One batch per city. The slats roll up before the car reaches the sill.
  const m=d.parkingDoors=new T.InstancedMesh(cube,cityMaterial,6*n)
  root.add(m)
  const tint=new T.Color()
  for(let i=0;i<n;i++)for(let j=0;j<6;j++)m.setColorAt(i*6+j,tint.set([d.carGates[i].slat,d.carGates[i].tint,'#27323a','#333638','#333638','#333638'][j]))
  m.frustumCulled=false
  update(d,0,true)
 }
 const doorMatrix=new T.Matrix4(),doorSize=new T.Vector3(),doorQuat=new T.Quaternion()
 function update(d,dt,init=false){
  if(!d.parkingDoors)return
  const m=d.parkingDoors
  const live=!init&&StreetPlay.state
  const visitor=live?.d===d&&live.ready?(live.driving?live.car:live.player):null
  for(let i=0;i<d.carGates.length;i++){
   const g=d.carGates[i]
   // A released arrival can still own this frame's traffic reservation.
   // Do not pulse the door back open after the parking hand-off.
   const owner=drivewayUse.get(g.lot)?.v
   const used=owner?(owner.pose&&owner):exitQueue.get(g.lot)
   // Keep the shutter raised while the player is on the apron or
   // already inside. Measure in the bay's axes, not a circle through walls.
   let near=false
   if(visitor){
    const x=visitor.x-g.origin.x,z=visitor.z-g.origin.z,u=x*g.axis.x+z*g.axis.z
    near=u>=-(live.driving?.58:.176)&&u<g.depth+.021&&Math.abs(x*g.axis.z-z*g.axis.x)<g.width*.5
   }
   if(!init&&!used&&!g.open&&!near)continue
   const parked=!near&&used?.indoor?.gate===g?used.indoor:null
   const f=parked?1-smooth(1.08,2.12,simTime-parked.since):
    init?+!!used:Math.max(0,Math.min(1,g.open+(used||near?3.65:-1.58)*dt))
   if(!init&&g.open===f)continue
   g.open=f
   const h=(g.roof-.037)*(1-f)+.003
   for(let j=0;j<6;j++){
    const high=j===0?h:j<3?Math.min(h*.23,.013):.0025
    const base=g.origin.clone().addScaledVector(g.axis,j===0?.033:j===1?.019:.024)
    base.y+=g.roof-.026-h+(j===0?h*.5:j===1?h*.76:j===2?.007:h*(j-2)*.209)
    doorMatrix.compose(base,doorQuat.setFromAxisAngle(up,g.rotation),doorSize.set(j===1?.206:.333,high,j===0?.014:.008))
    m.setMatrixAt(i*6+j,doorMatrix)
   }
   m.instanceMatrix.needsUpdate=true
  }
 }
 // A bumper stops a little way behind the shutter. The navigation
 // endpoint is common to all cars, the final wheel positions are not.
 function aperture(m,s,mid,length=.29){
  const from=s<m.totalLen*.5,gap=from?s:m.totalLen-s
  if(gap>.625)return
  const g=(from?m.pts[0]:m.pts.at(-1))?.portal
  if(!g?.depth)return
  const stop=Math.min(.316,.074+length*.5)
  const offset=(.316-stop)*(1-smooth(0,.266,gap))
  mid.x-=g.axis.x*offset;mid.z-=g.axis.z*offset
  const mouth=(mid.x-g.entrance.x)*g.axis.x+(mid.z-g.entrance.z)*g.axis.z
  return {garage:g,mouth,sill:from?-1:1,back:g.depth-.019}
 }
 // Retain the actual vehicle and its driveway reservation for one beat
 // inside the bay, then for the entire roll-down. A paused clock holds both.
 function park(v){
  const gate=v.pose?.garage
  if(!gate||v.pose.sill!==1){v.indoor=null;return false}
  if(v.indoor?.gate!==gate)v.indoor={gate,since:simTime}
  v.speed=0;v.stuck=0;v.reverseLeft=0;v.braking=true
  if(simTime-v.indoor.since<2.18)return true
  v.indoor=null
  return false
 }
 // The vehicle and its shadow now fit inside every bay. Only the
 // steering angle needs a per-vehicle attribute.
 function steering(meshes){
  const travel=new T.InstancedBufferAttribute(new Float32Array(meshes[0].instanceMatrix.count*2),2).setUsage(T.DynamicDrawUsage)
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  function shader(code){
   code.vertexShader=`attribute vec2 wheelAngle;
    attribute vec3 wheelHub;
    mat2 spin(){
     float a=wheelAngle.y/wheelHub.z;
     float c=cos(a),s=sin(a);
     return mat2(c,s,-s,c);
    }
    mat2 steering(){
     float a=wheelAngle.x;
     float turn=atan(sin(a),cos(a)-.5*wheelHub.x/max(.06,wheelHub.y)*sin(a));
     float c=cos(turn),s=sin(turn);
     return mat2(c,-s,s,c);
    }
   `+code.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    if(wheelHub.z>0.)objectNormal.yz=spin()*objectNormal.yz;
    if(wheelHub.y>0.)objectNormal.xz=steering()*objectNormal.xz;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    if(wheelHub.z>0.)transformed.yz=wheelHub.zy+spin()*(transformed.yz-wheelHub.zy);
    if(wheelHub.y>0.)transformed.xz=wheelHub.xy+steering()*(transformed.xz-wheelHub.xy);`)
  }
  depth.onBeforeCompile=shader
  for(const m of meshes){
   m.geometry.setAttribute('wheelAngle',travel)
   m.material.onBeforeCompile=shader;m.customDepthMaterial=depth;StreetLamps.lit(SurfaceKit.coach(m.material))
  }
  return travel
 }
 function forecourt(d,a,b,front){
  const anchor=lotRoadAnchor(d,b,d._roadAdj)
  if(!anchor?.edge||!b.frontA||!b.frontB)return null
  const [u,w]=anchor.edge
  const mouth=front||mix(b.frontA,b.frontB,.5)
  const edge={a:u,b:w,lv:d._streets[E.link(u.num,w.num)]}
  return route(d,a,{carGate:{edge,mouth,stall:b._spot||b.v}})
 }
 function feederRoute(d,a,nodes){
  if(!a?.carGate)return null
  return join(d,a,null,nodes)
 }
 // A small settlement can have just one shared depot. A delivery
 // round must find a real block on which to turn around. Never create
 // a second drive on a footpath or turn back on the same segment.
 function circuit(d,lot){
  if(!lot?.carGate)return null
  const {a,b}=lot.carGate.edge
  const side=new Map(d._roadAdj)
  if(!side.has(a)||!side.has(b))return null
  side.set(a,side.get(a).filter(([n])=>n!==b))
  side.set(b,side.get(b).filter(([n])=>n!==a))
  const nodes=roadRoute(side,a,b)
  if(nodes?.length>=3)return busRoute(d,lot,lot,nodes)
  // On a cul-de-sac, take the shortest stem to a block and return
  // on the other lane. A BFS cross edge closes a simple circuit.
  const queue=[a,b],parent=new Map([[a,null],[b,null]])
  const back=n=>{const out=[];for(;n;n=parent.get(n))out.push(n);return out}
  for(const v of queue)for(const [u] of side.get(v)||[]){
   if(!parent.has(u)){parent.set(u,v);queue.push(u);continue}
   if(u===parent.get(v)||v===parent.get(u)||u===v)continue
   const path=back(v).reverse().concat(back(u))
   if(path.length>=4)return busRoute(d,lot,lot,path)
  }
  return null
 }
 function busRoute(d,a,b,nodes){
  if(!a?.carGate||!b?.carGate)return null
  const A=a.carGate.edge,B=b.carGate.edge
  if(![A.a,A.b].includes(nodes[0])||![B.a,B.b].includes(nodes.at(-1)))return null
  return join(d,a,b,nodes)
 }
 return {plan,ambulanceRamp,route,host,point,join,build,shutters,update,park,aperture,steering,forecourt,feederRoute,busRoute,circuit}
})()
