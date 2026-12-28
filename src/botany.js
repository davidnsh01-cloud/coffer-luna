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
 function cultivar(kind,face,mound,leaf,rand){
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
  if(kind==='heliconia'||kind==='canna'){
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
 return {bole:bole(),floorPlan,ellipse,collides,cultivar}
})()
