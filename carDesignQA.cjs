// Design review only. Run node carDesignQA.cjs <existing output directory>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1100,height:740}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async()=>{
 activate(byId.get(10026));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')})
 await page.waitForFunction(()=>current()?.fleet)
 for(const name of ['A','B','C']){
 const data=await page.evaluate(name=>{
 const d=current(),ctl=[...new Set(d.controls.values())].find(c=>c.heads.length===4&&c.heads.every(h=>h.len>1.8))
 const h=ctl.heads.slice().sort((a,b)=>a.dir.x+a.dir.z-b.dir.x-b.dir.z)[0],dir=h.dir
 const pos=ctl.v.clone().addScaledVector(dir,h.stop-.68).addScaledVector(V(dir.z,0,-dir.x),h.h*.5)
 if(d.concept)d.root.remove(d.concept)
 const model=d.concept=group(d.root,...surface(pos,.052).toArray())
 model.rotation.y=Math.atan2(-dir.x,-dir.z)
 const compact=name==='A',suv=name==='C',sedan=name==='B'
 const paint=compact?'#ee6241':suv?'#2a918b':'#5488cb',trim='#202c3b',rim='#cbd3d9',tire='#171e2b'
 const W=suv?.071:.067,L=compact?.123:suv?.145:.15,r=suv?.031:.026,H=suv?.084:compact?.074:.063
 function box(c,x,y,z,w,h,l){return shape(model,c,x,y,z,w,h,l)}
 // Chamfered cross-sections, increasing height.
 function loft(c,rows){
 const verts=[],faces=[]
 for(const [y,w,back,front,d] of rows){
 const ring=[[-w+d,back],[w-d,back],[w,back+d],[w,front-d],[w-d,front],[-w+d,front],[-w,front-d],[-w,back+d]]
 for(const [x,z] of ring)verts.push(x,y,z)
 }
 for(let i=8;i<verts.length/3;i++){
 const j=i%8===7?i-7:i+1
 faces.push(i-8,i,j,j,j-8,i-8)
 }
 const k=verts.length/3-8
 for(let i=1;i<7;i++)faces.push(k,k+i+1,k+i)
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(faces);geom.computeVertexNormals()
 const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.55,side:T.DoubleSide}))
 mesh.castShadow=true;mesh.receiveShadow=false;model.add(mesh)
 }
 loft(trim,[[.016,W-.008,-L+.008,L-.008,.018],[.032,W,-L,L,.014]])
 loft(paint,[[.03,W,-L,L,.015],[H-.014,W+.001,-L,L,.014],[H,W-.005,-L+.006,L-.009,.021]])
 const roof=H+(sedan?.042:.052),rear=compact?-L+.012:suv?-L+.014:-.109,front=sedan?.088:.078
 const rb=rear+(sedan?.044:.016),rf=front-(compact?.031:suv?.033:.048)
 loft('#233c54',[[H,W-.006,rear,front,.015],[roof,W-.016,rb,rf,.014]])
 loft(compact?'#fff1c8':suv?trim:paint,[[roof-.003,W-.013,rb-.004,rf+.005,.013],[roof+.005,W-.017,rb-.004,rf+.004,.014],[roof+.009,W-.024,rb+.003,rf-.005,.014]])
 for(const s of [-1,1]){
 box(trim,s*(W-.005),H+.001,(front+rear)/2,.004,.004,front-rear-.023)
 const pillar=box(trim,s*(W-.0105),(H+roof)/2,-.019,.005,roof-H,.009);pillar.rotation.z=s*.19
 box(trim,s*(W+.001),.033,0,.004,.008,L*1.12)
 box(rim,s*W,H-.012,-.006,.004,.004,.019)
 box(trim,s*(W+.003),H+.003,.051,.018,.01,.014)
 box(paint,s*(W+.005),H+.007,.052,.016,.006,.014)
 if(suv)box(rim,s*.04,roof+.012,-.026,.006,.005,.125)
 for(const e of [-1,1]){
 const z=e*L*.625
 for(const [x,rad,depth,c] of [[W-.004,r,.021,tire],[W+.007,r*.64,.003,rim],[W+.009,r*.41,.003,trim],[W+.011,r*.19,.003,rim]]){
 const wheel=shape(model,c,s*x,r,z,rad,depth,rad,cyl);wheel.rotation.z=Math.PI/2
 }
 for(let j=0;j<5;j++){
 const t=j*Math.PI*.4
 box(rim,s*(W+.011),r+Math.cos(t)*r*.35,z+Math.sin(t)*r*.35,.002,.013,.003).rotation.x=t
 }
 }
 box('#fa3729',s*.043,H-.019,-L,.024,.016,.004)
 if(compact){
 for(const [z,rad,c] of [[L,.015,trim],[L+.003,.011,'#fff1be']])shape(model,c,s*.041,H-.019,z,rad,.005,rad,cyl).rotation.x=Math.PI/2
 }else{
 box(trim,s*.041,H-.016,L-.001,.035,.017,.007)
 box('#fff7d9',s*.041,H-.013,L+.003,.032,.006,.002)
 box('#fff7d9',s*.055,H-.018,L+.003,.004,.012,.002)
 }
 }
 box(trim,0,H-.021,L,.044,suv?.026:.012,.005)
 if(suv)for(let i=-2;i<=2;i++)box(rim,i*.008,H-.021,L+.003,.002,.018,.002)
 box('#efeee2',0,.031,L+.002,.031,.009,.003)
 box(rim,0,.022,L-.001,.088,.004,.005)
 center.copy(globalPoint(currentCell,pos));bearing=-.48;zoom=goal=25400;directorTilt=.13;sun.shadow.bias=-.00009;directorAnchor=surface(pos,.112).applyMatrix4(d.root.matrix)
 d.born=d.bldBorn=0
 for(let i=0;i<3;i++){dirty=true;renderer.shadowMap.needsUpdate=true;frame(previous+22)}
 return cv.toDataURL()
 },name)
 fs.writeFileSync(process.argv[2]+'/SELENE-car-'+name+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 }finally{await browser.close()}
})()
