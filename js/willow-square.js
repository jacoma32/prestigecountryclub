import * as T from 'three';
import {paintedSign} from './willow-signs.js?v=signs1';
import {creekSquare,creekRing,squareStreets,feederX} from './willow-directory.js?v=lookout1';
const stoneHex='#d9ccb2',trimHex='#213e31';
function disc(mesh,r,color,y,inner=0){
 const m=mesh(inner?new T.RingGeometry(inner,r,96):new T.CircleGeometry(r,96),color,creekSquare[0],y,creekSquare[1]);
 m.rotation.x=-Math.PI/2;m.receiveShadow=true;return m;
}
function clockFace(size){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 g.fillStyle='#f6ecd0';g.beginPath();g.arc(256,256,250,0,Math.PI*2);g.fill();
 g.strokeStyle='#b8995b';g.lineWidth=16;g.stroke();g.strokeStyle='#213e31';g.lineWidth=5;g.beginPath();g.arc(256,256,222,0,Math.PI*2);g.stroke();
 g.fillStyle='#213e31';g.font='bold 58px Georgia';g.textAlign='center';g.textBaseline='middle';
 for(let i=1;i<=12;i++){const a=i*Math.PI/6;g.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i-1],256+Math.sin(a)*182,256-Math.cos(a)*182)}
 for(let i=0;i<60;i++){const a=i*Math.PI/30,r0=i%5?212:200;g.lineWidth=i%5?2:4;g.beginPath();g.moveTo(256+Math.sin(a)*r0,256-Math.cos(a)*r0);g.lineTo(256+Math.sin(a)*222,256-Math.cos(a)*222);g.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
// A bench that faces east (face=1) or west (face=-1); the seat turns the golfer to match.
export function sideBench(town,area,{box,point},x,z,face){
 for(let i=0;i<4;i++)box(x+face*i*.13,.54,z,.105,.10,2.45,'oak');
 for(const h of [.86,1.10])box(x-face*.11,h,z,.10,.19,2.45,'#745039');
 for(const dz of [-.87,.87]){box(x+face*.17,.26,z+dz,.46,.51,.11,'#274b40');box(x-face*.14,.8,z+dz,.08,.72,.08,'#274b40')}
 area.blocks.push([Math.min(x-.19,x+.48*face)-.1,Math.max(x+.48*face,x-.19)+.1,z-1.2,z+1.2]);
 point(x+face*.98,z,'sit on the bench',()=>{town.heading=face*Math.PI/2;town.seat=new T.Vector3(x+face*.22,.62,z)});
}
export function buildClockSquare(town,area,{box,mesh,column,sign,point,person,bench,picnic,streetLamp,road,guidepost}){
 const [cx,cz]=creekSquare,{island,outer}=creekRing,mid=(island+outer)/2,POOL=8.9;
 // Two spur streets run straight into the ring, so the circle has four approaches like Founders Circle.
 for(const segment of squareStreets)road(...segment);
 for(const x of feederX)for(const z of [-16,cz,18])box(x,.009,z,12,.064,12,'road');
 // Ring road, painted lane, kerb, paved apron and the planted island.
 disc(mesh,outer,'#54575a',.048,island);

 for(let k=0;k<36;k++){
  const a=k*Math.PI/18,paint=mesh(new T.PlaneGeometry(.12,2.1),'#ecdfbf',cx+mid*Math.cos(a),.056,cz+mid*Math.sin(a));
  paint.rotation.order='YXZ';paint.rotation.x=-Math.PI/2;paint.rotation.y=-a;
 }
 // Zebra crossings, stop lines and yield triangles on each approach, as on the Prestige ring.
 const linen='#f1ebd8';
 for(const side of [-1,1])for(const row of [cz]){
  for(let n=-4.8;n<=4.8;n+=1.35)box(cx+side*(outer+4),.065,row+n,2.2,.014,.66,linen);
  box(cx+side*(outer+1.6),.064,row+(side>0?-1:1)*3,.4,.014,5.8,linen);
  for(let n=-4.2;n<=4.2;n+=2.1){const tri=mesh(new T.CircleGeometry(.45,3),linen,cx+side*(outer+.6),.062,row+n);tri.rotation.x=-Math.PI/2;tri.rotation.z=side>0?Math.PI/2:-Math.PI/2}
 }
 for(const side of [-1,1]){
  const z0=cz+side*(outer+4);
  for(let n=-4.8;n<=4.8;n+=1.35)box(cx+n,.065,z0,.66,.014,2.2,linen);
  box(cx+(side>0?1:-1)*0,.064,cz+side*(outer+1.6),5.8,.014,.4,linen);
  for(let n=-4.2;n<=4.2;n+=2.1){const tri=mesh(new T.CircleGeometry(.45,3),linen,cx+n,.062,cz+side*(outer+.6));tri.rotation.x=-Math.PI/2;tri.rotation.z=side>0?Math.PI:0}
 }
 disc(mesh,island+.5,'#e6dcc4',.062);disc(mesh,island,'#c8bc9f',.066);disc(mesh,island-1.3,'#7ea35d',.07);
 disc(mesh,POOL+1.4,'#d3c5a8',.074);disc(mesh,POOL+1.1,'#b8995b',.077,POOL+.95);
 // Stone footpath ring through the planting, with four paths to the pool; the south one is the tower causeway.
 disc(mesh,(island+POOL+1.4)/2+.5,'#d8cdb2',.076,(island+POOL+1.4)/2-.5);
 for(const [dx,dz] of [[1,0],[0,1]])box(cx,.078,cz,dx?island*2-2.6:3.2,.012,dz?island*2-2.6:3.2,'#d3c5a8');
 for(let k=0;k<44;k++){
  const a=k*Math.PI/22,q=((a%(Math.PI/2))+Math.PI/2)%(Math.PI/2);if(Math.min(q,Math.PI/2-q)<.19)continue;
  const bush=mesh(new T.SphereGeometry(.52,10,7),k%3?'#4f7a46':'#5f8a4f',cx+Math.cos(a)*(island-.9),.28,cz+Math.sin(a)*(island-.9));bush.scale.y=.7;
  if(k%2===0)mesh(new T.SphereGeometry(.14,8,6),['#e4b94f','#d86b6b','#f1e6d0'][k%3],cx+Math.cos(a)*(island-.9),.62,cz+Math.sin(a)*(island-.9));
 }
 area.creekRoundabout={x:cx,z:cz,island};
 // The fountain basin: a low stone wall with an opening on the south, water, and arching jets.
 const SOUTH=Math.PI/2,GAP=.2;
 for(let k=0;k<72;k++){
  const a=k*Math.PI/36;if(Math.abs(Math.atan2(Math.sin(a-SOUTH),Math.cos(a-SOUTH)))<GAP+.04)continue;
  const wall=box(cx+Math.cos(a)*(POOL-.2),.27,cz+Math.sin(a)*(POOL-.2),.9,.54,.62,stoneHex);wall.rotation.y=-(a+Math.PI/2);
 }
 const water=mesh(new T.CircleGeometry(POOL-.5,64,SOUTH*-1+GAP-Math.PI*2*0+0,Math.PI*2-GAP*2),'#609399',cx,.46,cz);water.rotation.x=-Math.PI/2;water.rotation.z=0;
 town.jets??=[];
 for(let k=0;k<8;k++){
  const a=k*Math.PI/4,c=Math.cos(a),d=Math.sin(a);
  if(Math.abs(Math.atan2(Math.sin(a-SOUTH),Math.cos(a-SOUTH)))<.22)continue;
  const path=new T.QuadraticBezierCurve3(new T.Vector3(cx+c*6.2,1.8,cz+d*6.2),new T.Vector3(cx+c*7.2,3.9,cz+d*7.2),new T.Vector3(cx+c*8.0,.5,cz+d*8.0));
  mesh(new T.TubeGeometry(path,18,.034,6,false),'#b5dcdb',0,0,0);
  const drop=mesh(new T.SphereGeometry(.07,8,6),'#dfefee',0,0,0);
  drop.userData.dynamic=true;town.jets.push({drop,path});
 }
 // Keep the basin solid outside the raised deck and its southern stairway.
 const deck=3.5,rise=3.6,foot=14.3,halfStair=1.3;
 for(let z=-POOL;z<POOL;z+=.25){
  const hw=Math.sqrt(Math.max(0,POOL*POOL-z*z));
  const gap=z>=deck?halfStair:z>=-deck?deck:0;
  if(hw>gap)for(const side of [-1,1]){
   const ends=[cx+side*hw,cx+side*gap].sort((a,b)=>a-b);
   area.blocks.push([...ends,cz+z,cz+z+.25]);
  }
 }
 const block=(x1,x2,z1,z2)=>area.blocks.push([cx+x1,cx+x2,cz+z1,cz+z2]);
 block(-1.22,1.22,-1.22,1.22);
 box(cx,rise-.14,cz,deck*2,.28,deck*2,'oak');
 const steps=24,run=(foot-deck)/steps;
 for(let i=0;i<steps;i++){
  const z=foot-(i+.5)*run,h=rise*(i+1)/steps;
  box(cx,h/2,cz+z,halfStair*2,h,run+.006,'#cfc1a4');
 }
 for(const side of [-1,1]){
  const x=cx+side*halfStair;
  const rail=box(x,rise/2+.9,cz+(foot+deck)/2,.09,.1,Math.hypot(foot-deck,rise),'oak');rail.rotation.x=Math.atan2(rise,foot-deck);
  for(let n=0;n<=6;n++)column(x,rise*n/6+.45,cz+foot-(foot-deck)*n/6,.055,.9,'#374f42');
  block(side*halfStair-.04,side*halfStair+.04,deck,foot-.15);
  box(cx+side*deck,rise+.9,cz,.1,.12,2*deck,'oak');block(side*deck-.05,side*deck+.05,-deck,deck);
  box(cx+side*(deck+halfStair)/2,rise+.9,cz+deck,deck-halfStair,.12,.1,'oak');
  block(side<0?-deck:halfStair,side<0?-halfStair:deck,deck-.05,deck+.05);
  for(const z of [-deck,0,deck])column(cx+side*deck,rise+.45,cz+z,.07,.9,'#374f42');
 }
 box(cx,rise+.9,cz-deck,2*deck,.12,.1,'oak');block(-deck,deck,-deck-.05,-deck+.05);
 area.lookoutFloor=(x,z)=>{
  const dx=Math.abs(x-cx),dz=z-cz;
  if(dx<=deck&&Math.abs(dz)<=deck)return rise;
  return dx<=halfStair&&dz>deck&&dz<foot?rise*(foot-dz)/(foot-deck):0;
 };
 const towerStart=area.group.children.length;
 // The clock tower: stepped plinth, brick shaft, four dials, open belfry and slate spire.
 box(cx,.2,cz,8.2,.4,8.2,'#c6b99f');box(cx,.56,cz,6.8,.32,6.8,stoneHex);
 box(cx,6.6,cz,4.4,11.8,4.4,'brick');
 for(const sx of [-1,1])for(const sz of [-1,1]){box(cx+sx*2.2,6.6,cz+sz*2.2,.5,11.8,.5,stoneHex);box(cx+sx*2.2,.72,cz+sz*2.2,.8,.5,.8,'#bfb293')}
 for(const y of [3.4,8.6])box(cx,y,cz,4.9,.22,4.9,stoneHex);
 for(const s of [-1,1]){
  for(const y of [2.3,5.4]){box(cx+s*2.21,y,cz,.06,1.9,.9,'#547573');box(cx,y,cz+s*2.21,.9,1.9,.06,'#547573')}
 }
 box(cx,13.9,cz,5.2,3.4,5.2,'#ece0c3');box(cx,12.05,cz,5.8,.3,5.8,stoneHex);box(cx,15.75,cz,5.8,.3,5.8,stoneHex);
 town.clockHands=[];
 const face=clockFace();
 for(const [yaw,ox,oz] of [[0,0,2.62],[Math.PI/2,2.62,0],[Math.PI,0,-2.62],[-Math.PI/2,-2.62,0]]){
  const holder=new T.Group();holder.position.set(cx+ox,13.9,cz+oz);holder.rotation.y=yaw;area.group.add(holder);
  const dial=new T.Mesh(new T.CircleGeometry(1.5,48),new T.MeshBasicMaterial({map:face,toneMapped:false}));holder.add(dial);
  const hand=(len,w,color,lift)=>{const pivot=new T.Group();pivot.position.z=lift;const b=mesh(new T.BoxGeometry(w,len,.04),color,0,len/2-.12,0);pivot.add(b);holder.add(pivot);return pivot};
  town.clockHands.push({minute:hand(1.2,.07,'#213e31',.04),hour:hand(.8,.11,'#213e31',.07)});
  const hub=mesh(new T.CylinderGeometry(.1,.1,.08,12),'#b8995b',0,0,.06);hub.rotation.x=Math.PI/2;holder.add(hub);
 }
 // Open belfry with a bell, then the spire.
 for(const sx of [-1,1])for(const sz of [-1,1])box(cx+sx*2.2,18.1,cz+sz*2.2,.5,2.5,.5,stoneHex);
 box(cx,19.4,cz,5.6,.35,5.6,stoneHex);
 // An open lantern lets the bronze bell silhouette read from the street.
 box(cx,16.82,cz,5.25,.28,5.25,'#453d34');
 box(cx,18.98,cz,3.8,.26,.34,'oak');
 const yoke=new T.Group();yoke.position.set(cx,18.92,cz);area.group.add(yoke);
 const profile=[[.01,-1.7],[.94,-1.7],[.97,-1.57],[.75,-1.39],[.53,-.98],[.45,-.48],[.28,-.34],[.12,-.29]];
 const bell=mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32),'#ad8448',0,0,0);yoke.add(bell);
 const clapper=mesh(new T.SphereGeometry(.18,12,8),'#43382e',0,-1.78,0);yoke.add(clapper);
 const spire=mesh(new T.ConeGeometry(1,1,4),'slate',cx,22.2,cz);spire.rotation.y=Math.PI/4;spire.scale.set(3.9,5.4,3.9);
 column(cx,25.4,cz,.05,1.6,'#b8995b');mesh(new T.SphereGeometry(.2,10,8),'#b8995b',cx,26.3,cz);box(cx+.5,26,cz,.9,.35,.04,'#213e31');

 const tower=new T.Group();tower.position.set(cx,0,cz);
 for(const part of area.group.children.slice(towerStart)){part.position.x-=cx;part.position.z-=cz;tower.add(part)}
 tower.scale.setScalar(.49);area.group.add(tower);
 sign('CLOCK TOWER LOOKOUT',cx+3,1.45,cz+foot+1,2.9);
 column(cx+3,.65,cz+foot+.95,.08,1.3,'oak');
 for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8;streetLamp(cx+Math.cos(a)*(island-1.6),cz+Math.sin(a)*(island-1.6))}
 guidepost(cx-outer-5.5,cz-8.6,Math.PI/2,'Willow Clock Square · Exits',[['Creek Highway to Prestige',[-1,0]],['North Arcade & Foundry Lane',[0,-1]]]);
 guidepost(cx+outer+5.5,cz+8.6,-Math.PI/2,'Willow Clock Square · Exits',[['River crossing & hotel',[1,0]],['Mill Street & Old Mill Lane',[0,1]]]);
 // Seating on the island: benches around the basin, facing in, and picnic tables on the south lawn.
 bench(cx-6.8,cz-9.4);bench(cx+6.8,cz-9.4);
 for(const side of [-1,1]){
  bench(cx+side*15,cz-3);bench(cx+side*16,cz+7);
  picnic(cx+side*12,cz+13);picnic(cx+side*13,cz-13);
 }
 // A shared stone court joins the two stalls to the north path.
 box(cx,.084,cz-17,20,.025,5,'#d3c5a8');
 // Open-front banking pavilion on the north lawn. Players approach from the path.
 const bx=cx+7,bz=cz-19;
 box(bx,.08,bz,5.8,.16,3.9,stoneHex);
 box(bx,1.52,bz-1.65,5.6,2.88,.18,'brick');
 for(const side of [-1,1])column(bx+side*2.55,1.52,bz+1.47,.2,2.88,stoneHex);
 box(bx,3.02,bz,6.1,.26,4.2,trimHex);box(bx,3.24,bz,5.8,.18,4,'#b8995b');
 box(bx,.61,bz+.55,4.8,1.06,.78,'oak');box(bx,1.18,bz+.55,5,.12,.96,'marble');
 sign('WILLOW CREEK BANK',bx,2.83,bz+2.11,5.25);
 area.blocks.push([bx-2.7,bx+2.7,bz-1.8,bz+1]);
 person(bx-1.4,bz-.55,'Morgan, the teller',['Welcome to Willow Creek Bank. Step up to the counter to open your account.']);
 point(bx,bz+1.85,'visit the bank teller',()=>town.action('bank'));
 // Marker Studio pop-up stall on the south side of the island, open to the tower.
 const sx=cx-7,sz=cz-19,stall=new T.Group();stall.position.set(sx,0,sz);stall.rotation.y=Math.PI;area.group.add(stall);
 const part=(geo,color,x,y,z)=>{const m=mesh(geo,color,x,y,z);stall.add(m);return m};
 const B=(w,h,d,color,x,y,z)=>part(new T.BoxGeometry(w,h,d),color,x,y,z);
 B(5.4,.14,2.8,'#b79f78',0,.08,0);
 B(5,2.5,.14,'#f0e7cf',0,1.3,1.3);for(const s of [-1,1])B(.14,2.5,2.6,'#f0e7cf',s*2.5,1.3,0);
 B(4.6,1.05,.9,'oak',0,.6,-1.05);B(4.8,.09,1.05,'#e5dcc3',0,1.16,-1.05);
 for(const s of [-1,1])for(const z of [-1.4,1.3])B(.12,2.9,.12,'#745039',s*2.6,1.5,z);
 for(let i=0;i<9;i++){const stripe=B(.62,.1,1.9,i%2?'#f2ead3':trimHex,-2.5+i*.62,3.07,-.1);stripe.rotation.x=.17;B(.62,.3,.06,i%2?'#f2ead3':trimHex,-2.5+i*.62,2.78,-1.08)}
 for(let i=0;i<7;i++){const dot=part(new T.CylinderGeometry(.19,.19,.04,20),['#2f6b4f','#c3584a','#3d6d8c','#d3a64a','#6d4f8c','#e6e0cd','#2f6b4f'][i],-1.8+i*.6,1.23,-1.2);dot.rotation.x=0}
 for(const y of [1.5,2.1])B(3.6,.07,.4,'#745039',0,y,1.05);
 for(let i=0;i<6;i++)for(const y of [1.56,2.16])part(new T.CylinderGeometry(.14,.14,.03,16),['#d3a64a','#3d6d8c','#c3584a','#2f6b4f'][i%4],-1.45+i*.58,y+.03,1.05);
 area.blocks.push([sx-2.7,sx+2.7,sz-1.6,sz+1.6]);
 const board=paintedSign(area.group,'marker',sx,3.55,sz+1.7,4.4);
 box(sx-2.05,3.2,sz+1.55,.1,.8,.1,'#353b36');box(sx+2.05,3.2,sz+1.55,.1,.8,.1,'#353b36');
 const draw=sign('DRAW YOUR OWN BALL MARKER',sx,1.9,sz+1.5,2.6);
 point(sx,sz+2.3,'design a custom ball marker',()=>town.action('creek:markers'));
 person(sx,sz+.3,'Ivy',['Pick any base color and draw whatever you like. I will press it into a ball marker.','Your drawn marker sits on the green whenever you mark your ball.']);
}
