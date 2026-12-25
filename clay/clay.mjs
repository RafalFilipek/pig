// Reads dendi.glb and shows it as matte clay. Only needs the three.js object, so it can move into web/dendi.js.
import{BALL}from'./shape.mjs';
export function readGlb(T,buf){
  const v=new DataView(buf),jl=v.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),bin=28+jl;
  const acc=i=>{const a=j.accessors[i],b=j.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],C={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    const at=bin+(b.byteOffset||0)+(a.byteOffset||0),w=(b.byteStride||n*C.BYTES_PER_ELEMENT)/C.BYTES_PER_ELEMENT;
    if(w===n)return new T.BufferAttribute(new C(buf.slice(at,at+a.count*n*C.BYTES_PER_ELEMENT)),n,!!a.normalized);
    const s=new C(buf.slice(at,at+a.count*w*C.BYTES_PER_ELEMENT)),o=new C(a.count*n);for(let i=0;i<a.count;i++)for(let k=0;k<n;k++)o[i*n+k]=s[i*w+k];return new T.BufferAttribute(o,n,!!a.normalized)};
  const p=j.meshes[0].primitives[0],g=new T.BufferGeometry(),A=p.attributes;
  for(const[a,b]of[['POSITION','position'],['NORMAL','normal'],['COLOR_0','color'],['JOINTS_0','skinIndex'],['WEIGHTS_0','skinWeight']])if(A[a]!==undefined)g.setAttribute(b,acc(A[a]));
  g.setIndex(acc(p.indices));g.morphTargetsRelative=true;g.morphAttributes.position=p.targets.map(t=>acc(t.POSITION));g.morphAttributes.normal=p.targets.map(t=>acc(t.NORMAL));
  const nodes=j.nodes.map(n=>{const b=new T.Bone();b.name=n.name;if(n.translation)b.position.fromArray(n.translation);if(n.rotation)b.quaternion.fromArray(n.rotation);if(n.scale)b.scale.fromArray(n.scale);return b});
  j.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>{if(j.nodes[c].mesh===undefined)nodes[i].add(nodes[c])}));
  const sk=j.skins[0],m=acc(sk.inverseBindMatrices).array,bones=sk.joints.map(i=>nodes[i]);
  return{geometry:g,bones,skeleton:new T.Skeleton(bones,bones.map((_,i)=>new T.Matrix4().fromArray(m,i*16))),names:j.meshes[0].extras.targetNames};
}
export function clayMaterial(T,o={}){
  const seed={value:0},down={value:0},m=new T.MeshStandardMaterial({roughness:.82,envMapIntensity:1,vertexColors:true,...o});m.userData.seed=seed;m.userData.down=down;
  // Grain and finger marks live in the shape at rest, so they travel with the clay.
  m.onBeforeCompile=s=>{s.uniforms.seed=seed;s.uniforms.down=down;
    s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;');
    s.fragmentShader=`uniform float seed,down;varying vec3 vRest;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 grad(vec3 p,float e){float a=n3(p);return vec3(n3(p+vec3(e,0,0))-a,n3(p+vec3(0,e,0))-a,n3(p+vec3(0,0,e))-a)/e;}
`+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 rx=dFdx(vRest),ry=dFdy(vRest);float px=length(rx)+length(ry);
vec3 G=.026*3.4*grad((vRest+seed*3.7)*3.4,.12)+.0034*19.*grad(vRest*19.+seed*9.,.2)+.0022*46.*(1.-smoothstep(.008,.024,px))*grad(vRest*46.,.25);
vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dot(G,rx)*r1+dot(G,ry)*r2);normal=normalize(abs(d)*normal-g);}`)
    // Light bleeds a little through the edge of the clay.
    .replace('#include <opaque_fragment>',`{float e=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=diffuseColor.rgb*e*.22;
// Where she stands, the ground under her is in soft shadow.
if(down>0.){vec2 a=vRest.xz;float k=.34*exp(-dot(a-vec2(0,-.25),a-vec2(0,-.25))*.75);a.x=abs(a.x);k=max(k,.62*max(exp(-pow(length(a-vec2(.5,.38)),2.)*9.),exp(-pow(length(a-vec2(.5,-.8)),2.)*9.)));outgoingLight*=1.-k*down*step(-.4,vRest.y);}}\n#include <opaque_fragment>`)};
  return m;
}
/// Puts a pose from moves.mjs on the bones.
export function apply(T,mesh,rest,p){
  const B=n=>mesh.skeleton.bones.find(b=>b.name===n),root=B('root'),wide=1/Math.sqrt(p.tall),c=new T.Vector3().fromArray(BALL.c);
  mesh.morphTargetInfluences[0]=p.ball;
  // Ground up: squash after the turn, so a ball flattens towards the ground whichever way it faces.
  const m=new T.Matrix4().makeTranslation(0,p.high-.27*p.ball*p.tall,0).multiply(new T.Matrix4().makeScale(wide,p.tall,wide)).multiply(new T.Matrix4().makeTranslation(c.x,c.y,c.z)).multiply(new T.Matrix4().makeRotationX(p.turn)).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));
  root.matrixAutoUpdate=false;root.matrix.copy(m);root.matrixWorldNeedsUpdate=true;
  const k=1-p.ball;for(const e of['eyeL','eyeR']){const b=B(e),o=b.userData.o||(b.userData.o=b.position.clone());b.position.set(o.x,o.y+p.lift/p.tall*k,o.z-p.back/wide*k);b.scale.set(1+(p.eyes/wide-1)*k,1+(p.eyes/p.tall-1)*k,1+(p.eyes/wide-1)*k)}
  B('earL').rotation.z=p.ears*k;B('earR').rotation.z=-p.ears*k;
}
