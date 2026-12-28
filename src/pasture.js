// One repeatable hand of grass marks. The red channel is used at two
// different scales for broad, overlapping sweeps of dry and fresh pasture.
// G = strokes, B = groups of small leaves, A = a scattering of seed heads.
// The packed texture has a full mip chain; no per-blade geometry in towns.
function fieldAtlas(periodic,n){
 const data=new Uint8ClampedArray(n*n*4)
 let seed=1375741
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i/n,y=j/n,index=(i+n*j)*4
  const v=x+.126*periodic(x*4,y*4,4),u=y+.12*periodic(x*8,y*8,8)
  data[index]=255*(.53*periodic(v*4,u*4,4)+.31*periodic(v*8,u*8,8)+.16*periodic(v*32,u*32,32))
  data[index+1]=98+43*periodic(x*32,y*32,32)+rand()*14
 }
 // A stroke is a tapered ellipse, antialiased before downsampling.
 function blade(x,z,dx,dz,r,channel,tone){
  const inv=1/(dx*dx+dz*dz+.00001),f=Math.abs(dx)+r,h=Math.abs(dz)+r
  for(let j=Math.floor(z-h);j<=z+h;j++)for(let i=Math.floor(x-f);i<=x+f;i++){
   const u=i-x,v=j-z,side=(u*dz-v*dx)/r,along=(u*dx+v*dz)*inv
   const a=Math.max(0,Math.min(1,(1-along*along-side*side*inv*(1.+.46*along))*1.7))
   const at=(((j&(n-1))*n)+(i&(n-1)))*4+channel
   data[at]+=a*(tone-data[at])
  }
 }
 for(let i=0;i<4900;i++){
  const x=n*rand(),z=n*rand(),d=rand()*2.2-1.1,g=.78+rand()*.55
  for(let k=-1;k<2;k++){
   const t=d+.49*k+.28*rand(),l=(1.3+rand()*3.7)*g,u=l*Math.sin(t),v=l*Math.cos(t)
   blade(x+u,z+v,u,v,.8+rand()*.73,1,rand()<.34?38+48*rand():162+66*rand())
  }
 }
 for(let i=0;i<216;i++){
  const x=n*rand(),z=n*rand()
  for(let k=0;k<3;k++){
   const xx=x+rand()*12,zz=z+rand()*12
   for(let j=0;j<3;j++){
    const t=j*2.094+i*.712+k,a=(1+rand())*Math.sin(t),b=(1+rand())*Math.cos(t)
    blade(xx+a,zz+b,a,b,1.18,2,100+rand()*150)
   }
   if(i%4===0)blade(xx+.8,zz,1.33,1,1.59,3,228)
  }
 }
 const tex=new T.DataTexture(new Uint8Array(data.buffer),n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
const meadowShader=`
// A little uncoloured grit is shared by roads, paths and the beach shader.
vec2 detailUV=vec2(wPos.x+.64*wPos.y,wPos.z-.72*wPos.y);
float grain=texture2D(crags,detailUV*.71).b;
diffuseColor.rgb*=.951+.098*(gA*.6+gB*.4);
vec3 turf=diffuseColor.rgb;
float meadow=smoothstep(.008,.08,turf.g-turf.r)*smoothstep(.016,.112,turf.g-turf.b);
float drybank=smoothstep(.03,.18,turf.r-turf.g)*smoothstep(.073,.225,turf.g-turf.b);
if(meadow+drybank>.001 && fieldMask){
 vec3 axes=wPos*.132;
 vec4 leaf=texture2D(grassTex,axes.xz)*bw.y+texture2D(grassTex,axes.xy)*bw.z+texture2D(grassTex,axes.zy)*bw.x;
 // A rotated low frequency wash keeps individual patches from forming a grid.
 vec3 patchUV=vec3(wPos.x*.76-.65*wPos.z,wPos.y,wPos.z*.76+.65*wPos.x)*.018;
 vec3 wgt=abs(vec3(upField.x*.76-.65*upField.z,upField.y,upField.z*.76+.65*upField.x));
 wgt*=wgt;
 float field=texture2D(grassTex,patchUV.xz).r*wgt.y+texture2D(grassTex,patchUV.xy).r*wgt.z+texture2D(grassTex,patchUV.zy).r*wgt.x;
 float swath=.64*field+.32*leaf.r+.12*(gA-.5)+.067*(gB-.5);
 float sunlit=smoothstep(.25,.71,swath);
 float honey=smoothstep(.59,.747,swath);
 float bluegrass=1.-smoothstep(.22,.43,swath);
 vec3 lush=mix(vec3(.45,.619,.299),vec3(1.08,1.056,.351),sunlit);
 lush+=bluegrass*vec3(-.05,.002,.22)+honey*vec3(.36,.052,.093);
 float micro=(leaf.g-.5)*.67+(gB-.5)*.126+(gA-.5)*.107;
 vec3 green=turf*(lush+micro*vec3(1.,.82,.30));
 // Fine grass and soil near the ground. Use dominant-axis projections
 // so the grain cannot collapse on steep slopes at high latitudes.
 vec2 local=abs(upField.y)>.62?wPos.xz:abs(upField.z)>.62?wPos.xy:wPos.zy;
 vec4 fleck=texture2D(stoneMap,local*vec2(2.11,3.28))-.5;
 vec4 mottled=texture2D(stoneMap,local*.266)-.5;
 vec4 lawn=texture2D(grassTex,local*1.37);
 float tooth=(lawn.g-.48)*.86+fleck.r*.32+fleck.g*.38+mottled.r*.47;
 float straw=smoothstep(.08,.326,mottled.r+.23*fleck.r+.31*fleck.g);
 float mature=.48+smoothstep(.05,.44,swath)*.38;
 green*=vec3(.852,.777,.832)*(1.+tooth);
 vec3 hay=mix(vec3(.214,.156,.062),vec3(.439,.409,.221),mature);
 green=mix(green,hay,straw*.47)+vec3(.064,.041,.024)*lawn.a;
 green=mix(green,vec3(dot(green,vec3(.27,.6,.13))),.123);

 green=mix(green,turf*vec3(.48,.526,.342),.57*leaf.b);
 green+=vec3(.72,.50,.17)*leaf.a*smoothstep(.262,.52,field);
 // The same world frame on both sides of a municipal boundary.
 float fieldDetail=closeTextures*(1.-smoothstep(.003,.026,max(fwidth(local.x),fwidth(local.y))));
 if(fieldDetail>.003&&meadow>.02){
  vec2 path=vec2(.911*local.x-.41*local.y,.41*local.x+.911*local.y);
  vec3 blades=swatch(path*3.65+.041*fleck.rb,vec2(1.,0.));
  vec3 lawnTone=clamp(blades*vec3(3.23,2.95,4.3),.25,2.32);
  vec3 mixTone=mix(vec3(dot(lawnTone,vec3(.24,.63,.13))),lawnTone,.54);
  // Uneven ground under the seeded blades. Small dry patches and
  // ochre thatch share the turf projection across adjacent plots.
  float litter=smoothstep(.16,.405,blades.r-.38*blades.g+.24*fleck.r);
  vec3 fibrous=mix(vec3(.15,.095,.054),vec3(.398,.34,.138),lawn.r);
  green*=mix(vec3(1.),mixTone,fieldDetail*.839);
  green=mix(green,fibrous,litter*fieldDetail*.285);
  green*=mix(vec3(1.),vec3(.987,.964,.95),fieldDetail);
 }
 diffuseColor.rgb=mix(turf,green,meadow);
 diffuseColor.rgb*=1.+drybank*((field-.5)*.36+micro*.52);
}
`
