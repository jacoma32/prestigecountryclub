import * as T from 'three';
import {merchants,venues} from './willow-directory.js?v=wc3';
import {sideBench} from './willow-square.js?v=clean1';
// Planting and pocket parks that tie Willow Creek's blocks together: three small greens in the lots
// that used to stand empty, an ornamental tree between neighbouring shops, and clipped hedges at each front path.
const hedge='#4f7a46',leaf=['#68835e','#5f8a4f','#74905f'],stone='#d3c5a8';
const rnd=i=>Math.abs(Math.sin(i*127.1+311.7)*43758.5453)%1;
export function buildLandscape(town,area,{box,mesh,column,bench,streetLamp,point,sign}){
 let n=0;
 const tree=(x,z,size=1)=>{
  column(x,1.1*size,z,.17*size,2.2*size,'#66503d');
  const crown=mesh(new T.IcosahedronGeometry(1.7*size,1),leaf[n++%3],x,2.9*size,z);crown.scale.y=1.15;crown.castShadow=true;
  area.blocks.push([x-.35,x+.35,z-.35,z+.35]);
 };
 const bush=(x,z,r=.62,color=hedge)=>{const b=mesh(new T.SphereGeometry(r,10,7),color,x,r*.62,z);b.scale.y=.78;b.castShadow=true};
 const bed=(x,z,rx,rz,colors)=>{
  const soil=mesh(new T.CircleGeometry(1,24),'#6f5a44',x,.06,z);soil.rotation.x=-Math.PI/2;soil.scale.set(rx,rz,1);
  for(let i=0;i<14;i++){const a=rnd(n+i)*6.28,r=Math.sqrt(rnd(n+i+40))*.85;mesh(new T.SphereGeometry(.15,8,6),colors[i%colors.length],x+Math.cos(a)*rx*r,.22,z+Math.sin(a)*rz*r)}
  n+=14;
 };
 const wall=(x0,z0,x1,z1,gaps=[])=>{
  // A clipped hedge run with openings, solid to walkers only where it is drawn.
  const horizontal=Math.abs(z1-z0)<.01,len=horizontal?x1-x0:z1-z0;
  let spans=[[0,len]];
  for(const [lo,hi] of gaps)spans=spans.flatMap(([a,b])=>b<=lo||a>=hi?[[a,b]]:[[a,Math.min(b,lo)],[Math.max(a,hi),b]]).filter(([a,b])=>b-a>.3);
  for(const [a,b] of spans){
   const mid=(a+b)/2,w=b-a;
   if(horizontal){box(x0+mid,.46,z0,w,.92,.8,hedge);area.blocks.push([x0+a,x0+b,z0-.4,z0+.4])}
   else{box(x0,.46,z0+mid,.8,.92,w,hedge);area.blocks.push([x0-.4,x0+.4,z0+a,z0+b])}
  }
 };
 function park(x0,x1,z0,z1,name,feature){
  const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;
  const lawn=mesh(new T.PlaneGeometry(w,d),'#7aa05b',cx,.03,cz);lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;
  // Hedged edge, open at the middle of each side where the paths enter.
  wall(x0,z0,x1,z0,[[w/2-1.7,w/2+1.7]]);wall(x0,z1,x1,z1,[[w/2-1.7,w/2+1.7]]);
  wall(x0,z0,x0,z1,[[d/2-1.7,d/2+1.7]]);wall(x1,z0,x1,z1,[[d/2-1.7,d/2+1.7]]);
  for(const [x,z] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1]])column(x,.8,z,.3,1.6,'#c6b99f');
  // Crossed stone paths meeting at a round plaza.
  box(cx,.05,cz,w-1,.03,2.6,stone);box(cx,.05,cz,2.6,.03,d-1,stone);
  const plaza=mesh(new T.CircleGeometry(Math.min(5.2,d/2-1.5),40),'#e0d4b8',cx,.058,cz);plaza.rotation.x=-Math.PI/2;
  const ring=mesh(new T.RingGeometry(Math.min(5.2,d/2-1.5)-.18,Math.min(5.2,d/2-1.5),40),'#b8995b',cx,.062,cz);ring.rotation.x=-Math.PI/2;
  // Trees in the four quarters, beds beside the entrances.
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])for(let i=0;i<2;i++){
   const x=cx+sx*(w*.2+rnd(n+i)*w*.18),z=cz+sz*(d*.22+rnd(n+i+9)*d*.12);tree(x,z,.9+rnd(n+i+3)*.35);n+=2;
  }
  for(const sx of [-1,1])bed(cx+sx*(w/2-3.4),cz-d/2+2.4,2.1,1.0,['#e4b94f','#d86b6b','#f1e6d0','#a98bd6']);
  for(const sx of [-1,1])bed(cx+sx*(w/2-3.4),cz+d/2-2.4,2.1,1.0,['#f1e6d0','#e08a7a','#e4b94f','#8abfc9']);
  // Benches facing the plaza and lamps at the path ends.
  for(const dx of [-1,1])sideBench(town,area,{box,point},cx+dx*(Math.min(5.2,d/2-1.5)+.5),cz+dx*2.7,dx>0?-1:1);
  for(const dx of [-.5,.5])bench(cx+dx*13,cz-1.9);
  for(const [x,z] of [[x0+1.2,cz-1.9],[x1-1.2,cz+1.9],[cx-1.9,z0+1.2],[cx+1.9,z1-1.2]])streetLamp(x,z);
  sign(name,cx,2.2,z1+.3,3.6);
  feature(cx,cz,w,d);
 }
 // West green: a bandstand on the plaza.
 park(279,304,-6.4,8.4,'HERON GREEN',(cx,cz)=>{
  const r=2.6;
  const floor=mesh(new T.CylinderGeometry(r,r+.1,.32,16),'#c6b99f',cx,.16,cz);floor.receiveShadow=true;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;column(cx+Math.cos(a)*(r-.25),1.7,cz+Math.sin(a)*(r-.25),.09,3.1,'#f0e7cf')}
  const roof=mesh(new T.ConeGeometry(r+.6,1.5,8),'#2f5b46',cx,3.95,cz);roof.castShadow=true;
  column(cx,4.9,cz,.05,.6,'#b8995b');
  area.blocks.push([cx-r,cx+r,cz-r,cz+r]);
 });
 // The narrow lot between the east spur and the avenue: a lily pond with a hedged walk.
 {
  const x0=448.4,x1=455.6,z0=-11,z1=13,cx=(x0+x1)/2,cz=(z0+z1)/2;
  wall(x0,z0,x1,z0);wall(x0,z1,x1,z1);wall(x0,z0,x0,z1,[[cz-z0-1.7,cz-z0+1.7]]);wall(x1,z0,x1,z1,[[cz-z0-1.7,cz-z0+1.7]]);
  box(cx,.05,cz,1.8,.03,z1-z0-1,stone);box(cx,.05,cz,x1-x0-1,.03,1.8,stone);
  const rim=mesh(new T.CylinderGeometry(2.7,2.8,.4,28),stone,cx,.2,cz);rim.receiveShadow=true;
  const water=mesh(new T.CircleGeometry(2.4,28),'#609399',cx,.42,cz);water.rotation.x=-Math.PI/2;
  for(const [dx,dz] of [[-.9,.5],[.8,-.7],[.1,1.2]]){const pad=mesh(new T.CircleGeometry(.36,10),'#4f7a46',cx+dx,.43,cz+dz);pad.rotation.x=-Math.PI/2}
  area.blocks.push([cx-2.8,cx+2.8,cz-2.8,cz+2.8]);
  for(const dz of [-8,8])for(const sx of [-1,1])tree(cx+sx*2.3,cz+dz,.85);
  for(const dz of [-5,5])bed(cx,cz+dz,2.2,1,['#e4b94f','#d86b6b','#f1e6d0','#a98bd6']);
  streetLamp(x0+1,cz-6);streetLamp(x1-1,cz+6);
  sign('MILL POND',cx,2.2,z1+.3,3.2);
 }
 // Riverside green on the east bank: picnic lawn with a few tables.
 park(506,560,-6.4,8.4,'RIVERSIDE GREEN',(cx,cz,w)=>{
  for(const dx of [-12,12]){
   const x=cx+dx,z=cz-.2;
   for(let i=-2;i<=2;i++)box(x,.87,z+i*.2,2.85,.12,.185,'oak');
   for(const side of [-1,1]){for(let i=0;i<4;i++)box(x+side*1.45,.55,z+(i-1.5)*.24,.5,.09,.19,'oak');box(x+side*1.1,.42,z,.1,.84,1.1,'#745039')}
   area.blocks.push([x-1.7,x+1.7,z-1.2,z+1.2]);
  }
 });
 // Ornamental trees in the gaps between shops, a hedge and a pair of bushes at each front path.
 for(const {x,z} of merchants){
  tree(x+12.5,z-1.5,.8);
  for(const side of [-1,1]){bush(x+side*4.2,z+6.4,.55);bush(x+side*4.9,z+6.4,.45,'#5f8a4f')}
 }
 for(const v of venues){
  const front=v.z+(v.d||(v.id==='willowInn'||v.id==='willowDining'||v.id==='riverGear'||v.id==='millGoods'?14:10))/2;
  if(v.id==='willowClub')continue;
  for(const side of [-1,1]){bush(v.x+side*5.4,front+1.5,.6);tree(v.x+side*13.5,v.z,.85)}
 }
}
