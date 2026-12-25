// What the small animals and things are made of: the same smooth, soft vinyl as Dendi, with a warm edge where
// light passes through and the finest of pores up close. `shiny` is for eyes, beaks, balloons and the like.
window.Toy=function(T){
  const PORES=`
varying vec3 vToy;
float toyH(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  #define TH(o) fract(sin(dot(i+o,vec3(127.1,311.7,74.7)))*43758.5453)
  return mix(mix(mix(TH(vec3(0,0,0)),TH(vec3(1,0,0)),f.x),mix(TH(vec3(0,1,0)),TH(vec3(1,1,0)),f.x),f.y),mix(mix(TH(vec3(0,0,1)),TH(vec3(1,0,1)),f.x),mix(TH(vec3(0,1,1)),TH(vec3(1,1,1)),f.x),f.y),f.z);}
`;
  return(color,{shiny=0,...o}={})=>{
    const c=new T.Color(color),m=new T.MeshPhysicalMaterial({color,roughness:.5-.4*shiny,sheen:.5*(1-shiny),sheenRoughness:.45,sheenColor:c.clone().lerp(new T.Color(1,1,1),.45),clearcoat:.15+.85*shiny,clearcoatRoughness:.4-.36*shiny,envMapIntensity:.55,...o});
    m.onBeforeCompile=s=>{
      s.vertexShader="varying vec3 vToy;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vToy=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));`);
      s.fragmentShader=PORES+s.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor+=.07*(toyH(vToy*22.)-.5);`).replace("#include <opaque_fragment>",`{float e=1.-saturate(dot(normal,normalize(vViewPosition)));outgoingLight+=(diffuseColor.rgb*.8+.03)*vec3(1.,.8,.75)*pow(e,2.6)*.4;}
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey=()=>"toy";
    return m;
  };
};
