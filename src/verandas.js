// Fronts share the underlying doors and windows. Keep overhangs and
// balconies above head height and mount planters outside the glass.
const Verandas=(()=>{
 function hip(){
  const a=[-1,0,-1],b=[1,0,-1],c=[1,0,1],d=[-1,0,1],l=[-.32,1,0],r=[.32,1,0]
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([a,l,r,a,r,b,b,r,c,c,r,l,c,l,d,d,l,a].flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:18},(_,i)=>[g.attributes.position.getX(i)*.5+.5,g.attributes.position.getZ(i)*.5+.5]).flat(),2))
  g.computeVertexNormals()
  return g
 }
 const roof=hip(),foams=['#f9f5de','#fff2ca','#e9eede'],blues=['#197778','#0f6684','#177872'],timber='#a4643b'
 function coastalRoof(p,tile,v,tone){
  const b=(...a)=>shape(p,...a),sill=blues[v],cream=foams[v]
  // The deep eave shades the front walk. A second clerestory separates
  // fishing cottages from the single-ridge and slatted holiday houses.
  b(cream,0,.846,-.111,1.775,.061,1.581)
  b(sill,0,.812,.681,1.792,.045,.05)
  const rise=.238+.052*(tone%3)
  b(tile,0,.868,-.11,.92,rise,.821,roof)
  b(sill,0,.865,-.11,1.846,.025,1.645)
  for(let sign of [-1,1]){
   b(cream,sign*.886,.836,-.11,.053,.085,1.604)
   for(let j=0;j<6;j++)b(timber,sign*.812,.79,-.76+.269*j,.22,.038,.043)
   for(let j=0;j<3;j++)b(cream,sign*.757,.663,-.534+.352*j,.128,.032,.333).rotation.z=-sign*.174
  }
  if(tone===1||tone===3){
   b(sill,0,.837+rise,-.111,.762,.092,.37)
   for(let j=0;j<3;j++)b(cream,0,.853+rise+j*.023,-.11,.777,.012,.39)
   b(cream,0,.928+rise,-.11,.826,.038,.453)
   b(tile,0,.946+rise,-.11,.428,.102,.245,roof)
   b(sill,0,1.047+rise,-.11,.324,.031,.048)
  }else b(cream,0,.865+rise,-.11,.695,.046,.056)
 }
 function gardenPalm(p,x,z,h,phase){
  if(p.safeTree&&!p.safeTree(p,x,z,h*.57))return
  const g=group(p,x,.048,z)
  g.rotation.y=phase
  const side=Math.sign(x),c='#83503a'
  for(let j=0;j<3;j++){
   const r=(.031-.005*j)*h
   shape(g,j%2?'#af7450':c,j*.035*side,h*(.15+j*.285),0,r,.317*h,r,cyl).rotation.z=-.12*side
   shape(g,'#61412d',(.016+j*.035)*side,(j+1)*.285*h,0,r*1.13,.017*h,r*1.13,cyl)
  }
  shape(g,'#805a35',.087*side,.842*h,0,.069,.083,.067,sphere)
  shape(g,'#ffffff',.087*side,.872*h,0,.371*h,.483*h,.42*h,gardenShape('palm'))
  shape(g,'#ffffff',0,0,.004,.118,.195,.118,gardenShape('canna'))
 }
 function vine(p,x,y,z,r,kind){
  const patch=shape(p,'#ffffff',x,y,z,r,r*.932,r,gardenShape(kind))
  patch.rotation.y=x*23
 }
 function furnish(tile,p,k,l,i){
  if(k===1&&!p.finish.coast&&!p.snow){
   const kind=['lavender','rudbeckia','fern'][i%3]
   for(const a of [-1,1])vine(p,a*.799,.051,-.59,.098,kind)
  }
  if(k===1&&p.snow){
   // Wreath above the entry and a pair of painted snow skis.
   const c=['#b54232','#375b69','#356453'][i%3]
   if(i%3!==1)for(let j=0;j<2;j++){
    const ski=group(p,-.733-j*.054,.067,.427)
    ski.rotation.z=-.172+j*.118;ski.rotation.x=.126
    shape(ski,c,0,.168,0,.031,.356,.015)
    shape(ski,'#f2d8a4',0,.318,.009,.031,.032,.005)
    shape(ski,'#242f31',0,.155,.014,.032,.081,.025)
    shape(ski,c,0,.354,.01,.016,.024,.013,sphere)
   }
   for(let j=0;j<13;j++){
    const a=j*2*Math.PI/13
    shape(p,j%3?'#235747':'#528051',.066*Math.cos(a),.715+.068*Math.sin(a),.449,.023,.026,.022,sphere)
    if(j%3===0)shape(p,'#d6372d',.066*Math.cos(a),.715+.068*Math.sin(a),.47,.011,.012,.011,sphere)
   }
   return
  }
  if(!p.finish.coast)return
  const v=(tile.c.r+i)%3,c=blues[v],cream=foams[v],b=(...a)=>shape(p,...a)
  if(k===1){
   tile.verandas++
   for(const s of [-1,1]){
    // Louvered shutters, tied blinds and alternating canvas awnings.
    const x=s*.449
    if((i+s)%3){
     for(const a of [-1,1]){
      b(c,x+a*.224,.463,.465,.068,.343,.028)
      for(let j=0;j<6;j++)b(cream,x+a*.224,.342+.047*j,.483,.062,.013,.017).rotation.x=.167
     }
    }
    const w=.48/7,awning=[c,'#c97540','#cc6454'][v]
    for(let j=0;j<7;j++){
     const tint=j%2?cream:awning
     b(tint,x+(j-3)*w,.683,.542,w+.001,.024,.214).rotation.x=.217
     b(tint,x+(j-3)*w,.638,.644,w,.042,.016)
    }
    b(timber,x,.692,.451,.492,.043,.044)
    const z=s===1?-.548:.15
    b(c,s*.79,.223,z,.135,.087,.361)
    for(let a=-1;a<=1;a++)vine(p,s*.789,.262,z+a*.107,.073,a?'rudbeckia':'canna')
   }
  }else if(k===5||k===11||k===9){
   // Salt-resistant painted end caps. Deep cooling shades run along
   // the side elevations so the working shopfront remains unobstructed.
   const w=k===5?.77:k===9?.768:(p.trimPlan?.w||.72)
   for(let s of [-1,1]){
    const h=k===9?.611:.669,x=s*(Math.min(w,.811)+.057)
    for(let j=0;j<10;j++){
     const z=j*.103-.62
     b(j%2?cream:c,x,h,z,.252,.031,.104).rotation.z=-s*.176
     b(j%2?cream:c,x+s*.119,h-.033,z,.018,.054,.104)
    }
    for(const z of [-.605,.287])b(timber,x,h-.072,z,.241,.028,.032).rotation.z=s*.694
   }
  }
 }
 return {coastalRoof,gardenPalm,furnish}
})()
