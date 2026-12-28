// Streetside details for the original districts. All parts enter the
// shared instanced batches. Local coordinates are relative to a 2 × 2 plot.
const StreetLife=(()=>{
 const tau=2*Math.PI
 function hours(d,from,to,draw,role='open'){
  d.motion((m,t,j,h)=>m.makeTranslation(0,h!=null&&(h<from||h>to)?-5:0,0),draw,role)
 }
 // Shop staff and yard crews share the same face and articulation, even
 // when the rest of the model uses a fully procedural industrial plan.
 function crew(d){
   const {deck,box,shade,place,add,ball,tube,glow,beam,ink,chalk,cream,wood,leaf,metal,panel,disc,
    detail,fine,motion,flat,pi}=d
   const u=Number.isInteger(d.features?.variant)?d.features.variant:d.v
   const person=(x,y,z,yaw,coat,opts={})=>{
    const {size:s=1,skin=['#ebb17d','#a66340','#ffcf96'][u],hair=['#4f2f26','#212838','#6f3725'][u],
     hairdo=0,hat,carry,bag,seated=false,skirt=false,work=false,apron,gesture}=opts
    place(x,y,z,yaw,()=>{
     const staff=StreetPeople.uniform()
     const body=(c,x,y,z,w,h,l,a=0,ry=0,rz=0,geo=residentShape)=>
      add(c,geo,x*s,y*s,z*s,w*s,h*s,l*s,a,ry,rz)
     const dress=(c,x,y,z,w,h,l,a,ry,rz,geo)=>staff.dress(add,c,x*s,y*s,z*s,w*s,h*s,l*s,a,ry,rz,geo)
     const drop=seated?.048:0
     if(!seated&&opts.ground!==false)shade(0,.004,0,.18*s,.14*s)
     const trousers=opts.trousers||'#313748'
     for(const a of [-1,1]){
      const leg=()=>{
       const hip=.133-drop,knee=seated?.071:a*.009,ankle=seated?.068:a*.014
       const lift=seated?-.5*pi:-a*.121
       dress(trousers,a*.015,hip-(seated?.002:.031),knee*.5,.028,.075,.03,lift,0,0,staff.thigh)
       dress(trousers,a*.015,seated?.048:.057,(knee+ankle)*.5,.022,seated?.08:.093,.024,-a*.04,0,0,staff.calf)
       dress('#27222b',a*.015,.011,ankle+.006,.022,.021,.046,0,0,0,staff.boot)
      }
      if(opts.stride){
       motion((m,t,job)=>{
        const travel=opts.stride(t,job),phase=travel/(.201*s)+.5*(a>0?1:0),f=phase-Math.floor(phase)
        const along=f<.5?.25-f:-.25+.50*smooth(.5,1,f)
        const lift=f<.5?0:.017*Math.sin((f-.5)*tau)
        const weight=opts.step?opts.step(t,job):1
        return m.makeTranslation(0,lift*s*weight,along*.201*s*weight)
       },leg,'stride')
      }else leg()
      if(opts.grip){
       // Two links meet a moving handle in metres. Solve in the worker's
       // coordinate frame so that both elbows stay bent on the return.
       const X=a*.0317*s,Y=.203*s
       const pose=(m,t,j,h,lower)=>{
        const q=opts.grip(t,h),z=q.z/6.45,y=q.y/6.55-Y
        const length=Math.max(.001,Math.hypot(y,z))
        const bend=Math.sqrt(Math.max(0,(.0529*s)**2-length*length*.25))
        const ey=.5*y-z*bend/length,ez=.5*z+y*bend/length
        const dy=lower?y-ey:ey,dz=lower?z-ez:ez
        return m.makeRotationX(Math.atan2(dz,dy)).scale(V(1,Math.hypot(dy,dz),1))
          .setPosition(X,Y+(lower?ey:0),lower?ez:0)
       }
       for(const lower of [false,true])motion((m,t,j,h)=>pose(m,t,j,h,lower),()=>{
        staff.dress(add,lower?skin:coat,0,.5,0,(lower?.014:.022)*s,1.08,.018*s,0,0,0,staff.sleeveMesh)
        if(lower)body(skin,0,1/s,0,.014,.235,.013)
        else body(coat,0,.95/s,0,.021,.29,.02)
       },lower?'grip':'elbow')
       continue
      }
      const arm=()=>{
       const lift=opts.reach?0:carry?1.22:gesture&&a===1?.98:work?.68:.27
       const xx=a*.0317,yy=.203-drop,dy=Math.cos(lift),dz=Math.sin(lift)
       dress(coat,xx,yy-.046*dy,.046*dz,.021,.113,.024,-lift,0,a*.057,staff.sleeveMesh)
       body(skin,xx,yy-.099*dy,.099*dz,.013,.026,.015,-lift,0,0)
      }
       if(opts.reach||gesture&&a===1||opts.greet&&a===1)motion((m,t,j,h,away,entry=0)=>{
        const wave=opts.greet&&a===1?entry*(.83+.21*Math.sin(t*7)):0
        const phi=(opts.reach?opts.reach(t,a):gesture?gesture(t):0)+wave,v=(.203-drop)*s
        return m.makeRotationX(-phi).setPosition(0,v*(1-Math.cos(phi)),v*Math.sin(phi))
       },arm,'gesture')
      else arm()
     }
     dress(coat,0,.169-drop,0,.061,.106,.039)
     body(skin,0,.219-drop,0,.019,.036,.019)
     body(apron||coat,0,.217-drop,0,.029,.012,.027)
     if(skirt)body(trousers,0,.114-drop,0,.064,.049,.045)
     if(apron)body(apron,0,.151-drop,.017,.052,.102,.009)
     if(bag){
      dress(bag,0,.17-drop,-.029,.023,.031,.012,0,0,0,staff.satchel)
      dress('#dc9657',0,.161-drop,-.041,.018,.012,.004,0,0,0,staff.satchel)
     }
     const head=()=>{
      staff.features(add,0,(.242-drop)*s,.003*s,skin,hair,s,hairdo,hat||opts.toque)
      if(opts.toque){
       body(cream,0,.263-drop,0,.042,.019,.043)
       for(const n of [-1,0,1])body(chalk,n*.011,.278-drop,0,.024,n?.024:.032,.042,0,0,n*-.234)
      }else if(hat){
       body(hat,0,.26-drop,-.001,.02,.011,.022,0,0,0,staff.bead)
       body(hat,0,.254-drop,.019,.017,.00145,.012,.123,0,0,staff.bead)
      }
     }
      if(opts.look||opts.greet||opts.nod)motion((m,t,j,h,away,entry=0)=>{
       const follow=opts.greet?entry:0
       const tilt=(opts.nod?.(t)||0)*(1-follow)+.17*follow*Math.sin(t*5.1)
       const yaw=(opts.look?.(t,j)||0)*(1-follow)+(opts.greet||0)*follow
       m.makeRotationY(yaw)
       if(!tilt)return m
       const y=(.223-drop)*s,off=y*Math.sin(tilt)
       return m.multiply(nod.makeRotationX(tilt)).setPosition(-off*Math.sin(yaw),y*(1-Math.cos(tilt)),-off*Math.cos(yaw))
      },head,'look')
     else head()
      if(carry){
       const pages=()=>{
        body(carry,0,.148-drop,.083,.081,.053,.027,-.34)
        for(const side of [-1,1])body(cream,.018*side,.156-drop,.091,.037,.034,.028,-.34,side*.21)
       }
       if(seated)motion((m,t)=>{
        const a=(t+u*1.7)%12,b=smooth(2,3,a)-smooth(7,8,a)
        return m.makeTranslation(0,.016*b,.006*b)
       },pages,'book')
       else pages()
      }
    },6.45*d.metric.mx,6.55*d.metric.my)
   }
   function bike(x,y,z,angle,tint){
    place(x,y,z,angle,()=>{
     for(const side of [-1,1]){
      add(ink,shopTyre,side*.111,.067,0,.064,.064,.067)
      disc('#bdc6c5',side*.111,.067,0,.014,.024)
      for(let j=0;j<3;j++)box('#8d9390',side*.111,.067,0,.114,.004,.004,0,0,pi*j/3)
     }
     for(const [x1,y1,x2,y2] of [[-.11,.067,-.037,.15],[-.11,.067,0,.065],[0,.065,-.047,.167],
       [0,.065,.081,.145],[-.041,.144,.079,.156],[.111,.067,.064,.193]])beam(tint,x1,y1,0,x2,y2,0,.012)
     box(ink,-.046,.17,0,.059,.014,.036)
     box(ink,.064,.194,0,.015,.013,.104)
     shade(0,.004,0,.405,.105)
    },5.14*d.metric.mx,5.14*d.metric.my)
   }
   function bunting(x,y,z,w,n=7,drop=.048){
    for(let j=0;j<n;j++){
     const u=j/n,v=(j+1)/n,dy=t=>y-4*drop*t*(1-t)
     beam('#755a41',x+w*u,dy(u),z,x+w*v,dy(v),z,.005)
     add(['#da4c36','#ffc344','#45a79d','#7d78ac'][j%4],cone,x+w*(u+v)/2,dy((u+v)/2)-.034,z,.045,.074,.011,pi)
    }
   }
   function flag(x,y,z,col,w=.223){
    const n=5
    for(let j=0;j<n;j++){
     const z0=j*.43
     motion((m,t)=>m.makeRotationY(.34*Math.sin(t*2.6-z0)).setPosition(x+w*(j+.5)/n,y,z+.027*Math.sin(t*2.6-z0)),
      ()=>box(j===1?cream:col,0,0,0,w/n+.011,.109,.009),'flag')
    }
   }
   function condenser(x,y,z,w=.21){
    panel(chalk,x,y,z,w,w*.59,.084)
    disc('#3e535a',x-.09*w,y,z+.043,w*.223,.014)
    for(let j=0;j<4;j++)box('#839796',x-.09*w,y+w*(j-1.5)*.081,z+.051,w*.363,.006,.006)
    for(let j=0;j<3;j++)box('#839796',x+w*.226,y+w*(j-1)*.088,z+.045,w*.166,.009,.01)
   }
   function drain(x,top,z,c,base=.09){
    tube(c,x,(top+base)*.5,z,.016,top-base)
    for(const f of [.06,.59,.92])tube(ink,x,base+f*(top-base),z,.020,.019)
    box(c,x,base,z+.017,.031,.033,.063)
   }
   function canopy(x,y,z,w,length,a,b,phase=.64,period=29){
    // Roll out for the working day. Retract under the cassette at closing.
    const reach=(t,h)=>{
     if(h!=null&&(h<6||h>21))return .073
     const f=(t/period+phase)%1
     return .46+.54*(smooth(.04,.116,f)-smooth(.63,.78,f))
    }
    const n=7
    motion((m,t,j,h)=>{
     const f=reach(t,h)
     return m.makeScale(1,f,f).setPosition(x,y,z)
    },()=>{
     for(let j=0;j<n;j++)box(j%2?b:a,((j+.5)/n-.5)*w,-length*.137,length*.48,w/n,.021,length,.277)
    },'awning')
    motion((m,t,j,h)=>{
     const f=reach(t,h)
     return m.makeTranslation(x,y-f*length*.274,z+f*length*.951)
    },()=>{
     for(let j=0;j<n;j++)box(j%2?b:a,((j+.5)/n-.5)*w,-.018,0,w/n,.042,.023)
     box(ink,0,-.048,0,w+.014,.012,.018)
    },'valance')
    box(wood,x,y,z-.004,w+.055,.049,.068)
   }
   function sliding(x,y,z,w,h,c=ink,glass=true){
    StreetEntry.sliding(d,x,y,z,w,h,c,glass)
   }
   return Object.assign(d,{person,sliding,bike,bunting,flag,condenser,drain,canopy,hours:(...a)=>hours(d,...a),u,tau})
 }
 const nod=new T.Matrix4()
 function culture(k,draw){
  DistrictPlans.enrich(k,d=>{
   const {features:{h}}=d
   return draw(Object.assign(crew(d),{h}))||h
  })
 }
 return {culture,crew}
})()
