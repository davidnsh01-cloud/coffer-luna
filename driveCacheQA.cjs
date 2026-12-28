// Stress only the boundaries, including a U-turn and return via reclaimed
// cities. The car is placed before each exit, then driven across with W.
// Buffer totals count unique typed arrays, not total device memory.
const run=require('./transitHarness.cjs')
const [mode='mobile',legs='10',game='Selene.html']=process.argv.slice(2)
const mobile=mode==='mobile',city=148050
if(!['desktop','mobile'].includes(mode)||!Number.isInteger(+legs)||+legs<4||+legs>15)throw Error('Use mobile or desktop plus 4 to 15 gates')
run(async({page,init})=>{
 await init(+city,true,13)
 await page.evaluate(()=>{
  auto=false;document.body.classList.remove('filming')
  StreetPlay.open();tickCity(3,54)
  const l=StreetPlay.state,home=l.d.c
  window.roadUsage=()=>{
   const seen=new Set()
   let bytes=0,objects=0,dormant=0,count=0,active=0,gardens=0
   function size(a){
    const b=a?.array?.buffer||a?.data?.array?.buffer
    if(b&&!seen.has(b)){bytes+=b.byteLength;seen.add(b)}
   }
   for(const tile of cache.values()){
    if(tile.root.visible)active++
    if(tile.gardens)gardens++
    const prior=bytes
    tile.root.traverse(m=>{
     objects++
     if(!m.geometry)return
     count++
     for(const a of Object.values(m.geometry.attributes))size(a)
     size(m.geometry.index);size(m.instanceMatrix);size(m.instanceColor)
    })
    if(!tile.root.visible)dormant+=bytes-prior
   }
   return {tiles:cache.size,active,gardens,objects,count,mb:Math.round(bytes/1e5)/10,hidden:Math.round(dormant/1e5)/10,
    used:Math.round((performance.memory?.usedJSHeapSize||0)/1e6),buffers:renderer.info.memory.geometries,textures:renderer.info.memory.textures,shaders:renderer.info.programs.length}
  }
  window.passGate=(path,back)=>{
   const from=l.d,source=from.c
   if(!l.ready||l.id!==source.id)throw Error('Missing start')
   const exits=from.exits.map((road,j)=>({road,n:source.near[j]})).filter(({road,n})=>road?.length>1&&!road.shortcut&&n.r>=0)
   const pick=back?exits.find(({n})=>n.id===path.at(-2)):exits.filter(({n})=>!path.includes(n.id)).sort((a,b)=>a.n.v.dot(home.v)-b.n.v.dot(home.v))[0]
   if(!pick){if(back)throw Error('No return '+path.at(-2));return null}
   const dir=pick.road.at(-1).clone().sub(pick.road.at(-2))
   const gap=Math.min(.72,.67*dir.length())
   dir.normalize()
   const g=pick.road.at(-1).clone().addScaledVector(dir,-gap)
   const car={x:g.x-dir.z*.12,z:g.z+dir.x*.12,yaw:Math.atan2(dir.x,dir.z)}
   Object.assign(l,{car,driving:true,speed:.96,chase:false,boom:null,rearYaw:null,glance:0,seatPitch:0,carry:0,steer:0,prior:null})
   l.chassis=DrivePhysics.create(l.district,car)
   const t=performance.now(),gl=renderer.getContext()
   let past=0,dtMax=0,seam=0,old,least=1
   for(let frameId=0;frameId<38&&past<5;frameId++){
    rate=0
    const ct=performance.now()
    frame(previous+55)
    dtMax=Math.max(dtMax,performance.now()-ct)
    const d=l.d,to=cache.get(pick.n.id),eye=StreetPlay.localEye()
    if(!l.ready||!eye||!l.driving||l.chassis.hit||!d.root.visible||!from.root.visible||
     !to?.root.visible||!to?.pavement.visible||!to.pavement.geometry.drawRange.count||!from.pavement.geometry.drawRange.count||!to.gardens?.visible||!from.gardens?.visible||
     to.pavement.material.opacity!==1||from.pavement.material.opacity!==1||!to.woodsGroup?.visible||gl.getError()||gl.isContextLost())
     throw Error('Lost '+source.id+'->'+pick.n.id+' frame '+frameId+' '+JSON.stringify([l.id,l.chassis.hit,!!eye,from.root.visible,to?.root.visible,to?.gardens?.visible,from.gardens?.visible,to?.woodsGroup?.visible,gl.isContextLost()]))
    const heading=eye.getWorldDirection(V())
    if(old)least=Math.min(least,old.dot(heading))
    old=heading
    if(d.c===pick.n){
     if(!past)seam=performance.now()-ct
     past++
    }else if(past)throw Error('Bounced')
   }
   if(past<5||least<.997)throw Error('Failed to advance '+source.id+'->'+pick.n.id+' '+least)
   return {from:source.id,to:pick.n.id,back,load:Math.round(dtMax),time:Math.round(performance.now()-t),seam:Math.round(seam),least,...window.roadUsage()}
  }
 })
 const seq=[+city],hist=[]
 await page.keyboard.down('KeyW')
 for(let round=0;round<2;round++){
  for(let i=0;i<+legs;i++){
   if(round&&seq.length===1)break
   const v=await page.evaluate(([seq,back])=>passGate(seq,back),[seq,Boolean(round)])
   if(!v)throw Error('No onward connection')
   hist.push(v)
   if(round)seq.pop();else seq.push(v.to)
   console.log([hist.length,v.to,v.tiles,v.active,v.mb,v.hidden,v.used,v.load,v.seam].join(' '))
  }
 }
 await page.keyboard.up('KeyW')
 if(seq.length!==1||hist.length!==2*legs||hist.at(-1).to!==+city)throw Error('Short chain '+hist.length)
 const peak=Math.max(...hist.map(s=>s.tiles))
 // The streaming task can finish one more neighbour after trimming.
 if(peak>(mobile?9:15))throw Error('Excess resident districts '+peak)
 const ended=await page.evaluate(()=>{
  StreetPlay.close();tickCity(3,42)
  return !StreetPlay.eye()&&currentCell.id===id&&!renderer.getContext().getError()
 })
 if(!ended)throw Error('Did not restore map')
 console.log({crossings:hist.length,peak,mb:Math.max(...hist.map(s=>s.mb)),hidden:Math.max(...hist.map(s=>s.hidden))})
},{game,mobile,width:mobile?390:1024,height:mobile?844:576}).catch(e=>{console.error(e);process.exitCode=1})