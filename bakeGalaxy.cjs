// Standalone offline asset bake. npm ci, then node bakeGalaxy.cjs.
// Recreate the original seeded star field without allocating or repainting
// a large 2D canvas during game startup, viewport changes or app resume.
const {chromium}=require('playwright-core'),fs=require('node:fs')
const geo=fs.readFileSync('src/geo.js','utf8')
const noise=geo.slice(geo.indexOf('function stoneHash('),geo.indexOf('function climateOf('))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  await page.addScriptTag({content:noise})
  const image=await page.evaluate(()=>{
let seed=76
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const smooth=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)}
function cosmos(g,w,h){
let W=w,H=h,tmp=document.createElement('canvas')
tmp.width=W;tmp.height=H;let b=tmp.getContext('2d'),im=b.createImageData(W,H)
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
let x=i/W,y=j/H,u=x*3.4,v=y*2.6,warp=granite(u,v,5),q=granite(u*2+warp,v*2,4)
let band=y-.86+.76*x-.29*(warp-.4)-.18*Math.sin(5*x+.8),cloud=0,a=.55
for(let k=0;k<8;k++){cloud+=a*granite(u+q,v+warp,25);u=u*2.09+12;v=v*2.09+1;a*=.55}
let mist=Math.pow(Math.max(0,cloud-.22),2)*Math.exp(-band*band*8),dust=Math.pow(Math.max(0,.89-cloud),2)*Math.exp(-Math.abs(band+.06)*12)
let core=mist*Math.exp(-Math.abs(band)*19)*1.56,teal=smooth(.19,.9,warp),n=rand()*2.1,p=(j*W+i)*4
let lane=band+.038*(q-.5)-.04*Math.sin(10*x+warp*4)
let shroud=1-.85*Math.exp(-Math.abs(lane)*51)*smooth(.16,.7,q)
let cluster=rand()**28*Math.exp(-lane*lane*64)*112
const vein=granite(x*18+q,y*21+warp,11)
let streak=lane+.064*(vein-.5)
shroud*=1-.59*Math.exp(-Math.abs(streak-.036)*91)*smooth(.29,.66,vein)
mist*=shroud;core=core*shroud+cluster/173
im.data[p]=2+n+mist*(178-146*teal)+core*141+dust*23
im.data[p+1]=5+n+mist*(44+115*teal)+core*121+dust*29
im.data[p+2]=15+n+mist*190+core*146+dust*91
im.data[p+3]=255}
b.putImageData(im,0,0);g.drawImage(tmp,0,0,w,h)
g.globalCompositeOperation='lighter'
for(let i=0;i<w*h/249;i++){
let x=rand()*w,y=rand()*h,s=rand()**12,r=.34+1.08*s
g.fillStyle=['#8dc3ff','#ffe5c4','#cdbfff','#eefaff'][i%4];g.globalAlpha=.24+.66*rand()
if(s>.964){
 const hue=g.fillStyle,flare=g.createRadialGradient(x,y,0,x,y,10)
 flare.addColorStop(0,hue+'ae');flare.addColorStop(.17,hue+'47');flare.addColorStop(1,hue+'00')
 g.fillStyle=flare;g.fillRect(x-10,y-10,20,20);g.fillStyle=hue
 g.shadowBlur=7;g.shadowColor=g.fillStyle;g.fillRect(x-4,y-.22,8,.44);g.fillRect(x-.22,y-4,.44,8)}
g.beginPath();g.arc(x,y,r,0,7);g.fill();g.shadowBlur=0}
g.globalAlpha=1;g.globalCompositeOperation='source-over'}
const c=document.createElement('canvas')
c.width=c.height=1728
cosmos(c.getContext('2d'),c.width,c.height)
return c.toDataURL('image/webp',.93)
  })
  if(!image.startsWith('data:image/webp;base64,'))throw Error('WebP support required')
  fs.writeFileSync('src/galaxy.webp',Buffer.from(image.split(',')[1],'base64'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
