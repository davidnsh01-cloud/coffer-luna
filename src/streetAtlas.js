// Embedded once by build.cjs. Four swatches share one mip chain and a
// single sampler on the GPU. Camera moves never allocate texture storage.
const StreetAtlas=(()=>{
 const weight={value:0},ready={value:0}
 const loader=new T.TextureLoader()
 const surfaces=loader.load('data:image/webp;base64,/*STONEWEBP*/',()=>{ready.value=1})
 const foliage=loader.load('data:image/webp;base64,/*LEAFWEBP*/')
 for(const map of [surfaces,foliage]){
  map.anisotropy=4
  map.minFilter=T.LinearMipmapLinearFilter
 }
 foliage.colorSpace=T.SRGBColorSpace
 const glsl=`
 uniform sampler2D streetSwatches;
 uniform float closeTextures;
 vec3 swatch(vec2 uv,vec2 quadrant){
  vec2 folded=abs(2.*fract(.5*uv)-1.);
  return texture2D(streetSwatches,.5*quadrant+.007+.486*folded).rgb;
 }
 `
 function bind(sh){
  sh.uniforms.streetSwatches={value:surfaces}
  sh.uniforms.closeTextures=weight
  sh.fragmentShader=glsl+sh.fragmentShader
 }
 function update(zoom){
  weight.value=ready.value*(StreetLens.lite?0:StreetPlay.eye()?1:smooth(570,1460,zoom))
 }
 return {bind,update,foliage,weight}
})()
