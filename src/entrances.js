// Dimensions of anything touched by a resident are in metres. A building can
// have a deep yard, a high shop window or a tall lobby without scaling a hand,
// a door leaf or a riser with it. mx and my convert metres to this drawing.
const StreetEntry=(()=>{
 const brass='#d09a51',edge='#23363d',rubber='#233034'
 function metric(scale){
  const sx=Math.max(.001,scale.x*StreetUnits.metres),sy=Math.max(.001,scale.y*StreetUnits.metres)
  return {sx,sy,mx:1/sx,my:1/sy}
 }
 // Fixed glass above a human-sized opening. The uprights on either side
 // fill the original architectural reveal and the active panels pass in front.
 function surround(d,x,sill,z,span,height,outer,top,c,glazed){
  const {box,add,metric:{mx:X,my:Y}}=d
  const a=span*.5,lintel=sill+height
  outer=Math.max(outer,span+.086*X)
  const glass=(x0,y,w,h)=>{
   if(w<.012*X||h<.012*Y)return
   add('#fff6df',glazed?displayGeo:paneGeo,x0,y,z,w,h,1,0,0,0,glazed?displayMat:windowMat)
  }
  for(const s of [-1,1]){
   const side=(outer-span)*.5,xx=x+s*(a+side*.5)
   if(side>.12*X){
    box(c,x+s*outer/2,sill+height/2,z,.046*X,height,.077*X)
    glass(xx,sill+height/2,side,height)
    box(c,xx,sill+.055*Y,z+.018*X,side,.11*Y,.048*X)
    box(c,xx,sill+1.01*Y,z+.017*X,side,.039*Y,.045*X)
   }else box(c,xx,sill+height/2,z,side,height,.081*X)
   box(c,x+s*(a+.023*X),sill+height/2,z,.047*X,height,.084*X)
  }
  box(c,x,lintel+.043*Y,z,outer+.054*X,.087*Y,.102*X)
  const above=top-lintel-.082*Y
  if(above>.105*Y){
   const y=lintel+.082*Y+above/2
   glass(x,y,outer,above)
   box(c,x,top,z,outer+.056*X,.055*Y,.084*X)
   for(const s of [-1,1])box(c,x+s*outer*.5,y,z,.05*X,above,.078*X)
   if(above>.33*Y)for(const s of [-1,1])box(c,x+s*span*.483,y,z,.032*X,above,.052*X)
  }else if(above>0)box(c,x,top-above*.5,z,outer,above,.07*X)
 }
 function sliding(d,x,y,z,w,h,c,glass=true,opt={}){
  const {k,box,add,motion,threshold,metric:{mx:X,my:Y}}=d
  const clear=k===11?2.20:k===5?2.12:k===9?2.16:k===8?2.10:2.22
  const width=opt.width??(k===11?1.84:k===5?1.62:k===9?1.66:k===7?2.02:1.88)
  const span=Math.max(1.12*X,Math.min(width*X,w-.056*X)),height=clear*Y
  const sill=opt.sill??y+.054*Y,face=opt.face??z+.037
  const centre=.122*X,offset=.087*X,move=span*.46
  const entry={width:span/X,height:clear,grip:1.01,kind:'slide',span,run:move}
  threshold(x,sill,face,opt.depth??.206,opt.priority??7,[0,centre,1.01*Y,offset,0,0,move],entry)
  surround(d,x,sill,face-.092*X,span,height,w,y+h,c,glass)
  box(c,x,sill-.021*Y,face-.023*X,w+.064*X,.042*Y,.18*X)
  box('#a5afad',x,sill+.003*Y,face,span,.006*Y,.052*X)
  // The outer end of a moving leaf remains under the track at full travel.
  const rail=span+2*move+.08*X
  box(c,x,sill+height+.045*Y,face,rail,.096*Y,.112*X)
  for(const q of [-1,1])box(c,x+q*(rail*.5-.085*X),sill+height+.048*Y,face-.018,.062*X,.078*Y,.052)
  for(const s of [-1,1]){
   motion((m,t,j,hour,away,open=0)=>{
    const f=Math.max(smooth(0,1,open),opt.rush?.(j,t,hour)||0)
    return m.makeTranslation(x+s*(span*.25+move*f),sill,face)
   },()=>{
    const w2=span*.5
    add('#fff6df',glass?displayGeo:paneGeo,0,height*.5,0,w2-.034*X,height-.064*Y,1,0,0,0,glass?displayMat:windowMat)
    for(const j of [-1,1])box(c,j*(w2*.5-.019*X),height*.5,0,.038*X,height,.048*X)
    box(c,0,.05*Y,0,w2,.10*Y,.05*X)
    box(c,0,height-.025*Y,0,w2,.05*Y,.05*X)
    box('#e0d5be',0,1.34*Y,.011*X,w2-.06*X,.026*Y,.006*X)
    const gx=s*(centre-span*.25)
    for(const side of [-1,1]){
     box(brass,gx,1.01*Y,side*offset,.034*X,.335*Y,.032*X)
     for(const j of [-1,1])box(brass,gx,(1.01+j*.129)*Y,side*.049*X,.029*X,.029*Y,.075*X)
    }
   },opt.role||'sliding door',true)
  }
 }
 function swing(d,x,sill,z,w,top,c,opts={}){
  const {metric:{mx:X,my:Y},box,add,motion,threshold}=d
  const house=!!opts.house,clear=house?2.075:2.12
  const span=Math.min((house?.955:1.025)*X,Math.max(.84*X,w-.069*X)),height=clear*Y
  const handle=span-.098*X,depth=.086*X,angle=1.48,grip=house?.975:1.00
  const entry={width:span/X,height:clear,grip,kind:'hinge',span}
  const primary=threshold(x,sill,z,opts.depth??.172,opts.priority??0,
    [-span/2,handle,grip*Y,depth,angle],entry)
  if(!house)box('#1b262b',x,sill+height/2,z-.091*X,w,height,.045*X)
  surround(d,x,sill,z-.025*X,span,height,w,top,opts.frame||c,false)
  box('#716a60',x,sill-.024*Y,z,w+.066*X,.048*Y,.221*X)
  motion((m,t,j,hour,away,open=0)=>m.makeRotationY(primary()?angle*Math.max(smooth(0,1,open),opts.rush?.(j,t,hour)||0):0)
    .setPosition(x-span/2,sill,z),()=>{
   const mid=span*.5
   box(c,mid,height*.5,0,span,height-.012*Y,.058*X)
   const gw=span-.243*X
   box(edge,mid,1.5*Y,.033*X,gw+.047*X,.802*Y,.025*X)
   add('#f8e5bf',paneGeo,mid,1.5*Y,.048*X,gw,.755*Y,1,0,0,0,windowMat)
   box(c,mid,1.5*Y,.055*X,gw,.029*Y,.014*X)
   if(house){
    box(c,mid,1.5*Y,.056*X,.03*X,.755*Y,.017*X)
    for(const j of [-1,1])box(opts.frame,mid+j*span*.21,.444*Y,.035*X,span*.345,.52*Y,.014*X)
    box(brass,mid,.838*Y,.039*X,.293*X,.061*Y,.027*X)
    box(edge,mid,.841*Y,.054*X,.25*X,.019*Y,.01*X)
   }
   box(house?brass:'#8a938e',mid,.078*Y,.035*X,span-.056*X,.105*Y,.013*X)
   for(const s of [-1,1]){
    box(brass,handle,grip*Y,s*.049*X,.045*X,.113*Y,.052*X)
    box('#eabb77',handle-.036*X,grip*Y,s*depth,.123*X,.026*Y,.03*X)
   }
  },opts.role||'service entrance',true)
 }

 // A single profile for rendering, footfall and tyre contact. All steps are
 // full-depth masonry, not thin plates attached to the facade. Only the top
 // cap, nosing and inset mat are decorative.
 const approach={
  // finish level in the drawing, clear width (m), landing depth (m)
  1:[.050,1.96,1.05],2:[.052,1.72,.85],4:[.065,3.32,1.31],5:[.058,2.02,.92],
  7:[.067,2.50,1.22],8:[.075,2.35,1.02],9:[.064,2.45,1.07],
  11:[.065,2.32,1.02],13:[.074,2.30,1.05],15:[.09,1.55,1.08],16:[.07,2.58,1.10],
  18:[.067,1.78,1.03],19:[.061,1.89,1.42],25:[.061,2.30,1.22],
  27:[.067,3.02,1.28],29:[.079,1.54,.84]
 }
 // A planted courtyard has a small wooden arch on the route. Its ends
 // are level with the entrance and the walk. The slope is shared by feet.
 function bridge(j){return [0,.08+.081*(1-j*j/25),.261+j*.061]}
 function install(tile,p,site){
  const lot=tile.lots?.[site.index],k=site.model.k,e=site.model.entryPlan
  if(!lot||!p.plotOrigin||!e?.entry)return
  const {sx,sy,mx:X,my:Y}=metric(p.scale)
  const [ground,width,landing]=approach[k]||[.061,1.43,.78]
  // The angled farmhouse and lowland turbine office both land on
  // paving. Use the path slab at the front door, above the soil.
  const deck=e.v===1&&k===2?.076:e.v===1&&k===3?.0665:ground
  const delta=(e.sill-deck)*sy,level=e.sill
  if(delta<.025||k===13&&e.v===0&&e.l>1)return
  let tall=Math.ceil((delta-1e-6)/.171),rise=delta/tall
  const size=Math.max(width,e.entry.width+.15),going=rise>.145?.311:.335
  // Cut the flight into the concourse, so the bottom riser meets the
  // front edge without protruding over the adjacent sidewalk or tracks.
  const depth=k===25?Math.max(landing,(.901-e.z)*sx-(tall-1)*going):landing
  const turn=Math.atan2(e.dx,e.dz)
  const block=group(p,e.x,0,e.z)
  block.rotation.y=turn
  const yaw=turn+p.rotation.y,origin=V(e.x,e.sill,e.z).multiply(p.scale).applyAxisAngle(up,p.rotation.y).add(p.plotOrigin)
  const f=V(Math.sin(yaw),0,Math.cos(yaw))
  const floor=siteLevel(k,p.scale.y),M=StreetUnits.metres
  let reach=depth+going*(tall-1)
  // The last step of a house on a hillside may meet a lower triangle
  // than the centre of the parcel. Share that drop over the flight. A
  // raised walkway has its own datum and must not follow the soil below.
  if(tile.range?.geometry&&floor*M+deck*sy<.04&&rise>.11){
   const ground=groundSampler(tile)
   function heightAt(distance){
    const toe=origin.clone().addScaledVector(f,(distance+.042)/M)
    let y=ground(toe.x,toe.z)
    // Around banks, the finished footpath can bridge a hollow. Only
    // survey its triangles where the underlying soil falls away.
    if((origin.y-y)*M-delta>.013&&tile.pavement?.geometry){
     const sample=tile.approachHeight??=terrainContact({range:tile.range,pavement:tile.pavement,
      channel:tile.channel,lake:tile.lake}).height
     y=sample(toe.x,toe.z,{}).y
    }
    return (origin.y-y)*M
   }
   const height=heightAt(reach),extra=height-delta
   if(extra>.013&&extra<.115&&rise+extra>.166){
    const count=Math.ceil((height-1e-6)/.171)
    if(count>tall){
     tall=count
     reach=depth+going*(tall-1)
     rise=Math.max(delta,Math.min(tall*.171,heightAt(reach)))/tall
    }else rise=height/tall
   }
  }
  const porch=lot.stoop={origin,f,width:size,depth,reach,going,rise,tall,deck,steps:[]}
  const foot=Math.min(deck-.056*Y,(-.031-floor)/p.scale.y)
  const stone=k===1?'#c2ac91':k===11?'#b4a38b':'#aea998'
  function slab(c,x,y,z,w,h,l,carry=false){
   const obj=shape(block,c,x*X,y,z*X,w*X,h,l*X)
   obj.userData[carry?'tread':'entrySkin']=true
   return obj
  }
  for(let i=0;i<tall;i++){
   const a=i?depth+(i-1)*going:-.165,b=depth+i*going
   const y=level-i*rise*Y
   slab(stone,0,(y+foot)/2,(a+b)*.5,size,y-foot,b-a+.002,true)
   // A flush pale front arris with a darker groove below it.
   slab('#dbd0bd',0,y-.015*Y,b-.012,size+.008,.032*Y,.042)
   slab('#847967',0,y-.041*Y,b+.001,size-.025,.012*Y,.006)
   porch.steps.push({from:a,to:b,y:origin.y-i*rise/StreetUnits.metres,bottom:p.plotOrigin.y+foot*p.scale.y})
  }
  if(k===11||k===5||k===9||k===16){
   const w=Math.min(size-.24,1.65)
   slab(rubber,0,level+.004*Y,.464,w,.008*Y,.635)
   for(let j=-3;j<=3;j++)slab('#485052',0,level+.009*Y,.464+j*.085,w-.055,.002*Y,.021)
  }
 }
 function support(p,x,z,blend=false){
  const dx=(x-p.origin.x)*StreetUnits.metres,dz=(z-p.origin.z)*StreetUnits.metres
  const s=dx*p.f.x+dz*p.f.z
  if(Math.abs(dx*p.f.z-dz*p.f.x)>p.width/2||s<-.17||s>p.reach+(blend?.20:0))return null
  const u=(s-p.depth)/p.going
  let idx=Math.min(p.tall,Math.max(0,Math.floor(u)+1))
  if(blend){
   const next=Math.max(0,Math.min(p.tall-1,Math.round(u)))
   idx=next+smooth(-.46,.46,u-next)
  }
  return p.origin.y-idx*p.rise/StreetUnits.metres
 }
 function platformOpening(metric){
  const half=approach[25][1]*.5*metric.mx
  return {left:-.187-half,right:-.187+half,back:.324-.165*metric.mx}
 }
 return {metric,sliding,swing,install,support,bridge,platformOpening}
})()
