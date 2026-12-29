// Geometry is shared between a whole street and the hills. All segments are
// in units of tree height. Roots, side forks and bark share the stem's LOD.
const Botany=(()=>{
 const small=typeof navigator!=='undefined'&&navigator.maxTouchPoints>0
 function bole(){
  const xyz=[],uv=[],idx=[]
  function tube(nodes,n){
   let bottom=xyz.length/3
   for(const [j,[x,y,z,r,flare=0]] of nodes.entries()){
    for(let i=0;i<n;i++){
     const a=i*Math.PI*2/n,t=r*(1+.081*Math.sin(3*a+.25*j))+flare*(i%2?.22:1)
     xyz.push(x+t*Math.cos(a),y,z+t*Math.sin(a));uv.push(i/n,y)
     if(j){
      const a=bottom+i,b=bottom+(i+1)%n
      idx.push(a-n,a,b,b,b-n,a-n)
     }
    }
    bottom+=n
   }
  }
  tube([[0,-.086,0,.032,.016],[0,.004,0,.031,.047],[.001,.074,.002,.029,.006],[-.004,.227,.008,.024],[.009,.402,-.004,.019],[.045,.684,.005,.009]],small?6:8)
  for(let i=0;i<(small?2:3);i++){
   const a=i*2.4+.25,x=Math.cos(a),z=Math.sin(a)
   tube([[0,.28+i*.041,0,.016],[.061*x,.415+i*.029,.061*z,.012],[.165*x,.541+i*.023,.165*z,.005]],4)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals();g.userData.bole=true;return g
 }
 // Hash by district-space metres. During construction this holds every
 // potential stem, so fallen timber can't overlap a tree planted later.
 function floorPlan(d){
  const bins=new Map(),key=(x,z)=>Math.floor(x)*65536+Math.floor(z)
  function note(x,z,r){
   const k=key(x,z)
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push({x,z,r})
  }
  function clear(x,z,r){
   const pad=r+.1
   for(let i=Math.floor(x-pad);i<=x+pad;i++)for(let j=Math.floor(z-pad);j<=z+pad;j++){
    const ls=bins.get(i*65536+j)
    if(ls)for(const a of ls)if((a.x-x)**2+(a.z-z)**2<(a.r+r)**2)return false
   }
   return true
  }
  for(const [x,y,z,h] of d.pines)note(x,z,h*.056)
  return {clear,note}
 }
 function collides(logs,x,z,r){
  for(const o of logs){
   const dx=x-o.x,dz=z-o.z
   if(dx*dx+dz*dz<(o.r+r)**2&&((dx*o.cs-dz*o.sn)/(o.r+r))**2+((dz*o.cs+dx*o.sn)/(o.short+r))**2<1)return true
  }
  return false
 }
 function ellipse(x,z,r,short,a){return {x,z,r,short,sn:Math.sin(a),cs:Math.cos(a)}}
 // Project a scaled, rotated rock onto the ground. A planted stone can
 // inherit a second non-uniform scale from a garden or fallen trunk.
 function rockFoot(matrix){
  const e=matrix.elements
  const a=e[0]*e[0]+e[8]*e[8],b=e[0]*e[2]+e[8]*e[10],c=e[2]*e[2]+e[10]*e[10]
  const gap=Math.hypot(a-c,2*b)
  const o=ellipse(e[12],e[14],.927*Math.sqrt((a+c+gap)*.5),
   .924*Math.sqrt(Math.max(0,(a+c-gap)*.5)),.5*Math.atan2(-2*b,a-c))
  o.kind='rock'
  return o
 }
 function cultivar(kind,face,mound,leaf,rand,shoots=[]){
  const at=(x,z,a,r,y,w=0)=>[x+r*Math.cos(a)-w*Math.sin(a),y,z+r*Math.sin(a)+w*Math.cos(a)]
  // Arch a blade around its midrib. The tip turns down independently.
  function blade(x,y,z,a,w,h,d,lift,col){
   const b=at(x,z,a,0,y),ridge=at(x,z,a,d*.535,y+h*.59+lift),t=at(x,z,a,d,y+h)
   for(const s of [-1,1]){
    const outer=at(x,z,a,d*.41,y+h*.5+lift*.53,w*s)
    const lip=at(x,z,a,d*.78,y+h*.85+lift*.41,.82*w*s)
    face(b,outer,ridge,col,s<0?.68:.79);face(ridge,outer,lip,col,s<0?.85:1.08);face(lip,t,ridge,col,s<0?1.07:1.26)
   }
  }
  // The crown is made of arching shoots. Each pair of leaves attaches
  // to one stem. Keep the ground visible through the lower branches.
  if(['bush','rose','juniper','spirea','dogwood','sage','oleander'].includes(kind)){
   const pine=kind==='juniper',rose=kind==='rose',spirea=kind==='spirea'
   const desert=kind==='sage'||kind==='oleander',red=kind==='dogwood'
   const leaves=pine?['#174b41','#266452','#408361','#73a76c']:
    desert?['#476541','#69804d','#819d5d','#b6b772']:
    red?['#274d35','#456c38','#718d43','#9eac5c']:
    spirea?['#34551e','#537632','#7e9636','#b3c952']:
    rose?['#194e37','#2e653e','#4e8b44','#7ba54f']:['#23512e','#3f7438','#62963d','#99b948']
   const n=small?7:11,layers=small?3:4
   for(let i=0;i<n;i++){
    const a=i*2.399+.38*rand(),t=(i+rand())/n
    const r=.688*Math.sqrt(1-t)*(.89+.27*rand()),h=(pine?1.39:red?1.17:desert?.93:1.04)*(.37+.72*t+.184*rand())
    const bend=(pine?.041:spirea?.474:.293)*(.5+rand())
    const pt=(u,w=0)=>at(0,0,a,r*u,.019+(h+.045)*u+bend*u*(1-u)*2.37-.052,w)
    for(let j=0;j<layers;j++){
     const v=j/layers,u=(j+1)/layers,b=pt(v),end=pt(u)
     const w=(pine?.018:.014)*(1-.64*v)
     // Socket of the fine leaf spray, in the same space as the stem.
     // Both mesh levels share it, even on a rotated and squashed hedge.
     if(j>0)shoots.push([b[0],b[1],b[2],a,.48+.52*t,1-v*.43])
     face(pt(v,w),pt(v,-w),end,red?'#8d3929':'#684730')
     face(b,pt(u,w*.83),pt(u,-w*.83),red?'#b5532f':'#735535')
     for(const s of [-1,1]){
      const az=a+s*(.51+1.08*rand())+.13*j
      const [x,y,z]=pt(v+(s>0?.71:.94)/layers)
      const span=(.249+.099*rand())*(1.06-.193*u)
      const tone=leaves[Math.min(3,Math.floor(.54+t*1.49+u*1.42+.51*(rand()-.5)))]
      if(pine){
       for(let needle=-1;needle<=1;needle++)leaf(x,y,z,az+.38*needle,.043,.104+.147*rand(),span,tone)
      }else{
       const width=span*(desert?.208:red?.369:.339)
       blade(x,y,z,az,width,(.26+.54*u)*span-bend*.463,span,.056+.079*rand(),tone)
      }
     }
    }
    const [x,y,z]=pt(1)
    if(rose&&i%3!==0||kind==='oleander'&&i%2||spirea&&i%2===0){
     const count=spirea?4:1
     for(let k=0;k<count;k++){
      const [u,b,v]=at(x,z,a+k*2.4,spirea?.093:0,y+k*.018)
      if(spirea)face([x,y-.006,z],[u,b-.027,v],[u+.008,b-.018,v+.006],'#729442')
      for(let j=0;j<5;j++){
       const az=j*1.257+a,r=spirea?.065:.119
       const tone=rose?(i%2?'#ed5768':'#ffadb1'):spirea?'#fff2d6':'#ff967f'
       const end=at(u,v,az,r,b+.29*r)
       const left=at(u,v,az,.697*r,b+.496*r,r*.478),right=at(u,v,az,.697*r,b+.496*r,-r*.478)
       face([u,b-.027,v],left,right,tone,.849);face(left,end,right,tone,1.19)
      }
      if(!spirea)mound(u,b-.018,v,.042,.07,rose?'#ffb23e':'#f8d458')
     }
    }else if(red&&i%2===0){
     for(let j=0;j<4;j++){
      const [u,b,v]=at(x,z,a+j*2.399,.056,y-.044+j*.013)
      face([x,y-.006,z],[u,b+.02,v],[u+.012,b+.02,v+.003],'#92492a')
      mound(u,b,v,.039,.078,j%2?'#cd3f25':'#f46434')
     }
    }else blade(x,y,z,a,.085,.124+.076*rand(),.189,.062,leaves[2+(i%2)])
   }
  }else if(kind==='woodruff'){
   // Ground cover is one instanced rosette per cluster. Pigment is local
   // to each patch, with bright ridges and darker folded undersides.
   for(let i=0;i<(small?8:13);i++){
    const a=i*2.4+.23*rand(),k=rand(),h=.34+.612*k
    blade(0,-.056,0,a,.146+.059*rand(),h,.95-.43*k,.256,'#ffffff')
   }
  }else if(kind==='wildflower'){
   for(let i=0;i<(small?3:4);i++){
    const a=2.4*i+.36*rand(),h=.84+.357*rand(),r=.23+.37*rand()
    const tip=at(0,0,a,r,h)
    face([0,-.025,0],at(0,0,a,r,h,.019),at(0,0,a,r,h,-.019),'#647234')
    for(let j=0;j<5;j++){
     const b=a+1.257*j,d=.186+.053*rand()
     const end=at(tip[0],tip[2],b,d,h+.084)
     const l=at(tip[0],tip[2],b,d*.61,h+.037,.087),w=at(tip[0],tip[2],b,d*.61,h+.037,-.087)
     face(tip,l,w,'#ffead0');face(w,l,end,'#ffffff',1.44)
    }
   }
  }else if(kind==='grass'||kind==='sedge'){
   const sedge=kind==='sedge',n=small?17:29
   for(let i=0;i<n;i++){
    const a=i*2.4,t=Math.sqrt(rand()),k=rand()
    const [x,y,z]=at(0,0,a,(sedge?.23:.52)*t,-.039)
    const h=(sedge?1.22:.94)*(.84+.39*k-.47*t),span=(sedge?.6:.393)*(.33+.65*t)
    const tone=sedge?(i%3?'#718733':'#a7ad57'):['#527733','#779334','#92a547','#b4b85d'][i%4]
    const w=.016+.023*k,b=at(x,z,a,.37*span,.672*h,w),c=at(x,z,a,.37*span,.672*h,-w)
    face(at(x,z,a,0,y,w),at(x,z,a,0,y,-w),b,tone,.586)
    face(at(x,z,a,0,y,-w),c,b,tone,.826)
    face(b,c,at(x,z,a,span,h),tone,1.216)
    if(sedge&&i%6===1){
     const [u,b,v]=at(x,z,a,span,h)
     leaf(u,b-.015,v,a,.035,.22,.046,'#b58936')
    }
   }
  }else if(kind==='heliconia'||kind==='canna'){
   const high=kind==='heliconia',n=small?9:13
   for(let j=0;j<n;j++){
    const t=j/n,a=2.4*j+.14*rand(),d=.94-.55*t+.11*rand(),h=.16+t*(high?1.23:.77)
    blade(0,-.04,0,a,.116+.038*rand(),h,d,.23,['#236940','#468d41','#6ca643','#9ebf4a'][Math.floor(t*4)])
   }
   for(let j=0;j<3;j++){
    const a=j*2.4,h=(high?1.04:.82)+.28*rand(),[x,y,z]=at(0,0,a,.41,h)
    leaf(0,-.01,0,a,.023,h,.41,'#457139')
    for(let i=0;i<5;i++){
     const u=a+Math.PI*i,col=i===4?'#ffe46b':i%2?'#fd7737':'#e43724'
     leaf(x,y+.051*i-.08,z,u,.053,.135,.17-.017*i,col)
    }
   }
  }else if(kind==='rowan'||kind==='juniperSnow'){
   const berry=kind==='rowan'
   for(let j=0;j<(small?6:9);j++){
    const a=j*2.4,r=.43+.21*rand(),[x,y,z]=at(0,0,a,r,.19+.38*rand())
    leaf(0,-.03,0,a,.036,y+.06,r,'#714438')
    for(let i=0;i<4;i++)leaf(x*.52,y*.42,z*.52,a+(i-1.5)*.63,.118,.33*rand()+.11,.38,i%2?'#285546':'#3b7461')
    mound(x*.8,y-.088,z*.8,.31,.283,'#31584a')
    mound(x*.8,y+.074,z*.8,.302,.185,'#e0edff')
    if(berry&&j%2===0)for(let k=0;k<4;k++){
     const [u,v,w]=at(x,z,a+.78*k-.77,.208,y+.047*k-.11)
     mound(u,v,w,.067,.126,k<2?'#c72624':'#ef553c')
    }
   }
  }else if(kind==='lavender'||kind==='rudbeckia'){
   const purple=kind==='lavender'
   for(let j=0;j<(small?10:16);j++){
    const a=j*2.4
    blade(.0,-.03,.0,a,.081,.18+.34*rand(),.49+.44*rand(),.17,j%3?'#528539':'#7da24a')
   }
   for(let j=0;j<(purple?7:4);j++){
    const a=j*2.4,r=.6*rand(),[x,y,z]=at(0,0,a,r,.51+.33*rand())
    leaf(0,0,0,a,.028,y,r,'#4f7c3a')
    if(purple){
     mound(x,y-.055,z,.071,.223,'#8260cf');mound(x,y+.115,z,.049,.118,'#c792fc')
    }else{
     for(let i=0;i<9;i++)blade(x,y,z,i*.698,.067,-.076,.218,.057,i%2?'#ffc53b':'#f99a21')
     mound(x,y-.02,z,.089,.121,'#643320')
    }
   }
  }else return false
  return true
 }
 return {bole:bole(),floorPlan,ellipse,rockFoot,collides,cultivar}
})()
