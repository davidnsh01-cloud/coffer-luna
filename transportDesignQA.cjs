// Design review only. Run node carDesignQA.cjs <existing output directory>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1536,height:550}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async()=>{
 activate(byId.get(10026));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')})
 await page.waitForFunction(()=>current()?.fleet)
 for(const kind of ['taxi','truck','bus','service']){
 const data=await page.evaluate(kind=>{
 const d=current(),ctl=[...new Set(d.controls.values())].find(c=>c.heads.length===4&&c.heads.every(h=>h.len>1.8))
 const h=ctl.heads.slice().sort((a,b)=>a.dir.x+a.dir.z-b.dir.x-b.dir.z)[0],dir=h.dir
 const pos=ctl.v.clone()
 center.copy(globalPoint(currentCell,pos));bearing=-.56;zoom=goal=kind==='taxi'?21800:kind==='bus'?15700:17500
 directorTilt=-.09;sun.shadow.bias=-.00009;directorAnchor=surface(pos,.13).applyMatrix4(d.root.matrix)
 d.born=d.bldBorn=0
 dirty=true;frame(previous+22)
 const lateral=right.clone().transformDirection(d.root.matrix.clone().invert())
 if(d.concept)d.root.remove(d.concept)
 const yard=d.concept=group(d.root)
 for(const i of [0,1,2]){
 const at=pos.clone().addScaledVector(lateral,(i-1)*(kind==='taxi'?.39:kind==='bus'?.535:.49))
 const model=group(yard,...surface(at,.054).toArray())
 model.rotation.y=Math.atan2(-dir.x,-dir.z)-.23
 const ink='#192b40',glass='#24445d',steel='#96a9b5',white='#fff4dd',cream='#fff0bb',red='#d43636',gold='#ffb92c'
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

 function shell(c,x,y,z,w,h,l,r=.012){
 const root=loft(c,[[y-h/2,w/2,z-l/2,z+l/2,r],[y+h/2-.006,w/2,z-l/2,z+l/2,r],[y+h/2,w/2-.005,z-l/2+.005,z+l/2-.005,r]])
 model.children.at(-1).position.x=x
 }
 function wheels(w,r,axles){
 for(const s of [-1,1])for(const z of axles){
 for(const [x,rad,len,c] of [[w-.006,r,.024,'#141c2b'],[w+.007,r*.64,.003,steel],[w+.009,r*.41,.004,ink],[w+.012,r*.22,.004,white]])
 shape(model,c,x*s,r,z,rad,len,rad,cyl).rotation.z=Math.PI/2
 for(let j=0;j<5;j++){
 const t=j*Math.PI*.4
 box(steel,s*(w+.012),r+Math.cos(t)*r*.33,z+Math.sin(t)*r*.33,.002,.013,.003).rotation.x=t
 }
 }}
 function face(w,l,y,m,round=false){
 box(ink,0,y-.018,l,.93*w,.025,.005)
 for(let j=-1;j<2;j++)box(steel,0,y-.018+j*.006,l+.003,.75*w,.002,.002)
 box(steel,0,.026,l,.15,.008,.01);box(white,0,.031,l+.006,.032,.009,.002)
 for(const s of [-1,1]){
 if(round)shape(model,cream,s*w*.68,y-.013,l,.013,.005,.013,cyl).rotation.x=Math.PI/2
 else{box(ink,s*w*.71,y-.014,l,.031,.018,.006);box(cream,s*w*.71,y-.011,l+.004,.026,.008,.003)}
 box(gold,s*w*.81,y-.024,l+.004,.009,.005,.003)
 box(ink,s*(w+.006),m,l-.045,.015,.022,.012)
 box(steel,s*(w+.006),m,l-.052,.012,.017,.002)
 }}
 function lightbar(y,z){
 box(ink,0,y,z,.119,.006,.026)
 for(const s of [-1,1])box(s<0?'#197eff':'#ff343c',s*.037,y+.009,z,.043,.013,.022)
 box(white,0,y+.009,z,.029,.012,.021)
 }
 if(kind==='taxi'){
 const name='ABC'[i]
  const compact=name==='A',suv=name==='C',sedan=name==='B'
 const paint=[gold,'#f9f7ec','#124754'][i],trim='#202c3b',rim='#cbd3d9',tire='#171e2b'
 const W=suv?.071:.067,L=compact?.123:suv?.145:.15,r=suv?.031:.026,H=suv?.084:compact?.074:.063
 loft(trim,[[.016,W-.008,-L+.008,L-.008,.018],[.032,W,-L,L,.014]])
 loft(paint,[[.03,W,-L,L,.015],[H-.014,W+.001,-L,L,.014],[H,W-.005,-L+.006,L-.009,.021]])
 const roof=H+(sedan?.042:.052),rear=compact?-L+.012:suv?-L+.014:-.109,front=sedan?.088:.078
 const rb=rear+(sedan?.044:.016),rf=front-(compact?.031:suv?.033:.048)
 loft('#233c54',[[H,W-.006,rear,front,.015],[roof,W-.016,rb,rf,.014]])
 loft([ink,gold,'#e4d7b1'][i],[[roof-.003,W-.013,rb-.004,rf+.005,.013],[roof+.005,W-.017,rb-.004,rf+.004,.014],[roof+.009,W-.024,rb+.003,rf-.005,.014]])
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

 for(const s of [-1,1]){
 box(i===1?gold:ink,s*(W+.001),H-.024,0,.003,.014,.134)
 for(let n=0;n<10;n++)box(i===1?ink:gold,s*(W+.003),H-.024+(n%2?.0035:-.0035),n*.012-.054,.002,.007,.012)
 }
 box(ink,0,roof+.013,-.012,.075,.007,.034)
 box(gold,0,roof+.025,-.012,.066,.019,.027)
 for(let k=-2;k<=2;k++)box(ink,k*.011,roof+.025,.002,.006,.009,.002)
 }else if(kind==='bus'){
 const l=[.225,.249,.192][i],w=.094,c=['#139e91','#ec673f','#3863bd'][i],top=[.191,.206,.177][i]
 shell(ink,0,.041,0,.18,.036,l*2)
 shell(c,0,.072,0,w*2,.073,l*2,.018)
 shell(glass,0,(top+.095)/2,0,.185,top-.095,l*2-.005,.017)
 shell(white,0,top+.005,0,.188,.021,l*2,.019)
 for(const s of [-1,1]){
 box(white,s*w,.089,0,.004,.009,2*l-.032)
 const count=[6,7,5][i]
 for(let j=1;j<count;j++)box(ink,s*.092,(top+.095)/2,-l+2*l*j/count,.006,top-.094,.008)
 for(const z of [l-.061,-.044]){
 box(ink,s*.095,.108,z,.005,.143,.055)
 for(const t of [-1,1])box('#36546a',s*.098,.117,z+t*.013,.002,.103,.02)
 }
 }
 box(ink,0,top-.018,l,.144,.029,.006)
 for(let j=0;j<8;j++)box('#ffbc4c',-.047+j*.012,top-.018,l+.004,.007,j%3?.006:.012,.002)
 shell(i===2?c:steel,0,top+.024,-.051,.122,.028,.143)
 for(let j=0;j<6;j++)box(ink,0,top+.038,-.091+j*.013,.085,.002,.005)
 if(i===1)for(const s of [-1,1])box(c,s*.083,top+.021,0,.009,.019,.39)
 face(w,l,.075,top-.037);wheels(w,.034,[-l*.63,l*.58])
 }else{
 const service=kind==='service',w=.089,l=service&&i===0?.163:.189,c=(service?['#284788','#faf7e9','#d6372e']:['#388cca','#e37631','#51965c'])[i]
 if(service&&i===0){
 shell(ink,0,.033,0,.164,.036,.321)
 shell(c,0,.068,0,.167,.063,.323)
 loft(glass,[[.096,.078,-.128,.104,.018],[.151,.062,-.102,.058,.015]])
 shell(white,0,.153,-.022,.134,.015,.172)
 for(const s of [-1,1]){
 box(white,s*.084,.069,0,.004,.027,.259)
 box(ink,s*.071,.124,-.023,.008,.055,.009)
 box('#f3c665',s*.087,.072,.028,.003,.022,.022).rotation.x=.785}
 lightbar(.164,0);face(.081,l,.082,.112);wheels(.081,.033,[-.105,.101])
 }else{
 const van=service&&i===1
 shell(ink,0,.038,0,.17,.036,l*2)
 shell(c,0,.084,.116,.179,.088,.148)
 loft(glass,[[.122,.087,.049,.186,.012],[.183,.079,.053,.164,.012]])
 shell(c,0,.186,.107,.173,.018,.124)
 for(const s of [-1,1]){
 box(c,s*.083,.15,.068,.011,.061,.012)
 box(steel,s*.09,.109,.081,.004,.005,.023)
 box(ink,s*.081,.042,.016,.027,.013,.053)
 }
 if(!service&&i===1){
 shell('#6a7382',0,.073,-.077,.183,.034,.223)
 for(const s of [-1,1])for(let n=0;n<3;n++)box('#d09252',s*.084,.098+n*.022,-.076,.012,.019,.215)
 for(const z of [-.172,-.074,.022])for(const s of [-1,1])box(ink,s*.092,.119,z,.005,.067,.009)
 for(let n=0;n<3;n++)box(['#994932','#d7a455','#a96538'][n],0,.128,-.15+n*.073,.145,.088,.066)
 }else if(!service&&i===2){
 shape(model,'#d7e5df',0,.14,-.074,.084,.219,.084,cyl).rotation.x=Math.PI/2
 for(const z of [-.149,-.004])shape(model,c,0,.14,z,.086,.022,.086,cyl).rotation.x=Math.PI/2
 shape(model,ink,0,.226,-.072,.026,.013,.026,cyl)
 }else{
 shell(service?c:'#f0eddd',0,.144,-.076,.185,.179,.227)
 for(const s of [-1,1]){
 if(van){
 box(red,s*.093,.117,-.075,.003,.018,.211)
 box(red,s*.094,.176,-.081,.003,.052,.016);box(red,s*.094,.176,-.081,.003,.016,.052)
 }else if(service){
 for(let n=0;n<2;n++)box(steel,s*.093,.134,-.13+n*.105,.004,.11,.09)
 for(let n=0;n<7;n++)box('#536173',s*.096,.092+n*.014,-.078,.002,.003,.194)
 box(cream,s*.096,.207,-.075,.003,.014,.205)
 }else{
 box(c,s*.094,.105,-.077,.004,.023,.208)
 for(let j=0;j<3;j++)box(c,s*.094,.165,-.112+j*.033,.005,.04,.019).rotation.x=.4
 }
 }
 if(service&&!van){
 for(const s of [-1,1])box(steel,s*.033,.25,-.056,.009,.012,.282)
 for(let n=0;n<11;n++)box(white,0,.25,-.187+n*.025,.067,.007,.006)
 }
 }
 if(service)lightbar(.201,.112)
 face(w,l,.093,.149);wheels(w,.038,[-.121,.117])
 }
 }
 }
 yard.traverse(o=>{if(o.isMesh)o.receiveShadow=false})
 for(let i=0;i<3;i++){dirty=true;renderer.shadowMap.needsUpdate=true;frame(previous+22)}
 return cv.toDataURL()
 },kind)
 fs.writeFileSync(process.argv[2]+'/SELENE-'+kind+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 }finally{await browser.close()}
})()
