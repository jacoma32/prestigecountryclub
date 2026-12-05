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
  g.fillStyle={marble:'#e8e3d8',road:'#55575a',lawn:'#719153',brick:'#b49377',oak:'#8d694f',slate:'#485551'}[kind];g.fillRect(0,0,256,256);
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
  if(kind==='slate'){
   g.strokeStyle='rgba(23,32,33,.65)';g.lineWidth=2;
   for(let y=0;y<256;y+=22){
    g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();
    for(let x=(y%44?16:0);x<256;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+21);g.stroke()}
   }
  }
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
  map.repeat.set(kind==='lawn'?42:kind==='road'?18:kind==='marble'?7:3,kind==='lawn'?29:kind==='road'?2:3);
  return new T.MeshStandardMaterial({map,roughness:kind==='marble'?.26:.88});
 }
 for(const key of ['marble','road','lawn','brick','oak','slate'])materials.set(key,surface(key));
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
 function point(x,z,action,run,y=1.5){const p={x,z,y,action,run};area.points.push(p);return p}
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
 function door(x,z){
  const hinge=new T.Group();hinge.position.set(x-.85,0,z);group.add(hinge);
  const leaf=box(.85,1.32,0,1.7,2.64,.11,wood);
  const glass=box(.85,1.81,.066,1.17,1.12,.035,'#688887');
  const knob=box(1.48,1.08,.13,.08,.19,.12,brass);
  hinge.add(leaf,glass,knob);return {hinge,x,z};
 }
 function bench(x,z){
  for(let i=0;i<4;i++)box(x,.54,z+i*.13,2.45,.10,.105,'oak');
  for(const h of [.86,1.10])box(x,h,z-.11,2.45,.19,.10,wood);
  for(const dx of [-.87,.87]){box(x+dx,.26,z+.17,.11,.51,.46,pine);box(x+dx,.8,z-.14,.08,.72,.08,pine)}
  area.blocks.push([x-1.2,x+1.2,z-.19,z+.48]);
  point(x,z+.98,'sit on the bench',()=>{town.heading=0;town.seat=new T.Vector3(x,.62,z+.22)});
 }
 function road(x1,z1,x2,z2){
  const across=z1===z2,n=across?x2-x1:z2-z1,cx=(x1+x2)/2,cz=(z1+z2)/2;
  box(cx,.01,cz,across?n:12,.065,across?12:n,'road');
  for(let d=2;d<n-2;d+=7){
   const x=across?x1+d:x1,z=across?z1:z1+d;
   if(across?[-93,2,93].some(j=>Math.abs(j-x)<7):[12,78].some(j=>Math.abs(j-z)<7))continue;
   for(const offset of [-.14,.14])box(x+(across?0:offset),.052,z+(across?offset:0),across?3:.08,.009,across?.08:3,'#d5bf7f');
  }
 }
 function ellipse(x,z,rx,rz,inner,color,height){
  const m=mesh(new T.RingGeometry(inner,1,96),color,x,height,z);m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);
 }
 function exterior(id,label,x,z,w,d){
  const front=z+d/2;
  box(x,2,z-d/2,w,4,.2,'brick');for(const side of [-1,1]){
   box(x+side*w/2,2,z,.2,4,d,'brick');
   box(x+side*(w/4+.48),2,front,(w-1.92)/2,4,.2,id==='home'?'#c4c4ad':'brick');
  }
  area.blocks.push([x-w/2,x+w/2,z-d/2,front-.2]);
  box(x,3.35,front,1.94,1.3,.22,'brick');
  
  box(x,4.28,z,w+1,.1,d+1,pine);
  if(id==='home'||id==='club'){box(x-w*.28,4.95,z-1,.8,2.2,.95,'brick');box(x-w*.28,6.1,z-1,.99,.15,1.13,stone)}
  for(const side of [-1,1]){
   box(x+side*(w*.5-.14),2,front+.16,.19,4,.2,stone);
   box(x+side*w*.31,1.12,front+.24,2.85,.16,.52,stone);
   box(x+side*(w*.5-.48),1.45,front+.14,.09,2.9,.10,'#605b4c');
   for(let k=0;k<4;k++)box(x+side*(w*.28+k*.49),.44,front+.64,.57,.58,.75,'#506344');
  }
  box(x,4.1,z,w+.7,.25,d+.7,stone);
  const roof=mesh(new T.ConeGeometry(1,2,4),'slate',x,5.12,z);roof.rotation.y=Math.PI/4;roof.scale.set(w*.76,1,d*.78);
  box(x,.16,front+1,w*.73,.32,2,stone);
  const entry=door(x,front+.16);
  for(const s of [-1,1]){
   const wx=x+s*w*.31;box(wx,2,front+.1,2.5,1.65,.12,'#547573');
   box(wx,2,front+.19,.09,1.68,.09,linen);box(wx,2,front+.19,2.5,.09,.09,linen);
   column(x+s*2.15,1.64,front+1.55,.16,3.2,stone,.22);
  }
  box(x,3.31,front+.88,5.1,.27,2.45,stone);sign(label,x,3.60,front+.19,Math.min(6.2,w*.68));
  box(x,.025,(front+8)/2,3,.05,Math.abs(8-front),'#b7aa92');
  area[id+'Door']=entry;point(x,front+1.8,'enter '+label,()=>town.crossDoor(id)).door=true;
 }
 room('outside','Prestige Village',[-110,110,-59,92]);
 box(0,-.16,15,250,.3,174,'lawn');
 for(const z of [12,78])road(-105,z,105,z);
 for(const x of [-93,2,93])road(x,-46,x,86);
 for(const z of [4.9,19.1,70.9,85.1]){
  for(const [l,r] of [[-104,-100],[-86,-5],[9,86],[100,104]])box((l+r)/2,.04,z,r-l,.09,1.8,'#c9c2b2');
 }
 for(const x of [-93,2,93])for(const z of [12,78]){
  for(let n=-4;n<=4;n+=1.4)box(x+n,.058,z+7.5,.56,.012,1.75,'#e0dbcb');
 }
 // Civic square, central bronze and a separate tiered fountain.
 box(-42,.05,44,57,.12,40,'#c4baa3');
 for(let x=-68;x<=-16;x+=4)box(x,.116,44,.045,.012,40,'#a89e8a');
 for(let z=26;z<=62;z+=4)box(-42,.117,z,57,.012,.045,'#a89e8a');
 column(-52,.35,42,3.4,.5,stone);column(-52,1.08,42,2.65,1.1,'#515953');
 area.people.push({x:-52,z:42,y:1.63,statue:true,putting:true,scale:3.3});
 area.blocks.push([-55,-49,39,45]);sign('THE FINAL PUTT',-52,1.11,44.67,2.7);
 column(-30,.35,43,3.5,.5,stone);column(-30,.63,43,3.16,.12,'#579298');
 column(-30,1.32,43,.38,1.45,stone,.64);column(-30,1.99,43,1.48,.38,stone,.56);
 const jets=[];
 for(let k=0;k<12;k++){
  const a=k*Math.PI/6,c=Math.cos(a),d=Math.sin(a);
  const path=new T.QuadraticBezierCurve3(new T.Vector3(-30+c*.6,2.15,43+d*.6),new T.Vector3(-30+c*1.7,3.5,43+d*1.7),new T.Vector3(-30+c*2.65,.71,43+d*2.65));
  mesh(new T.TubeGeometry(path,18,.032,6,false),'#acd4d3',0,0,0);
  const drop=mesh(new T.SphereGeometry(.075,8,6),'#d6edef',0,0,0);drop.userData.dynamic=true;jets.push({drop,path});
 }
 town.jets=jets;area.blocks.push([-33.3,-26.7,39.7,46.3]);
 for(const [x,z] of [[-60,52],[-38,53],[-42,31],[42,66],[77,48]])bench(x,z);
 ellipse(46,44,24,16,0,'#b2ad89',.05);ellipse(46,44,23.5,15.5,0,'#507f83',.072);
 ellipse(46,44,29,20,.91,'#c8b994',.06);
 for(let k=0;k<28;k++){
  const a=k*.89,r=.85*Math.sqrt(random());const x=46+22*r*Math.cos(a),z=44+14*r*Math.sin(a);
  box(x,.079,z,1+random()*1.5,.008,.024,'#80a5a3');
 }
 area.lake={x:46,z:44,rx:24,rz:16};
 sign('LAKESIDE WALK',46,1.6,64.8,4);column(46,.7,64.7,.09,1.4,wood);
 person(-40,47,'Avery',['The statue captures the last putt of a championship round.','The lakeside path makes a full loop.']);
 exterior('home','Home',-45,-5,10,10);exterior('shop','Pro Shop',-12,-7,16,12);
 exterior('club','Clubhouse',28,-13,24,18);exterior('market','Market',54,-6,9,9);
 for(let x=-60;x<=60;x+=15){column(x,2.2,14.6,.074,4.4,pine);column(x,4.4,14.6,.25,.52,'#f5deb2');column(x,4.72,14.6,.32,.15,pine,.18)}
 for(const x of [-90,5,90]){
  column(x,1.46,22,.09,2.9,pine);sign('← CIVIC SQUARE     LAKE →',x,2.54,22.1,4.3);
 }
 const crown=new T.IcosahedronGeometry(1,2);
 for(let i=0;i<88;i++){
  const x=random()*170-84,z=i%2===0?87+random()*5:-28-random()*15,h=3+random()*2;
  if(Math.abs(x-2)<8)continue;
  column(x,h*.5,z,.13,h,wood,.28);
  const leaf=mesh(crown,i%3===0?'#4a6940':'#395b3b',x,h+.6,z);leaf.scale.set(2.3,h*.6,2);
  for(let j=0;j<3;j++){
   const angle=j*2.1+x;
   const branch=mesh(crown,j===1?'#536f42':'#446540',x+Math.sin(angle)*1.35,h-.2+j*.36,z+Math.cos(angle)*1.3);
   branch.scale.set(1.65,1.45,1.8);
  }
 }
 for(let i=0;i<18;i++){const hill=mesh(crown,'#6e855f',i*12-100,-4,-54-random()*12);hill.scale.set(17,8+random()*8,14)}
 person(-34,4,'Alex',['The pro shop is down the road. The fitter works in the simulator bay at the back.','Your round starts at the desk inside the clubhouse.']);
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
  area.door=door(0,d/2-.12);
  point(0,d/2-1,'go outside',()=>town.crossDoor('outside')).door=true;
 }
 interior('home','Your home',13,11,'oak');couch(-3,-2);table(3,-2);
 box(-4.7,.36,2,2.8,.64,1.8,wood,true);
 box(-4.7,.74,2,2.78,.22,1.78,linen);box(-5.6,.91,2,.66,.15,1.42,'#f4ebdb');
 box(-4.25,.88,2,1.72,.12,1.78,'#526e65');
 box(4.7,1.13,2,1.4,2.26,.7,'oak',true);sign('MEMBER PROFILE',4.7,2.59,2.4,2);
 point(4.7,2.75,'customize your golfer',()=>town.action('golfer'));
 point(3,-1,'change settings',()=>town.action('settings'));
 interior('shop','Pro Shop',24,22,'oak');
 counter(-4,-3,'PRO SHOP','shop the catalog',()=>town.action('store'));
 // Enclosed launch-monitor bay with projected fairway, hitting mat and overhead sensor.
 box(5,1.85,-9.9,7.8,3.7,.24,'#282e30',true);
 for(const x of [1.1,8.9])box(x,1.8,-8.3,.16,3.6,3.2,'#35423f',true);
 box(5,.055,-7.7,7.3,.11,4.2,'#446e4f');
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;const ctx=canvas.getContext('2d');
 const sky=ctx.createLinearGradient(0,0,0,256);sky.addColorStop(0,'#84acbf');sky.addColorStop(.46,'#d0dbcf');sky.addColorStop(.48,'#516d50');sky.addColorStop(1,'#68935c');ctx.fillStyle=sky;ctx.fillRect(0,0,512,256);
 ctx.fillStyle='#9fbd78';ctx.beginPath();ctx.moveTo(226,121);ctx.bezierCurveTo(413,151,88,170,36,256);ctx.lineTo(439,256);ctx.quadraticCurveTo(309,135,247,121);ctx.fill();
 ctx.fillStyle='#fff';ctx.fillRect(245,100,2,26);ctx.fillRect(246,100,12,7);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(7.35,3.25),new T.MeshBasicMaterial({map:texture}));screen.position.set(5,1.87,-9.74);group.add(screen);
 box(5,2.99,-7.7,.44,.22,.6,'#383c3a');box(6.3,.3,-6.6,.24,.59,.29,'#424644');
 sign('FITTING STUDIO',5,3.54,-7.2,3.35);point(5,-6,'fit a club in the simulator',()=>town.action('fit'));
 // Display-only putting surface, rimmed cup and sample balls.
 ellipse(-6,4.9,2.65,1.65,0,'#365d44',.09);ellipse(-6,4.9,2.54,1.54,0,'#74965d',.10);
 ellipse(-7,4.75,.09,.09,0,'#222c26',.12);column(-7,.56,4.75,.017,.88,linen);box(-6.83,.91,4.75,.32,.19,.025,linen);
 for(let i=0;i<4;i++)mesh(new T.SphereGeometry(.05,10,8),linen,-4.68+i*.13,.16,5.1);
 // Tubular clothes rail, triangular hangers and sleeved polos.
 for(const x of [-4,0])column(x,.94,-1,.035,1.88,brass);
 box(-2,1.92,-1,4.25,.065,.065,brass);
 for(let i=0;i<8;i++){
  const x=-3.75+i*.49,color=['#38544b','#ede0bd','#8a4f47','#3f5870'][i%4];
  for(const side of [-1,1]){
   const hanger=box(x,1.68,-1+side*.17,.03,.035,.41,wood);hanger.rotation.x=side*.47;
   const sleeve=box(x,1.35,-1+side*.31,.17,.29,.21,color);sleeve.rotation.x=-side*.42;
  }
  column(x,1.84,-1,.018,.15,brass);box(x,1.14,-1,.18,.81,.48,color);
 }
 area.blocks.push([-4.15,.15,-1.48,-.52]);
 for(let row=0;row<3;row++)for(let i=0;i<8;i++)mesh(new T.SphereGeometry(.07,10,8),linen,7.5+row*.19,1.26,-.28+i*.31);
 
 person(8,-4,'Morgan',['Each fitting costs 200 coins. Pick one club and a stat you want to improve.']);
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
 const lockerDoor=new T.Group();lockerDoor.position.set(7.55,0,-10.70);group.add(lockerDoor);
 lockerDoor.add(box(.45,1.13,0,.88,2.22,.08,'oak'),box(.73,1,.09,.055,.18,.06,brass));
 sign('MEMBER LOCKERS',8,2.85,-10.7,4);point(8,-9.8,'open your locker',()=>{
  town.motionTo(town.location.clone(),.45,()=>town.action('locker'),u=>{lockerDoor.rotation.y=-1.35*u});
  town.openLocker=lockerDoor;
 });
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
   if(!object.isMesh||object.userData.dynamic)continue;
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
