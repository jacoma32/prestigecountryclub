import * as T from 'three';

// Unpowered range equipment. These meshes have no input or animation handlers.
export function addRangeDecor(parent,basketPosition,cartPosition){
 const green=0x285a45,steel=0xa6aca4,rubber=0x292d2c;
 const parts=new Map();
 function part(geometry,color,x,y,z,axis,angle=0){
  const key=geometry.uuid+color;
  if(!parts.has(key))parts.set(key,{geometry,color,poses:[]});
  const pose=new T.Object3D();pose.position.set(x,y,z);
  if(axis)pose.rotation[axis]=angle;
  pose.updateMatrix();parts.get(key).poses.push(pose.matrix);
 }
 const ball=new T.SphereGeometry(.044,8,6),wire=new T.CylinderGeometry(.012,.012,.45,6);
 const ring=new T.TorusGeometry(.28,.016,6,24);
 for(const [dx,dz] of [[0,0],[-.65,.16],[-1.02,-.46]]){
  const x=basketPosition[0]+dx,y=basketPosition[1],z=basketPosition[2]+dz;
  for(const h of [.045,.24,.44])part(ring,green,x,y+h,z,'x',Math.PI/2);
  for(let i=0;i<14;i++){
   const a=i*Math.PI/7;part(wire,green,x+.28*Math.cos(a),y+.23,z+.28*Math.sin(a));
  }
  for(let k=0;k<6;k++)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const u=i*.087+(k%2)*.041,v=j*.087;
   if(Math.hypot(u,v)<(k===5?.17:.244))part(ball,0xfff9e5,x+u,y+.048+k*.077,z+v);
  }
 }
 const [x,y,z]=cartPosition;
 function box(w,h,d,color,dx,dy,dz){part(new T.BoxGeometry(w,h,d),color,x+dx,y+dy,z+dz)}
 box(1.34,.38,2.1,green,0,.53,0);box(.92,.14,.45,rubber,0,.86,.2);
 box(.94,.47,.11,rubber,0,1.05,.43);box(1.42,.11,1.53,green,0,1.83,0);
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   part(new T.CylinderGeometry(.285,.285,.17,16),rubber,x+side*.68,y+.30,z+end*.69,'z',Math.PI/2);
   box(.042,1.16,.042,steel,side*.62,1.2,end*.66);
  }
  for(let k=-3;k<=3;k++)box(.025,.98,.025,steel,side*.62,1.25,k*.17);
  for(const h of [1.03,1.31,1.57])box(.03,.022,1.35,steel,side*.62,h,0);
 }
 box(.10,.09,.65,steel,0,.28,-1.24);
 box(2.24,.085,.09,green,0,.28,-1.50);
 const disc=new T.CylinderGeometry(.19,.19,.052,14);
 for(let i=-10;i<=10;i++)part(disc,rubber,x+i*.10,y+.21,z-1.52,'z',Math.PI/2);
 for(const {geometry,color,poses} of parts.values()){
  const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color}),poses.length);
  poses.forEach((pose,i)=>mesh.setMatrixAt(i,pose));mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
 }
}
