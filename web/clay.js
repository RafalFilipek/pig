// Modelling clay: matte, with a fine grain and the faint unevenness that fingers leave. The bumps come from
// the place on the shape itself, so no texture and no seams. `size` is how big a lump is next to Dendi's head.
window.Clay=function(T){
  const NOISE=`
varying vec3 vClay;
float clayH(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  #define CH(o) fract(sin(dot(i+o,vec3(127.1,311.7,74.7)))*43758.5453)
  return mix(mix(mix(CH(vec3(0,0,0)),CH(vec3(1,0,0)),f.x),mix(CH(vec3(0,1,0)),CH(vec3(1,1,0)),f.x),f.y),mix(mix(CH(vec3(0,0,1)),CH(vec3(1,0,1)),f.x),mix(CH(vec3(0,1,1)),CH(vec3(1,1,1)),f.x),f.y),f.z);}
float clayBump(vec3 p){return clayH(p*7.)*.011+clayH(p*17.+4.)*.0035+clayH(p*75.)*.0011;}
`;
  return(color,{size=1,...o}={})=>{
    const m=new T.MeshStandardMaterial({color,roughness:.92,envMapIntensity:.35,...o});
    m.onBeforeCompile=s=>{
      s.uniforms.claySize={value:size};
      s.vertexShader="varying vec3 vClay;uniform float claySize;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vec3 clayScale=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
vClay=position*clayScale/claySize;`);
      s.fragmentShader=NOISE+"uniform float claySize;\n"+s.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{float h=clayBump(vClay)*claySize;vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float d=dot(px,r1);
vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);normal=normalize(abs(d)*normal-g);}`);
    };
    m.customProgramCacheKey=()=>"clay";
    return m;
  };
};
