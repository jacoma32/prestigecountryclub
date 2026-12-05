import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// All positions use the same scale as the golfer and cart.
export function buildTown(town){
 let group,area;
 const materials=new Map(),boxes=new Map();
 const stone='#dbcab2',wood='#745039',pine='#274b40',brass='#ae905e',linen='#d7c9a7';
 let seed=431;
 const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 function surface(kind){
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d');
  g.fillStyle={marble:'#e8e3d8',road:'#55575a',lawn:'#719153',brick:'#b49377',oak:'#8d694f'}[kind];g.fillRect(0,0,256,256);
  for(let i=0;i<4300;i++){
   g.fillStyle=random()>.5?'rgba(255,255,240,.10)':'rgba(22,29,23,.12)';
   g.fillRect(random()*256,random()*256,kind==='oak'?15:2,kind==='lawn'?4:1);
  }
  if(kind==='marble')for(let i=0;i<16;i++){
   let x=random()*330-50;g.beginPath();g.moveTo(x,0);
   for(let y=0;y<=260;y+=8){x+=Math.sin(y/39+i)*3+random()*6;g.lineTo(x,y)}
   g.lineWidth=.3+random();g.strokeStyle='rgba(94,104,99,.32)';g.stroke();
  }
  if(kind==='brick')for(let y=0;y<256;y+=16){g.fillStyle='#c8b9a6';g.fillRect(0,y,256,1);for(let x=(y%32?16:0);x<256;x+=32)g.fillRect(x,y,1,16)}
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
  map.repeat.set(kind==='lawn'?42:kind==='road'?18:kind==='marble'?7:3,kind==='lawn'?29:kind==='road'?2:3);
  return new T.MeshStandardMaterial({map,roughness:kind==='marble'?.26:.88});
 }
 for(const key of ['marble','road','lawn','brick','oak'])materials.set(key,surface(key));
 function mat(color){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:color===brass?.35:.72,metalness:color===brass?.55:0}));
  return materials.get(color);
 }
 function mesh(geo,color,x,y,z){
  const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
 }
 function box(x,y,z,w,h,d,color,solid=false){
  const key=[w,h,d].join('/');if(!boxes.has(key))boxes.set(key,new T.BoxGeometry(w,h,d));
  const m=mesh(boxes.get(key),color,x,y,z);
  if(solid)area.blocks.push([x-w/2,x+w/2,z-d/2,z+d/2]);
  return m;
 }
 function column(x,y,z,r,h,color,r2=r){return mesh(new T.CylinderGeometry(r,r2,h,16),color,x,y,z)}
 function sign(label,x,y,z,w=4){
  const c=document.createElement('canvas');c.width=640;c.height=120;const g=c.getContext('2d');
  g.fillStyle='#17392f';g.fillRect(0,0,640,120);g.strokeStyle='#bc9e61';g.lineWidth=4;g.strokeRect(6,6,628,108);
  g.textAlign='center';g.fillStyle='#f3e7ca';g.font='bold 51px Georgia';g.fillText(label,320,78,596);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,w*120/640),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  m.position.set(x,y,z);group.add(m);
 }
 function point(x,z,action,run,y=1.5){area.points.push({x,z,y,action,run})}
 function person(x,z,name,lines){
  area.people.push({x,z,name});let line=0;
  point(x,z,'talk to '+name,()=>town.speak(name,lines[line++%lines.length]),1.95);
 }
 function room(id,label,bounds){
  group=new T.Group();group.visible=false;town.scene.add(group);
  area={id,label,group,bounds,points:[],blocks:[],people:[]};town.areas[id]=area;
 }
 function couch(x,z){
  box(x,.25,z,2.65,.48,.9,pine,true);box(x,.71,z-.43,2.65,.65,.18,pine);
  for(const dx of [-1.25,1.25])box(x+dx,.54,z,.16,.36,1,wood);
  for(const dx of [-.62,.62])box(x+dx,.52,z,1.15,.14,.77,'#536b57');
 }
 function table(x,z){
  column(x,.76,z,1,.12,wood);column(x,.36,z,.13,.72,brass);
  area.blocks.push([x-.9,x+.9,z-.9,z+.9]);
  for(const dx of [-1.35,1.35]){box(x+dx,.42,z,.58,.14,.62,linen);box(x+dx,.22,z,.30,.40,.32,wood)}
  column(x,.92,z,.12,.22,'#a7865b');
 }
 function counter(x,z,label,action,fn){
  box(x,.53,z,3.5,1.06,.88,'oak',true);box(x,1.09,z,3.68,.12,.99,'marble');
  sign(label,x,1.72,z-.63,2.95);point(x,z+.85,action,fn);
 }
 function exterior(id,label,x,z,w,d){
  const front=z+d/2;
  box(x,2,z,w,4,d,'brick',true);box(x,4.1,z,w+.7,.25,d+.7,stone);
  const roof=mesh(new T.ConeGeometry(1,2,4),pine,x,5.12,z);roof.rotation.y=Math.PI/4;roof.scale.set(w*.76,1,d*.78);
  box(x,.16,front+1,w*.73,.32,2,stone);
  box(x,1.34,front+.02,1.65,2.64,.15,wood);box(x+.51,1.25,front+.14,.09,.26,.12,brass);
  for(const s of [-1,1]){
   const wx=x+s*w*.31;box(wx,2,front+.1,2.5,1.65,.12,'#547573');
   box(wx,2,front+.19,.09,1.68,.09,linen);box(wx,2,front+.19,2.5,.09,.09,linen);
   column(x+s*2.15,1.64,front+1.55,.16,3.2,stone,.22);
  }
  box(x,3.31,front+.88,5.1,.27,2.45,stone);sign(label,x,3.60,front+.19,Math.min(6.2,w*.68));
  box(x,.025,(front+8)/2,3,.05,Math.abs(8-front),'#b7aa92');
  point(x,front+1.8,'enter '+label,()=>town.enterDoor(id,x,front+2.4));
 }
 room('outside','Prestige Village',[-65,65,-38,30]);
 box(0,-.16,-4,186,.3,112,'lawn');
 box(0,.018,9,136,.06,7,'road');for(let x=-62;x<64;x+=7)box(x,.056,9,2.8,.012,.11,linen);
 for(const z of [4.6,13.4])box(0,.06,z,136,.12,1.7,'#c4bdb1');
 exterior('home','Home',-45,-5,10,10);exterior('shop','Pro Shop',-12,-7,16,12);
 exterior('club','Clubhouse',28,-13,24,18);exterior('market','Market',54,-6,9,9);
 for(let x=-60;x<=60;x+=15){column(x,2.2,14.6,.074,4.4,pine);column(x,4.4,14.6,.25,.52,'#f5deb2');column(x,4.72,14.6,.32,.15,pine,.18)}
 const crown=new T.IcosahedronGeometry(1,2);
 for(let i=0;i<88;i++){
  const x=random()*146-73,z=i%2===0?18+random()*14:-28-random()*12,h=3+random()*2;
  column(x,h*.5,z,.13,h,wood,.28);
  const leaf=mesh(crown,i%3===0?'#4a6940':'#395b3b',x,h+.6,z);leaf.scale.set(2.3,h*.6,2);
  for(let j=0;j<3;j++){
   const angle=j*2.1+x;
   const branch=mesh(crown,j===1?'#536f42':'#446540',x+Math.sin(angle)*1.35,h-.2+j*.36,z+Math.cos(angle)*1.3);
   branch.scale.set(1.65,1.45,1.8);
  }
 }
 for(let i=0;i<18;i++){const hill=mesh(crown,'#6e855f',i*12-100,-4,-54-random()*12);hill.scale.set(17,8+random()*8,14)}
 person(-34,4,'Alex',['The pro shop is down the road. The fitter works at the second counter.','Your round starts at the desk inside the clubhouse.']);
 person(19,3,'Coach Timmy',['White arrows on the green point downhill.','Check the wind before choosing your club.']);
 sign('PRO SHOP     •     CLUBHOUSE    →',-39,1.9,2.9,4.4);
 column(-39,.87,2.85,.08,1.75,wood);
 const outdoors=area;
 function interior(id,label,w,d,floor){
  room(id,label,[-w/2+.55,w/2-.55,-d/2+.55,d/2-.55]);
  box(0,-.09,0,w,.18,d,floor);box(0,1.8,-d/2,w,3.6,.18,stone);
  for(const s of [-1,1]){box(s*w/2,1.8,0,.16,3.6,d,stone);box(s*w/2,1,0,.24,.12,d,wood)}
  for(let x=-w/2+2;x<w/2;x+=4){
   box(x,2.1,-d/2+.13,2.75,1.75,.12,'#829c9c');box(x,2.1,-d/2+.22,.09,1.78,.08,linen);
  }
  box(0,1.24,d/2-.12,1.7,2.48,.18,wood);
  point(0,d/2-1,'go outside',()=>town.exitDoor());
 }
 interior('home','Your home',13,11,'oak');couch(-3,-2);table(3,-2);
 box(-4.7,.36,2,2.8,.64,1.8,wood,true);
 box(-4.7,.74,2,2.78,.22,1.78,linen);box(-5.6,.91,2,.66,.15,1.42,'#f4ebdb');
 box(-4.25,.88,2,1.72,.12,1.78,'#526e65');
 box(4.7,1.13,2,1.4,2.26,.7,'oak',true);sign('MEMBER PROFILE',4.7,2.59,2.4,2);
 point(4.7,2.75,'customize your golfer',()=>town.action('golfer'));
 point(3,-1,'change settings',()=>town.action('settings'));
 interior('shop','Pro Shop',19,14,'oak');
 counter(-4,-3,'PRO SHOP','shop the catalog',()=>town.action('store'));
 counter(4,-3,'CLUB FITTING','fit a club',()=>town.action('fit'));
 person(6,-1,'Morgan',['Each fitting costs 200 coins. Pick one club and a stat you want to improve.']);
 for(let i=0;i<9;i++){column(-7+i*.39,1.17,-5.6,.022,1.5,'#abb5b6');box(-7+i*.39,1.96,-5.6,.18,.1,.11,'#616d70')}
 for(const x of [-7.7,7.7]){
  for(const y of [.45,1.12,1.8])box(x,y,1,1.2,.1,3.2,wood,true);
  for(let i=0;i<9;i++)box(x,.58+Math.floor(i/3)*.68,-.1+i%3*.86,.73,.16,.59,['#2e594c','#ded2aa','#a16f59'][i%3]);
 }
 interior('club','Prestige Clubhouse',30,24,'marble');
 for(const x of [-10,10])for(const z of [-7,3]){column(x,1.85,z,.29,3.7,stone,.37);column(x,.14,z,.49,.28,brass)}
 for(const z of [-6,3]){
  box(-5.8,1.45,z,.22,2.9,4.6,'oak',true);
  for(const offset of [-1.5,0,1.5])box(-5.8,2.3,z+offset,.26,.7,.89,'#a49d80');
 }
 for(const x of [-12,-6,0,6,12])for(const z of [-9,-3,3,9]){
  box(x,.009,z,5.97,.012,5.97,'marble');
 }
 column(0,.38,1,1.15,.76,'#343f39');column(0,.84,1,.96,.16,brass);area.people.push({x:0,z:1,y:.92,statue:true});
 area.blocks.push([-1.1,1.1,-.1,2.1]);
 counter(0,-7,'START YOUR ROUND','start your round',()=>town.action('courses'));
 counter(9,-5,'PCC OUTFITTER','shop PCC gear',()=>town.action('boutique'));
 for(let i=0;i<7;i++){box(5+i,1.13,-11,.91,2.26,.48,wood,true);box(5+i+.27,1,-10.73,.055,.18,.06,brass)}
 sign('MEMBER LOCKERS',8,2.85,-10.7,4);point(8,-9.8,'open your locker',()=>town.action('locker'));
 for(const x of [-12,-8]){couch(x,-7);couch(x,4)}
 for(const z of [-1,3,7])table(9,z);
 sign('MEMBERS LOUNGE',-9,2.9,-11.7,4.9);sign('DINING ROOM',10,2.4,7,3.2);
 person(-8,-4,'Riley',['A draw curves less than a hook. Try both on the range.','A bunker takes distance off your shot.']);
 person(6,6,'Jamie',['Welcome to the dining room. The terrace tables catch the afternoon sun.']);
 for(const x of [-12,-8])point(x,5,'sit in the lounge',()=>{town.heading=0;town.seat=new T.Vector3(x,.62,4)});
 point(-4,8,'visit the practice range',()=>town.action('range'));sign('PRACTICE RANGE',-4,1.75,8,2.5);
 interior('market','Village Market',12,10,'oak');counter(0,-2,'VILLAGE MARKET','speak to the shopkeeper',()=>town.speak('Harper','Fresh apples today. The clubhouse dining room is just down the road.'));
 for(let i=0;i<14;i++){const fruit=mesh(new T.SphereGeometry(.13,8,6),i%3?'#af4936':'#829c45',-1.4+i%7*.43,1.25,-2+Math.floor(i/7)*.27)}
 // Batch immobile scenery so a street full of trees and furniture still renders in few draws.
 for(const a of Object.values(town.areas)){
  const batches=new Map();
  for(const object of [...a.group.children]){
   if(!object.isMesh)continue;
   object.updateMatrix();
   const geometry=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();
   geometry.applyMatrix4(object.matrix);
   if(!batches.has(object.material))batches.set(object.material,[]);
   batches.get(object.material).push(geometry);object.removeFromParent();
  }
  for(const [material,parts] of batches){
   const merged=mergeGeometries(parts);
   const mesh=new T.Mesh(merged,material);mesh.castShadow=true;mesh.receiveShadow=true;a.group.add(mesh);
   for(const geometry of parts)geometry.dispose();
  }
 }
 return outdoors;
}
