import * as T from 'three';
import {panelWalls,ceiling,frontWall,windowPane,rug,plant,floorLamp} from './willow-interiors.js?v=wc3';
// Riverstone Hotel: a dressed lobby with six ground-floor rooms, a staircase to a second
// floor with twelve more, and one shared guest-room interior that takes its label from the door used.
export function furnishHotel(town,h){
 const {interior,room,box,column,counter,couch,sign,point,person,mesh}=h;
 const here={n:201,back:null};
 const walls='#eadfc7',ink='#3b5848';

 // ---------- Lobby ----------
 interior('willowInn','Riverstone Hotel',20,16,'oak',true);
 const lobby=town.areas.willowInn,lg=lobby.group;
 panelWalls(lg,20,16,{tint:walls,wainscot:ink});ceiling(lg,20,16);frontWall(lg,20,16,{tint:walls,winColor:'#7b3d3a'},lobby.blocks);
 for(const z of [-4.5,4.5])windowPane(lg,-9.8,2.15,z,2.1,1.5,Math.PI/2,{curtain:'#7b3d3a'});
 windowPane(lg,9.8,2.15,-4.5,2.1,1.5,-Math.PI/2,{curtain:'#7b3d3a'});
 rug(lg,0,1.6,7,5.6,'#2f5b46','#d9c28a');rug(lg,0,6.5,2.6,1.6,'#4a3425','#a9895a');
 rug(lg,-6,3,4.2,3.6,'#7a2f2c','#d9c28a');
 for(const [x,z] of [[-9,7],[9,7],[-9,-7],[9,-7]])plant(lg,x,z,1.2,lobby.blocks);
 floorLamp(lg,-9,.4);floorLamp(lg,4.6,7);
 // Reception and housekeeping, with the rooms behind them.
 counter(-4,-3.2,'Reception','visit hotel reception',()=>town.action('creek:hotel'));
 counter(4,-3.2,'Housekeeping','visit housekeeping',()=>town.action('creek:shift'));
 for(const x of [-4,4]){box(x,.65,-3.2,.4,.28,.16,'#b8995b');box(x-1.2,1.18,-3.0,.18,.12,.18,'#f4efe2')}
 person(-5.9,-4.6,'Avery',['Welcome to Riverstone. Room 201 is on the second floor, up the staircase.','Ground-floor rooms 101 to 106 are behind me, and rooms 201 to 212 are upstairs.']);
 person(2.2,-5,'Marta',['Housekeeping keeps rooms 202 and 203 for our helpers. Ask at the desk.']);
 sign('Riverstone Hotel',-9.78,2.75,-.8,3.2).rotation.y=Math.PI/2;
 // Lounge with a fireplace.
 box(-9.45,.95,-.8,.7,1.9,2.9,'#8a7a66',true);box(-9.08,.45,-.8,.12,.6,1.5,'#16100c');
 mesh(new T.PlaneGeometry(1.2,.5),0xff9a3c,-9.0,.42,-.8).rotation.y=Math.PI/2;
 box(-9.05,1.95,-.8,.9,.1,3.2,'#6e4f38');
 couch(-6,1.8);box(-6,.24,3.75,1.7,.42,.8,'oak',true);box(-6,.47,3.75,1.85,.06,.9,'marble');
 for(const x of [-8.3,-3.7]){box(x,.26,3.7,.9,.5,.9,'#536b57',true);box(x,.7,3.95,.9,.6,.16,'#536b57')}
 // Centrepiece table, luggage cart.
 column(0,.5,1.6,.85,.08,'#e6dcc3');column(0,.25,1.6,.14,.5,'#6e4f38');column(0,.95,1.6,.12,.35,'#8abfc9');
 for(const [dx,dy] of [[0,1.26],[.12,1.18],[-.12,1.2]])mesh(new T.SphereGeometry(.14,8,6),['#e9a3b3','#f2d56a','#fff4e0'][Math.abs(dx*8)|0],dx,dy,1.6);
 lobby.blocks.push([-.9,.9,.7,2.5]);
 box(2.9,.5,6.2,.8,.06,1.2,'#b8995b');for(const [dx,dz,c] of [[0,-.3,'#7a2f2c'],[.1,.25,'#365f4a']])box(2.9+dx,.82,6.2+dz,.55,.55,.4,c);
 box(2.9,1.35,5.6,.05,1.4,.05,'#b8995b');lobby.blocks.push([2.4,3.4,5.5,6.9]);
 // Staircase on the east side.
 for(let i=0;i<12;i++){
  const hh=(i+1)*.22,z=5.5-i*.42;
  box(8,hh/2,z,3,hh,.42,'oak');box(8,hh+.012,z,3.06,.03,.44,'#dbcab2');box(8,hh+.035,z,1.6,.015,.40,'#78493d');
 }
 box(8,2.5,-1.6,3,.28,3.4,'oak');box(8,2.66,-1.6,3.06,.04,3.44,'#dbcab2');box(8,2.69,-1.6,1.6,.015,3.2,'#78493d');
 const rail=box(6.45,2.78,3.0,.1,.12,5.7,'#6e4f38');rail.rotation.x=.434;
 for(let i=0;i<12;i+=2){const hh=(i+1)*.22;column(6.45,hh+.5,5.5-i*.42,.035,1,'#b8995b')}
 box(6.45,3.3,-1.6,.1,.12,3.4,'#6e4f38');
 lobby.blocks.push([6.4,9.5,.3,5.7],[6.4,9.5,-3.4,.3]);
 sign('Rooms 201 - 212',8,3.15,6.15,2.4).position.z=6.15;
 // Ground-floor rooms.
 const lobbyDoors=[];
 for(let k=0;k<6;k++){
  const x=-7.5+k*3,n=101+k;
  doorLeaf(box,sign,'n',x,-7.7,n);
  point(x,-6.7,'look into room '+n,()=>enter(n,()=>town.moveTo(town.areas.willowInn,x,-6.2,0)));
 }
 point(8,6.6,'go upstairs to rooms 201 to 212',()=>town.moveTo(town.areas.willowInnUpper,5.2,4.6,-Math.PI/2),1.5);

 // ---------- Second floor ----------
 room('willowInnUpper','Riverstone · Second floor',[-9.45,9.45,-7.45,7.45]);
 const upper=town.areas.willowInnUpper,ug=upper.group;
 box(0,-.09,0,20,.18,16,'oak');box(0,1.8,-8,20,3.6,.18,'#dbcab2');box(0,1.8,8,20,3.6,.18,'#dbcab2');
 for(const s of [-1,1])box(s*10,1.8,0,.16,3.6,16,'#dbcab2');
 panelWalls(ug,20,16,{tint:'#efe0cb',wainscot:'#623b34'});ceiling(ug,20,16);
 box(0,1.8,7.84,19.6,3.5,.05,'#efe0cb');box(0,.62,7.82,19.6,1.15,.07,'#623b34');box(0,1.23,7.8,19.6,.1,.11,'#b8995b');
 for(const x of [-7,-3.5,0,3.5])windowPane(ug,x,2.15,7.82,2.1,1.5,Math.PI,{curtain:'#7b3d3a'});
 for(const z of [-2.25,2.25])windowPane(ug,-9.8,2.15,z,1.5,1.5,Math.PI/2,{curtain:'#7b3d3a'});
 rug(ug,0,-.4,3.6,10.4,'#623b34','#d9c28a');rug(ug,0,3.6,6.4,3.4,'#2f5b46','#d9c28a');
 for(const [x,z] of [[-9,7],[-9,-7],[9,-7],[9,1]])plant(ug,x,z,1.2,upper.blocks);
 floorLamp(ug,-9,5.5);floorLamp(ug,5.2,-6.3);
 couch(-2.5,2.4);couch(2.5,2.4);box(0,.22,4.5,2.2,.4,.9,'oak',true);box(0,.44,4.5,2.35,.05,1.0,'marble');
 person(-6.2,4,'Bea',['Rooms 202 and 203 are on the housekeeping rota. The rest are made up for guests.','Mind the stairs, they are steeper than they look.']);
 // Landing opening, stairs down.
 box(8,.02,6,2.9,.02,3.2,'#1a1410');
 for(const [x,z,w,d] of [[8,4.35,3,.08],[6.5,6,.08,3.2]])box(x,1.0,z,w,.08,d,'#b8995b');
 for(const [x,z] of [[6.5,4.35],[9.5,4.35],[6.5,7.6]])column(x,.55,z,.07,1.1,'#b8995b');
 sign('Stairs down',8,2.6,7.76,2.4).rotation.y=Math.PI;
 point(8,5.6,'go downstairs to the lobby',()=>town.moveTo(town.areas.willowInn,5.0,6.0,-Math.PI/2),1.5);
 const deliver={202:1,203:2};
 const upperDoors=[];
 for(let k=0;k<6;k++)upperDoors.push(['n',-7.5+k*3,-7.7,201+k]);
 for(let k=0;k<3;k++)upperDoors.push(['e',9.7,-4.5+k*3,207+k]);
 for(let k=0;k<3;k++)upperDoors.push(['w',-9.7,-4.5+k*4.5,210+k]);
 for(const [wall,x,z,n] of upperDoors){
  doorLeaf(box,sign,wall,x,z,n);
  const px=wall==='n'?x:wall==='e'?8.6:-8.6,pz=wall==='n'?-6.7:z;
  const yaw=wall==='n'?0:wall==='e'?-Math.PI/2:Math.PI/2;
  const back=()=>town.moveTo(town.areas.willowInnUpper,px,pz+(wall==='n'?.5:0),yaw);
  if(n===201)point(px,pz,'open your room, 201',()=>{enter(201,back,true)});
  else if(deliver[n])point(px,pz,'deliver fresh linen',()=>town.action('creek:delivery'+deliver[n]));
  else point(px,pz,'look into room '+n,()=>enter(n,back));
 }

 // ---------- Guest room ----------
 interior('willowSuite','Riverstone · Room 201',10,9,'oak',true);
 const suite=town.areas.willowSuite,sg=suite.group;
 panelWalls(sg,10,9,{tint:'#e1e5e0',wainscot:'#354856'});ceiling(sg,10,9);frontWall(sg,10,9,{tint:'#e1e5e0',winColor:'#354856'},suite.blocks);
 for(const s of [-1,1])windowPane(sg,s*4.8,2.1,-1.2,1.8,1.4,s>0?-Math.PI/2:Math.PI/2,{curtain:'#354856'});
 rug(sg,-1,.3,5.6,5.2,'#354856','#d9c28a');
 box(-1,.36,-1.5,3,.72,4.1,'oak',true);box(-1,.77,-1.5,3.05,.18,4.05,'#d8d1b9');box(-1,.9,-.8,3.1,.16,2.5,'#416456');
 box(-1,.96,-2.9,2,.20,.7,'#fff5df');box(-1,1.2,-3.5,3.3,1.5,.14,'#5b3f2b');
 for(const x of [-3.1,1.1]){box(x,.3,-3.2,.7,.6,.6,'oak',true);box(x,.72,-3.2,.08,.25,.08,'#b8995b');mesh(new T.SphereGeometry(.16,10,8),0xffe7b0,x,.98,-3.2)}
 box(3.8,1.2,-1.5,1.1,2.4,2.4,'#6e4f38',true);box(3.3,1.2,-1.5,.04,2.2,2.2,'#8d694f');
 box(3.9,.38,2.1,1.4,.76,.7,'oak',true);box(3.9,.8,2.1,1.5,.06,.8,'marble');
 box(3.1,.26,2.3,.6,.5,.6,'#536b57');box(3.1,.7,2.0,.6,.6,.12,'#536b57');
 box(-1,2.25,-4.31,2.4,1.2,.05,'#b8995b');box(-1,2.25,-4.28,2.2,1.0,.05,'#8abfc9');
 plant(sg,-4.1,3.2,1.1,suite.blocks);floorLamp(sg,4.2,-3.4);
 const restLabel='rest in the suite';
 point(1,-1,restLabel,()=>here.n===201?town.action('creek:rest'):town.speak('Riverstone','Room '+here.n+' is made up for the next guest. Book room 201 at reception to stay the night.'));
 sign('Riverstone Hotel',-1,2.95,-4.28,3);
 const out=suite.points[0];out.action='leave the room';out.run=()=>here.back?.();

 function enter(n,back,booked){
  here.n=n;here.back=back;suite.label='Riverstone · Room '+n;
  if(booked)town.action('creek:suite');else town.moveTo(suite,0,2.2,Math.PI);
 }
}

// A framed door with number plate set into the wall. wall: n = back, e = east, w = west.
function doorLeaf(box,sign,wall,x,z,n){
 if(wall==='n'){
  box(x,1.4,z-.06,2.15,2.8,.05,'#f4efe2');box(x,1.3,z,1.8,2.6,.1,'#6e4f38');box(x,1.3,z+.055,1.5,2.3,.02,'#7d5a42');
  box(x+.7,1.05,z+.09,.09,.09,.06,'#b8995b');sign('Room '+n,x,2.95,z+.09,1.4);
 }else{
  const s=wall==='e'?-1:1;
  box(x-s*.06,1.4,z,.05,2.8,2.15,'#f4efe2');box(x,1.3,z,.1,2.6,1.8,'#6e4f38');box(x+s*.055,1.3,z,.02,2.3,1.5,'#7d5a42');
  box(x+s*.09,1.05,z+.7,.06,.09,.09,'#b8995b');sign('Room '+n,x+s*.09,2.95,z,1.4).rotation.y=s>0?Math.PI/2:-Math.PI/2;
 }
}
