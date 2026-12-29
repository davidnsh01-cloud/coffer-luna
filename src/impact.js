// Collision frame: metres are converted at the physics boundary. In the car
// frame +X points left, +Z points forward. The normal points INTO the obstacle.
const CarImpact=(()=>{
 const abs=Math.abs,min=Math.min,max=Math.max,clamp=(v,r)=>max(-r,min(r,v))
 function hull(form){
  const w=form.w*.5,l=form.l*.5,range=Math.hypot(w,l)
  function hit(x,z,nx,nz,depth,width){
   return {x:clamp(x/w,1),z:clamp(z/l,1),nx,nz,depth,width:min(1,width/(2*w))}
  }
  // A circle against a rectangle, or the closest point in the local metric
  // of a fallen trunk/oblong boulder. A side swipe belongs to the door, even
  // between the old axle probes. The normal at a rounded edge is continuous.
  function round(o,x,z,s,c){
   const r=o.pole?(o.radius??.009):o.r
   const dx=o.x-x,dz=o.z-z
   if(dx*dx+dz*dz>=(r+range)**2)return
   const a=dx*c-dz*s,b=dx*s+dz*c
   let u=clamp(a,w),v=clamp(b,l)
   if(u===a&&v===b){
    const side=w-abs(a)<l-abs(b),q=Math.sign(side?a:b)||1
    return hit(side?w*q:a,side?b:l*q,side?q:0,side?0:q,r+min(w-abs(a),l-abs(b)),r)
   }
   let xx=1,xz=0,zz=1
   if(o.short>0){
    const cs=o.cs*c+o.sn*s,sn=o.sn*c-o.cs*s,k=(r/o.short)**2-1
    xx+=sn*sn*k;xz=cs*sn*k;zz+=cs*cs*k
    // Minimise on each candidate edge. The unrestricted minimum (the
    // obstacle centre) is already known to be outside the car.
    let best=Infinity
    for(let j=0;j<4;j++){
     const p=j===0?w:-w,q=j===2?l:-l
     const i=j<2?p:clamp(a-xz*(q-b)/xx,w)
     const t=j<2?clamp(b-xz*(p-a)/zz,l):q
     const d=xx*(i-a)**2+2*xz*(i-a)*(t-b)+zz*(t-b)**2
     if(d<best){u=i;v=t;best=d}
    }
   }
   const fx=(a-u)*xx+(b-v)*xz,fz=(b-v)*zz+(a-u)*xz
   const sq=fx*(a-u)+fz*(b-v)
   if(sq>=r*r)return
   const len=Math.hypot(fx,fz)||1
   return hit(u,v,fx/len,fz/len,(r-Math.sqrt(sq))*Math.sqrt(sq)/len,r)
  }
  // Separating axes of the vehicle and the oriented building, car or wall.
  // Project the two facing features on the contact tangent and clip them.
  // Parallel faces use the midpoint of their common segment. At an angle
  // the segment collapses to the actual corner that touches first.
  function box(o,x,z,s,c){
   const dx=o.x-x,dz=o.z-z
   if(dx*dx+dz*dz>(range+o.r)**2)return
   const a=dx*c-dz*s,b=dx*s+dz*c
   const u=o.uz*c+o.ux*s,v=o.uz*s-o.ux*c,cu=abs(u),cv=abs(v)
   const px=w+cu*o.w+cv*o.h-abs(a)
   if(px<=0)return
   const pz=l+cv*o.w+cu*o.h-abs(b)
   if(pz<=0)return
   const t=a*u+b*v,y=b*u-a*v
   const pu=o.w+cu*w+cv*l-abs(t),pv=o.h+cv*w+cu*l-abs(y)
   const depth=min(px,pz,pu,pv)
   if(depth<=0)return
   let nx,nz
   if(depth===px){nx=Math.sign(a)||1;nz=0}
   else if(depth===pz){nx=0;nz=Math.sign(b)||1}
   else if(depth===pu){const q=Math.sign(t)||1;nx=q*u;nz=q*v}
   else{const q=Math.sign(y)||1;nx=-q*v;nz=q*u}
   const an=nx*u+nz*v,bn=nz*u-nx*v
   // A few millimetres of compliance avoid a sudden jump from the centre
   // to a corner caused by round-off in nearly parallel walls.
   const sign=(n,r)=>abs(n)*r<.001?0:Math.sign(n)
   const ax=sign(nx,w),az=sign(nz,l),bu=sign(an,o.w),bv=sign(bn,o.h)
   const base=-nz*ax*w+nx*az*l,edge=-nz*a+nx*b+bn*bu*o.w-an*bv*o.h
   const ha=(!ax?abs(nz)*w:0)+(!az?abs(nx)*l:0)
   const hb=(!bu?abs(bn)*o.w:0)+(!bv?abs(an)*o.h:0)
   const lo=max(base-ha,edge-hb),hi=min(base+ha,edge+hb)
   const mid=base+clamp((lo+hi)*.5-base,ha),n=abs(nx)*w+abs(nz)*l
   return hit(nx*n-nz*mid,nz*n+nx*mid,nx,nz,depth,max(0,hi-lo))
  }
  // Never trap a driver if a moving body or streamed prop entered the car.
  // An outward increment is legal, but cannot cross the obstacle.
  function contact(o,x,z,s,c,old){
   const test=!o.short&&o.ux!=null&&o.w!=null&&o.h!=null?box:round
   const h=test(o,x,z,s,c)
   if(!h)return
   if(old){
    const prev=test(o,old.x,old.z,Math.sin(old.yaw),Math.cos(old.yaw))
    if(prev&&prev.depth>=h.depth-1e-9)return
   }
   h.vx=o.vx||0;h.vz=o.vz||0;h.person=!!o.person
   return h
  }
  return contact
 }
 function event(hit,form,metres,yaw,forward,side,omega){
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  const x=hit.x*form.w*metres*.5,z=hit.z*form.l*metres*.5
  const vx=side+omega*z-(hit.vx*cs-hit.vz*sn)*metres
  const vz=forward-omega*x-(hit.vx*sn+hit.vz*cs)*metres
  const closing=max(0,vx*hit.nx+vz*hit.nz)
  // The normal component does work on the panel. A glancing blow sheds
  // most energy tangentially. An offset impulse also spins the vehicle.
  const arm=z*hit.nx-x*hit.nz,inertia=(form.w**2+form.l**2)*metres**2/12
  const effective=closing/Math.sqrt(1+arm*arm/inertia)
  const reverse=forward<0,own=Math.hypot(forward,side)
  const km=min(reverse?23:141,Math.round(min(effective,own*1.36)*3.6))
  const q=n=>Math.round(n*1000)||0
  return {km:reverse?-km:km,x:q(hit.x),z:q(hit.z),nx:q(hit.nx),nz:q(hit.nz),width:q(hit.width)}
 }
 // Collision response of the player's body in its own moving frame (SI).
 // Traffic is kinematic. Its speed affects crushing, but cannot launch,
 // tow or turn a parked car. A broadside glance carries on down the wall.
 function slide(hit,form,metres,inertia,forward,side,omega){
  const {nx,nz}=hit
  const along=forward*nx-side*nz,normal=side*nx+forward*nz
  const arm=(hit.z*form.l*nx-hit.x*form.w*nz)*metres*.5
  const closing=max(0,normal+omega*arm)
  const speed=Math.hypot(side,forward)
  if(speed<.38||abs(nz)>.8||!along)return null
  // Inelastic normal impulse at the point of contact. The tyre contact
  // patch damps spin. Shed some tangential motion to sliding friction,
  // increasing the loss as an oblique hit approaches a head-on crash.
  const impulse=closing/(1+arm*arm/inertia)
  const keep=1-smooth((abs(nz)-.46)/.34)
  const tangent=Math.sign(along)*max(0,abs(along)-.19*impulse)*keep
  // At road speeds the tyres resist a rapid change of yaw. Cap the
  // angular impulse rather than adding extra lateral kinetic energy.
  const spin=clamp(omega-.52*min(1,(16/speed)**1.48)*impulse*arm/inertia,1.78)*keep
  const out=min(0,normal,-spin*arm)-min(.48,.105*impulse)
  // No energy may be gained from repeated projections or the other car.
  const work=Math.hypot(tangent,out)
  const k=min(1,speed/(work||1),Math.sqrt((speed*speed+inertia*omega*omega)/(work*work+inertia*spin*spin||1)))
  const v=(tangent*nx+out*nz)*k
  if(abs(v)<.32||v*forward<=0)return null
  return {forward:v,side:(out*nx-tangent*nz)*k,omega:spin*k}
 }
 // A permanent displacement field in metres, sampled by every exterior
 // panel including trim and lights. The passenger cell and wheel anchors
 // stay rigid. Sample only on a new damage revision or a change of paint.
 const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t))
 function field(form,metres,hits){
  const sx=form.cross*metres,sz=form.body*metres
  const zones=hits.map(h=>{
   const nx=h.nx*.001,nz=h.nz*.001
   const f=Math.sqrt(h.loss/h.full),speed=abs(h.km)
   const level=min(1,(speed-9)/105),force=f*level
   const span=.285+.68*Math.sqrt(level)
   return {nx,nz,x:.1075*sx*h.x*.001,z:.228*sz*h.z*.001,
    pad:.00076*h.width,span,range:.39+.8*Math.sqrt(level),
    force,depth:f*(1-Math.exp(-(speed-10)*.014))*(1-.19*h.width*.001)}
  })
  return function bend(x,y,z,p){
   if(y<.013||y>.136||abs(x)<.066&&abs(z)<.098)return false
   const upper=smooth((y-.067)/.036)
   const door=smooth((abs(x)-.066)/.038)*smooth((.115-y)/.019)
   const end=smooth((abs(z)-.098)/.087)*smooth((.136-y)/.019)
   const shell=max(door,end)
   if(!shell)return false
   let dx=0,dy=0,dz=0,wear=0
   for(const h of zones){
    const u=x*sx-h.x,v=z*sz-h.z
    const across=u*h.nz-v*h.nx,into=-u*h.nx-v*h.nz
    const q=max(0,abs(across)-h.pad)/h.span
    const r=abs(into)/h.range
    if(q>=1||r>=1)continue
    // Most of a wall bears on a broad, flat section. A post presses
    // deeper into a narrow strip. Creases are continuous across seams.
    const edge=smooth(1-q),compression=smooth(1-r)
    const k=edge*compression*h.depth*shell
    if(k<=.00001)continue
    // A primary V-fold sits behind the impact, then a weaker return
    // crease. Vary the shoulders with the contact, without periodic
    // ripples in straight trim or along the whole of a broad bumper.
    const a=across+.13*into+.08*h.x,flank=abs(a)
    const peak=.13+.26*h.depth+.09*flank-.07*a
    const ridge=max(0,1-abs(into-peak)/.19)
    const seam=max(0,1-abs(flank-.19*into-.116)/.17)
    const buckle=ridge*(.77+.23*seam)-.26*max(0,1-abs(into-peak-.21)/.11)
    const push=k*(.985+.068*buckle+.051*seam)
    dx-=h.nx*push*.209
    dz-=h.nz*push*(z>0?.73:.53)
    dy+=k*(upper*(.061+.409*buckle)*end-.045+.052*seam-.067*flank)
    dx+=h.nz*across*k*(.063+.053*ridge)
    dz-=h.nx*across*k*.045
    wear=max(wear,k*(.53+.68*seam+.41*ridge)*(.72+.52*h.force))
   }
   if(!wear)return false
   // Repeated blows cannot push a panel into the seats or the ground.
   p.x=clamp(dx/sx,.029)
   const shoulder=smooth((abs(x)-.071)/.034)*smooth((.102-y)/.028)
   p.z=clamp(dz/sz,min(.080-.035*shoulder,max(.008,abs(z)-.103)))
   p.y=max(.02-y,clamp(dy/sx,.033))
   p.rub=min(1,wear)
   return true
  }
 }
 return {hull,event,slide,field}
})()
if(typeof module!=='undefined')module.exports=CarImpact
