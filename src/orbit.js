const isPark=k=>k===6||k===30||k===31
function geology(cells,T){
let V=(x,y,z)=>new T.Vector3(x,y,z),plates=[]
for(let i=0;i<31;i++){
let y=1-2*(i+.5)/31,q=Math.sqrt(1-y*y),a=i*2.39996
plates.push({n:V(q*Math.sin(a),y,q*Math.cos(a)),motion:V(Math.sin(i*71),Math.cos(i*51),Math.cos(i*39)).normalize()})}
for(let c of cells){
let {x,y,z}=c.v,p=V(x+.027*Math.sin(y*25+z*8),y+.025*Math.cos(z*32-x*6),z+.028*Math.cos(x*20+y*14)).normalize()
let a,b,max=-2,next=-2
for(let plate of plates){let d=p.dot(plate.n);if(d>max){b=a;next=max;max=d;a=plate}else if(d>next){b=plate;next=d}}
let stress=Math.max(0,Math.min(1,.5+.55*a.motion.clone().sub(b.motion).dot(b.n.clone().sub(a.n).normalize())))
let seam=Math.exp(-Math.pow((max-next)/.043,2)),ridge=seam*(.32+.68*stress)
let coast=c.near.some(n=>n.r<0),h=Math.max(0,c.h),rough=.72+.19*Math.cos(x*133-y*59)+.09*Math.sin(z*157)
c.massif=c.r<0?0:Math.min(1,(.14*h+ridge*.99)*rough*(coast?.44:1))
c.snow=c.massif>.68||Math.abs(y)>.87
c.high=c.massif>.38
c.relief=c.r<0?0:.22*h+c.massif*1.1
c.flow=1}
for(let c of cells.slice().sort((a,b)=>b.relief-a.relief)){
if(c.r<0)continue
let low=c.near.reduce((a,b)=>a.relief<b.relief?a:b)
if(low.relief<c.relief){low.flow+=c.flow;c.down=low}}
for(let c of cells)c.relief*=1-Math.min(.48,Math.log(c.flow)*.14)
}
function nationalStyle(c){
let r=c.r,style=(7*r+Math.floor(r/9))%6,hue=(r*.6180339+.022)%1
let paint=(h,s,l)=>'#'+new T.Color().setHSL(h%1,s,l,T.SRGBColorSpace).getHexString()
return {style,wall:paint(.03+(r%22)*.005,.38+(r%3)*.09,.75+r%5*.033),trim:paint(hue,.50,.39),tile:paint((hue+.14)%1,.45,.44),field:paint(.17+(r%17)*.012,.34,.50+r%4*.05)}
}
// Keep the centre of the path clear. Yard details stay inside the setback.
const bikeRim=new T.TorusGeometry(.087,.013,5,16)
function frontGarden(p,i){
 const b=(...a)=>shape(p,...a),cedar='#a46240',iron='#30434c',paper='#ffebca'
 const side=i%2?-1:1
 b(cedar,side*.25,.202,.894,.036,.32,.036)
 b(i%3?'#9c453b':'#3d697a',side*.25,.346,.894,.126,.093,.135)
 b(paper,side*.25,.353,.964,.089,.013,.009)
 if(i%3===0){
  for(let x of [.42,.65,.88])b(cedar,side*x,.135,.949,.04,.245,.043)
  for(let y of [.094,.184])b('#e1ad76',side*.65,y,.949,.49,.033,.033)
 }else if(i%3===1){
  const bike=group(p,-.42,.046,.79)
  const bar=(x,y,w,h,angle,tint=iron)=>shape(bike,tint,x,y,.014,w,h,.021).rotation.z=angle
  for(let x of [-.158,.158])shape(bike,iron,x,.106,0,1,1,1,bikeRim)
  bar(-.072,.105,.175,.022,0)
  bar(-.102,.17,.18,.023,.82,'#c66438')
  bar(-.02,.17,.15,.024,-1.31)
  bar(.034,.228,.18,.022,0,'#c66438')
  bar(.07,.17,.17,.024,.75)
  bar(.127,.195,.036,.222,.32)
  bar(-.05,.25,.079,.033,0)
  bar(.092,.30,.071,.022,0)
 }else{
  for(let x of [.39,.77])b(iron,side*x,.109,.806,.04,.165,.12)
  b(cedar,side*.58,.19,.806,.49,.045,.16)
  b(cedar,side*.58,.29,.737,.49,.124,.033)
 }
 for(let n=0;n<3;n++){
  const x=-side*(.32+n*.21)
  b('#477e50',x,.085,.94,.097,.073,.066,sphere)
  b(n%2?'#fff0c3':'#e3918c',x,.16,.94,.035,.034,.032,sphere)
 }
}
function customHouse(p,l,i,c){
frontGarden(p,i)
let {style,wall,trim,tile}=nationalStyle(c)
let tiers=['#eedcb9','#deb990','#cf8d68','#f3f7fb']
if(l>=3)wall=i%2?tiers[l-1]:wall
if(i%3===0)tile=trim;else if(i%3===1)tile=['#b95940','#455e78','#846256','#47877b'][c.r%4]
if(l>=4)tile='#335773'
let alpine=c.high,k=alpine?6:i%5===0?(style+2)%6:style,h=.72+l*.33+(i%3)*.07
let b=(...a)=>shape(p,...a),wood='#754831',linen='#ffeed4',ink='#33455b'
b('#aba592',0,.05,0,1.80,.10,1.70)
if(l>=2)b('#7b8693',0,.10,0,1.44,.12,1.24)
// Entry steps, recessed balcony fronts, planters and roof accents.
for(let j=0;j<3;j++)b(linen,0,.065+j*.045,.91-j*.096,.46-j*.046,.082,.11)
for(let side of [-1,1]){
b(wood,.59*side,.24,.65,.052,.43,.055)
b(lamp,.59*side,.48,.65,.055,.086,.055,sphere)
if(l>=2){b(wood,side*.42,.51,.69,.30,.10,.145)
for(let n=-1;n<=1;n++)b(n===0?'#ffc95a':'#e97586',side*.42+n*.083,.607,.69,.056,.067,.056,sphere)}}
if(l>=3)for(let j=2;j<=l;j++){
let y=j*.30+.16,x=j%2?.30:-.30
b(linen,x,y,.71,.66,.05,.26);b(ink,x,y+.14,.826,.66,.028,.034)
for(let q=-2;q<=2;q++)b(ink,x+.147*q,y+.07,.826,.018,.14,.02)}
if(l===4)for(let j=-1;j<=1;j++)b('#3d6385',-.24,h+.48,j*.14-.12,.52,.028,.119)
let roofTrim=i%3===0?'#485966':'#f8dbb4'
for(let side of [-1,1]){
b(roofTrim,side*.63,h*.50,.57,.065,h,.067)
b(roofTrim,side*.63,h*.50,-.57,.065,h,.067)
for(let j=0;j<=l;j++){
b(linen,side*.38,.166+j*.30,.60,.28,.031,.09)
b(wood,side*.38,.28+j*.30,.60,.018,.19,.014)}
if(l>=2)b(ink,.66*side,h*.5,-.43,.047,h,.065)}
b(linen,0,h-.03,0,1.44,.083,1.27)
let bodyW=l>=4?1.36:1.30,bodyD=l>=4?1.18:1.14
b(l>=4?(i%2?'#f3f7fb':'#e8eef4'):(alpine?i%2?wood:'#c79563':wall),0,h/2,0,bodyW,h,bodyD)
if(l===3){
b(tile,.58,h*.26,-.06,.34,h*.50,.72);b(ink,.58,h*.52,-.06,.38,.06,.76)
}else if(l>=4){
b('#dbe7f0',-.56,h*.42,0,.38,h*.82,.84);b('#2b3b4c',-.56,h*.85,0,.42,.06,.88)}
for(let j=0;j<l+1;j++){
for(let x of [-.38,0,.38])for(let sign of [-1,1]){
let wRoll=(j*3+Math.round(x*3)+i+l+sign)%6,wc=wRoll===0?lamp:wRoll===2?lamp2:wRoll===4&&l>=4?lampCool:glass
b(wc,x,.28+j*.30,(bodyD*.505)*sign,.22,.19,.036)}
for(let sign of [-1,1]){
let wc=(j+i+sign)%3===0?lamp2:(j+i)%4===0?lamp:glass
const sideX=(bodyW*.5+.025)*sign,wy=.28+j*.30
b(wc,sideX,wy,0,.036,.19,.52)
b(linen,sideX,wy-.106,0,.098,.033,.61)
for(let z of [-.09,.09])b(ink,sideX+.021*sign,wy,z,.018,.196,.024)
if(j===0&&i%2===0){
 b(wood,sideX+.05*sign,wy-.095,0,.11,.071,.5)
 for(let q=-1;q<=1;q++)b(q===0?'#f7b05d':'#ce6264',sideX+.056*sign,wy-.026,q*.145,.06,.06,.072,sphere)
}}
if(l>=2&&j>0)b(linen,0,.18+j*.30,bodyD*.53,1.06,.04,.14)}
b(ink,0,.24,bodyD*.515,.24,.46,.06);b(lamp,0,.50,bodyD*.53,.14,.06,.05)
if(l>=2){for(let j of [-1,1])b(wood,j*.25,.28,bodyD*.55,.05,.52,.06);b(l>=3?tile:linen,0,.55,bodyD*.59,.68,.07,.32)}
if(l>=4){
b('#2b3b4c',0,h+.04,0,bodyW+.08,.08,bodyD+.08)
b('#57b36f',-.24,h+.09,0,.74,.05,.72)
b(lampCool,.22,h+.22,.08,.56,.26,.54);b(lamp,.22,h+.20,.08,.36,.16,.36);b('#2b3b4c',.22,h+.37,.08,.62,.05,.60)
for(let px of [-.46,-.24,-.02])b(wood,px,h+.28,-.12,.04,.34,.04)
b(wood,-.24,h+.44,-.12,.54,.04,.50)
h+=.52
}else if(k===6||k===0||k===4){
let slope=alpine?.74:k===4?.26:.46,roofCol=alpine?['#463b35','#314757','#805d50'][i%3]:tile
for(let a of [-1,1]){b(roofCol,a*.36,h+.36*Math.tan(slope),0,.80/Math.cos(slope),.09,1.38).rotation.z=-a*slope
if(!c.snow){
 for(let n=1;n<=4;n++){
  const x=.15*n
  b(roofCol,a*x,h+(.36*2-x)*Math.tan(slope)+.043/Math.cos(slope),0,.038,.029,1.384).rotation.z=-a*slope
 }
 b(wood,a*.743,h-.042,0,.058,.112,1.4)
}
if(c.snow)b('#f5fbff',a*.36,h+.36*Math.tan(slope)+.09,0,.76/Math.cos(slope),.06,1.36).rotation.z=-a*slope}
b(roofCol,0,h+.72*Math.tan(slope)+.052,0,.104,.085,1.42)
b(linen,.40,h+.76,-.28,.21,.07,.21)
b(alpine?wood:wall,0,h+.03,0,1.02,.14,1.12)
if(l>=3){b(wood,0,h+.28,0,.56,.38,1.08);b(linen,0,.56,.68,1.16,.06,.24);for(let j=-2;j<=2;j++)b(wood,j*.22,.66,.78,.04,.20,.04);b(wood,0,.76,.78,1.02,.04,.04)}
b(ink,.40,h+.38,-.28,.16,.76,.16);h+=.72
}else if(k===1){b(trim,0,h+.20,0,1.14,.58,1.08,cone);b(wall,-.52,h*.60,-.42,.24,h*1.18,.24,cyl);h+=.62}
else if(k===2){b(tile,0,h+.04,.02,1.52,.11,1.30);b(wall,.18,h+.24,0,.80,.38,.86)
b(glass,.18,h+.26,.435,.64,.20,.031);b(lamp2,-.223,h+.24,0,.032,.18,.43)
for(let x of [-.58,-.39])b('#6b9f58',x,h+.17,-.28,.109,.142,.106,sphere);b(trim,.18,h+.46,0,.92,.09,.98);h+=.56}
else if(k===3){b(linen,0,h+.04,0,1.42,.12,1.20);b(trim,0,h+.10,0,1.06,.72,1.02,sphere);h+=.48}
else{b(tile,0,h+.04,0,1.42,.10,1.30);for(let x of [-.28,.28])b('#335984',x,h+.14,0,.50,.05,.84).rotation.x=.22;h+=.30}
tree(p,-.80,-.65,.72);if(l>=2)tree(p,.80,.62,.62);return h}
// Continuous 3D value field, sampled in planet coordinates.
function stoneHash(i,j,k){
let h=Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791)
h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b)
return ((h^(h>>>16))>>>0)/4294967296}
const blend=(a,b,t)=>a+(b-a)*t
function granite(x,y,z){
let i=Math.floor(x),j=Math.floor(y),k=Math.floor(z)
x-=i;y-=j;z-=k;x*=x*(3-2*x);y*=y*(3-2*y);z*=z*(3-2*z)
let a=blend(stoneHash(i,j,k),stoneHash(i+1,j,k),x),b=blend(stoneHash(i,j+1,k),stoneHash(i+1,j+1,k),x),d=blend(stoneHash(i,j,k+1),stoneHash(i+1,j,k+1),x),f=blend(stoneHash(i,j+1,k+1),stoneHash(i+1,j+1,k+1),x)
return blend(blend(a,b,y),blend(d,f,y),z)}
function crest(x,y,z){
let warp=granite(x*.039,y*.039,z*.039)*10
x+=warp;y-=warp*.65;z+=warp*.48
let a=1-Math.abs(2*granite(x*.054,y*.054,z*.054)-1),b=1-Math.abs(2*granite(x*.115,y*.115,z*.115)-1),c=granite(x*.23,y*.23,z*.23)
return .06+.94*(.48*a*a+.29*a*b+.16*c+.07*granite(x*.51,y*.51,z*.51))}
// Corner samples and border pass widths are shared by the adjoining territories.
function summit(p){
if(p.strength==null){
let m=Math.max(...p.cells.map(v=>v.massif))
p.strength=p.cells.some(c=>c.r<0)?0:Math.min(1,.07+1.25*m)*Math.min(1,...p.cells.map(c=>(1-E.extent(c.id))*4.8))}
return p.strength}
function biomeColors(cell){
if(cell._biomeCols)return cell._biomeCols
let vx=cell.v.x,vy=cell.v.y,vz=cell.v.z
let tempWave=(granite(vx*3.8-4,vy*3.8+9,vz*3.8)-.5)*.13
let wet=granite(vx*5.2+11,vy*5.2,vz*5.2-7)
let lat=Math.abs(vy)+tempWave,m=cell.massif||0,coast=cell.near.some(n=>n.r<0)
let trop=1-smooth(.15,.36,lat)
let arid=smooth(.16,.30,lat)*(1-smooth(.38,.54,lat))*smooth(.48,.76,1-wet)*(1-smooth(.28,.52,m))*(coast?.35:1)
let boreal=smooth(.50,.70,lat)*(1-smooth(.74,.88,lat))
let cold=Math.min(1,smooth(.68,.84,lat)+smooth(.64,.86,m)*.85)
let light=new T.Color('#aacd77'),dark=new T.Color('#498f61')
light.lerp(new T.Color('#7ec278'),trop*.85);dark.lerp(new T.Color('#38835f'),trop*.85)
light.lerp(new T.Color('#dcc77b'),arid*.82);dark.lerp(new T.Color('#a39154'),arid*.82)
light.lerp(new T.Color('#7ca388'),boreal*.82);dark.lerp(new T.Color('#416f5f'),boreal*.82)
light.lerp(new T.Color('#e4eff5'),cold*.92);dark.lerp(new T.Color('#c6d9e5'),cold*.92)
cell._cold=cold;cell._arid=arid
return cell._biomeCols=[light,dark]}
function cornerBiome(p){
if(p._biomeCols)return p._biomeCols
let l=new T.Color(0,0,0),d=new T.Color(0,0,0),n=0
for(let u of p.cells)if(u.r>=0){let [ul,ud]=biomeColors(u);l.r+=ul.r;l.g+=ul.g;l.b+=ul.b;d.r+=ud.r;d.g+=ud.g;d.b+=ud.b;n++}
if(n){l.multiplyScalar(1/n);d.multiplyScalar(1/n)}
return p._biomeCols=[l,d]}
function blendedMeadow(c,poly,v){
let X=c.v.x*R+c.east.x*v.x+c.south.x*v.z,Y=c.v.y*R+c.east.y*v.x+c.south.y*v.z,Z=c.v.z*R+c.east.z*v.x+c.south.z*v.z
let u=R/Math.hypot(X,Y,Z);X*=u;Y*=u;Z*=u
let f=Math.max(.12,Math.min(.88,.5+.52*(granite(X*.075,Y*.075,Z*.075)-.5)+.28*(granite(X*.21,Y*.21,Z*.21)-.5)))
let [ownL,ownD]=biomeColors(c)
if(v.x*v.x+v.z*v.z<1e-8)return ownL.clone().lerp(ownD,f)
let bestJ=0,bestScore=-Infinity,bw1=0,bw2=0,nP=poly.length
for(let j=0;j<nP;j++){
let a=poly[j],b=poly[(j+1)%nP],det=a.x*b.z-a.z*b.x
if(Math.abs(det)<1e-8)continue
let w1=(v.x*b.z-v.z*b.x)/det,w2=(a.x*v.z-a.z*v.x)/det,sc=Math.min(w1,w2)
if(sc>bestScore){bestScore=sc;bestJ=j;bw1=w1;bw2=w2}}
let w0=Math.max(0,1-(bw1+bw2)),eW=1-smooth(0,.62,w0),s=bw1+bw2
let cL=ownL.clone(),cD=ownD.clone()
if(eW>1e-4&&s>1e-6){
let k1=Math.max(0,bw1/s),k2=Math.max(0,bw2/s),sum=k1+k2||1;k1/=sum;k2/=sum
let [jL,jD]=cornerBiome(c.pts[bestJ]),[kL,kD]=cornerBiome(c.pts[(bestJ+1)%nP])
let bL=new T.Color(jL.r*k1+kL.r*k2,jL.g*k1+kL.g*k2,jL.b*k1+kL.b*k2)
let bD=new T.Color(jD.r*k1+kD.r*k2,jD.g*k1+kD.g*k2,jD.b*k1+kD.b*k2)
cL.lerp(bL,eW);cD.lerp(bD,eW)}
return cL.lerp(cD,f)}
function shoreIndex(c){return c.near.findIndex(n=>n.r<0)}
function lakeIndex(c){return !c.river&&shoreIndex(c)<0&&(c.id===0||c.i%3===1)&&!c.high&&(c._arid||0)<.62?Math.floor(c.i/4)%c.near.length:-1}
function* countryRing(tile,band,P,C,meadow,streets,syncNeighbors=true,allowPass=true){
tile._meadow=meadow
streets=streets||tile._streets||{}
tile._streets=streets
let town=townOf(tile.c.id),{c,poly,city}=tile,nP=poly.length
let half=Math.max(64,Math.ceil(Math.max(...poly.map(p=>p.length()))*.5)+3),stride=2*half
let clearGrid=new Float32Array(stride*stride).fill(1)
function clearAt(v,inR,outR){
let cx=v.x*.5+half,cz=v.z*.5+half,r=Math.ceil(outR*.5),inR2=inR*inR,outR2=outR*outR
let x0=Math.max(0,Math.floor(cx-r)),x1=Math.min(stride-1,Math.ceil(cx+r))
let z0=Math.max(0,Math.floor(cz-r)),z1=Math.min(stride-1,Math.ceil(cz+r))
for(let iz=z0;iz<=z1;iz++){let dz=(iz-cz)*2,dz2=dz*dz,row=iz*stride
for(let ix=x0;ix<=x1;ix++){let dx=(ix-cx)*2,d2=dx*dx+dz2;if(d2>=outR2)continue
let s=d2<=inR2?0:smooth(inR,outR,Math.sqrt(d2)),val=s*s;if(val<clearGrid[row+ix])clearGrid[row+ix]=val}}}
let edgeLim=poly.map((p,j)=>{let b=poly[(j+1)%nP],dx=b.x-p.x,dz=b.z-p.z,len=Math.hypot(dx,dz)||1;return [dz/len,-dx/len,(dz*p.x-dx*p.z)/len]})
function distToPolyBorder(vx,vz){
let md=Infinity;for(let [nx,nz,d] of edgeLim){let dist=d-(nx*vx+nz*vz);if(dist<md)md=dist}return Math.max(0,md)}
let polyMaxR=Math.max(...poly.map(p=>p.length())),axis=c.v,east=c.east,south=c.south
let editor=tool?.id===c.id,ownBorderClears=[]
function pushBorderClear(wx,wy,wz,inR,outR){
for(let s of ownBorderClears){
if((wx-s[0])**2+(wy-s[1])**2+(wz-s[2])**2<2.56&&s[3]>=inR-.05&&s[4]>=outR-.05)return}
ownBorderClears.push([wx,wy,wz,inR,outR])}
function addClear(v,inR,outR){
clearAt(v,inR,outR)
if(distToPolyBorder(v.x,v.z)<outR+2){
let X=axis.x*R+east.x*v.x+south.x*v.z,Y=axis.y*R+east.y*v.x+south.y*v.z,Z=axis.z*R+east.z*v.x+south.z*v.z
let u=R/Math.hypot(X,Y,Z);pushBorderClear(X*u,Y*u,Z*u,inR,outR)}}
if(editor){
clearGrid.fill(0)
ownBorderClears=[[c.origin.x,c.origin.y,c.origin.z,polyMaxR+1,polyMaxR+14]]
}else{
let clearInner=tile.step*.85,clearOuter=tile.step*1.9+14
tile.lots.forEach((p,i)=>{if(town.lots[i][0]||town.zones[i]||town.sites?.[i])addClear(p.v,clearInner,clearOuter)})
let seenNodes=new Set(),ruralSet=tile._ruralHwEdges
for(let [a,b,main] of tile.edges)if(!main&&streets[E.link(a.num,b.num)]&&!(ruralSet?.has(E.link(a.num,b.num)))){
if(!seenNodes.has(a)){seenNodes.add(a);addClear(a,2.4,12)}
if(!seenNodes.has(b)){seenNodes.add(b);addClear(b,2.4,12)}
addClear(mix(a,b,.5),2.4,12)}
let shoulder=Math.max(4.8,polyMaxR*.075+tile.step*.15)
for(let path of (tile.smoothHighways||tile.highways||[])){
for(let hi=0;hi<path.length;hi++){
addClear(path[hi],shoulder,shoulder+10)
if(hi>0){let d=path[hi-1].distanceTo(path[hi]),segs=Math.ceil(d/3.5);for(let s=1;s<segs;s++)addClear(mix(path[hi-1],path[hi],s/segs),shoulder,shoulder+10)}}}}
c._borderClears=ownBorderClears
c._clearSig=(editor?'E':'N')+':'+ownBorderClears.length+':'+ownBorderClears.reduce((acc,s)=>acc+Math.round(s[0]+s[1]+s[2]+s[4]*10),0)
let allEdgeSpheres=[...ownBorderClears]
tile._seenSigs=c.near.map(n=>n.r>=0?(n._clearSig||''):'')
for(let n of c.near){
if(n.r<0||!n._borderClears)continue
for(let sp of n._borderClears){
allEdgeSpheres.push(sp)
let lx=sp[0]*east.x+sp[1]*east.y+sp[2]*east.z,lz=sp[0]*south.x+sp[1]*south.y+sp[2]*south.z
clearAt({x:lx,z:lz},sp[3],sp[4])}}
function sampleClear(x,z){
if(editor)return 0
let gx=Math.max(0,Math.min(stride-1.001,x*.5+half)),gz=Math.max(0,Math.min(stride-1.001,z*.5+half))
let ix=gx|0,iz=gz|0,fx=gx-ix,fz=gz-iz,row=iz*stride+ix
let a=blend(clearGrid[row],clearGrid[row+1],fx),b=blend(clearGrid[row+stride],clearGrid[row+stride+1],fx)
return blend(a,b,fz)}
function sampleClearExact(X,Y,Z){
let g=1
for(let i=0;i<allEdgeSpheres.length;i++){
let sp=allEdgeSpheres[i],d=Math.hypot(X-sp[0],Y-sp[1],Z-sp[2])
if(d>=sp[4])continue
if(d<=sp[3])return 0
let v=smooth(sp[3],sp[4],d);if(v<g)g=v}
return g}

if(tile.channel)for(let v of tile.channel)addClear(v,7,11)
let crossing=editor||!allowPass?null:ridgeCrossing(tile)
let obstacle=crossing&&ridgeObstacles(tile,town,crossing),original=crossing?[]:null
let extent=E.extent(c.id),strength=c.pts.map(summit),alpine=Math.max(...strength,c.massif)>.44
let seed=(c.i+43)*311,random=()=>((seed=seed*16807%2147483647)/2147483647)
let coldF=c._cold||0,aridF=c._arid||0
let [ownL,ownD]=biomeColors(c)
let basinData=[],county=[],state=[],pos=[],rgb=[],idx=[],effHs=[],pines=tile.pines=[],rocks=tile.rocks=[],cols=24
let rows=Math.min(18,Math.max(6,Math.ceil(poly[0].length()*(1-extent)*(alpine?.78:.52))))
for(let j=0;j<nP;j++){
let k=(j+1)%nP,a=poly[j],b=poly[k],u=city[j],v=city[k]
let coast=c.near[j].r<0,[jL,jD]=cornerBiome(c.pts[j]),[kL,kD]=cornerBiome(c.pts[k])
let waterKind=j===lakeIndex(c)?2:0
for(let l=0;l<=rows;l++){
if(l%4===0)yield
let r=l/rows,eW=1-smooth(0,.62,1-r)
for(let i=0;i<=cols;i++){
let t=i/cols,x=blend(blend(u.x,a.x,r),blend(v.x,b.x,r),t),z=blend(blend(u.z,a.z,r),blend(v.z,b.z,r),t)
let X,Y,Z
if(l===rows){
let pa=c.pts[j],pb=c.pts[k]
X=blend(pa.x,pb.x,t);Y=blend(pa.y,pb.y,t);Z=blend(pa.z,pb.z,t)
}else{X=axis.x*R+east.x*x+south.x*z;Y=axis.y*R+east.y*x+south.y*z;Z=axis.z*R+east.z*x+south.z*z}
let unit=R/Math.hypot(X,Y,Z)
X*=unit;Y*=unit;Z*=unit
let grain=granite(X*.122,Y*.122,Z*.122),broad=granite(X*.032,Y*.032,Z*.032),detail=granite(X*.47,Y*.47,Z*.47)
let gate=l===rows?sampleClearExact(X,Y,Z):sampleClear(x,z)
let initialGate=gate
basinData.push(t,r,waterKind|| (coast?-1:0))
let bank=0
if(waterKind){
 let dist=Math.hypot((t-.5)*4.8,(r-.53)*3.95)
 bank=1-smooth(1.25,2.45,dist)
}
if(crossing&&l>0&&l<rows){
let {axis:dir,mid,half}=crossing,dx=x-mid.x,dz=z-mid.z
let along=Math.abs(dx*dir.x+dz*dir.z),across=Math.abs(dx*dir.z-dz*dir.x)
// Preserve the original ridge across the road, tapering only near the approaches.
let width=half+Math.min(10,across*.67)
if(along<width&&across<32){
let keep=(1-smooth(.55,1,along/width))*(1-smooth(21,32,across))
gate=Math.max(gate,keep*obstacle(x,z)*smooth(0,3,rows-l))}}
let mass=blend(strength[j],strength[k],smooth(0,1,t))
let rise=blend(c.massif,mass,smooth(.05,.94,r)),foot=smooth(0,.66+grain*.28,r)
let height=(.45+rise*12.5)*crest(X,Y,Z)*foot*gate*(.15+1.06*broad)*(.53+.89*granite(X*.014,Y*.014,Z*.014))
if(coast)height*=1-smooth(.68,1,r)
if(bank)height*=1-bank
if(crossing)original.push(gate>0?height*initialGate/gate:0)
let shoreMask=coast?smooth(.65,.87,r):0
let effH=blend(height-.045*(1-smooth(0,.22,height)),.009,Math.max(bank,shoreMask))
effHs.push(effH)
let n=pos.length/3,y
if(l===rows){
let worldR=R+effH+.075,px=X/R*worldR,py=Y/R*worldR,pz=Z/R*worldR
x=px*east.x+py*east.y+pz*east.z
y=px*axis.x+py*axis.y+pz*axis.z-R
z=px*south.x+py*south.y+pz*south.z
}else{
let rad=blend(1,unit*(1+(effH+.075)/R),smooth(.1,.9,r))
y=effH+.075+R*(unit-1)*(1+(effH+.075)/R);x*=rad;z*=rad}
pos.push(x,y,z);if(l===rows&&!coast&&c.i<c.near[j].i&&i%2===1){let border=c.r===c.near[j].r?county:state;border.push(pos[n*3-3],pos[n*3-2]+.065,pos[n*3-1],x,y+.065,z)}
let pine=smooth(.29,.71,grain*.6+broad*.4)
let mF=Math.max(.12,Math.min(.88,.5+.52*(granite(X*.075,Y*.075,Z*.075)-.5)+.28*(granite(X*.21,Y*.21,Z*.21)-.5)))
let fCol=blend(mF,Math.max(.12,Math.min(.88,.5+.52*(grain-.5)+.28*(detail-.5))),smooth(.25,1.2,height))
let k1=1-t,k2=t
let cLr=blend(ownL.r,jL.r*k1+kL.r*k2,eW),cLg=blend(ownL.g,jL.g*k1+kL.g*k2,eW),cLb=blend(ownL.b,jL.b*k1+kL.b*k2,eW)
let cDr=blend(ownD.r,jD.r*k1+kD.r*k2,eW),cDg=blend(ownD.g,jD.g*k1+kD.g*k2,eW),cDb=blend(ownD.b,jD.b*k1+kD.b*k2,eW)
let mr=blend(cLr,cDr,fCol),mg=blend(cLg,cDg,fCol),mb=blend(cLb,cDb,fCol)
let dfMult=coldF>.5?.96:.76,fw=(1-coldF)*(1-aridF*.7)*(.28+.42*pine)
let dfr=blend(mr*dfMult,.1725,fw),dfg=blend(mg*dfMult,.3804,fw),dfb=blend(mb*dfMult,.3020,fw)
let fh=smooth(.75,2.35,height)*(.45+.55*smooth(.10,.65,r))
let gr=blend(mr,dfr,fh),gg=blend(mg,dfg,fh),gb=blend(mb,dfb,fh)
let line=5.45+.83*grain+1.1*detail-Math.abs(axis.y)*3.1-smooth(.70,.86,Math.abs(axis.y))*3.5
let stW=smooth(1.5,3.2,height+.85*detail)*(1-coldF*.45)
gr=blend(gr,.502,stW);gg=blend(gg,.522,stW);gb=blend(gb,.557,stW)
let chW=smooth(2.8,4.6,height)
gr=blend(gr,.702,chW);gg=blend(gg,.706,chW);gb=blend(gb,.714,chW)
let icW=smooth(line-.45,line+.35,height)
gr=blend(gr,.953,icW);gg=blend(gg,.984,icW);gb=blend(gb,1,icW)
if(coast){let csW=smooth(.83,.99,r)*(1-coldF*.7);gr=blend(gr,.902,csW);gg=blend(gg,.831,csW);gb=blend(gb,.600,csW)}
let gMul=blend(1,.94+.12*detail+.06*(broad-.5),smooth(.65,2.0,height)),mbW=1-smooth(.55,1.85,height)
rgb.push(blend(gr*gMul,mr,mbW),blend(gg*gMul,mg,mbW),blend(gb*gMul,mb,mbW))
if(l&&i){
let m=n-cols-1
if((l+i)%2)idx.push(m-1,m,n,m-1,n,n-1)
else idx.push(m-1,m,n-1,n-1,m,n)
if(i<cols&&l<rows){
let grove=smooth(.34,.68,granite(X*.055+7,Y*.055-3,Z*.055+11)*.62+granite(X*.16,Y*.16,Z*.16)*.38)
let edgeFade=smooth(.18,.52,gate)
let prob=(.075+.76*grove)*edgeFade*(1-smooth(1.55,2.85,height))*(1-aridF*.65)
if(!bank&&!shoreMask&&gate>.18&&height<2.75&&random()<prob&&pines.length<1200){
let fu=.08+random()*.84,fv=.08+random()*.84,i00=(m-1)*3,i01=m*3,i10=(n-1)*3,i11=n*3
let tx=blend(blend(pos[i00],pos[i01],fu),blend(pos[i10],pos[i11],fu),fv)
let ty=blend(blend(pos[i00+1],pos[i01+1],fu),blend(pos[i10+1],pos[i11+1],fu),fv)
let tz=blend(blend(pos[i00+2],pos[i01+2],fu),blend(pos[i10+2],pos[i11+2],fu),fv)
let species=coldF>.55||height>line-1.5?6+Math.floor(random()*2):aridF>.45?8:height<1.35&&random()<.52?3+Math.floor(random()*3):Math.floor(random()*3)
pines.push([tx,ty,tz,.56+random()*.78,species])
}else if(!bank&&!shoreMask&&gate>.35&&height>1.55&&height<line+.35&&random()<.042){
let fu=.12+random()*.76,fv=.12+random()*.76,i00=(m-1)*3,i01=m*3,i10=(n-1)*3,i11=n*3
let rx=blend(blend(pos[i00],pos[i01],fu),blend(pos[i10],pos[i11],fu),fv)
let ry=blend(blend(pos[i00+1],pos[i01+1],fu),blend(pos[i10+1],pos[i11+1],fu),fv)
let rz=blend(blend(pos[i00+2],pos[i01+2],fu),blend(pos[i10+2],pos[i11+2],fu),fv)
rocks.push([rx,ry,rz,.14+.42*random()])}}}}}}
if(crossing&&!continuousRidge(crossing,tile.step,pos,idx,effHs,original)){
yield* countryRing(tile,band,P,C,meadow,streets,syncNeighbors,false);return}
if(tile.range){dispose(tile.range);tile.range=null}
if(tile.fringe){tile.fringe.forEach(o=>dispose(o));tile.fringe=null}
tile.fringe=[lines(tile.root,county,0xfff8d5,.38),lines(tile.root,state,0xffc537,.87)];let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute("basinUV",new T.Float32BufferAttribute(basinData,3));geom.setIndex(idx);geom.computeVertexNormals()
let normals=geom.attributes.normal.array,ptsPerFace=(rows+1)*(cols+1)
for(let j=0;j<nP;j++){
let pj=(j+nP-1)%nP
for(let l=0;l<=rows;l++){
let ia=(j*ptsPerFace+l*(cols+1))*3,ib=(pj*ptsPerFace+l*(cols+1)+cols)*3
let nx=normals[ia]+normals[ib],ny=normals[ia+1]+normals[ib+1],nz=normals[ia+2]+normals[ib+2],ln=Math.hypot(nx,ny,nz)||1
normals[ia]=normals[ib]=nx/ln;normals[ia+1]=normals[ib+1]=ny/ln;normals[ia+2]=normals[ib+2]=nz/ln}}
function borderH(px,py,pz,massVal){
let len=Math.hypot(px,py,pz)||1,u=R/len;px*=u;py*=u;pz*=u
let broad=granite(px*.032,py*.032,pz*.032),g=sampleClearExact(px,py,pz)
let h=(.45+massVal*12.5)*crest(px,py,pz)*g*(.15+1.06*broad)*(.53+.89*granite(px*.014,py*.014,pz*.014))
return h-.045*(1-smooth(0,.22,h))}
let eps=.7
for(let j=0;j<nP;j++){
if(c.near[j].r<0)continue
let pa=c.pts[j],pb=c.pts[(j+1)%nP]
for(let i=0;i<=cols;i++){
let t=i/cols,massVal=blend(strength[j],strength[(j+1)%nP],smooth(0,1,t))
let px=blend(pa.x,pb.x,t),py=blend(pa.y,pb.y,t),pz=blend(pa.z,pb.z,t)
let u=R/(Math.hypot(px,py,pz)||1);px*=u;py*=u;pz*=u
let dhe=(borderH(px+east.x*eps,py+east.y*eps,pz+east.z*eps,massVal)-borderH(px-east.x*eps,py-east.y*eps,pz-east.z*eps,massVal))/(2*eps)
let dhs=(borderH(px+south.x*eps,py+south.y*eps,pz+south.z*eps,massVal)-borderH(px-south.x*eps,py-south.y*eps,pz-south.z*eps,massVal))/(2*eps)
let nx=-dhe,ny=1,nz=-dhs,ln=Math.hypot(nx,ny,nz)||1,vi=(j*ptsPerFace+rows*(cols+1)+i)*3
normals[vi]=nx/ln;normals[vi+1]=ny/ln;normals[vi+2]=nz/ln}}
for(let i=0;i<normals.length;i+=3){
let h=Math.max(0,effHs[i/3]),upW=1-smooth(.08,.70,h)
if(upW>1e-4){let nx=blend(normals[i],0,upW),ny=blend(normals[i+1],1,upW),nz=blend(normals[i+2],0,upW),ln=Math.hypot(nx,ny,nz)||1;normals[i]=nx/ln;normals[i+1]=ny/ln;normals[i+2]=nz/ln}}
geom.attributes.normal.needsUpdate=true
for(let i=0;i<rgb.length;i+=3){
let y=Math.abs(normals[i+1]),hMask=smooth(.65,1.8,Math.max(0,effHs[i/3])),cliff=smooth(.22,.72,1-y)*hMask,ao=1-(1-y)*.06*hMask
rgb[i]=blend(rgb[i],.28,cliff*.35)*ao
rgb[i+1]=blend(rgb[i+1],.30,cliff*.35)*ao
rgb[i+2]=blend(rgb[i+2],.34,cliff*.35)*ao}
geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
let range=tile.range=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true}));range.material.forceSinglePass=true;range.receiveShadow=true;rockDetail(range.material);tile.root.add(range);range.renderOrder=-5;mountainPass(tile,crossing)
if(crossing&&!tile.pass){yield* countryRing(tile,band,P,C,meadow,streets,syncNeighbors,false);return}
if(syncNeighbors){
for(let [j,n] of c.near.entries()){
if(n.r<0)continue
let nt=cache.get(n.id);if(!nt||!nt._meadow)continue
let ni=n.near.indexOf(c)
if(nt._seenSigs?.[ni]!==c._clearSig){
nt._needsSync=true
if(nt.root?.visible&&!jobsQueue.some(([jc,jk])=>jc===n&&jk===2))jobsQueue.push([n,2])}}}}
const woodMat=new T.MeshStandardMaterial({color:0xffffff,flatShading:true})
// Clearance uses final pavement and fillets, not the original cadastral edges.
function indexPavement(d,t){
let grid=new Map(),unit=Math.max(1,d.step*1.4),cell=x=>Math.floor(x/unit),key=(x,z)=>x*65536+z
function add(a,b,width){
let pad=width+unit,r=[a,b,width]
for(let i=cell(Math.min(a.x,b.x)-pad);i<=cell(Math.max(a.x,b.x)+pad);i++)
for(let j=cell(Math.min(a.z,b.z)-pad);j<=cell(Math.max(a.z,b.z)+pad);j++){
let k=key(i,j);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(r)}}
for(let [a,b,main] of d.edges)if(!main){
let k=E.link(a.num,b.num),lv=d._streets[k]
if(lv&&!d._ruralHwEdges.has(k))add(a,b,d.step*[0,.112,.124,.15][lv])
if(t.walk?.[k])add(a,b,d.step*.055)}

for(let path of [...d.exits,...d.turns.values()])if(path)for(let i=1;i<path.length;i++)add(path[i-1],path[i],d.step*.145)
// Fit the oriented lot footprint against every kerb and corner arc.
for(let p of d.ps)if(p.k){
let {x,z}=p.v,a=p.front?Math.atan2(p.front.x-x,p.front.z-z):-d.c.i*2.4
function evalSpot(pt){
let angle=p.front?Math.atan2(p.front.x-pt.x,p.front.z-pt.z):a,co=Math.cos(angle),si=Math.sin(angle),lim=d.step*.55
let nearby=grid.get(key(cell(pt.x),cell(pt.z)))||[]
for(let [u,v,w] of nearby){
let dx=v.x-u.x,dz=v.z-u.z,len=Math.hypot(dx,dz);if(len<1e-6)continue
let t2=Math.max(0,Math.min(1,((pt.x-u.x)*dx+(pt.z-u.z)*dz)/(len*len)))
let X=pt.x-u.x-t2*dx,Z=pt.z-u.z-t2*dz,L=Math.hypot(X,Z)
let proj=Math.max(1,(Math.abs(X*co-Z*si)+Math.abs(X*si+Z*co))/(L||1)*.85)
lim=Math.min(lim,(L-w-.015)/proj)}
if(p.cell?.length>=3){
for(let ei=0;ei<p.cell.length;ei++){
let u=p.cell[ei],v=p.cell[(ei+1)%p.cell.length]
let dx=v.x-u.x,dz=v.z-u.z,len=Math.hypot(dx,dz);if(len<1e-6)continue
let t2=Math.max(0,Math.min(1,((pt.x-u.x)*dx+(pt.z-u.z)*dz)/(len*len)))
let X=pt.x-u.x-t2*dx,Z=pt.z-u.z-t2*dz,L=Math.hypot(X,Z)
let proj=Math.max(1,(Math.abs(X*co-Z*si)+Math.abs(X*si+Z*co))/(L||1)*.85)
lim=Math.min(lim,(L-.03)/proj)}}
return lim}
let limit=evalSpot(p.v)
p.setback=Math.min(p.fit??1,Math.max(.01,limit/(d.step*(p.k===1?.32:.38))))
let spot=p.v,spotLim=limit
if(p.cell?.length>=3){
let cx=0,cz=0;for(let q of p.cell){cx+=q.x;cz+=q.z};cx/=p.cell.length;cz/=p.cell.length
let ctr=V(cx,0,cz),cands=[ctr,mix(p.v,ctr,.5)]
for(let q of p.cell){cands.push(mix(ctr,q,.28));cands.push(mix(ctr,q,.52))}
for(let cand of cands){
if(!insideLot(p,cand))continue
let lim=evalSpot(cand)
if(lim>spotLim){spotLim=lim;spot=cand}}
// 2-step 8-direction local search toward the widest interior point
for(let rad of [d.step*.12,d.step*.05]){
let base=spot
for(let dir=0;dir<8;dir++){
let ang=dir*Math.PI/4,cand=V(base.x+Math.cos(ang)*rad,0,base.z+Math.sin(ang)*rad)
if(!insideLot(p,cand))continue
let lim=evalSpot(cand)
if(lim>spotLim){spotLim=lim;spot=cand}}}}
p._spot=spot
let denom=d.step*(p.k===1?.295:isPark(p.k)?.355:p.k===29?.36:.345)
let minSb=p.k===29?.76:(p.k===30||p.k===31)?.60:.55
let maxSb=(p.k===30||p.k===31)?1.18:p.k===29?1.25:1.04
p._spotSetback=Math.min(maxSb,Math.max(minSb,spotLim/denom))}
for(let p of d.lots)if(p.k&&p.front)add(p.v,p.front,d.step*.07)
d.addPavement=add;d.clearSpace=(x,z,r)=>!(grid.get(key(cell(x),cell(z)))||[]).some(([a,b,w])=>segPointDist(a.x,a.z,b.x,b.z,x,z)<=w+r)
d.safeTree=(g,x,z,r)=>{
let a=g.rotation.y,s=g.scale.x,X=(g.plotOrigin||g.position).x+s*(x*Math.cos(a)+z*Math.sin(a)),Z=(g.plotOrigin||g.position).z+s*(z*Math.cos(a)-x*Math.sin(a))
if(!d.clearSpace(X,Z,s*r*.47+.055))return false
if(g.plotOrigin&&d.perches)d.perches.push(V(X,g.plotOrigin.y+s*r*.83,Z))
return true}}
function continuousRidge(pass,step,pos,idx,heights,original){
let {axis,mid,half}=pass,reach=Math.max(14,half*2.1,step*4.5)
let count=heights.length,root=new Int32Array(count).fill(-1),flags=new Uint8Array(count)
let minCover=Math.max(.95,step*.42)
for(let i=0;i<count;i++){
if(heights[i]<minCover)continue
let x=pos[i*3]-mid.x,z=pos[i*3+2]-mid.z
let along=x*axis.x+z*axis.z,across=x*axis.z-z*axis.x
if(Math.abs(along)>half*.85+Math.abs(across)*.45)continue
root[i]=i
if(Math.hypot(along,across)<Math.max(1.9,step*.75)&&heights[i]>minCover*1.65)flags[i]|=1
// Both flanks must reach existing high ground outside the road cut.
if(Math.abs(across)>=reach&&original[i]>=minCover)flags[i]|=across<0?2:4
}
function find(a){while(root[a]!==a){root[a]=root[root[a]];a=root[a]}return a}
function link(a,b){
if(root[a]<0||root[b]<0)return false
a=find(a);b=find(b);root[b]=a;flags[a]|=flags[b];return flags[a]===7}
for(let i=0;i<idx.length;i+=3){
let a=idx[i],b=idx[i+1],c=idx[i+2]
if(link(a,b)||link(b,c)||link(c,a))return true}
return false}
function ridgeObstacles(tile,town,pass){
let list=[],margin=tile.step*.85+1.65
function add(a,b){
if(a===pass.a&&b===pass.b)return
if(segPointDist(a.x,a.z,b.x,b.z,pass.mid.x,pass.mid.z)<36+margin)list.push([a,b])}
for(let path of tile.exits)if(path)for(let i=1;i<path.length;i++)add(path[i-1],path[i])
for(let [a,b,main] of tile.edges)if(!main&&tile._streets[E.link(a.num,b.num)]&&!tile._ruralHwEdges.has(E.link(a.num,b.num)))add(a,b)
tile.lots.forEach((p,i)=>{if(town.lots[i]?.[0]||town.zones[i]||town.sites?.[i])add(p.v,p.v)})
return (x,z)=>{
let limit=1
for(let [a,b] of list){
let gap=segPointDist(a.x,a.z,b.x,b.z,x,z)
if(gap<margin+2)limit=Math.min(limit,smooth(margin,margin+2,gap))}
return limit}}
function ridgeCrossing(tile){
let {c,step,poly,city}=tile
if(!(c.high||c.massif>.39))return null;let town=townOf(c.id)
let best=null
for(let tail of tile.exits)if(tail)for(let i=1;i<tail.length;i++){
let a=tail[i-1],b=tail[i],len=a.distanceTo(b)
if(len<step*3.2||len<7)continue
let axis=b.clone().sub(a).normalize()
for(let f of [.5,.37,.63]){
let mid=mix(a,b,f),half=Math.min(len*Math.min(f,1-f)*.83,step*2.8)
if(half<3||half<step*1.15)continue
let boundary=points=>Math.min(...points.map((p,j)=>{let q=points[(j+1)%points.length];return segPointDist(p.x,p.z,q.x,q.z,mid.x,mid.z)}))
let inside=boundary(city),outside=boundary(poly)
half=Math.min(half,inside-.4,outside-1);if(half<Math.max(2.6,step*.94)||insideLot({cell:city},mid)||tile.lots.some((l,i)=>(town.lots[i]?.[0]||town.zones[i]||town.sites?.[i])&&l.v.distanceTo(mid)<half+step*.75))continue
if(tile.exits.some(other=>other&&other!==tail&&other.some((q,j)=>j&&q!==b&&segPointDist(other[j-1].x,other[j-1].z,q.x,q.z,mid.x,mid.z)<half+step*.45)))continue
let v=c.origin.clone().addScaledVector(c.east,mid.x).addScaledVector(c.south,mid.z).normalize().multiplyScalar(R)
let h=(.45+c.massif*12.5)*crest(v.x,v.y,v.z)*smooth(0,.8,inside/(inside+outside))*(.15+1.06*granite(v.x*.032,v.y*.032,v.z*.032))*(.53+.89*granite(v.x*.014,v.y*.014,v.z*.014))
if(h>step*.42&&(!best||h*half>best.score))best={a,b,axis,mid,half,score:h*half}
}}
return best}
function mountainPass(tile,pass){
if(tile.bore){dispose(tile.bore);tile.bore=null}
tile.pass=null
if(!pass)return
let {mid,axis,half}=pass,w=tile.step*.15,range=tile.range
let mat=range.material,original=mat.onBeforeCompile
mat.customProgramCacheKey=()=>'selene_bore_1'
mat.onBeforeCompile=sh=>{
original(sh)
sh.uniforms.bore={value:new T.Vector4(mid.x,mid.z,axis.x,axis.z)}
sh.uniforms.span={value:new T.Vector2(half+3,w)}
sh.fragmentShader='uniform vec4 bore;uniform vec2 span;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec2 q=hill.xz-bore.xy;
float crossRoad=abs(dot(q,vec2(bore.w,-bore.z)));
float rise=hill.y+dot(hill.xz,hill.xz)/8000.-.125;
if(abs(dot(q,bore.zw))<span.x && length(vec2(crossRoad,max(0.,rise-span.y*.72)))<span.y) discard;
`)}
// Intersect each side of the actual terrain mesh at the crown of the bore.
let probe=new T.Mesh(range.geometry,mat),mouths=[]
for(let side of [-1,1]){
let start=mid.clone().addScaledVector(axis,side*(half+3))
let ray=new T.Raycaster(surface(start,.052+w*1.72),axis.clone().multiplyScalar(-side),0,half+3)
let hit=ray.intersectObject(probe,false)[0]
if(!hit)return
mouths.push(hit.point)}
if(mouths[0].distanceTo(mouths[1])<w*3)return
tile.pass={...pass,mouths}
let root=tile.bore=group(tile.root),length=mouths[0].distanceTo(mouths[1])
for(let [j,v] of mouths.entries()){
let g=group(root,...surface(v,.052).toArray());g.rotation.y=Math.atan2(axis.x,axis.z)+(j?0:pi)
for(let side of [-1,1]){
shape(g,'#606972',side*w*1.08,w*.36,-w*.32,w*.19,w*.74,w*1.15)
shape(g,'#ffd58b',side*w*.96,w*.52,w*.26,w*.12,w*.13,w*.05)
shape(g,'#282e36',side*w*1.03,w*.35,-length*.25,w*.1,w*.72,length*.5)}
for(let n=0;n<12;n++){
let a=(n+.5)*pi/12
for(let [radius,z,depth,color] of [[1.09,-w*.32,w*1.15,n%2?'#858a89':'#98a09f'],[1.04,-length*.25,length*.5,'#303641']]){
let block=shape(g,color,Math.cos(a)*w*radius,(.72+Math.sin(a)*radius)*w,z,w*.3,w*.17,depth)
block.rotation.z=a-pi/2}}}batch(root)}



// Trunk caps are buried by the canopy and ground.
const mobileTrunk=new T.CylinderGeometry(1,1,1,5,1,true)
const mobileLeaves=new T.MeshLambertMaterial({flatShading:true})
function buildWoods(tile){
if(tile.woodsGroup){dispose(tile.woodsGroup);tile.woodsGroup=null}
let wg=group(tile.root);tile.woodsGroup=wg
let needles=['#1e5245','#2b6954','#3b7657'],midCones=['#2e6e58','#3d805f','#4c8d64'],tips=['#488a67','#5da074','#72ab74']
let oaks=['#44824d','#5a9652','#366e4c'],hlOaks=['#79b360','#8bc267','#66a158','#d49a47','#e5adc2']
let flowerCols=['#f5dc6e','#ec9ec2','#f2f6ff','#9cb7f5']
let cylL=[],coneL=[],sphL=[],boxL=[]
let snowTile=!!tile.c.snow,aridTile=(tile.c._arid||0)>.55
for(let [x,y,z,h,j] of tile.pines){
if(!tile.clearSpace(x,z,h*.41+.08))continue
let hs=stoneHash(Math.floor(x*13),Math.floor(z*13),37)
let hs2=stoneHash(Math.floor(x*19),Math.floor(z*19),71)
if(hs2>.73&&tile.clearSpace(x+.56*h,z-.39*h,.49*h)){
 let bx=x+.56*h,bz=z-.39*h
 if(hs>.71&&!aridTile){
  boxL.push([bx,y+.073*h,bz,.71*h,.135*h,.14*h,.42,'#634432'])
  for(let sign of [-1,1])boxL.push([bx+sign*.357*h*Math.cos(.42),y+.074*h,bz-sign*.357*h*Math.sin(.42),.018*h,.11*h,.12*h,.42,'#cca06c'])
 }else{
  for(let n=0;n<3;n++){
   let radius=(.09+.07*(n%2))*h
   sphL.push([bx+(n-1)*.18*h,y+radius*.6,bz+.13*h*(n%2),radius*1.31,radius,radius,hs*4,snowTile?'#b0bec6':hs>.36?'#83918a':'#658942'])}
 }}
if(j<6&&!snowTile&&!aridTile&&hs2<.22&&tile.clearSpace(x-.48*h,z+.25*h,.31*h)){
for(let r=0;r<3;r++){
let bx=x+(-.62+r*.13)*h,bz=z+(.2+.1*(r%2))*h
sphL.push([bx,y+.08*h,bz,.13*h,.12*h,.14*h,0,hlOaks[r]])
sphL.push([bx,y+.20*h,bz,.046*h,.042*h,.05*h,0,flowerCols[j%4]])}}
if(j<6&&hs>.44){
let xo=x+.46*h,zo=z+.28*h
if(tile.clearSpace(xo,zo,h*.28)){
sphL.push([xo,y+.15*h,zo,.22*h,.17*h,.22*h,0,hs>.78?'#67a158':'#3d7651'])
if(!snowTile&&!aridTile&&hs2>.68)sphL.push([xo+.12*h,y+.22*h,zo-.08*h,.08*h,.06*h,.08*h,0,flowerCols[(j+Math.floor(hs*10))%4]])}}
cylL.push([x,y+.12*h,z,.056*h,.50*h,.056*h,0,'#634632'])
if(j>=3&&j<=5){
let crownC=oaks[j-3],accentC=(hs>.86&&!snowTile&&!aridTile)?hlOaks[3+(Math.floor(hs2*2))]:hlOaks[j-3]
sphL.push([x,y+.54*h,z,.34*h,.38*h,.34*h,0,crownC])
sphL.push([x+.11*h,y+.65*h,z-.08*h,.23*h,.25*h,.23*h,0,accentC])
sphL.push([x-.10*h,y+.58*h,z+.09*h,.19*h,.21*h,.19*h,0,crownC])
}else if(j===6||j===7){
coneL.push([x,y+.34*h,z,.35*h,.56*h,.35*h,0,'#214644'])
coneL.push([x,y+.60*h,z,.27*h,.50*h,.27*h,0,'#2c5a57'])
coneL.push([x,y+.84*h,z,.20*h,.46*h,.20*h,0,j===6?'#dcecf6':'#c8dfee'])
}else if(j===8){
sphL.push([x,y+.44*h,z,.36*h,.24*h,.33*h,0,'#78894c'])
sphL.push([x+.09*h,y+.50*h,z-.06*h,.22*h,.16*h,.22*h,0,'#8ea35a'])
}else{
coneL.push([x,y+.34*h,z,.35*h,.56*h,.35*h,0,needles[j%3]])
coneL.push([x,y+.60*h,z,.27*h,.52*h,.27*h,0,midCones[j%3]])
coneL.push([x,y+.84*h,z,.19*h,.48*h,.19*h,0,tips[j%3]])}
if(!snowTile&&!aridTile&&hs<.24){
let fx=x-.32*h,fz=z+.29*h
if(tile.clearSpace(fx,fz,.18)){
sphL.push([fx,y+.07*h,fz,.16*h,.08*h,.16*h,0,'#4f8c54'])
sphL.push([fx,y+.12*h,fz,.07*h,.05*h,.07*h,0,flowerCols[j%4]])}}}
for(let [x,y,z,r] of tile.rocks){
if(!tile.clearSpace(x,z,r))continue
sphL.push([x,y,z,r,r*.76,r*.81,x,'#8c9497'])
let hs=stoneHash(Math.floor(x*11),Math.floor(z*11),19)
if(hs>.45)sphL.push([x+r*.72,y-.03,z+r*.42,r*.58,r*.45,r*.55,x+1,'#7a8286'])
if(!snowTile&&hs>.76)boxL.push([x-r*.85,y+.04,z-.4,r*1.45,.12,.14,hs*3,'#5c4330'])}
let _m=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color(),_y=new T.Vector3(0,1,0)
for(let [geo,arr] of [[cyl,cylL],[cone,coneL],[sphere,sphL],[cube,boxL]]){
if(!arr.length)continue
let im=new T.InstancedMesh(handheld&&geo===cyl?mobileTrunk:geo,handheld?mobileLeaves:woodMat,arr.length);im.castShadow=false;im.receiveShadow=true
for(let i=0;i<arr.length;i++){
let a=arr[i];_p.set(a[0],a[1],a[2]);_s.set(a[3],a[4],a[5])
if(a[6])_q.setFromAxisAngle(_y,a[6]);else _q.identity()
_m.compose(_p,_q,_s);im.setMatrixAt(i,_m);im.setColorAt(i,_c.set(a[7]))}
im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true
wg.add(im)}}

function blockWorld(){
let W=354,H=178,P=[],C=[],L=[],rows=[],prev=land[0],blocks=group(scene)
let point=(x,y,h)=>{let a=x/W*tau,b=pi*(y/H-.5);return V(Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)).multiplyScalar(R+h)}
for(let y=0;y<H;y++){
let row=[]
for(let x=0;x<W;x++){
let d=point(x+.5,y+.5,0).normalize()
for(let n=0;n<48;n++){let q=prev;for(let c of prev.near)if(d.dot(c.v)>d.dot(q.v))q=c;if(prev===q)break;prev=q}
let c=prev,h=c.r<0?2:22+Math.floor(c.relief*9)*22
let tone=c.r<0?new T.Color('#082762').lerp(new T.Color('#23ccd0'),c.near.some(n=>n.r>=0)?.88:Math.exp((c.h-sea)*3.8)*.49):palette[c.colorIndex].clone().lerp(new T.Color(c.snow?'#f4f8ff':c.high?'#766e6a':'#82c887'),c.snow?.82:c.high?.49:.13)
if(c.r>=0&&c.flow>22)tone.lerp(new T.Color('#4dcbc3'),.35)
if(c.r>=0&&c.near.some(n=>n.r<0))tone.lerp(new T.Color(0xf6d590),.47)
if(c.r>=0)tone.multiplyScalar((.96+.055*Math.sin(x*73+y*5)+.045*Math.cos((x+y)*.3))*(.73+.35*Math.max(0,d.dot(V(-.6,.65,.44)))))
row.push({c,h,tone})}
rows.push(row)}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
let {c,h,tone}=rows[y][x],a=point(x,y,h),b=point(x+1,y,h),d=point(x+1,y+1,h),f=point(x,y+1,h)
tri(a,b,d,tone,P,C);tri(a,d,f,tone,P,C)
for(let [n,u,v] of [[rows[y][(x+1)%W],b,d],[rows[y+1]?.[x],d,f]]){
if(!n)continue
if(c.r!==n.c.r&&c.r>=0&&n.c.r>=0)seg(L,u.clone().setLength(R+Math.max(h,n.h)+2),v.clone().setLength(R+Math.max(h,n.h)+2))
if(n.h===h)continue
let m=u.clone().setLength(R+n.h),k=v.clone().setLength(R+n.h),wall=new T.Color(Math.min(h,n.h)<10?0xcb995e:0x526568)
tri(u,v,k,wall,P,C);tri(u,k,m,wall,P,C)}}
let tiles=mesh(blocks,P,C)
// City lights. Every land cell is a town, so the lights follow the settled land: dense along coasts, big rivers and
// lowland basins, none on snow or high rock. A dense cell gets several lamps, which merge into one glowing patch.
let lampAt=[],lampGlow=[],lampSide=V(),lampUp=V(),lampSpot=V()
for(let c of land){
if(c.snow||c.high)continue
let coast=c.near.some(n=>n.r<0),basin=granite(c.v.x*2.6+31,c.v.y*2.6+5,c.v.z*2.6+17)*.62+granite(c.v.x*8+3,c.v.y*8+19,c.v.z*8+7)*.38
let settled=smooth(.47,.68,basin+(coast?.09:0)+(c.flow>22?.1:0))
if(stoneHash(c.i,17,41)>settled*(handheld?.5:.82))continue
lampSide.crossVectors(c.v,Math.abs(c.v.y)>.9?V(1,0,0):up).normalize();lampUp.crossVectors(c.v,lampSide)
let many=1+Math.floor(settled*(handheld?1.2:2.4)*stoneHash(c.i,29,5))
for(let k=0;k<many;k++){
lampSpot.copy(c.v).addScaledVector(lampSide,(stoneHash(c.i,k,61)-.5)*.011).addScaledVector(lampUp,(stoneHash(c.i,k,83)-.5)*.011).normalize()
lampAt.push(...lampSpot.multiplyScalar(R+26+Math.floor(c.relief*9)*22).toArray());lampGlow.push(.4+.6*settled*stoneHash(c.i,k,77),stoneHash(c.i,k,11))}}
let lampGeo=new T.BufferGeometry()
lampGeo.setAttribute('position',new T.Float32BufferAttribute(lampAt,3));lampGeo.setAttribute('glow',new T.Float32BufferAttribute(lampGlow,2))
let lampU={spaceLit,solarRay:{value:null},px:{value:1},show:{value:1}}
let lamps=new T.Points(lampGeo,new T.ShaderMaterial({uniforms:lampU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
vertexShader:`attribute vec2 glow;uniform vec3 solarRay;uniform float spaceLit,px,show;varying vec4 ink;
void main(){
 // Lamps come on once the sun is below the horizon, at every zoom the block globe is drawn at.
 float lit=glow.x*(1.-smoothstep(-.24,-.07,dot(normalize(position),solarRay)));
 // Towards the limb the lamps are seen through more air and stack up edge-on, so they dim there.
 lit*=smoothstep(.06,.55,normalize(normalMatrix*position).z);
 ink=vec4(mix(vec3(1.,.55,.2),vec3(1.,.76,.4),glow.y),lit*show);
 gl_PointSize=px;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,fragmentShader:`varying vec4 ink;
void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(ink.rgb,ink.a*(.5*exp(-r*r*9.)+.13*exp(-r*r*2.2))*(1.-smoothstep(.8,1.,r)));}`}))
// A small far ball has no room for separate lamps: they shrink and fade out with it. Up close they leave with the blocks.
let lampFade=1
lamps.onBeforeRender=()=>{lampU.solarRay.value=solarRay;lampU.px.value=renderer.getPixelRatio()*Math.max(2,Math.min(9,scale*R*.034));lampU.show.value=smooth(14,70,scale*R)*lampFade}
// Drawn after the tiles, which are rebuilt and blended whenever the map changes.
lamps.renderOrder=2;blocks.add(lamps)
tiles.material.onBeforeCompile=sh=>{
sh.uniforms.tide=tide;sh.uniforms.lightSpot=lightSpot;sh.uniforms.crags={value:cragMap}
sh.uniforms.solarRay={value:solarRay};sh.uniforms.spaceLit=spaceLit
sh.vertexShader='varying vec3 spherePoint;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspherePoint=position;')
sh.fragmentShader='varying vec3 spherePoint;uniform sampler2D crags;uniform float tide,spaceLit;uniform vec3 lightSpot,solarRay;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec3 globePoint=normalize(spherePoint);
bool ocean=length(spherePoint)<4005.;
if(ocean){
vec3 pt=globePoint;vec2 uv=vec2(atan(pt.z,pt.x),asin(pt.y))*2.5;
vec3 ripple=texture2D(crags,uv+vec2(tide*.004,tide*.009)).rgb;
float gloss=pow(max(0.,dot(pt,lightSpot)),46.);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.002,.062,.21),.16)*(.85+.28*ripple.r)+vec3(.42,.79,1.)*gloss*(.1+.55*ripple.g);
}
{
// The star lights the block globe at every zoom it is drawn at, so night runs unbroken from the map out to space.
// spaceLit only decides how the day side looks: the painted map shade up close, the star's own light from space.
vec3 base=diffuseColor.rgb;
if(!ocean)base/=.73+.35*max(0.,dot(globePoint,vec3(-.6,.65,.44)));
float inc=dot(globePoint,solarRay);
// Up close the terminator follows the curve the map uses for its light level. From space it is tighter.
float day=smoothstep(mix(-.19,-.1,spaceLit),mix(.32,.2,spaceLit),inc);
// Night is dark blue: as dark as the lit map gets after sunset up close, deeper from space where the lamps carry it.
vec3 night=base*mix(vec3(.085,.115,.23),vec3(.04,.062,.15),spaceLit);
vec3 vivid=base*(.94+.26*max(0.,inc));
vivid=mix(vec3(dot(vivid,vec3(.3,.59,.11))),vivid,1.18);
// Snow and pale rock would burn out to flat white under the star. From space they sit back as cool blue-grey.
float pale=smoothstep(.6,.82,min(base.r,min(base.g,base.b)))*(1.-smoothstep(.1,.24,max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b))));
vivid=mix(vivid,vec3(.64,.73,.87)*(.86+.2*max(0.,inc)),pale);
vec3 sunlit=mix(diffuseColor.rgb,vivid,spaceLit);
vec3 dusk=base*vec3(1.,.42,.15)*exp(-(inc-.03)*(inc-.03)*70.)*.5*spaceLit;
diffuseColor.rgb=mix(night,sunlit,day)+dusk;
}`)}
let edges=lines(blocks,L,0xffefd5,.92)
// The border net follows the same day and night, or it would glow on the dark side.
edges.material.onBeforeCompile=sh=>{
sh.uniforms.solarRay={value:solarRay};sh.uniforms.spaceLit=spaceLit
sh.vertexShader='varying vec3 spherePoint;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspherePoint=position;')
sh.fragmentShader='varying vec3 spherePoint;uniform float spaceLit;uniform vec3 solarRay;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
diffuseColor.a*=.25+.75*smoothstep(mix(-.19,-.1,spaceLit),mix(.32,.2,spaceLit),dot(normalize(spherePoint),solarRay));`)}
return z=>{blocks.visible=z<4.3;tiles.material.transparent=true;let alpha=1-smooth(2.55,4.25,z);tiles.material.opacity=alpha;edges.material.opacity=.85*alpha;lampFade=alpha
if(z<3){national.visible=false;shore.visible=false}}}

function urban(p,k,l,i){
let b=(...args)=>shape(p,...args),red='#de6043',sand='#f6dba4',white='#f4f6f5',steel='#344c66',aqua='#2d959d',gold='#ffc85b',dark='#4a5765'
b('#b8b09e',0,.04,0,1.92,.08,1.92)
let h=1
if(k===9){
h=2.48+.83*l
let t1=l===1?'#e2a274':l===2?'#f0e2ca':l===3?'#7098bd':'#dcecf7'
let t2=l===1?'#f5ede0':l===2?'#527b9e':l===3?'#edf4fa':'#86c7de'
b('#607285',0,.14,0,1.66,.24,1.32)
for(let s of [-1,1]){
let y=h+(s>0?.48:0);b(s>0?t2:t1,s*.42,y/2,0,.74,y,1.16)
for(let j=.32;j<y-.12;j+=.32){for(let m of [-1,1]){let wRoll=(Math.round(j*10)+i+l+m)%5,wc=wRoll===0?lamp:wRoll===2?lamp2:wRoll===4&&l>=3?lampCool:steel
b(wc,s*.42,j,m*.59,.54,.18,.048);if(l>=2)b(white,s*.42,j-.09,m*.64,.68,.045,.16)}
b(aqua,s*.80,j,0,.048,.16,.94)}
b(steel,s*.42,y+.04,0,.78,.09,1.22)
b(white,s*.42,y+.09,0,.68,.035,1.10)
b(dark,s*.42,y+.15,-.24,.42,.10,.36)
for(let j=-1;j<=1;j++)b(steel,s*.42,y+.21,-.24+j*.09,.36,.022,.037)
for(let side of [-1,1])b(white,s*.42,y*.5,side*.62,.035,y,.036)}
if(l>=3){
for(let side of [-1,1]){b(white,side*.75,h*.53,.62,.07,h*.92,.09);b(lampCool,side*.75,h*.9,.67,.038,h*.18,.02)}
for(let j=0;j<3;j++){b('#3e885e',-.64+j*.2,h+.18,-.34,.105,.16,.105,sphere)}
if(l===4){b('#304662',.42,h+.68,0,.52,.32,.72);b(lamp2,.42,h+.71,.37,.36,.08,.025)}}
if(l>=2){b('#4fa67a',-.70,.30,.64,.32,.08,.32);b('#4fa67a',.70,.30,-.64,.32,.08,.32)}
if(l>=3){b(lampCool,0,h*.55,0,.36,.34,.64);b(steel,0,h*.75,0,.40,.06,.68)}
if(l>=4){b('#5bb872',-.42,h+.12,0,.56,.08,.84);b(lamp,.42,h+.52,0,.62,.10,.86);b(white,.42,h+.95,0,.06,.74,.06,cyl)}
h+=.55
}else if(k===10){
let bodyC=l===1?'#b35b46':l===2?'#994e3f':l===3?'#6b7b8e':'#d9e4ee',roofC=l>=4?'#3d76a6':steel
b(bodyC,0,.50,0,1.56,.88,1.32)
for(let j=-1;j<2;j++){b(roofC,j*.50,1.00,0,.54,.13,1.40).rotation.z=.28;b(j%2?lamp:lamp2,j*.50,.56,.67,.36,.19,.04)}
for(let j=0;j<Math.min(4,l+1);j++){
let x=-.56+.40*j;b('#8c4c3c',x,1.26,-.40,.12,1.50,.12,cyl)
for(let y of [1.58,1.88])b(white,x,y,-.40,.135,.13,.135,cyl)}
if(l>=2){b(gold,-.70,.26,.52,.34,.44,.30);b('#5a6b7c',.66,.95,.44,.14,1.3,.14);b(gold,.66,1.55,.44,.80,.09,.12)}
if(l>=3){b('#ccd8e3',-.54,.44,.40,.28,.76,.28,cyl);b(aqua,-.54,.86,.40,.30,.12,.30,cone)}
if(l>=4){b(lampCool,0,1.05,.22,.94,.24,.44);b('#2c5c8a',.40,1.12,0,.52,.05,.70).rotation.z=.28}
b(steel,0,.28,.68,.48,.42,.04);h=2.05
}else if(k===11){
let mainC=l===1?'#f7edd7':l===2?'#f4d8a4':l===3?'#e6eef7':'#fff5e4',trimC=l>=3?'#3b7899':aqua
b(trimC,0,.08,0,1.80,.12,1.62)
b(mainC,0,.44,-.14,1.64,.74,1.16);b(trimC,0,.84,-.14,1.76,.13,1.26)
for(let j=-2;j<=2;j++){
let x=j*.32;b(j%2?gold:red,x,.64,.54,.30,.08,.54).rotation.x=.22
b(j%2?lamp2:lamp,x,.31,.43,.26,.40,.05)
b(['#e89740','#86b341','#e14d43'][Math.abs(j)],x,.16,.74,.24,.20,.24)}
for(let x of [-.71,.71]){
b('#82513a',x,.36,.72,.045,.64,.045)
b(lamp2,x,.58,.73,.082,.08,.08,sphere)}
if(l>=2)for(let z of [-.44,-.11,.22])for(let side of [-1,1])b(lamp2,side*.829,.42,z,.029,.32,.21)
if(l>=3)for(let j=-2;j<=2;j++)b(j%2?'#df7848':'#fbe8b2',j*.31,.88,-.58,.29,.12,.26)
b(trimC,0,1.06,-.12,.96,.38,.12);b(lamp,0,1.06,-.04,.68,.22,.05)
if(l>=2){b('#7ebfd6',-.60,.14,.72,.32,.08,.32,cyl);b(white,.60,.20,.72,.14,.32,.14,cyl)}
if(l>=3){b('#7ebfd6',0,1.08,-.16,1.18,.46,.74,sphere);b(lamp2,0,1.02,-.16,.58,.24,.44,sphere);b(gold,0,1.42,-.16,.18,.28,.18,cone)}
if(l>=4){b('#52c9b8',0,1.22,-.16,1.40,.10,.94);for(let x of [-.64,.64])b(lamp2,x,.38,.76,.09,.44,.09,cyl)}
h=1.2+.24*l
}else if(k===12){
b('#96aebe',0,.40,-.30,1.72,.76,1.0)
if(l>=2)b('#728ea3',0,.96,-.30,1.44,.38,.86)
for(let j=-1;j<=1;j++){b(steel,j*.54,.38,.19,.46,.56,.04);b(gold,j*.54,.74,.20,.48,.09,.07)}
for(let s of [-1,1]){b(s<0?aqua:red,s*.49,.22,.56,.58,.30,.48);b(white,s*.49,.22,.83,.54,.27,.1)}
if(l>=4)for(let j=-1;j<=1;j++)b(lampCool,.54*j,1.05,.147,.42,.12,.042)
if(l>=3)b('#335b87',0,1.22,-.30,1.18,.06,.66).rotation.x=.16
h=1.1+.22*l
}else if(k===13){
for(let j of [-1,1]){b(sand,j*.62,.72,0,.44,1.38+l*.14,1.42);for(let y of [.32,.74,1.15])b((y>.7&&l>=2)?lamp:steel,j*.62,y,.72,.32,.20,.04)}
b(white,0,.54,-.30,1.20,1.00,.98);b('#528888',0,1.12+l*.06,-.28,.62,.60,.62,sphere)
for(let j=-2;j<=2;j++)b(white,j*.155,.52,.39,.058,.92,.058,cyl)
b(red,0,1.05,.39,.60,.48,.38,cone)
if(l>=3){b(aqua,0,1.48,-.28,.10,.38,.10,cyl);b(lamp,0,1.72,-.28,.16,.16,.16,sphere)}
if(l>=4)for(let a of [-1,1]){b(steel,a*.62,1.74,0,.54,.10,1.49);b(lamp,a*.62,1.88,0,.082,.19,.082,sphere)}
h=1.78+.15*l
}else if(k===14){
b('#d44635',0,.45,0,1.56,.84,1.40);b(white,0,.90,0,1.64,.12,1.47)
for(let j of [-1,0,1]){b(steel,j*.46,.38,.73,.38,.54,.05);b(gold,j*.46,.61,.76,.28,.08,.02)}
if(l>=2){b(red,.34,1.04,.08,.67,.16,.55);b(lampCool,.34,1.16,.08,.25,.11,.13)}
if(l>=4)for(let x of [-.46,0,.46])b(lamp,x,.80,.776,.24,.06,.04)
b(white,-.48,1.05,-.39,.46,1.78+.16*l,.46);b(red,-.48,1.98+.16*l,-.39,.40,.34,.40,cone)
if(l>=3){b('#e8eff5',.44,.98,-.22,.64,.14,.64);b(lamp,.44,1.10,-.22,.22,.08,.22,cyl)}
h=2.2
}else if(k===15){
for(let j of [-1,1]){
b('#bcd5d9',j*.42,.66,0,.38,1.22+.12*l,.38,cyl)
if(l>=2)b(steel,j*.42,.92,0,.395,.065,.395,cyl)
if(l>=4)b(lampCool,j*.42,1.94,0,.12,.22,.12,sphere)
b(aqua,j*.42,1.28+.12*l,0,.40,.17,.40,cyl)
b(steel,j*.42,.35,0,.40,.09,.40,cyl)}
if(l>=3)b('#51cde9',0,.26,-.48,.92,.26,.46)
b(steel,0,.26,.68,1.34,.16,.14);h=1.45
}else if(k===16){
h=1.48+.54*l
let wallH=l>=3?'#fff8eb':white,accH=l>=4?'#d49b4b':aqua
b(wallH,0,h/2,0,1.64,h,.96)
for(let y=.32;y<h;y+=.32){b(accH,0,y,.50,1.46,.18,.035);b(steel,0,y,-.50,1.46,.18,.035);if(l>=2)b(lamp,0,y,.52,.95,.05,.02)}
b(gold,0,.44,.70,.92,.11,.46);b(red,.46,h+.20,0,.50,.38,.12)
if(l>=3){b('#51cde9',-.32,h+.08,0,.64,.08,.56);b(lamp,.46,h+.44,0,.24,.10,.10)}
tree(p,-.68,.74,.76);h+=.45}
return h}
function zoneMenu(n){
let t=cur()
box('Зонирование','<p>Отметь район вокруг участка № '+(n+1)+'. До шести ближайших пустых участков. Разметка стоит 18 ◈. Жители застраивают при наличии спроса. Дом строится один день, офис или завод — два.</p>')
let ids=current().lots.map((p,i)=>[i,p.v.distanceTo(current().lots[n].v)]).filter(([i,d])=>!t.zones[i]&&!t.lots[i][0]&&d<current().step*2.3).sort((a,b)=>a[1]-b[1]).slice(0,6).map(a=>a[0])
for(let [k,name,rule] of [[1,'Жилая','Если свободно меньше 12 мест'],[11,'Торговая','Свыше 95 жителей на уровень рынка или 65 при высоком спросе у предпринимателей'],[10,'Промышленная','Если запас деталей ниже 30'],[4,'Деловая','Если осталось менее 10 вакансий']]){
btn(dlg,'<div>'+name+' · '+ids.length+'<br><span class=muted>'+rule+'</span></div>',async()=>{if(await act('zone',ids,k)){dlg.close();rebuild();note('Разметка района завершена')}}).disabled=!ids.length||t.cash<18}}
function workplaces(){
let t=cur(),net=E.network(t),work=E.hiring(t,net),ps=E.peopleOf(t)
let seeking=ps.filter((p,i)=>E.jobSeeker(p,work[i]??-1)).length
let local=work.filter(Number.isInteger).length
let incoming=Object.values(t.incoming||{}).reduce((sum,n)=>sum+n,0)
let open=E.stats(t,s).jobs-local-incoming
box('Рынок труда','<p>'+Math.max(0,open)+' вакансий · '+seeking+' ищут работу. Предприятия нанимают сотрудников по всему городу. Нехватка кадров снижает выпуск товаров.</p>')
E.types.forEach(([label,cost,slots],k)=>{
if(!slots)return
let count=work.filter(i=>t.lots[i][0]===k).length,total=0
t.lots.forEach(([type,l],i)=>{if(k===type&&net.access[i]&&!E.closed(t,i)){total+=l*slots;count+=t.incoming?.[i]||0}})
if(!total)return
btn(dlg,'<div>'+label+'<br><span class=muted>'+jobs[k]+'</span></div><b>'+count+' / '+total+'</b>',()=>{let i=t.lots.findIndex(x=>x[0]===k);if(!current())district(currentCell);if(!people.length)spawnPeople();residents(i)})})}


const hues=['#94f7cc','#ffb190','#c0abff','#ffd669','#86d4ff','#ff99c5']
let presence=[],networkReady=false,airways=[],routeKey='',namePins=document.createElement('div')
namePins.id='pilots';document.body.append(namePins)
const playerName=u=>s.players[u]?.nick||'Мэр '+(Object.keys(s.players).indexOf(u)+1)
const playerColor=u=>hues[Object.keys(s.players).indexOf(u)%hues.length]
const connected=u=>online?presence.includes(u):u===uid
const airKey=(a,b)=>[a,b].sort((a,b)=>a-b).join(':')
function demoWorld(){
if(online||Object.keys(s.players).length)return
let picks=[V(-.62,.25,1),V(.7,.34,1)]
let base=byId.get(0);picks.forEach((p,i)=>{
let aim=base.v.clone().addScaledVector(base.east,p.x).addScaledVector(base.south,-p.y).normalize()
let v=land.reduce((a,b)=>a.v.dot(aim)>b.v.dot(aim)?a:b)
let user='npc'+i
E.act(s,user,{op:'claim',id:v.id,k:0});s.players[user].nick=i?'Мира':'Лео';s.players[user].bot=true})
let a=s.players.npc0.ids[0],b=s.players.npc1.ids[0]
s.air={[airKey(a,b)]:{from:a,to:b}}}
function jet(){
let g=group(scene)
shape(g,'#fafcff',0,0,0,.125,.115,1.06,sphere)
for(let z of [-1,1]){
let wing=shape(g,'#e5fcff',z*.34,0,-.03,.75,.035,.18);wing.rotation.y=.35*z
shape(g,'#ff873e',z*.14,0,-.76,.32,.04,.13).rotation.y=.3*z
shape(g,'#4d6991',z*.23,-.083,.06,.075,.075,.19,sphere)}
shape(g,'#ff9047',0,.094,-.73,.043,.25,.17)
return g}
function updateFlights(){
let key=JSON.stringify([s.air,s.cargo])
if(key===routeKey)return
routeKey=key
for(let o of airways){dispose(o.line);o.jet.removeFromParent()}
airways=[]
for(let {from,to,mode=1,line:via} of [...Object.values(s.air||{}),...Object.values(s.cargo||{})]){
let a=byId.get(from).v,b=byId.get(to).v,axis=V().crossVectors(a,b).normalize(),angle=a.angleTo(b)
let points=via?.map(i=>cells[i].v)
let at=t=>{if(points?.length){let u=Math.min(points.length-1.00001,Math.max(0,t*(points.length-1))),i=Math.floor(u);return mix(points[i],points[i+1],u-i).normalize().multiplyScalar(R+3)}
return a.clone().applyAxisAngle(axis,t*angle).multiplyScalar(R+1+(mode===1?Math.min(830,R*angle*.196)*Math.sin(pi*t):2))}
let arr=[],steps=Math.max(96,via?.length*3||0);for(let j=0;j<steps;j++)seg(arr,at(j/steps),at((j+1)/steps))
let line=lines(scene,arr,0xffde89,.93)
let vehicle=mode===1?jet():group(scene)
if(mode===0){for(let z of [-.46,0,.46]){shape(vehicle,'#f5bd4b',0,.1,z,.19,.2,.42);shape(vehicle,'#325675',0,.12,z,.2,.075,.37)}}
if(mode===2){shape(vehicle,'#125579',0,0,0,.4,.17,1);shape(vehicle,cream,0,.16,-.31,.32,.23,.22);for(let z of [0,.24])shape(vehicle,roof,0,.14,z,.34,.11,.2)}
airways.push({line,jet:vehicle,at,axis,angle,from,to})}}
function renderNetwork(){
updateFlights()
for(let [i,o] of airways.entries()){
let t=(.19+ticker/16+i*.31)%1,v=o.at(t),g=o.jet
g.position.copy(v);g.up.copy(v).normalize();g.lookAt(o.at(t+.003));g.scale.setScalar(Math.min(23/scale,R*o.angle*.07))
g.visible=v.dot(center)>0||zoom<2
// A route climbs a fifth of the planet's radius. Where it would rise over the limb it showed as a stray stroke
// beside the globe, so with the whole globe in view it fades before any part of it leaves the disk.
let over=0
if(zoom<3)for(let k=1;k<8;k++){let p=o.at(k/8),c=p.dot(center);over=Math.max(over,(p.lengthSq()-c*c)/(R*R))}
o.line.material.opacity=.93*(1-smooth(.9,1,over));o.line.visible=over<1}
let list=Object.keys(s.players),key=list.map(u=>playerName(u)+s.players[u].ids.join(',')+connected(u)).join('|')
if(key!==namePins.dataset.key){
namePins.dataset.key=key;namePins.innerHTML=''
for(let u of list)for(let i of s.players[u].ids){
let el=btn(namePins,'',()=>travel(i,190));el.dataset.town=i;el.style.setProperty('--tint',playerColor(u));el.title=title(i)
el.textContent=(s.players[u].bot?'ИИ  ':connected(u)?'●  ':'○  ')+playerName(u)}}
let used=[]
for(let el of namePins.children){
let v=byId.get(+el.dataset.town).v,[x,y]=screenPos(v)
// Far out the tags keep clear of the selected town's own label, which the opening shows away from the centre.
let [ownX,ownY]=openingSelection?screenPos(currentCell.v):[dx,dy]
el.hidden=(zoom<1.1&&Math.abs(x-ownX)<125&&Math.abs(y-ownY)<42)||zoom>180||v.dot(center)<.12||x<8||x>innerWidth-8||y<90||y>innerHeight-50
if(el.hidden)continue
let y0=y
while(used.some(a=>Math.abs(x-a[0])<99&&Math.abs(y-a[1])<29))y-=30
used.push([x,y]);el.style.left=x+'px';el.style.top=y+'px';el.style.setProperty('--length',y0-y+13+'px')}}
function players(){
box('Игроки','<p>'+(online?'Общий мир · активность за последние 20 секунд.':'Соло · Лео и Мира показывают пример воздушного маршрута.')+'</p>')
if(me()){
dlg.insertAdjacentHTML('beforeend','<input maxlength=18 id=nick placeholder="Имя на карте">')
$('#nick').value=playerName(uid)
btn(dlg,'Сохранить имя',async()=>{if(await send({op:'nickname',id:me().ids[0],n:$('#nick').value.trim()}))players()})}
for(let u in s.players){
let p=s.players[u]
dlg.insertAdjacentHTML('beforeend','<h3 style="color:'+playerColor(u)+'">'+playerName(u)+' · '+(p.bot?'ИИ':connected(u)?'в сети':'офлайн')+'</h3>')
for(let i of p.ids){
btn(dlg,title(i)+'<b>'+E.population(s.towns[i])+' чел.'+' ↗</b>',()=>travel(i,180))}}
if(!Object.keys(s.players).length)dlg.insertAdjacentHTML('beforeend','<p>Возьми управление первым городом, чтобы появиться на карте.</p>')}
function requireTown(){if(currentCell.r<0||!own()){if(me())mine();else if(currentCell.r<0)note('Выбери город на суше');else claim();return false}return true}
function skills(){
if(!requireTown())return
let t=cur(),lv=E.tier(t)
box('Развитие','<p>'+nameOf(id)+' · уровень '+lv+' из 5 · '+t.xp+' опыта. '+(lv<5?'Следующая отметка — '+[25,65,130,220][lv-1]+'.':'Максимум.')+'</p><p>Стройка +5, улучшение +9, задача или линия +12, первая сделка дня +4. Новый уровень открывает одну постоянную специализацию.</p>')
let order=E.cityOrder(t),last=t.lastOrder
let chain={1:[2,18,12],4:[19,20,21,12],7:[22,23,24,12]}[order.item]
dlg.insertAdjacentHTML('beforeend','<div class="cell">Заказ на '+order.left+' дн.<b>'+E.resources[order.item]+' · до '+order.units*order.price+' ◈/день</b>'+order.units+' ед. по '+order.price+' ◈ · отгрузка излишков со склада. Оплата в следующем бюджете.'+(last?'<br>Вчера · '+last.delivered+' ед. на '+last.delivered*last.price+' ◈':'')+'</div>')
for(let k of chain){
let n=t.lots.findIndex(l=>l[0]===k)
btn(dlg,E.types[k][0]+'<b>'+(n<0?'Построить':'Ур. '+t.lots[n][1])+'</b>',()=>{
if(n<0){dlg.close();planMenu();return}
if(!current())district(currentCell);lot(n)})}
let choices=['Полив · +5 еды за уровень фермы','Турбины · +6 энергии за уровень станции','Социальная программа · +8 счастья','Логистика · +11 монет за наземную линию']
choices.forEach((v,i)=>btn(dlg,(t.skills.includes(i)?'✓ ':'')+v,async()=>{if(await act('skill',i))skills()}).disabled=t.skills.includes(i)||lv<=t.skills.length+1)
btn(dlg,'Фестиваль · +14 опыта',async()=>{if(await act('invest'))skills()})
dlg.insertAdjacentHTML('beforeend','<p>Фестиваль требует 10 зерна, 6 деталей и 5 текстиля.</p>')
btn(dlg,'Задания города →',quests)}
function market(){
if(!requireTown())return
let t=cur(),prod=E.rate(t)
box('Торговая палата','<small>'+nameOf(id)+' · '+t.cash+' ◈</small><div class="goods">'+E.goods.map((g,i)=>'<div>'+g+'<strong>'+t.goods[i]+'</strong>'+(prod[i]>0?'+':'')+prod[i]+' в день</div>').join('')+'</div><p>Зерно дают фермы, детали — заводы со сталью, текстиль — офисы и рынки. Вместимость каждого склада 100 единиц. Цена у продавца растёт при дефиците.</p>')
for(let p of t.inbound||[])dlg.insertAdjacentHTML('beforeend','<p>В пути из '+nameOf(p.from)+' · '+E.goods[p.k]+' × '+p.qty+' · прибытие в день '+p.due+'</p>')
btn(dlg,'Производство и грузовые линии',logistics,'action')
for(let i of Object.keys(s.towns).map(Number))if(i!==id)btn(dlg,'<div>'+nameOf(i)+'<br><span class=muted>'+playerName(E.owner(s,i))+'</span></div><b>'+(s.air?.[airKey(id,i)]?'✈ Рейс':s.cargo?.[airKey(id,i)]?.mode===2?'Морская линия':t.routes?.includes(i)?'Трасса':'Связаться')+'</b>',()=>partner(i))
btn(dlg,'Соседние города ↗',neighborsMenu)
btn(dlg,'Энергосеть и железная дорога',union)}
function partner(i){
let t=cur(),b=s.towns[i],air=s.air?.[airKey(id,i)],direct=t.routes?.includes(i),adjacent=currentCell.near.includes(byId.get(i)),regular=t.orders.includes(i)
let days=(t.visits[i]?.days||[]).filter(d=>d>t.day-7).length
box(nameOf(i),'<small>'+playerName(E.owner(s,i))+' · '+nation(rOf(i))+'</small><p>Казна отправителя '+t.cash+' ◈. '+(air?'Авиалиния открыта.':'Помоги городу в три разных дня за неделю. Прогресс '+days+' / 3. После этого откроется прямой рейс.')+'</p>')
let action=(label,op,k)=>btn(dlg,label,async()=>{if(await act(op,i,k))partner(i)})
action('Отправить 20 ◈','aid').disabled=t.cash<20
action(regular?'Отключить ежедневную помощь':'Включить помощь · 20 ◈ в день','order')
if(adjacent&&!direct)action('Открыть трассу · '+E.laneCost(t)+' ◈','route')
if(air||direct){
dlg.insertAdjacentHTML('beforeend','<p>Купить 5 единиц. Партнёр получает оплату сразу. Доставка по воздуху занимает день, по земле два, по морю три.</p>')
E.goods.forEach((g,k)=>{let cost=E.quote(b,k)*5;action(g+' · запас '+b.goods[k]+'<b>'+cost+' ◈</b>','trade',k).disabled=t.cash<cost||b.goods[k]<5||t.goods[k]>95})}
if(air)btn(dlg,'Показать рейс ✈',()=>{dlg.close();let a=byId.get(id).v,b=byId.get(i).v;fly(mix(a,b,.5).normalize(),Math.min(130,1.5/a.angleTo(b)))})
btn(dlg,'← Все партнёры',market)}
function addUI(){
demoWorld()
let bar=$('nav')
btn(bar,'Торговля',market)
btn(bar,'Рост',skills)
btn(bar,'🚀 Луна',()=>typeof spaceProgram==='function'&&spaceProgram(true),'spaceNav')
btn(bar,'Казна',openTreasury,'reserveNav')
btn(bar,'Студия',openStudio,'studioNav')

bar.setAttribute('aria-label','Управление городом')
const glyphs=["M3 21V8l6-3v16M9 21V3l8 3v15M17 11h4v10M2 21h20M12 8h1m-1 4h1m-1 4h1","M4 21V4h3v17M2 21h7M2 7h20l-4-3H4M15 7v6m-2 0h4v4h-4zM4 9l3 3-3 3 3 3","M15 20v-1a6 6 0 0 0-12 0v1M9 4a3.5 3.5 0 1 0 .01 7A3.5 3.5 0 0 0 9 4M16 5a3 3 0 0 1 0 6m1 3q5 1 5 6","M3 7h17l-4-4M21 17H4l4 4","M3 18l6-7 4 4 8-10m-6 0h6v6","M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14ZM17 3v5m-2.5-2.5h5","M20 8V6H5a2 2 0 0 1 0-4h12v4M3 4v14q0 2 2 2h15V8M21 10h-5a3 3 0 0 0 0 6h5zM16 13h.2","M3 6h13v12H3zM16 10l5-3v10l-5-3z"]
Array.from(bar.children).forEach((button,i)=>{
let label=button.textContent.replace(/^[^А-ЯA-Z]+/u,'')
button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="'+glyphs[i]+'"/></svg><span>'+label+'</span>'
button.addEventListener('click',()=>{bar.querySelector('.chosen')?.classList.remove('chosen');button.classList.add('chosen')})})
dlg.addEventListener('close',()=>{if(!dlg.open)bar.querySelector('.chosen')?.classList.remove('chosen')})
$('#mode').onclick=players
let c=$('header div');if(c)c.innerHTML='<span style="color:#95e7cf">Selene</span>'}


const {cells,land,groups,byId,sea}=planet(T),R=4000,up=V(0,1,0),seaColor=0x0e4067
const handheld=navigator.maxTouchPoints>0||window.matchMedia?.("(pointer:coarse)")?.matches
const renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,18000),ray=new T.Raycaster()
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const sun=new T.DirectionalLight(0xfff3ce,2),amb=new T.HemisphereLight(0xfbfdff,0xb7bffa,1.8)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-37,right:37,top:37,bottom:-37,near:1,far:170});sun.shadow.normalBias=.026;sun.shadow.mapSize.setScalar(handheld?512:1024)
scene.add(sun,amb,sun.target)
let zoom=1,goal=1,bearing=0,tilt=0,dx=0,dy=0,scale=1,mobile=false,center=byId.get(0).v.clone(),right=V(),north=V(),target=V(),flight=null,dirty=true,currentCell=byId.get(0),ghosts=new Map(),cache=new Map(),people=[],stamp=0,ticking=false,layer=0,auto=true
function townOf(i){if(s.towns[i])return s.towns[i]
if(ghosts.get(i)?.council?.round!==E.councilRound(s,i)){if(ghosts.size>90)ghosts.delete(ghosts.keys().next().value);ghosts.set(i,E.councilTown(s,i))}return ghosts.get(i)}
const current=()=>cache.get(id)
const mix=(a,b,t)=>a.clone().lerp(b,t),smooth=(a,b,v)=>{let t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
function mesh(parent,arr,cols,lit=false){
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
let m=new T.Mesh(g,new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({vertexColors:true,side:T.DoubleSide}));if(lit)g.computeVertexNormals()
m.receiveShadow=lit;parent.add(m);return m}
function lines(parent,arr,color,opacity=1){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));let m=new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));parent.add(m);return m}
const palette=['#65d68d','#f2ae57','#4bb8ba','#9dabeb','#f1886a','#b1d469','#e6cd70','#c698cf','#65d9b7','#57b4e7','#a3c57e','#efafae'].map(c=>new T.Color(c))
geology(cells,T)
for(let [r,list] of groups.entries()){
let used=new Set(list.flatMap(c=>c.near.map(n=>n.colorIndex))),idx=(r*7+3)%12
for(let j=0;used.has(idx)&&j<12;j++)idx=(idx+5)%12
for(let c of list)c.colorIndex=idx}
const tide={value:0},lightSpot={value:V(0,0,1)}
// Space look of the far globe (star-lit day side, air, city lights): fully on once the planet is a ball in space,
// fully off from SPACE_LIT_END inwards, where the day side keeps its painted map look. Night itself does not
// depend on this: the block globe has a night side at every zoom it is drawn at.
const SPACE_LIT_START=1.2,SPACE_LIT_END=1.9,spaceLit={value:0}
function seaFloor(c){return c.r>=0?0:c.near.some(n=>n.r>=0)?.76:1.23+Math.min(2.7,(sea-c.h)*2)}
function edgeDepth(p){return p.cells.some(c=>c.r>=0)?0:p.cells.reduce((a,b)=>a+seaFloor(b)/3,0)}
const heights=[],feature=[],terrain=[],colors=[],borders=[],coasts=[],municipal=[],links=[],dots=[]
function tri(a,b,c,tint,P=terrain,C=colors){P.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);for(let i=0;i<3;i++)C.push(tint.r,tint.g,tint.b)}
function seg(arr,a,b){arr.push(a.x,a.y,a.z,b.x,b.y,b.z)}
for(let c of cells){
let {r,v,pts,near}=c,origin=v.clone().multiplyScalar(R)
c.origin=origin;c.first=terrain.length/3
let color=r<0?new T.Color(seaColor).lerp(new T.Color('#4fbbc2'),Math.exp((c.h-sea)*6)*.83):palette[c.colorIndex].clone().multiplyScalar(.86+Math.min(.2,c.h*.15)+rand()*.09)
if(r>=0){let tone=new T.Color(Math.abs(v.y)>.79?0xdde8e8:c.h>1.0?0x487c61:Math.abs(v.y)<.22?0x349577:0xc0ce84);color.lerp(c.snow?new T.Color(0xf5f8ff):tone,c.snow?.8:.23)}for(let j=0;j<pts.length;j++){
let a=pts[j],b=pts[(j+1)%pts.length],n=near[j]
heights.push(c.massif,a.cells.reduce((s,v)=>s+v.massif,0)/3,b.cells.reduce((s,v)=>s+v.massif,0)/3);feature.push(r>=0?1:-1-seaFloor(c),r>=0?0:-1-edgeDepth(a),r>=0?0:-1-edgeDepth(b));tri(origin,a.clone().multiplyScalar(R),b.clone().multiplyScalar(R),color)
if(r>=0){
seg(n.r<0?coasts:n.r!==r?borders:municipal,a.clone().multiplyScalar(R+.19),b.clone().multiplyScalar(R+.19))
if(n.r>=0&&n.i>c.i&&c.roadLinks?.has(n.id))seg(links,v.clone().multiplyScalar(R+.28),n.v.clone().multiplyScalar(R+.28))}}
if(r>=0)dots.push(...v.clone().multiplyScalar(R+.4).toArray())}
let globe=mesh(scene,terrain,colors),national=lines(scene,borders,0xfff0c6),shore=lines(scene,coasts,0x9cffff),local=lines(scene,municipal,0xfffeed),roads=lines(scene,links,0xf8ebbd)
terrain.length=colors.length=0
globe.geometry.setAttribute('settlement',new T.Float32BufferAttribute(feature,1))
feature.length=0
const fadeMap={value:0}
function terrainAtlas(){
const n=512,h=new Float32Array(n*n),data=new Uint8Array(n*n*4)
function periodic(x,y,k){
let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
a=a*a*(3-2*a);b=b*b*(3-2*b)
return blend(blend(stoneHash(i&(k-1),j&(k-1),k),stoneHash((i+1)&(k-1),j&(k-1),k),a),blend(stoneHash(i&(k-1),(j+1)&(k-1),k),stoneHash((i+1)&(k-1),(j+1)&(k-1),k),a),b)}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
let x=i/n,y=j/n,l=i+j*n
let X=x+.091*periodic(x*8,y*8,8),Y=y+.073*periodic(x*4,y*4,4)
let power=.54,r=0
for(let k=8;k<=256;k*=2){
let q=periodic(X*k+4.12,Y*k+7.9,k)
r+=power*(1-Math.abs(q*2-1));power*=.51}
h[l]=r;data[l*4]=Math.min(255,248*r)
data[l*4+2]=255*(.58*periodic(x*64,y*64,64)+.42*stoneHash(i,j,3));data[l*4+3]=255}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
let x=h[((i+1)%n)+j*n]-h[((i+n-1)%n)+j*n],y=h[i+((j+1)%n)*n]-h[i+((j+n-1)%n)*n]
data[(i+j*n)*4+1]=Math.min(255,Math.max(0,127+480*(x-y*.66)))}
let atlas=new T.DataTexture(data,n,n);atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipMapLinearFilter;atlas.generateMipmaps=true;atlas.needsUpdate=true
return atlas}
const cragMap=terrainAtlas()
globe.geometry.setAttribute('uplift',new T.Float32BufferAttribute(heights,1))
globe.material.onBeforeCompile=sh=>{
sh.uniforms.solarRay={value:solarRay}
sh.uniforms.tide=tide;sh.uniforms.lightSpot=lightSpot;sh.uniforms.fadeMap=fadeMap;sh.uniforms.crags={value:cragMap}
sh.vertexShader='attribute float settlement,uplift; varying float zone,alt; varying vec3 loc;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nzone=settlement;alt=uplift;loc=position;')
sh.fragmentShader='uniform vec3 solarRay;varying float zone,alt; varying vec3 loc;uniform float fadeMap,tide;uniform vec3 lightSpot;uniform sampler2D crags;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
if(zone>=0.){
vec3 n=normalize(loc);
vec2 uv=vec2(atan(n.z,n.x)*.159154943+.5,asin(n.y)*.318309886+.5)*vec2(92.,46.);
vec3 tex=texture2D(crags,uv).rgb;
float ht=alt*(.17+tex.r*1.04)*(1.-smoothstep(.4,.94,zone+.25*(tex.r-.5))*.52);
vec3 terrainColor=mix(vec3(.17,.39,.18),vec3(.044,.20,.144),smoothstep(.025,.29,ht+tex.b*.1));
terrainColor=mix(terrainColor,vec3(.249,.296,.322),smoothstep(.25,.53,ht));
terrainColor=mix(terrainColor,vec3(.89,.95,1.),smoothstep(.60,.79,ht+tex.b*.052));
terrainColor*=.32+1.16*tex.g+.19*tex.b;
terrainColor=mix(terrainColor,vec3(.84,.91,.96),smoothstep(.70,.86,abs(n.y))*.78);
terrainColor=mix(terrainColor,vec3(.56,.51,.32),smoothstep(.8,.99,zone)*.58);
diffuseColor.rgb=mix(diffuseColor.rgb,terrainColor,max(fadeMap,smoothstep(.13,.54,ht)*.94));
}else {
vec3 normalW=normalize(loc);
vec2 oceanUV=vec2(atan(normalW.z,normalW.x)/6.2831853+.5,asin(clamp(normalW.y,-1.,1.))/3.1415926+.5)*vec2(130.,65.);
float t=tide;
vec3 seaNoise=texture2D(crags,oceanUV*.53).rgb;
vec2 surfaceUV=oceanUV*2.4+seaNoise.rg*.018;
float rough=texture2D(crags,surfaceUV+vec2(t*.003,-t*.007)).r;
vec3 curl=texture2D(crags,surfaceUV*vec2(1.4,2.7)+vec2(t*.011,t*.009)+rough*.012).rgb;
float swell=texture2D(crags,surfaceUV*vec2(3.4,10.)-vec2(t*.021,t*.008)).g;
float coastNoise=texture2D(crags,oceanUV*1.6).r;
float d=-zone-1.-(.008+.134*pow(seaNoise.r,2.)+.021*coastNoise+.005*sin(tide*1.3+rough*6.));
float depth=max(0.,d)*(.85+.28*seaNoise.b);
vec3 cobalt=vec3(.003,.043,.176),azure=vec3(.002,.259,.514),lagoon=vec3(.024,.655,.619),sand=vec3(.42,.86,.69);
vec3 water=mix(sand,lagoon,smoothstep(.0,.16,depth));
water=mix(water,azure,smoothstep(.08,.72,depth));
water=mix(water,cobalt,smoothstep(.5,2.65,depth));
water*=.79+seaNoise.r*.35+.15*(curl.g-.5);
float line=d*40.-t*1.64+rough*2.7+curl.r*1.46;
float wash=(1.-smoothstep(.01,.17,d))*(.28+.72*smoothstep(.5,1.,sin(line)));
water=mix(water,vec3(.81,1.,.94),wash*(.38+.62*curl.b));
float spark=smoothstep(.63,.89,.47*curl.g+.53*swell);
float bands=sin(d*101.+rough*7.+t*2.4);
water+=vec3(.12,.22,.19)*smoothstep(.54,1.,bands)*smoothstep(.39,.79,curl.b)*(1.-smoothstep(.01,.42,d));
float glint=pow(max(0.,dot(normalW,lightSpot)),68.);
water+=vec3(.63,.94,1.)*(spark*(.26+.7*glint)+glint*(.11+.4*curl.g));
vec3 beach=mix(vec3(.94,.77,.48),vec3(.63,.53,.33),smoothstep(-.038,.0,d));
beach*=.95+.11*curl.b;
diffuseColor.rgb=mix(beach,water,smoothstep(-.007,.006,d));
}
float incidence=dot(normalize(loc),solarRay);
vec3 twilight=mix(vec3(.19,.24,.39),vec3(1.),smoothstep(-.2,.24,incidence));
diffuseColor.rgb*=mix(twilight,vec3(1.),fadeMap);
`)}
function mountainRange(){
 const L=[]
 // Follow the largest contributing stream back from each mouth.
 for(let end of land){
  if(!(end.down?.r<0)||end.flow<6)continue
  let chain=[end]
  while(true){
   const head=chain.at(-1)
   let next=head.near.filter(n=>n.down===head).sort((a,b)=>b.flow-a.flow||b.relief-a.relief)[0]
   if(!next)break
   chain.push(next)
  }
  if(chain.length<3)continue
  chain.reverse()
  let entry
  for(let [index,c] of chain.entries()){
   const j=c.near.indexOf(c.down),exit=mix(c.pts[j],c.pts[(j+1)%c.pts.length],.5).normalize()
   const b=localPoint(c,exit),a=entry?localPoint(c,entry):b.clone().multiplyScalar(-.62)
   const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),perp=V(-dz/len,0,dx/len)
   const middle=mix(a,b,.5),sign=middle.dot(perp)<0?-1:1
   const bend=sign*Math.max(0,b.length()*.44-Math.abs(middle.dot(perp)))
   const path=[]
   for(let i=0;i<=48;i++){
    const t=i/48,curve=Math.sin(Math.PI*t)
    let v=mix(a,b,t).addScaledVector(perp,curve*(bend+len*.047*Math.sin(t*11+c.i)))
    path.push(v)
    if(i&&i%4===0)seg(L,globalPoint(c,path[i-4]).multiplyScalar(R+1),globalPoint(c,v).multiplyScalar(R+1))
   }
   c.river={path,previous:chain[index-1]?.i,source:index===0,mouth:c===end,start:entry,end:exit,width:1.25+Math.min(1.35,Math.sqrt(c.flow)*.22)}
   entry=exit
  }
 }
 const r=lines(scene,L,0x50bbd7,.86)
 return z=>{r.visible=z>2.55&&z<56;r.material.opacity=smooth(2.55,4.3,z)*(1-smooth(25,56,z))}}
function groundDetail(mat){
mat.customProgramCacheKey=()=>'selene_ground_v2'
mat.onBeforeCompile=sh=>{
sh.uniforms.crags={value:cragMap}
sh.vertexShader='varying vec3 wPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwPos=(modelMatrix*vec4(position,1.)).xyz;')
sh.fragmentShader='varying vec3 wPos;uniform sampler2D crags;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec3 upD=normalize(wPos);
vec3 bw=pow(abs(upD),vec3(4.));
bw/=max(bw.x+bw.y+bw.z,1e-4);
float gA=texture2D(crags,wPos.xz*.048).b*bw.y+texture2D(crags,wPos.xy*.048).b*bw.z+texture2D(crags,wPos.zy*.048).b*bw.x;
float gB=texture2D(crags,wPos.xz*.16).b*bw.y+texture2D(crags,wPos.xy*.16).b*bw.z+texture2D(crags,wPos.zy*.16).b*bw.x;
float meadow=smoothstep(.012,.10,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
vec2 detailUV=vec2(wPos.x+.64*wPos.y,wPos.z-.72*wPos.y);
float grain=texture2D(crags,detailUV*.71).b;
float patchTone=smoothstep(.32,.67,gB*.64+grain*.36);
diffuseColor.rgb*=.92+.16*(gA*.6+gB*.4);
diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.77,.89,.92),vec3(1.28,1.13,.93),patchTone),meadow);
`)}}
function rockDetail(mat){
mat.customProgramCacheKey=()=>'selene_rock_v7'
mat.onBeforeCompile=sh=>{
sh.uniforms.crags={value:cragMap}
sh.vertexShader='attribute vec3 basinUV;varying vec3 basin;varying vec3 hill,wPos,vNormalW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbasin=basinUV;hill=position;\nwPos=(modelMatrix*vec4(position,1.)).xyz;\nvNormalW=normalize(mat3(modelMatrix)*normal);')
sh.fragmentShader='varying vec3 basin;varying vec3 hill,wPos,vNormalW;uniform sampler2D crags;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec3 upDir=normalize(wPos);
vec3 sNorm=normalize(vNormalW);
if(dot(sNorm,upDir)<0.)sNorm=-sNorm;
vec3 bw=pow(abs(sNorm),vec3(4.));
bw/=max(bw.x+bw.y+bw.z,1e-4);
float gA=texture2D(crags,wPos.xz*.048).b*bw.y+texture2D(crags,wPos.xy*.048).b*bw.z+texture2D(crags,wPos.zy*.048).b*bw.x;
float gB=texture2D(crags,wPos.xz*.16).b*bw.y+texture2D(crags,wPos.xy*.16).b*bw.z+texture2D(crags,wPos.zy*.16).b*bw.x;
float baseGain=.955+.09*(gA*.6+gB*.4);
vec3 a=texture2D(crags,wPos.xz*.016).rgb*bw.y+texture2D(crags,wPos.xy*.016).rgb*bw.z+texture2D(crags,wPos.zy*.016).rgb*bw.x;
vec3 b=texture2D(crags,wPos.xz*.072).rgb*bw.y+texture2D(crags,wPos.xy*.072).rgb*bw.z+texture2D(crags,wPos.zy*.072).rgb*bw.x;
vec3 d=texture2D(crags,wPos.xz*.24).rgb*bw.y+texture2D(crags,wPos.xy*.24).rgb*bw.z+texture2D(crags,wPos.zy*.24).rgb*bw.x;
float v=hill.y+.5*dot(hill.xz,hill.xz)/4000.;
float slope=1.-clamp(dot(sNorm,upDir),0.,1.);
float rockEdge=v+1.35*(a.r-.5)+.55*(b.r-.5)+slope*4.2;
float scree=smoothstep(1.15,2.35,rockEdge);
float rock=smoothstep(1.95,3.25,rockEdge);
float strata=.5+.5*sin(v*3.6+a.r*7.2+b.r*2.4);
float relief=clamp(.5+(a.g-.5)*1.25+(b.g-.5)*.75+(d.g-.5)*.45,0.,1.);
vec3 alpineTint=mix(vec3(.90,.94,1.04),vec3(1.08,1.05,.98),relief);
float latShift=abs(upDir.y)*2.8+smoothstep(.68,.84,abs(upDir.y))*3.6;
float edge=v+latShift+1.45*(a.r-.45)+.78*b.r+.3*(d.r-.5)-slope*1.65;
vec3 col=diffuseColor.rgb;
vec3 screeTone=mix(vec3(.38,.43,.39),vec3(.50,.52,.49),a.b);
vec3 rockTone=mix(vec3(.23,.27,.32),vec3(.56,.58,.61),clamp(.22+.46*a.r+.24*strata+.22*(d.r-.5),0.,1.));
col=mix(col,screeTone,scree*.55*(1.-rock));
col=mix(col,rockTone,rock*(1.-smoothstep(5.5,6.8,edge)*.72)*.88);
float snowCap=smoothstep(5.55,6.35,edge)*(1.-smoothstep(.38,.68,slope));
vec3 snowTone=mix(vec3(.80,.87,.94),vec3(.95,.98,1.),relief);
col=mix(col,snowTone,snowCap*.82);
vec3 alpineCol=col*alpineTint*(.94+.12*a.b+.08*b.b+.24*rock*(d.g-.5));
float mtnBlend=smoothstep(.72,2.15,v+slope*2.8);
diffuseColor.rgb=mix(col*baseGain,alpineCol,mtnBlend);
// Interpolate sector coordinates across the terrain, keeping banks sharp at street zoom.
if(basin.z<-.5||(basin.z>.5&&basin.z<2.)){
 float sand=smoothstep(.72,.89,basin.y+.065*(b.g-.5));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.73,.43)*(.87+.25*d.r),sand);
 totalEmissiveRadiance+=vec3(.39,.27,.13)*sand;
}
if(basin.z>.5){
 float x=basin.x,y=basin.y;
 float pool=length(vec2((x-.5)*4.6,(y-.53)*3.75))+.16*sin(x*15.+basin.z*6.)+.09*cos(y*16.);
 float distWater=pool+.18*(a.g-.5)+.10*(d.g-.5);
 float bank=1.-smoothstep(1.07,1.38,distWater);
 float wet=1.-smoothstep(.94,1.,distWater);
 float ripple=sin(hill.x*3.7+hill.z*12.+d.r*12.);
 vec3 lake=mix(vec3(.021,.134,.235),vec3(.086,.46,.49),smoothstep(.14,1.,distWater));
 lake+=vec3(.08,.12,.13)*smoothstep(.84,1.,ripple)*smoothstep(.43,.68,b.r);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.51,.43,.24),lake,wet),bank);
totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.015,.115,.15),wet);
}
`)}}


let dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(dots,3))
let pins=new T.Points(dg,new T.PointsMaterial({color:0xffedbd,sizeAttenuation:false,size:3,transparent:true,depthWrite:false}));scene.add(pins)
// Up close the rim keeps its flat look. In space it thins out, brightens towards the star and dies on the night side.
const airUniforms={spaceLit,solarRay:{value:null}},airVertex='varying vec3 v,w;void main(){v=normalMatrix*normal;w=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
let halo=new T.Mesh(new T.SphereGeometry(R*1.059,112,72),new T.ShaderMaterial({uniforms:airUniforms,side:T.BackSide,transparent:true,depthWrite:false,vertexShader:airVertex,fragmentShader:`varying vec3 v,w;uniform float spaceLit;uniform vec3 solarRay;
void main(){
 float rim=smoothstep(.0,.33,-v.z),inc=dot(normalize(w),solarRay),day=smoothstep(-.32,.3,inc);
 vec3 air=mix(vec3(.16,.34,.92),vec3(.42,.78,1.),day)+vec3(.55,.2,.02)*exp(-inc*inc*26.)*.5;
 gl_FragColor=mix(vec4(.32,.7,1.,rim*.7),vec4(air,pow(rim,1.5)*(.04+.96*day)),spaceLit);
}`}));scene.add(halo)
halo.onBeforeRender=()=>{airUniforms.solarRay.value=solarRay}
// From space the air also glows well outside the limb: a wide soft halo, bright on the side the star lights and
// all but gone on the night side.
const auraUniforms={spaceLit,toStar:{value:V()}}
let aura=new T.Mesh(new T.SphereGeometry(R*1.36,96,48),new T.ShaderMaterial({uniforms:auraUniforms,side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
vertexShader:'varying vec3 v;void main(){v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 v;uniform float spaceLit;uniform vec3 toStar;
void main(){
 vec3 n=normalize(v);
 // Height over the limb in globe radii, read off the slope of the shell. The point of the limb below has
 // as much day as its own direction shares with the star's.
 float high=max(0.,1.36*length(n.xy)-1.),day=smoothstep(-.4,.5,dot(normalize(n.xy),toStar.xy));
 float glow=(.62*exp(-high*26.)+.3*exp(-high*8.))*smoothstep(.36,.2,high);
 gl_FragColor=vec4(mix(vec3(.1,.26,.86),vec3(.26,.58,1.),day),glow*(.07+.93*day)*spaceLit);
}`}));aura.visible=false;aura.renderOrder=3;scene.add(aura)
aura.onBeforeRender=()=>{auraUniforms.toStar.value.copy(solarRay).transformDirection(cam.matrixWorldInverse)}
// Thin haze over the day limb. It also softens the hard stepped silhouette of the blocks.
let haze=new T.Mesh(halo.geometry,new T.ShaderMaterial({uniforms:airUniforms,transparent:true,depthWrite:false,vertexShader:airVertex,fragmentShader:`varying vec3 v,w;uniform float spaceLit;uniform vec3 solarRay;
void main(){
 float inc=dot(normalize(w),solarRay),day=smoothstep(-.2,.35,inc),edge=pow(1.-clamp(v.z,0.,1.),2.7);
 vec3 air=mix(vec3(.3,.56,1.),vec3(.62,.86,1.),day)+vec3(.6,.22,.03)*exp(-inc*inc*26.)*.45;
 gl_FragColor=vec4(air,edge*(.04+.72*day)*spaceLit);
}`}));haze.visible=false;scene.add(haze)
function clip(poly,x,z,d){
let out=[],a=poly.at(-1);if(!a)return out
let f=a.x*x+a.z*z-d
for(let b of poly){let h=b.x*x+b.z*z-d;if((f<=0)!=(h<=0))out.push(mix(a,b,f/(f-h)));if(h<=0)out.push(b);a=b;f=h}return out}
function localPoint(c,v){let k=R/v.dot(c.v);return V(k*v.dot(c.east),0,k*v.dot(c.south))}
function globalPoint(c,v){return c.origin.clone().addScaledVector(c.east,v.x).addScaledVector(c.south,v.z).normalize()}
function surface(p,y=0){return V(p.x,y+.075-(p.x*p.x+p.z*p.z)/(2*R),p.z)}
// Precompute the exact same parcels and starter roads as the server. Only
// numeric references cross the worker boundary (the live graph is cyclic).
function makeStreetWorker(){
self.onmessage=({data:{c,lots,round}})=>{
for(let v of [c.v,c.east,c.south,...c.pts])Object.setPrototypeOf(v,THREE.Vector3.prototype)
let d=streetMap(THREE,Engine,c),starter=lots?Engine.starter({lots},Engine.streetGraph(d)):null
let ids=p=>p.map(n=>n.num??[n.x,n.z])
postMessage({id:c.id,round,step:d.step,poly:ids(d.poly),city:ids(d.city),starter,
nodes:d.nodes.map(n=>[n.x,n.z,...ids(n.neighbors)]),lots:d.lots.map(p=>[p.v.x,p.v.z,p.order,p.trim,...ids(p.cell)]),
edges:d.edges.filter(e=>!e[2]).map(([a,b])=>[a.num,b.num]),highways:d.highways.map(ids),optional:d.optional.map(ids)})}}
let prepared=new Map(),streetWorker=null,pendingStreet=null,workerFailed=false
function primeStreets(c){
if(!c||c.r<0||workerFailed||pendingStreet!=null||prepared.has(c.id)||cache.has(c.id))return
function fallback(err){console.error(err?.message||err);streetWorker?.terminate();pendingStreet=null;streetWorker=null;workerFailed=true}
try{
if(!streetWorker){
// Reuse the self-contained bundle; file:// and GitHub Pages need no imports.
let source=Array.from(document.scripts).filter(el=>el.hasAttribute('data-sim')).map(el=>el.textContent).join('\n;\n')
let url=URL.createObjectURL(new Blob([source,'\n;(',makeStreetWorker.toString(),')()'],{type:'text/javascript'}))
streetWorker=new Worker(url);URL.revokeObjectURL(url)
streetWorker.onerror=fallback
streetWorker.onmessage=({data})=>{
pendingStreet=null
if(!cache.has(data.id))prepared.set(data.id,data)
if(prepared.size>24)prepared.delete(prepared.keys().next().value)
primeStreets(jobsQueue.find(([p,k])=>!k&&!prepared.has(p.id)&&!cache.has(p.id))?.[0])}}
pendingStreet=c.id
let {id,i,r,v,east,south,pts,roadLinks}=c
streetWorker.postMessage({round:E.councilRound(s,id),c:{id,i,r,v:v.clone(),east:east.clone(),south:south.clone(),pts:pts.map(p=>p.clone()),roadLinks,near:c.near.map(({id,i,r})=>({id,i,r}))},lots:s.towns[id]?null:townOf(id).lots})
}catch(err){fallback(err)}}
function takeStreets(c){
let data=prepared.get(c.id)
if(!data)return streetMap(T,E,c)
prepared.delete(c.id)
let nodes=data.nodes.map(([x,z],num)=>Object.assign(V(x,0,z),{num}))
let decode=a=>a.map(n=>typeof n==='number'?nodes[n]:V(n[0],0,n[1]))
nodes.forEach((p,i)=>p.neighbors=decode(data.nodes[i].slice(2)))
let ps=data.lots.map(([x,z,order,trim,...ids])=>({v:V(x,0,z),order,trim,cell:decode(ids),gate:nodes[ids[0]]}))
let edges=data.edges.map(decode),highways=data.highways.map(decode)
for(let path of highways)for(let j=1;j<path.length;j++)edges.push([path[j-1],path[j],true])
return {c,nodes,ps,lots:ps,edges,highways,optional:data.optional.map(decode),poly:decode(data.poly),city:decode(data.city),step:data.step,rotors:[],buildings:null,starter:data.starter,starterRound:data.round}}


function drain(iter){let r;do{r=iter.next()}while(!r.done);return r.value}
function district(c){return cache.get(c.id)||drain(districtSteps(c))}
function* districtSteps(c){
let town=townOf(c.id),tile=E.groundMap(town,takeStreets(c))
for(let [j,n] of c.near.entries())if(town.routes?.includes(n.id)&&tile.optional[j]){let path=tile.highways[j]=tile.optional[j];tile.edges.push([path.at(-2),path.at(-1),true])}
let root=group(scene,...c.origin.toArray());root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(c.east,c.v,c.south))
tile.root=root
root.visible=false
let initial=signature(town)
fitRiver(tile,town)
yield* paint(tile,town)
estuary(tile)
if(cache.has(c.id)||initial!==signature(townOf(c.id))){dispose(root);dirty=true;return cache.get(c.id)}
cache.set(c.id,tile);connectNearby(tile);root.visible=zoom>32;syncTileRoutes(tile);return tile}
function route(a,b){
if(a===b)return [a]
let q=[a],from=new Map([[a,null]])
for(let i=0;i<q.length;i++){let u=q[i];if(u===b)break
for(let v of u.neighbors)if(!from.has(v)){from.set(v,u);q.push(v)}}
if(!from.has(b))return [a,b]
let path=[];for(let v=b;v;v=from.get(v))path.unshift(v);return path}
function segPointDist(ax,az,bx,bz,px,pz){
let dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz
let t=l2>1e-8?Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/l2)):0
return Math.hypot(px-(ax+dx*t),pz-(az+dz*t))}
function simplifySafe(pts,tol,obstacles,clearR){
if(pts.length<3)return pts.map(p=>p.clone())
function dp(i0,i1){
if(i1-i0<=1)return [i0,i1]
let ax=pts[i0].x,az=pts[i0].z,bx=pts[i1].x,bz=pts[i1].z
let maxD=-1,maxIdx=-1
for(let k=i0+1;k<i1;k++){let d=segPointDist(ax,az,bx,bz,pts[k].x,pts[k].z);if(d>maxD){maxD=d;maxIdx=k}}
let blocked=false
if(clearR>0)for(let o of obstacles){if(segPointDist(ax,az,bx,bz,o.x,o.z)<clearR){blocked=true;break}}
if(!blocked&&maxD<=tol)return [i0,i1]
let sp=(maxIdx>i0&&maxIdx<i1)?maxIdx:Math.floor((i0+i1)/2)
let left=dp(i0,sp),right=dp(sp,i1)
return [...left.slice(0,-1),...right]}
return dp(0,pts.length-1).map(i=>pts[i].clone())}
function filletPolyline(pts,maxR,segs=4){
if(pts.length<3)return pts.map(p=>p.clone())
let out=[pts[0].clone()]
for(let k=1;k<pts.length-1;k++){
let a=pts[k-1],p=pts[k],b=pts[k+1],d1=a.distanceTo(p),d2=p.distanceTo(b)
if(d1<1e-4||d2<1e-4)continue
let dot=((p.x-a.x)*(b.x-p.x)+(p.z-a.z)*(b.z-p.z))/(d1*d2)
if(dot>.992){out.push(p.clone());continue}
let r=Math.min(maxR,d1*.36,d2*.36)
let S=p.clone().lerp(a,r/d1),E=p.clone().lerp(b,r/d2)
out.push(S)
for(let s=1;s<=segs;s++){let t=s/segs,mt=1-t
out.push(V(mt*mt*S.x+2*mt*t*p.x+t*t*E.x,0,mt*mt*S.z+2*mt*t*p.z+t*t*E.z))}}
out.push(pts.at(-1).clone());return out}
// Reconstruct the shared gate in one frame even for an independently
// generated or cached neighbour. Keep a straight approach on both sides.
function sharedGate(c,j){
let n=c.near[j],owner=c.i<n.i?c:n,k=owner===c?j:n.near.indexOf(c)
let seed=Math.sin(Math.min(c.i+11,n.i+11)*217.13+Math.max(c.i+11,n.i+11)*91.7)*43182.328
let point=mix(owner.pts[k],owner.pts[(k+1)%owner.pts.length],.19+.62*(seed-Math.floor(seed))).normalize()
return localPoint(c,point)}
function* paint(tile,town){
let {root,ps,edges,step,c}=tile,P=[],C=[],ln=[],strip=[],acc=[],hedge=[],signs=[]
let green=biomeColors(c).map(x=>x.clone())
let h=town.roads?E.network(town):null
let starterRoads=h?null:(tile.starterRound===town.council?.round&&tile.starter)||E.starter(town,E.streetGraph(tile))
if(h){tile.lots.forEach((p,i)=>{if(h.access[i])p.gate=tile.nodes[h.gates[i]]})
if(lens)Object.assign(h,E.stats(town,s))}
let field=new T.Color('#e0c57b'),asphalt=new T.Color('#596978'),sidewalk=new T.Color('#d4ccb6'),dirt=new T.Color('#d1c295')
seed=c.i+227
function band(a,b,width,y,col){
// Limit chord sag to 1.2 mm on the local sphere, below the paint offset.
if(a.distanceToSquared(b)>36){
let mid=mix(a,b,.5);band(a,mid,width,y,col);band(mid,b,width,y,col);return}
let n=V(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(width/2)
let x=surface(a.clone().add(n),y),w=surface(a.clone().sub(n),y),v=surface(b.clone().sub(n),y),u=surface(b.clone().add(n),y)
tri(x,w,v,col,P,C);tri(x,v,u,col,P,C)}
function meadow(v){return blendedMeadow(c,tile.poly,v)}
let streets=town.roads||starterRoads,kerb=new T.Color('#d8d1be'),paveColor=new T.Color('#444e5c'),ivory=new T.Color('#fff9df'),verge=new T.Color('#79a571')
tile.exits=[];tile.turns=new Map()
let builtNodes=new Set([tile.lots[0]?.gate]),splitNodes=new Set(),obstacles=[],degMap=new Map(),hwUse=new Map(),ruralHwEdges=new Set(),smoothTails=[],smoothHighways=[]
for(let [a,b,main] of edges)if(!main&&streets[E.link(a.num,b.num)]){degMap.set(a,(degMap.get(a)||0)+1);degMap.set(b,(degMap.get(b)||0)+1)}
for(let [n,cnt] of degMap)if(cnt>=3)builtNodes.add(n)
for(let i=0;i<tile.lots.length;i++)if(town.lots[i]?.[0]||town.zones[i]||town.sites?.[i]){obstacles.push(tile.lots[i].v);for(let nv of tile.lots[i].cell)builtNodes.add(nv)}
for(let hw of tile.highways||[])for(let nv of hw)hwUse.set(nv,(hwUse.get(nv)||0)+1)
for(let j=0;j<(tile.highways||[]).length;j++){
let hw=tile.highways[j]
if(!hw||hw.length<2){smoothHighways.push([]);continue}
let splitIdx=0
for(let k=0;k<hw.length-1;k++)if(builtNodes.has(hw[k])||(hwUse.get(hw[k])||0)>=2)splitIdx=k
splitNodes.add(hw[splitIdx])
let ruralRaw=hw.slice(splitIdx)
let gate=sharedGate(c,j)
ruralRaw[ruralRaw.length-1]=gate
let simp=ruralRaw.length>=3?simplifySafe(ruralRaw,step*1.45,obstacles,step*.65):ruralRaw.map(p=>p.clone())
let tail=simp.length>=3?filletPolyline(simp,step*1.65,4):simp
let rawKeys=[]
for(let k=splitIdx;k<hw.length-2;k++){let key=E.link(hw[k].num,hw[k+1].num);ruralHwEdges.add(key);rawKeys.push(key)}
tail[0]=hw[splitIdx]
let prev=tail.at(-2),inward=localPoint(c,c.near[j].v).normalize().negate()
if(prev.distanceTo(gate)>step*.85&&prev.clone().sub(gate).dot(inward)>step*.6){
let lead=gate.clone().addScaledVector(inward,step*.36)
if(!obstacles.some(p=>segPointDist(prev.x,prev.z,lead.x,lead.z,p.x,p.z)<step*.6))tail.splice(-1,0,lead)}
if(rawKeys.every(key=>streets[key]))tile.exits[j]=tail
smoothHighways.push([...hw.slice(0,splitIdx),...tail])
smoothTails.push({tail,rawKeys})}
tile.smoothHighways=smoothHighways;tile._ruralHwEdges=ruralHwEdges
yield* countryRing(tile,band,P,C,meadow,streets);yield
let crossings=new Map(),urbanAdj=new Map(),edgeTrim=new Map(),cornerArcs=[]
for(let [a,b,main] of edges)if(!main&&streets[E.link(a.num,b.num)])for(let n of [a,b])crossings.set(n,(crossings.get(n)||0)+1)
tile._crossings=crossings
for(let [a,b,main] of edges){
if(main)continue
let key=E.link(a.num,b.num),lv=streets[key]
if(!lv||ruralHwEdges.has(key))continue
if(!urbanAdj.has(a))urbanAdj.set(a,[]);if(!urbanAdj.has(b))urbanAdj.set(b,[])
urbanAdj.get(a).push([b,lv,key]);urbanAdj.get(b).push([a,lv,key])}
for(let [v,list] of urbanAdj){
if(list.length!==2||splitNodes.has(v))continue
let [[u,lv1,k1],[w,lv2,k2]]=list
if(lv1!==lv2||lv1<2)continue
let d1=u.distanceTo(v),d2=v.distanceTo(w);if(d1<1e-4||d2<1e-4)continue
let dot=((v.x-u.x)*(w.x-v.x)+(v.z-u.z)*(w.z-v.z))/(d1*d2)
if(dot>.992)continue
let trim=Math.min(step*.28,d1*.22,d2*.22)
let S=v.clone().lerp(u,trim/d1),E=v.clone().lerp(w,trim/d2)
edgeTrim.set(k1+':'+v.num,S);edgeTrim.set(k2+':'+v.num,E)
let arc=filletPolyline([S,v,E],trim,3);for(const pt of arc)pt.roadLevel=lv1;tile.turns.set(v,arc);cornerArcs.push({pts:arc,lv:lv1,key:k1})}
function round(v,r,y,col){
let c=surface(v,y),a=surface(V(v.x+r,0,v.z),y)
for(let i=1;i<=10;i++){let b=surface(V(v.x+r*Math.cos(i*tau/10),0,v.z+r*Math.sin(i*tau/10)),y);tri(c,b,a,col,P,C);a=b}}
function dashedCenter(pts,w,y,col){
let period=step*.24,dash=period*.46,acc=0
for(let k=1;k<pts.length;k++){
let a=pts[k-1],b=pts[k],len=a.distanceTo(b);if(len<1e-4)continue
let s=0
while(s<len){
let phase=acc%period,rem=period-phase
if(phase<dash){let e=Math.min(len,s+(dash-phase));if(e-s>.02)band(mix(a,b,s/len),mix(a,b,e/len),w,y,col)}
let stepS=Math.max(1e-4,Math.min(len-s,phase<dash?dash-phase:rem));s+=stepS;acc+=stepS}}}
function boulevard(a,b,lv,key){
let aa=edgeTrim.get(key+':'+a.num)||a,bb=edgeTrim.get(key+':'+b.num)||b
let len=aa.distanceTo(bb),width=step*[0,.166,.19,.235][lv]
let load=(town.traffic?.[key]||0)/((lv===3?90:48)*(town.fund?.[2]||100)/100)
let color=lens==='traffic'?new T.Color(load>1?'#e85746':load>.55?'#fdb839':'#1fb993'):lv===1?dirt:paveColor
if(lv>1){band(aa,bb,width+step*.058,.026,kerb)
for(let p of [aa,bb])round(p,width*.5+step*.029,.026,kerb)}
band(aa,bb,width,.047,color)
for(let p of [aa,bb])round(p,width*.5,.047,color)
if(lv===1||len<step*.22||lens)return
let n=Math.max(1,Math.round(len/step*5)),dir=bb.clone().sub(aa).normalize(),perp=V(dir.z,0,-dir.x)
// Stone joints stop short of junctions. Leave space before each crossing.
const joint=new T.Color('#a99985')
for(let j=1;j<n;j++){
 const f=j/n
 if((crossings.get(a)>=3&&len*f<step*.24)||(crossings.get(b)>=3&&len*(1-f)<step*.24))continue
 band(mix(aa,bb,(j-.21)/n),mix(aa,bb,(j+.21)/n),step*.009,.054,ivory)
 for(const side of [-1,1]){
  const mid=mix(aa,bb,f)
  band(mid.clone().addScaledVector(perp,side*(width*.5+step*.002)),mid.clone().addScaledVector(perp,side*(width*.5+step*.028)),step*.003,.032,joint)
 }
}
for(let v of [a,b])if(crossings.get(v)>=3&&len>step*.54){
let center=v.clone().addScaledVector(dir,(v===a?1:-1)*step*.175)
for(let i=-2;i<=2;i++){let mid=center.clone().addScaledVector(perp,i*width*.158)
band(mid.clone().addScaledVector(dir,-step*.027),mid.clone().addScaledVector(dir,step*.027),width*.085,.057,ivory)}}
if(lv===3)band(mix(aa,bb,.21),mix(aa,bb,.79),step*.027,.058,verge)}

let roadAdj=new Map(),walkAdj=new Map()
for(let [a,b,main] of edges){
if(main)continue
let key=E.link(a.num,b.num),lv=streets[key]
if(lv&&!ruralHwEdges.has(key)){
if(!roadAdj.has(a))roadAdj.set(a,[]);if(!roadAdj.has(b))roadAdj.set(b,[])
roadAdj.get(a).push([b,lv,key]);roadAdj.get(b).push([a,lv,key])}
if(lv||town.walk?.[key]){
if(!walkAdj.has(a))walkAdj.set(a,[]);if(!walkAdj.has(b))walkAdj.set(b,[])
walkAdj.get(a).push([b,lv||1,key]);walkAdj.get(b).push([a,lv||1,key])}}
tile._roadAdj=roadAdj;tile._walkAdj=walkAdj;tile._edgeTrim=edgeTrim
for(let [i,p] of ps.entries()){
if(i%96===0){let oldSeed=seed;yield;seed=oldSeed}
if(!h){let gNode=p.cell.find((v,idx)=>streets[E.link(v.num,p.cell[(idx+1)%p.cell.length].num)])||p.cell.find(v=>roadAdj.has(v));if(gNode)p.gate=gNode}
let k=town.lots[i]?.[0],farmCol=field.clone().lerp(meadow(p.v),(c._cold||0)*.58+.18),color=k===2?farmCol:k&&!isPark(k)?sidewalk:green[Math.floor(rand()*2)]
let natural=tool?.op!=='ward'&&k!==2&&!town.zones[i]&&!lens&&tool?.op!=='paint'
if(k===1||isPark(k))color=meadow(p.v).lerp(verge,.36)
else if(k&&k!==2)color=new T.Color('#b9bdaf')
if(town.zones[i])color=meadow(p.v).lerp(new T.Color(zoneColors[town.zones[i]]),tool?.op==='paint'?.85:.42)
if(tool?.op==='ward')color=new T.Color(wardColors[town.wards?.[i]||0])
let dist=Infinity
p.front=null
for(let j=0;j<p.cell.length;j++){
let a=p.cell[j],b=p.cell[(j+1)%p.cell.length]
if(!streets[E.link(a.num,b.num)])continue
let mid=mix(a,b,.5),score=mid.distanceTo(p.v)-.28*a.distanceTo(b)
if(score<dist){p.front=mid;dist=score}}
if(!k&&p.front&&false){}
let sv=p._spot||p.v,sfit=p._spotSetback??p.fit??1
if(natural&&k&&k!==1&&!isPark(k)){
let sz=Math.min(step*.34*sfit,...p.cell.map((v,i)=>Math.max(0,segPointDist(v.x,v.z,p.cell[(i+1)%p.cell.length].x,p.cell[(i+1)%p.cell.length].z,sv.x,sv.z)-step*.145)*.7)),axis=p.front?p.front.clone().sub(sv).normalize():V(1,0,0)
let a=sv.clone().addScaledVector(axis,-sz),b=sv.clone().addScaledVector(axis,sz)
band(a,b,sz*2.02,.011,sidewalk)}
if(k&&p.front)band(sv,p.front,step*(k===1?.064:isPark(k)?.054:.105),.019,kerb)

if(h&&!k&&tool?.op==='field'&&!town.zones[i]&&!town.sites?.[i])color=new T.Color(h.access[i]?'#a9ce87':'#8d9b96');if(h&&!k&&tool?.op==='paint'&&!town.zones[i]&&i<tile.lots.length)color=new T.Color(h.wet[i]?'#8de4d2':'#727f83');if(lens&&lens!=='traffic'&&h)color=tint(town,h,i)||color;p.k=k;let center=surface(p.v)
for(let h=0;h<p.cell.length;h++){let a=p.cell[h],b=p.cell[(h+1)%p.cell.length]
if(natural){for(let v of [p.v,a,b]){P.push(...surface(v).toArray());let tone=meadow(v);C.push(tone.r,tone.g,tone.b)}}
else tri(center,surface(a),surface(b),color,P,C)
if(tool?.id===c.id&&i<tile.lots.length&&a!==b&&!k)seg(ln,surface(a,.015),surface(b,.015))}
if(h&&tool?.id===c.id&&tool.op==='road'&&i<tile.lots.length)for(let v of p.cell){let r=step*.042;band(v.clone().add(V(-r,0,0)),v.clone().add(V(r,0,0)),2*r,.09,new T.Color('#ffeb95'))}

if(!k&&tool?.op==='paint'&&i<tile.lots.length){let d=step*.086
for(let a of [V(d,0,0),V(0,0,d)])seg(signs,surface(p.v.clone().sub(a),.025),surface(p.v.clone().add(a),.025))}
}
yield
for(let [a,b,main] of edges){if(main&&b.num==null){
if(smoothTails.length)continue
let hw=.42,len=a.distanceTo(b)
band(a,b,hw+.16,.026,kerb);round(a,hw*.5+.08,.026,kerb);round(b,hw*.5+.08,.026,kerb)
band(a,b,hw,.047,paveColor);round(a,hw*.5,.047,paveColor);round(b,hw*.5,.047,paveColor)
if(len>step*.32&&!lens){let n=Math.max(1,Math.round(len/step*5));for(let j=1;j<n;j++)band(mix(a,b,(j-.21)/n),mix(a,b,(j+.21)/n),.026,.054,ivory)}
continue}
if(main)continue
let key=E.link(a.num,b.num),lv=streets[key]
if(town.walk?.[key])band(a,b,step*.063,.041,new T.Color(lens==='traffic'?'#69ecff':'#f3d9ac'))
if(lv&&!ruralHwEdges.has(key))boulevard(a,b,lv,key)
if(lens==='wet'&&lv>=2)seg(strip,surface(a,.06),surface(b,.06))
}
for(let {pts,lv,key} of cornerArcs){
let width=step*[0,.166,.19,.235][lv],kW=width+step*.058
let load=(town.traffic?.[key]||0)/((lv===3?90:48)*(town.fund?.[2]||100)/100)
let col=lens==='traffic'?new T.Color(load>1?'#e85746':load>.55?'#fdb839':'#1fb993'):paveColor
for(let k=1;k<pts.length;k++){
let a=pts[k-1],b=pts[k];if(a.distanceTo(b)<1e-4)continue
band(a,b,kW,.026,kerb);band(a,b,width,.047,col)
if(k<pts.length-1){round(b,kW*.5,.026,kerb);round(b,width*.5,.047,col)}}
if(!lens)dashedCenter(pts,step*.009,.054,ivory)}
for(let {tail,rawKeys} of smoothTails){
if(tail.length<2)continue
let maxLoad=0;for(let rk of rawKeys)maxLoad=Math.max(maxLoad,(town.traffic?.[rk]||0)/(90*(town.fund?.[2]||100)/100))
let width=step*.19,kW=width+step*.058,col=lens==='traffic'?new T.Color(maxLoad>1?'#e85746':maxLoad>.55?'#fdb839':'#1fb993'):paveColor
for(let k=1;k<tail.length;k++){
let a=tail[k-1],b=tail[k];if(a.distanceTo(b)<1e-4)continue
band(a,b,kW,.026,kerb);band(a,b,width,.047,col)
round(a,kW*.5,.026,kerb);round(a,width*.5,.047,col)
if(k===tail.length-1){round(b,Math.max(.32,kW*.5),.026,kerb);round(b,Math.max(.26,width*.5),.047,col)}}
if(!lens)dashedCenter(tail,step*.009,.054,ivory)}
for(let [node,count] of crossings)if(count>=3&&(town.signals?.[node.num]||tool?.op==='signal')){
let tone=new T.Color(['#ffecaa','#72f4c5','#ffaf57'][town.signals?.[node.num]||0])
round(node,step*.069,.065,paveColor);round(node,step*.043,.069,tone)}
for(let j=0;j<tile.poly.length;j++){
let a=tile.poly[j],b=tile.poly[(j+1)%tile.poly.length],n=c.near[j]
let col=new T.Color(n.r<0?'#ffe5a6':n.r===c.r?'#edf6d4':'#ffbe57')
if(n.r<0)band(a,b,.52,.085,new T.Color('#eed7a4'))}
tile.pavement=mesh(root,P,C,true);groundDetail(tile.pavement.material);tile.pavement.material.transparent=true;tile.pavement.material.forceSinglePass=true;tile.pavement.renderOrder=-4
tile.details=[lines(root,ln,0x346841,.33),lines(root,strip,0xffebae,.88),lines(root,signs,0xfffeed,.78)]
tile.signs=tile.details.at(-1);tile.details[0].material.opacity=.11
tile.dot=group(root);tile.dot.visible=zoom<=66
let blocks=[],tints=[]
for(let i=0;i<tile.lots.length;i++){
let {v}=ps[i],[k,l]=town.lots[i]
if(!k)continue
let color=new T.Color((k===30?0x2f8f53:k===31?0x36a374:[0,0xe29763,0xeab75e,0xd6e9eb,0x487398,0xffbd6e,0x378c56,0xffeee7,0xde8157][k])??0x859ea6),w=step*.28
let [a,b,d,f]=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,z])=>surface(V(v.x+w*x,0,v.z+w*z),.068))
tri(a,b,d,color,blocks,tints);tri(d,f,a,color,blocks,tints)}
tile.hint=mesh(tile.dot,blocks,tints);tile.hint.material.transparent=true;tile.hint.material.forceSinglePass=true;tile.born=performance.now()
indexPavement(tile,town);tile.root.updateMatrix()
trafficRevision++
tile.signature=signature(town)}
function shorePoint(d,j,u,r){
 const k=(j+1)%d.poly.length
 return mix(mix(d.city[j],d.city[k],u),mix(d.poly[j],d.poly[k],u),r)
}
function fitRiver(d,t){
 const river=d.c.river
 if(!river)return
 const lots=d.lots.filter((p,i)=>t.lots[i]?.[0]||t.fields?.[i]||t.sites?.[i])
 const a=river.path[0],b=river.path.at(-1),len=a.distanceTo(b)
 const normal=V(b.z-a.z,0,a.x-b.x).normalize()
 const radius=d.step*.94+river.width
 let score=Infinity
 for(let n=0;n<25;n++){
  let offset=n===0?0:(n%2?1:-1)*Math.ceil(n/2)*len*.056
  let path=river.path.map((v,i)=>v.clone().addScaledVector(normal,offset*Math.sin(Math.PI*i/48)))
 // Enter the shared edge perpendicular to the boundary on both sides.
 for(let start of [true,false]){
  if(start&&river.source)continue
  const neighbour=start?cells[river.previous]:d.c.down
  const index=start?0:48,dir=start?1:-1
  const inward=localPoint(d.c,neighbour.v).normalize().negate()
  const edge=path[index],distance=edge.distanceTo(path[index+dir*9])
  for(let k=1;k<9;k++){
   const p=path[index+dir*k]
   const v=edge.clone().addScaledVector(inward,k*Math.min(distance/9,len/48))
   p.lerp(v,1-smooth(.02,.72,k/9))
  }
 }
  let cost=n*.0001
  for(let i=1;i<48&&cost<score;i++){
   const v=path[i]
   if(!insideLot({cell:d.poly},v)){cost=Infinity;break}
   for(let p of lots){
    if(Math.abs(v.x-p.v.x)>radius||Math.abs(v.z-p.v.z)>radius)continue
    cost+=Math.max(0,radius*radius-v.distanceToSquared(p.v))
   }
  }
  if(cost<score){score=cost;d.channel=path}
  if(score===0)break
 }
 d.channel??=river.path.map(v=>v.clone())

}
function estuary(d){
 const river=d.c.river
 if(!river)return
 const path=d.channel,{width,source,mouth}=river,P=[],C=[],alpha=[]
 const points=path.slice()
 if(mouth){
  let dir=path.at(-1).clone().sub(path.at(-2)).normalize()
  for(let k=1;k<=10;k++)points.push(path.at(-1).clone().addScaledVector(dir,k*.94))
 }
 const bank=new T.Color('#76cace'),deep=new T.Color('#217fa0')
 let prev
 for(let [i,v] of points.entries()){
  const t=i/48
  const tangent=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)]).normalize()
  const normal=V(-tangent.z,0,tangent.x)
  let w=width*(.82+.18*t+.055*Math.sin(i*.62))
  if(!source)w=blend(1.53,w,smooth(0,7,i))
  if(!mouth)w=blend(w,1.53,smooth(41,48,i))
  if(source)w*=.56+1.45*Math.exp(-((i-4)**2)/11)
  if(mouth)w*=1+1.1*smooth(.84,1.26,t)
  const row=[-1,-.76,0,.76,1].map(k=>surface(v.clone().addScaledVector(normal,k*w),.012+smooth(.95,1.08,t)*.13))
  if(prev)for(let j=0;j<4;j++){
   const add=(vertex,k,idx)=>{
    P.push(...vertex.toArray())
    const tint=deep.clone().lerp(bank,Math.abs(k-2)===2?.87:.13+.05*Math.sin(idx*2))
    C.push(tint.r,tint.g,tint.b)
    alpha.push((source?smooth(0,3,idx):1)*(1-smooth(51,58,idx)))
   }
   add(prev[j],j,i-1);add(prev[j+1],j+1,i-1);add(row[j],j,i)
   add(row[j],j,i);add(prev[j+1],j+1,i-1);add(row[j+1],j+1,i)
  }
  prev=row
 }
 const m=d.mouth=mesh(d.root,P,C)
 const rgba=[]
 alpha.forEach((a,i)=>rgba.push(C[3*i],C[3*i+1],C[3*i+2],a))
 m.geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 m.material.transparent=true;m.material.depthWrite=false;m.renderOrder=-3
}
function waterfront(d,t,m){
 const j=shoreIndex(d.c)
 if(j<0)return
 const port=t.lots.some(b=>b[0]===28)
 if(!t.beach&&!port)return
 const span=d.poly[j].distanceTo(d.poly[(j+1)%d.poly.length])
 function site(u){
  const v=shorePoint(d,j,u,.965),p=group(m,...surface(v,.037).toArray())
  const out=shorePoint(d,j,u,1).sub(shorePoint(d,j,u,0)).normalize()
  p.rotation.y=Math.atan2(out.x,out.z)
  p.scale.setScalar(Math.min(2.3,span*.028))
  return (c,x,y,z,w,h,l,g)=>shape(p,c,x,y,z,w,h,l,g)
 }
 const wood='#ad7046',white='#fff5d9',red='#e0533d',navy='#234e64'
 if(t.beach){
  let b=site(.18)
  for(let i=0;i<42;i++)b(i%2?wood:'#d8a570',0,.125,4.25-i*.23,1,.12,.211)
  for(let x of [-.54,.54])for(let z of [-4.9,-3,-1,1,3,4.2])b(wood,x,.23,z,.08,.53,.08)
  if(t.beach>=2){
   for(let x of [-1.8,-1])for(let z of [-1.5,-.8])b(wood,x,.46,z,.1,.94,.1)
   b(white,-1.4,1,-1.15,1.25,.21,1.14);b(red,-1.4,1.26,-1.15,1,.4,.91)
   b('#4f96aa',-1.4,1.6,-1.15,.88,.36,.82);b(white,-1.4,1.84,-1.15,1.29,.15,1.2)
   b(white,-1,2.25,-1.15,.045,.87,.045);b(red,-.74,2.49,-1.15,.51,.27,.04)
   for(let i=0;i<14;i++){
    let a=i*Math.PI/13
    b(i%2?white:'#ff782d',3.6*Math.cos(a),.05,4.6+2.35*Math.sin(a),.154,.16,.154,sphere)
   }
   for(let [x,z,col] of [[1.5,-.45,'#ffbd48'],[2.7,-1.65,'#22b2ab'],[-2.75,-2.48,red]]){
    b(white,x,.48,z,.055,.97,.055)
    b(col,x,.94,z,.65,.31,.65,cone)
    b(white,x+.14,.055,z+.44,.46,.07,1)
    b(col,x+.14,.105,z+.22,.42,.05,.33)
   }
  }
  if(t.beach===3){
   b(wood,0,.05,-3.85,7.8,.12,1.1)
   b('#32b8a8',1.9,.65,-3.85,1.9,1,1.05)
   for(let i=0;i<9;i++)b(i%2?red:white,1+i*.225,1.26,-3.75,.225,.2,1.6)
  }
 }
 if(port){
  const build=site(.84)
  let b=(color,x,y,z,w,h,l)=>build(color,x,y,z+3.1,w,h,l)
  build('#75818a',0,.15,-.13,1.7,.4,3.05)
  b('#75818a',0,.15,1.4,2.5,.4,6.6)
  for(let x of [-.94,.94])for(let z of [-1,0,1,2,3,4])b('#ffd56a',x,.42,z,.14,.24,.14)
  for(let i=0;i<6;i++)b([red,navy,'#58a998'][i%3],(i%2-.5)*1.02,.62,-1+Math.floor(i/2)*.68,.98,.53,.61)
  b('#ffb145',.7,1.46,2,.24,2.45,.24);b('#ffb145',1.33,2.68,2,2.53,.21,.24)
  b(navy,2.37,2.2,2,.045,.88,.05)
  b(navy,2.14,.23,3.1,1.28,.62,3.8);b(white,2.14,.6,3.1,1.21,.17,3.74)
  b(white,2.14,1,1.9,1,.86,.91);b('#2d7286',2.14,1.21,1.9,1.04,.19,.94)
  for(let i=0;i<3;i++)b([red,'#53ac97','#f6b947'][i],2.14,.96,2.85+i*.68,1.05,.53,.62)
 }
}
function waterView(c,place){
 dlg.close();setAsideHidden(true)
 const d=district(c),j=shoreIndex(c),lake=j<0
 const v=place==='river'&&c.river?d.channel[26]:shorePoint(d,lake?lakeIndex(c):j,place==='port'?.84:place==='beach'?.18:.5,lake?.53:place==='river'?.61:.92)
 fly(globalPoint(c,v),place==='river'?96:lake?260:550)
}
function seasideMenu(){
 const c=currentCell,t=cur(),level=t.beach||0,a=E.stats(t,s),mine=own()
 const coast=shoreIndex(c)>=0
 box(coast?'Морская набережная':'Лесное озеро','<p>'+nameOf(id)+' · '+(coast?'Здесь можно открыть пляж и обустроить грузовую пристань.':'Пресная вода на окраине города.')+'</p>')
 if(!coast){btn(dlg,'Показать озеро',()=>waterView(c,'lake'),'action');return}
 if(c.river)btn(dlg,'Показать устье реки',()=>waterView(c,'river'))
 btn(dlg,'Показать пляж',()=>waterView(c,'beach'))
 if(!mine&&!E.owner(s,id))return btn(dlg,'Взять управление',claim,'action')
 if(!mine)return
 const names=['Спуск к воде','Спасательный пост','Оживлённая набережная','Купальный сезон']
 const tasks=['Начнём с деревянного настила и ограждения у воды.','Перед открытием нужны вышка, буйки и места отдыха. При гостях счастье вырастет на 4.','Доберёмся до кафе по променаду. Сначала городу нужно работающее кафе.','Променад открыт. Проверь, хватает ли городу энергии и рабочих мест.']
 dlg.insertAdjacentHTML('beforeend','<section class="voice">'+portrait(2)+'<small>Берег · '+level+' / 3</small><h3>'+names[level]+'</h3><p>'+tasks[level]+'</p><div>Казна '+t.cash+' ◈'+'</div></section>')
  if(a.tourism){
  let v=a.tourism
  let issue=v.quality<55?'Жители жалуются на грязную воду. Купание закрыто до 55%.':a.power<0?'Пляж без электричества.':!v.visitors?'Сейчас холодный сезон.':'Пляж открыт'
  dlg.insertAdjacentHTML('beforeend','<section class="voice"><small>'+['Весна','Лето','Осень','Зима'][v.season]+' · '+(v.warm?'тёплый берег':'прохладный берег')+'</small><h3>'+issue+'</h3><p>Чистота '+v.quality+'% · Прогноз '+v.visitors+' посещений за день<br>Выручка '+v.revenue+' ◈ · Расход 2 ◈ · Итог '+v.net+' ◈</p><div>'+(t.beachAward?'✓ Чистый берег':'Цель · '+(t.beachVisits||0)+' / 50 посещений · чистота от 80%')+'</div><progress value="'+(t.beachVisits||0)+'" max="50"></progress></section>')
  if(!t.beachAward&&t.beachVisits>=50&&v.quality>=80)btn(dlg,'Чистый берег · +20 науки',async()=>{if(await act('beachAward'))seasideMenu()},'action')
  if(v.quality<100)btn(dlg,'Очистка стоков · повысить чистоту',()=>guideBuilding(17))
  btn(dlg,'Отель · +8 мест за уровень',()=>guideBuilding(16))
  btn(dlg,'Обновить показатели',seasideMenu,'slim')
 }
 if(level<3){
  if(level===2&&!a.levels[5])btn(dlg,'Найти место для кафе',()=>guideBuilding(5),'action')
  else btn(dlg,['Построить настил · 35 ◈','Открыть пляж · 75 ◈','Построить променад · 90 ◈'][level],async()=>{
   if(await act('seaside',level,0)){rebuild();waterView(c,'beach');note(['Спуск к воде готов','Пляж открыт · +4 к счастью','Променад открыт'][level])}
  },'action').id='beachBuild'
 }
 dlg.insertAdjacentHTML('beforeend','<p>Морской груз · доставлено '+(t.seaDelivered||0)+' ед. · в пути '+(t.inbound||[]).filter(x=>x.sea).reduce((sum,x)=>sum+x.qty,0)+' ед.</p>')
 if(a.levels[28]){
  btn(dlg,'К причалу',()=>waterView(c,'port'))
  btn(dlg,'Открыть линию между портами',logistics)
  for(let route of Object.values(s.cargo||{}))if(route.mode===2&&[route.from,route.to].includes(id)){
   let other=route.from===id?route.to:route.from
   btn(dlg,'Заказать груз · '+nameOf(other),()=>partner(other))
  }
 }else if(E.locked(t,28))dlg.insertAdjacentHTML('beforeend','<p>Морской порт откроется при 1 000 жителей. Сейчас '+E.population(t)+'.</p>')
 else btn(dlg,'Морской порт · выбрать участок',()=>guideBuilding(28))
}
function cropRows(tile,town,m){
 const P=[],C=[],step=tile.step
 for(let key in town.fields){
  let parcel=tile.lots[key],cell=parcel.cell
  // Clip the furrows to the lot, leaving a shoulder along every street.
  for(let [i,a] of parcel.cell.entries()){
   let b=parcel.cell[(i+1)%parcel.cell.length],x=b.z-a.z,z=a.x-b.x
   if(x*(parcel.v.x-a.x)+z*(parcel.v.z-a.z)>0){x=-x;z=-z}
   cell=clip(cell,x,z,x*a.x+z*a.z-.102*step*Math.hypot(x,z))
  }
  if(cell.length<3)continue
  let angle=tile.c.i*1.7,x=Math.cos(angle),z=Math.sin(angle),w=step*.082
  let values=cell.map(v=>(v.x*x+v.z*z)/w)
  for(let i=Math.floor(Math.min(...values));i<Math.max(...values);i++){
   let row=clip(clip(cell,x,z,(i+1)*w),-x,-z,-i*w)
   let shade=new T.Color((+key%3===0?['#97ac4b','#67883c']:['#efc766','#c29343'])[i&1])
   for(let j=2;j<row.length;j++)tri(surface(row[0],.045),surface(row[j-1],.045),surface(row[j],.045),shade,P,C)
  }
 }
 if(P.length)mesh(m,P,C).name='cropRows'
}
function signature(t){return JSON.stringify([t.lots,t.beach,t.fields,t.zones,t.roads,t.walk,t.cuts,t.sites,t.wards,t.signals,t.routes,lens?t.day:0])}
function dispose(o){o.removeFromParent();o.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.geometry&&![cube,cone,cyl,sphere].includes(m.geometry)){m.geometry.dispose();m.material.dispose()}})}
function buildModels(tile){drain(modelSteps(tile))}
function* modelSteps(tile){
tile.perches=[]
let town=townOf(tile.c.id),m=group(tile.root),{step,rotors}=tile;tile.buildings=m;tile.bldBorn=performance.now();seed=tile.c.i+113
if(!tile.woodsGroup)buildWoods(tile)
if(tile.popGroup){dispose(tile.popGroup);tile.popGroup=null}
if(tile.popRing){dispose(tile.popRing);tile.popRing=null;tile.popRingMat=null}
tile.signalLamps=[]
for(let [key,mode] of Object.entries(town.signals||{})){
let v=tile.nodes[+key];if(!v)continue
let post=group(m,...surface(v,.061).toArray())
post.scale.setScalar(step*.28)
shape(post,'#303941',.27,.45,0,.045,.91,.045)
shape(post,'#253042',.27,.84,0,.16,.4,.14)}
for(let [i,parcel] of tile.ps.entries()){
if(i%40===39){let saved=seed;yield;seed=saved}
let [k,l]=town.lots[i]||[0,0],v=k?(parcel._spot||parcel.v):parcel.v
if(town.fields?.[i])continue
let isPop=k>0&&tile._focusLot===i
let sFactor=parcel._spotSetback??parcel.setback??parcel.fit??1
let size=step*(k===1?.294:isPark(k)?.378:k===29?.38:(k===11||k===9)?.38:.36)*sFactor
// Keep the roofline legible even when the kerb forces a narrow footprint.
let rise=k===9?Math.max(size*1.15,step*.34):k===11?Math.max(size*1.12,step*.305):k===29?Math.max(size*1.18,step*.50):Math.max(size*(k===1?1.17:1.08),step*(k===1?.24:.26))
let surf=surface(v,.038)
let p
if(isPop){tile.popGroup=group(tile.root,surf.x,surf.y,surf.z);p=group(tile.popGroup,0,0,0)}
else p=group(m,surf.x,surf.y,surf.z)
p.plotOrigin=surf;p.safeTree=tile.safeTree;p.scale.set(size,rise,size);p.rotation.y=parcel.front?Math.atan2(parcel.front.x-v.x,parcel.front.z-v.z):-tile.c.i*2.4
if(isPop){
tile.popBorn=-1
let rg=new T.RingGeometry(size*.72,size*1.08,28);rg.rotateX(-Math.PI/2)
tile.popRingMat=new T.MeshBasicMaterial({color:0xffe47a,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false})
tile.popRing=new T.Mesh(rg,tile.popRingMat);tile.popRing.position.copy(surface(v,.08));tile.root.add(tile.popRing)}
if(k===1){
let side=i%2?-1:1
shape(p,'#618656',0,.065,-1.04,1.94,.18,.086)
shape(p,'#49785a',side*.99,.082,-.17,.085,.19,1.76)
shape(p,'#e6dbba',0,.053,.86,.25,.045,.61)
if(i%3!==1)for(let n=0;n<3;n++)shape(p,n%2?'#e99d77':'#f6d486',-side*(.48+n*.165),.12,.87,.13,.14,.17,sphere)
if(i%4===1){shape(p,'#faf2d4',.72,.35,.2,.52,.66,.64);shape(p,'#466278',.73,.71,.2,.61,.11,.76)}
if(i%3===1)tree(p,side*.83,-.81,.94)
}
if(!k&&town.sites?.[i]){
shape(p,'#ab9277',0,.04,0,1.85,.08,1.75)
for(let x of [-.76,.76])for(let z of [-.65,.65])shape(p,'#f5ba5b',x,.61,z,.06,1.22,.06)
for(let h of [.26,.68,1.1])shape(p,'#e8dfcd',0,h,0,1.64,.064,1.41)
shape(p,'#db9042',-.82,1.2,0,.09,2.4,.09);shape(p,'#f9be5f',-.39,2.38,0,1.74,.1,.11)
continue}
if(k){parcel.h=(k===1?customHouse(p,l,i,tile.c):building(p,k,l,i,rotors))*rise}
else{
let a=parcel.fit!=null||i<62||parcel.v.length()>tile.poly[0].length()*E.extent(tile.c.id)*.6?0:rand()<(E.kindOf(tile.c.id)===3?.76:.36)?2:rand()<.45?1:0
if(tile.c.high){for(let j=0;j<a;j++){let x=(rand()-.5)*2.2,z=(rand()-.5)*2.2,h=.98+rand()*1.1;if(!tile.safeTree(p,x,z,h))continue;shape(p,'#24604e',x,h*.33,z,.33*h,h*.77,.33*h,cone);shape(p,'#46846a',x,h*.68,z,.22*h,h*.63,.22*h,cone)}}else if(a){
let grove=granite(v.x*.096,v.z*.096,tile.c.i*.02)
let count=grove>.54?a+3:a
for(let j=0;j<count;j++){
let angle=j*2.4+i,r=.3+Math.sqrt(j)*.45
tree(p,Math.cos(angle)*r,Math.sin(angle)*r,.6+rand()*1.03)}}}}
let fs=rotors.map(f=>{let mat=new T.Matrix4();f.updateWorldMatrix(true,false);m.updateWorldMatrix(true,false);mat.copy(m.matrixWorld).invert().multiply(f.matrixWorld);f.removeFromParent();return [f,mat]})
tile.blockBounds=null
waterfront(tile,town,m);batch(m);if(town.fields)cropRows(tile,town,m);if(tile.popGroup)batch(tile.popGroup);fs.forEach(([f,mat])=>{let hub=group(m);mat.decompose(hub.position,hub.quaternion,hub.scale);hub.add(f);f.position.set(0,0,0)})
for(let [key,mode] of Object.entries(town.signals||{})){
let v=tile.nodes[+key];if(!v)continue
let sp=surface(v,.061),lp=group(m,sp.x,sp.y,sp.z);lp.scale.setScalar(step*.28)
let ewMat=new T.MeshBasicMaterial({color:0x4fdf9b}),nsMat=new T.MeshBasicMaterial({color:0xff7153})
let m1=new T.Mesh(sphere,ewMat);m1.position.set(.27,1.01,.065);m1.scale.setScalar(.075);lp.add(m1)
let m2=new T.Mesh(sphere,nsMat);m2.position.set(.27,.84,.065);m2.scale.setScalar(.065);lp.add(m2)
tile.signalLamps.push({nodeNum:+key,mode,ewMat,nsMat})}
tile.dot.visible=false}
// Retain progress, not meshes, across editor rebuilds and day boundaries.
const savedWalkers=new Map(),savedFleet=new Map(),savedLinks=new Map()
function remember(map,key,value,limit){
map.delete(key);map.set(key,value)
if(map.size>limit)map.delete(map.keys().next().value)}
function samePath(a,b){return a?.pts.length===b?.pts.length&&a.pts.every((p,i)=>p.distanceToSquared(b.pts[i])<1e-7)}
// Unplanned cross-border streets must also participate in the vehicle graph.
function connectNearby(tile){
for(let neighbor of tile.c.near){
let other=cache.get(neighbor.id);if(!other)continue
let [a,b]=tile.c.id<neighbor.id?[tile,other]:[other,tile]
let i=a.c.near.indexOf(b.c),j=b.c.near.indexOf(a.c)
if(a.exits[i]||b.exits[j]||i<0||j<0)continue
let span=Math.min(a.step,b.step),limit=span*3.3,normal=a.c.v.clone().sub(b.c.v).normalize()
function candidates(d,idx){
let edge=d.poly[idx],end=d.poly[(idx+1)%d.poly.length],out=[]
for(let [v,links] of d._roadAdj){
if(segPointDist(edge.x,edge.z,end.x,end.z,v.x,v.z)>limit)continue
let world=globalPoint(d.c,v)
out.push({v,world,offset:world.dot(normal)*R})}
return out}
let A=candidates(a,i),B=candidates(b,j),best=limit,choice
for(let u of A)for(let v of B){
let length=u.world.distanceTo(v.world)*R
if(length>=best||length<.05||u.offset*v.offset>0)continue
let mid=mix(u.world,v.world,u.offset/(u.offset-v.offset)).normalize()
let left=localPoint(a.c,mid),right=localPoint(b.c,mid)
function obstructed(d,p,q){return d.lots.some(l=>l.k&&segPointDist(p.x,p.z,q.x,q.z,l.v.x,l.v.z)<span*.405)}
if(obstructed(a,u.v,left)||obstructed(b,v.v,right))continue
choice=[[a,i,u.v,left],[b,j,v.v,right]];best=length}
if(!choice)continue
for(let [d,k,start,end] of choice){
let path=[start,end],P=[],C=[],width=Math.max(.49,span*.18)
function ribbon(w,y,color){
let n=V(end.z-start.z,0,start.x-end.x).normalize().multiplyScalar(w/2),c=new T.Color(color)
let [u,v,x,z]=[start.clone().add(n),start.clone().sub(n),end.clone().sub(n),end.clone().add(n)].map(p=>surface(p,y))
tri(u,v,x,c,P,C);tri(x,z,u,c,P,C)}
ribbon(width+.09,.036,'#d8d1be');ribbon(width,.05,'#444e5c');ribbon(.022,.058,'#fff9df')
let road=mesh(d.root,P,C,true)
d.exits[k]=path;d.smoothHighways[k]=path
d.shortcuts??=new Map();d.shortcuts.set(k,road)
d._needsSync=true;d.addPavement(start,end,width*.5+.06)
if(d.woodsGroup)buildWoods(d)}
trafficRevision++}}
function drop(tile){
if(typeof CityAtmosphere!=='undefined')CityAtmosphere.onDrop(tile)
for(let k of tile.shortcuts?.keys()||[]){
let n=cache.get(tile.c.near[k].id),j=n?.c.near.indexOf(tile.c),road=n?.shortcuts?.get(j)
if(road){dispose(road);n.shortcuts.delete(j);n.exits[j]=null;n.smoothHighways[j]=[]}}

tile.signalLamps?.forEach(l=>{l.ewMat.dispose();l.nsMat.dispose()})
if(tile.fleet){
remember(savedWalkers,tile.c.id,tile.fleet.people.filter(p=>p.visible),6)
remember(savedFleet,tile.c.id,tile.fleet.vehicles,6)
if(crowd===tile.fleet.crowd){crowd=null;vehicles=[];people=[];crowdTileId=-1}
for(let m of [tile.fleet.body,tile.fleet.lights,tile.fleet.avatar]){m.dispose();m.material.dispose()}
tile.fleet.crowd.removeFromParent();tile.fleet=null}
for(let lk of [...worldLinkSeeded])if(lk.startsWith(tile.c.id+'/')||lk.endsWith('/'+tile.c.id))worldLinkSeeded.delete(lk)
trafficRevision++;worldVehicles=worldVehicles.filter(v=>{
if(!v.meta.ids.includes(tile.c.id))return true
remember(savedLinks,v.key,{meta:v.meta,s:v.s,dir:v.dir,speed:v.speed,wait:v.wait},192)
return false})
dispose(tile.root);cache.delete(tile.c.id)}
function rebuild(focusLot=-1,onlyLevel=false){
let tile=current()
if(onlyLevel&&tile?.buildings&&!tile.inProgress&&zoom>66){
tile.signature=signature(cur())
dispose(tile.buildings);tile.rotors.length=0;tile._focusLot=focusLot
for(let lamp of tile.signalLamps||[]){lamp.ewMat.dispose();lamp.nsMat.dispose()}
buildModels(tile);tile._focusLot=-1;tile.bldBorn=0
if(tile._fx)tile._fx.sig=tile.signature
dirty=true;return}
if(current())drop(current());if(zoom>30){let d=district(byId.get(id));if(focusLot>=0){d.born=0;d._focusLot=focusLot}if(zoom>62)buildModels(d);if(focusLot>=0){d.bldBorn=0;d._focusLot=-1}crowdTileId=-1;if(zoom>105)spawnPeople()}dirty=true}

let streetCam=false
let crowdTileId=-1,crowd=null,vehicles=[],avatar=null,carBodyMesh=null,carLightMesh=null,mark=null,simTime=0
let worldCrowd=null,worldCarBody=null,worldCarLight=null,worldVehicles=[],worldLinkSeeded=new Set()
const MAX_WORLD_V=512
function hideMark(){if(mark){dispose(mark);mark=null}}
function highlight(n){
hideMark();let p=current()?.lots[n];if(!p)return
let arr=[];for(let [j,v] of p.cell.entries())seg(arr,surface(v,.16),surface(p.cell[(j+1)%p.cell.length],.16))
mark=lines(current().root,arr,0xffed67)
}
function lotRoadAnchor(d,lot,adj){
if(!lot||!adj||!adj.size)return null
if(lot.front){
for(let j=0;j<lot.cell.length;j++){
let a=lot.cell[j],b=lot.cell[(j+1)%lot.cell.length]
if(adj.get(a)?.some(([v])=>v===b)&&a.distanceTo(b)>1e-4){
let mid=mix(a,b,.5)
if(mid.distanceToSquared(lot.front)<1e-4)return {edge:[a,b],node:a}}}}
if(lot.gate&&adj.has(lot.gate))return {edge:null,node:lot.gate}
let cNode=lot.cell?.find(n=>adj.has(n));if(cNode)return {edge:null,node:cNode}
return null}
function roadRoute(adj,aNode,bNode){
if(!adj||!aNode||!bNode)return null
if(aNode===bNode)return [aNode]
if(!adj.has(aNode)||!adj.has(bNode))return null
let trees=adj.trees??=new Map(),prev=trees.get(aNode)
if(!prev){
prev=new Map()
let dist=new Map([[aNode,0]]),q=[[0,aNode]]
while(q.length){
let bi=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[bi][0])bi=i
let [curD,u]=q.splice(bi,1)[0]
if(curD>dist.get(u))continue
for(let [v,lv] of adj.get(u)){
let w=u.distanceTo(v)/(lv===3?1.75:lv===2?1.2:0.85),nd=curD+w
if(nd<(dist.get(v)??Infinity)){dist.set(v,nd);prev.set(v,u);q.push([nd,v])}}}
remember(trees,aNode,prev,36)}
if(!prev.has(bNode))return null
let path=[];for(let v=bNode;v;v=prev.get(v))path.unshift(v)
return path}
function buildGaragePath(lotA,lotB,roadNodes){
if(!roadNodes||!roadNodes.length)return null
let out=[]
if(lotA&&!isPark(lotA.k)){
let g0=lotA.v.clone();g0.drive=true;out.push(g0)
if(lotA.front){let f0=lotA.front.clone();f0.drive=true;out.push(f0)}}
let sIdx=0,eIdx=roadNodes.length-1
if(lotA?.front&&!isPark(lotA.k)&&roadNodes.length>=2){
let i=lotA.cell.findIndex((a,k)=>mix(a,lotA.cell[(k+1)%lotA.cell.length],.5).distanceToSquared(lotA.front)<1e-4)
if(i>=0){let ea=lotA.cell[i],eb=lotA.cell[(i+1)%lotA.cell.length]
if((roadNodes[0]===ea&&roadNodes[1]===eb)||(roadNodes[0]===eb&&roadNodes[1]===ea))sIdx=1}}
if(lotB?.front&&!isPark(lotB.k)&&roadNodes.length-sIdx>=2){
let i=lotB.cell.findIndex((a,k)=>mix(a,lotB.cell[(k+1)%lotB.cell.length],.5).distanceToSquared(lotB.front)<1e-4)
if(i>=0){let ea=lotB.cell[i],eb=lotB.cell[(i+1)%lotB.cell.length]
let p1=roadNodes[eIdx],p2=roadNodes[eIdx-1]
if((p1===ea&&p2===eb)||(p1===eb&&p2===ea))eIdx--}}
for(let i=sIdx;i<=eIdx;i++)out.push(roadNodes[i])
if(lotB&&!isPark(lotB.k)){
if(lotB.front){let f1=lotB.front.clone();f1.drive=true;out.push(f1)}
let g1=lotB.v.clone();g1.drive=true;out.push(g1)}
return out}
function buildPathMeta(pts,streets){
if(!pts||pts.length<2)return {totalLen:0,dist:[0],dirX:[0],dirZ:[1],segLen:[0],keys:[''],lvs:[2],nodeNums:[pts?.[0]?.num??-1],drives:[false]}
let dist=[0],dirX=[],dirZ=[],segLen=[],keys=[],lvs=[],drives=[],nodeNums=pts.map(p=>p.num??-1)
for(let i=1;i<pts.length;i++){
let a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
dist.push(dist.at(-1)+(len||1e-4))
segLen.push(len||1e-4);dirX.push(len>1e-5?dx/len:0);dirZ.push(len>1e-5?dz/len:1)
let drv=!!(a.drive&&b.drive)
let k=(a.num!=null&&b.num!=null)?E.link(a.num,b.num):''
drives.push(drv);keys.push(k);lvs.push(drv?1:(streets?.[k]||a.roadLevel||b.roadLevel||2))}
return {pts,totalLen:dist.at(-1),dist,dirX,dirZ,segLen,keys,lvs,nodeNums,drives}}
function samplePath(meta,s,dir=1){
let tot=meta.totalLen
if(tot<1e-4)return {x:meta.pts?.[0]?.x||0,z:meta.pts?.[0]?.z||0,tx:0,tz:1,segIdx:0,nextNodeNum:-1,distToNext:99,edgeKey:'',edgeProg:0,segLen:1,lv:2,dirTag:1,drive:false}
s=Math.max(0,Math.min(tot,s))
let dist=meta.dist,i=1;while(i<dist.length-1&&dist[i]<s)i++
let si=i-1,f=(s-dist[si])/(meta.segLen[si]||1),a=meta.pts[si],b=meta.pts[i]
let x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
let tx=meta.dirX[si]*dir,tz=meta.dirZ[si]*dir
let nextNodeNum=dir>0?meta.nodeNums[i]:meta.nodeNums[si]
let distToNext=dir>0?(dist[i]-s):(s-dist[si])
let aNum=meta.nodeNums[si],bNum=meta.nodeNums[i]
let dirTag=aNum<=bNum?dir:-dir
return {x,z,tx,tz,segIdx:si,nextNodeNum,distToNext,edgeKey:meta.keys[si],edgeProg:dir>0?(s-dist[si]):(dist[i]-s),segLen:meta.segLen[si],lv:meta.lvs[si],dirTag,drive:meta.drives[si]}}
function buildWorldMeta(pts3d,hwIdx=-1){
let dist=[0],segLen=[],dirs=[]
for(let k=1;k<pts3d.length;k++){
let a=pts3d[k-1],b=pts3d[k],len=a.distanceTo(b)||1e-4
dist.push(dist.at(-1)+len);segLen.push(len)
dirs.push(b.clone().sub(a).multiplyScalar(1/len))}
return {pts:pts3d,dist,segLen,dirs,totalLen:dist.at(-1),hwIdx}}
function sampleWorldPath(meta,s,dir=1){
let tot=meta.totalLen
if(tot<1e-4){let p=meta.pts[0];return {x:p.x,y:p.y,z:p.z,fx:0,fy:0,fz:1,segIdx:0}}
s=Math.max(0,Math.min(tot,s))
let dist=meta.dist,i=1;while(i<dist.length-1&&dist[i]<s)i++
let si=i-1,f=(s-dist[si])/(meta.segLen[si]||1),a=meta.pts[si],b=meta.pts[i],d=meta.dirs[si]
return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f,fx:d.x*dir,fy:d.y*dir,fz:d.z*dir,segIdx:si}}
// Rendered geometry is authoritative, including trimmed street corners.
function curvedTrip(d,path){
let out=[]
for(let i=0;i<path.length;i++){
let v=path[i],arc=d.turns.get(v)
if(arc&&i&&i+1<path.length&&path[i-1].clone().sub(v).normalize().dot(path[i+1].clone().sub(v).normalize())<.99999){
let incoming=path[i-1],outgoing=path[i+1]
let forward=incoming.distanceToSquared(arc[0])<incoming.distanceToSquared(arc.at(-1))
for(let j=0;j<arc.length;j++)out.push(arc[forward?j:arc.length-1-j])
}else out.push(v)}
return out.filter((v,i)=>!i||v.distanceToSquared(out[i-1])>1e-10)}
function garage(d,a,b){
if(!a?.front||!b?.front||a.front.distanceToSquared(b.front)<1e-7)return null
let A=lotRoadAnchor(d,a,d._roadAdj),B=lotRoadAnchor(d,b,d._roadAdj)
if(!A?.edge||!B?.edge)return null
let nodes=roadRoute(d._roadAdj,A.node,B.node)
if(!nodes)return null
return curvedTrip(d,buildGaragePath(a,b,nodes))}
// Every link owns one continuous driveway-to-driveway track. No vehicle is
// transferred or reversed at a municipal boundary.
function feeder(d,j){
let tail=d.exits[j]
if(!tail||!tail.length)return null
let hub=tail[0],adj=d._roadAdj
if(!adj.has(hub))return null
let choices=d.lots.filter(p=>p.front&&p.k&&!isPark(p.k)&&p.k!==2)
let shift=(d.c.i+j*7)%Math.max(1,choices.length);choices.push(...choices.splice(0,shift))
for(let p of choices){
let a=lotRoadAnchor(d,p,adj)
if(!a?.edge)continue
let nodes=roadRoute(adj,a.node,hub)
if(!nodes||nodes.length<2)continue
let street=curvedTrip(d,buildGaragePath(p,null,nodes))
let route=street.concat(tail.slice(1)),samples=[]
for(let k=1;k<route.length;k++){
let a=route[k-1],b=route[k],n=Math.ceil(a.distanceTo(b)/5)
for(let i=0;i<n;i++)samples.push(mix(a,b,i/n))}
samples.push(route.at(-1))
return samples.map(v=>surface(v,.052).applyMatrix4(d.root.matrix))}
return null}
function linkTrack(a,i,b,j){
let left=feeder(a,i),right=feeder(b,j)
if(!left||!right)return null
let last=left.at(-1),other=right.at(-1)
if(last.distanceTo(other)>.08)return null
last.lerp(other,.5)
let path=left.concat(right.reverse().slice(1)),meta=buildWorldMeta(path)
meta.seam=meta.dist[left.length-1];meta.ids=[a.c.id,b.c.id]
return meta}
let trafficRevision=0,lastTrafficRevision=-1
function syncWorldTraffic(){
if(!worldCrowd){
worldCrowd=new T.Group();scene.add(worldCrowd)
worldCarBody=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),MAX_WORLD_V*CAR_PARTS);worldCarBody.frustumCulled=false;worldCarBody.castShadow=false;worldCrowd.add(worldCarBody)
worldCarLight=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),MAX_WORLD_V*2);worldCarLight.frustumCulled=false;worldCrowd.add(worldCarLight)}
worldCrowd.visible=true
if(lastTrafficRevision===trafficRevision)return
lastTrafficRevision=trafficRevision
let live=new Set()
for(let d of cache.values())for(let [i,exit] of d.exits.entries()){
if(!exit)continue
let a=d.c.id,b=d.c.near[i].id
if(b<=a)continue
let nb=cache.get(b),j=nb?.c.near.indexOf(d.c)
if(!nb?.exits[j])continue
let lk=a+'/'+b
live.add(lk)
if(worldLinkSeeded.has(lk))continue
let meta=linkTrack(d,i,nb,j)
worldLinkSeeded.add(lk)
if(!meta)continue
let count=Math.min(6,Math.max(2,Math.ceil(meta.totalLen/38)))
for(let k=0;k<count;k++){
let dir=k%2?1:-1,seed=a+b+k,semi=seed%4===0,speed=semi?2.35:2.85
let key=lk+':'+k,prev=savedLinks.get(key),resume=prev&&samePath(meta,prev.meta)
savedLinks.delete(key)
worldVehicles.push({key,lk,meta,s:resume?prev.s:dir>0?0:meta.totalLen,dir:resume?prev.dir:dir,wait:resume?prev.wait:Math.floor(k/2)*2.4,speed:resume?prev.speed:0,baseSpeed:speed,col:['#f6ede0','#d65a4a','#5a9fd4','#f2d16b'][seed%4],topCol:glass,w:semi?.164:.14,h:semi?.14:.095,l:semi?.36:.29,step:Math.min(d.step,nb.step)})}}
worldVehicles=worldVehicles.filter(v=>live.has(v.lk))
if(worldVehicles.length*CAR_PARTS>worldCarBody.instanceMatrix.count){
function grow(mesh){
let next=new T.InstancedMesh(cube,mesh.material,worldVehicles.length*(mesh===worldCarBody?CAR_PARTS:2))
next.frustumCulled=false;mesh.removeFromParent();mesh.dispose();worldCrowd.add(next);return next}
worldCarBody=grow(worldCarBody);worldCarLight=grow(worldCarLight)}}


function signalState(nodeNum,tx,tz,tSim,mode){
let cyc=10,ph=(tSim+nodeNum*2.37)%cyc,ew=Math.abs(tx)>=Math.abs(tz)
let split=mode===2?6.4:4.2
if(ew)return ph<split?'green':ph<split+.8?'amber':'red'
let nsStart=split+.8,nsEnd=9.2
return ph>=nsStart&&ph<nsEnd?'green':ph>=nsEnd?'amber':'red'}
function spawnPeople(defer=false){
let d=current();if(!d)return
// Only publish complete fleets. A partial batch may be suspended while panning.
let task=d.preparingFleet??=planFleet(d,cur())
let end=performance.now()+2.5
do{
let result=task.next()
if(result.done){d.preparingFleet=null;return}
}while(!defer||performance.now()<end)}
function* planFleet(d,t){
let people=[],vehicles=[],avatar,carBodyMesh,carLightMesh,crowd
let old=d.fleet,prior=new Map((savedFleet.get(d.c.id)||[]).map(v=>[v.identity,v]))
savedFleet.delete(d.c.id)
if(old){
for(let v of old.vehicles)prior.set(v.identity,v)
old.crowd.removeFromParent()
for(let m of [old.body,old.lights,old.avatar]){m.dispose();m.material.dispose()}}

let streets=d._streets
let beds=[],work=[],fun=[],serv=[],net=E.network(t)
t.lots.forEach(([k,l],i)=>{if(!net.access[i])return;let a=E.types[k];for(let j=0;j<a[3]*l;j++)beds.push(i);for(let j=0;j<a[2]*l;j++)work.push(i);if(k===5||isPark(k))fun.push(i);if([3,7,14,15,17].includes(k))serv.push([i,k])})
if(!old)yield
work=E.hiring(t,net);let roadPathCache=new Map(),walkPathCache=new Map()
let roadAdj=d._roadAdj,walkAdj=d._walkAdj
function roadTrip(a,b){
let k=a+'/'+b
if(roadPathCache.has(k))return roadPathCache.get(k)
let out=garage(d,d.lots[a],d.lots[b])
if(out)out._meta=buildPathMeta(out,streets)
roadPathCache.set(k,out);return out}
function parkEntry(lot){return isPark(lot.k)?parkPoint(d,lot,0):lot.v}
function pedTrip(a,b){
let k=a+'/'+b
if(walkPathCache.has(k))return walkPathCache.get(k)
let A=d.lots[a],B=d.lots[b],aa=lotRoadAnchor(d,A,walkAdj),bb=lotRoadAnchor(d,B,walkAdj)
let nodes=aa&&bb?roadRoute(walkAdj,aa.node,bb.node):null
let pA=parkEntry(A),pB=parkEntry(B),path=[pA]
if(a!==b&&nodes){
if(A.front&&B.front&&A.front.distanceToSquared(B.front)<.00001)path=[pA,A.front,pB]
else{
let gp=buildGaragePath({...A,v:pA,k:0},{...B,v:pB,k:0},nodes)
path=gp?curvedTrip(d,gp):[pA]}}
path.walk=true
path._meta=buildPathMeta(path,streets)
path.minutes=path._meta.totalLen/d.step;walkPathCache.set(k,path);return path}
// Select a reachable local destination using walking time, seats and the daily routine.
let patrons=new Map(),facilities=d.lots.map((_,i)=>i).filter(i=>net.access[i]&&[5,6,7,8,11,13,30,31].includes(t.lots[i][0]))
let visitCache=new Map()
function choose(home,kinds){
let key=home+'-'+kinds.join(',')
if(!visitCache.has(key)){
let picks=facilities.filter(i=>kinds.includes(t.lots[i][0])).map(i=>{
let trip=pedTrip(home,i)
return [i,trip._meta.totalLen>0?trip.minutes:Infinity]})
visitCache.set(key,picks.filter(p=>isFinite(p[1])))}
let target=home,min=Infinity
for(let [i,m] of visitCache.get(key)){
let score=m+(patrons.get(i)||0)*.35/t.lots[i][1]
if(score<min){target=i;min=score}}
patrons.set(target,(patrons.get(target)||0)+1);return target}
let oldPeds=new Map((old?.people||savedWalkers.get(d.c.id)||[]).map(p=>[p.personKey,p]))
savedWalkers.delete(d.c.id)
let carDrivers=[],streetMod=Math.max(1,Math.ceil(t.pop/24))
for(let i=0;i<t.pop;i++){
if(!old&&i%5===0)yield
let person=t.families?.[i],serial=person?.identity??i,home=person?.home>=0&&net.access[person.home]&&E.types[t.lots[person.home][0]][3]?person.home:beds[i]??0,job=person&&!E.canWork(person)?undefined:work[i]??person?.remote?.stop
let age=person?.age??30,day=t.day||0,rest=(day+serial)%7===0,care=age>60&&(day+serial)%4===0
let shopping=!!person?.meal&&net.access[person.shop]&&(day+serial)%3===0
let main=rest?choose(home,[6,30,31,5]):job??choose(home,age<6?[6,30,31]:age<16?[8]:age<23?[8,13]:[6,30,31,5])
let park=shopping?person.shop:choose(home,care?[7]:(day+serial)%3?[6,30,31]:[5,11]),j=main
let meeting=person?.meeting
if(meeting!=null&&net.access[meeting]&&isPark(t.lots[meeting]?.[0])&&!care){park=meeting;shopping=false}
if(!pedTrip(home,main)._meta.totalLen)j=main=home
if(!pedTrip(main,park)._meta.totalLen||!pedTrip(park,home)._meta.totalLen){park=home;shopping=false}
let agenda=[home,main,park,home]
let pk=t.lots[park][0]
let visit=shopping?'В магазине':isPark(pk)?(park===meeting?'Встреча в парке':'В парке'):({5:'В кафе',7:'В клинике',11:'На рынке'})[pk]||'Дома'
let activity=main===home?'Дома':!rest&&job!=null?'На работе':[8,13].includes(t.lots[main][0])?'На занятиях':'На прогулке'

let paths=[pedTrip(home,j),pedTrip(j,park),pedTrip(park,home)]
let p={personKey:(person?.origin??d.c.id)+'/'+serial,serial,home,job,park,agenda,activity,visit,name:residentName(person||{identity:serial,origin:d.c.id})+(i>=288?' '+(1+Math.floor(i/288)):''),shopping,role:E.workStatus(person)||(person?.remote?'Работа · '+nameOf(person.remote.id):job==null?'Ищет работу':jobs[t.lots[job][0]]),paths,v:V(),walkSpeed:.174+(i%7)*.009,sideSign:i%2?1:-1,meetSlot:park===meeting?person?.meetSlot:undefined,shiftOff:park===meeting?0:((serial*2.71)%8.4)-3.6,showStreet:i<24||(i%streetMod===0),simS:-1,phaseId:-9,carIdx:-1,status:'Дома'}
let prev=oldPeds.get(p.personKey)
let line=E.canWork(person)&&t.lines?.[person?.bus]
if(line&&!line.suspended&&main===job&&net.access[line.i]&&net.access[line.j]){
p.shuttle={prefix:'bus/'+line.i+'/'+line.j+'/',start:line.i,end:line.j,to:pedTrip(home,line.i),last:pedTrip(line.j,job),phase:'start'}
let second=t.lines?.[person.transfer]
if(second&&!second.suspended)p.shuttle.next={prefix:'bus/'+second.i+'/'+second.j+'/',start:second.i,end:second.j,to:pedTrip(line.j,second.i),last:pedTrip(second.j,job),phase:'walk',dist:0}}
if(prev?.shuttle&&prev.shuttle.phase!=='start'&&prev.shuttle.phase!=='done'&&prev.job===job&&prev.home===home&&prev.shuttle.prefix===p.shuttle?.prefix){
Object.assign(p.shuttle,{phase:prev.shuttle.phase,coach:prev.shuttle.coach,dist:prev.shuttle.dist})
p.initialized=true;p.phaseId=0;p.enRoute=true}

if(!p.enRoute&&prev?.visible&&prev.simS>=0&&prev.agenda[prev.phaseId+1]!=null){
let leg=prev.phaseId
if(leg>=0&&leg<=2){
p.agenda[leg]=prev.agenda[leg];p.agenda[leg+1]=prev.agenda[leg+1]
p.paths[leg]=prev.paths[leg];p.initialized=true;p.enRoute=prev.enRoute;p.simS=prev.simS;p.phaseId=leg;p.lastSeen=prev.lastSeen
if(leg<2)p.paths[leg+1]=pedTrip(p.agenda[leg+1],p.agenda[leg+2])}}
if(person?.bus==null&&!(prev?.visible&&prev.simS>=0)&&paths[0]._meta.totalLen>d.step*3.2&&carDrivers.length<Math.min(6,Math.max(2,Math.round(t.pop/43))))carDrivers.push(i)
people.push(p)}
if(following>=people.length)following=-1
let seenRun=new Set(),truckN=0
for(let run of [...(t.runs||[])].sort((a,b)=>Number(b.i===t.unloaded?.i&&b.r===1)-Number(a.i===t.unloaded?.i&&a.r===1))){
if(run.r<0)continue
if(truckN>=4)break
let rk=run.i+'>'+run.j
if(seenRun.has(rk))continue
let path=garage(d,d.lots[run.i],d.lots[run.j])
if(!path||path.length<2)continue
let fwd=buildPathMeta(path,streets),rev=buildPathMeta(path.slice().reverse(),streets)
if(fwd.totalLen<.5)continue
seenRun.add(rk)
let cargoCol=['#ffba3a','#ffebaf','#ba8141','#ae7348','#924c37','#888888','#bfd7e2','#3087bf','#624579'][run.r]||'#ffba3a'
vehicles.push({kind:'truck',identity:'truck'+run.i+'/'+run.j+'/'+run.r,loops:[fwd,rev],leg:0,meta:fwd,s:0,wait:truckN*1.35,dir:1,speed:1.7,col:run.r===1?'#258e82':cargoCol,topCol:run.r===1?'#fff3cb':cream,w:.17,h:.13,l:.37,braking:false,ownerIdx:-1});truckN++}
for(let [idx,line] of (t.lines||[]).entries()){
if(line.suspended||!net.access[line.i]||!net.access[line.j])continue
let fwd=roadTrip(line.i,line.j),back=roadTrip(line.j,line.i)
let nodes=line.path?.map(n=>d.nodes[n])
if(nodes?.length>1&&nodes.every((v,i)=>v&&(!i||d._roadAdj.get(v)?.some(([w])=>w===nodes[i-1])))&&d.lots[line.i].cell.includes(nodes[0])&&d.lots[line.j].cell.includes(nodes.at(-1))){
let path=curvedTrip(d,buildGaragePath(d.lots[line.i],d.lots[line.j],nodes))
if(path?.length>1){fwd={_meta:buildPathMeta(path,streets)};back={_meta:buildPathMeta(path.slice().reverse(),streets)}}}
if(!fwd||!back)continue
let loops=[fwd._meta,back._meta]
for(let n=0;n<line.size;n++)vehicles.push({kind:'bus',identity:'bus/'+line.i+'/'+line.j+'/'+n,loops,leg:n,meta:loops[n],s:0,wait:n*.8,dir:1,speed:1.45,col:['#16c8bb','#f7aa3b','#a38bf6'][idx],topCol:'#203554',w:.19,h:.15,l:.42,braking:false,ownerIdx:-1})}
for(let [ci,pi] of carDrivers.entries()){
if(!old&&ci%6===0)yield
let p=people[pi],c0=roadTrip(p.home,p.agenda[1]),c1=roadTrip(p.agenda[1],p.park),c2=roadTrip(p.park,p.home)
let loops=null
if(c0&&c1&&c2)loops=[c0._meta,c1._meta,c2._meta]
else if(c0&&p.park===p.home){let cRet=roadTrip(p.agenda[1],p.home);if(cRet)loops=[c0._meta,cRet._meta]}
if(!loops)continue
p.carIdx=vehicles.length
let meta=loops[0]
vehicles.push({kind:'car',identity:'car'+p.personKey,loops,leg:0,meta,s:0,wait:ci*.95,dir:1,speed:1.8,col:['#a6d4dc','#e35b4a','#fff2dc','#f0c965','#6ab0d6','#b7a5e8'][ci%6],topCol:glass,w:.14,h:.09,l:.29,braking:false,ownerIdx:pi})}
for(let [si,[lotIdx,kind]] of serv.slice(0,3).entries()){
let dst=beds[(si*7)%Math.max(1,beds.length)]??0
if(dst===lotIdx||isPark(t.lots[dst]?.[0]))continue
let cFwd=roadTrip(lotIdx,dst),cRev=roadTrip(dst,lotIdx)
if(!cFwd||!cRev||cFwd._meta.totalLen<1)continue
let sCol=kind===7?'#f5f7fa':kind===14?'#e04a38':'#45c4b0',tCol=kind===7?'#eb4d55':kind===14?'#ffda70':glass
vehicles.push({kind:'service',identity:'service'+lotIdx,loops:[cFwd._meta,cRev._meta],leg:0,meta:cFwd._meta,s:0,wait:si*1.6,dir:1,speed:1.95,col:sCol,topCol:tCol,w:.19,h:.125,l:.38,braking:false,ownerIdx:-1})}
crowd=group(d.root)
avatar=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),Math.max(1,people.length*29));avatar.frustumCulled=false;avatar.castShadow=false;crowd.add(avatar)
for(let v of vehicles){
let prev=prior.get(v.identity)
if(!prev||!v.loops[prev.leg])continue
let m=v.loops[prev.leg]
if(!samePath(m,prev.meta))continue
Object.assign(v,{s:prev.s,speed:prev.speed,wait:prev.wait,leg:prev.leg,meta:m})
prior.delete(v.identity)}
// Finish superseded deliveries at the original door if the road still exists.
// A car at the garage exit may have a committed trip but zero lane distance.
for(let prev of prior.values())if(!prev.parked&&prev.wait<=0&&(prev.s>0||prev.pose||(old&&old.day!==t.day&&!prev.retiring))){
prev.retiring=true;prev.ownerIdx=-1;if(!prev.retiringId)prev.identity=prev.retiringId='retired:'+prev.identity;vehicles.push(prev)}
let maxV=Math.max(1,vehicles.length)
carBodyMesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),maxV*CAR_PARTS);carBodyMesh.frustumCulled=false;carBodyMesh.castShadow=false;crowd.add(carBodyMesh)
carLightMesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),maxV*2);carLightMesh.frustumCulled=false;crowd.add(carLightMesh)
carBodyMesh.count=carLightMesh.count=avatar.count=0
d.fleet={crowd,vehicles,avatar,body:carBodyMesh,lights:carLightMesh,people,day:t.day}
d.lastDay=t.day;bindFleet(d);resetTraffic();driveFleet(d,0,false);walkCity(d,people,avatar,vehicles,following)}
function bindFleet(d){
let f=d.fleet
crowd=f.crowd;avatar=f.avatar;carBodyMesh=f.body;carLightMesh=f.lights;vehicles=f.vehicles;people=f.people;crowdTileId=d.c.id}
function nearestRoadNode(adj,v){
if(!adj||!adj.size)return null
if(v&&adj.has(v))return v
if(!v)return adj.keys().next().value
let best=null,bestD=Infinity
for(let n of adj.keys()){let dd=n.distanceToSquared(v);if(dd<bestD){bestD=dd;best=n}}
return best}
let mt=new T.Matrix4(),qtn=new T.Quaternion(),vPos=new T.Vector3(),vScl=new T.Vector3(),vUp=new T.Vector3(),vFwd=new T.Vector3(),vLeft=new T.Vector3(),color=new T.Color(),ticker=0
function at(path,t){
if(path.length===1)return path[0].clone()
if(!path.dist){let d=[0];for(let i=1;i<path.length;i++)d.push(d[i-1]+path[i-1].distanceTo(path[i]));path.dist=d}
let dist=path.dist,x=Math.max(0,Math.min(1,t))*dist.at(-1),i=1
while(i<dist.length-1&&dist[i]<x)i++
return mix(path[i-1],path[i],(x-dist[i-1])/(dist[i]-dist[i-1]||1))}
// One shared right-of-way table for both city streets and through traffic.
// Rectangles are in planet coordinates, so adjacent tile frames need no handoff.
const occupancy=new Map(),priorityGrid=new Map()
function occupy(v,p,grid=occupancy){
let k=Math.floor(p.x)*65536+Math.floor(p.z)
if(!grid.has(k))grid.set(k,[])
grid.get(k).push([v,p])}
function resetTraffic(){
occupancy.clear();priorityGrid.clear()
for(let v of worldVehicles)if(v.pose&&v.pose.s===v.s)occupy(v,v.pose)
for(let d of cache.values())if(d.fleet&&d.root.visible)for(let v of d.fleet.vehicles)if(v.pose&&zoom>115)occupy(v,v.pose)}
function blocked(v,p,grid=occupancy){
let x=Math.floor(p.x),z=Math.floor(p.z)
for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
let set=grid.get(i*65536+j);if(!set)continue
for(let [u,q] of set){
if(u===v||grid===occupancy&&u.pose!==q||p.distanceToSquared(q)>.52)continue
if(grid===priorityGrid&&p.f.dot(q.f)<-.55)continue
if(grid===priorityGrid&&u.hold!=null&&simTime-u.hold>.65&&((v.stuck||0)>(u.stuck||0)+.15||((v.stuck||0)===(u.stuck||0)&&String(u.identity||'')>String(v.identity||''))))continue
let delta=V().subVectors(p,q),clear=false
for(let axis of [p.f,p.r,q.f,q.r]){
let span=(v.l*Math.abs(axis.dot(p.f))+v.w*Math.abs(axis.dot(p.r))+u.l*Math.abs(axis.dot(q.f))+u.w*Math.abs(axis.dot(q.r)))*.5
if(Math.abs(delta.dot(axis))>span+.024){clear=true;break}}
if(!clear)return true}}
return false}
function lanePose(v,d,s){
let m=v.meta,p,f,r
if(d){
let a=samplePath(m,s),b=samplePath(m,s+.17),c=samplePath(m,s-.17)
let yaw=Math.atan2(b.x-c.x,b.z-c.z),x=Math.sin(yaw),z=Math.cos(yaw)
let lane=Math.min(d.step*.072,Math.max(v.w*.74+.036,d.step*.060))*smooth(0,.42,Math.min(s,m.totalLen-s))
p=surface(V(a.x-z*lane,0,a.z+x*lane),.065);p.local=p.clone();p.yaw=yaw
p.applyMatrix4(d.root.matrix);f=V(x,0,z).transformDirection(d.root.matrix);r=V(z,0,-x).transformDirection(d.root.matrix)
}else{
let a=sampleWorldPath(m,s),b=sampleWorldPath(m,s+.17*v.dir),c=sampleWorldPath(m,s-.17*v.dir)
p=V(a.x,a.y,a.z);let n=p.clone().normalize()
f=V(b.x-c.x,b.y-c.y,b.z-c.z);f.addScaledVector(n,-n.dot(f)).normalize()
r=V().crossVectors(n,f).normalize()
p.addScaledVector(r,-Math.max(v.w*.62+.034,Math.min(.19,v.step*.05))*smooth(0,.5,Math.min(s,m.totalLen-s))).addScaledVector(n,.018)}
p.f=f;p.r=r;return p}
function advanceLane(v,d,travel,dt){
 // Back up along the same lane only when there is a clear corridor behind.
 if(v.pose&&dt>0){
 if(v.pauseUntil>simTime){v.speed=0;return true}
 if(v.stuck>2.7&&!v.reverseLeft&&simTime>(v.retryAt||0)){
 v.reverseLeft=.55;v.retryAt=simTime+5}
 if(v.reverseLeft){
 let step=Math.min(v.reverseLeft,.44*dt,.045),next=v.s-(d?1:v.dir)*step
 let p=next>.01&&next<v.meta.totalLen-.01?lanePose(v,d,next):null
 if(p&&!blocked(v,p)&&!blocked(v,p,priorityGrid)){
 v.s=p.s=next;v.pose=p;occupy(v,p);v.reverseLeft-=step
 }else v.reverseLeft=0
 v.speed=0;v.braking=true
 if(!v.reverseLeft)v.pauseUntil=simTime+.75
 return true}}

let sign=d?1:v.dir,remain=sign>0?v.meta.totalLen-v.s:v.s
if(!v.pose||v.pose.s!==v.s){
v.pose=null;let start=lanePose(v,d,v.s)
if(blocked(v,start)||blocked(v,start,priorityGrid)){v.speed=0;return false}
if(v.s===0||v.s===v.meta.totalLen){
for(let i=.23;i<Math.min(1.25,remain);i+=.23)if(blocked(v,lanePose(v,d,v.s+sign*i))||blocked(v,lanePose(v,d,v.s+sign*i),priorityGrid)){v.speed=0;return false}}
v.pose=start;start.s=v.s;occupy(v,start)}
// Reserve a short corridor across merging lanes before moving into it.
// Queue order stays stable until the leading car clears the conflict.
if(travel>0){
if(!v.scan||v.scan.m!==v.meta||v.scan.dir!==sign||Math.abs(v.scan.s-v.s)>.105){
let scan=v.scan={m:v.meta,s:v.s,dir:sign,pts:[]}
for(let offset=.20;offset<=.44;offset+=.22)scan.pts.push(lanePose(v,d,v.s+sign*Math.min(offset,remain)))}
let path=v.scan.pts
let busy=!v.yieldBypass&&path.some(p=>blocked(v,p)||blocked(v,p,priorityGrid))
if(busy){
v.hold??=simTime
v.speed=0;v.braking=true;return true
}else{
v.hold=null
for(let p of path)occupy(v,p,priorityGrid)}}
let end=Math.min(travel,remain),steps=Math.ceil(end/.085)
for(let j=0;j<steps;j++){
let next=v.s+sign*end/steps,p=lanePose(v,d,next)
if(blocked(v,p)){v.speed=0;v.braking=true;break}
v.s=p.s=next;v.pose=p;occupy(v,p)}

return true}
// Additional close-up instances share the body batch and the road tangent.
// Reserve space for trim and fallback wheels if the cylinder batch fills.
const CAR_PARTS=18
const detailMatrix=new T.Matrix4(),detailPosition=new T.Vector3()
// The same wheel batch receives local fleet poses and intercity world poses.
const wheels=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,12),new T.MeshLambertMaterial(),4096)
wheels.count=0;wheels.frustumCulled=false;scene.add(wheels)
const contact=new T.InstancedMesh(new T.CircleGeometry(1,12).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x162238,transparent:true,opacity:.31,depthWrite:false}),1024)
contact.renderOrder=1;contact.frustumCulled=false;contact.count=0;scene.add(contact)
const jointRotation=new T.Quaternion(),jointAxis=V(1,0,0)
function axle(pos,x,y,z,w,l,side,end,root){
 const radius=Math.min(.036,w*.22)
 for(let hub of [false,true]){
  detailPosition.copy(pos).addScaledVector(x,side*w*(hub?.56:.465)).addScaledVector(y,radius).addScaledVector(z,end*l*.302)
  const r=hub?radius*.57:radius
  detailMatrix.makeBasis(z,x,y).scale(vScl.set(r,w*(hub?.028:.18),r)).setPosition(detailPosition)
  if(root)detailMatrix.premultiply(root.matrix)
  wheels.setMatrixAt(wheels.count,detailMatrix);wheels.setColorAt(wheels.count++,color.set(hub?'#b9c6c8':'#202534'))
 }
}
function carTrim(mesh,index,v,pos,rightAxis,normal,forward,root=null){
 const {w,h,l}=v
 if(contact.count<contact.instanceMatrix.count){
  detailPosition.copy(pos).addScaledVector(normal,.001)
  detailMatrix.makeBasis(rightAxis,normal,forward).scale(vScl.set(w*.7,1,l*.61)).setPosition(detailPosition)
  if(root)detailMatrix.premultiply(root.matrix)
  contact.setMatrixAt(contact.count++,detailMatrix)
 }
 function panel(x,y,z,width,height,length,tint){
  detailPosition.copy(pos).addScaledVector(rightAxis,x).addScaledVector(normal,y).addScaledVector(forward,z)
  detailMatrix.makeBasis(rightAxis,normal,forward).scale(vScl.set(width,height,length)).setPosition(detailPosition)
  mesh.setMatrixAt(index,detailMatrix);mesh.setColorAt(index++,color.set(tint))
 }
 const bus=v.kind==='bus',truck=v.kind==='truck',roof=h+(truck?.094:.063)
 panel(0,roof,-l*.08,w*.87,.018,l*(bus?.8:truck?.7:.42),bus?'#fff0cf':v.col)
 panel(0,h+.026,-l*.10,w*.86,.061,.014,'#253548')
 for(let side of [-1,1]){
  for(let end of [-1,1]){
   if(wheels.count+2<=wheels.instanceMatrix.count)axle(pos,rightAxis,normal,forward,w,l,side,end,root)
   else panel(side*w*.46,.029,end*l*.306,.029,.058,.056,'#202637')
  }
  panel(side*w*.31,h*.68,l*.496,w*.25,.029,.013,'#fff2c5')
  panel(side*w*.33,h*.69,-l*.496,w*.21,.031,.014,'#dc4234')
 }
 panel(0,h*.39,l*.496,w*.52,.023,.013,'#253145')
 panel(0,.033,-l*.496,w*.96,.018,.019,'#334255')
 panel(0,.054,-l*.503,w*.35,.015,.013,'#fff1c5')
 panel(0,.034,l*.498,w*.92,.014,.012,'#758294')
 if(!bus&&!truck)panel(0,h+.012,l*.203,w*.81,.022,.026,'#364c60')
 if(v.kind==='service')panel(0,roof+.018,0,w*.56,.022,.028,'#ff9638')
 return index
}
function animateWorldTraffic(simDt,nightLights){
syncWorldTraffic();resetTraffic()
let buckets=new Map(),bCount=0,lCount=0
for(let v of worldVehicles){
let key=v.lk+':'+v.dir
if(!buckets.has(key))buckets.set(key,[])
buckets.get(key).push(v)}
for(let list of buckets.values()){
list.sort((a,b)=>(b.s-a.s)*a.dir||a.wait-b.wait)
let ahead=null
for(let v of list){
let {meta,dir}=v
if(v.wait>0){v.wait-=simDt;continue}
let gap=ahead?(ahead.s-v.s)*dir:Infinity
let desired=Math.min(Math.min(v.s,meta.totalLen-v.s)<1.1?.72:v.baseSpeed,Math.max(0,(gap-.63)*1.8)),braking=desired<v.speed
v.speed+=(desired-v.speed)*Math.min(1,simDt*3)
let prevS=v.s
v.yieldBypass=(v.stuck||0)>1.6
let ok=advanceLane(v,null,Math.min(v.speed*simDt,Math.max(0,gap-.58)),simDt)
let moved=ok&&Math.abs(v.s-prevS)>1e-4
if(!moved&&simDt>0){
v.stuck=(v.stuck||0)+simDt
if(!v.pose&&v.stuck>3.5){v.pose=null;v.hold=null;v.yieldBypass=false;v.s=dir>0?0:meta.totalLen;v.wait=2.0;v.speed=0;v.stuck=0;continue}
}else if(moved){v.stuck=0;v.hold=null;v.yieldBypass=false}
if(!ok)continue
if(v.s>=meta.totalLen-1e-7&&dir>0||v.s<=1e-7&&dir<0){
v.s=dir>0?meta.totalLen:0;v.pose=null;v.dir=-dir;v.wait=1.8;v.speed=0;continue}
ahead=v
if(!meta.ids.some(id=>cache.get(id)?.root.visible))continue
vPos.copy(v.pose);vUp.copy(vPos).normalize();vFwd.copy(v.pose.f);vLeft.copy(v.pose.r)
mt.makeBasis(vLeft,vUp,vFwd)
vScl.set(v.w,v.h-.022,v.l);mt.scale(vScl)
mt.setPosition(detailPosition.copy(vPos).addScaledVector(vUp,v.h*.5+.011))
if(bCount+2<=worldCarBody.instanceMatrix.count){
worldCarBody.setMatrixAt(bCount,mt);worldCarBody.setColorAt(bCount++,color.set(v.col))
mt.makeBasis(vLeft,vUp,vFwd);vScl.set(v.w*.82,.06,v.l*(v.kind==='bus'?.82:.56));mt.scale(vScl)
let topY=v.h+.028
mt.setPosition(vPos.x+vUp.x*topY-vFwd.x*v.l*.08,vPos.y+vUp.y*topY-vFwd.y*v.l*.08,vPos.z+vUp.z*topY-vFwd.z*v.l*.08)
worldCarBody.setMatrixAt(bCount,mt);worldCarBody.setColorAt(bCount++,color.set(v.topCol))
if(zoom>520&&vPos.distanceToSquared(target)<2500)bCount=carTrim(worldCarBody,bCount,v,vPos,vLeft,vUp,vFwd)}
if(nightLights&&lCount+2<=worldCarLight.instanceMatrix.count){
mt.makeBasis(vLeft,vUp,vFwd);vScl.set(v.w*.76,.032,.04);mt.scale(vScl)
mt.setPosition(vPos.x+vUp.x*.055+vFwd.x*v.l*.51,vPos.y+vUp.y*.055+vFwd.y*v.l*.51,vPos.z+vUp.z*.055+vFwd.z*v.l*.51)
worldCarLight.setMatrixAt(lCount,mt);worldCarLight.setColorAt(lCount++,color.set('#fff3c4'))}
if((braking||(nightLights&&v.speed<.25))&&lCount+1<=worldCarLight.instanceMatrix.count){
mt.makeBasis(vLeft,vUp,vFwd);vScl.set(v.w*.76,.032,.036);mt.scale(vScl)
mt.setPosition(vPos.x+vUp.x*.06-vFwd.x*v.l*.51,vPos.y+vUp.y*.06-vFwd.y*v.l*.51,vPos.z+vUp.z*.06-vFwd.z*v.l*.51)
worldCarLight.setMatrixAt(lCount,mt);worldCarLight.setColorAt(lCount++,color.set('#ff3d47'))}}
}
worldCarBody.visible=bCount>0;worldCarBody.count=bCount;worldCarBody.instanceMatrix.needsUpdate=true;if(worldCarBody.instanceColor)worldCarBody.instanceColor.needsUpdate=true
worldCarLight.visible=lCount>0;worldCarLight.count=lCount;worldCarLight.instanceMatrix.needsUpdate=true;if(worldCarLight.instanceColor)worldCarLight.instanceColor.needsUpdate=true}
function driveFleet(d,simDt,nightLights){
let {vehicles,body:carBodyMesh,lights:carLightMesh}=d.fleet
carBodyMesh.castShadow=zoom>900&&d===current()
let t=townOf(d.c.id),signals=t.signals||{},crossings=d._crossings
for(let sl of d.signalLamps||[]){
let ewSt=signalState(sl.nodeNum,1,0,simTime,sl.mode),nsSt=signalState(sl.nodeNum,0,1,simTime,sl.mode)
sl.ewMat.color.setHex(ewSt==='green'?0x4fdf9b:ewSt==='amber'?0xfadc69:0xff654a)
sl.nsMat.color.setHex(nsSt==='green'?0x4fdf9b:nsSt==='amber'?0xfadc69:0xff654a)}
let samples=vehicles.map(v=>samplePath(v.meta,v.s,v.dir))
let buckets=new Map()
for(let i=0;i<vehicles.length;i++){
let sp=samples[i];if(!sp.edgeKey||vehicles[i].parked||vehicles[i].wait>0)continue
let bk=sp.edgeKey+':'+sp.dirTag;if(!buckets.has(bk))buckets.set(bk,[]);buckets.get(bk).push(i)}
let bodyCount=0,lightCount=0
for(let i=0;i<vehicles.length;i++){
let v=vehicles[i];if(v.parked)continue;if(v.wait>0){v.wait-=simDt;continue}
if(!v.pose&&!v.s&&v.ownerIdx>=0){
let p=d.fleet.people[v.ownerIdx],ht=(solarHour(d.c.v)+p.shiftOff+24)%24
let slot=ht<6?-1:ht<14.5?0:ht<19?1:2
let window=v.leg===1&&v.loops.length===2?2:v.leg
if(v.leg===0?slot!==0:slot>=0&&slot<window)continue}
let sp=samples[i],maxSpd=sp.drive?.85:(v.kind==='bus'?1.55:v.kind==='truck'?1.75:v.kind==='service'?2.05:[1.45,1.85,2.55][(sp.lv||2)-1])
let roadLoad=sp.edgeKey?(t.traffic?.[sp.edgeKey]||0)/((sp.lv===3?90:48)*(t.fund?.[2]||100)/100):0
if(sp.drive)maxSpd=Math.min(maxSpd,.68)
let desired=maxSpd/(1+.42*Math.min(2,roadLoad)),braking=false,atSignal=false
if(!sp.drive&&sp.nextNodeNum>=0&&sp.distToNext<.78&&sp.distToNext>.14){
let sigMode=signals[sp.nextNodeNum]
if(sigMode){let st=signalState(sp.nextNodeNum,sp.tx,sp.tz,simTime,sigMode);if(st==='red'||st==='amber'){desired=0;braking=true;atSignal=true}}
else if((crossings?.get(d.nodes[sp.nextNodeNum])||0)>=3&&sp.distToNext<.45){desired*=.68}}
let bk=sp.edgeKey?sp.edgeKey+':'+sp.dirTag:null
if(bk){
let aheadDist=Infinity,aheadSpd=desired
for(let j of buckets.get(bk)){
if(j===i||!vehicles[j].pose)continue
let sp2=samples[j],gap=sp2.edgeProg-sp.edgeProg
if(gap>0&&gap<aheadDist){aheadDist=gap;aheadSpd=vehicles[j].speed}}
if(aheadDist<.55){desired=0;braking=true}
else if(aheadDist<1.15){desired=Math.min(desired,aheadSpd);if(aheadDist<.8)braking=true}}
v.speed+=(desired-v.speed)*Math.min(1,simDt*(desired<v.speed?5.5:2.4))
if(v.speed<.02&&desired===0)v.speed=0
v.braking=braking
let prevS=v.s
v.yieldBypass=(v.stuck||0)>1.5
let ok=advanceLane(v,d,v.speed*simDt,atSignal?0:simDt)
let moved=ok&&Math.abs(v.s-prevS)>1e-4
if(!moved&&!atSignal&&simDt>0&&(v.pose||v.wait<=0)){
v.stuck=(v.stuck||0)+simDt
if(!v.pose&&v.stuck>3.2){if(v.retiring){v.parked=true;continue}v.pose=null;v._pos=null;v.hold=null;v.yieldBypass=false;v.leg=(v.leg+1)%v.loops.length;v.meta=v.loops[v.leg];v.s=0;v.wait=2.0+(i%4)*.65;v.speed=0;v.stuck=0;continue}
}else if(moved){v.stuck=0;v.hold=null;v.yieldBypass=false}
if(!ok)continue
if(v.s>=v.meta.totalLen-1e-7){v.pose=null;v._pos=null
if(v.retiring){v.parked=true;continue}

v.leg=(v.leg+1)%v.loops.length;v.meta=v.loops[v.leg];v.s=0;v.wait=v.kind==='bus'?2.4:.8;v.speed=0;continue}
let gp=v.pose.local,targetYaw=v.pose.yaw
if(v.yaw==null)v.yaw=targetYaw
let da=((targetYaw-v.yaw+pi*3)%tau)-pi
v.yaw+=da*Math.min(1,simDt*12)
let yaw=v.yaw
sp.tx=Math.sin(yaw);sp.tz=Math.cos(yaw)
qtn.setFromAxisAngle(up,yaw)
let isFollow=d===current()&&v.ownerIdx>=0&&v.ownerIdx===following
vPos.set(gp.x,gp.y+v.h*.5+.011,gp.z);vScl.set(v.w,v.h-.022,v.l);mt.compose(vPos,qtn,vScl)
carBodyMesh.setMatrixAt(bodyCount,mt);carBodyMesh.setColorAt(bodyCount++,color.set(isFollow?'#ffee48':v.col))
vPos.set(gp.x-sp.tx*v.l*.08,gp.y+v.h+.028,gp.z-sp.tz*v.l*.08);vScl.set(v.w*(v.kind==='truck'?.96:.82),v.kind==='truck'?.12:.06,v.l*(v.kind==='bus'?.82:v.kind==='truck'?.69:.56));mt.compose(vPos,qtn,vScl)
carBodyMesh.setMatrixAt(bodyCount,mt);carBodyMesh.setColorAt(bodyCount++,color.set(v.topCol))
if(zoom>520&&d===current())bodyCount=carTrim(carBodyMesh,bodyCount,v,gp,vLeft.set(sp.tz,0,-sp.tx),up,vFwd.set(sp.tx,0,sp.tz),d.root)
v._pos=gp
if(nightLights){
vPos.set(gp.x+sp.tx*v.l*.51,gp.y+.055,gp.z+sp.tz*v.l*.51);vScl.set(v.w*.76,.032,.04);mt.compose(vPos,qtn,vScl)
carLightMesh.setMatrixAt(lightCount,mt);carLightMesh.setColorAt(lightCount++,color.set('#fff3c4'))}
if(v.braking||(nightLights&&v.speed<.25)){
vPos.set(gp.x-sp.tx*v.l*.51,gp.y+.06,gp.z-sp.tz*v.l*.51);vScl.set(v.w*.76,.032,.036);mt.compose(vPos,qtn,vScl)
carLightMesh.setMatrixAt(lightCount,mt);carLightMesh.setColorAt(lightCount++,color.set('#ff3d47'))}}
carBodyMesh.visible=bodyCount>0;carBodyMesh.count=bodyCount;carBodyMesh.instanceMatrix.needsUpdate=true;if(carBodyMesh.instanceColor)carBodyMesh.instanceColor.needsUpdate=true
carLightMesh.visible=lightCount>0;carLightMesh.count=lightCount;carLightMesh.instanceMatrix.needsUpdate=true;if(carLightMesh.instanceColor)carLightMesh.instanceColor.needsUpdate=true
}
function animatePeople(dt=.033){
wheels.count=contact.count=0
try{updateStreetLife(dt)}finally{
 contact.visible=contact.count>0;if(contact.visible)contact.instanceMatrix.needsUpdate=true
 wheels.visible=wheels.count>0
 if(wheels.visible){wheels.instanceMatrix.needsUpdate=true;wheels.instanceColor.needsUpdate=true}
}}
// A single local flock takes off from the nearest accepted canopy.
let flock,flightAge=10,flockZoom=0
function updateFlock(dt){
 const d=current(),leaving=dt>0&&zoom<flockZoom&&flockZoom>850
 flockZoom=zoom
 if(zoom<160||!d){if(flock)flock.visible=false;flightAge=10;return}
 if(leaving&&flightAge>=9&&d.perches?.length){
  const eye=center.clone().multiplyScalar(R).applyMatrix4(d.root.matrix.clone().invert())
  let perch,dist=25
  for(const v of d.perches){
   const l=Math.hypot(v.x-eye.x,v.z-eye.z)
   if(l>=dist)continue
   const ndc=v.clone().applyMatrix4(d.root.matrix).project(cam)
   if(Math.abs(ndc.x)<.86&&Math.abs(ndc.y)<.84){dist=l;perch=v}
  }
  if(perch&&dist<4.6){
   if(!flock){
    flock=new T.Group();scene.add(flock)
    const geo=new T.SphereGeometry(1,7,5)
    for(let i=0;i<6;i++){
     const bird=new T.Group(),mat=new T.MeshLambertMaterial({color:i%3?0x283042:0x586478})
     flock.add(bird)
     const body=new T.Mesh(geo,mat);body.scale.set(.032,.027,.084);bird.add(body)
     for(const side of [-1,1]){
      const pivot=new T.Group(),wing=new T.Mesh(geo,mat)
      wing.scale.set(.088,.009,.036);wing.position.x=side*.081;wing.rotation.y=side*.25
      pivot.add(wing);bird.add(pivot)
     }
    }
   }
   flock.matrixAutoUpdate=false
   flock.matrix.copy(d.root.matrix).multiply(new T.Matrix4().makeTranslation(perch.x,perch.y,perch.z))
   flock.matrixWorldNeedsUpdate=true
   const away=V(0,1,0).applyQuaternion(cam.quaternion).transformDirection(d.root.matrix.clone().invert())
   flock.userData.angle=Math.atan2(away.x,away.z)
   flightAge=0
  }
 }
 flightAge+=dt
 if(!flock)return
 flock.visible=flightAge<4
 if(!flock.visible)return
 flock.children.forEach((b,i)=>{
  const t=flightAge-i*.118
  b.visible=t>0
  if(t<=0)return
  const a=flock.userData.angle-.85+i*.33+t*.09,dist=t*(1.32+i*.075)
  b.position.set(Math.sin(a)*dist,(1.05+.34*(i%2))*Math.log(1+t*2),Math.cos(a)*dist)
  b.rotation.set(-.53/(1+t),a,0,'YXZ')
  b.scale.setScalar(smooth(0,.14,t)*(1-smooth(3,3.5,t)))
  const flap=.12+.71*Math.sin(t*(31+i))*(1-.77*smooth(1,2,t))
  b.children[1].rotation.z=-flap;b.children[2].rotation.z=flap
 })
}
function updateStreetLife(dt){
updateFlock(rate?dt:0)
let simDt=dt*(rate===0?0:rate===1?1.0:2.0)
simTime+=simDt
let lightLvl=sunlight(center),nightLights=lightLvl<.48
if(zoom>55)animateWorldTraffic(simDt,nightLights)
else if(worldCrowd)worldCrowd.visible=false
for(let tile of cache.values())if(tile.fleet){
let f=tile.fleet
f.crowd.visible=zoom>115&&tile.root.visible
f.avatar.visible=f.avatar.count>0
if(f.crowd.visible){driveFleet(tile,simDt,nightLights);if(tile.c!==currentCell)walkCity(tile,f.people,f.avatar,f.vehicles,-1)}}
let d=current();if(!d||currentCell.r<0)return
if(d.pendingCrowd){d.pendingCrowd=false;return}
if(zoom>105&&crowdTileId!==d.c.id)spawnPeople(!d.fleet)
if(!crowd)return
crowd.visible=zoom>115;if(!crowd.visible&&following<0)return
walkCity(d,people,avatar,vehicles,following)}
function parkPoint(d,lot,angle){
let c=lot._spot||lot.v,yaw=lot.front?Math.atan2(lot.front.x-c.x,lot.front.z-c.z):-d.c.i*2.4
let size=d.step*.378*(lot._spotSetback??lot.setback??lot.fit??1)
return surface(V(c.x+.715*size*Math.sin(yaw+angle),0,c.z+.715*size*Math.cos(yaw+angle)),.041+.10*size)}
function walkCity(d,people,avatar,vehicles,following){
avatar.castShadow=zoom>900&&d===current()
let count=0,idleSlot=new Map(),districtHour=solarHour(d.c.v)
for(let [i,p] of people.entries()){
let ht=(districtHour+24+p.shiftOff)%24,phaseId=ht<6?-1:ht<14.5?0:ht<19?1:2
// Keep a walker on the same leg through schedule changes and day rollovers.
let pedDt=Math.max(0,Math.min(.1,simTime-(p.lastSeen??simTime)))
p.lastSeen=simTime
let clockPhase=phaseId
if(p.enRoute)phaseId=p.phaseId
else if(p.phaseId>=0&&p.phaseId<2&&(clockPhase<0||clockPhase>p.phaseId+1))phaseId=p.phaseId+1
let from=phaseId<0?p.home:p.agenda[phaseId],k=phaseId<0?p.home:p.agenda[phaseId+1]
let path=phaseId>=0?p.paths[phaseId]:null,meta=path?._meta
let start=[6,14.5,19][phaseId],elapsed=ht-start
let duration=meta?.totalLen?Math.min(phaseId===0?8.0:5.0,Math.max(.55,meta.totalLen/(p.walkSpeed*2.0))):0
let due=phaseId!==p.phaseId&&p.initialized
let v,moving=p.enRoute||phaseId>=0&&from!==k&&meta.totalLen>0&&(due||elapsed>=0&&elapsed<duration)&&p.finished!==phaseId,tx=0,tz=1,parkLeg=0,sitDrop=0
if(p.finished!==phaseId)p.finished=-1
p.status=moving?['В пути',p.shopping?'За покупками':'По делам','Возвращается домой'][phaseId]:phaseId===0?p.activity:phaseId===1?p.visit:'Дома'
p.phaseId=phaseId;if(!moving)p.simS=-1
let transitPosition=null,trip=p.shuttle
if(trip&&phaseId===0&&trip.phase!=='done'&&vehicles.some(b=>!b.retiring&&b.identity.startsWith(trip.prefix))){
if(trip.phase==='start'){trip.phase='walk';trip.dist=0}
p.enRoute=true;p.initialized=true;p.showStreet=true
if(trip.phase==='ride'){
let bus=vehicles.find(b=>b.identity===trip.coach)
if(bus&&bus.leg===0&&!bus.parked){
p.v.copy(bus.pose?.local||d.lots[trip.start].v);p.visible=false;p.status='В автобусе';continue}
if(trip.next&&vehicles.some(b=>!b.retiring&&b.identity.startsWith(trip.next.prefix))){
trip=p.shuttle=trip.next
}else{trip.phase='exit';trip.dist=0}}
if(trip.phase==='walk'||trip.phase==='exit'){
let leaving=trip.phase==='exit',legPath=leaving?trip.last:trip.to
let len=legPath._meta.totalLen
trip.dist=Math.min(len,trip.dist+pedDt*p.walkSpeed)
if(len>0&&trip.dist<len){
let pos=samplePath(legPath._meta,trip.dist)
transitPosition=surface(V(pos.x,0,pos.z),.065);tx=pos.tx;tz=pos.tz
p.status=leaving?'От остановки до работы':'К остановке'}
else if(leaving){trip.phase='done';p.enRoute=false;p.finished=0;p.simS=-1;moving=false;p.status=p.activity}
else trip.phase='wait'}
if(trip.phase==='wait'){
let bus=vehicles.find(b=>!b.retiring&&b.identity.startsWith(trip.prefix)&&b.leg===0&&b.s<.3)
let stop=d.lots[trip.start]
transitPosition=stop.front?.clone()||stop.v.clone()
transitPosition.lerp(stop.v,.18+(i%5)*.1)
p.status='Ждёт автобус'
if(bus){trip.phase='ride';trip.coach=bus.identity}}
}
if(trip&&phaseId===0&&trip.phase==='done'){moving=false;p.enRoute=false;p.status=p.activity}
let driver=p.carIdx>=0?vehicles[p.carIdx]:null
if(driver?.pose){p.simS=-1;p.status='За рулём';p.v.copy(driver.pose.local);p.visible=false;continue}
if(driver){p.simS=-1;k=p.agenda[driver.leg];moving=false;p.status=['Дома',p.activity,p.visit][driver.leg]}
let lotK=d.lots[k]?.k||0,inPark=!moving&&isPark(lotK),inCafe=!moving&&lotK===5&&p.status==='В кафе'
let maxParkVis=(lotK===30||lotK===31)?12:8
let canWalk=moving&&(p.enRoute||p.visible||p.showStreet||i===following)
let paired=inPark&&p.meetSlot!=null&&phaseId===1&&p.park===k
let canIdle=(inPark&&(paired||(idleSlot.get(k)||0)<maxParkVis||i===following))||(inCafe&&((idleSlot.get(k)||0)<4||i===following))
p.visible=!!transitPosition||canWalk||canIdle||i===following
p.initialized=true
if(!p.visible){p.v.copy(d.lots[k].v);continue}
if(transitPosition){v=transitPosition;moving=trip.phase!=='wait'}else if(moving){
if(!p.enRoute&&isPark(d.lots[from]?.k)&&p.stroll){
let a=Math.atan2(Math.sin(p.stroll),Math.cos(p.stroll))
p.stroll=Math.sign(a)*Math.max(0,Math.abs(a)-pedDt*.86)
p.v.copy(parkPoint(d,d.lots[from],p.stroll));p.phaseId=phaseId-1
if(p.stroll){let back=parkPoint(d,d.lots[from],0).sub(p.v).normalize();tx=back.x;tz=back.z;v=p.v}}
if(!v){
if(!p.enRoute)p.simS=due?0:meta.totalLen*elapsed/duration
else p.simS=Math.min(meta.totalLen,p.simS+pedDt*p.walkSpeed)
p.enRoute=p.simS<meta.totalLen
if(!p.enRoute)p.finished=phaseId
let sp=samplePath(meta,p.simS),a=samplePath(meta,p.simS-.32),b=samplePath(meta,p.simS+.32)
let angle=Math.atan2(b.x-a.x,b.z-a.z);tx=Math.sin(angle);tz=Math.cos(angle)
// Fillets have no cadastral node ID. Blend offsets at changes of street class.
const offset=lv=>lv===3?.132:lv===1?.096:.11
const ramp=smooth(0,d.step*.36,Math.min(p.simS,meta.totalLen-p.simS))
let sw=d.step*(offset(a.lv)+2*offset(sp.lv)+offset(b.lv))*.25*p.sideSign*ramp
const onKerb=sp.lv>=2?ramp*smooth(.09,.21,Math.min(sp.edgeProg,sp.distToNext)/d.step):0
v=surface(V(sp.x-tz*sw,0,sp.z+tx*sw),.051-.022*onKerb)}
}else{
let lot=d.lots[k],slot=idleSlot.get(k)||0;idleSlot.set(k,slot+1)
let sv=lot._spot||lot.v
if(inPark){
let mode=paired?p.meetSlot%2:slot%6,dir=mode%2?1:-1
let angle=paired?(-.84+Math.floor(p.meetSlot/2)*3.1+(mode?-.15:.15)):mode<2?(.80+Math.floor(slot/6)*2.8+(mode?-.14:.14)):mode===2?pi/2:mode===4?-pi/2:(simTime*.24*dir+i)
let delta=Math.atan2(Math.sin(angle-(p.stroll||0)),Math.cos(angle-(p.stroll||0)))
p.stroll=(p.stroll||0)+Math.sign(delta)*Math.min(Math.abs(delta),pedDt*.72)
v=parkPoint(d,lot,p.stroll)
let tangent=parkPoint(d,lot,p.stroll+(Math.abs(delta)>.05?Math.sign(delta):dir)*.02).sub(v).normalize()
tx=tangent.x;tz=tangent.z
if(Math.abs(delta)>.05||mode===3||mode===5){p.status='Гуляет по аллее';parkLeg=.015*Math.sin(simTime*3+i)}
else if(mode<2)p.status='Беседует в парке'
else{p.status='Отдыхает у скамейки';let facing=sv.clone().sub(v).normalize();tx=facing.x;tz=facing.z}
}else{
let pairIdx=slot>>1,side=slot&1,pairA=(k*1.7+pairIdx*2.3)%tau,ringR=Math.min(.48,d.step*.24)*(1+(pairIdx%2)*.45)
let cx=sv.x+Math.cos(pairA)*ringR,cz=sv.z+Math.sin(pairA)*ringR
let sep=side===0?-.11:.11,faceA=pairA+pi*.5
v=surface(V(cx+Math.cos(faceA)*sep,0,cz+Math.sin(faceA)*sep),.065)
let lookA=side===0?faceA:faceA+pi
tx=Math.cos(lookA+Math.sin(simTime*1.2+i)*.15);tz=Math.sin(lookA+Math.sin(simTime*1.2+i)*.15)}}
// Advance gait by distance travelled. Preserve the phase across pauses.
const walking=moving||p.status==='Гуляет по аллее'
const stride=walking?Math.hypot(v.x-p.v.x,v.z-p.v.z):0
const stepLength=.078
if(walking){
 const target=stride>1e-6&&stride<.14?Math.atan2(v.x-p.v.x,v.z-p.v.z):Math.atan2(tx,tz)
 const prev=p.heading??target,turn=target-prev
 p.heading=stride>.14?target:prev+Math.max(-6*pedDt,Math.min(6*pedDt,Math.atan2(Math.sin(turn),Math.cos(turn))))
 tx=Math.sin(p.heading);tz=Math.cos(p.heading)
}else p.heading=null
if(stride>.14||!walking){p.leftFoot=p.rightFoot=null;p.gait=0}
else p.gait=((p.gait??0)+stride/stepLength)%2
p.v.copy(v)
const close=zoom>520&&d===current(),swing=walking?Math.cos(pi*p.gait):0
if(close&&contact.count<contact.instanceMatrix.count){
 detailMatrix.makeScale(.07,1,.049).setPosition(v.x,v.y+sitDrop+.002,v.z).premultiply(d.root.matrix)
 contact.setMatrixAt(contact.count++,detailMatrix)
}
const bob=walking?.005*(1-swing*swing):.001*Math.sin(simTime*2+i)
qtn.setFromAxisAngle(up,Math.atan2(tx,tz))
function part(lx,ly,lz,w,h,l,c,pitch=0){
 const scale=.79,ox=lx*tz+lz*tx,oz=-lx*tx+lz*tz
 vPos.set(v.x+ox*scale,v.y+ly*scale+sitDrop,v.z+oz*scale)
 vScl.set(w*scale,h*scale,l*scale)
 mt.compose(vPos,pitch?jointRotation.setFromAxisAngle(jointAxis,pitch).premultiply(qtn):qtn,vScl)
 avatar.setMatrixAt(count,mt);avatar.setColorAt(count++,color.set(c))
}
function limb(x,y,z,length,width,pitch,tint){
 part(x,y-Math.cos(pitch)*length*.5,z-Math.sin(pitch)*length*.5,width,length+.004,width,tint,pitch)
}
const coat=i===following?'#ffd554':['#df5945','#836cb4','#17816b','#efaa38','#3874a9','#d67a87','#467371'][i%7]
const skin=['#fbd2a6','#985839','#d99866','#f1b88d'][i%4],hair=['#392735','#86492f','#e0a352','#43353b','#c5b9a6'][i%5]
const pants=i%3?'#293950':'#604653'
part(0,.153+bob,0,.087,.105,.067,coat)
part(0,.248+bob,0,.089,.085,.084,skin)
part(0,.286+bob,-.006,.098,.038,.098,hair)
for(let m of [-1,1]){
 const x=m*.022,phase=(p.gait+(m>0?1:0))%2
 // One half-cycle supports the body. Hold the sole in tile coordinates,
 // including through a change of heading. The other leg clears the pavement.
 const side=m>0?'rightFoot':'leftFoot'
 let foot=p[side]
 const step=stepLength,unit=.79
 let ankleZ=0,ankleX=x,lift=0
 if(walking){
  const stance=phase<1
  if(!foot||foot.support!==stance){
   const reach=stance?.5-phase:-.5-(phase-1)
   foot=p[side]={support:stance,x:v.x+unit*x*tz+step*reach*tx,z:v.z-unit*x*tx+step*reach*tz}
  }
  const u=stance?0:phase-1
  const blend=u*u*(3-2*u)
  const fwd=step*(1.5-u)
  const fx=(foot.x-v.x)*(1-blend)+(unit*x*tz+tx*fwd)*blend
  const fz=(foot.z-v.z)*(1-blend)+(-unit*x*tx+tz*fwd)*blend
  ankleX=(fx*tz-fz*tx)/unit
  ankleZ=(fx*tx+fz*tz)/unit
  lift=.007*Math.sin(pi*u)**2
 }else p[side]=null
 const hip=.105+bob,half=.0535
 // Bound the target inside the leg's reach, even on tight turns.
 let dx=ankleX-x, dz=ankleZ, drop=hip-.0115-lift
 const limit=Math.sqrt((2*half-.0006)**2-drop*drop)
 const gain=Math.min(1,limit/(Math.hypot(dx,dz)||1e-8))
 dx*=gain;dz*=gain
 const reach=Math.hypot(dx,drop,dz)
 const bend=Math.sqrt(half*half-reach*reach*.25)
 // Forward knee pole projected perpendicular to hip -> ankle.
 const radial=Math.hypot(dx,drop)
 const kx=dx*.5-bend*dx*dz/(reach*radial)
 const ky=-drop*.5+bend*drop*dz/(reach*radial)
 const kz=dz*.5+bend*radial/reach
 function bone(ax,ay,az,bx,by,bz,width){
  const cx=x+(ax+bx)*.5,cz=(az+bz)*.5
  vPos.set(v.x+unit*(cx*tz+cz*tx),v.y+unit*(hip+(ay+by)*.5)+sitDrop,v.z+unit*(cz*tz-cx*tx))
  vScl.set(ax-bx,ay-by,az-bz)
  const len=vScl.length()
  jointRotation.setFromUnitVectors(up,vScl.normalize()).premultiply(qtn)
  vScl.set(width*unit,(len+.003)*unit,width*unit)
  mt.compose(vPos,jointRotation,vScl)
  avatar.setMatrixAt(count,mt);avatar.setColorAt(count++,color.set(pants))
 }
 if(!close){bone(0,0,0,dx,-drop,dz,.034);continue}
 bone(0,0,0,kx,ky,kz,.033)
 bone(kx,ky,kz,dx,-drop,dz,.029)
 const roll=lift*(5+14*Math.sin(2*pi*phase))
 part(x+dx,hip-drop,dz+.006,.038,.023,.054,'#292736',roll)
 const arm=-swing*m*.32,elbow=arm-.22,ey=.189+bob-.048*Math.cos(arm),ez=-.048*Math.sin(arm)
 limb(.055*m,.189+bob,0,.048,.029,arm,coat)
 limb(.055*m,ey,ez,.04,.024,elbow,coat)
 part(.055*m,ey-.047*Math.cos(elbow),ez-.047*Math.sin(elbow),.024,.024,.025,skin)
 part(.021*m,.248+bob,.043,.011,.013,.006,'#392835')
 if(zoom>1400){
  part(.044*m,.244+bob,0,.012,.022,.018,skin)
  part(.044*m,.267+bob,-.018,.012,.033,.054,hair)
  part(.021*m,.262+bob,.043,.014,.004,.006,hair)
 }
}
if(close){
 part(0,.25+bob,-.043,.093,.054,.022,hair)
 part(0,.201+bob,0,.092,.017,.079,i%2?'#f3d092':'#f4edda')
 if(zoom>1400)part(0,.15+bob,.034,.006,.084,.005,'#ecdfc7')
 part(0,.226+bob,.043,.021,.005,.006,'#974f46')
 if(i%3===1)part(0,.149+bob,-.045,.073,.084,.033,'#895136')
 if(i%4===0)part(0,.28+bob,.028,.105,.015,.098,coat)
}}
avatar.visible=count>0;avatar.count=count;avatar.instanceMatrix.needsUpdate=true;if(avatar.instanceColor)avatar.instanceColor.needsUpdate=true}
const drawBlocks=blockWorld()
function resize(){
let w=innerWidth,h=innerHeight;mobile=w<=980||h<=590
renderer.setPixelRatio(Math.min(devicePixelRatio,handheld?1.65:1.35));renderer.setSize(w,h,false)
if(typeof CityAtmosphere!=='undefined')CityAtmosphere.resize(w,h)
let sky=$('#sky'),g=sky.getContext('2d');sky.width=w;sky.height=h;seed=76
cosmos(g,w,h);for(let i=0;i<0;i++){g.fillStyle='rgba(220,230,255,'+rand()*.8+')';g.beginPath();g.arc(rand()*w,rand()*h,rand()*1.2,0,7);g.fill()}
// An opening nobody has touched yet is composed again for the new shape of the window, or the star could end
// up under the interface after a phone is turned. Otherwise only the sky's distance follows the new shape.
if(openingSelection&&!homing&&zoom===opened.zoom&&center.equals(opened.center))openingView();else localSky()
dirty=true}
function camera(){
let w=innerWidth,h=innerHeight
scale=Math.min((mobile?w:w-260)*.414,h*(mobile?.295:.365))*zoom/R
dx=mobile?w*.49:(w+(side.hidden?0:264))/2;dy=mobile&&!side.hidden?h*.39:h*.49
// On a phone the open panel takes the lower half of the screen. The globe is lifted to stand clear of it, as far as
// the star above the globe stays under the top bar and its pill (116 px). In that state the star is drawn nearer
// to the globe, see panelSky(). The lift does not follow the card's own height: the card grows and shrinks with
// the cell under the middle of the globe, and the globe would jump with it during a drag.
if(panelSky()&&zoom<1.1){
 let star=Math.min(42,Math.max(14,.32*scale*R))
 let lifted=Math.min(dy,120+star+PANEL_SKY*.44*h/2)
 dy+=(lifted-dy)*(1-smooth(.75,1.1,zoom))}
let inset=smooth(.14,.42,zoom)
dx=w/2+(dx-w/2)*inset;dy=h/2+(dy-h/2)*inset+h*.28*directorTilt*smooth(900,5000,zoom)
tilt=Math.min(1.37,.43*smooth(70,220,zoom)+.36*smooth(200,470,zoom)+(following>=0&&streetCam?.33:0)+directorTilt*smooth(300,1050,zoom))
basis()
if(directorAnchor){
 // Offset the orthographic bounds by the projected height of the street.
 dx=w*.5
 dy=h*.5+(directorAnchor.length()-R)*Math.sin(tilt)*scale
}
cam.position.copy(center).multiplyScalar(R+9000*Math.cos(tilt)).addScaledVector(north,-9000*Math.sin(tilt))
cam.up.copy(north);cam.lookAt(target.copy(center).multiplyScalar(R))
Object.assign(cam,{left:-dx/scale,right:(w-dx)/scale,top:dy/scale,bottom:(dy-h)/scale,near:zoom<4?10:6000,far:zoom<4?24000:11200})
cam.updateProjectionMatrix();cam.updateMatrixWorld()
sun.position.copy(target).addScaledVector(center,63).addScaledVector(north,-22).addScaledVector(right,-41);sun.target.position.copy(target);sun.target.updateMatrixWorld()
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
}
function screenPos(v){let a=v.clone().multiplyScalar(R).project(cam);return [(a.x+1)*innerWidth/2,(1-a.y)*innerHeight/2]}
function ground(x,y){
ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam)
let a=ray.ray.intersectSphere(new T.Sphere(V(),R),V());return a?.normalize()}
function hitCell(v){
let best=currentCell,max=best.v.dot(v)
if(max<.9997)for(let c of cells){let d=c.v.dot(v);if(d>max){max=d;best=c}}
for(let t=0;t<5;t++){
let x=localPoint(best,v),idx=best.pts.findIndex((p,j)=>{
let a=localPoint(best,p),b=localPoint(best,best.pts[(j+1)%best.pts.length])
return (b.z-a.z)*(x.x-a.x)-(b.x-a.x)*(x.z-a.z)>1e-7})
if(idx<0)break;best=best.near[idx]}
return best}
function activate(c){
if(currentCell===c)return
currentCell=c;following=selected=-1;hideMark()
if(c.r>=0){region=c.r;id=c.id}
panel()
let f=c.r>=0&&current()?.fleet
if(f&&f.day===cur().day)bindFleet(current())
else{crowd=null;people=[];vehicles=[];crowdTileId=-1}}
let lastLabelsMs=0,wasZoomingFast=false,lastLabelSig=''
function labels(force=true){
$('#all').textContent=zoom>=.14&&zoom<2?'Система':'Селена'
$('#distance').textContent=zoom<.14?'Система':zoom<3?'Планета':zoom<12?'Страны':zoom<50?'Области':zoom<150?'Города':zoom<480?'Районы':'Улицы'
$('#depth').value=Math.log(zoom);$('#factor').textContent=zoom<.65?'1/'+Math.round(1/zoom):(zoom<10?zoom.toFixed(1):Math.round(zoom))+'×'
let now=performance.now()
if(!force&&now-lastLabelsMs<120)return
lastLabelsMs=now
let used=[],items=[]
function text(v,n,cls=''){
if(v.dot(center)<.42)return
let [x,y]=screenPos(v);if(x<26||x>innerWidth-26||y<68||y>innerHeight-79||(!mobile&&!side.hidden&&x<306&&y>120&&y<innerHeight-120))return
if(used.some(p=>Math.abs(x-p[0])<(zoom>6&&zoom<48?158:116)&&Math.abs(y-p[1])<(zoom>6&&zoom<48?69:38)))return
used.push([x,y]);items.push([x,y,n,cls])}
if(zoom<140&&currentCell.r>=0&&!E.owner(s,id))text(currentCell.v,nameOf(id),'pin')
if(zoom<5.5)groups.forEach((r,i)=>text(r[0].v,nation(i)))
else if(zoom<260)for(let g of groups){if(g[0].v.dot(center)<.64)continue;for(let c of g)if(c!==currentCell&&c.v.dot(center)>1-6/zoom**2)text(c.v,(ownId(c.id)?'★ ':'• ')+nameOf(c.id),ownId(c.id)?'mine':'')}
let sig=items.map(([x,y,n,cls])=>Math.round(x/2)+','+Math.round(y/2)+','+n+','+cls).join('|')
if(sig===lastLabelSig)return
lastLabelSig=sig
let el=$('#labels');el.innerHTML=''
for(let [x,y,n,cls] of items){
let b=document.createElement('span');b.style.left=x+'px';b.style.top=y+'px';b.textContent=n;b.className=cls
if(cls==='pin'){b.style.pointerEvents='none';b.style.cursor='pointer';b.onclick=()=>travel(id,260);b.onwheel=e=>wheel(Math.exp(Math.max(-.5,Math.min(.5,-e.deltaY*.0035))),dx,dy)}
el.append(b)}}
const ownId=i=>me()?.ids.includes(i)
let meshKey='',localIndex=new T.BufferAttribute(new Uint32Array(120000),1).setUsage(T.DynamicDrawUsage)
function cull(){
let depth=zoom<11?0:zoom<28?22:zoom<65?10:zoom<175?5:3
let key=depth?(currentCell.i+'_'+depth):'full'
if(meshKey===key)return
meshKey=key
if(!depth){globe.geometry.setIndex(null);globe.geometry.setDrawRange(0,Infinity);return}
let seen=new Set([currentCell]),queue=[currentCell],n=0
for(let i=0;i<depth;i++){
let next=[]
for(let c of queue){for(let j=0;j<c.pts.length*3;j++)localIndex.array[n++]=c.first+j
for(let t of c.near)if(!seen.has(t)){seen.add(t);next.push(t)}}
queue=next}
localIndex.needsUpdate=true;globe.geometry.setIndex(localIndex);globe.geometry.setDrawRange(0,n)}
let jobsQueue=[],lastTile=-1,landFocus=null
function lod(){cull();
fadeMap.value=smooth(6,32,zoom);let close=zoom>32
halo.visible=zoom<2.6
spaceLit.value=1-smooth(SPACE_LIT_START,SPACE_LIT_END,zoom);haze.visible=aura.visible=spaceLit.value>0
national.material.opacity=1-smooth(55,100,zoom);shore.material.opacity=.65*(1-smooth(8,29,zoom))
local.material.opacity=.27*smooth(3,16,zoom)*(1-smooth(64,108,zoom))
roads.material.opacity=.16*smooth(9,21,zoom)*(1-smooth(30,66,zoom))
pins.material.opacity=smooth(3,13,zoom)*(1-smooth(34,70,zoom))
for(let o of [national,shore,local,roads,pins])o.visible=o.material.opacity>.005
if(zoom<=32){primeStreets(currentCell);if(currentCell.r>=0&&prepared.has(currentCell.id))primeStreets(currentCell.near.find(n=>n.r>=0&&!prepared.has(n.id)&&!cache.has(n.id)))}
drawBlocks(zoom);showLand(zoom);jobsQueue=[]
if(!close){for(let d of cache.values())d.root.visible=false;return}
let wanted=[],seen=new Set([currentCell]),front=[currentCell],depth=zoom>140?2:zoom>68?3:4
for(let n=0;n<=depth+1;n++){
let next=[]
for(let c of front){
let [x,y]=screenPos(c.v),b=75*scale
if(c.r>=0&&x>-b&&y>-b&&x<innerWidth+b&&y<innerHeight+b)wanted.push(c)
for(let p of c.near)if(!seen.has(p)){seen.add(p);next.push(p)}}
front=next}
wanted.sort((a,b)=>b.v.dot(center)-a.v.dot(center))
let max=handheld?(zoom>145?9:16):zoom<42?14:zoom<62?22:20
wanted=wanted.slice(0,max)
if(currentCell.r>=0&&!wanted.includes(currentCell))wanted.unshift(currentCell)
if(zoom>68)for(let c of currentCell.near)if(c.r>=0&&currentCell.roadLinks?.has(c.id)&&!wanted.includes(c))wanted.push(c)
let wantSet=new Set(wanted);viewMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
for(let d of cache.values()){
d.root.visible=wantSet.has(d.c)&&districtInView(d)
if(d.root.visible){
let show=zoom>66&&!!d.buildings&&!d.inProgress;d.dot.visible=zoom<=66;if(d.buildings)d.buildings.visible=show&&blocksInView(d);if(d.woodsGroup)d.woodsGroup.visible=show;d.signs.visible=zoom>290&&ownId(d.c.id)}}
if(cache.size>(handheld?28:64)){
let hidden=[...cache.values()].filter(d=>!d.root.visible).sort((a,b)=>a.c.v.dot(center)-b.c.v.dot(center))
for(let d of hidden){if(cache.size<=(handheld?28:64))break;drop(d)}}
for(let [i,c] of wanted.entries()){
let d=cache.get(c.id)
if(!d)jobsQueue.push([c,0])
else{
if(zoom>66&&i<(handheld?7:12)&&d.root.visible&&!d.buildings)jobsQueue.push([c,1])
if(d._needsSync)jobsQueue.push([c,2])}
if(zoom>66&&i<(handheld?7:12)&&!d)jobsQueue.push([c,1])}
jobsQueue.sort(([a,u],[b,v])=>(u-v)*10+(a===currentCell?-22:0)-(b===currentCell?-22:0))
primeStreets(wanted.find(c=>!cache.has(c.id)&&!prepared.has(c.id)))}
let activeJob=null
function* prepareTile(c,k,d){
if(!k&&!d){
let tile=yield* districtSteps(c)
if(tile){tile.signs.visible=zoom>290&&ownId(c.id);if(c===currentCell)tile.pendingCrowd=true}
}else if(k===1&&d&&!d.buildings){
if(!d.woodsGroup)buildWoods(d)
yield
if(cache.get(c.id)===d&&!d.buildings){
let iter=modelSteps(d),step=iter.next()
d.inProgress=true;d.buildings.visible=false
while(!step.done){yield;step=iter.next()}
d.inProgress=false;d.bldBorn=performance.now();d.buildings.visible=zoom>66&&blocksInView(d)}
}else if(k===2&&d?._needsSync){
d._needsSync=false
yield* countryRing(d,null,null,null,d._meadow,d._streets,false)
if(d.woodsGroup)buildWoods(d)}}
function processJob(dt=0,zoomingFast=false){
let until=performance.now()+(handheld?(zoomingFast?1.4:3):(zoomingFast?3.5:6))
if(!activeJob){
while(jobsQueue.length){
let [c,k]=jobsQueue[0],d=cache.get(c.id)
if(!k&&d||k===1&&d?.buildings||k===2&&!d?._needsSync){jobsQueue.shift();continue}
if(!k&&!prepared.has(c.id)&&!workerFailed){primeStreets(c);return}
if(zoomingFast&&k===2)return
jobsQueue.shift()
activeJob={c,d,iter:prepareTile(c,k,d)}
break}}
if(!activeJob)return
if(activeJob.d&&activeJob.d!==cache.get(activeJob.c.id)){activeJob=null;return}
do{if(activeJob.iter.next().done){activeJob=null;return}}while(performance.now()<until)}

function fly(v,z){
// The stretch below zoom 0.15 is the flight between the planet and its system. There the frame turns and the star
// crosses it, so that stretch is flown at little more than half the pace of a flight over the ground.
let whole=Math.abs(Math.log(z/zoom)),deep=Math.abs(Math.log(Math.min(z,.15)/Math.min(zoom,.15)))
following=-1;zoomAt=null;flight={from:center.clone(),to:v.clone(),z0:zoom,z1:z,t:performance.now(),duration:Math.min(deep?3200:2100,620+center.angleTo(v)*850+(whole-deep)*122+deep*220)};goal=z;dirty=true}
function travel(i,z=148){dlg.close();fly(byId.get(i).v,z)}
function wheel(f,x,y){
if(f>1)headHome()
following=-1;flight=null;goal=Math.max(Math.exp(-8.3),Math.min(3600,goal*f))
if(zoom<140&&Math.hypot(x-dx,y-dy)<44){x=dx;y=dy}let hit=f>1&&goal>1.2&&zoom>1.2&&!homing&&ground(x,y);zoomAt=hit?{v:hit,x,y}:null;dirty=true}
let zoomAt=null
// The opening shows the selected town away from the centre of the disk. Until the player drags the globe or flies
// somewhere, that town stays selected, and zooming in closes in on it: the view rides one fixed path from the
// opening to the town, so zooming back out returns to the opening.
let homing=null
function headHome(){if(openingSelection&&!homing)homing={from:center.clone(),to:currentCell.v.clone(),z0:zoom,at:center.clone()}}
function rideHome(){
// Anything else that moves the view ends the ride.
if(flight||following>=0||!center.equals(homing.at)){homing=null;return}
let f=smooth(Math.log(homing.z0),Math.log(1.5),Math.log(zoom))
// Along the great circle: a straight blend of the two directions passes near nothing when they are opposite.
let axis=V().crossVectors(homing.from,homing.to);if(axis.lengthSq()<1e-9)axis.crossVectors(homing.from,Math.abs(homing.from.y)<.9?up:V(1,0,0))
homing.at.copy(center.copy(homing.from).applyAxisAngle(axis.normalize(),homing.from.angleTo(homing.to)*f).normalize())
if(f>=1)homing=null}
// A stationary tile needs no matrix traversal when its entire footprint is offscreen.
let viewFrustum=new T.Frustum(),viewMatrix=new T.Matrix4(),tileMatrix=new T.Matrix4()
function blocksInView(d){
 if(!handheld||streetCam||d.c===currentCell)return true
 if(!d.blockBounds){
 let bounds=new T.Box3()
 for(let p of d.ps)if(p.k)bounds.expandByPoint(p._spot||p.v)
 if(bounds.isEmpty())return true
 d.blockBounds=bounds.expandByVector(V(d.step,18,d.step))}
 tileMatrix.multiplyMatrices(viewMatrix,d.root.matrix)
 return viewFrustum.setFromProjectionMatrix(tileMatrix).intersectsBox(d.blockBounds)}
function districtInView(d){
 if(!handheld||streetCam||d.c===currentCell)return true
 if(!d.viewBounds)d.viewBounds=new T.Box3().setFromPoints(d.poly).expandByVector(V(2,16,2))
 tileMatrix.multiplyMatrices(viewMatrix,d.root.matrix)
 viewFrustum.setFromProjectionMatrix(tileMatrix)
 if(!viewFrustum.intersectsBox(d.viewBounds))return false
 // Test the actual district corners against the four screen edges.
 for(let i=0;i<4;i++){
 let plane=viewFrustum.planes[i],margin=3+Math.abs(plane.normal.y)*16
 if(d.poly.every(v=>plane.distanceToPoint(v)<-margin))return false}
 return true}

function animateCamera(ms,dt){
let zoomingFast=!!flight||Math.abs(Math.log(zoom/goal))>.06
if(flight){
let {from,to,z0,z1,t,duration}=flight,l=Math.max(0,Math.min(1,(ms-t)/duration)),f=smooth(0,1,l)
let a=from.angleTo(to),axis=V().crossVectors(from,to).normalize();center.copy(from).applyAxisAngle(axis,a*f)
let mid=Math.min(z0,z1,Math.max(.9,.85/(a+.000001)))
zoom=Math.exp(l<.5?Math.log(z0)+(Math.log(mid)-Math.log(z0))*smooth(0,.5,l):Math.log(mid)+(Math.log(z1)-Math.log(mid))*smooth(.5,1,l))
if(flight.direct||a<.0004)zoom=Math.exp(Math.log(z0)*(1-f)+Math.log(z1)*f)
if(l===1){center.copy(to);zoom=z1;flight=null}dirty=true}
else if(Math.abs(Math.log(zoom/goal))>.0001){
zoom*=Math.pow(goal/zoom,1-Math.exp(-dt*10));camera()
if(zoomAt){let {v,x,y}=zoomAt;let after=ground(x,y);if(after&&after.dot(v)>.85){center.applyQuaternion(new T.Quaternion().setFromUnitVectors(after,v)).normalize();if(Math.abs(center.y)>.985){center.y=Math.sign(center.y)*.985;center.normalize()}}}
dirty=true}
if(following>=0&&people[following]&&current()){
center.lerp(globalPoint(currentCell,people[following].v),1-Math.exp(-dt*9)).normalize();dirty=true}
if(dirty){
if(homing)rideHome()
camera();if(!homing&&(!openingSelection||zoom>.69||flight)){openingSelection=false;activate(hitCell(center))}lod();labels(!zoomingFast);dirty=false}
else if(!zoomingFast&&wasZoomingFast)labels(true)
wasZoomingFast=zoomingFast
if(handheld){
if(zoomingFast||touches.size>1||touches.size&&drag>8)motionUntil=ms+320
let quality=ms<motionUntil?Math.min(1.35,mobileDpr):mobileDpr
if(renderer.getPixelRatio()!==Math.min(devicePixelRatio,quality))renderer.setPixelRatio(Math.min(devicePixelRatio,quality))}
processJob(dt,zoomingFast)}

function inspectLot(n){
let [k,l]=cur().lots[n]
box(E.types[k][0],'<p>'+title(id)+' · участок № '+(n+1)+(k?' · уровень '+l:' · свободен')+'</p>')
if(people.some(p=>p.home===n||p.job===n))btn(dlg,'Жители и работники',()=>residents(n))
if(!E.owner(s,id))btn(dlg,'Взять управление',claim,'action')}
function claim(){
if(currentCell.r<0)return note('Найди город на суше')
if(own())return
let p=me(),g=E.governor(s,region)
if(E.owner(s,id))return note('Городом уже управляет другой игрок')
box(nameOf(id),'<p>'+nation(region)+' · '+E.capacity(id)+' участков. Управление откроет строительство, бюджет и задания. Карта останется на месте.</p>')
btn(dlg,'<div>Основать посёлок<br><span>32 жителя · 620 ◈ · 16 построек</span></div>',()=>get(0,'village'),'action')
dlg.insertAdjacentHTML('beforeend','<p>Начни с нескольких улиц и выбери, где появятся школа, клиника и новые кварталы. Или сохрани готовую застройку и возьми управление городом.</p>')
async function get(k,start=null){if(await act('claim',start,k)){dlg.close();rebuild();panel();dirty=true;setAsideHidden(false);fly(currentCell.v,230);note('Город под твоим управлением')}}
let plan=townOf(id).council
if(plan?.history.length)dlg.insertAdjacentHTML('beforeend','<p>ИИ-мэр · '+plan.title+'. Готовый город сохранит проекты ('+plan.history.length+') и жителей. Новый посёлок начнёт с чистого листа. Фонд ИИ в казну не переходит.</p>')
if(!p&&!g&&Object.keys(s.players).length<24)btn(dlg,'Губернатор · города одной страны',()=>get(1))
btn(dlg,p?'Добавить готовый город':'Готовый город · стать мэром',()=>get(0))}
function syncAsideBtn(){
let m=$('#mobile');if(!m)return
m.hidden=!side.hidden
m.textContent=(currentCell?.r>=0&&own()?(side.querySelector('#mayor .mPage .action')?.textContent.includes('Получить')?'✓ Награда':'Мэрия'):'▲ Инфо')+(currentCell&&currentCell.r>=0?' · '+nameOf(id):'')
m.classList.toggle('fold',side.hidden)}
const panelSky=()=>mobile&&!side.hidden&&innerWidth<=580&&innerWidth<innerHeight*.78
function setAsideHidden(hide){
side.hidden=!!hide
syncAsideBtn()
dirty=true}
function bindAsideClose(){
let cb=side.querySelector('.asideClose'),hd=side.querySelector('.asideHead')
if(cb)cb.onclick=()=>setAsideHidden(true)
if(hd){
let sy=null
hd.onpointerdown=e=>{if(!e.target.closest('.asideClose'))sy=e.clientY}
hd.onpointermove=e=>{if(sy!=null&&e.clientY-sy>36){sy=null;setAsideHidden(true)}}
hd.onpointerup=hd.onpointercancel=()=>{sy=null}}
syncAsideBtn()}
function panel(){
$('#cityHall')?.classList.remove('rewardReady')
$('#mode').textContent=online?'Сеть · '+Object.keys(s.players).length:'Соло'
if(currentCell.r<0){side.innerHTML='<div class=asideHead><div><small>Мировой океан</small><h1>Открытое море</h1></div><button type=button class=asideClose aria-label="Закрыть панель" title="Скрыть панель">✕</button></div><p>Отдаляй карту или перемещай её к суше.</p>';bindAsideClose();btn(side,'Ближайший берег',()=>{let c=land.reduce((a,b)=>a.v.dot(center)>b.v.dot(center)?a:b);travel(c.id,36)});return}
let t=cur(),a=E.stats(t,s),p=me(),delta=n=>n>0?'+'+n:n
let isOwn=own(),priv=false
let info=isOwn
?[['Казна',priv?'•••• ◈':t.cash+' ◈','gold'],['За день',priv?'••••':delta(a.income),a.income<0?'bad':'good'],['Вакансии',a.jobs-a.staff,''],['Счастье',a.health+'%',a.health<60?'bad':'good'],['Энергия',delta(a.power),a.power<0?'bad':'good'],['Еда'+(a.trade?' · '+delta(a.trade):''),delta(a.fed),a.fed<0?'bad':'good']]
:[['Жители',E.population(t),'good'],['Вакансии',a.jobs-a.staff,''],['Счастье',a.health+'%',a.health<60?'bad':'good'],['Энергия',delta(a.power),a.power<0?'bad':'good'],['Еда'+(a.trade?' · '+delta(a.trade):''),delta(a.fed),a.fed<0?'bad':'good']]
let rci=E.demand(t,a),rPct=Math.round(Math.min(100,Math.max(8,rci[1]/35*100))),cPct=Math.round(Math.min(100,Math.max(8,(rci[4]+rci[11]*.5)/45*100))),iPct=Math.round(Math.min(100,Math.max(8,(rci[10]+rci[2]*.4)/55*100)))
let tf=a.trafficFlow??96,tfCls=tf>=75?'good':tf<50?'bad':''
let rciHtml=`<div class=rciRow><div class=rciBars title="Спрос RCI: Жильё / Коммерция / Индустрия"><div class=rciCol><div class=rciTrack><div class=rciFill style="height:${rPct}%;background:#62e5b4"></div></div><span>Ж</span></div><div class=rciCol><div class=rciTrack><div class=rciFill style="height:${cPct}%;background:#5bacff"></div></div><span>К</span></div><div class=rciCol><div class=rciTrack><div class=rciFill style="height:${iPct}%;background:#ffb85c"></div></div><span>И</span></div></div><button type=button id=tfBtn class=trafficPill title="Поток дорожного движения"><span>Поток трафика</span><b class="${tfCls}">${tf}%</b></button></div>`
side.innerHTML='<div class=asideHead><div><small>'+nation(region)+' · '+(isOwn?p.region===null?'Мэр':'Губернатор':E.owner(s,id)?'Гость · 🔒':'Свободен')+'</small><h1>'+nameOf(id)+'</h1></div><button type=button class=asideClose aria-label="Закрыть панель" title="Скрыть панель">✕</button></div><span class=muted>'+E.population(t).toLocaleString('ru')+' жителей · '+(currentCell.high?'Горы':currentCell.near.some(v=>v.r<0)?'Побережье':'Равнина')+' · '+t.lots.filter(a=>!a[0]).length+' из '+t.lots.length+' свободно</span><div class=tagline><span>'+urbanStyle(id)+'</span><span>'+['Весна','Лето','Осень','Зима'][Math.floor((t.day-1)/6)%4]+'</span><span>Ур. '+E.tier(t)+'</span></div><div class=bar><div style="width:'+Math.min(100,t.xp/220*100)+'%"></div></div>'+rciHtml+'<div class=grid>'+info.map(([k,v,c])=>'<div class=cell>'+k+'<b class="'+c+'">'+v+'</b></div>').join('')+'</div><p>'+(zoom<20?'Приближай колёсиком или двумя пальцами. Двойной щелчок приближает точку на карте.':a.water<=0?'Недостаточно воды. Построй водоочистку.':a.power<0?'Нужны новые ветрогенераторы.':a.fed<0?a.food<t.pop?'Расширь фермы.':'Проверь пекарню, терминал и доставку на рынок.':'Белый пунктир разделяет города. Золотые линии показывают границы стран.')+'</p>'
bindAsideClose()
let tfB=$('#tfBtn');if(tfB)tfB.onclick=()=>{if(isOwn)edit('map','traffic','Трафик');else note('Поток транспорта в городе: '+tf+'%')}
if(isOwn){side.querySelector('p')?.remove();mayorPanel(t,a);
if(shoreIndex(currentCell)>=0||lakeIndex(currentCell)>=0){
 const b=btn(side,shoreIndex(currentCell)>=0?'Пляж · река · порт ↗':'Показать озеро ↗',seasideMenu,'slim')
 b.id='waterMenu';side.querySelector('.asideHead').after(b)
}
if(mayorTab!==1)return
btn(side,'План города',planMenu,'slim action');btn(side,'Космоцентр',spaceProgram,'slim');let colN=Object.keys(s.colonies||{}).length;if(colN>0||t.lots.some(b=>b[0]===29))btn(side,'🏗 Колонии'+(colN?' ('+colN+')':''),()=>openColony('moon'),'slim');btn(side,'Службы и логистика',dashboard,'slim');btn(side,'Бюджет и налоги',budget,'slim');btn(side,'Задания · '+t.done.length+' / '+E.tasks.length,quests,'slim action')}
else if(!E.owner(s,id)){
btn(side,'Взять управление',claim,'slim action')
if(t.council)btn(side,'ИИ-мэр · '+t.council.title+' ↗',()=>councilReport(id),'slim').id='councilReport'}
else btn(side,'Мои города',mine,'slim')
if(!isOwn)if(shoreIndex(currentCell)>=0||lakeIndex(currentCell)>=0){
 const b=btn(side,shoreIndex(currentCell)>=0?'Пляж · река · порт ↗':'Показать озеро ↗',seasideMenu,'slim')
 b.id='waterMenu';side.querySelector('.asideHead').after(b)
}

let evInfo=typeof CityAtmosphere!=='undefined'&&CityAtmosphere.activeEvent();if(evInfo&&evInfo.id===id){let eb=document.createElement('div');eb.className='muted';eb.style.marginTop='4px';eb.textContent=evInfo.label;side.append(eb)}
btn(side,'Соседи · '+currentCell.near.filter(n=>n.r>=0).length,neighborsMenu,'slim')}
function councilReport(city){
let t=townOf(city),a=t.council
if(!a)return
box(nameOf(city),'<div id=ecoBody><div id=ecoData></div></div>')
let el=$('#ecoData'),out=x=>el.insertAdjacentHTML('beforeend',x)
out('<small>ИИ-МЭР · '+a.history.length+' ПРОЕКТОВ</small><strong>'+a.title+'</strong><p>Сначала город обеспечивает базовые услуги. Остаток бюджета идёт на развитие выбранного направления.</p>')
for(let [label,value] of [['Жители',t.pop],['Жилые места',a.beds],['Рабочие места',a.jobs],['Фонд развития',a.fund+' ◈']])out('<div class=ecoLine><span>'+label+'</span><b>'+value+'</b></div>')
if(city!==id)btn(el,'Посмотреть город ↗',()=>travel(city,110),'slim')
else btn(el,'Условия перехода к игроку ↗',claim,'slim')
if(a.round<24)out('<p>Следующее решение через '+(9-((s.epoch||0)+city*17%9)%9)+' дн.</p>')
else out('<p>План развития завершён.</p>')
for(let p of a.history.slice().reverse()){
out('<div class="cell" style="margin:8px 0"><small>ДЕНЬ '+p.day+' · '+p.cost+' ◈</small><b>'+E.types[p.k][0]+' · ур. '+p.level+'</b>'+p.why+(p.saved?' · экономия от поставки '+p.saved+' ◈':'')+(p.growth?' · +'+p.growth+' жит.':'')+'</div>')}
dlg.scrollTop=0}
function neighborsMenu(){box('За границей города','<p>Пунктир обозначает границу муниципалитетов. Переезжай в соседний город простым движением карты.</p>')
for(let n of currentCell.near)if(n.r>=0){let from=id;btn(dlg,'<div>'+title(n.id)+'<br><span class=muted>'+E.districts[E.kindOf(n.id)]+' · еда '+E.stats(townOf(n.id),s).fed+'</span></div> ↗',()=>travel(n.id,110))
if(!s.towns[n.id])btn(dlg,'ИИ-мэр · '+townOf(n.id).council.title+' ↗',()=>councilReport(n.id),'slim')
if(own()&&s.towns[n.id]&&n.id!==from){
let b=E.stats(s.towns[n.id],s)
btn(dlg,'Помочь · '+nameOf(n.id)+' · 20 ◈<br>Счастье '+b.health+'% · энергия '+b.power,async()=>{if(id===from&&await act('aid',n.id)){note('Помощь доставлена');neighborsMenu()}}).disabled=cur().cash<20}}}
function syncTileRoutes(d){
if(d.signature!==signature(townOf(d.c.id))){drop(d);dirty=true;return}
let key=JSON.stringify(townOf(d.c.id).routes||[])+':'+(s.pool>=150)
if(d.routeKey===key)return
d.routeKey=key;d.routes?.forEach(m=>dispose(m));d.routes=[]
for(let [j,n] of d.c.near.entries())if(townOf(d.c.id).routes?.includes(n.id)){
let arr=[],path=d.smoothHighways?.[j]||d.highways[j]
for(let i=1;i<path.length;i++)seg(arr,surface(path[i-1],.106),surface(path[i],.106))
d.routes.push(lines(d.root,arr,s.pool>=150?0x81ffff:0xffad36))}}
function syncRoutes(){for(let d of cache.values())syncTileRoutes(d)}
function routesMenu(){
if(!own())return
dlg.insertAdjacentHTML('beforeend','<p>Междугородние линии. Свяжи два управляемых города через общую границу за '+E.laneCost(cur())+' ◈. Оба города получают по 9 ◈ в сутки. Излишки еды уходят туда, где дефицит. Лимит поставок 12 единиц в день, с железной дорогой 24. Получатель отдаёт одну монету за две единицы.</p>')
for(let n of currentCell.near)if(n.r>=0){
if(cur().routes?.includes(n.id))btn(dlg,'✓ '+nameOf(n.id)+' · линия открыта',()=>travel(n.id))
else if(s.towns[n.id])btn(dlg,'Соединить с '+nameOf(n.id),async()=>{if(await act('route',n.id)){syncRoutes();union()}})
else btn(dlg,nameOf(n.id)+' · свободен ↗',()=>travel(n.id))}}
function mine(){box('Мои города','<p>Все твои города получают доход каждый игровой день, пока открыта игра.</p>');for(let i of me()?.ids||[])btn(dlg,title(i)+'<b>'+s.towns[i].cash+' ◈</b>',()=>travel(i))
if(!me())btn(dlg,'Взять управление',claim)
btn(dlg,'Игроки и рейтинг',players)}
let placeIndex
const cleanPlace=v=>v.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,'')
function find(){
if(tool)endTool()
box('Поиск города','<input type=search autocomplete=off id=find aria-label="Название города" placeholder="Название города или его часть"><div id=placesCount role=status></div><div id=list></div>')
let quick=document.createElement('div');quick.className='row';$('#find').after(quick)
for(let [label,place] of [['Пляж','beach'],['Река','river'],['Озеро','lake']]){
 btn(quick,label,()=>{
 let near=land.reduce((a,c)=>((place==='lake'?lakeIndex(c):place==='river'?(c.river?.mouth?0:-1):shoreIndex(c))>=0&&(!a||a.v.dot(center)<c.v.dot(center)))?c:a,null)
 if(near)waterView(near,place)
 },'slim').id='view_'+place
}
let input=$('#find'),list=$('#list'),status=$('#placesCount'),rows=[],cursor=0,limit=0
placeIndex??=[...byId.values()].map(c=>{let name=nameOf(c.id),country=nation(c.r),kind=terrainName(c)+(shoreIndex(c)>=0?" · пляж"+(c.river?" · река":""):lakeIndex(c)>=0?" · озеро":"")
return {c,name,country,kind,key:cleanPlace(name),region:cleanPlace(country),tags:cleanPlace(kind+(E.extent(c.id)<.45?' посёлок':E.extent(c.id)>.78?' крупный':''))}})
function jump(row){if(row)travel(row.c.id,row.group?6:225)}
function more(){
list.querySelector('.morePlaces')?.remove()
let end=Math.min(rows.length,limit+35)
for(;limit<end;limit++){
let row=rows[limit],b=btn(list,'<span>'+row.name+'<small>'+row.country+'</small></span><span class=placeDetail>'+row.kind+'</span>',()=>jump(row))
if(limit===cursor)b.classList.add('selectedPlace')}
if(limit<rows.length)btn(list,'Показать ещё',more,'morePlaces')}
function filter(){
let words=input.value.toLowerCase().trim().split(/[\s,·]+/).map(cleanPlace).filter(Boolean)
let q=words.join(''),matches=[[],[],[],[],[]]
if(q==='luxembourg'||q==='luxemburg'){q='люксембург';words=[q]}
for(let row of placeIndex){
let {key,region,tags}=row
if(!q){matches[ownId(row.c.id)?0:row.c.id===id?1:2].push(row);continue}
if(key===q)matches[0].push(row)
else if(key.startsWith(q))matches[1].push(row)
else if(key.includes(q))matches[2].push(row)
else if(words.every(w=>key.includes(w)||region.includes(w)||tags.includes(w)))matches[words.includes(key)?0:4].push(row)}
if(q)groups.forEach((g,i)=>{if(cleanPlace(nation(i)).includes(q))matches[3].push({c:g[0],name:nation(i),country:'Страна',kind:g.length+' городов',group:true})})
rows=matches.flat();cursor=limit=0
status.textContent=!rows.length?'Ничего не найдено. Проверь название или введи его часть.':q?'Найдено '+rows.length+' · можно уточнить страну через пробел':'23 754 города · например, Люксембург или Люменпорт'
list.replaceChildren();more();list.scrollTop=0}
input.oninput=filter
input.onkeydown=e=>{
if(e.isComposing)return
if(e.key==='Enter'){e.preventDefault();jump(rows[cursor]);return}
if(!rows.length||!['ArrowUp','ArrowDown'].includes(e.key))return
e.preventDefault();list.children[cursor].classList.remove('selectedPlace')
cursor=Math.min(rows.length-1,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)))
if(cursor>=limit)more()
let el=list.children[cursor];el.classList.add('selectedPlace');el.scrollIntoView({block:'nearest'})}
filter();input.focus()}

function fieldGuide(){
 const t=own()?cur():null
 box('Что попробовать','<p>Выбери маршрут. Под каждой кнопкой написано, как понять, что всё получилось.</p>')
 function card(title,detail,action){
  const b=btn(dlg,'<b>'+title+' ↗</b><span>'+detail+'</span>',action,'playRoute')
  return b
 }
 card('Река, озеро и пляж','Выбери воду в поиске. От устья веди карту вглубь суши через границы городов.',find)
 if(!t){
  card('Стать мэром','Выбери свободный город. Для пляжа нужен берег. В гостевом режиме строительство закрыто.',()=>{dlg.close();openMayor()})
  return
 }
 card('Первая улица · '+Math.min(5,t.streetStep||0)+'/5','Открой просьбу. Нажми на участок и проверь, получит ли дом доступ. Затем нажми «Строить».',chapterWindow)
 card('Поля и дороги','В «Зонах» засевай землю у дороги. В «Улицах» протяни линию через поле и сравни потерю площади с обходом.',()=>{planMenu();$('#choices').children[1].click()})
 card('Жители','Выбери человека и проследи его маршрут. В дневнике останется запись о выполненной просьбе.',()=>{dlg.close();district(currentCell);if(!people.length)spawnPeople();residents()})
 card('Поставки','Проверь задержки грузов. Для морской линии нужны два действующих порта и 100 ◈. Товар заказывают в торговле.',logistics)
 if(shoreIndex(currentCell)>=0)card('Сезон у моря','Открой настил и пляж. Проверь посещения после смены дня и выполни цель по чистоте воды.',seasideMenu)
 else card('Найти берег','В этом городе нет моря. В поиске нажми «Пляж», затем открой информацию о городе.',find)
 card('Что мешает росту','В мэрии проверь жильё, еду и сети. Вкладка «Цели» показывает условия следующего этапа.',()=>{dlg.close();openMayor();mayorTab=2;panel()})
}
function info(){box('Одна планета','<p>Поворот камеры · зажми правую кнопку мыши и веди влево или вправо. Клавиши Q и E поворачивают на 30°. На телефоне поверни два пальца на карте.</p><p>Начни с «Плана города». Жёлтые точки — перекрёстки. Выбери «С сетями» и соедини действующую улицу со свободным участком. Затем выбери «Жильё» и закрась землю у дороги. Бирюзовые участки подключены к трубам. Для перемещения удерживай Shift, для выхода нажми Esc.</p><p>Службы и логистика открывают финансирование, склады и повышение плотности. При новом масштабе один житель представляет группу.</p><p>Колесо, жест двумя пальцами или ползунок приближают карту. Потяни за землю, чтобы перейти границу. Нажми на название через поиск, чтобы пролететь к месту.</p><p>На близком масштабе нажми на здание или свободную землю. Для изменений возьми управление городом. В городе от 145 до 820 участков. Нажми «Рост», чтобы выбрать постоянное улучшение. В «Торговле» ежедневная помощь в три разных дня за неделю открывает прямой авиарейс. Нажми на жителя или выбери его из списка, чтобы узнать маршрут или включить вид с улицы (клавиша V).</p><p>Губернатор может развивать множество городов одной страны, мэр выбирает до двух в любых странах. Через «Союз» открой общую энергосеть и торговые линии.</p><p>Клавиши: +, − масштаб · Пробел пауза (в соло) · M звук · V вид с улицы при следовании.</p>');let tour=btn(dlg,'Что попробовать · путеводитель ↗',fieldGuide,'action');tour.id='playGuide';dlg.querySelector('.row').after(tour);if(typeof MayorOnboarding!=='undefined')btn(dlg,'🧭 Показать обучение («Первый день мэра»)',()=>MayorOnboarding.reset(),'action')}
function timeButtons(){
let bar=$('#clock');bar.innerHTML='<span id=time></span>'
if(online){bar.insertAdjacentHTML('beforeend','<span class=shared>Общее время</span>');return}for(let x of [0,1,4])btn(bar,x?x+'×':'Ⅱ',()=>{rate=x;timeButtons()},x===rate?'active':'')}
let lens='',tool=null,anchor=null,trace=null,gesture=null
E.configure(i=>streetMap(T,E,byId.get(i)),byId)
const zoneColors={1:'#65ee9d',2:'#ffe568',4:'#5bacff',10:'#ff9454',11:'#d79bff'}
const layers={'':'Обычный вид',traffic:'Трафик',wet:'Вода и стоки',access:'Свет',park:'Парки',care:'Медицина',school:'Образование',smog:'Чистота',value:'Цена земли'}
function tint(t,h,i){
if(!h||i>=t.lots.length)return
let v=lens==='value'?Math.min(1,E.parcel(t,i,h).price/220):lens==='smog'?+!h.smog[i]:lens==='access'?+(h.access[i]&&h.power>=0):lens==='wet'?+(h.wet[i]&&h.water>=0&&h.sewer>=0):+h[lens]?.[i]
return new T.Color('#e16158').lerp(new T.Color('#49ddbf'),v)}
const wardColors=['#99acaa','#95d7ad','#e8ac5f','#aab1ff'],wardNames=['Без правил','Садовый','Производственный','Торговый']
function expandDistrict(){
let t=cur(),plan=E.expansion(t)
if(!plan){note('Нет подходящей свободной земли. Можно повысить плотность или освоить соседний город.');return}
let {op,line,gain,cost,lot}=plan
box('Новый квартал','<p>'+(op==='avenue'?'Новая улица разделит свободную землю на участки.':'Дорога подключит свободные участки на окраине.')+'</p><p>Участок № '+(lot+1)+' · +'+gain+' участков · '+cost+' ◈</p>')
btn(dlg,'Проложить улицу',async()=>{
if(await act(op,line,2)){dlg.close();rebuild();setAsideHidden(true)
let p=current()?.lots[lot];if(p)fly(globalPoint(currentCell,p.v),425)
note('Квартал подключён. Выбери участок для строительства.')}},'action').disabled=t.cash<cost
btn(dlg,'Вернуться к плану',planMenu)}
function planMenu(){
if(!own())return note('Сначала возьми город под управление')
let t=cur(),a=E.stats(t,s),need=E.demand(t,a)
box('Городской план','<div id="choices"></div><div class="grid" id="roads"></div><div class="grid" id="zones"></div><div class="grid" id="civic"></div><div class="grid" id="maps"></div><div class="grid" id="wards"></div><p id="explain"></p>')
let tabs=['roads','zones','civic','maps','wards'],tips=['Протяни улицу через пустую землю. Концы дойдут до границ участков. Для изменения уже существующих дорог используй узлы.','Выше число — больше спрос. Проведи кистью по подключённым участкам.','Укажи место на карте. Жёлтая обводка показывает прирост охвата. Подтверди стройку отдельной кнопкой.','Красный отмечает проблемные районы. Нажми на участок, чтобы узнать подробности.','Проведи кистью по земле и зданиям. Новое правило заменяет предыдущее. Число справа показывает площадь в участках.']
function selectTab(i){tabs.forEach((name,j)=>{$('#'+name).style.display=i===j?'grid':'none';$('#choices').children[j].classList.toggle('active',i===j)});$('#explain').textContent=tips[i]}
;['Улицы','Зоны','Службы','Карта','Районы'].forEach((label,i)=>btn($('#choices'),label,()=>selectTab(i)))
if(shoreIndex(currentCell)>=0)btn($('#roads'),'Пляж и порт',seasideMenu,'action')
btn($('#roads'),'Автобусы',()=>busMenu())
btn($('#roads'),'Освоить новый квартал',expandDistrict,'action')
for(let k of [6,30,31,8,7]){let locked=E.locked(t,k);btn($('#civic'),E.types[k][0]+(locked?' · от '+E.locks[k]+' жителей':' · '+E.price(t,k,0)+' ◈'),()=>services(k)).disabled=locked}
selectTab(0)
for(let k of [1,2,3,0]){
let count=t.lots.filter((_,i)=>(t.wards?.[i]||0)===k).length
let rules=['Снять правило','Земля +10 · содержание ¼ монеты в день','Выпуск +1 за уровень · земля −10','Выручка магазина +25% с округлением вверх']
let b=btn($('#wards'),'<span>'+wardNames[k]+'<br><span class="muted">'+rules[k]+'</span></span><b>'+count+'</b>',()=>edit('ward',k,wardNames[k]))
b.style.borderLeft='4px solid '+wardColors[k]}
$('#roads').insertAdjacentHTML('beforeend','<small>Свободная прокладка · за квартал</small>')
for(let [k,name] of [[2,'Улица с сетями'],[3,'Проспект'],[1,'Грунтовка'],[4,'Пешеходная тропа']]){
let b=btn($('#roads'),'<span class="sample s'+k+'"></span><span>'+name+'</span><b>'+[0,2,3,6,1][k]+' ◈</b>',()=>edit('avenue',k,name))
b.classList.add('roadType')}
$('#roads').insertAdjacentHTML('beforeend','<details><summary>Изменить дорогу по узлам</summary><div class="grid" id="edgesList"></div></details>')
;['Бульдозер','Улица · 1','С сетями · 2','Проспект · 4','Тропа · 1'].forEach((label,i)=>btn($('#edgesList'),label,()=>edit('road',i,label)))
$('#roads').insertAdjacentHTML('beforeend','<small>Перекрёстки</small>')
;['Убрать регулировку','Светофор','Приоритет проспекта'].forEach((name,k)=>btn($('#roads'),name,()=>edit('signal',k,name)))
let crops=E.fieldSupply(t)
btn($('#zones'),'Поле · 12 ◈ за участок<br>+ '+crops.food+' еды · + '+crops.grain+' зерна в день по городу',()=>edit('field',1,'Поле · 12 ◈ за участок'),'action').id='plantFields'
btn($('#zones'),'Убрать посевы',()=>edit('field',0,'Убрать посевы'))
for(let k of [1,11,4,2,10,0]){
let label=['Стереть зону','Жильё','Агро',null,'Офисы',,,,,,'Заводы','Торговля'][k]
let b=btn($('#zones'),label+(k?' · '+need[k]:''),()=>edit('paint',k,label))
b.style.borderLeft='5px solid '+(zoneColors[k]||'#fff');if(E.locked(t,k)){b.disabled=true;b.textContent='Заводы · нужно 1 000 жителей'}}
for(let k in layers)btn($('#maps'),layers[k],()=>edit('map',k,layers[k]))
}
function endTool(){
if(trace){dispose(trace);trace=null}
hideMark();anchor=gesture=tool=null;lens='';$('#editor')?.remove();setAsideHidden(false)
if(current()&&currentCell.r>=0)rebuild()}
function edit(op,k,label){
dlg.close();if(tool)endTool()
if(zoom<175)travel(id,260)
tool={op,k,id};lens=op==='map'?k:op==='service'?({6:'park',30:'park',31:'park',7:'care',8:'school'})[k]:'';side.hidden=true
let bar=document.createElement('div');bar.id='editor';document.body.append(bar)
bar.innerHTML='<div><b>'+label+'</b><br><span id=hint>'+(op==='field'?'Проведи по свободной земле. Нужны дорога и агроферма.':op==='signal'?'Выбери отмеченный перекрёсток':op==='ward'?'Закрась территорию района':op==='avenue'?'Проведи линию через пустые участки':op==='road'?'Начало → конец · цена за сегмент':op==='paint'?'Проведи кистью по участкам':k==='value'?'Красный — дешевле · бирюза — дороже':'Красный — проблема · бирюза — норма')+'</span></div>'
btn(bar,'План',()=>{endTool();planMenu()});btn(bar,'Готово',endTool,'action')
if(current())rebuild()}
function insideLot(p,v){
let pos=false,neg=false,a=p.cell.at(-1)
for(let b of p.cell){let cross=(b.x-a.x)*(v.z-a.z)-(b.z-a.z)*(v.x-a.x);pos||=cross>1e-7;neg||=cross< -1e-7;a=b}
return !(pos&&neg)}
function sketch(d,a){
gesture.start??=a
let v=gesture.start,n=[v.x,v.z,a.x,a.z],p=E.survey(d,cur(),n,tool.k),arr=[],lots=[],verge=[]
gesture.line=p.error?null:n
if(trace)dispose(trace)
if(p.error)seg(arr,surface(v,.24),surface(a,.24))
else for(let [u,w] of p.front){
let r=V(w.z-u.z,0,u.x-w.x).normalize().multiplyScalar(d.step*.061)
for(let sign of [-1,1])seg(arr,surface(u.clone().addScaledVector(r,sign),.21),surface(w.clone().addScaledVector(r,sign),.21))}
if(p.error){
for(let i of p.protectedLots||[]){
let cell=d.lots[i].cell
cell.forEach((u,j)=>seg(lots,surface(u,.15),surface(cell[(j+1)%cell.length],.15)))}}
else{
for(let poly of p.previewGood||[])poly.forEach((u,j)=>seg(lots,surface(u,.15),surface(poly[(j+1)%poly.length],.15)))
for(let poly of p.previewVerge||[])poly.forEach((u,j)=>seg(verge,surface(u,.15),surface(poly[(j+1)%poly.length],.15)))}
trace=lines(d.root,arr,p.error?0xff604b:0xfff7c4)
if(lots.length)lines(trace,lots,p.error?0xff512c:p.connected?0x74ffed:0xffbf6a)
if(verge.length)lines(trace,verge,0x5ca86c)
$('#hint').textContent=p.error||p.cost+' ◈ · '+(p.cropLoss?'Потеря посевов −'+p.cropLoss+' м² · ':'')+(p.cut.jobs.length===0&&p.cut.edges?.length?'Улица по границе участков':'Под застройку '+p.buildable+(p.verge?' · газон '+p.verge:''))+' · '+(!p.connected?'Нет связи с центром':tool.k===4?'Только пешком':'Есть выезд')}
function preview(e){if(tool.op==='service')return testService(e)
let d=current(),v=ground(e.clientX,e.clientY)
if(!v||!d||tool.id!==id){if(gesture)gesture.line=null;return}
let a=localPoint(currentCell,v),road=tool.op==='road',list=road?d.nodes:d.lots,idx=-1,best=d.step*d.step*3
if(tool.op==='avenue')return sketch(d,a)
if(tool.op==='signal'){
let node=d.nodes.filter(v=>v.distanceTo(a)<d.step*.4&&v.neighbors.filter(w=>cur().roads[E.link(v.num,w.num)]).length>=3).sort((v,w)=>v.distanceTo(a)-w.distanceTo(a))[0]
gesture.pick=node?.num;return}
list.forEach((p,i)=>{let x=!road&&insideLot(p,a)?-1:(p.v||p).distanceToSquared(a);if(x<best){idx=i;best=x}})
if(idx<0)return
if(road){anchor??=idx;gesture.end=idx}
else if((tool.op==='ward'||!cur().lots[idx][0])&&gesture.lots.size<96)gesture.lots.add(idx)
let arr=[]
if(road){let proposal=E.proposal(cur(),anchor,idx,tool.k),{path}=proposal
for(let i=1;i<path.length;i++)seg(arr,surface(d.nodes[path[i-1]],.18),surface(d.nodes[path[i]],.18))
let p=d.nodes[anchor]
for(let axis of [V(.45,0,0),V(0,0,.45)])seg(arr,surface(p.clone().sub(axis),.2),surface(p.clone().add(axis),.2))
let impact=path.length>1?E.impact(cur(),proposal):{gain:[],lost:[]}
for(let [lots,color] of [[impact.gain,0x53ffd1],[impact.lost,0xff594d]]){
let outline=[]
for(let n of lots){let cell=d.lots[n].cell;cell.forEach((u,i)=>seg(outline,surface(u,.21),surface(cell[(i+1)%cell.length],.21)))}
if(outline.length)arr.overlays=(arr.overlays||[]).concat([{outline,color}])}
$('#hint').textContent=path.length<2?'Выбери конец улицы':proposal.cost+' ◈ · '+(tool.k===4?'Только пешком':('Новых участков +'+impact.gain.length))+(impact.lost.length?' · Потеряют доступ или воду '+impact.lost.length:'')}
else for(let n of gesture.lots){let cell=d.lots[n].cell;cell.forEach((u,i)=>seg(arr,surface(u,.15),surface(cell[(i+1)%cell.length],.15)))}
if(tool.op==='field')$('#hint').textContent=tool.k?'Посев · '+[...gesture.lots].filter(i=>!cur().fields?.[i]).length*12+' ◈ · отпусти для подтверждения':'Снять посевы · '+gesture.lots.size
if(trace)dispose(trace);trace=lines(d.root,arr,0xfff57d);for(let {outline,color} of arr.overlays||[])lines(trace,outline,color)}
cv.addEventListener('pointerdown',e=>{
if(!tool||tool.op==='map'||zoom<100||e.button!==0||e.shiftKey)return
if(e.pointerType==='touch'&&gesture){
let first=gesture.touch;gesture=null;anchor=null
if(trace){dispose(trace);trace=null}
if(first)touches.set(first.id,[first.x,first.y])
return}
if(touches.size)return
e.stopImmediatePropagation();cv.setPointerCapture(e.pointerId);gesture={lots:new Set(),touch:{id:e.pointerId,x:e.clientX,y:e.clientY}};preview(e)},true)
cv.addEventListener('pointermove',e=>{if(gesture?.touch){gesture.touch.x=e.clientX;gesture.touch.y=e.clientY}if(tool?.op==='service'&&tool.fixed)return;if(gesture||tool?.op==='service'&&e.pointerType==='mouse'&&!e.buttons)preview(e)},true)
cv.addEventListener('pointerup',async e=>{
if(!gesture)return
e.stopImmediatePropagation()
if(tool.op==='avenue'&&gesture.start)preview(e)
let {lots,end,line,pick}=gesture;gesture=null
if(tool.op==='signal'){if(pick==null)return note('Нажми на цветную точку в центре перекрёстка');if(await act('signal',pick,tool.k)){rebuild();side.hidden=true;note('Режим перекрёстка изменён')}return}
if(tool.op==='service'){
 testService(e)
 tool.fixed=!!tool.valid
 if(tool.fixed)$('#hint').textContent='№ '+(tool.pick+1)+' закреплён · '+$('#hint').textContent
 return
}
if(tool.op==='road'&&(end==null||anchor===end))return
let n=tool.op==='avenue'?(line||[]):tool.op==='road'?[anchor,end]:[...lots]
anchor=null;if(trace)dispose(trace);trace=null
if(id===tool.id&&n.length&&await act(tool.op,n,tool.k)){rebuild();if(tool){side.hidden=true;$('#hint').textContent=tool.op==='paint'&&tool.k?E.zoneReason(cur(),n[0],s):'Готово · казна '+cur().cash+' ◈'}}},true)
cv.addEventListener('pointercancel',()=>{gesture=null;anchor=null;if(trace){dispose(trace);trace=null}})
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&tool)endTool()})
function dashboard(){
let t=cur(),a=E.stats(t,s),ps=E.peopleOf(t),pop=E.population(t),assigned=E.hiring(t)
box(pop>=1e6?'Мировой центр':pop>=100000?'Метрополия':'Городские службы','<p>'+pop.toLocaleString('ru')+' жителей · '+t.pop+' представителей × '+E.scales[t.stage]+'. Рабочие места, жильё и ресурсы считаются на представителя. Один год проходит за 24 дня.</p><div class=grid>'+[['Без дороги',a.offline],['Перегрузки',a.jam],['Питьевая вода',a.water],['Стоки',a.sewer],['Продажи за день',t.sold+' ◈'],['Ищут работу',ps.filter((p,i)=>E.jobSeeker(p,assigned[i]??-1)).length]].map(([l,n])=>'<div class=cell>'+l+'<b>'+n+'</b></div>').join('')+'</div>')
btn(dlg,'План, дороги и слои →',planMenu,'action')
btn(dlg,'Склады и перевозки →',logistics)
for(let [n,label] of ['Энергия, вода, стоки','Охват школ и клиник','Пропускная способность улиц'].entries()){
let el=document.createElement('p');dlg.append(el);el.innerHTML=label+' · '+t.fund[n]+'%<br><input type=range min=50 max=150 step=25 value='+t.fund[n]+' style="width:100%;accent-color:#64efd1">'
let forecast=document.createElement('span');forecast.className='muted';el.append(forecast)
el.querySelector('input').oninput=e=>{
let fund=t.fund.slice();fund[n]=+e.target.value
let next=E.stats({...t,fund},s)
forecast.textContent=fund[n]+'% · '+(n===0?'Энергия '+delta(next.power)+' · вода '+delta(next.water)+' · стоки '+delta(next.sewer):n===1?'Счастье '+next.health+'%':'Перегрузки '+next.jam)+' · бюджет '+delta(next.income)+' ◈/день'}
el.querySelector('input').onchange=async e=>{if(await act('fund',n,+e.target.value))dashboard()}}
let density=E.densityPlan(t,E.stats(t,s));if(density){
dlg.insertAdjacentHTML('beforeend','<p>Для повышения плотности нужны счастье от 60%, ресурсы без дефицита, '+(120+t.stage*5)+' представителей и грузовые терминалы суммарного уровня '+(1+Math.floor(t.stage/3))+'.</p>')
btn(dlg,'Плотность ×'+E.scales[t.stage+1]+' · '+density.cost+' ◈',async()=>{if(await act('scale'))dashboard()},'action')}
for(let [n,l] of [[100,'Жильё и фермы'],[500,'Школы и клиники'],[1000,'Промышленность и порты'],[5000,'Вокзалы'],[10000,'Университет'],[25000,'Аэропорт'],[50000,'Небоскрёбы'],[100000,'Метрополия'],[1000000,'Мировой центр']])dlg.insertAdjacentHTML('beforeend','<p>'+(t.peak>=n?'✓ ':'○ ')+n.toLocaleString('ru')+' · '+l+'</p>')
for(let e of t.events)dlg.insertAdjacentHTML('beforeend','<p>День '+e.day+' · Переехали '+e.count+' · '+nameOf(e.from)+' → '+nameOf(e.to)+'</p>')}
function logistics(){
let t=cur()
box('Грузовые рейсы','<p>Ферма → пекарня → терминал → рынок или кафе<br>Лес → лесопилка → мебель → терминал → рынок<br>Руда → сталь → машины или детали → терминал</p><p>Разгрузка в начале следующего дня. Нажми на рейс, чтобы открыть получателя.</p>')
dlg.insertAdjacentHTML('beforeend','<div class=grid><div class=cell>Ожидают разгрузки<b>'+(t.haul?.length||0)+'</b></div><div class=cell>Задержано пробками<b>'+(t.delays?.length||0)+'</b></div></div>')
if(t.delays?.length)btn(dlg,'Найти пробку на карте',()=>edit('map','traffic','Трафик'))
for(let x of t.runs.filter(x=>x.r>=0))btn(dlg,E.resources[x.r]+' × '+x.num+(x.minutes?' · '+x.minutes+' мин ':' ')+'<b>№ '+(x.i+1)+' → '+(x.j+1)+'</b>',()=>lot(x.j))
dlg.insertAdjacentHTML('beforeend','<p>Междугородние линии · 100 ◈. Постройте однотипные терминалы в обоих городах. Для поезда нужен общий фонд 150 ◈, для корабля — два берега.</p>')
for(let b of Object.values(s.towns))if(t!==b){let el=document.createElement('div');dlg.append(el);el.innerHTML='<p>'+nameOf(b.id)+'</p><div class=grid></div>'
;['Поезд','Рейс','Судно'].forEach((label,i)=>btn(el.lastChild,label,async()=>{if(await act('freight',b.id,i)){dlg.close();syncRoutes();fly(center,1)}}))}}
function civicModel(p,k,l,i){
let b=(...args)=>shape(p,...args),ink='#344f63',wall='#ffe7bb',mint='#3bc6b2',brick='#d65b39'
if(k===29)return padModel(p,l);if(k===27){let h=4+l*.8
for(let side of [-1,1]){
b(l>=3?mint:wall,.49*side,h/2,.49,.066,h,.066)
if(l>=2)b(ink,side*.59,h*.26,0,.24,h*.52,.72)
if(l>=3)for(let j=0;j<3;j++)b(lampCool,side*.59,h*.52-j*.22,0,.265,.08,.74)}
if(l>=4){b(glass,0,h+.13,0,.83,.27,.83);b(mint,0,h+.29,0,.88,.065,.88);b(lamp2,0,h+.7,0,.068,.091,.068,sphere)}
b(ink,0,h/2,0,1,h,1);for(let j=.3;j<h;j+=.28)b('#80cce0',0,j,0,1.05,.115,1.05);b(wall,0,h+.32,0,.055,.7,.055);return h+.7}
if(k===19){
b('#659757',0,.035,0,1.96,.07,1.96)
for(let j=-1;j<=1;j++)tree(p,j*.58,-.59,.93)
b('#a36c42',-.36,.34,.23,.85,.6,.62)
for(let a of [-1,1])b('#364b50',-.36+a*.236,.72,.23,.55,.07,.79).rotation.z=-a*.42
b(lamp,-.5,.4,.55,.19,.20,.04);b(ink,-.19,.25,.55,.18,.40,.04)
for(let j=0;j<l;j++)b('#b47d4c',.56,.15+j*.128,.38,.074,.56,.074,cyl).rotation.z=pi/2
if(l>=2)for(let a of [-1,1])b(ink,.51+a*.18,.71,-.24,.056,1.42,.056)
if(l>=3){b(wall,.51,1.38,-.24,.57,.34,.48);b(glass,.51,1.42,.012,.48,.18,.025);b('#385849',.51,1.62,-.24,.67,.14,.60)}
if(l>=4)b(lamp,.51,1.78,-.24,.066,.11,.066,sphere)
return 1.85}
if(k===17){
b(ink,0,.06,0,1.96,.12,1.94)
for(let x of [-.45,.45]){
b('#aabdc0',x,.26,.12,.43,.32,.43,parkDisc)
b(mint,x,.425,.12,.37,.02,.37,parkDisc)
b(ink,x,.46,.12,.055,.07,.83)
b(wall,x,.55,.12,.084,.16,.084,cyl)
if(l>=2)b('#ecc768',x,.46,.12,.81,.05,.047)
if(l>=3)b(lampCool,x,.66,.12,.067,.08,.067,sphere)}
b(wall,0,.36,-.61,1.45,.5,.48);b(ink,0,.64,-.61,1.53,.09,.57)
if(l>=4)for(let j=-1;j<=1;j++)b('#497eaf',j*.46,.75,-.61,.42,.046,.48).rotation.x=.26
return .93}
b(ink,0,.08,0,1.94,.16,1.94)
let c=[mint,brick,wall,'#b68754','#875482','#929bad',brick,'#5294af',mint,'#3d96b1',ink,'#df892f'][k-17]
let skin=[wall,'#ddad80','#96b7bf','#eef0de'][l-1],top=.84+.13*l
b(skin,0,top/2,-.23,1.62,top,1)
b(c,0,top,-.23,1.74,.12,1.10)
for(let a of [-1,0,1]){
b(ink,.5*a,.47,.28,.39,.55,.04)
b(a===0?lamp:glass,a*.5,.77,.292,.36,.12,.044)
if(l>=2)b(cream,a*.5,.66,.36,.41,.04,.15)}
for(let side of [-1,1])for(let z of [-.55,-.26,.03])b(l>=3?lampCool:glass,.812*side,.62,z,.028,.25,.19)
if(l>=3){b(ink,0,top+.18,-.50,1.25,.28,.34);b(lampCool,0,top+.19,-.32,1.08,.13,.03)}
if(l===4)for(let j=-1;j<=1;j++)b('#315980',j*.45,top+.14,.057,.41,.048,.42).rotation.x=.27
if(k===18){
for(let j=-4;j<=4;j++)b(j%2?cream:brick,j*.168,.87,.49,.17,.052,.44).rotation.x=.26
for(let j=0;j<l+2;j++)b('#e6a24a',j*.185-.51,.315,.70,.085,.07,.12,sphere)
b('#8f5535',0,.22,.70,1.37,.136,.33);b(brick,-.57,top+.38,-.12,.17,.82,.17)}
if(k===20||k===21){
for(let j=0;j<l+2;j++)b(j%2?'#bd8658':'#8d593a',-.34,.245+.13*j,.64,k===20?.075:.76,k===20?.94:.10,k===20?.075:.36,k===20?cyl:cube).rotation.z=k===20?pi/2:0
b('#edbc56',.55,.43,.66,.36,.56,.41);b(ink,.55,.62,.87,.26,.15,.04)}
if(k===22||k===23){
for(let x of [-.52,.52]){
b(ink,x,top+.40,-.16,.145,1.02,.145,cyl)
b(k===22?'#e6ae44':brick,x,top+.87,-.16,.16,.18,.16,cyl)}
for(let j=0;j<l+3;j++)b(k===22?'#71717c':'#bd6542',-.6+j*.20,.24,.68,.12,.14+.07*(j%2),.18,sphere)}
if(k===24||k===25){
for(let a of [-1,1])b('#a4b1bc',0,.18,.66+a*.15,1.9,.04,.04)
for(let j=0;j<(k===25?3:2);j++){
let x=k===25?(j-1)*.59:j*.86-.43
b(j===1?brick:c,x,.30,.66,.55,.20,.29);b(lampCool,x,.45,.66,.38,.12,.26)
for(let a of [-1,1])b('#23343c',x+a*.17,.24,.806,.092,.12,.043)}}
if(k===26){
b(ink,.54,1.25,0,.21,1.2,.21);b(mint,.54,1.86,0,.52,.32,.52);b(cream,.54,2.06,0,.61,.08,.61)
b(cream,0,.26,.63,1.06,.14,.11);b(cream,0,.32,.63,.19,.05,.58);b(brick,.43,.37,.63,.13,.26,.06)}
if(k===28){
b(c,-.6,1,.6,.1,2,.1);b(c,0,2,.6,1.5,.1,.1);b(ink,.38,1.54,.6,.04,.91,.04)
for(let j=0;j<l;j++)b(j%2?brick:mint,.2,.29+j*.22,.63,.73,.20,.36)}
return Math.max(2.1,top+1)}


let lastActivity=performance.now(),previousNormal=null,lastBearing=0,moonClock=0
function wakeWorld(){lastActivity=performance.now()}
for(let event of ['pointerdown','pointermove','wheel','keydown','visibilitychange'])document.addEventListener(event,wakeWorld,{passive:true})
function basis(){
if(!previousNormal){right.crossVectors(up,center);if(right.lengthSq()<1e-8)right.set(1,0,0);previousNormal=V()}
else right.applyQuaternion(new T.Quaternion().setFromUnitVectors(previousNormal,center))
right.addScaledVector(center,-center.dot(right)).normalize().applyAxisAngle(center,bearing-lastBearing)
previousNormal.copy(center);lastBearing=bearing;north.crossVectors(center,right).normalize()}
function idleOrbit(ms,dt){
if(document.body.classList.contains("filming")||zoom<.14||zoom>1.55||dlg.open||flight||tool||touches.size||following>=0||document.hidden||Math.abs(goal-zoom)>.001||ms-lastActivity<12000)return
let angle=dt*.044*smooth(12000,14500,ms-lastActivity)
let upright=V().crossVectors(up,center)
if(upright.lengthSq()>.0001){
upright.normalize()
let roll=Math.atan2(center.dot(V().crossVectors(right,upright)),right.dot(upright))
right.applyAxisAngle(center,roll*(1-Math.exp(-dt*.22*smooth(12000,18000,ms-lastActivity))))}
center.y*=Math.exp(-dt*.10*smooth(12000,18000,ms-lastActivity))
center.applyAxisAngle(up,angle).normalize()
if(previousNormal){previousNormal.applyAxisAngle(up,angle);right.applyAxisAngle(up,angle)}
dirty=true}
function cosmos(g,w,h){
let W=Math.min(1000,w),H=Math.ceil(W*h/w),tmp=document.createElement('canvas')
tmp.width=W;tmp.height=H;let b=tmp.getContext('2d'),im=b.createImageData(W,H)
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
let x=i/W,y=j/H,u=x*3.4,v=y*2.6,warp=granite(u,v,5),q=granite(u*2+warp,v*2,4)
let band=y-.86+.76*x-.29*(warp-.4)-.18*Math.sin(5*x+.8),cloud=0,a=.55
for(let k=0;k<6;k++){cloud+=a*granite(u+q,v+warp,25);u=u*2.09+12;v=v*2.09+1;a*=.55}
let mist=Math.pow(Math.max(0,cloud-.22),2)*Math.exp(-band*band*8),dust=Math.pow(Math.max(0,.89-cloud),2)*Math.exp(-Math.abs(band+.06)*12)
let core=mist*Math.exp(-Math.abs(band)*19)*1.3,teal=smooth(.19,.9,warp),n=rand()*2.6,p=(j*W+i)*4
im.data[p]=4+n+mist*(175-139*teal)+core*123+dust*30
im.data[p+1]=9+n+mist*(47+117*teal)+core*105+dust*33
im.data[p+2]=25+n+mist*226+core*122+dust*106
im.data[p+3]=255}
b.putImageData(im,0,0);g.drawImage(tmp,0,0,w,h)
g.globalCompositeOperation='lighter'
for(let i=0;i<w*h/218;i++){
let x=rand()*w,y=rand()*h,s=rand()**12,r=.28+.89*s
g.fillStyle=['#8dc3ff','#ffe5c4','#cdbfff','#eefaff'][i%4];g.globalAlpha=.24+.66*rand()
if(s>.958){g.shadowBlur=7;g.shadowColor=g.fillStyle;g.fillRect(x-4,y-.22,8,.44);g.fillRect(x-.22,y-4,.44,8)}
g.beginPath();g.arc(x,y,r,0,7);g.fill();g.shadowBlur=0}
g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function makeLuna(){
let canvas=document.createElement('canvas');canvas.width=768;canvas.height=384
let g=canvas.getContext('2d'),img=g.createImageData(768,384)
for(let j=0;j<384;j++)for(let i=0;i<768;i++){
let a=i*pi/384,b=(j-192)*pi/384,x=Math.cos(a)*Math.cos(b),y=Math.sin(b),z=Math.sin(a)*Math.cos(b)
let maria=granite(3*x,3*y,3*z)*.74+.26*granite(8*x,8*y,8*z)
let f=86+119*smooth(.36,.56,maria)+granite(x*18,y*18,z*18)*28+stoneHash(i,j,2)*13
let p=(j*768+i)*4;img.data.set([f,f*1.01,f*1.04,255],p)}
g.putImageData(img,0,0)
for(let i=0;i<1400;i++){let x=stoneHash(i,8,9)*768,y=stoneHash(i,5,3)*384,r=1+stoneHash(i,2,7)**8*11
for(let j of [1,0]){g.beginPath();g.arc(x+j*r*.2,y+j*r*.2,r,0,tau);g.fillStyle=j?'#ffffff4d':'#1c264448';g.fill()}}
let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
// sunView is the direction to the star in view space, set every frame by turnMoon.
let m=new T.Mesh(new T.SphereGeometry(1,64,40),new T.ShaderMaterial({uniforms:{atlas:{value:tex},sunView:{value:V(.78,.38,.59).normalize()}},vertexShader:'varying vec2 st;varying vec3 norm;void main(){st=uv;norm=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D atlas;uniform vec3 sunView;varying vec2 st;varying vec3 norm;
void main(){vec3 n=normalize(norm);float light=dot(n,sunView);vec3 col=texture2D(atlas,st).rgb;
// Airless rock: an even day side, a crisp terminator, cold planetshine on the night side.
gl_FragColor=vec4(col*(vec3(.105,.13,.2)+smoothstep(-.03,.2,light)*(.9+.32*max(0.,light))),1.);
#include <colorspace_fragment>
}`}))
scene.add(m);return m}
const luna=makeLuna()
const skyChart=document.createElement('canvas'),chart=skyChart.getContext('2d')
skyChart.style.pointerEvents='none';cv.after(skyChart)
// The WebGL sky or the globe covers the whole view, so the old 2D backdrop is taken out of the page.
$('#sky').style.display='none'
// Each chart label is lettered once into its own small canvas, shadow included, and only copied after that.
const chartInk=new Map()
function chartLabel(name,color,dpr){
let key=name+color+dpr,ink=chartInk.get(key)
if(ink)return ink
let c=document.createElement('canvas'),g=c.getContext('2d'),text=name.toUpperCase()
// Tracked capitals. Where the canvas has no letterSpacing, hair spaces between the letters stand in for it.
const pen=()=>{g.font='600 11px "Segoe UI",system-ui,-apple-system,sans-serif';g.textBaseline='middle';if('letterSpacing' in g)g.letterSpacing='1.5px';else text=[...name.toUpperCase()].join('\u200a')}
pen();let wide=Math.ceil(g.measureText(text).width)
c.width=(wide+16)*dpr;c.height=30*dpr;g.setTransform(dpr,0,0,dpr,0,0);pen()
g.shadowColor='#02050e';g.shadowBlur=5;g.fillStyle=color;g.fillText(text,8,15);g.fillText(text,8,15)
ink={c,wide};chartInk.set(key,ink);return ink}
let chartPitch=.72,chartAngle=0,chartHits=[]
const atlasCam=cam.clone(),chartSpot=V()
function skyVisible(){return scale*R<Math.hypot(Math.max(dx,innerWidth-dx),Math.max(dy,innerHeight-dy))*1.06}
function drawAtlas(){
if(!skyVisible()&&skyChart.hidden)return
skyChart.hidden=!skyVisible()
let g=chart,w=innerWidth,h=innerHeight,dpr=Math.min(2,devicePixelRatio)
if(skyChart.width!==Math.round(w*dpr)||skyChart.height!==Math.round(h*dpr)){
skyChart.width=Math.round(w*dpr);skyChart.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0)}
g.clearRect(0,0,w,h);chartHits=[]
let far=zoom<.14
$('#badge').title=far?'Изменить скорость обзора. Расстояния и периоды орбит показаны условно.':''
skyChart.style.zIndex=""
// Ease the city UI away before the orbital labels appear.
document.body.style.setProperty('--local-ui',smooth(.24,.38,zoom))
document.body.classList.toggle('atlas',far)
if(!skyVisible())return
let t=systemTime
// Match the perspective radius to the live orthographic globe.
let fade=1-smooth(.15,.21,zoom)
let dist=Space.EARTH.r*1e-5*h/(2*Math.tan(22*pi/180)*scale*R)
// Up close the sky is seen from skyPlan.reach, further back than the magnified globe. The true distance joins in
// gradually over the whole pull-back, so the sky drifts with the zoom and never stands still like a backdrop.
// A directed shot keeps the older rule: the sky holds its zoom-0.30 distance.
let hold=directorSky?0:panelSky()?skyPlan.near:skyPlan.reach
let skyDistance=hold?Math.hypot(hold,dist):dist*(1+(zoom/.30-1)*smooth(.26,.36,zoom))
let inset=hold?skyDistance/dist:1
Flight3D.overview.skyFocus(dx,dy,zoom<.15?0:scale*R)
let bodies=Flight3D.overview(renderer,t,skyDistance,chartAngle,chartPitch,w/h,fade,zoom<.15?null:id=>{
if(id==='earth')return {x:2*dx/w-1,y:1-2*dy/h,r:2*scale*R/h}
let p=chartSpot.copy(luna.position).project(cam)
return {x:p.x,y:p.y,r:luna.visible?2*luna.scale.x*scale/h:0}},lunarTime(),mapFrame,inset)
let earth=bodies.find(p=>p.b.id==='earth'),moon=bodies.find(p=>p.b.id==='moon')
let cx=dx+(earth.x-dx)*fade,cy=dy+(earth.y-dy)*fade
let unit=scale+(Math.max(scale,earth.r/R)-scale)*fade
atlasCam.copy(cam)
Object.assign(atlasCam,{left:-cx/unit,right:(w-cx)/unit,top:cy/unit,bottom:(cy-h)/unit})
atlasCam.updateProjectionMatrix()
// The lunar projection is shared with turnMoon, including during UI easing.
// While the globe is still magnified over the sky, the moon keeps turnMoon's own place beside it.
if(zoom<.15&&inset<1.02){
luna.position.copy(center).multiplyScalar(moon.depth<earth.depth?R*1.5:-R*1.5).addScaledVector(right,(moon.x-cx)/unit).addScaledVector(north,(cy-moon.y)/unit)
luna.scale.setScalar(moon.r/unit)}
earth.x=cx;earth.y=cy;earth.r=unit*R
let lunarScreen=chartSpot.copy(luna.position).project(atlasCam)
moon.x=(1+lunarScreen.x)*w/2;moon.y=(1-lunarScreen.y)*h/2;moon.r=luna.scale.x*unit
g.globalAlpha=1-smooth(.15,.24,zoom)
// Chart lettering: small tracked capitals beside each body, a soft shadow instead of an outline.
let star=bodies.find(p=>p.b.star),shown=[]
for(let point of bodies.sort((a,b)=>a.depth-b.depth)){
let {x,y,r,b,depth}=point
if(depth>1||depth< -1||x<0||y<0||x>w||y>h||b.id==='moon'&&dist>500)continue
if(zoom>=.15&&(b.id==="earth"||Math.hypot(x-cx,y-cy)<unit*R))continue
chartHits.push(point);shown.push(point)
if(r<6&&!b.star){
// Too small for the 3D pass: a dot whose bright side faces the star on screen.
let size=Math.max(r,b.gas?7:5),sx=star.x-x,sy=star.y-y,sl=Math.hypot(sx,sy)||1
let shine=g.createRadialGradient(x+sx/sl*size*.5,y+sy/sl*size*.5,0,x,y,size*1.2)
shine.addColorStop(0,'#fffbee');shine.addColorStop(.34,b.color);shine.addColorStop(1,'#080d1b')
g.save();g.fillStyle=shine;g.beginPath();g.arc(x,y,size,0,tau);g.fill()
if(b.ring){g.strokeStyle=b.color;g.beginPath();g.ellipse(x,y,size*1.65,size*.42,-.45,0,tau);g.stroke()}g.restore()}}
let placed=[],disks=shown.map(p=>[p.x,p.y,Math.max(p.r,p.b.star?9:p.b.gas?7:5)])
const clear=(left,top,wide,skip)=>left>6&&top>6&&left+wide<w-6&&top+14<h-6&&!placed.some(([a,c,d])=>left<a+d+6&&a<left+wide+6&&Math.abs(top-c)<17)&&!disks.some(([a,c,d],i)=>i!==skip&&Math.hypot(a-Math.max(left,Math.min(left+wide,a)),c-Math.max(top,Math.min(top+14,c)))<d+3)
shown.forEach((point,index)=>{
let {x,y,b}=point,ink=chartLabel(b.name,b.star?'#ffe9bf':b.id==='earth'?'#a1efd6':'#dbe6ff',dpr),wide=ink.wide,rim=disks[index][2]+(b.star?12:8),pick=null
// Beside the body first, then below and above, then further out on a hairline.
let sides=b.star?[[0,1],[0,-1],[1,0],[-1,0]]:[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]
for(let reach of [0,14,30,48]){
for(let [ux,uy] of sides){
let ax=x+ux*(rim+reach),ay=y+uy*(rim+reach+(ux?0:3)),left=ux>.3?ax:ux< -.3?ax-wide:ax-wide/2,top=ay-7
if(clear(left,top,wide,index)){pick=[left,top,wide,ax,ay,reach,ux,uy];break}}
if(pick)break}
if(!pick)return
let [left,top,,ax,ay,reach,ux,uy]=pick
placed.push([left,top,wide])
if(reach){g.save();g.globalAlpha*=.4;g.strokeStyle='#cfe0ff';g.lineWidth=1;g.beginPath();g.moveTo(x+ux*(disks[index][2]+3),y+uy*(disks[index][2]+3));g.lineTo(ax-ux*4,ay-uy*4);g.stroke();g.restore()}
g.drawImage(ink.c,left-8,top-8,ink.c.width/dpr,ink.c.height/dpr)})
g.globalAlpha=1}
const targets=[Space.MOON,...Space.PLANETS.filter(b=>b.id!=='earth')]
let logOwner='',surveyed=new Set(),lastScan=-1
function surveyLog(){
let k='selene-survey:'+location.pathname+':'+uid
if(logOwner!==k){
logOwner=k;surveyed=new Set()
try{surveyed=new Set(JSON.parse(localStorage.getItem(k)||'[]'))}catch{}}
return surveyed}
function logEncounters(ms){
if(ms-lastScan<500)return
lastScan=ms
for(let city of me()?.ids||[]){
let m=s.towns[city]?.mission
if(!m||m.phase==='lost')continue
let b=targets.find(t=>t.id===m.body)
if(!b||surveyLog().has(b.id)||!(Math.hypot(m.x,m.y,m.z||0)<=b.r*3))continue
surveyed.add(b.id)
try{localStorage.setItem(logOwner,JSON.stringify([...surveyed]))}catch{}
note('Открыт подробный обзор · '+b.name)}}
let scopeFrame=0
function telescope(body=Space.MOON){
cancelAnimationFrame(scopeFrame)
let known=surveyLog().has(body.id),index=targets.indexOf(body)
box('Обсерватория','<div class="row scopeRow"><button id="prevBody" aria-label="Предыдущий объект">‹</button><select id="targetBody" aria-label="Объект наблюдения">'+targets.map((b,i)=>'<option value="'+i+'">'+b.name+(surveyed.has(b.id)?' ✓':'')+'</option>').join('')+'</select><button id="nextBody" aria-label="Следующий объект">›</button></div><div id="ocular"><span id="scopeLabel">'+(known?'АРХИВ ЭКСПЕДИЦИИ':'ТЕЛЕСКОП')+'</span></div><label class="row">Увеличение <input type="range" id="scopeZoom" min=".65" max="'+(known?2.4:1.24)+'" step=".01" value="1"><output id="scopeFactor">1.0×</output></label><p>'+body.name+' · '+Math.round(body.r/1000)+' км · '+(body.gas?'газовый гигант':body.atm?'есть атмосфера':'без атмосферы')+'</p><p class="muted">'+(known?'Вращай модель пальцем или мышью.':'Для подробного обзора подлети на ракете своего города на высоту до '+Math.round(2*body.r/1000)+' км. Учебные полёты не учитываются.')+'</p><small>Исследовано '+surveyed.size+' из '+targets.length+' · на этом устройстве</small>')
let select=$('#targetBody');select.value=index;select.onchange=()=>telescope(targets[+select.value])
$('#prevBody').onclick=()=>telescope(targets[(index+targets.length-1)%targets.length])
$('#nextBody').onclick=()=>telescope(targets[(index+1)%targets.length])
let lens=$('#ocular'),scope=Flight3D.observe(body,known),drag=null
scope.canvas.style.filter=known?'none':'blur(1.6px) saturate(.82)'
lens.prepend(scope.canvas)
lens.onpointerdown=e=>{lens.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
lens.onpointermove=e=>{if(drag){scope.move(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]}}
lens.onlostpointercapture=()=>drag=null
let z=$('#scopeZoom');z.oninput=()=>{scope.zoom(+z.value);$('#scopeFactor').textContent=(+z.value).toFixed(2)+'×'}
lens.onwheel=e=>{e.preventDefault();z.value=+z.value*Math.exp(-e.deltaY*.001);z.oninput()}
let prev=-100
function tick(ms){if(!dlg.open||!lens.isConnected)return
if(ms-prev>32){scope.draw(ms);prev=ms}
scopeFrame=requestAnimationFrame(tick)}
tick(performance.now())}
function skyTools(){
let brand=$('header div'),time=document.createElement('time')
time.id='realClock';time.title='Местное время устройства'
brand.append(time)
let update=()=>{let now=new Date(),t=now.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
time.textContent='◷ '+t+' · местное'
let dt=dlg.querySelector(':scope >.row:first-child h2')
if(dlg.open&&dt){let tm=dt.parentNode.querySelector('time')||document.createElement('time');tm.style.cssText='font:12px system-ui;color:#a8d2ce';tm.textContent=t;dt.after(tm)}
let flightClock=$('#sfsTopLeftBtns')
if(flightClock&&!flightClock.querySelector('time'))flightClock.append(document.createElement('time'))
if(flightClock)flightClock.querySelector('time').textContent=t}
update();setInterval(update,1000)
let open=btn($('header'),'<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="1.7"><path d="m3 12 15-9 3 6-16 6zM11 13l-5 8m5-8 5 8m-5-8v8M15 5l2.6 5.2M2 14l-1 1"/></svg>',()=>telescope());open.id='scopeBtn';open.title='Телескоп';open.setAttribute('aria-label','Телескоп')}

function chartTap(x,y){
let a=chartHits.filter(p=>Math.hypot(p.x-x,p.y-y)<Math.max(17,p.r)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
if(!a)return
let b=a.b
box(b.name,'<p>'+ (b.star?'Звезда':b.id==='moon'?'Спутник Селены':b.gas?'Газовый гигант':b.atm?'Каменистая планета с атмосферой':'Каменистая планета без атмосферы')+'</p><p>Радиус '+Math.round(b.r/1000)+' км · '+(b.mu/b.r**2).toFixed(2)+' м/с²</p>'+(b.au?'<p>Орбита '+b.au+' а.е.</p>':''))
if(targets.some(t=>t.id===b.id))btn(dlg,'Открыть телескоп',()=>telescope(targets.find(t=>t.id===b.id)),'action')
if(!b.star&&!b.gas&&b.id!=='earth')btn(dlg,'🏗 3D-колония на '+b.name,()=>{dlg.close();openColony(b.id)},'action')
btn(dlg,'Вернуться к Селене',()=>{dlg.close();fly(center,1)},'action')}
// Local orrery clock. Never mutate a mission, city tick or server time.
let systemTime=0,orbitRate=1
function speedLabel(){return 'Орбиты · '+(orbitRate?orbitRate+'×':'пауза')}
function lunarTime(){return moonClock*52}
// Fixed transform from the rotating planet to the orbital map.
const solarAxis=V(),solarRay=V(),globeToMap=new T.Quaternion(),mapFrame=new T.Quaternion()
let solarBase=null,localSunHour=12
function solarHour(v){
return (36+12*Math.atan2(v.x*solarRay.z-v.z*solarRay.x,v.x*solarRay.x+v.z*solarRay.z)/pi)%24}
function sunlight(v){return smooth(-.19,.32,v.dot(solarRay))}
function updateSun(){
if(!solarBase){
let normal=byId.get(47084).v,east=V().crossVectors(up,normal).normalize().applyAxisAngle(normal,-.96)
let basis0=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(east,V().crossVectors(normal,east),normal))
solarBase=new T.Quaternion().setFromEuler(new T.Euler(-.144,pi/2+Space.EARTH.phase0+.26,0,'YXZ')).multiply(basis0.invert())
solarAxis.copy(up).applyQuaternion(solarBase)}
let time=online?ticker:(s.solarSeconds??ticker)
globeToMap.setFromAxisAngle(solarAxis,time*tau/720).multiply(solarBase)
let e=Space.planetPos('earth',systemTime)
// Atlas playback speed is local. Counter its orbital angle so every player
// sees the same terminator at the same world time.
let orbitalAngle=Math.atan2(e.y,e.x)-Space.EARTH.phase0
globeToMap.premultiply(new T.Quaternion().setFromAxisAngle(up,orbitalAngle))
solarRay.set(-e.x,0,e.y).normalize().applyQuaternion(globeToMap.clone().invert())
localSunHour=solarHour(currentCell.v)
if(directorSky)mapFrame.copy(directorSky)
else mapFrame.copy(globeToMap).multiply(cam.quaternion)
let eul=new T.Euler().setFromQuaternion(mapFrame,'YXZ')
// Zoom only changes distance. Retain the complete local orientation, including roll.
chartAngle=eul.y
chartPitch=-eul.x
let lightDir=solarRay.clone().addScaledVector(center,Math.max(0,.25-center.dot(solarRay))).normalize()
sun.position.copy(target).addScaledVector(lightDir,82)
lightSpot.value.copy(center).add(solarRay).normalize()}
function turnMoon(dt){
if(skyVisible()&&!document.hidden&&!(dlg.open&&flightPage)){
let elapsed=dt*orbitRate
moonClock+=elapsed
systemTime+=elapsed*(12+132*(1-smooth(.035,.16,zoom)))
}
updateSun();luna.visible=zoom<2.55
if(!luna.visible)return
let lp=Space.lunarBody(lunarTime())
let moonView=V(lp.x,0,-lp.y).applyQuaternion(mapFrame.clone().invert()),a=moonView.x,b=-moonView.z
// Limit apparent orbital extent as the camera approaches the surface.
let rad=R*scale,focal=innerHeight/(2*Math.tan(22*pi/180))
// Below the blend the perspective projection agrees with the orbital atlas.
const raw=rad*Space.MOON.orbitR/Space.EARTH.r
const start=raw*.151/zoom, range=Math.max(start*.22,Math.min(innerHeight*.65,innerWidth*.40)-start)
const extent=raw<=start?raw:start+range*Math.tanh((raw-start)/range)
const angular=extent/Space.MOON.orbitR,projected=angular/(1+b*angular/focal)
const x=a*projected,y=moonView.y*projected
const r=projected*Space.MOON.r*(1+.53*smooth(.16,.72,zoom))*(1-smooth(1.8,2.55,zoom))
luna.position.copy(center).multiplyScalar(b<0?R*1.5:-R*1.5).addScaledVector(right,x/scale).addScaledVector(north,y/scale)
luna.quaternion.copy(cam.quaternion);luna.rotateZ(-.19);luna.rotateY(-lp.angle)
let home=Space.planetPos('earth',systemTime)
luna.material.uniforms.sunView.value.set(-home.x-lp.x,0,home.y+lp.y).normalize().applyQuaternion(mapFrame.clone().invert())
luna.scale.setScalar(r/scale)}

const satellites=[]
function buildSatellite(j){
let g=group(scene),gold=['#ffc556','#ffd779','#fa8790','#a0f2dc'][j]
shape(g,gold,0,0,0,.71,.7,.72);shape(g,'#f0f2ff',0,.48,0,.83,.35,.83,cyl)
for(let sign of [-1,1]){
shape(g,'#dfefff',sign*1.12,0,0,1.65,.95,.10)
for(let u=0;u<4;u++)for(let v of [-1,1])shape(g,'#2861bb',sign*(.62+.36*u),v*.218,.06,.327,.397,.08)}
shape(g,'#c8deff',0,-.53,0,.09,.61,.09);shape(g,gold,0,-.84,0,.27,.27,.27,sphere)
satellites.push(g)}
let satPress=null,skyMouse=null
function satelliteAt(x,y,touch=false){
let best=null,distance=touch?31:23
satellites.forEach((g,i)=>{
if(!g.visible||g.scale.x*scale<1)return
let p=g.position.clone().project(cam),sx=(1+p.x)*innerWidth/2,sy=(1-p.y)*innerHeight/2
let d=Math.hypot(sx-x,sy-y)
if(d<distance&&p.z>=-1&&p.z<=1){distance=d;best={i,x:sx,y:sy,owner:i?s.satellites?.[i-1]?.owner:null}}})
return best}
const satFocus=document.createElement('div')
satFocus.style.cssText='position:fixed;pointer-events:none;width:52px;height:52px;border:1px solid #a2ffec;border-radius:50%;box-shadow:0 0 16px #51f4e866;transform:translate(-50%,-50%);z-index:1'
satFocus.hidden=true;document.body.append(satFocus)
cv.addEventListener('pointerleave',()=>skyMouse=null)
function hintSatellite(){
let pick=skyMouse&&!dlg.open&&satelliteAt(...skyMouse)
satFocus.hidden=!pick
if(pick){satFocus.style.left=pick.x+'px';satFocus.style.top=pick.y+'px';cv.style.cursor='pointer'}
else if(cv.style.cursor==='pointer')cv.style.removeProperty('cursor')}
function satelliteInfo(owner){
let index=owner==null?-1:(s.satellites||[]).findIndex(a=>a.owner===owner)
if(owner!=null&&index<0){spaceMenu();return}
let a=s.satellites?.[index],name=a?'Спутник · 0'+(index+1):'Рассвет'
let icon='<div style="background:radial-gradient(ellipse at center,#245785,#0a1631);border-radius:16px;padding:9px 0;text-align:center"><svg width="190" height="88" viewBox="0 0 190 88" aria-hidden="true"><g transform="rotate(-13 95 44)"><path d="M18 44H172M95 10V79" stroke="#bcd2ef" stroke-width="5"/><path d="M8 26h56v36H8zM126 26h56v36h-56z" fill="#2a61b1" stroke="#d1e7ff" stroke-width="3"/><path d="M22 26v36m14-36v36m14-36v36m90-36v36m14-36v36m14-36v36M8 44h56m62 0h56" stroke="#99c9ff"/><rect x="75" y="23" width="40" height="42" rx="6" fill="#ffc45b"/><circle cx="95" cy="44" r="12" fill="#152846" stroke="#ffecbc" stroke-width="4"/><path d="M78 7a17 11 0 0 0 34 0" fill="#e9f3ff"/></g></svg></div>'
box(name,icon+'<p style="color:#97ebcf">● На орбите · '+(a?'Спутник игрока':'Научный спутник')+'</p>')
function refresh(){
let active=(s.satellites||[]).find(v=>v.owner===owner)
let el=$('#satData')
if(!el)return
if(!active){el.textContent='Срок службы завершён';return}
let days=60-active.left
el.innerHTML='<p>Владелец · '+playerName(owner)+(owner===uid?' (вы)':'')+'<br>Место запуска · '+title(active.id)+'</p><div class="grid"><div class="cell">Осталось дней<b>'+active.left+' из 60</b></div><div class="cell">Доход за день<b>25 ◈ и 2 очка</b></div></div><p>За '+days+' дн. город получил '+days*25+' ◈ и '+days*2+' очк.</p>'}
if(a){
dlg.insertAdjacentHTML('beforeend','<div id="satData"></div>');refresh()
let timer=setInterval(()=>{if(!dlg.open||!$('#satData'))clearInterval(timer);else refresh()},1000)
btn(dlg,'Перейти в '+nameOf(a.id)+' ↗',()=>travel(a.id,195),'action')
}else dlg.insertAdjacentHTML('beforeend','<p>Постоянный спутник планеты. Летает по собственной орбите и не занимает ни одного из трёх мест для игроков.</p><p>Принадлежит научной программе Selene. Доход городам не начисляет.</p>')
btn(dlg,'Все спутники →',spaceMenu)}

function orbitals(){
let n=1+(s.satellites?.length||0)
while(satellites.length<n)buildSatellite(satellites.length)
satellites.forEach((g,i)=>{
g.visible=zoom>.32&&zoom<2.35&&i<n;if(!g.visible)return
let a=.34+i*1.87+ticker*(.047+i*.006),inc=.26+i*.83
let v=V(Math.cos(a),Math.sin(a)*Math.cos(inc),Math.sin(a)*Math.sin(inc)).applyAxisAngle(up,i*1.97)
g.position.copy(v).multiplyScalar(R*(1.19+i*.047));g.scale.setScalar((mobile?8:10)/scale*(1-smooth(1.7,2.35,zoom)))
g.quaternion.copy(cam.quaternion);g.rotateZ(.38*Math.sin(a*2+i));g.rotateX(.3);g.visible=v.dot(center)>0||v.clone().cross(center).length()*(1.19+i*.047)>1.06})
hintSatellite();{let oe=$('#orbit'),ot='◉ Орбита · '+(n-1)+'/3';if(oe.textContent!==ot)oe.textContent=ot}}
function spaceMenu(){
let list=s.satellites||[],owned=list.find(a=>a.owner===uid)
box('Низкая орбита','<p>Над планетой летает научный спутник «Рассвет». Для игроков есть три места. Один аппарат на игрока. Спутник приносит городу запуска 25 ◈ и 2 очка за сутки в течение 60 дней.</p>')
btn(dlg,'Лунная программа →',spaceProgram,'action');btn(dlg,'🏗 Планетарные колонии (3D)',()=>{dlg.close();openColony('moon')},'action');btn(dlg,'🧪 Тестовый полёт и сборка (бесплатно)',()=>spaceProgram(true),'action');btn(dlg,'Рассвет · научный спутник ↗',()=>satelliteInfo(null))
for(let i=0;i<3;i++){
let a=list[i]
if(a)btn(dlg,'Орбита 0'+(i+1)+' · '+playerName(a.owner)+' · '+nameOf(a.id)+' · '+a.left+' дн.',()=>satelliteInfo(a.owner))
else dlg.insertAdjacentHTML('beforeend','<p>○ Орбита 0'+(i+1)+' · свободна</p>')}
if(own()&&!owned&&list.length<3){
let t=cur()
btn(dlg,'Запуск · 500 очков и 2 500 ◈',async()=>{if(await act('launch')){dlg.close();fly(center,1);note('Спутник вышел на орбиту')}},'action')
dlg.insertAdjacentHTML('beforeend','<p>В городе '+(t.science||0)+' очков и '+t.cash+' ◈. Очки дают строительство, задания и развитие. Университет добавляет 5 очков за уровень в сутки.</p>')}
else if(!own()&&!owned)btn(dlg,'Выбрать город',mine)
btn(dlg,'Показать планету',()=>{dlg.close();fly(center,1)})}

const showLand=mountainRange()
function terrainName(c){return (c.high?'Горы':c.near.some(n=>n.r<0)?'Берег':'Равнина')+' · '+urbanStyle(c.id)+' · '+E.capacity(c.id)+' уч.'}
function testService(e){
let d=current(),v=ground(e.clientX,e.clientY)
if(!d||!v||tool.id!==id)return
let near=localPoint(currentCell,v),idx=-1,best=3*d.step**2
d.lots.forEach((p,i)=>{let q=insideLot(p,near)?-1:p.v.distanceToSquared(near);if(q<best){best=q;idx=i}})
let t=cur(),k=tool.k,field=({6:'park',30:'park',31:'park',7:'care',8:'school'})[k]
if(idx===tool.pick&&tool.day===t.day&&e.type!=='pointerup')return
tool.day=t.day;tool.pick=idx;tool.valid=false;$('#place').disabled=true
if(trace){dispose(trace);trace=null}
let hint=$('#hint'),before=E.network(t)
if(idx>=0&&t.fields?.[idx]){hint.textContent='Сначала убери посевы';return}
if(idx<0||t.lots[idx][0]||!before.access[idx]){hint.textContent='Выбери свободное место у дороги';return}
if(!E.serviceFit(t,idx)){hint.textContent='Участок слишком узкий. Выбери соседний.';return}
let copy={...t,lots:t.lots.slice()};copy.lots[idx]=[k,1]
let after=E.network(copy),count=0,total=0,covered=0,arr=[]
for(let [i,p] of d.lots.entries()){
let [type,l]=t.lots[i],beds=E.types[type][3]*l
total+=beds
if(after[field][i])covered+=beds
if(i!==idx&&(!after[field][i]||before[field][i]))continue
if(beds)count++
for(let j=0;j<p.cell.length;j++)seg(arr,surface(p.cell[j],.22),surface(p.cell[(j+1)%p.cell.length],.22))}
trace=lines(d.root,arr,0xffed84);trace.material.depthTest=false;trace.renderOrder=50
highlight(idx)
hint.textContent='Новых домов в охвате +'+count+' · мест '+covered+'/'+total
if(t.request?.k===k){
 let home=t.request.home,yes=after[field][home]
 hint.textContent='Дом № '+(home+1)+(yes?' · ✓ получит доступ':' · вне охвата')+' · новых домов '+count
}
tool.valid=true;$('#place').disabled=e.type!=='pointerup'}
function services(k){
edit('service',k,E.types[k][0]+' · '+E.price(cur(),k,0)+' ◈')
let b=btn($('#editor'),'Строить',async()=>{if(!tool?.valid)return
let n=tool.pick
if(!tool.fixed)return note('Сначала нажми на участок')
if(await act('build',n,k)){endTool();if(cur().request&&E.streetRequest(cur()).ready)meetResident();else note('Готово · '+E.types[k][0])}},'action')
b.id='place';b.disabled=true;$('#hint').textContent='Нажми на участок, чтобы закрепить выбор'}
let mayorTab=0,mayorCity=-1
function residentName(p){
return first[(p.identity+p.origin+5*((p.generation||1)-1))%first.length]+' '+last[Math.floor(p.identity/16)%last.length]}
function eventText(e){
if(!e.peer)return e.text
let [origin,identity,generation]=e.peer.split('/').map(Number)
return e.text+' · '+residentName({origin,identity,generation})}
function lifeStory(p){
if(!own()||!p)return
let t=cur(),idx=t.families.indexOf(p)
if(idx<0)return note('Житель переехал')
let kind=E.trait(p),peer=s.towns[p.friendCity]?.families?.find(q=>E.socialKey(q)===p.friend)
box(residentName(p),'<div id=ecoBody><div id=ecoData></div></div>')
dlg.scrollTop=0
let el=$('#ecoData'),out=x=>el.insertAdjacentHTML('beforeend',x)
out('<small>ПОКОЛЕНИЕ '+(p.generation||1)+' · ВОЗРАСТ '+p.age+'</small><strong>'+E.socialTraits[kind]+'</strong><p>'+['Чаще встречается с друзьями в парке.','Ищет доступное жильё, пока копит на своё.','Учится вдвое быстрее рядом со школой.','Раз в пять дней получает дополнительный опыт за самостоятельную работу.'][kind]+'</p>')
out('<div class=cell>Личная цель<b>'+E.aspirations[kind]+'</b>'+(p.fulfilled?'Выполнено · день '+p.fulfilled:'В процессе')+'</div>')
for(let [i,f] of Object.entries(t.business||{}))if(f.owner===E.socialKey(p)){
out('<br><small>СВОЁ ДЕЛО · С '+f.since+' ДНЯ</small><strong>'+E.types[f.kind][0]+' № '+(+i+1)+'</strong><p>'+E.shopStyles[f.style]+' · резерв '+f.capital+' ◈ · выплаты '+f.paid+' ◈ · вклад 64 ◈</p>')
btn(el,'Открыть отчёт о бизнесе ↗',()=>marketReport(2),'slim')}
if(peer){
out('<br><small>'+(p.partner?'СЕМЬЯ':p.bond>=5?'БЛИЗКАЯ ДРУЖБА':'ЗНАКОМСТВО')+'</small><strong>'+residentName(peer)+'</strong><div class=ecoMeter><i style="width:'+p.bond*5+'%"></i></div><p>'+(p.friendCity!==id?'На связи из города '+nameOf(p.friendCity):p.meeting!=null?'Планы на вечер · парк № '+(p.meeting+1):'Знакомы уже '+Math.max(1,s.epoch-p.met+1)+' дн.')+'</p>')
if(p.friendCity===id)btn(el,'История · '+residentName(peer),()=>lifeStory(peer),'slim')
else btn(el,'Посмотреть город ↗',()=>travel(p.friendCity,110),'slim')}
else out('<p>Знакомится с соседями и коллегами. В парках можно встретить жителей других кварталов.</p>')
btn(el,'Семейный дневник ↗',()=>familyJournal(p.house),'slim')
if(current()?.c.id===id&&people[idx]?.personKey===p.origin+'/'+p.identity)btn(el,'Наблюдать на карте',()=>follow(idx),'slim')
for(let a of p.ancestors||[])out('<div class=cell>Поколение '+a.generation+'<b>'+residentName({...p,generation:a.generation})+'</b>Образование · '+a.edu+(a.profession?' · мастер · '+E.types[a.profession][0]:'')+(a.fulfilled?' · цель достигнута':'')+'</div>')
for(let e of p.story||[])out('<div class=ecoLine><span>День '+e.day+' · '+eventText(e)+'</span></div>')}
function pinnedHouse(){
try{return localStorage.getItem('seleneFamily:'+uid+':'+id)}catch{return null}}
function regionalOrders(){
if(!own())return
let t=cur(),offers=E.tenders(s,t)
box('Заказы соседей','<div id=ecoBody><div id=ecoData></div></div>')
dlg.scrollTop=0
let el=$('#ecoData'),out=x=>el.insertAdjacentHTML('beforeend',x)
out('<small>ГРУЗОВОЙ ТЕРМИНАЛ · '+nameOf(t.id)+'</small><p>Город покупает одну партию за 9 дней. Контракт получает первый поставщик. Товар списывается при отправке.</p>')
if(!offers.length)out('<strong>Открытых заказов нет</strong>')
for(let v of offers){
out('<div class=ecoLine><span>'+nameOf(v.id)+'</span><b>'+v.left+' дн.</b></div><small>'+v.title+'</small><p>'+v.name+' · нужно '+v.qty+' · в запасе '+t.goods[v.item]+'</p>')
btn(el,'Отправить · +'+v.pay+' ◈',async()=>{if(await act('supplyCouncil',v.id,v.round))regionalOrders()},'slim').disabled=t.goods[v.item]<v.qty}
btn(el,'Вернуться в вестник',()=>cityPaper(),'slim')}
function cityPaper(index=0){
if(!own()||currentCell.r<0)return
let t=cur(),issues=t.paper||[],issue=issues[index]
box('Городской вестник','<div id=ecoBody><div id=ecoTabs></div><div id=ecoData></div></div>')
dlg.scrollTop=0
let el=$('#ecoData'),out=html=>el.insertAdjacentHTML('beforeend',html)
issues.forEach((v,i)=>btn($('#ecoTabs'),String(v.day),()=>cityPaper(i),i===index?'active':''))
out('<small>'+nameOf(t.id)+' · '+(issue?'ВЫПУСК ЗА ДЕНЬ '+issue.day:'ПЕРВЫЙ ВЫПУСК ЗАВТРА')+'</small>')
if(issue){
out('<strong>Обеды · '+issue.served+' из '+issue.total+'</strong>')
if(!issue.stories.length)out('<p>День прошёл спокойно. Все получили обед.</p>')
for(let v of issue.stories){
out('<div class="cell" style="margin:8px 0"><b>'+v.title+'</b>'+v.text+'</div>')
if(v.house&&t.families.some(p=>p.house===v.house))btn(el,'Дневник семьи ↗',()=>familyJournal(v.house),'slim')
else if(v.lot>=0&&t.lots[v.lot]?.[0])btn(el,'К участку № '+(v.lot+1)+' ↗',()=>lot(v.lot),'slim')}
if(index){btn(el,'К свежему выпуску',()=>cityPaper());return}}
out('<small>ЗАДАНИЕ МЭРА · '+(t.foodPrize?'ВЫПОЛНЕНО':'90 ◈')+'</small><strong>Обед для каждого</strong>')
if(!t.foodPrize)out('<div class=ecoMeter><i style="width:'+100*(t.foodStreak||0)/3+'%"></i></div><p>'+(t.foodStreak||0)+' из 3 дней подряд. Всем жителям нужен обед по 1 ◈ без оплаты из казны. При дефиците популярные магазины берут 2 ◈.</p>')
btn(el,'Заказы соседей · '+E.tenders(s,t).length+' ↗',regionalOrders,'slim').id='regionalOrders'
if(t.social){
out('<div class="cell">Жители с близким другом · '+t.social.friends+'<b>Встречи в парках · '+t.social.meetings+'</b>Личных целей достигнуто · '+t.social.goals+'</div>')
let hero=t.families.find(p=>p.meeting!=null)||t.families.find(p=>p.friend)
if(hero)btn(el,'История · '+residentName(hero)+' ↗',()=>lifeStory(hero),'slim').id='storyOpen'}
btn(el,'Проверить магазины ↗',()=>marketReport(2),'slim')
btn(el,'Автобусные линии ↗',()=>busMenu(),'slim')
if(t.lots.some(([k])=>k===29)){
out('<br><small>ИСПЫТАТЕЛЬНЫЙ СТЕНД · '+t.goods[1]+' ДЕТАЛЕЙ</small><p>Мастер космического центра может испытать один прототип в день. Производи детали из стали или покупай их у соседей.</p>')
if(t.labDay===t.day)out('<b>Испытания завершены · +12 науки</b>')
else btn(el,'Испытать · 3 детали → 12 науки',async()=>{if(await act('labRun'))cityPaper()},'slim')}
out('<br><small>ПОСТАВКИ СЕГОДНЯ</small>')
if(t.freight){out('<strong>'+nameOf(t.freight.from)+' · '+t.freight.qty*12+' порций</strong><p>'+(t.day<t.freight.due?'В пути.':'На разгрузке. Нужен работающий грузовой терминал со свободным местом.')+'</p>');return}
let offers=E.suppliers(s,t)
if(!offers.length){out('<p>Рядом нет свободных поставщиков.</p>');return}
out('<p>Отправка на следующий день через грузовой терминал. До магазинов груз везут по дорогам. За каждые 16 проданных партий поставщик растёт до 3 уровня.</p>')
for(let v of offers){
let cost=v.price*v.qty
out('<div class=ecoLine><span>'+nameOf(v.id)+' · ур. '+v.level+'</span><b>'+v.stock+' парт. · +'+v.rate+'/день</b></div>')
if(v.qty)btn(el,'Заказать '+v.qty*12+' порц. за '+cost+' ◈',async()=>{if(await act('buyFood',v.id,cost))cityPaper()},'slim')}}
function familyJournal(house){
if(!own()||currentCell.r<0)return
let t=cur(),ps=E.peopleOf(t),a=E.stats(t,s),group=ps.filter(p=>p.house===house)
if(!group.length)return marketReport(1)
let h=group[0],u=t.housing?.units.find(x=>x.i===h.home)
let spare=group.reduce((n,p)=>n+Math.max(0,(t.wallets[ps.indexOf(p)]??0)-12),0)
box('Семейный дневник','<div id=familyPage></div>');dlg.scrollTop=0
let el=$('#familyPage'),out=x=>el.insertAdjacentHTML('beforeend',x)
let pinned=pinnedHouse()===house
btn(el,pinned?'★ Убрать из мэрии':'☆ Закрепить в мэрии',()=>{
try{localStorage.setItem('seleneFamily:'+uid+':'+id,pinned?'':house)}catch{return note('Сохранение недоступно')}
panel();familyJournal(house)},'slim').id='pinFamily'
out('<p>'+group.map(residentName).join(' · ')+'</p>')
let support=group.reduce((sum,p)=>sum+Math.max(0,p.support||0),0)
out('<div class="cell">При выборе жилья важнее всего<b>'+['Доступная аренда','Близость к работе','Качество района'][E.priority(h)]+'</b><small>'+(support?'Сегодня близкие передали друг другу '+support+' ◈ на повседневные расходы.':'Семья помогает тем, у кого осталось меньше 3 ◈. Каждый сохраняет резерв 12 ◈.')+'</small></div>')
if(h.deed)out('<strong>Своё жильё · № '+(h.home+1)+'</strong><p>Содержание стоит 1 ◈ за место в день. При продаже другой семье выплачивается полная цена, при выкупе фондом — 90%.</p>')
else if(u){
let goal=E.homePrice(u)*group.length
out('<small>СВОЁ ЖИЛЬЁ · '+spare+' / '+goal+' ◈</small><div class=ecoMeter><i style="width:'+Math.min(100,100*spare/goal)+'%"></i></div><p>Семья может выкупить места после трёх дней в одном доме. Каждый оставит в запасе 12 ◈.</p>')}
let history=[]
for(let p of group){
let j=ps.indexOf(p),name=residentName(p)
out('<div class=ecoLine><b>'+name+' · '+p.age+' г.</b><span>'+(t.wallets[j]??12)+' ◈</span></div><p>'+(E.workStatus(p)||(p.remote?'Работа · '+nameOf(p.remote.id):p.job>=0?E.types[t.lots[p.job]?.[0]||0][0]+' № '+(p.job+1):'Ищет работу'))+' · образование '+p.edu+(p.course?' · курс, осталось дней '+p.course:'')+'</p>')
btn(el,E.socialTraits[E.trait(p)]+' · история ↗',()=>lifeStory(p),'slim')
if(E.canWork(p)&&!p.course&&p.edu<(a.levels[13]?3:2)&&a.levels[8]){
let b=btn(el,'Обучение · 2 дня · 25 ◈',async()=>{if(await act('study',p.origin,p.identity))familyJournal(house)},'slim')
b.disabled=t.cash<25}
if(people[j]?.personKey===p.origin+'/'+p.identity&&current()?.c.id===id)btn(el,'Наблюдать · '+name,()=>follow(j),'slim')
for(let e of p.story||[])history.push({...e,name})}
out('<small>СОБЫТИЯ СЕМЬИ</small>')
for(let e of history.sort((x,y)=>y.day-x.day).slice(0,12))out('<div class=ecoLine><span>День '+e.day+' · '+e.name+'<br>'+eventText(e)+'</span></div>')
btn(el,'Все семьи',()=>marketReport(1),'slim')}
function marketReport(tab=0){
if(!own()||currentCell.r<0)return
let t=cur(),h=t.housing,a=E.stats(t,s)
box('Городская экономика','<div id=ecoBody><div id=ecoTabs></div><div id=ecoData></div></div>')
dlg.scrollTop=0
let page=$('#ecoData'),out=x=>page.insertAdjacentHTML('beforeend',x)
;['Жильё','Семьи','Бизнес'].forEach((v,i)=>btn($('#ecoTabs'),v,()=>marketReport(i),i===tab?'active':''))
if(!h){out('<p>Первый отчёт появится после завершения дня. Сейчас свободно мест — '+Math.max(0,a.beds-t.pop)+'.</p>');return}
let row=(label,value)=>out('<div class=ecoLine><span>'+label+'</span><b>'+value+'</b></div>')
if(t.stage)out('<p>Один персонаж представляет '+E.scales[t.stage]+' жителей. Расчёты отчёта приведены на персонажа.</p>')
let total=h.classes.reduce((x,y)=>x+y,0)
if(!tab){
out('<small>АРЕНДА ЗА МЕСТО · ВЧЕРА</small><strong>'+h.avg+' ◈ / день</strong>')
row('Свободно сейчас',Math.max(0,a.beds-t.pop)+' из '+a.beds)
row('Влияние спроса на цену',(h.pressure>0?'+':'')+h.pressure+'%')
row('Сменили дом',h.moves+' сем.')
row('Живут в своём жилье',h.owners||0)
row('Семьи выкупили жильё',h.bought||0)
row('Из них у других семей',h.resales||0)
out('<p>Купить жильё можно после трёх дней в доме. Цена зависит от земли. При нехватке сбережений собственники могут продать жильё другой семье и переехать в более дешёвый дом.</p>')
out('<p>Парки, школы и клиники повышают цену земли. Новое жильё сдерживает рост аренды.</p>')
btn(page,'Цены на карте ↗',()=>edit('map','value','Цены на землю'),'action')
out('<small>АРЕНДА · ДО 6 ДНЕЙ</small><div class=ecoGraph>'+[...h.history].reverse().map(d=>'<div><b>'+d.rent+'</b><i style="height:'+Math.max(3,d.rent*12)+'px"></i>'+d.day+'</div>').join('')+'</div>')
out('<small>ДОМА · ЗАНЯТО ИЗ ВСЕГО</small>')
for(let u of [...h.units].sort((x,y)=>y.rent-x.rent))if(E.types[t.lots[u.i]?.[0]]?.[3])btn(page,'№ '+(u.i+1)+' · '+u.used+' / '+u.capacity+'<b>'+u.rent+' ◈ ↗</b>',()=>lot(u.i),'slim')
}else if(tab===1){
let families=[...new Map(t.families.map(p=>[p.house,p])).values()]
let list=btn(page,'Семейные дневники · '+families.length+' ↗',()=>{
box('Семьи · '+nameOf(id),'<p>Закрепи семью, чтобы следить за её жизнью из мэрии.</p>');dlg.scrollTop=0
for(let p of families)btn(dlg,(pinnedHouse()===p.house?'★ ':'')+residentName(p)+'<span>'+(p.deed?'Своё жильё':p.home>=0?'Дом № '+(p.home+1):'Заселение')+'</span>',()=>familyJournal(p.house),'slim familyEntry')},'action')
list.id='openFamilies'
out('<small>ДОХОД ПОСЛЕ НАЛОГОВ · ЗА ДЕНЬ</small>')
for(let [i,n] of h.classes.entries()){
row(E.strata[i]+' · '+['до 7','7–8,49','от 8,5'][i]+' ◈',n+' чел.')
out('<div class=ecoMeter><i style="width:'+100*n/Math.max(1,total)+'%"></i></div>')}
out('<p>Группа зависит от среднего заработка в семье. Учёба и смена работы меняют доход.</p>')
row('Аренда выше 40% дохода',h.burden+' чел.')
if(a.strained)out('<p>Больше половины жителей тратят на аренду свыше 40% дохода. Предел притока снижен на 1. Добавь жильё или компенсируй часть платы.</p>')
row('Расходы на бесплатные обеды',h.mealAid+' ◈')
row('Расходы на аренду из казны',(h.aidCost??h.aid)+' ◈')
out('<p>Компенсация снижает плату на 1 ◈ для жителей с низким доходом, если место стоит от 2 ◈.</p>')
btn(page,t.rentAid?'Отключить компенсацию':'Включить · до '+h.classes[0]+' ◈/день',async()=>{if(await act('rentAid',t.rentAid?0:1))marketReport(1)},'action').id='rentSwitch'
out('<small>ПЕРЕЕЗДЫ МЕЖДУ ГОРОДАМИ</small>')
if(!t.events.length)out('<p>По торговым маршрутам семьи могут переехать в город с более доступным жильём или лучшими условиями.</p>')
for(let e of t.events)row((e.from===id?'В ':'Из ')+nameOf(e.from===id?e.to:e.from)+' · '+(e.reason||'Переезд'),e.count+' чел.')
btn(page,'Торговые маршруты ↗',()=>{box('Маршруты');routesMenu()},'slim')
}else{
let privateShops=Object.entries(t.business||{}).filter(([,f])=>f.owner)
out('<small>ЧАСТНЫЙ БИЗНЕС · ВЛАДЕЛЬЦЕВ '+privateShops.length+'</small><strong>Семьям +'+(h.dividends||0)+' ◈ за день</strong>')
row('Налог с выплат',(h.shopTax||0)+' ◈')
out('<p>С 10-го дня раз в три дня жители могут арендовать кафе или рынок. Взнос 64 ◈. Из него 40 ◈ получает город, 24 ◈ остаются в резерве бизнеса.</p>')
btn(page,t.permits===false?'Разрешить новые договоры':'Приостановить новые договоры',async()=>{if(await act('permits',t.permits===false?1:0))marketReport(2)},'slim').id='shopPolicy'
for(let [lotId,f] of privateShops){
let p=t.families.find(p=>E.socialKey(p)===f.owner)
if(!p)continue
btn(page,residentName(p)+' ↗<b>№ '+(+lotId+1)+'</b>',()=>lifeStory(p),'slim')
row(E.shopStyles[f.style],'Получено '+f.paid+' ◈')}
out('<p>Выдели торговую зону. При высоком спросе рынок появится раньше и получит приоритет при аренде на 9 дней.</p>')
btn(page,'План города ↗',()=>{dlg.close();planMenu()},'slim')
out('<small>РЫНКИ И КАФЕ · ВЧЕРА</small><p>Покупатели сравнивают цены, время в пути, очереди и репутацию. При прибыли от 12 ◈ сотрудники получают премию.</p>')
let sum=h.shops.reduce((v,b)=>v+b.clients,0)
for(let [key,firm] of Object.entries(t.business||{})){
let i=Number(key)
if(firm.capital==null||firm.capital>=18||!t.lots[i]?.[0])continue
let closed=E.closed(t,i)
row(E.types[firm.kind][0]+' № '+(i+1),closed?'Закрыто · '+(firm.until-t.day)+' дн.':'Резерв '+firm.capital+' ◈')
out('<p>'+(closed?'Новый владелец откроет точку после простоя.':'При нулевом резерве точка закроется на четыре дня. Последняя работающая точка остаётся открытой.')+'</p>')
btn(page,closed?'Открыть сейчас · 30 ◈':'Поддержать · 30 ◈',async()=>{if(await act('rescue',i))marketReport(2)},'slim').disabled=t.cash<30}
if(!h.shops.length)out('<p>Нет работающих точек. Проверь дороги и сотрудников.</p>')
for(let b of [...h.shops].sort((x,y)=>y.clients-x.clients)){
let k=t.lots[b.i]?.[0];if(![5,11].includes(k))continue
btn(page,E.types[k][0]+' № '+(b.i+1)+' ↗<b>'+Math.round(100*b.clients/Math.max(1,sum))+'%</b>',()=>lot(b.i),'slim')
row('Покупатели / запас порций',b.clients+' / '+b.capacity)
row('Цена обеда',(b.price||1)+' ◈')
if(b.style!=null)row('Владельцу после налога',(b.payout-b.tax)+' ◈')
row('Репутация',b.reputation+' / 4')
row('Выручка минус содержание',b.margin+' ◈');if(b.capital!=null)row('Резерв на конец дня',b.capital+' ◈')}
btn(page,'Поставки и задержки ↗',logistics,'action')}
}
function regionPanel(){
let t=cur(),city=id
box('Работа у соседей','<p>Оба города должны открыть сообщение. Сначала местные занимают вакансии, затем приезжают соседи. Смены распределяются в начале дня.</p><p>Два грузовых терминала дают 8 мест в каждую сторону. Два вокзала — 32. Проезд стоит работнику 2 или 1 ◈ соответственно.</p>')
for(let n of t.routes||[]){
let other=s.towns[n];if(!other)continue
let active=t.connections?.includes(n),peer=other.connections?.includes(city)
let stats=E.stats(other,s),free=Math.max(0,stats.jobs-stats.staff-Object.values(other.incoming||{}).reduce((v,x)=>v+x,0))
let status=active&&peer?'Связь открыта':active?'Ждём согласия соседей':peer?'Соседи приглашают':'Нет соглашения'
dlg.insertAdjacentHTML('beforeend','<div class=ecoLine><b>'+nameOf(n)+'</b><span>'+status+'</span></div><p>Вакансии · '+free+'　На работу туда · '+t.families.filter(p=>p.remote?.id===n).length+'</p>')
btn(dlg,active?'Отозвать согласие':'Разрешить поездки',async()=>{if(city===id&&await act('connectJobs',n,active?0:1))regionPanel()},'slim')
btn(dlg,'Перейти в город ↗',()=>travel(n),'slim')}
btn(dlg,'Соединить города торговой дорогой',()=>{box('Межгород');routesMenu()},'action')}
function busMenu(choice=0){
if(!own()||currentCell.r<0)return
let t=cur(),city=id,lines=t.lines||[],options=lines.length<3?E.busOptions(t):[],a=E.stats(t,s)
box('Автобусы','<div id=busPanel></div>');dlg.scrollTop=0
let el=$('#busPanel'),add=x=>el.insertAdjacentHTML('beforeend',x)
let endpoint=r=>'Дом № '+(r.i+1)+' → '+E.types[t.lots[r.j][0]][0]+' № '+(r.j+1)
let change=async(op,n,k)=>{
if(id!==city)return dlg.close()
if(cur()!==t){busMenu();return note('Данные обновились. Проверь маршрут.')}
if(await act(op,n,k)){
if(op==='busRoad')rebuild();else if(current()?.fleet&&!current().preparingFleet)spawnPeople()
dirty=true;busMenu()}}
add('<div class=ecoLine><b>'+lines.length+' / 3 линии</b><span>'+(a.transit?'−':'')+a.transit+' ◈ в день · +'+a.busMood+' к счастью</span></div>')
btn(el,'Работа у соседей · '+(t.commuters||0)+' выезжают ↗',regionPanel,'slim').id='regionJobs'
let transfers=t.families.filter(p=>p.transfer!=null).length
if(transfers)add('<p>С пересадкой · '+transfers+' чел.</p>')
if(options.length){
let r=options[choice]||options[0],map=E.groundMap(t)
add('<p>Выбери маршрут. Прогноз учитывает дорогу до остановок и время в пути.</p><div id=routeTabs></div>')
options.forEach((b,i)=>btn($('#routeTabs'),'Вариант '+(i+1),()=>busMenu(i),b===r?'active':''))
let nodes=r.path.map(i=>map.nodes[i]),xs=nodes.map(v=>v.x),zs=nodes.map(v=>v.z)
let x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
let scale=Math.min(258/(Math.max(...xs)-Math.min(...xs)||1),105/(Math.max(...zs)-Math.min(...zs)||1))
let pos=v=>[Math.round(150+(v.x-x)*scale),Math.round(70+(v.z-z)*scale)]
let svg='<svg viewBox="0 0 300 140" aria-label="Схема автобусной линии">'
for(let v of map.nodes)for(let w of v.neighbors)if(w.num>v.num&&t.roads[E.link(v.num,w.num)])svg+='<path d="M'+pos(v)+' L'+pos(w)+'" stroke="#35465b" stroke-width="2"/>'
svg+='<polyline points="'+nodes.map(pos).join(' ')+'" fill="none" stroke="#69e0c3" stroke-width="4" stroke-linejoin="round"/>'
for(let v of [nodes[0],nodes.at(-1)]){let [a,b]=pos(v);svg+='<circle cx="'+a+'" cy="'+b+'" r="6" fill="#fff" stroke="#18ad9e" stroke-width="3"/>'}
add(svg+'</svg><b>'+endpoint(r)+'</b><p>Спрос · '+r.demand+' чел.　Мест · 16<br>Баланс за день　'+a.income+' → '+(a.income-12)+' ◈</p>')
let b=btn(el,t.cash<r.price?'Не хватает '+(r.price-t.cash)+' ◈':'Открыть линию · '+r.price+' ◈',()=>change('bus',r.i,r.j),'action')
b.id='launchBus';b.disabled=t.cash<r.price
}else if(!lines.length)add('<p>Пока нет дальних поездок на машине. Проверь спрос после заселения и первого рабочего дня.</p>')
for(let [i,b] of lines.entries()){
add('<div class=busLine style="border-color:'+['#16c8bb','#f7aa3b','#a38bf6'][i]+'"><b>№ '+(i+1)+'　'+endpoint(b)+'</b><p>'+(b.suspended?'Нет связи между остановками':b.started?'Пассажиры · '+b.riders+' из '+16*b.size+'　Не сели · '+b.waiting:'Первые рейсы в следующий игровой день')+'</p></div>')
if(b.started&&!b.suspended){
let hist=b.history||[],saved=hist.reduce((sum,x)=>sum+x.avoided,0)
add('<div class=ecoLine><span>Загрузка</span><b>'+Math.round(100*b.riders/(16*b.size))+'%</b></div><p>За '+hist.length+' дн. машины и автобусы вместе проехали на '+Math.abs(saved)+' дорожных отрезков '+(saved>=0?'меньше':'больше')+', чем при поездках на авто.</p>')
if(b.waiting)add('<p>Не всем хватило мест. Второй автобус добавит 16 мест.</p>')
else if(saved<=0)add('<p>Линия не разгружает дороги. Проверь другие направления.</p>')}
let upgrade=E.busUpgrade(t,i)
if(upgrade)btn(el,'Расширить дороги · '+upgrade.edges.length+' уч. · '+upgrade.cost+' ◈',()=>change('busRoad',i,upgrade.quote),'slim').disabled=t.cash<upgrade.cost
if(b.size===1)btn(el,'Второй автобус · 250 ◈ и 12 ◈/день',()=>change('busChange',i,2),'slim').disabled=t.cash<250
else btn(el,'Снять второй автобус',()=>change('busChange',i,1),'slim')
btn(el,'Показать остановку ↗',()=>{dlg.close();setAsideHidden(true);fly(globalPoint(currentCell,E.groundMap(t).lots[b.i].v),570)},'slim')
btn(el,'Закрыть линию',()=>{box('Закрыть линию № '+(i+1)+'?','<p>Расходы на обслуживание прекратятся. Стоимость открытия не возвращается.</p>');btn(dlg,'Закрыть линию',()=>change('busChange',i,0),'action');btn(dlg,'Назад',()=>busMenu())},'slim')}
add('<p>Каждые 5 пассажиров дают +1 к счастью, максимум +6. Один автобус заменяет до 16 поездок и занимает на дороге место двух машин.</p>')}
function charterMenu(){
if(!own()||cur().mayorStep!==5)return
box('Специализация','<p>Выполни условие в любые шесть дней. За каждое направление город один раз получит 300 ◈. Работает только выбранный бонус. Прогресс сохраняется.</p>')
for(let [i,c] of E.charters(cur()).entries()){
let b=btn(dlg,'<small>'+c.days+' / 6 дней · '+(c.active?'Выбрано':c.days===6?'Включить бонус':'Выбрать')+'</small><b>'+c.name+'</b><span>'+c.goal+'</span><span>Последний день · '+c.summary+'</span><em>'+c.bonus+'</em>',async()=>{if(await act('charter',i)){dlg.close();side.scrollTop=0}},'charterOption')
b.disabled=c.active}
btn(dlg,'Проверить экономику ↗',()=>marketReport(cur().charter===1?2:1),'slim')
dlg.scrollTop=0}
function neighbourhoodMenu(index=0,variant=0){
if(!own()||currentCell.r<0)return
let t=cur(),city=id,plans=E.blockPlans(t,index),plan=plans[variant],a=E.stats(t,s)
box('Проект квартала','<div id=blocks><div id=blockTabs></div><div id=blockSheet></div></div>')
let el=$('#blockSheet'),add=str=>el.insertAdjacentHTML('beforeend',str)
E.neighbourhoods.forEach(([name],i)=>btn($('#blockTabs'),name,()=>neighbourhoodMenu(i),index===i?'active':''))
if(!plan){
add('<p>Нужны четыре свободных участка рядом с дорогой и трубами.</p>')
btn(el,'Подобрать новую улицу',expandDistrict,'action');return}
let [name,kinds,description]=E.neighbourhoods[index]
let after=E.districtPreview(t,s,index,plan),map=E.groundMap(t)
let pts=plan.lots.map(i=>map.lots[i].v)
let mid=pts.reduce((v,p)=>v.add(p),V()).multiplyScalar(.25)
let span=Math.max(...pts.map(v=>v.distanceTo(mid)))+map.step*1.3
let pos=p=>[(p.x-mid.x)/span*74+150,(p.z-mid.z)/span*74+80].map(Math.round).join(',')
let colors={1:'#85e8c6',2:'#f2c778',3:'#8abfee',4:'#d2a3fc',6:'#87d878',9:'#85e8c6'}
let drawing=''
for(let [i,p] of map.lots.entries()){
if(p.v.distanceTo(mid)>span*2.6)continue
let j=plan.lots.indexOf(i)
drawing+='<polygon points="'+p.cell.map(pos).join(' ')+'" fill="'+(j>=0?colors[kinds[j]]:t.lots[i][0]?'#435c72':'#1b3041')+'" stroke="#304558" stroke-width=".65"/>'}
for(let v of map.nodes)for(let w of v.neighbors)if(v.num<w.num&&v.distanceTo(mid)<span*3&&t.roads[E.link(v.num,w.num)])drawing+='<path d="M'+pos(v)+' L'+pos(w)+'" stroke="#98acc1" stroke-width="2"/>'
add('<p>'+description+'</p><svg viewBox="0 0 300 160" aria-label="План застройки">'+drawing+'</svg><div id=sites></div>')
plans.forEach((x,i)=>btn($('#sites'),'Место '+(i+1),()=>neighbourhoodMenu(index,i),i===variant?'active':''))
let diff=v=>(v>0?'+':'')+v
add('<div class=blockMetrics>'+[['Жильё',after.beds-a.beds],['Работа',after.jobs-a.jobs],['Еда',after.food-a.food],['Энергия',after.power-a.power],['Баланс / день',after.income-a.income],['Счастье',after.health-a.health]].map(([title,d])=>'<span>'+title+'<b class="'+(d<0?'bad':'good')+'">'+diff(d)+'</b></span>').join('')+'</div>')
if(after.power<0)add('<p class=bad>Дефицит энергии после стройки · '+after.power+'</p>')
let build=btn(el,t.cash<plan.cost?'Не хватает '+(plan.cost-t.cash)+' ◈':'Построить квартал · '+plan.cost+' ◈',async()=>{
if(city!==id)return dlg.close()
if(await act('district',index,plan.token)){
dlg.close();rebuild();setAsideHidden(true);fly(globalPoint(currentCell,mid),390);note(name+' · построено 4 здания')}},'action')
build.id='buildDistrict';build.disabled=t.cash<plan.cost
dlg.scrollTop=0}
function openMayor(){
let home=me()?.ids?.[0]
if(home==null){
if(currentCell.r<0||E.owner(s,id)){
let free=land.reduce((best,c)=>!E.owner(s,c.id)&&(!best||c.v.dot(center)>best.v.dot(center))?c:best,null)
if(!free)return mine()
flight=zoomAt=null;center.copy(free.v);zoom=goal=148;activate(free)}
return claim()}
if(currentCell.r<0||!own()){
flight=zoomAt=null;following=-1;center.copy(byId.get(home).v);zoom=goal=148;activate(byId.get(home))}
if(zoom<45)fly(currentCell.v,230)
mayorTab=0;side.scrollTop=0;panel();setAsideHidden(false)}

function portrait(i){
 const color=['#ea5d42','#7c4cee','#16836e','#ffca45','#287abb'][i%5],skin=['#fbd69a','#ba825f','#f2b383'][i%3]
 return '<div class="speaker" aria-hidden="true" style="--coat:'+color+';--skin:'+skin+';--hair:'+(i%2?'#23354d':'#59331d')+'"><i><b></b></i></div>'
}
const cityPulse=btn(document.body,'',()=>openMayor())
cityPulse.id='cityPulse'
const streetGuide=btn(document.body,'',()=>chapterWindow())
streetGuide.id='streetGuide'
cityPulse.hidden=streetGuide.hidden=true
let guideStamp='',guideCheck=0
function guideTick(ms){
 const visible=zoom>=135&&own()&&!dlg.open&&!tool
 cityPulse.hidden=!visible
 streetGuide.hidden=!visible||!side.hidden
 if(!visible||ms<guideCheck)return
 guideCheck=ms+350
 const t=cur(),stamp=[id,t.day,t.pop,t.cash,t.projectsBuilt,t.streetStep,t.streetBase?.pop,t.request?.key,t.requestsDone?.length,t.mayorStep,t.xp].join('/')
 if(stamp===guideStamp)return
 guideStamp=stamp
 const a=E.stats(t,s),q=E.streetChapter(t,a),letter=E.streetRequest(t)
 const item=(label,value,bad)=>'<span'+(bad?' class="warning"':'')+'>'+label+'<b>'+value+'</b></span>'
 cityPulse.innerHTML=item('Жители',E.population(t).toLocaleString('ru'))+item('Казна',t.cash+' ◈',t.cash<50)+item('Счастье',a.health+'%',a.health<50)+item('Свет ±',a.power,a.power<0)+item('Еда ±',a.fed,a.fed<0)
 streetGuide.innerHTML='<small>'+(letter?.ready?'✓ Ответ жителя':q?'Первая улица · '+(q.step+1)+'/5':'Жизнь города')+'</small><b>'+(letter?.ready?'Забрать благодарность':q?(q.ready?'✓ ':'' )+q.title:letter?'Просьба соседей':E.mayorAdvice(t,a).first?.[0]||'Мэрия')+' ↗</b>'+(q&&!letter?.ready?'<span>'+q.label+' · '+q.value+' / '+q.goal+'</span>':'')
}
function chapterWindow(){
 if(!own())return
 const t=cur(),a=E.stats(t,s),q=E.streetChapter(t,a),letter=E.streetRequest(t)
 if(letter?.ready||letter?.gone)return meetResident()
 if(!q){
  if(letter)return meetResident()
  let goal=E.mayorPath(t,a)[t.mayorStep||0],advice=E.mayorAdvice(t,a).first
  if(!goal)return charterMenu()
  box(goal.title,'<section class="voice">'+portrait(0)+'<small>После новоселья · совет города</small><p>'+(goal.ready?'Условия выполнены. Загляни в мэрию за наградой.':advice?.[1]||'Открой цели города.')+'</p><div>'+goal.goals.map(([label,v,n])=>label+' · '+v+' / '+n).join('<br>')+'</div></section>')
  if(!goal.ready&&advice?.[2])btn(dlg,advice[0],()=>guideBuilding(advice[2]),'action')
  return btn(dlg,'Открыть цели мэра',()=>{dlg.close();openMayor();mayorTab=2;panel()})
 }
 const ps=E.peopleOf(t),jobs=[0,2,18,1,11]
 let i=ps.findIndex(p=>p.job>=0&&t.lots[p.job]?.[0]===jobs[q.step])
 if(i<0)i=ps.findIndex(p=>E.canWork(p))
 const narrator=ps[i],name=narrator?residentName(narrator):'Мэрия'
 box(name,'<section class="voice">'+portrait(Math.max(i,0))+'<small>Первая улица · '+(q.step+1)+' из 5</small><h3>'+q.title+'</h3><p>'+q.line+'</p><div>'+q.label+' · '+q.value+' / '+q.goal+'</div><progress max="'+q.goal+'" value="'+q.value+'"></progress></section>')
 if(q.ready)btn(dlg,'Завершить главу · +12 науки',async()=>{
  if(await act('streetChapter',q.step,0)){
   guideStamp=''
   if(q.step===4){
    box('Улица ожила','<section class="voice">'+portrait(Math.max(i,0))+'<p>Соседи справились с посевной, наладили обеды и встретили новосёлов. В городе уже '+E.population(cur())+' жителей. Какой район возьмём следующим?</p></section>')
    btn(dlg,'К целям мэра',()=>{dlg.close();openMayor()},'action')
   }else chapterWindow()
  }
 },'action').id='chapterReward'
 else if(q.action==='voice')btn(dlg,'Выслушать просьбу',()=>meetResident(),'action')
 else if(q.action==='field'){
  let crops=E.fieldSupply(t)
  dlg.insertAdjacentHTML('beforeend','<p>Подключено '+crops.area+' м². Агроферма обслуживает 400 м² на уровень. Проведи кистью по пустой земле у дороги.</p>')
  btn(dlg,'Засеять поле · 12 ◈ за участок',()=>edit('field',1,'Посевная'),'action').id='chapterPlant'
  btn(dlg,'Построить или улучшить ферму',()=>guideBuilding(2))
 }else if(q.action==='food'){
  btn(dlg,'Проверить цепочку поставок',logistics,'action')
  for(let k of [2,18,11])btn(dlg,E.types[k][0]+' · '+a.levels[k]+' ур.',()=>guideBuilding(k),'slim')
 }else if(q.action==='house')btn(dlg,'Показать участок или дом',()=>guideBuilding(1),'action')
 else{
  const advice=E.mayorAdvice(t,a).first
  dlg.insertAdjacentHTML('beforeend','<p>Свободно мест '+(a.beds-t.pop)+' · вакансии '+a.margin+' · еда '+a.fed+'</p>')
  if(advice)btn(dlg,advice[0],()=>advice[2]?guideBuilding(advice[2]):dashboard(),'action')
  btn(dlg,'Городские показатели',dashboard)
 }
 if(letter&&q.step>0)btn(dlg,'Ещё просьба · '+requestText[letter.k][0],()=>meetResident(),'slim')
}
function guideBuilding(k){
 const n=E.suggestLot(cur(),k)
 if(n<0)return expandDistrict()
 district(currentCell);setAsideHidden(true);lot(n)
 const filter=$('#catalog input')
 if(filter){filter.value=E.types[k][0];filter.oninput()}
}
const requestText={
 6:['Место для прогулок','После дел хочется пройтись пешком. У нашего дома нет парка в шаговой доступности.','Теперь можно гулять рядом с домом. Спасибо за парк!'],
 7:['Врач рядом','Наш дом не обслуживает ни одна клиника. Поможете нам попасть на приём поближе к дому?','Наш адрес появился в списке клиники. Спасибо!'],
 8:['Дорога в школу','Нашему дому не хватает доступных мест в школе. Можно открыть школу рядом или расширить ту, что уже есть?','Теперь у нашего дома есть доступ к школе. Спасибо!']
}
function meetResident(index=-1){
 if(!own())return
 const t=cur(),q=E.streetRequest(t,index)
 if(!q)return note('У этого дома пока нет просьб')
 const done=q.ready,who=t.families[q.i],text=requestText[q.k]
 const name=q.gone?'Городской архив':residentName(who)
 const speaker=people.findIndex(p=>p.personKey===who?.origin+'/'+who?.identity)
 const home='Дом № '+(q.home+1)
 box(name,'<section class="voice">'+portrait(q.i||0)+'<small>'+home+' · '+(done?'Выполнено':text[0])+'</small><p>'+(q.gone?'Житель сменил адрес. Можно закрыть обращение.':text[done?2:1])+'</p><div>'+(q.gone?'Адрес изменился':done?'Дом обслуживается · +8 науки':'Дом вне зоны обслуживания · +8 науки за помощь')+'</div></section>')
 if(q.gone||done){
  btn(dlg,done?'Принять благодарность':'Закрыть обращение',async()=>{if(await act(done?'replyResident':'deferResident',q.key,q.k)){dlg.close();note(done?'В дневнике жителя появилась запись · +8 науки':'Обращение снято');if(done&&cur().streetStep!==5)chapterWindow()}},'action').id='voiceFinish'
  return
 }
 btn(dlg,(q.active?'Выбрать участок':'Помогу')+' · '+E.types[q.k][0]+' · '+E.price(t,q.k,0)+' ◈',async()=>{
  if(!q.active&&!await act('askResident',q.key,q.k))return
  const d=district(currentCell)
  fly(globalPoint(currentCell,d.lots[q.home].v),680)
  services(q.k)
  $('#hint').textContent=home+' · выбери участок рядом. Проверь охват перед стройкой.'
 },'action').id='voiceBuild'
 if(!q.active)btn(dlg,'Взять просьбу · решить позже',async()=>{if(await act('askResident',q.key,q.k))dlg.close()},'slim').id='voiceAccept'
 if(speaker>=0&&current()?.fleet?.people===people)btn(dlg,'Наблюдать за жителем',()=>follow(speaker),'slim')
 btn(dlg,'Показать дом',()=>{dlg.close();setAsideHidden(true);fly(globalPoint(currentCell,district(currentCell).lots[q.home].v),850)},'slim')
 if(q.active)btn(dlg,'Отложить и освободить список',async()=>{if(await act('deferResident',q.key,q.k))dlg.close()},'slim')
}
const voicePin=btn(document.body,'',()=>meetResident(voiceIndex),'voicePin')
const addressTag=document.createElement('div')
addressTag.className='voicePin'
addressTag.style.pointerEvents='none'
addressTag.hidden=true
document.body.append(addressTag)
let voiceIndex=-1,voiceNext=0,voiceTown,voiceKey
voicePin.hidden=true
function streetVoice(ms){
 const d=current()
 const request=tool?.op==='service'&&tool.id===id&&cur().request
 addressTag.hidden=true
 if(request&&request.k===tool.k&&d?.lots[request.home]&&!dlg.open){
  const p=d.lots[request.home],v=p.v.clone().applyMatrix4(d.root.matrixWorld).project(cam)
  if(Math.abs(v.x)<.8&&Math.abs(v.y)<.75){
   addressTag.hidden=false
   addressTag.textContent='Дом № '+(request.home+1)
   addressTag.style.transform='translate('+Math.round(innerWidth*(1+v.x)/2)+'px,'+Math.round(innerHeight*(1-v.y)/2)+'px) translate(-50%,-130%)'
  }
 }
 if(zoom<175||!own()||tool||dlg.open||!d||flight||!people.length||d.fleet?.people!==people){voicePin.hidden=true;return}
 const t=cur()
 if(ms>=voiceNext||t!==voiceTown||voiceKey!==t.request){
  voiceTown=t;voiceKey=t.request;voiceNext=ms+1700
  const net=E.network(t)
  let q=t.request?E.streetRequest(t,-1,net):null
  if(!q){
   for(let i of [voiceIndex,...people.map((_,i)=>i)]){
    if(!people[i]?.visible||people[i].personKey!==t.families?.[i]?.origin+'/'+t.families?.[i]?.identity)continue
    let v=people[i].v.clone().applyMatrix4(d.root.matrixWorld).project(cam)
    if(Math.abs(v.x)>.78||Math.abs(v.y)>.57)continue
    q=E.streetRequest(t,i,net)
    if(q)break
   }
  }
  voiceIndex=q?.i??-1
  if(q&&!q.gone)voicePin.textContent=(q.ready?'✓ Спасибо':q.active?'Моя просьба':'… '+residentName(t.families[q.i]).split(' ')[0])
 }
 const p=people[voiceIndex]
 if(!p?.visible){voicePin.hidden=true;return}
 const pos=p.v.clone().addScaledVector(up,.19).applyMatrix4(d.root.matrixWorld).project(cam)
 voicePin.hidden=Math.abs(pos.x)>.82||Math.abs(pos.y)>.61||pos.z>1
 if(!voicePin.hidden)voicePin.style.transform='translate('+Math.round(innerWidth*(1+pos.x)/2)+'px,'+Math.round(innerHeight*(1-pos.y)/2)+'px) translate(-50%,-110%)'
}
function mayorPanel(t,a){
if(mayorCity!==id){mayorTab=0;mayorCity=id;side.scrollTop=0}
let path=E.mayorPath(t,a),step=t.mayorStep||0,next=path[step],net=E.network(t)
let delta=v=>v>0?'+'+v:String(v)
$('#cityHall')?.classList.toggle('rewardReady',!!next?.ready)
let content=document.createElement('section');content.id='mayor'
side.querySelector('.asideHead').after(content);$('#mobile').textContent=(next?.ready?'✓ Награда':'Мэрия')+' · '+nameOf(id)
let html=(parent,str)=>parent.insertAdjacentHTML('beforeend',str)
let priv=false
let scale=E.scales[t.stage]||1
let programs=E.programmes(t,a),active=programs.find(p=>p.active)
let go=i=>{mayorTab=i;side.scrollTop=0;panel()}
html(content,'<div class=mSummary><span>Жители<b>'+E.population(t).toLocaleString('ru')+' <i>'+delta(a.growth*scale)+'</i></b></span><span>Счастье<b>'+a.health+'%</b></span><span>Казна<b>'+(priv?'•••':t.cash)+' ◈</b></span></div><div class=mTabs></div><div class=mPage></div>')
let page=content.lastElementChild
let chapter=E.streetChapter(t,a)
if(chapter){let story=btn(content,'Первая улица · '+(chapter.step+1)+'/5 · '+chapter.title+' ↗',chapterWindow,'slim');content.insertBefore(story,content.querySelector('.mTabs'))}
let letter=E.streetRequest(t,-1,net)
if(letter){
 const b=btn(content,letter.gone?'Закрыть обращение':(letter.ready?'✓ Благодарность':requestText[letter.k][0])+'<span>'+residentName(t.families[letter.i]).split(' ')[0]+' ↗</span>',()=>meetResident(letter.i))
 b.id='voiceOpen';content.insertBefore(b,content.querySelector('.mTabs'))
}
;['Сегодня','Город','Цели','Программы'].forEach((label,i)=>btn(content.querySelector('.mTabs'),label,()=>go(i),i===mayorTab?'selected':''))
function guide(k){
if(!k)return dashboard()
if(E.locked(t,k))return note('Нужно жителей: '+E.locks[k])
let n=E.suggestLot(t,k,net)

if(n<0)return expandDistrict()
setAsideHidden(true);lot(n)
let search=$('#catalog input');if(search){search.value=E.types[k][0];search.oninput()}
note('Выбери «'+E.types[k][0]+'» или улучши здание')}
let {first,reserves,limit}=E.mayorAdvice(t,a)
let tools={logistics,expandDistrict,planMenu,budget},toolText={logistics:'Проверить поставки',expandDistrict:'Подобрать улицу',planMenu:'План города',budget:'Бюджет и налоги'}
function task(q){
html(page,'<div class=mGoal><small>ЭТАП '+(step+1)+' ИЗ 5 · +'+q.reward+' ◈</small><strong>'+q.title+'</strong></div>')
if(q.ready)html(page,'<p>Все условия выполнены. Награда сохранена.</p>');else for(let [label,v,n] of q.goals)html(page,'<div class=mLine><span>'+label+'</span><b class="'+(v>=n?'good':'bad')+'">'+(v>=n?'✓ ':'')+v+' / '+n+'</b></div>')
if(q.ready)reward(q)}
function reward(q){btn(page,'Получить '+q.reward+' ◈',async()=>{if(await act('milestone',step)){side.scrollTop=0;note(step===4?'Цель достигнута! Город продолжает жить.':'Этап завершён · +'+q.reward+' ◈');panel()}},'action')}
if(mayorTab===1){
btn(page,'Жильё · семьи · бизнес ↗',()=>marketReport(),'slim')
if(scale>1)html(page,'<p>Расчёты ниже в группах по '+scale+' жителей.</p>')
html(page,'<small>ПЕРЕЕЗД · '+delta(a.growth)+' ЗА ДЕНЬ</small><p>Семьи приезжают при счастье от 60%, если еда доставлена и есть запас по всем пяти пунктам. Ниже 38% жители уезжают.</p>')
for(let [v,k,label] of reserves)btn(page,'<span>'+label+'</span><b>'+delta(v)+' ↗</b>',()=>guide(k),'mReserve '+(v<=0?'short':''))
if(t.reports?.length){
html(page,'<small>ИТОГИ ДНЕЙ · ЖИТЕЛИ / СЧАСТЬЕ / БАЛАНС</small>')
for(let d of t.reports)html(page,'<div class=mLine><span>День '+d.day+'</span><b>'+delta(d.change)+' чел.　'+d.health+'%　'+(priv?'•••':delta(d.income))+' ◈</b></div>')}
let jobs=E.hiring(t,net),ps=E.peopleOf(t)
let requests=[[ps.findIndex(p=>p.home<0),'Нужно жильё',1],[ps.findIndex(p=>p.meal===false&&t.day>1),'Не получил еду',2],[ps.findIndex((p,i)=>E.jobSeeker(p,jobs[i]??-1)),'Ищу работу',4]]
html(page,'<small>ЖИТЕЛИ</small>')
let visible=0
for(let [i,msg,k] of requests)if(i>=0){
visible++
let who=current()?.fleet?.people?.[i]?.name||'Житель № '+(i+1)
btn(page,who+' · '+msg+' ↗',()=>k===2&&a.food>=t.pop?logistics():guide(k),'slim')}
if(!visible)html(page,'<p>У всех есть жильё, работа и еда.</p>')
btn(page,'Соседние города и помощь',neighborsMenu,'slim')}
if(t.village&&mayorTab===2)html(page,'<p>За каждый из первых четырёх этапов жители посёлка получают +3 к счастью. Сейчас бонус +'+Math.min(step,4)*3+'.</p>')
if(mayorTab===0){
btn(page,'Вестник · '+(t.paper?.[0]?.stories[0]?.title||'Поставки и события')+' ↗',()=>cityPaper(),'slim').id='openPaper'
let done=next?.ready?next.goals.length:next?.goals.filter(([,v,n])=>v>=n).length
if(next){
let head=btn(page,'<small>ЭТАП '+(step+1)+' / 5 · '+next.reward+' ◈</small><span>'+next.title+' ↗</span><div>'+next.goals.map(([,v,n])=>'<i class="'+(next.ready||v>=n?'met':'')+'"></i>').join('')+'</div>',()=>go(2),'mTrack')
head.title=done+' из '+next.goals.length+' условий выполнено'}
if(!next){
let chosen=E.charters(t)[t.charter]
btn(page,chosen?chosen.name+' · '+chosen.days+'/6 ↗':'Выбрать специализацию ↗',charterMenu,'slim').id='openCharter'
if(chosen)html(page,'<p>'+(chosen.days===6?chosen.bonus:chosen.goal+' Вчера — '+chosen.summary+'.')+'</p>')
let plan=E.densityPlan(t,a)
if(plan){
let modal=()=>{
box('Плотность ×'+plan.factor,'<p>Один персонаж будет представлять '+plan.factor+' жителей. Число домов и свободных мест останется прежним.</p><div class="cell">Население после перехода<b>'+plan.total.toLocaleString('ru')+'</b></div>')
let added=E.stats({...t,stage:t.stage+1},s).metroCost-a.metroCost
dlg.insertAdjacentHTML('beforeend','<p>Дополнительные расходы на городские службы · '+added+' ◈/день. Баланс после перехода · '+(priv?'•••':a.income-added)+' ◈/день.</p>')
if(plan.opens.length)dlg.insertAdjacentHTML('beforeend','<p>Откроются новые здания</p><div class=tagline>'+plan.opens.map(name=>'<span>'+name+'</span>').join('')+'</div>')
if(plan.missing.length)for(let [label,v,n] of plan.missing)dlg.insertAdjacentHTML('beforeend','<div class=ecoLine><span>'+label+'</span><b>'+(priv&&label==='Казна'?'•••':v)+' / '+n+'</b></div>')
else btn(dlg,'Повысить плотность · '+plan.cost+' ◈',async()=>{if(await act('scale')){dlg.close();side.scrollTop=0}},'action').id='confirmScale'}
btn(page,'Плотность ×'+plan.factor+' · '+(plan.missing.length?'Условия':plan.total.toLocaleString('ru')+' жителей')+' ↗',modal,'slim').id='scalePreview'
if(plan.missing.some(([l])=>l==='Уровни терминалов'))first=['Грузовой терминал','Увеличь пропускную способность для нового масштаба.',12]
}}
if(next?.ready){
html(page,'<strong>Этап пройден</strong><p>'+(path[step+1]?'Дальше — '+path[step+1].title.toLowerCase()+'.':'Город готов к самостоятельной жизни.')+'</p>')
reward(next)}
else if(first||next){
html(page,'<strong>'+(first?.[0]||'Семьи переезжают')+'</strong><p>'+(first?.[1]||'До '+a.growth+' новых жителей за день. Ближайший предел — '+limit[2].toLowerCase()+' (ещё '+limit[0]+' чел.).')+'</p>')
if(first){
let k=first[2],n=k?E.suggestLot(t,k,net):-1,l=n>=0?t.lots[n][1]:0
let label=n<0?'Открыть квартал':(l?'Улучшить':'Построить')+' · '+E.types[k][0]+' · '+E.price(t,k,l)+' ◈'
btn(page,k?label:(toolText[first[3]]||'Открыть управление')+' ↗',tools[first[3]]||(()=>guide(first[2])),'action')}}
if(!t.village||step>=2||t.lines?.length)btn(page,'Автобусы · '+(t.lines?.length||0)+'/3 ↗',()=>busMenu(),'slim').id='busOpen'
if(step>=1)btn(page,'Проекты кварталов ↗',()=>neighbourhoodMenu(),'slim').id='chooseDistrict'
let last=t.reports?.[0]
if(last&&!last.finished)html(page,'<div class=mLast>Вчера　'+delta(last.change*(last.scale||1))+' жит.　'+last.health+'% счастья　'+(priv?'•••':delta(last.income))+' ◈</div>')
if(last?.finished)html(page,'<p>✓ '+last.finished+' · бонус действует</p>')
if(step&&programs.some(p=>p.days<3))btn(page,active?active.name+' · '+active.days+'/3 дн. '+(active.ok?'✓':'→'):'Выбрать программу развития →',()=>go(3),'slim')
btn(page,'День '+t.day+' · '+(priv?'Бюджет':delta(a.income)+' ◈/день')+' · Отчёт ↗',()=>go(1),'slim')
if(!online)btn(page,'Завершить день и поставить на паузу',()=>{
if(online||ticking||lock||gesture||hour>=24)return
let remaining=(24-hour)*2
ticker+=remaining;s.solarSeconds=((s.solarSeconds||0)+remaining)%720
hour=24;rate=0;timeButtons();dirty=true
},'slim').id='finishDay'
let house=pinnedHouse(),star=house&&t.families.find(p=>p.house===house)
if(star)btn(page,'★ '+residentName(star)+' · дневник ↗',()=>familyJournal(house),'slim').id='pinnedJournal'
let shut=Object.keys(t.business||{}).filter(i=>E.closed(t,i)).length
if(shut)btn(page,'Закрылись точки · '+shut+' ↗',()=>marketReport(2),'slim')
btn(page,a.strained?'Дорогое жильё · приток −1 ↗':'Жильё · семьи · бизнес ↗',()=>marketReport(a.strained?1:0),'slim').id='ecoOpen'
btn(page,'Мои города ↗',mine,'slim')
}else if(mayorTab===1){
for(let [label,v,ok] of [['Заняты',a.staff+' / '+t.pop,true],['Энергия',a.power],['Еда после доставки',a.fed],['Свободные участки',t.lots.filter(([k],i)=>!k&&!t.zones[i]).length],['Обслуживание плотной застройки',priv?'•••':a.metroCost,true],['Автобусы',priv?'•••':a.transit,true],['Расходы за день',priv?'•••':a.cost,true],['Баланс за день',(priv?'•••':delta(a.income))+' ◈',a.income>=0]])html(page,'<div class=mLine><span>'+label+'</span><b class="'+((ok??v>=0)?'good':'bad')+'">'+v+'</b></div>')
btn(page,'Мои города',mine,'slim')
}else if(mayorTab===3){
html(page,'<small>ГОРОДСКИЕ ПРОГРАММЫ</small><p>'+(step?'Выбери одну программу. Выполни условие в любые три дня. При смене программы прогресс сохранится. Бонус останется навсегда.':'Заверши первый этап, чтобы выбрать программу.')+'</p>')
programs.forEach((p,i)=>{
let el=btn(page,'<b>'+p.name+' · '+p.days+'/3</b><span>'+p.bonus+'</span><span>'+p.metric+'　'+p.value+' / '+p.target+'</span><em>'+(p.days===3?'✓ Завершено':p.active?p.ok?'Сегодня условие выполнено':'Условие пока не выполнено':step?'Выбрать →':'После этапа 1')+'</em>',()=>act('programme',i),'mProgram'+(p.active?' running':''))
el.disabled=!step||p.active||p.days===3})

}else{
html(page,'<small>ЦЕЛЬ МЭРА</small><strong>200 жителей и прибыльный город</strong><p>Достигни 80% счастья и обеспечь всех базовыми услугами. После финала можно играть дальше.</p>')
path.forEach((q,i)=>{if(i===step)task(q);else html(page,'<div class=mLine><span>'+(q.complete?'✓ ':i+1+'. ')+q.title+'</span><b>'+q.reward+' ◈</b></div>')})
btn(page,'Дополнительные задания',quests,'slim')}
if(!next&&mayorTab===2)html(page,'<strong>✓ Город стал самостоятельным</strong>')
}

function urbanStyle(i){return ['Радиальный центр','Длинные кварталы','Два центра','Излучина','Кольцевой город','Перекрёсток','Три посёлка','Линейный город'][E.layout(i)]}
function padModel(p,l){
let steel='#39526a',white='#faf8e8',orange='#ff694a',dark='#253546',aqua='#54b9d6'
shape(p,steel,0,.12,0,1.86,.24,1.86)
shape(p,dark,0,.25,0,.91,.08,.91,parkDisc)
shape(p,white,0,.31,0,.74,.10,.74,parkDisc)
for(let a of [-1,1]){
for(let j=0;j<6;j++)shape(p,j%2?orange:white,a*.86,.25,j*.235-.59,.09,.034,.18)
shape(p,steel,-.68,1.4,.11*a,.055,2.48,.055)
for(let j=0;j<5;j++)shape(p,white,-.60,.54+j*.45,a*.11,.045,.46,.045).rotation.z=(j%2?1:-1)*.35}
for(let j=0;j<4;j++)shape(p,j%2?steel:orange,0,1.4+j*.23,0,.254,.056,.254,cyl)
for(let j=0;j<3;j++)shape(p,lampCool,.58,.34+j*.18,-.207,.43,.064,.023)
shape(p,white,.58,1.05,-.48,.16,.17,.16,sphere)
shape(p,steel,-.54,1.35,0,.22,2.6,.24)
for(let j=0;j<5;j++)shape(p,orange,-.54,.52+j*.45,0,.26,.13,.28)
shape(p,cream,-.36,1.88,0,.40,.08,.10);shape(p,cream,-.36,1.32,0,.40,.08,.10)
shape(p,white,0,1.45,0,.25,1.95,.25,cyl)
shape(p,orange,0,2.68,0,.25,.65,.25,cone)
for(let x of [-.31,.31]){shape(p,white,x,1.02,0,.12,1.25,.12,cyl);shape(p,orange,x,1.76,0,.12,.28,.12,cone)}
for(let z of [-.68,.68])shape(p,white,-.60,.36,z,.32,.32,.32,sphere)
shape(p,'#dde7f0',.58,.48,-.48,.52,.72,.52);shape(p,steel,.58,.88,-.48,.56,.08,.56)
shape(p,lamp2,.58,.52,-.21,.28,.14,.04)
shape(p,aqua,.60,.46,.56,.06,.50,.06,cyl);shape(p,white,.60,.78,.56,.34,.24,.15,sphere)
shape(p,lamp,-.54,2.74,0,.14,.14,.14,sphere)
for(let [bx,bz] of [[-.82,-.82],[.82,-.82],[-.82,.82],[.82,.82]])shape(p,lamp2,bx,.27,bz,.09,.09,.09,sphere)
if(l>=2)for(let z of [-.68,.68]){
shape(p,'#8ab0c3',-.70,.60,z,.22,.72,.22,cyl)
shape(p,white,-.70,.99,z,.23,.15,.23,sphere)}
if(l>=3)for(let j=0;j<4;j++){
shape(p,steel,.59,1.04+j*.23,-.48,.09,.25,.09)
shape(p,j%2?orange:white,.59,1.16+j*.23,-.48,.42,.055,.4)}
if(l>=4){shape(p,glass,.59,1.98,-.48,.48,.26,.51);shape(p,lampCool,.59,2,-.48,.49,.10,.52);shape(p,white,.59,2.15,-.48,.58,.07,.58)}
return 3.15}
// Lunar mission UI & frame loop are provided by src/flight.js

function initMobileGuards(){
let tg=window.Telegram?.WebApp
if(tg){try{tg.ready?.();tg.expand?.();tg.disableVerticalSwipes?.();tg.enableClosingConfirmation?.()}catch{}}
const SCROLL_SEL='aside,dialog,#list,#sfsPartList'
const INTERACTIVE_SEL='button,a,input,select,textarea,label,.partCard'
let gs=null
function findScroller(el){
let cur=el?.nodeType===1?el:el?.parentElement
while(cur&&cur!==document.body){
if(cur.matches?.(SCROLL_SEL)&&cur.scrollHeight>cur.clientHeight+1)return cur
cur=cur.parentElement}
return null}
window.addEventListener('touchstart',e=>{
if(!e.touches.length)return
let t=e.touches[0],target=e.target
gs={x:t.clientX,y:t.clientY,scroller:findScroller(target)}
let interactive=!!target?.closest?.(INTERACTIVE_SEL)
let nearEdge=t.clientX<=28||t.clientX>=innerWidth-28
if(!interactive&&(nearEdge||e.touches.length>1))e.preventDefault()},{passive:false})
window.addEventListener('touchmove',e=>{
if(!e.touches.length)return
if(e.target?.closest?.('input[type=range]'))return
if(e.touches.length>1){e.preventDefault();return}
let t=e.touches[0],sc=gs?.scroller
if(sc){
let dx=t.clientX-(gs.x??t.clientX),dy=t.clientY-(gs.y??t.clientY)
let horiz=Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>4
let atTop=sc.scrollTop<=0&&dy>0
let atBot=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-1&&dy<0
if(horiz||atTop||atBot)e.preventDefault()
return}
e.preventDefault()},{passive:false})
window.addEventListener('touchend',()=>{gs=null},{passive:true})
window.addEventListener('touchcancel',()=>{gs=null},{passive:true})
for(let ev of ['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false})
let onVp=()=>{window.scrollTo(0,0);resize()}
window.visualViewport?.addEventListener('resize',onVp)
window.addEventListener('orientationchange',onVp)}
function setup(){
let nav=$('nav'),ft=$('footer');let orb=btn($('header'),'Орбита',spaceMenu);orb.id='orbit'
$('#home').innerHTML='<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M12 12l6 6"/></svg>Город';$('#home').title='Поиск города (/)';$('#home').setAttribute('aria-label','Поиск города');$('#home').onclick=find;$('#help').onclick=info
$('#mobile').onclick=()=>setAsideHidden(false);syncAsideBtn()
$('#badge').onclick=()=>{if(zoom<.14){orbitRate=orbitRate===1?4:orbitRate===4?0:1;return}if(following>=0)profile(following);else if(currentCell.r>=0)travel(id,zoom<150?230:1)}
btn(nav,'Мэрия',openMayor).id='cityHall'
btn(nav,'Строить',()=>{if(!own()||currentCell.r<0)return claim()
planMenu()})
btn(nav,'Жители',()=>{if(currentCell.r<0)return note('Здесь океан')
if(!current())district(currentCell);if(!people.length)spawnPeople();residents()})
addUI();skyTools()
if(typeof WorldAudio!=='undefined'){
let sb=btn($('header'),'🔊',()=>WorldAudio.toggleMute());sb.id='soundBtn';WorldAudio.syncBtn()
let unlockOnce=()=>WorldAudio.unlock()
window.addEventListener('pointerdown',unlockOnce,{once:true,passive:true})
window.addEventListener('keydown',unlockOnce,{once:true,passive:true})}
if(typeof MayorOnboarding!=='undefined')MayorOnboarding.init()
ft.innerHTML='<span id=distance></span><button id=less>−</button><input id=depth type=range step=.001 min="-8.3" max="8.188" value=0 aria-label="Масштаб"><button id=more>+</button><b id=factor></b><button id=rotate title="Поворот на 30° · Q / E · правая кнопка мыши" aria-label="Повернуть на 30 градусов">↻</button><button id=all title="Планета / система">Система</button>'
$('#more').onclick=()=>wheel(1.85,dx,dy);$('#less').onclick=()=>wheel(.54,dx,dy)
$('#all').onclick=()=>fly(center,zoom>=.14&&zoom<2?Math.exp(-8.3):1);$('#rotate').onclick=()=>orbitYaw(pi/6)
$('#rotate').ondblclick=()=>{bearing=0;let geo=V().crossVectors(up,center);if(geo.lengthSq()>1e-6){right.copy(geo).normalize();previousNormal=center.clone();lastBearing=0}dirty=true}
$('#depth').oninput=e=>{let z=Math.exp(+e.target.value);if(z>zoom)headHome();flight=zoomAt=null;following=-1;goal=zoom=z;dirty=true}
$('#clock').hidden=false;timeButtons();panel();initMobileGuards()}
const touches=new Map()
let yawPointer=null,twistSum=0,twisting=false
function orbitYaw(angle){
flight=null;lastActivity=performance.now()
if(zoom<2.55){
chartAngle+=angle
center.applyAxisAngle(up,angle)
right.applyAxisAngle(up,angle)
if(previousNormal)previousNormal.applyAxisAngle(up,angle)
}else bearing+=angle
dirty=true}
function fingerAngle(){
let [a,b]=touches.values()
return Math.atan2(b[1]-a[1],b[0]-a[0])}
cv.oncontextmenu=e=>e.preventDefault()
let lastTapX=-100,lastTapY=-100,tap=0,drag=99
cv.onwheel=e=>{e.preventDefault();wheel(Math.exp(Math.min(.52,Math.max(-.52,-e.deltaY*(e.deltaMode?.07:.0035)))),e.clientX,e.clientY)}
cv.onpointerdown=e=>{
twistSum=0;twisting=false
if(e.button===2||e.button===1||e.shiftKey&&e.pointerType==='mouse'){yawPointer=e.pointerId;tap=0}
satPress=yawPointer===e.pointerId?null:satelliteAt(e.clientX,e.clientY,e.pointerType!=='mouse');skyMouse=null;cv.setPointerCapture(e.pointerId);flight=zoomAt=null;goal=zoom;following=-1;touches.set(e.pointerId,[e.clientX,e.clientY]);drag=touches.size===1?0:99}
function gap(){let [a,b]=touches.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
cv.onpointermove=e=>{skyMouse=e.pointerType==='mouse'&&!e.buttons?[e.clientX,e.clientY]:null;
if(!touches.has(e.pointerId))return
let [x,y]=touches.get(e.pointerId),a=e.clientX,b=e.clientY,pinch=touches.size===2,prior=pinch?gap():0,oldAngle=pinch?fingerAngle():0
touches.set(e.pointerId,[a,b]);drag+=Math.hypot(x-a,y-b)
if(yawPointer===e.pointerId){
drag=99;orbitYaw((x-a)*2*pi/Math.max(560,innerWidth*.75));return}
if(pinch&&prior>2){
if(Math.min(prior,gap())>32){
let delta=fingerAngle()-oldAngle
twistSum+=Math.atan2(Math.sin(delta),Math.cos(delta))
if(twisting||Math.abs(twistSum)>.065){
twisting=true;orbitYaw(twistSum);twistSum=0}}
else{twisting=false;twistSum=0}
let [u,v]=touches.values(),cx=(u[0]+v[0])/2,cy=(u[1]+v[1])/2
if(twisting)zoomAt=null
if(!twisting&&zoom>.7&&!zoomAt&&!homing)zoomAt={v:ground(cx-(a-x)*.5,cy-(b-y)*.5),x:cx,y:cy}
if(!zoomAt?.v)zoomAt=null
if(gap()>prior)headHome()
goal=Math.min(3600,Math.max(Math.exp(-8.3),goal*gap()/prior))
if(zoomAt){zoomAt.x=cx;zoomAt.y=cy
let after=ground(cx,cy);if(after)center.applyQuaternion(new T.Quaternion().setFromUnitVectors(after,zoomAt.v)).normalize()}
drag=99;dirty=true;return}
if(drag<(e.pointerType==="touch"?8:4)||satPress&&e.pointerType!=='mouse'&&drag<=12)return
if(zoom<.14){
// Rotate in the current screen plane so a first drag cannot reset roll.
// The atlas may have levelled the view: turn in the frame that is on screen, then carry the turn back to the camera.
const twist=Flight3D.atlasTwist(),pose=cam.quaternion.clone().multiply(twist).multiply(new T.Quaternion().setFromEuler(new T.Euler((y-b)*.005,(x-a)*.005,0,'YXZ'))).multiply(twist.clone().invert())
center.set(0,0,1).applyQuaternion(pose)
right.set(1,0,0).applyQuaternion(pose)
previousNormal=center.clone();lastBearing=bearing
chartAngle-=(a-x)*.005
dirty=true;return}
center.addScaledVector(right,(x-a)/Math.max(scale*R,160)).addScaledVector(north,(b-y)/Math.max(scale*R,160)/Math.cos(tilt)).normalize()
if(Math.abs(center.y)>.985){center.y=Math.sign(center.y)*.985;center.normalize()}
basis();openingSelection=false;homing=null;dirty=true}
cv.onpointercancel=cv.onlostpointercapture=e=>{
if(yawPointer===e.pointerId)yawPointer=null
if(touches.delete(e.pointerId)){drag=99;satPress=zoomAt=null}}
cv.onpointerup=e=>{
if(!touches.has(e.pointerId))return;touches.delete(e.pointerId)
if(document.body.classList.contains("filming")){yawPointer=null;satPress=null;return}
if(yawPointer===e.pointerId){yawPointer=null;return}
if(zoom<.14||chartHits.some(p=>Math.hypot(e.clientX-p.x,e.clientY-p.y)<Math.max(17,p.r))){if(drag<6)chartTap(e.clientX,e.clientY);return}
let hit=satPress;satPress=null
if(touches.size||dlg.open)return
if(hit&&drag<=(e.pointerType==='mouse'?5:12)){tap=0;satelliteInfo(hit.owner);return}
if(drag>(e.pointerType==="touch"?8:5))return
let pin=$('.pin')?.getBoundingClientRect()
if(pin&&e.clientX>=pin.left&&e.clientX<=pin.right&&e.clientY>=pin.top&&e.clientY<=pin.bottom){travel(id,260);return}
let v=ground(e.clientX,e.clientY);if(!v)return
let c=hitCell(v),dbl=performance.now()-tap<340&&Math.hypot(lastTapX-e.clientX,lastTapY-e.clientY)<32;tap=performance.now();lastTapX=e.clientX;lastTapY=e.clientY
if(zoom<125||c.r<0){fly(v,Math.min(2600,zoom*(dbl?6:zoom<8?4:2.35)));return}
if(c!==currentCell){fly(v,zoom);return}
let d=current();if(!d)return
let a=localPoint(c,v),idx=0,dist=1e8
if(zoom>220){
for(let [i,p] of people.entries())if(p.visible){
let projected=p.v.clone().addScaledVector(up,.16).applyMatrix4(d.root.matrixWorld).project(cam);let x=innerWidth*(projected.x+1)/2,y=innerHeight*(1-projected.y)/2
if(Math.hypot(x-e.clientX,y-e.clientY)<11)return profile(i)}}
d.lots.forEach((p,i)=>{let m=insideLot(p,a)?-1:p.v.distanceToSquared(a)
if(p.k){let mid=surface(p._spot||p.v,(p.h||0)*.55).applyMatrix4(d.root.matrixWorld);m=Math.min(m,ray.ray.distanceSqToPoint(mid)*.8)}
if(m<dist){dist=m;idx=i}})
if(tool?.op==='map'){let h=E.network(cur()),a=E.stats(cur(),s);$('#hint').textContent='№ '+(idx+1)+' · '+(lens==='traffic'?'Перегружено сегментов '+a.jam:lens==='value'?h.value[idx]+'/100':lens==='smog'?h.smog[idx]?'Загрязнение':'Чисто':lens==='access'?h.access[idx]&&a.power>=0?'Есть свет':'Нет света':lens==='wet'?h.wet[idx]&&a.water>=0&&a.sewer>=0?'Сети работают':'Нет воды или стоков':h[lens]?.[idx]?'В зоне обслуживания':'Вне охвата');return}if(!own()){inspectLot(idx);return}
lot(idx)}
onkeydown=e=>{if(dlg.open)return
if((e.code==='KeyQ'||e.code==='KeyE')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target?.closest?.('input,textarea,[contenteditable=true]')){
if(!e.repeat){zoomAt=null;orbitYaw((e.code==='KeyQ'?-1:1)*pi/6)}return}
if(e.code==='Home'){e.preventDefault();openingView();return}if(e.code==='Escape'){endTool();following=-1;streetCam=false;dirty=true;return}if(e.code==='KeyV'&&following>=0){e.preventDefault();streetCam=!streetCam;goal=streetCam?Math.max(zoom,1900):Math.min(zoom,1200);dirty=true;return}if(e.code==='KeyM'&&typeof WorldAudio!=='undefined'){e.preventDefault();WorldAudio.toggleMute();return}if(e.code==='Slash'||e.key==='/'){e.preventDefault();find();return}if(e.key==='+'||e.key==='=')wheel(1.7,dx,dy);if(e.key==='-')wheel(.58,dx,dy);if(!online&&e.code==='Space'){e.preventDefault();rate=rate?0:1;timeButtons()}}
let previous=0,prevStage=0,frameTick=0
let mobileDpr=1.65,frameCost=17,qualityAt=0,motionUntil=0
function tuneResolution(ms,dt){
if(dt<=0||dt>.12||document.hidden)return
frameCost+=(dt*1000-frameCost)*.06
if(ms-qualityAt<2500)return
let next=frameCost>26?Math.max(1.25,mobileDpr-.20):frameCost<18?Math.min(1.65,mobileDpr+.20):mobileDpr
if(next!==mobileDpr){mobileDpr=next;qualityAt=ms;frameCost=21}}

function frame(ms){
requestAnimationFrame(frame);if(ms-previous<15)return
frameTick++
let dt=Math.min(.16,(ms-previous)/1000);previous=ms
if(handheld)tuneResolution(ms,dt)
if(online){hour=Math.min(23.999,serverHour+(performance.now()-received)/2000);ticker=(s.epoch||0)*48+hour*2}else {ticker+=dt*rate;s.solarSeconds=((s.solarSeconds||0)+dt*rate)%720}
if(!online&&!ticking&&!lock&&!gesture){hour+=dt*rate/2;if(hour>=24){hour=0
if(me()&&!online){ticking=true;let mid=me().ids[0],prevPop=E.population(s.towns[mid]);send({op:'tick',id:mid}).then(ok=>{if(ok){let newPop=E.population(s.towns[mid]);let ms=[150,300,500,1000,5000,10000,25000,50000].find(v=>prevPop<v&&newPop>=v);if(ms)note('🏆 Новый уровень города: '+ms.toLocaleString('ru')+' жит.!');for(let d of cache.values())if(d.signature!==signature(townOf(d.c.id)))drop(d);dirty=true;crowdTileId=-1;if(currentCell.r>=0&&current()&&zoom>105)spawnPeople();panel()}}).finally(()=>ticking=false)}}}
let _tmEl=$('#time'),_tmTxt=(me()?'День '+(online?(s.epoch||0)+1:s.towns[me().ids[0]].day)+' · ':'')+String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0')
if(zoom>0.14)_tmTxt=(me()?'День '+(online?(s.epoch||0)+1:s.towns[me().ids[0]].day)+' · ':'')+(sunlight(currentCell.v)>.4?'☼ ':'☾ ')+String(Math.floor(localSunHour)).padStart(2,'0')+':'+String(Math.floor(localSunHour%1*60)).padStart(2,'0')
if(_tmEl.textContent!==_tmTxt)_tmEl.textContent=_tmTxt
if(dlg.open&&flightPage){voicePin.hidden=true;missionFrame(ms,dt);return}
idleOrbit(ms,dt);animateCamera(ms,dt);turnMoon(dt);drawAtlas();tide.value=ticker;missionFrame(ms,dt);logEncounters(ms)
if(dlg?.open&&typeof flightPage!=='undefined'&&flightPage)return
if(tool&&(tool.id!==id||currentCell.r<0))endTool()
if((zoom>20)!==prevStage){prevStage=zoom>20;panel()}
let light=sunlight(center)
let night=1-light
let golden=4*light*(1-light)
sun.color.setRGB(.46+.54*light+.32*golden,.54+.38*light-.17*golden,.78-.03*light-.47*golden)
const shadowExtent=zoom>5000?6:zoom>1150?13:zoom>460?24:37
if(sun.shadow.camera.right!==shadowExtent){
 Object.assign(sun.shadow.camera,{left:-shadowExtent,right:shadowExtent,top:shadowExtent,bottom:-shadowExtent})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=shadowExtent*.0007;renderer.shadowMap.needsUpdate=true
}
sun.intensity=.26+1.94*light;amb.intensity=.78+.84*light
amb.color.setRGB(.26+.66*light,.36+.61*light,.59+.41*light)
amb.groundColor.setRGB(.10+.46*light,.14+.44*light,.28+.42*light)
if(materials[lamp])materials[lamp].emissiveIntensity=.08+night*1.25
if(materials[lamp2])materials[lamp2].emissiveIntensity=.08+night*1.13
if(materials[lampCool])materials[lampCool].emissiveIntensity=.05+night*.48
for(let d of cache.values())if(d.root.visible){
let opacity=smooth(32,64,zoom)*smooth(0,235,ms-d.born)
d.fringe[0].material.opacity=.39*opacity;d.fringe[1].material.opacity=.94*opacity;d.range.material.opacity=opacity;if(d.mouth)d.mouth.material.opacity=opacity;d.pavement.material.opacity=opacity;d.hint.material.opacity=opacity
d.details[0].material.opacity=.14*opacity;d.details[1].material.opacity=.82*opacity
d.signs.visible=zoom>280&&!!ownId(d.c.id)
let bFade=smooth(66,105,zoom)
if(d.buildings)d.buildings.scale.y=Math.max(.01,bFade)
if(d.woodsGroup)d.woodsGroup.scale.y=Math.max(.01,bFade)
if(d.popGroup){d.popGroup.visible=!!d.buildings?.visible;if(!d.popBorn&&d.buildings)d.popGroup.scale.y=d.buildings.scale.y}
if(d.popGroup&&d.popBorn){
if(d.popBorn<0)d.popBorn=ms;let pt=smooth(0,1,(ms-d.popBorn)/1150),ease=.24+.76*pt+.085*Math.sin(pt*pi),xz=1
d.popGroup.scale.set(xz,ease,xz)
if(d.popRing&&d.popRingMat){d.popRing.scale.setScalar(1+pt*.55);d.popRingMat.opacity=(1-pt)*.85;if(pt>=1)d.popRing.visible=false}
if(pt>=1)d.popBorn=0}}
if(zoom>60)for(let d of cache.values())if(d.root.visible)for(let f of d.rotors)f.rotation.z=ticker*1.55
animatePeople(dt)
streetVoice(ms)
guideTick(ms)
if(typeof CityAtmosphere!=='undefined')CityAtmosphere.update(dt,zoom,localSunHour,light,currentCell.r>=0?cur():null,currentCell,current(),skyVisible(),!!dlg?.open,simTime)
if(typeof WorldAudio!=='undefined')WorldAudio.update(zoom,light,currentCell.r<0,rate===0,CityAtmosphere.weather())
if(typeof MayorOnboarding!=='undefined')MayorOnboarding.tick(zoom)
let _bgEl=$('#badge'),_bgTxt=zoom<.14?speedLabel()+'  ↻':following>=0&&people[following]?(streetCam?'🚗 '+people[following].name+' · Вид с улицы (V)':people[following].name+' · '+people[following].status):currentCell.r<0?'Океан':zoom<12?'216 стран · 23 754 города':zoom<125?title(id):'◉ '+nameOf(id)+' · '+nation(region)
if(_bgEl.textContent!==_bgTxt)_bgEl.textContent=_bgTxt
orbitals();renderNetwork()
if(zoom>=135&&(dirty||frameTick%(handheld?18:6)===0))renderer.shadowMap.needsUpdate=true
if(!skyVisible())renderer.render(scene,cam)
else{
renderer.autoClear=false
try{renderer.clearDepth();renderer.render(scene,atlasCam);Flight3D.drawGlass(renderer)}finally{renderer.autoClear=true}
}}
// Warm the city shader variants once, before the first interactive frame.
// Keep the materials alive so Three retains the corresponding GL programs.
const warmMaterials=[]
function primeCityShaders(){
camera()
let g=group(scene,...target.toArray())
g.scale.setScalar(30)
let geo=cube.clone()
geo.setAttribute('color',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3))
for(let decorate of [groundDetail,rockDetail]){
let mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true})
decorate(mat);warmMaterials.push(mat)
let m=new T.Mesh(geo,mat);m.receiveShadow=true;g.add(m)}
for(let mat of [cityMaterial,new T.MeshLambertMaterial(),new T.MeshBasicMaterial()]){
warmMaterials.push(mat)
let m=new T.InstancedMesh(cube,mat,1)
m.setColorAt(0,new T.Color('white'));m.castShadow=m.receiveShadow=true;g.add(m)}
renderer.setScissorTest(true)
renderer.setScissor(innerWidth/2,innerHeight/2,2,2)
renderer.shadowMap.needsUpdate=true
try{renderer.render(scene,cam)}
finally{renderer.setScissorTest(false);g.removeFromParent();clear(g);geo.dispose()}}
let openingSelection=false
const opened={zoom:0,center:V()}
// Composition of the local sky. `off` and `turn` say where the star sits in the frame: its angle from the view
// axis and its direction on screen, from 0.62 x 0.42 half-screens in landscape and 0.46 x 0.44 in portrait.
// A phone on its side has the clock where the star would stand, so there the star sits lower, at 0.62 x 0.12.
// `phase` is the angle star-planet-camera the opening settled on, and `reach` the distance from which the star
// appears at `off` for that phase. The plan is kept between frames and renewed when the window changes.
// With the panel open on a tall phone there is less room above the globe: the star keeps its direction and stands
// at PANEL_SKY of its distance from the globe, seen from `near` instead of `reach`.
const skyPlan={phase:1.42,off:0,turn:0,reach:0,near:0},PANEL_SKY=.75
function localSky(phase=skyPlan.phase){
let aspect=innerWidth/innerHeight,tall=aspect<.78,lens=Math.tan(22*pi/180)
let x=(tall?.46:.62)*aspect*lens,y=(tall?.44:innerHeight<520?.12:.42)*lens,off=Math.atan(Math.hypot(x,y)),close=Math.atan(PANEL_SKY*Math.hypot(x,y))
const from=angle=>Space.EARTH.orbitR*1e-5*Math.sin(phase+angle)/Math.sin(angle)
return Object.assign(skyPlan,{phase,off,turn:Math.atan2(y,x),reach:from(off),near:from(close)})}
function openingView(){
openingSelection=true;homing=null
flight=zoomAt=null;following=-1;streetCam=false;lastActivity=performance.now()
if(online)ticker=(s.epoch||0)*48+serverHour*2
updateSun()
let aspect=innerWidth/innerHeight
let base=Math.min((mobile?innerWidth:innerWidth-260)*.414,innerHeight*(mobile?.295:.365))
zoom=goal=Math.max(.32,Math.min(.68,Math.min(innerWidth*(aspect<.78?.226:.148),innerHeight*.191)/base))
// Where to stand. The selected town has to be on the visible disk, well clear of the limb. Among the places that
// show it, take the one with the most daylight in view: 60 to 81 degrees round from the star when the town has
// day, further round when it has night, so that the terminator crosses the disk and the town sits among the
// lamps. A night town does not pull the view past 101 degrees, where two fifths of the disk are still lit: it
// moves out towards the limb instead, as far as its label still shows (0.45). Only in the small hours, when even
// that is not enough, does the view go further round. Stand about as high over the orbital plane as the nebula
// ribbon lies under it (SKY_DIP in flight3d.js),
// which puts the ribbon behind the planet, and keep the system's north towards the top of the frame.
let {off,turn}=localSky(),orbit=Space.planetPos("earth",systemTime),au=Space.EARTH.orbitR*1e-5
let star=V(-orbit.x,0,orbit.y).normalize(),town=currentCell.v.clone().applyQuaternion(globeToMap),side=V().crossVectors(up,star).normalize()
let back=V(),ray=V(),across=V(),along=V(),east=V(),top=V(),frame=null,least=Infinity
const stand=(phase,round)=>{
back.copy(star).multiplyScalar(Math.cos(phase)).addScaledVector(side,Math.sin(phase)*Math.cos(round)).addScaledVector(up,Math.sin(phase)*Math.sin(round))
// Roll the frame until the star sits at its place in the picture.
ray.copy(star).multiplyScalar(au).addScaledVector(back,-au*Math.sin(phase+off)/Math.sin(off))
across.copy(ray).addScaledVector(back,-ray.dot(back)).normalize();along.crossVectors(back,across)
east.copy(across).multiplyScalar(Math.cos(turn)).addScaledVector(along,-Math.sin(turn))
top.copy(across).multiplyScalar(Math.sin(turn)).addScaledVector(along,Math.cos(turn))}
for(let phase=.7;phase<2.32;phase+=.027)for(let round=0;round<tau;round+=.0524){
stand(phase,round)
let facing=back.dot(town),lift=Math.asin(back.y)
let cost=90*Math.max(0,.45-facing)+12*Math.max(0,.62-facing)+40*Math.max(0,phase-1.76)+Math.max(0,phase-1.42,1.05-phase)+.6*Math.abs(lift-.27)-.1*facing-.15*top.y
if(cost<least){least=cost;frame=[phase,round]}}
stand(...frame);localSky(frame[0])
let look=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(east,top,back)),angles=new T.Euler().setFromQuaternion(look,'YXZ')
chartAngle=angles.y;chartPitch=-angles.x
dirty=true
// Transform the desired sky pose into the rotating globe's coordinate frame.
let pose=globeToMap.clone().invert().multiply(look)
center.set(0,0,1).applyQuaternion(pose)
right.set(1,0,0).applyQuaternion(pose)
// The frame is rolled to place the star, so the compass bearing is read back from it.
east.crossVectors(up,center).normalize()
bearing=Math.atan2(top.crossVectors(east,right).dot(center),east.dot(right))
previousNormal=center.clone();lastBearing=bearing
opened.zoom=zoom;opened.center.copy(center)
camera()}
async function start(){
if(online){if(!token){let a=new Uint8Array(24);crypto.getRandomValues(a);token=Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(location.pathname,token)}
if(!await send())return
if(me()&&E.spaceportAllowed){for(let tid of me().ids||[]){let t=s.towns[tid],pad=t?.lots.findIndex(b=>b[0]===29);if(pad>=0&&!E.spaceportAllowed(t,pad)){await send({op:'relocate_pad',id:tid});break}}}
setInterval(async()=>{if(!lock&&await send()){
for(let d of cache.values())if(d.signature!==signature(townOf(d.c.id)))drop(d)
if(current()&&currentCell.r>=0&&current().lastDay!==cur().day){current().lastDay=cur().day;crowdTileId=-1;if(zoom>105)spawnPeople()}syncRoutes();dirty=true;panel()}},4000)}
else if(me()&&E.spaceportAllowed){
let movedPad=false
for(let tid of me().ids||[]){
let t=s.towns[tid];if(!t)continue
let pad=t.lots.findIndex(b=>b[0]===29)
if(pad>=0&&!E.spaceportAllowed(t,pad)){
if(E.act(s,uid,{op:'relocate_pad',id:tid})==='')movedPad=true}}
if(movedPad){try{localStorage.setItem(key,JSON.stringify(s))}catch{}note('🚀 Космоцентр перенесён за город на окраину')}}
// Compose the opening from the live ephemeris and the viewport.
id=me()?.ids?.[0]??47084
currentCell=byId.get(id);region=currentCell.r;center.copy(currentCell.v)
resize()
openingView()
primeStreets(currentCell);primeCityShaders();setup();setAsideHidden(true);lastActivity=performance.now();requestAnimationFrame(frame)}
