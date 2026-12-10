import * as T from 'three';
import {paintedSign} from './willow-signs.js?v=emb1';
import {addRangeDecor} from './range-decor.js';
const crestHref=new URL('../assets/willow-crest.webp?v=crest1',import.meta.url).href;
const crestLoader=new T.TextureLoader();
const cream='#efe5ca',stoneHex='#d9ccb2',green='#1f4a3a',brassHex='#b8995b',glassHex='#547573';
function crestTexture(){const t=crestLoader.load(crestHref);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function crestPlane(group,size,x,y,z,rot={}){
 const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshStandardMaterial({map:crestTexture(),transparent:true,alphaTest:.08,roughness:1}));
 m.position.set(x,y,z);Object.assign(m.rotation,rot);group.add(m);return m;
}
function canvasPlane(group,w,h,pxW,pxH,draw,x,y,z,rotY=0){
 const c=document.createElement('canvas');c.width=pxW;c.height=pxH;draw(c.getContext('2d'),pxW,pxH);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false}));
 m.position.set(x,y,z);m.rotation.y=rotY;group.add(m);return m;
}
// A painted fairway view: practice range with yardage flags, or the first tee.
function fairwayView(g,w,h,kind){
 const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#8fb6c8');sky.addColorStop(.5,'#d8e2d2');sky.addColorStop(.52,'#6f9a62');sky.addColorStop(1,'#487a4d');
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 g.fillStyle='#3f6b4c';for(let x=-20;x<w+30;x+=34){const r=20+(x*7%13);g.beginPath();g.arc(x,h*.5,r,Math.PI,0);g.fill()}
 for(let i=0;i<9;i++){g.fillStyle=i%2?'#5d9158':'#69a062';g.beginPath();g.moveTo(w*.5-30+i*0,h*.52);g.lineTo(w*(.02+i*.12),h);g.lineTo(w*(.14+i*.12),h);g.lineTo(w*.5+30,h*.52);g.closePath();g.globalAlpha=.55;g.fill();g.globalAlpha=1}
 g.fillStyle='#fff7df';g.font='bold '+Math.round(h*.1)+'px Georgia';g.textAlign='center';
 if(kind==='range'){
  [[.18,'50'],[.38,'100'],[.62,'150'],[.82,'200']].forEach(([u,t],i)=>{
   const x=w*u,y=h*(.62-i*.04);g.fillStyle='#e8dfc2';g.fillRect(x-2,y-h*.22,4,h*.22);
   g.fillStyle='#cf4d3d';g.beginPath();g.moveTo(x+2,y-h*.22);g.lineTo(x+h*.14,y-h*.18);g.lineTo(x+2,y-h*.14);g.fill();
   g.fillStyle='#fff7df';g.fillText(t,x,y+h*.1);
  });
 }else{
  g.fillStyle='#e8dfc2';g.fillRect(w*.5-2,h*.3,4,h*.2);g.fillStyle='#cf4d3d';g.beginPath();g.moveTo(w*.5+2,h*.3);g.lineTo(w*.5+h*.14,h*.34);g.lineTo(w*.5+2,h*.38);g.fill();
  g.fillStyle='#fff7df';g.fillText('HOLE 1 · 365 YDS',w*.5,h*.92);
 }
}
function cart(box,column,x,z,color='#e8e0c8'){
 box(x,.55,z,1.3,.4,2.3,color,true);box(x,.95,z+.2,1.0,.14,.5,'#2c332f');box(x,1.2,z+.45,1.0,.5,.12,'#2c332f');
 box(x,1.9,z,1.4,.1,1.6,'#1f4a3a');
 for(const sx of [-.62,.62])for(const sz of [-.65,.65]){box(x+sx,1.25,z+sz,.05,1.3,.05,'#a6aca4');const w=column(x+sx*1.1,.3,z+sz*1.05,.3,.18,'#252927');w.rotation.z=Math.PI/2}
 box(x,.32,z-1.3,.9,.4,.3,'#8b9390');
}
export function buildClubExterior(town,area,H,v){
 const {box,mesh,column,door,point}=H;
 const {id,name,x,z,w,d}=v,front=z+d/2;
 (area.mapBuildings??=[]).push({id,x,z,w,d});
 // Ground floor shell with a doorway gap, as at the Prestige clubhouse.
 box(x,2.1,z-d/2,w,4.2,.22,cream);
 const doorGap=1.94,segW=w/2-doorGap/2,segX=w/4+doorGap/4;
 for(const s of [-1,1]){
  box(x+s*w/2,2.1,z,.22,4.2,d,cream);
  box(x+s*segX,2.1,front,segW,4.2,.22,cream);
 }
 box(x,3.55,front,doorGap,1.3,.22,cream);
 area.blocks.push([x-w/2,x+w/2,z-d/2,front-.2]);
 // Second storey, belt cornice, eaves and hip roof.
 box(x,5.95,z,w-.7,3.5,d-.8,cream);
 box(x,4.26,z,w+.7,.28,d+.7,stoneHex);box(x,7.82,z,w+1,.3,d+1,stoneHex);
 const roofGeo=new T.ConeGeometry(1,2,4).rotateY(Math.PI/4);const roof=mesh(roofGeo,'slate',x,9.6,z);roof.scale.set(w*.76,1.6,d*.8);
 box(x,10.1,z,3.8,2,3.8,cream);
 const cupola=mesh(new T.ConeGeometry(3.3,2.2,4),'#1d4b3a',x,11.95,z);cupola.rotation.y=Math.PI/4;
 column(x,13.9,z,.05,2.6,'#cfc7af');
 const flag=box(x+.6,14.7,z,1.2,.7,.05,green);
 box(x-w*.3,9,z-2,1.3,3,1.3,'brick');box(x-w*.3,10.6,z-2,1.6,.2,1.6,stoneHex);
 box(x+w*.3,9,z-2,1.3,3,1.3,'brick');box(x+w*.3,10.6,z-2,1.6,.2,1.6,stoneHex);
 // Ground-floor windows, upper-floor windows and side windows.
 for(const dx of [-13.4,-10.2,-7,7,10.2,13.4]){
  box(x+dx,2.15,front+.1,2.4,2.1,.12,glassHex);
  box(x+dx,2.15,front+.19,.09,2.12,.09,cream);box(x+dx,2.15,front+.19,2.4,.09,.09,cream);
  box(x+dx,1.02,front+.26,2.7,.16,.46,stoneHex);
 }
 const upper=front-.4;
 for(let dx=-14;dx<=14;dx+=3.5){
  if(Math.abs(dx)<1)continue;
  box(x+dx,5.9,upper+.1,1.9,1.9,.18,glassHex);
  box(x+dx,5.9,upper+.2,.08,1.9,.08,cream);box(x+dx,5.9,upper+.2,1.9,.08,.08,cream);
  box(x+dx,4.85,upper+.2,2.2,.14,.4,stoneHex);
 }
 for(const s of [-1,1])for(const dz of [-4.5,0,4.5]){
  box(x+s*(w/2+.02),2.1,z+dz,.1,2,1.8,glassHex);
  box(x+s*(w/2-.34),5.9,z+dz,.1,1.9,1.8,glassHex);
 }
 crestPlane(H.group(),2.9,x,6.65,upper+.16);
 // Carriage porch, steps and the painted club sign.
 box(x,3.9,front+2.2,15,.4,4.4,stoneHex);
 for(const dx of [-6.4,-3.9,3.9,6.4]){column(x+dx,1.95,front+4,.34,3.7,stoneHex,.41);column(x+dx,.2,front+4,.53,.35,stoneHex)}
 box(x,.12,front+2.2,15,.24,4.4,stoneHex);
 box(x,.16,front+4.85,w*.5,.32,.9,stoneHex);
 for(const dx of [-5.6,5.6])box(x+dx,5.05,front+4.55,.14,2.2,.14,'#353b36');
 box(x,5.3,front+4.45,10.9,2.46,.14,brassHex);
 paintedSign(H.group(),'club',x,5.3,front+4.54,10.7,'Willow Creek Country Club','flag');
 for(const s of [-1,1])for(let k=0;k<5;k++)box(x+s*(w*.34+k*.52),.44,front+.7,.58,.58,.75,'#506344');
 area.vehicleBlocks.push([x-w/2,x+w/2,z-d/2,front+5.6]);
 const entry=door(x,front+.16);area[id+'Door']=entry;
 point(x,front+2.2,'enter '+name,()=>town.crossDoor(id)).door=true;
 return {front};
}
export function furnishClub(town,H,v){
 const {interior,room,staircase,box,column,counter,table,couch,sign,point,person,mesh}=H;
 interior('willowClub','Willow Creek Country Club',36,29,'marble');
 const a=town.areas.willowClub,g=a.group;
 // Carpet runner with the club crest.
 box(0,.041,8.7,4.4,.055,8.5,'#27493b');
 for(const x of [-2,2])box(x,.073,8.7,.045,.011,8.3,brassHex);
 crestPlane(g,3.6,0,.085,9,{x:-Math.PI/2});
 for(const x of [-10,10])for(const z of [-7,3]){column(x,1.85,z,.29,3.7,stoneHex,.37);column(x,.14,z,.49,.28,brassHex)}
 for(const x of [-12,-6,0,6,12])for(const z of [-9,-3,3,9])box(x,.009,z,5.97,.012,5.97,'marble');
 // Club crest banners on both side walls and a painted board behind the starter.
 for(const [x,rot] of [[-17.8,Math.PI/2],[17.8,-Math.PI/2]])crestPlane(g,2.5,x,2.3,-1,{y:rot});
 paintedSign(g,'club',0,2.45,-14.2,8.4,'Willow Creek Country Club','flag');
 // Starter desk.
 counter(0,-7,'Start your round','start a Willow Creek round',()=>town.action('willowCourses'));
 person(2.6,-8.6,'Morgan',['River Bends has the most water. Heron Bluffs has the strongest wind. Mill Meadow rewards a careful approach.','Pick your course at the desk and your round begins right there.']);
 // Driving range: three hitting bays facing a painted fairway.
 canvasPlane(g,12.6,2.6,1024,210,(c,w,h)=>fairwayView(c,w,h,'range'),-11,1.95,-14.24);
 sign('PRACTICE RANGE',-11,3.42,-14.2,3.6);
 for(const x of [-14.5,-11,-7.5]){
  box(x,.06,-11.4,2.5,.12,2.9,'#2f6a45');box(x,.13,-11.6,.5,.02,.5,'#fff7df');
 }
 for(const x of [-16.2,-12.75,-9.25,-5.8])box(x,1,-11.4,.1,2,3.2,'#3a403d');
 box(-11,.55,-9.2,10.9,1.1,.12,'#c9bd9f');box(-11,1.18,-9.2,11.1,.07,.2,'oak');
 addRangeDecor(g,[-4.5,0,-6.3],[-16.3,0,-6.2]);
 a.blocks.push([-5.55,-3.2,-7.1,-5.5]);
 sign('PRACTICE RANGE',-11,1.75,-9.1,2.9);
 for(const x of [-14.5,-11,-7.5])point(x,-8.1,'visit the practice range',()=>town.action('range'));
 point(-16.2,-4.4,'drive the range ball picker',()=>town.action('picker'));
 person(-4.4,-9.8,'Dale',['Three bays are open. Stand at any mat and press Space to start hitting balls.']);
 // Creek Café.
 counter(-12,-1.6,'CREEK CAFÉ','see the café menu',()=>town.action('dine:creekCafe'));
 box(-12,1.25,-2.9,2.8,.18,.45,'#b79f78');box(-12.6,1.45,-2.9,.5,.4,.4,'#43484a');box(-11.5,1.4,-2.9,.9,.3,.5,'#a8aeab');
 box(-10.2,1.48,-1.6,1.1,.52,.56,'#8e9a98');box(-10.2,1.74,-1.6,1.2,.05,.62,'#e5dfc9');
 for(const x of [-14.3,-9.7]){column(x,.52,-0.55,.2,.07,'#53473d');column(x,.26,-0.55,.04,.52,'#53473d')}
 table(-15,3.6);table(-9,3.6);table(-12,8.2);
 person(-12,-3.6,'Jules',['Fresh coffee, donuts and pastries are at the counter. Coffee, donuts and little treats are all on the menu, and each one gives you a boost on your next round.']);
 // Lounge on the right-hand side, clear of the stairs.
 couch(6,-2);couch(6,3.5);box(6,.3,.7,1.6,.6,1.1,'oak',true);
 // WCCC outfitter, the club's own shirts and bags.
 counter(9,-10.6,'WCCC OUTFITTER','shop WCCC shirts and bags',()=>town.action('brand:willowClub'));
 for(let i=0;i<4;i++){const c=['#2f5b46','#e8dcc3','#27394f','#8da38a'][i];box(5.6+i*1.05,2.2,-13.5,.9,.95,.12,c);box(5.6+i*1.05,2.75,-13.5,.14,.2,.14,'#b8995b')}
 for(let i=0;i<3;i++){column(12.4+i*.85,1.1,-13.3,.24,1.4,['#2f5b46','#27394f','#d9cfb4'][i],.28);box(12.4+i*.85,1.45,-13.0,.2,.5,.3,'#b8995b')}
 box(9,.1,-13.35,8.6,.2,.9,'#c9bd9f',true);
 // Staircase to the second floor.
 staircase('UPSTAIRS TERRACE',()=>town.moveTo(town.areas.willowClubUpper,0,4,Math.PI));
 person(2,-4.8,'Lee',['Welcome to Willow Creek. The café is on the left and the range bays are behind it. The WCCC outfitter is on the right.']);
 // Second floor: terrace lounge.
 room('willowClubUpper','Willow Creek · Upper Terrace',[-9,9,-7,7]);
 const up=town.areas.willowClubUpper,ug=up.group;
 box(0,-.12,0,19,.24,15,'oak');box(0,2,-7.3,19,4,.22,'#e3d8bc');
 for(const s of [-1,1])box(s*9.3,2,0,.22,4,15,'#e3d8bc');
 canvasPlane(ug,5.4,2.5,1024,470,(c,w,h)=>fairwayView(c,w,h,'tee'),0,2.05,-7.1);
 for(const x of [-6.4,6.4])canvasPlane(ug,2.8,2.5,512,470,(c,w,h)=>fairwayView(c,w,h,'range'),x,2.05,-7.1);
 for(const x of [-9.4,-3.1,3.1,9.4]){box(x/1.0,2.05,-7.06,.35,2.9,.2,'#1f4a3a')}
 sign('UPPER TERRACE',0,3.55,-7,4.2);
 crestPlane(ug,3.6,0,.01,1,{x:-Math.PI/2});
 couch(-5,1);couch(5,1);table(-4,-3.4);table(4,-3.4);
 // Trophy cases on the side walls.
 for(const s of [-1,1]){
  box(s*8.7,.55,3,.7,1.1,3.2,'oak',true);box(s*8.7,1.6,3,.5,1.2,3,'#7fa09f');
  for(let k=0;k<3;k++){column(s*8.7,1.25,1.9+k*1.1,.16,.34,'#d6b04f',.1);mesh(new T.SphereGeometry(.13,10,8),'#d6b04f',s*8.7,1.5,1.9+k*1.1)}
 }
 person(-2,-4.4,'Quinn',['The terrace overlooks the whole round. Downstairs, the starter desk is ready when you are.']);
 point(0,5,'return to the staircase',()=>town.moveTo(town.areas.willowClub,15,3.7,0));
 point(-5,2.2,'sit on the terrace',()=>{town.heading=0;town.seat=new T.Vector3(-4.35,.62,1)});
}
