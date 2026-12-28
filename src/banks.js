// Municipal water access. Survey the actual graded river, lake or coast,
// then reserve that place before planting. In each local frame +Z is wet.
const Banks=(()=>{
 const teak='#a76236',cedar='#cd8751',milk='#fff2cd',sea='#128a90',ink='#263f4c',red='#df4c33',gold='#ffbb43'
 const b=(g,c,x,y,z,w,h,d,geo)=>shape(g,c,x,y,z,w,h,d,geo)
 // Shoulder of the sandy cove, shared with the live ocean fragment shader.
 const coves={value:[new T.Vector3(),new T.Vector3()]}
 function tideLine(d){
  for(const [i,key] of ['beach','fish'].entries()){
   const q=d?.banks?.[key],p=coves.value[i]
   if(q?.coast)p.copy(globalPoint(d.c,q.at(0,1.16))).multiplyScalar(R)
   else p.setScalar(0)
  }
 }
 function survey(d,t){
  d.banks=null
  if(!t.fishery&&!t.beach)return
  d.banks={}
  const j=shoreIndex(d.c),list=[]
  if(d.waterLine)for(let i=4;i<45;i++){
   const p=d.waterLine[i],axis=d.waterLine[i+1].clone().sub(d.waterLine[i-1]).normalize()
   for(const sign of [-1,1]){
    const out=V(axis.z*sign,0,-axis.x*sign)
    list.push({p:p.clone().addScaledVector(out,-.94*d.channelWidths[i]),out,i})
   }
  }
  if(d.lake)for(let i=0;i<64;i++){
   const a=tau*i/64,out=V(Math.sin(a),0,Math.cos(a)),l=d.lake
   const p=l.center.clone().addScaledVector(out,-1)
   list.push({p:l.center.clone().addScaledVector(out,-.966/l.distance(p.x,p.z)),out,i})
  }
  if(j>=0){
   const edge=d.poly[(j+1)%d.poly.length].clone().sub(d.poly[j]).normalize()
   const out=V(edge.z,0,-edge.x)
   if(out.dot(d.poly[j])<0)out.negate()
   for(let i=5;i<44;i++)list.push({p:shorePoint(d,j,i/100,1),out,i,coast:true})
  }
  function choose(type){
   const fishing=type==='fish',beach=d.banks.beach
   let best,score=Infinity
   for(const q of list){
    if(!fishing&&j>=0&&!q.coast)continue
    const {p,out,i}=q
    const at=(x,z)=>p.clone().addScaledVector(out,z).addScaledVector(V(out.z,0,-out.x),x)
    let cost=Math.abs(i-(q.coast?(fishing?36:18):fishing?33:18))*.018
    if(q.coast&&fishing&&d.waterLine)cost+=2
    if(beach)cost+=Math.max(0,4.4-p.distanceTo(beach.p))*50
    if(cost>score)continue
    for(let x of [-1.05,0,1.05])for(let z of [-1.23,-.58,.08,.79]){
     const v=at(x,z)
     if(!d.freeOfRoads(v.x,v.z,.55))cost+=32
     if(d.onGrounds(v.x,v.z,.58))cost+=32
     if(!q.coast){
      if(!Railway.inside(d.poly,v,.39))cost+=22
      const gap=waterGap(d,v.x,v.z,2)
      if(z<-.45&&gap<.02||z>.6&&gap>-.14)cost+=6
     }
    }
    if(cost<score){score=cost;best={...q,at}}
   }
   if(!best)return
   best.score=score
   if(best.coast){
    // Meet the faceted ocean triangle rather than the tangent plane.
    const peer=d.c.near[j],k=peer.near.indexOf(d.c)
    const plane=new T.Plane().setFromCoplanarPoints(peer.v,peer.pts[k],peer.pts[(k+1)%peer.pts.length])
    const dir=globalPoint(d.c,best.at(0,1))
    best.seaY=R*(-plane.constant/dir.dot(plane.normal)-1)-.105
   }
   d.banks[type]=best
   const v=best.at(0,-.49)
   d.addPavement(best.at(-1,-.49),best.at(1,-.49),1.11)
   d.grading?.push([v,2.46,3.2])
  }
  if(t.beach)choose('beach')
  if(t.fishery)choose('fish')
 }
 function frame(root,q){
  const g=group(root,...surface(q.p,.03).toArray())
  g.rotation.y=Math.atan2(q.out.x,q.out.z)
  g.rotation.order='YXZ'
  g.rotation.x=q.p.dot(q.out)/R
  g.rotation.z=(q.p.z*q.out.x-q.p.x*q.out.z)/R
  return g
 }
 function pier(g,x,z,width,n){
  for(let i=0;i<n;i++)b(g,i%3?cedar:'#dc9d65',x,.089,z+i*.085,width,.038,.081)
  for(let sign of [-1,1]){
   const u=x+sign*(width*.5-.025)
   b(g,teak,u,.056,z+(n-1)*.0425,.038,.058,n*.085)
   for(let j=0;j<n;j+=5){
    b(g,teak,u,-.198,z+j*.085,.026,.704,.026,cyl)
    b(g,milk,u,.155,z+j*.085,.028,.017,.028,cyl)
   }
  }
 }
 const panel=new T.CylinderGeometry(.008,.271,.092,2,1,false,0,Math.PI/5)
 function parasol(g,x,z,color){
  b(g,teak,x,.255,z,.012,.463,.012,cyl)
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   b(g,i%2?milk:color,x,.466,z,1,1,1,panel).rotation.y=a
   b(g,i%2?milk:color,x+.255*Math.sin(a+.314),.412,z+.255*Math.cos(a+.314),.164,.035,.023).rotation.y=a+.314
  }
  b(g,gold,x,.521,z,.021,.024,.021,sphere)
 }
 function chair(g,x,z,col){
  for(let s of [-1,1]){
   b(g,teak,x+s*.069,.096,z,.015,.018,.394)
   for(let i of [-1,1])b(g,teak,x+s*.069,.068,z+i*.11,.016,.095,.017).rotation.x=.24*i
  }
  b(g,col,x,.111,z,.146,.022,.31)
  b(g,milk,x,.151,z-.174,.154,.028,.137).rotation.x=.55
  for(let i of [-1,1])b(g,milk,x+i*.044,.124,z,.017,.008,.299)
 }
 function lampAt(d,q,g,x,z){
  b(g,ink,x,.251,z,.016,.42,.016,cyl)
  b(g,lamp,x,.475,z,.044,.083,.044,cyl)
  b(g,sea,x,.537,z,.078,.055,.078,cone)
  const v=q.at(x,z);d.pathLights.push({x:v.x,y:v.y+.475,z:v.z})
 }
 function beach(d,g,q,level){
  pier(g,0,-1.44,.411,27)
  for(const x of [-.181,.181])b(g,teak,x,.209,-.288,.018,.019,2.141)
  for(const x of [-.182,.182])for(let z=-1.44;z<.8;z+=.425)b(g,milk,x,.178,z,.016,.067,.016,cyl)
  lampAt(d,q,g,.248,-1.355)
  if(level<2)return
  for(const side of [-1,1]){
   for(let i=0;i<4;i++)b(g,i?'#eed197':'#dfb674',side*.819,.005-i*.005,-.612-i*.083,.66+.042*i,.044,.792-.051*i,cyl)
   for(let i=0;i<17;i++)b(g,i%2?'#ddb672':'#ffdfae',side*(.36+(i*.273)%.96),.051,-.16-(i*.177)%1,.018,.012,.021,sphere)
   parasol(g,side*.793,-.707,side>0?sea:red)
   for(const x of [.619,.965])chair(g,x*side,-.493,x>.7?gold:sea)
  }
  // Marked swimming area, rescue stand and a life ring.
  for(let i=0;i<12;i++)b(g,i%2?milk:red,.315+i*.086,.02+(q.seaY||0),q.coast?1.32:.746,.034,.037,.034,sphere)
  for(let s of [-1,1])for(let j of [-1,1])b(g,milk,-.521+s*.124,.201,-1.02+j*.107,.026,.396,.026)
  b(g,teak,-.521,.346,-1.02,.33,.05,.308)
  b(g,red,-.521,.411,-1.11,.296,.166,.051)
  for(const s of [-1,1])b(g,milk,-.521+s*.124,.56,-1.107,.02,.345,.02)
  b(g,red,-.521,.731,-1.038,.385,.033,.396).rotation.x=.079
  for(let i=0;i<12;i++){
   let a=tau*i/12
   b(g,i%3?red:milk,-.521+.073*Math.cos(a),.24+.073*Math.sin(a),-.886,.039,.028,.031).rotation.z=a+Math.PI/2
  }
  b(g,ink,-.65,.745,-1.072,.007,.39,.007,cyl)
  b(g,gold,-.566,.892,-1.072,.168,.092,.009)
  if(level<3)return
  for(let s of [-1,1]){
   for(let i=0;i<15;i++)b(g,i%2?teak:cedar,s*(.25+i*.081),.082,-1.388,.078,.052,.389)
   lampAt(d,q,g,s*1.369,-1.529)
  }
  b(g,sea,.868,.223,-1.254,.567,.245,.223)
  for(let i=0;i<7;i++)b(g,i%2?milk:red,.571+i*.099,.571,-1.287,.098,.038,.393).rotation.x=.129
  for(let i=0;i<5;i++)b(g,[red,gold,sea,milk,gold][i],.716+i*.073,.385,-1.213,.029,.088,.029,cyl)
  for(let s of [-1,1])b(g,milk,.868+s*.249,.44,-1.347,.016,.332,.016,cyl)
 }
 function fish(g,x,y,z,angle,k){
  const f=group(g,x,y,z);f.rotation.y=angle
  b(f,k%2?'#89c7cc':'#92a9bd',0,0,0,.034,.022,.082,sphere)
  b(f,'#417d86',0,0,-.082,.035,.062,.015,cone).rotation.x=Math.PI*.5
  b(f,ink,.015,.011,.047,.007,.007,.007,sphere)
 }
 function wharf(d,g,q,level){
  pier(g,0,-1.359,.652,27)
  pier(g,-.678,-.54,.709,14)
  lampAt(d,q,g,.305,-.95)
  for(let i=0;i<(level===2?4:2);i++){
   const x=-.847+.312*(i%2),z=.305-.334*Math.floor(i/2)
   b(g,'#683f32',x,.135,z,.274,.046,.251)
   for(const s of [-1,1]){
    b(g,cedar,x+s*.134,.179,z,.012,.083,.269)
    b(g,teak,x,.179,z+s*.124,.083*3.19,.083,.013)
   }
   for(let j=0;j<3;j++)fish(g,x+.076*(j-1),.188,z,.24*j,i+j)
  }
  for(let s of [-1,1])for(let j of [-1,1])b(g,teak,-.668+s*.279,.352,-.524+j*.201,.032,.601,.032)
  for(let j=0;j<9;j++)b(g,j%2?sea:milk,-1.013+j*.086,.661,-.512,.085,.038,.637).rotation.x=.142
  for(let j=0;j<7;j++){
   const x=-.921+j*.084
   b(g,ink,x,.502,-.652,.004,.183,.004,cyl)
   fish(g,x,.367,-.652,0,j)
  }
  if(level===2){
   pier(g,.656,-.888,.647,11)
   for(let s of [-1,1]){
    b(g,'#397987',.66+s*.138,.218,-.473,.247,.238,.381)
    b(g,milk,.66+s*.138,.345,-.473,.258,.036,.402)
    b(g,ink,.66+s*.138,.256,-.28,.069,.02,.018)
   }
  }
 }
 function build(d,t,m){
  d.bankLife=[]
  for(const [type,q] of Object.entries(d.banks||{})){
   const g=frame(m,q)
   for(const sign of [-1,1])for(let i=0;i<6;i++){
    const x=sign*(1.244+.072*Math.cos(i*2.4)),z=-.598-i*.109
    b(g,i%2?'#71943b':'#9cab52',x,.091,z,.064,.066+i*.009,.08,sphere)
    b(g,i%2?milk:gold,x,.162+i*.009,z,.036,.036,.036,sphere)
   }
   if(type==='fish')wharf(d,g,q,t.fishery)
   else beach(d,g,q,t.beach)
   if(type==='fish'||t.beach>=2)d.bankLife.push({type,q})
  }
 }
 function animate(d,now){
  if(!d.bankLife?.length)return
  for(const site of d.bankLife){
   const {q,type}=site
   if(!site.root){
    site.root=frame(d.buildings,q)
    site.people=Apron.crowd(site.root,'shore party',134,48)
   }
   const g=site.root
   g.visible=zoom>245
   if(!g.visible)continue
   const {base,part,kit,person}=site.people
   for(const m of kit)m.count=0
   if(type==='fish'){
    const sway=.014*Math.sin(now*1.79)
    person(.066,.625,.109,0,3,0,true)
    base.makeTranslation(.079,.109,.68)
    part(teak,0,.226,.182,.009,.013,.486,-.517+sway)
    part(ink,0,.128+(q.seaY||0)*.5,.39,.003,.421-(q.seaY||0),.003)
    part(red,0,-.085+sway+(q.seaY||0),.39,.023,.035,.023,0,1)
    base.makeRotationY(.09+.034*Math.sin(now)).setPosition(.672,.023+sway+(q.seaY||0),q.coast?.982:.526)
    part(sea,0,0,0,.26,.078,.568)
    for(let s of [-1,1]){
     part(milk,s*.127,.048,0,.025,.067,.611)
     part(teak,0,.059,s*.124,.239,.021,.084)
     part(sea,0,.025,s*.292,.228,.081,.063)
    }
    part(gold,0,.088,0,.016,.015,.64)
   }else{
    if(site.day!==curDay(d)){
     site.day=curDay(d);site.visitors=E.stats(townOf(d.c.id),s).tourism?.visitors||0
    }
    const guests=site.visitors
    if(guests){
     person(-.521,-1.024,.369,0,0,0,true)
     for(let i=0;i<Math.min(guests,4);i++){
      const skin=['#eaa169','#9a5d40','#f9bf8b','#c87f53'][i]
      base.makeTranslation([-.619,.965,-.965,.619][i],.15,-.511)
      part([red,sea,'#8b5dc2',gold][i],0,.014,0,.082,.051,.111)
      part(skin,0,.046,-.088,.043,.043,.039,0,1)
      part(i%2?teak:ink,0,.057,-.108,.045,.046,.032,0,1)
      for(const s of [-1,1]){
       part(skin,.021*s,.006,.098,.032,.03,.12)
       part(skin,.052*s,.008,-.02,.019,.026,.096)
       part(ink,s*.018,.086,-.086,.032,.011,.021)
      }
     }
     if(guests>4){
      base.makeTranslation(.709+.222*Math.sin(now*.7),.018+(q.seaY||0)+.007*Math.sin(now*3),q.coast?.913:.432)
      part('#dc9464',0,.026,0,.043,.048,.042,0,1)
      part(gold,0,.055,0,.046,.027,.045,0,1)
      for(const s of [-1,1])part('#dc9464',s*.069,.008,.031*Math.sin(now*4),.082,.024,.024)
     }
     if(guests>5){
      const w=Math.sin(now*.56)
      person(0,-.395+.893*w,.109,Math.cos(now*.56)<0?Math.PI:0,1,Math.sin(now*9))
     }
    }
   }
   for(const m of kit){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  }
 }
 function curDay(d){return townOf(d.c.id).day}
 return {survey,build,animate,tideLine,coves}
})()
