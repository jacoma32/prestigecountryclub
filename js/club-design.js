import * as T from 'three';
export const crestURL=new URL('../assets/pcc-member-crest.webp',import.meta.url).href;
let logo;
export function crest(){if(!logo){logo=new T.TextureLoader().load(crestURL);logo.colorSpace=T.SRGBColorSpace}return logo}
export const patterns=['solid','stripes','dots','chevrons'];
export const shapes=['none','star','diamond','circle'];
export const customShirtPrice=300;
export function customItem(id){
 const m=/^studio-(shirt|hat)-([a-f0-9]{6})-(solid|stripes|dots|chevrons)-(none|star|diamond|circle)$/.exec(id);
 return m?{id,slot:m[1],color:'#'+m[2],design:m[3],shape:m[4],brand:'Member Studio',name:'Custom '+(m[1]==='shirt'?'polo':'cap'),price:m[1]==='shirt'?customShirtPrice:0}:null;
}
export function memberFinish(material,item){
 material.color.set(item.color);
 if(material.userData.memberID===item.id)return;
 material.userData.memberID=item.id;
 const hat=item.slot==='hat',pattern=patterns.indexOf(item.design),shape=shapes.indexOf(item.shape);
 material.customProgramCacheKey=()=>item.id;
 material.onBeforeCompile=shader=>{
  shader.uniforms.memberCrest={value:crest()};
  shader.vertexShader='varying vec3 panel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n panel=position;');
  const size=hat?.061:.090;
  shader.fragmentShader='varying vec3 panel; uniform sampler2D memberCrest;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 uv=vec2(panel.x+.4*panel.z,panel.y)*${hat?'42.0':'20.0'};
   float motif=${pattern===1?'step(.78,fract(uv.y))':pattern===2?'1.-smoothstep(.14,.19,length(fract(uv)-.5))':pattern===3?'step(.82,fract(uv.y+abs(fract(uv.x)-.5)))':'0.'};
   vec3 ink=mix(vec3(.96,.91,.78),vec3(.11,.16,.14),step(.55,dot(diffuseColor.rgb,vec3(.3,.59,.11))));
   diffuseColor.rgb=mix(diffuseColor.rgb,ink,motif*.77);
   vec2 badge=(panel.xy-vec2(${hat?'0.,1.789':'.083,1.39'}))/${size}+.5;
   if(panel.z>.035 && all(greaterThanEqual(badge,vec2(0))) && all(lessThanEqual(badge,vec2(1)))){
    vec4 mark=texture2D(memberCrest,badge);diffuseColor.rgb=mix(diffuseColor.rgb,mark.rgb,mark.a);
   }
   vec2 s=(panel.xy-vec2(${hat?'-.082,1.777':'-.087,1.39'}))/${size};
   float emblem=${shape===1?'1.-smoothstep(.31,.34,length(s)/(1.+.30*cos(5.*atan(s.y,s.x)-1.57)))':shape===2?'1.-smoothstep(.31,.34,abs(s.x)+abs(s.y))':shape===3?'1.-smoothstep(.24,.27,length(s))':'0.'};
   if(panel.z>.035)diffuseColor.rgb=mix(diffuseColor.rgb,ink,emblem);`);
 };
 material.needsUpdate=true;
}
