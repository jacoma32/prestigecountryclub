import * as T from 'three';
import {paintedSign} from './willow-signs.js?v=signs1';
import {creekSquare,creekRing} from './willow-directory.js?v=willowCentre1';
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
export function buildClockSquare(town,area,{box,mesh,column,sign,point,person,bench,streetLamp}){
 const [cx,cz]=creekSquare,{island,outer}=creekRing;
 // Ring road, painted lane, kerb, paved apron and the planted island.
 disc(mesh,outer,'#55575a',.048);
 for(let k=0;k<40;k++){
  const a=k*Math.PI/20,paint=mesh(new T.PlaneGeometry(.12,2.1),'#ecdfbf',cx+15*Math.cos(a),.056,cz+15*Math.sin(a));
  paint.rotation.order='YXZ';paint.rotation.x=-Math.PI/2;paint.rotation.y=-a-Math.PI/2;
 }
 disc(mesh,island+.5,'#e6dcc4',.062);disc(mesh,island,'#c8bc9f',.066);disc(mesh,island-1.3,'#7ea35d',.07);
 disc(mesh,5.6,'#d3c5a8',.074);disc(mesh,5.3,'#b8995b',.077,5.15);
 for(const [dx,dz,w,d] of [[1,0,1,0],[0,1,0,1]])box(cx,.071,cz,dx?island*2:2.6,.012,dz?island*2:2.6,'#d3c5a8');
 for(let k=0;k<30;k++){
  const a=k*Math.PI/15;if([0,7.5,15,22.5].some(q=>Math.abs(k-q)<1.3))continue;
  const bush=mesh(new T.SphereGeometry(.52,10,7),k%3?'#4f7a46':'#5f8a4f',cx+Math.cos(a)*(island-.9),.28,cz+Math.sin(a)*(island-.9));bush.scale.y=.7;
  if(k%2===0)mesh(new T.SphereGeometry(.14,8,6),['#e4b94f','#d86b6b','#f1e6d0'][k%3],cx+Math.cos(a)*(island-.9),.62,cz+Math.sin(a)*(island-.9));
 }
 area.vehicleBlocks.push([cx-island,cx+island,cz-7.8,cz+7.8],[cx-7.8,cx+7.8,cz-island,cz+island]);
 // The clock tower: stepped plinth, brick shaft, four dials, open belfry and slate spire.
 box(cx,.14,cz,8.2,.28,8.2,'#c6b99f');box(cx,.42,cz,6.8,.28,6.8,stoneHex);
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
 for(const s of [-1,1]){box(cx+s*2.24,18.1,cz,.08,2.1,3.4,'#1f2a27');box(cx,18.1,cz+s*2.24,3.4,2.1,.08,'#1f2a27')}
 column(cx,17.9,cz,.5,.9,'#b8995b',.78);
 const spire=mesh(new T.ConeGeometry(1,1,4),'slate',cx,22.2,cz);spire.rotation.y=Math.PI/4;spire.scale.set(3.9,5.4,3.9);
 column(cx,25.4,cz,.05,1.6,'#b8995b');mesh(new T.SphereGeometry(.2,10,8),'#b8995b',cx,26.3,cz);box(cx+.5,26,cz,.9,.35,.04,'#213e31');
 // Eight steps of plaza paving form the base collision.
 area.blocks.push([cx-3.8,cx+3.8,cz-3.8,cz+3.8]);
 sign('WILLOW CLOCK TOWER',cx,1.5,cz+2.28,3.4);
 for(const [dx,dz] of [[-7.2,-5.8],[7.2,-5.8],[-7.2,5.8],[7.2,5.8]])streetLamp(cx+dx,cz+dz);
 // Seating on the island: two benches facing the tower, two facing across it.
 bench(cx-4.2,cz-6.7);bench(cx+4.2,cz-6.7);
 const bench2=(x,z,face)=>sideBench(town,area,{box,point},x,z,face);
 bench2(cx-8,cz,1);bench2(cx+8,cz,-1);
 function picnic(x,z){
  for(let i=-2;i<=2;i++)box(x,.87,z+i*.2,2.85,.12,.185,'oak');
  for(const side of [-1,1]){
   for(let i=0;i<4;i++)box(x+side*1.45,.55,z+(i-1.5)*.24,.5,.09,.19,'oak');
   box(x+side*1.1,.42,z,.1,.84,1.1,'#745039').rotation.z=side*.28;
  }
  area.blocks.push([x-1.7,x+1.7,z-1.2,z+1.2]);
  point(x,z+1.6,'sit at the picnic table',()=>{town.heading=Math.PI;town.seat=new T.Vector3(x,.58,z+.88)});
 }
 picnic(cx-6.3,cz+3.6);picnic(cx+6.3,cz+3.6);
 // Marker Studio pop-up stall on the south side of the island, open to the tower.
 const sz=cz+7.7,stall=new T.Group();stall.position.set(cx,0,sz);area.group.add(stall);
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
 area.blocks.push([cx-2.7,cx+2.7,sz-1.6,sz+1.6]);
 const board=paintedSign(area.group,'marker',cx,3.55,sz-1.7,4.4);board.rotation.y=Math.PI;
 box(cx-2.05,3.2,sz-1.55,.1,.8,.1,'#353b36');box(cx+2.05,3.2,sz-1.55,.1,.8,.1,'#353b36');
 const draw=sign('DRAW YOUR OWN BALL MARKER',cx,1.9,sz-1.5,2.6);draw.rotation.y=Math.PI;
 point(cx,sz-2.3,'design a custom ball marker',()=>town.action('creek:markers'));
 person(cx,sz-.3,'Ivy',['Pick any base color and draw whatever you like. I will press it into a ball marker.','Your drawn marker sits on the green whenever you mark your ball.']);
}
