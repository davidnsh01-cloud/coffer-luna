// Laminated glass flexes at the lower seal of a hard-hit end of the body.
// Draw in the pane's own UVs. Both the driver's view and the workshop see
// the same fracture. A pristine vehicle owns no overlay or fracture texture.
function vehicleGlass(pane,end){
 let layer,canvas,stamp=''
 function branches(g,x,y,size,salt){
  let seed=salt|0
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const points=[],forks=[]
  const point=(a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r*.86]
  const count=10+Math.floor(6*random())
  for(let i=0;i<count;i++){
   let a=(i+.67*random())*Math.PI*2/count
   const ray=[[x,y]],n=6+Math.floor(9*random())
   for(let j=1;j<=n;j++){
    a+=(random()-.5)*.15
    const r=size*(j/11)**1.48*(1+.14*random())
    const p=point(a,r)
    ray.push(p)
    if(j>2&&j<n&&random()<.24){
     const b=a+Math.sign(random()-.5)*(.39+.51*random())
     const run=size*(.07+.27*random())
     const u=p[0]+Math.cos(b)*run*.54,v=p[1]+Math.sin(b)*run*.54
     forks.push([p,[u,v],[u+Math.cos(b+.22)*run*.48,v+Math.sin(b+.22)*run*.48]])
    }
   }
   points.push(ray)
  }
  // Incomplete angular arcs between neighbouring rays, with more crazing
  // at the centre. Keep the upper field transparent even on repeated hits.
  for(let i=0;i<count;i++)for(let j=1;j<=5;j++){
   if(random()>1-j*.147)continue
   const a=points[i][j],b=points[(i+1)%count][j+(random()>.69?1:0)]
   forks.push([a,[(a[0]+b[0])*.5+(random()-.5)*4,(a[1]+b[1])*.5+(random()-.5)*4],b])
  }
  function etch(lines,weight){
   g.beginPath()
   for(const path of lines){
    g.moveTo(...path[0])
    for(let j=1;j<path.length;j++)g.lineTo(...path[j])
   }
   g.strokeStyle='rgba(14,30,44,.72)';g.lineWidth=weight*2.2;g.stroke()
   g.save();g.translate(.52,-.64)
   g.strokeStyle='rgba(226,247,255,.94)';g.lineWidth=weight;g.stroke()
   g.restore()
  }
  etch(points,1.48);etch(forks,.89)
 }
 return hits=>{
  const blows=hits.filter(h=>h.z*end>770&&Math.abs(h.km)>=53)
   .sort((a,b)=>b.loss-a.loss).slice(0,3)
  const key=blows.length?JSON.stringify(blows):''
  if(key===stamp)return
  stamp=key
  if(!key){
   pane.remove(layer)
   layer.material.map.dispose();layer.material.dispose()
   layer=canvas=null
   return
  }
  if(!layer){
   canvas=document.createElement('canvas')
   canvas.width=960;canvas.height=416
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   const material=new T.MeshBasicMaterial({map,transparent:true,opacity:.88,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,toneMapped:false})
   layer=new T.Mesh(pane.geometry,material)
   layer.name=end>0?'frontFracture':'rearFracture'
   layer.renderOrder=pane.renderOrder+1;pane.add(layer)
  }
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  g.clearRect(0,0,w,h)
  for(const q of blows){
   const ratio=Math.sqrt(q.loss/q.full),k=Math.min(1,(Math.abs(q.km)-50)/71)
   const x=w*(.5+q.x*end*.000418)
   g.globalAlpha=.43+.57*ratio
   branches(g,x,h*(.837-.12*k),(63+145*k)*ratio,q.x*379+q.z*31+q.km*91)
  }
  layer.material.map.needsUpdate=true
 }
}
