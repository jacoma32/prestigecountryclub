import * as T from 'three';
export const furnishings=[
 ['moss','Moss recliner','recliner',260,1.22,1.32,0x61735a],['saddle','Saddle leather recliner','recliner',350,1.22,1.32,0x9b6348],
 ['cloud','Linen sofa','sofa',430,2.35,1.0,0xd7c9ae],['club','Clubhouse sofa','sofa',520,2.35,1.0,0x31564a],
 ['coffee','Walnut coffee table','table',160,1.45,.72,0x77513b],['end','Oak side table','table',90,.65,.65,0xad885b],
 ['lamp','Reading lamp','lamp',85,.55,.55,0xe8d4a3],['palm','Potted palm','plant',75,.84,.84,0x537a4d],
 ['shelf','Bookcase','shelf',220,1.38,.46,0x896846],['rug','Striped wool rug','rug',110,1.85,1.2,0x536f71]
].map(([id,name,kind,price,w,d,color])=>({id,name,kind,price,w,d,color}));
const mats=new Map(),geos=new Map();
export function furnitureModel(item){
 const g=new T.Group(),{w,d,color,kind}=item,wood=0x614938;
 function mesh(key,geometry,c,x,y,z){
  if(!geos.has(key))geos.set(key,geometry());
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.78}));
  const m=new T.Mesh(geos.get(key),mats.get(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;
 }
 function box(x,y,z,a,b,e,c){const m=mesh('box',()=>new T.BoxGeometry(1,1,1),c,x,y,z);m.scale.set(a,b,e);return m}
 function cyl(x,y,z,r,R,h,c){return mesh([r,R,h].join('/'),()=>new T.CylinderGeometry(r,R,h,20),c,x,y,z)}
 if(kind==='sofa'||kind==='recliner'){
  const n=kind==='sofa'?3:1;
  box(0,.29,0,w-.09,.28,d*.85,color);
  for(let i=0;i<n;i++){const x=((i+.5)/n-.5)*(w-.30);box(x,.51,.08,(w-.30)/n-.018,.19,d*.68,color);box(x,.86,-d*.32,(w-.28)/n-.015,.64,.20,color).rotation.x=-.16}
  for(const side of [-1,1]){box(side*(w/2-.09),.60,.02,.18,.37,d*.84,color);for(const z of [-1,1])box(side*(w/2-.17),.105,z*d*.33,.10,.21,.10,wood)}
  if(n===1){box(0,.36,d*.42,w-.32,.29,.20,color).rotation.x=.23;cyl(w*.45,.59,.18,.035,.035,.10,0xb89d70)}
 }else if(kind==='table'){
  const h=item.id==='end'?.66:.44;box(0,h,0,w,.085,d,color);
  for(const x of [-1,1])for(const z of [-1,1])box(x*(w/2-.09),h/2,z*(d/2-.09),.075,h,.075,wood);
 }else if(kind==='lamp'){
  cyl(0,.045,0,.21,.23,.09,wood);cyl(0,.70,0,.027,.035,1.35,0xb49152);cyl(0,1.43,0,.16,.27,.34,color);
 }else if(kind==='plant'){
  cyl(0,.21,0,.23,.17,.42,0xb37653);
  for(let i=0;i<9;i++){const a=i*2.4,m=mesh('leaf',()=>new T.SphereGeometry(1,10,8),color,.2*Math.cos(a),.71+i%3*.10,.2*Math.sin(a));m.scale.set(.095,.39,.07);m.rotation.z=-.68*Math.cos(a);m.rotation.x=.68*Math.sin(a)}
 }else if(kind==='shelf'){
  box(0,.9,-.18,w,1.8,.07,color);for(const x of [-1,1])box(x*(w/2-.04),.9,0,.08,1.8,d,color);
  for(let j=0;j<4;j++){box(0,.08+j*.55,0,w,.07,d,color);if(j<3)for(let k=0;k<6;k++)box(-.48+.145*k,.29+j*.55,0,.11,.34+(k%3)*.045,.25,[0x7c4e46,0x405b4e,0xb39965][(k+j)%3])}
 }else{box(0,.018,0,w,.025,d,color);for(const side of [-1,1])for(const offset of [.11,.18])box(0,.033,side*(d/2-offset),w*.96,.006,.033,0xe7d9b6)}
 return g;
}
export function footprint(item,x,z,angle){
 const [w,d]=angle%2?[item.d,item.w]:[item.w,item.d];return [x-w/2,x+w/2,z-d/2,z+d/2];
}
export function fits(rect,limits,blocks){
 const [l,r,t,b]=rect;return l>=limits[0]&&r<=limits[1]&&t>=limits[2]&&b<=limits[3]&&!blocks.some(([a,h,c,k])=>l<h+.08&&r>a-.08&&t<k+.08&&b>c-.08);
}
