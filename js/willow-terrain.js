import * as T from 'three';
// The natural hill wall between Prestige Village and Willow Creek, and the tunnelled highway through it.
const smooth=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
export const hillRegion={x0:140,x1:246,z0:-102,z1:127,axis:18};
// One shared height function so trees, rocks and collision all agree with the mesh.
export function hillHeight(x,z){
 const {x0,x1,z0,z1,axis}=hillRegion;
 const dz=Math.abs(z-axis);
 const edge=z<axis?z-z0:z1-z;
 const body=smooth(edge,0,22)*7+smooth(edge,14,64)*9.5;
 const ends=.03+.97*smooth(Math.min(x-x0,x1-x),0,42);
 let h=body*ends;
 const cover=9.8*(1-smooth(dz,10.5,18));
 const keep=1-smooth(dz,9.5,26);
 h=Math.max(h,cover);
 const noise=1.5*Math.sin(x*.11+z*.071)+1.1*Math.sin(x*.047-z*.131+1.3)+.55*Math.sin(x*.27+z*.21)+.35*Math.sin(z*.43-x*.17);
 h+=noise*(.25+.75*Math.min(1,h/10))*(1-.8*keep)*smooth(edge,1,8)*(.35+.65*smooth(Math.min(x-x0,x1-x),0,18));
 return Math.max(0,h);
}
function hillMesh(group,step=3){
 const {x0,x1,z0,z1}=hillRegion,nx=Math.round((x1-x0)/step),nz=Math.round((z1-z0)/step);
 const pos=[],col=[],idx=[];
 const low=new T.Color('#6f8a5a'),mid=new T.Color('#587a4a'),high=new T.Color('#6c8559'),rock=new T.Color('#8b887a'),dry=new T.Color('#8f9a63');
 const heights=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=x0+i*(x1-x0)/nx,z=z0+j*(z1-z0)/nz,h=hillHeight(x,z);heights.push(h);
  pos.push(x,h,z);
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;idx.push(a,c,b,b,c,d)}
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
 const normals=geo.getAttribute('normal');
 for(let k=0;k<heights.length;k++){
  const h=heights[k],x=pos[k*3],z=pos[k*3+2],slope=1-normals.getY(k);
  const c=new T.Color().copy(low).lerp(mid,smooth(h,2,8)).lerp(high,smooth(h,9,15));
  c.lerp(dry,.35*hash(Math.floor(x/9),Math.floor(z/9)));
  c.lerp(rock,smooth(slope,.12,.34)*.8);
  c.multiplyScalar(.93+.12*hash(x,z));
  col.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}));
 m.receiveShadow=true;group.add(m);
 return m;
}
function scatter(group){
 const {x0,x1,z0,z1,axis}=hillRegion;
 const trunkGeo=new T.CylinderGeometry(.16,.24,1.4,6),coneGeo=new T.ConeGeometry(1,2.2,7),rockGeo=new T.DodecahedronGeometry(1,0);
 const spots=[],stones=[];
 for(let n=0;n<2600&&spots.length<420;n++){
  const x=x0+hash(n,1.7)*(x1-x0),z=z0+hash(n,9.1)*(z1-z0),dz=Math.abs(z-axis);
  if(dz<17&&(x<156||x>230))continue;
  if(dz<14)continue;
  const h=hillHeight(x,z);if(h<2.4)continue;
  spots.push([x,h,z,.75+hash(n,4.3)*.95]);
 }
 for(let n=0;n<900&&stones.length<90;n++){
  const x=x0+hash(n,5.2)*(x1-x0),z=z0+hash(n,2.8)*(z1-z0);
  if(Math.abs(z-hillRegion.axis)<14)continue;
  const h=hillHeight(x,z);if(h<3)continue;
  stones.push([x,h,z,.5+hash(n,7.7)*1.3]);
 }
 const trunks=new T.InstancedMesh(trunkGeo,new T.MeshStandardMaterial({color:0x5b4533,roughness:1}),spots.length);
 const lower=new T.InstancedMesh(coneGeo,new T.MeshStandardMaterial({color:0xffffff,roughness:1}),spots.length);
 const upper=new T.InstancedMesh(coneGeo,new T.MeshStandardMaterial({color:0xffffff,roughness:1}),spots.length);
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),p=new T.Vector3(),color=new T.Color();
 spots.forEach(([x,h,z,k],i)=>{
  e.set(0,hash(i,3.3)*6.28,0);q.setFromEuler(e);
  p.set(x,h+.5*k,z);s.set(k,k,k);trunks.setMatrixAt(i,m.compose(p,q,s));
  p.set(x,h+1.5*k+.8*k,z);s.set(1.7*k,1.35*k,1.7*k);lower.setMatrixAt(i,m.compose(p,q,s));
  p.set(x,h+3.2*k+.8*k,z);s.set(1.2*k,1.2*k,1.2*k);upper.setMatrixAt(i,m.compose(p,q,s));
  color.setHSL(.33+hash(i,6.1)*.04,.38,.22+hash(i,8.8)*.08);lower.setColorAt(i,color);upper.setColorAt(i,color.clone().offsetHSL(0,0,.04));
 });
 const rocks=new T.InstancedMesh(rockGeo,new T.MeshStandardMaterial({color:0x8d8a7c,roughness:1,flatShading:true}),stones.length);
 stones.forEach(([x,h,z,k],i)=>{
  e.set(hash(i,1.1)*3,hash(i,2.2)*3,hash(i,3.3)*3);q.setFromEuler(e);
  p.set(x,h+.15*k,z);s.set(k*1.3,k*.8,k);rocks.setMatrixAt(i,m.compose(p,q,s));
 });
 for(const mesh of [trunks,lower,upper,rocks]){mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)}
}
// A stone portal face with an arched opening. The highway centreline is z=18.
// Extrusions run along local +z, which becomes world -x after the quarter turn used below.
function portal(group,faceDir){
 const axis=hillRegion.axis,west=faceDir<0,outer=west?140:248,centre=west?141.1:246.9;
 const stone=new T.MeshStandardMaterial({color:0xcfc3a5,roughness:.95}),dressed=new T.MeshStandardMaterial({color:0xe3d9bf,roughness:.9});
 const shape=new T.Shape();
 shape.moveTo(-14,0);shape.lineTo(14,0);shape.lineTo(14,11.4);shape.lineTo(-14,11.4);shape.closePath();
 const hole=new T.Path();
 hole.moveTo(6.9,0);hole.lineTo(6.9,4.3);hole.absellipse(0,4.3,6.9,3.7,0,Math.PI,false);hole.lineTo(-6.9,0);hole.closePath();
 shape.holes.push(hole);
 const face=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:2.2,bevelEnabled:false}),stone);
 face.rotation.y=-Math.PI/2;face.position.set(west?outer+2.2:outer,0,axis);face.castShadow=face.receiveShadow=true;group.add(face);
 // Dressed voussoir band around the opening, a keystone, coping and a plinth.
 const band=new T.Shape();
 band.moveTo(7.6,4.3);band.absellipse(0,4.3,7.6,4.2,0,Math.PI,false);band.lineTo(-6.9,4.3);band.absellipse(0,4.3,6.9,3.7,Math.PI,0,true);band.closePath();
 const ring=new T.Mesh(new T.ExtrudeGeometry(band,{depth:.5,bevelEnabled:false}),dressed);
 ring.rotation.y=-Math.PI/2;ring.position.set(west?outer:outer+.5,0,axis);group.add(ring);
 const key=new T.Mesh(new T.BoxGeometry(.7,1.2,1.3),dressed);key.position.set(outer+faceDir*.35,8.3,axis);group.add(key);
 const coping=new T.Mesh(new T.BoxGeometry(3,.5,29),dressed);coping.position.set(centre,11.65,axis);group.add(coping);
 const plinth=new T.Mesh(new T.BoxGeometry(2.9,.9,29),new T.MeshStandardMaterial({color:0xbfb496,roughness:1}));plinth.position.set(centre,.45,axis);group.add(plinth);
}
// Everything inside the tunnel: arched shell, tiled walls, ribs, ceiling lights, lane markings and signs.
function tunnel(group,H){
 const {box,mesh}=H,axis=hillRegion.axis,len=104,cx=194;
 const std=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.85,...extra});
 const shellGeo=new T.CylinderGeometry(1,1,len,48,1,true,0,Math.PI);
 const shell=new T.Mesh(shellGeo,std(0xdad3be,{side:T.DoubleSide}));
 shell.rotation.z=Math.PI/2;shell.scale.set(3.4,1,6.8);shell.position.set(cx,4.3,axis);group.add(shell);
 // Vertical walls under the arch: cream tile with a green band, brass rail and a dark kick plate.
 for(const side of [-1,1]){
  box(cx,2.15,axis+side*6.55,len,4.3,.12,'#e9e1cc');
  box(cx,.3,axis+side*6.47,len,.6,.12,'#38403d');
  box(cx,2.2,axis+side*6.46,len,.2,.1,'#2f6b4f');box(cx,1.15,axis+side*6.45,len,.07,.08,'#b8995b');
  for(let x=146;x<242;x+=4)box(x,1.25,axis+side*6.48,.05,1.8,.06,'#cdc4ab');
 }
 // Stone ribs every 8 m and recessed lights between them.
 for(let x=146;x<=242;x+=8){
  const rib=new T.Mesh(new T.CylinderGeometry(1,1,.7,40,1,true,0,Math.PI),std(0xc6bda4,{side:T.DoubleSide}));
  rib.rotation.z=Math.PI/2;rib.scale.set(3.3,1,6.65);rib.position.set(x,4.3,axis);group.add(rib);
  for(const side of [-1,1])box(x,2.15,axis+side*6.42,.7,4.3,.22,'#c6bda4');
 }
 const glow=new T.MeshBasicMaterial({color:0xfff1c8});
 for(let x=150;x<242;x+=4){
  for(const zOff of [-2.4,2.4]){
   const y=4.3+3.4*Math.sqrt(1-(zOff/6.8)**2)-.12;
   const lamp=new T.Mesh(new T.BoxGeometry(1.8,.1,.34),glow);lamp.position.set(x,y,axis+zOff);group.add(lamp);
  }
 }
 // Wall sconces with brass arms.
 for(let x=152;x<240;x+=12)for(const side of [-1,1]){
  box(x,3.4,axis+side*6.3,.16,.3,.16,'#b8995b');
  const bulb=new T.Mesh(new T.SphereGeometry(.2,10,8),glow);bulb.position.set(x,3.7,axis+side*6.2);group.add(bulb);
 }
 // Road: asphalt, lane edges, double centre line, cat-eyes and a raised walkway each side.
 box(cx,.05,axis,len,.09,12,'#4b4e52');
 for(const side of [-1,1]){
  box(cx,.13,axis+side*5.5,len,.16,1.3,'#9a9d94');
  box(cx,.215,axis+side*4.95,len,.02,.12,'#dbc47a');
  const edge=mesh(new T.PlaneGeometry(len,.14),'#f1ede0',cx,.098,axis+side*4.9);edge.rotation.x=-Math.PI/2;
  for(const off of [-.16,.16]){const c=mesh(new T.PlaneGeometry(len,.09),'#e0b94a',cx,.099,axis+off);c.rotation.x=-Math.PI/2}
 }
 for(let x=145;x<243;x+=5)for(const side of [-1,1])box(x,.11,axis+side*2.6,.2,.04,.2,'#f6d56a');
 for(let x=146;x<242;x+=14){
  const arrow=mesh(new T.PlaneGeometry(2.6,.7),'#f1ede0',x,.1,axis+2.6);arrow.rotation.x=-Math.PI/2;
  const arrow2=mesh(new T.PlaneGeometry(2.6,.7),'#f1ede0',x+7,.1,axis-2.6);arrow2.rotation.x=-Math.PI/2;
 }
 // Emergency exits and fire points.
 const green=new T.MeshBasicMaterial({color:0x6bf09c});
 for(let x=170;x<=218;x+=24)for(const side of [-1,1]){
  box(x,2.1,axis+side*6.36,1.6,2.4,.12,'#2f4e3e');
  box(x,2.1,axis+side*6.28,1.3,2.1,.06,'#425f4f');
  const sign=new T.Mesh(new T.PlaneGeometry(1.2,.4),green);sign.position.set(x,3.5,axis+side*6.2);sign.rotation.y=side>0?Math.PI:0;group.add(sign);
  box(x+2,1.4,axis+side*6.3,.5,.8,.14,'#b83b32');
 }
 // Overhead sign at the boundary between the two towns.
 const c=document.createElement('canvas');c.width=1024;c.height=200;const g=c.getContext('2d');
 g.fillStyle='#1d4a3a';g.fillRect(0,0,1024,200);g.strokeStyle='#e9dcae';g.lineWidth=8;g.strokeRect(10,10,1004,180);
 g.fillStyle='#fff6d8';g.font='bold 54px Georgia';g.textAlign='center';g.textBaseline='middle';
 g.fillText('← PRESTIGE VILLAGE',265,100,470);g.fillText('WILLOW CREEK →',765,100,470);
 g.fillRect(509,28,6,144);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 for(const dir of [-1,1]){
  const board=new T.Mesh(new T.PlaneGeometry(7.2,1.4),new T.MeshBasicMaterial({map:tex,side:T.FrontSide}));
  board.position.set(cx+dir*.12,6.6,axis);board.rotation.y=dir>0?Math.PI/2:-Math.PI/2;group.add(board);
 }
 box(cx,7.5,axis,.1,1.6,.1,'#353b36');box(cx,6.6,axis,.2,1.5,7.3,'#17372e');
}
export function buildHighway(area,H){
 const {box,mesh}=H,axis=hillRegion.axis,group=area.group;
 // Ground under the hills so no sky or void shows between the towns.
 box(193,-.17,(hillRegion.z0+hillRegion.z1)/2,hillRegion.x1-hillRegion.x0,.3,hillRegion.z1-hillRegion.z0,'lawn');
 hillMesh(group);scatter(group);
 // The structural roof the hill sits on, and the thick outer walls.
 box(194,8.15,axis,104,.6,14.4,'slate');
 for(const side of [-1,1])box(194,4,axis+side*7.1,104,8,.8,'slate',true);
 tunnel(group,H);
 portal(group,-1);portal(group,1);
 // Wing walls, kerbs and planters flank each portal on its approach.
 for(const x of [142,246])for(const side of [-1,1]){
  box(x+(x<200?-1.6:1.6),1.6,axis+side*8.5,3.2,3.2,3,'#bdb394');
  box(x+(x<200?-1.6:1.6),3.28,axis+side*8.5,3.6,.26,3.4,'#e3d9bf');
 }
 // Approach lamps on both sides of each portal.
 for(const x of [134,254])for(const side of [-1,1]){
  box(x,2.1,axis+side*7.4,.12,4.2,.12,'#353b36');
  const lamp=new T.Mesh(new T.SphereGeometry(.34,12,8),new T.MeshBasicMaterial({color:0xfff1c8}));lamp.position.set(x,4.4,axis+side*7.4);group.add(lamp);
 }
}
