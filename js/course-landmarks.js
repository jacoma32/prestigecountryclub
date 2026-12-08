import * as T from 'three';

// Set the landmark beyond the edge of the landing corridor so it frames the shot.
export function addCourseLandmark(world){
 const course=world.courseId;
 if(!course||course==='practice'||course==='range')return;
 const z=70-world.length*.57,edge=world.station(z,2);
 const x=course==='ocean'||course==='ocean-sky'?43:world.fairwayX(z)-(edge+17);
 const base=new T.Group();base.position.set(x,world.groundHeight(x,z)-.15,z);world.root.add(base);
 const stone=0xb7ac96,slate=0x424e50,wood=0x815a37,cream=0xe8dcc2,red=0xb55742,iron=0x344544;
 function mesh(g,c,x,y,z){
  const obj=world.mesh(g,world.mat(c),base);obj.position.set(x,y,z);return obj;
 }
 function box(x,y,z,w,h,d,c){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z)}
 function tower(x,y,z,top,bottom,h,c,n=16){return mesh(new T.CylinderGeometry(top,bottom,h,n),c,x,y,z)}
 function beam(a,b,r,c){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),delta=to.clone().sub(from);
  const mid=from.clone().lerp(to,.5),m=tower(mid.x,mid.y,mid.z,r,r,delta.length(),c,8);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;
 }
 function crown(x,y,z,s,c){const m=mesh(new T.IcosahedronGeometry(1,1),c,x,y,z);m.scale.set(s,s*.83,s);return m}
 switch(course){
 case 'royal':{
  box(0,5,0,4.8,10,4.8,stone);box(0,10.2,0,5.4,.45,5.4,cream);tower(0,12,0,0,3.9,3.6,slate,4).rotation.y=Math.PI/4;
  const face=tower(0,8.1,2.45,1.53,1.53,.14,cream,36);face.rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){const a=i*Math.PI/6;box(Math.sin(a)*1.22,8.1+Math.cos(a)*1.22,2.56,.09,.25,.08,iron).rotation.z=-a}
  beam([0,8.1,2.62],[.72,8.7,2.62],.055,iron);beam([0,8.1,2.62],[-.52,8.48,2.62],.08,iron);break;
 }
 case 'ocean':
  tower(0,5,0,1.5,2.5,10,cream);tower(0,6.7,0,1.78,1.96,2.1,red);tower(0,10.2,0,2.15,2.15,.45,slate);tower(0,11.3,0,1.32,1.32,1.85,0xfbdd86);tower(0,12.8,0,.12,1.83,1.25,red);break;
 case 'summit':
  for(const xx of [-8,8]){beam([xx-2,0,0],[xx,10,0],.24,iron);beam([xx+2,0,0],[xx,10,0],.24,iron);box(xx,10,0,3,.45,.6,slate)}
  beam([-13,10,0],[13,10,0],.08,iron);
  for(const xx of [-5,4]){beam([xx,10,0],[xx,8.4,0],.09,iron);box(xx,7.4,0,2.8,2.2,1.85,red);box(xx,7.77,.94,2.4,.9,.05,0xa9cece)}break;
 case 'misty':
  for(const xx of [-5,0,5])box(xx,3.6,0,1.15,7.2,2.6,stone);
  for(const xx of [-2.5,2.5]){const arch=mesh(new T.TorusGeometry(2.5,.65,8,20,Math.PI),stone,xx,5.15,0);arch.scale.z=2}
  box(0,8.05,0,13,.85,3,slate);break;
 case 'dunes':
  for(const [xx,zz,h,r] of [[-4,1,14,3],[1,-1,9,3.2],[5,0,6,2.2]]){
   tower(xx,h*.22,zz,r*.8,r,h*.44,0xb97546,6);tower(xx,h*.50,zz,r*.67,r*.81,h*.13,0xe0a770,6);tower(xx,h*.78,zz,r*.32,r*.67,h*.44,0xac623e,6)
  }break;
 case 'willow-bends':
  for(const xx of [-5,5])for(const zz of [-2,2])tower(xx,1.3,zz,.27,.38,2.6,stone);
  box(0,2.68,0,13,.35,5,wood);for(const zz of [-2.3,2.3]){beam([-6,4,zz],[6,4,zz],.13,wood);for(const xx of [-6,-3,0,3,6])beam([xx,2.7,zz],[xx,4,zz],.1,wood)}break;
 case 'willow-bluffs':
  for(const xx of [-2,2])for(const zz of [-2,2])beam([xx*1.4,0,zz*1.4],[xx,7,zz],.25,wood);
  box(0,7,0,6,.42,6,wood);box(0,8,0,4.3,1.8,4.3,stone);tower(0,9.6,0,.2,4,1.8,slate,4);break;
 case 'willow-meadow':
  box(0,3,0,6,6,5,stone);tower(0,7,0,.2,5,2.4,red,4).rotation.y=Math.PI/4;
  for(let n=0;n<10;n++){const a=n*Math.PI/5;beam([3,2.7,2.7],[3+2.5*Math.cos(a),2.7+2.5*Math.sin(a),2.7],.13,wood)}
  mesh(new T.TorusGeometry(2.5,.16,8,32),wood,3,2.7,2.7);break;
 case 'royal-sky':
  for(let row=0;row<2;row++)for(let k=0;k<4;k++){const xx=row*5-2.5,zz=k*4-6;tower(xx,1.45,zz,.26,.36,3,wood);crown(xx,4,zz,2.25,0xb78288);for(let j=0;j<3;j++)crown(xx+Math.cos(j*2)*1.3,4.45,zz+Math.sin(j*2)*1.3,1.05,0xf0c1c6)}break;
 case 'ocean-sky':
  for(const [xx,zz,s] of [[0,0,1],[7,-7,.72],[-2,-12,.55]]){
   const hull=mesh(new T.SphereGeometry(1,14,8),wood,xx,.35,zz);hull.scale.set(2.9*s,.65*s,1*s);
   tower(xx,4*s,zz,.06,.08,8*s,iron);
   const sail=new T.BufferGeometry();sail.setAttribute('position',new T.Float32BufferAttribute([xx+.12,7.8*s,zz,xx+.12,1.4*s,zz,xx+2.7*s,1.4*s,zz],3));sail.computeVertexNormals();mesh(sail,xx===0?cream:0xc86d49,0,0,0).material.side=T.DoubleSide;
  }break;
 case 'summit-sky':
  for(const xx of [-3,3])for(const zz of [-2,2])beam([xx*1.4,0,zz*1.5],[xx,8,zz],.2,wood);
  beam([-4,1,3],[3,7,2],.13,wood);beam([4,1,3],[-3,7,2],.13,wood);box(0,8,0,8,.48,6,wood);box(0,9.3,0,5.8,2.3,4.2,0x887951);box(0,9.6,2.14,5.1,1.1,.1,0xa5cccf);tower(0,11.4,0,.4,5.3,2.2,slate,4).rotation.y=Math.PI/4;break;
 case 'misty-sky':
  tower(0,2.9,0,3.4,3.7,5.8,stone);mesh(new T.SphereGeometry(3.65,24,12,0,Math.PI*2,0,Math.PI/2),0x668887,0,5.8,0);
  beam([0,7,0],[2.8,10,1.4],.4,slate);tower(0,5.9,0,3.78,3.78,.3,iron);break;
 case 'dunes-sky':
  tower(0,3.5,0,1.6,2.4,7,0xc88f60);
  for(let k=0;k<8;k++){const a=k*Math.PI/4,dx=Math.sin(a),dy=Math.cos(a);beam([0,7.1,1.8],[dx*3.9,7.1+dy*3.9,1.8],.075,iron);box(dx*2.75,7.1+dy*2.75,1.82,.73,2.15,.13,cream).rotation.z=-a}
  tower(0,7.1,1.94,.34,.34,.3,wood).rotation.x=Math.PI/2;break;
 }
}
