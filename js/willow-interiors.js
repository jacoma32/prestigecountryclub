import * as T from 'three';
import {gearLogo} from './gear-logos.js?v=shortgame1';
// Shared dressing for the Willow Creek interiors: ceilings, panelled walls, real windows,
// shelving, rugs, plants and lamps. Helpers take the current area's group and builders.
const mats=new Map();
function mat(color,extra={}){
 const key=color+JSON.stringify(extra);
 if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness:.8,...extra}));
 return mats.get(key);
}
const glowMat=new T.MeshBasicMaterial({color:0xffe7b0});
const geos=new Map();
function boxGeo(w,h,d){const k=w+'/'+h+'/'+d;if(!geos.has(k))geos.set(k,new T.BoxGeometry(w,h,d));return geos.get(k)}
function put(parent,w,h,d,color,x,y,z,extra){
 const m=new T.Mesh(boxGeo(w,h,d),typeof color==='string'?mat(color,extra):color);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;parent.add(m);return m;
}
let outdoor;
// A painted street-side view that fills every window pane.
export function outdoorView(){
 if(outdoor)return outdoor;
 const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');
 const sky=g.createLinearGradient(0,0,0,256);sky.addColorStop(0,'#9cc6dc');sky.addColorStop(.55,'#dcebe6');sky.addColorStop(.56,'#78a45e');sky.addColorStop(1,'#5e8a4c');
 g.fillStyle=sky;g.fillRect(0,0,256,256);
 g.fillStyle='#8aa88a';g.beginPath();g.moveTo(0,140);for(let x=0;x<=256;x+=16)g.lineTo(x,120+Math.sin(x*.05)*14);g.lineTo(256,143);g.fill();
 for(const [x,s,col] of [[28,1,'#3f6b45'],[92,1.25,'#356040'],[170,.9,'#4a7a4c'],[226,1.15,'#3b6843']]){
  g.fillStyle='#5b4533';g.fillRect(x-3,146,6,34*s);g.fillStyle=col;g.beginPath();g.arc(x,134,26*s,0,7);g.fill();
 }
 g.fillStyle='#6d7073';g.fillRect(0,198,256,58);g.fillStyle='#d7c58a';g.fillRect(0,224,256,3);
 g.fillStyle='#d9c9a8';g.fillRect(0,188,256,12);
 outdoor=new T.CanvasTexture(c);outdoor.colorSpace=T.SRGBColorSpace;outdoor.anisotropy=4;
 return outdoor;
}
const glassMat=()=>new T.MeshBasicMaterial({map:outdoorView(),toneMapped:false,color:0xf2f7f4});
let sharedGlass;
// A framed window: six panes, sill, pelmet and curtains. yaw 0 faces +z, PI/2 faces +x, -PI/2 faces -x, PI faces -z.
export function windowPane(g,x,y,z,w,h,yaw,{frame='#f4efe2',curtain='#7b3d3a'}={}){
 sharedGlass??=glassMat();
 const grp=new T.Group();grp.position.set(x,y,z);grp.rotation.y=yaw;g.add(grp);
 const pane=new T.Mesh(new T.PlaneGeometry(w,h),sharedGlass);pane.position.z=.02;grp.add(pane);
 put(grp,w+.22,.11,.12,frame,0,h/2+.05,.04);put(grp,w+.22,.11,.12,frame,0,-h/2-.05,.04);
 for(const s of [-1,1])put(grp,.11,h+.22,.12,frame,s*(w/2+.05),0,.04);
 put(grp,.06,h,.08,frame,0,0,.05);put(grp,w,.06,.08,frame,0,.12,.05);put(grp,w,.06,.08,frame,0,-h*.2,.05);
 put(grp,w+.55,.1,.34,frame,0,-h/2-.13,.18);
 put(grp,w+.7,.16,.22,'#4a3425',0,h/2+.34,.1);
 for(const s of [-1,1]){put(grp,.34,h+.3,.12,curtain,s*(w/2+.2),0,.12);put(grp,.18,h+.3,.14,curtain,s*(w/2+.02),0,.1)}
 return grp;
}
export function ceiling(g,w,d,{beam='#6e4f38',base='#f0e8d5',lamps=true,height=3.62}={}){
 put(g,w,.14,d,base,0,height+.07,0,{emissive:'#d8ccb0',emissiveIntensity:.7});
 for(let x=-w/2+3;x<w/2;x+=Math.max(3.4,w/5))put(g,.24,.2,d-.2,beam,x,height-.08,0);
 for(let z=-d/2+1.8;z<d/2;z+=Math.max(3.2,d/3.5))put(g,w-.2,.14,.2,beam,0,height-.05,z);
 if(!lamps)return;
 for(let x=-w/2+3.2;x<w/2-1;x+=Math.max(4.6,w/3))for(let z=-d/2+2.4;z<d/2-1;z+=Math.max(4.4,d/2.6)){
  put(g,.02,.32,.02,'#2f2f2c',x,height-.24,z);
  const shade=new T.Mesh(new T.SphereGeometry(.17,14,8,0,Math.PI*2,0,Math.PI/2),mat('#2f4a3d',{side:T.DoubleSide}));shade.position.set(x,height-.42,z);g.add(shade);
  const bulb=new T.Mesh(new T.SphereGeometry(.08,10,8),glowMat);bulb.position.set(x,height-.45,z);g.add(bulb);
 }
}
// Cream plaster over the bare stone, with wood wainscot, skirting and a picture rail.
export function panelWalls(g,w,d,{tint='#eadfc7',wainscot='#3b5848',rail='#b8995b'}={}){
 const hw=w/2-.09,hd=d/2-.1;
 put(g,w-.3,3.5,.05,tint,0,1.8,-hd+.04);
 for(const s of [-1,1])put(g,.05,3.5,d-.3,tint,s*(hw-.03),1.8,0);
 put(g,w-.3,1.15,.07,wainscot,0,.62,-hd+.06);
 for(const s of [-1,1])put(g,.07,1.15,d-.3,wainscot,s*(hw-.05),.62,0);
 for(let x=-w/2+1.2;x<w/2-.5;x+=1.5)put(g,.05,1.0,.09,'#2e4639',x,.62,-hd+.07);
 put(g,w-.3,.1,.11,rail,0,1.23,-hd+.07);for(const s of [-1,1])put(g,.11,.1,d-.3,rail,s*(hw-.07),1.23,0);
 put(g,w-.3,.14,.1,'#f4efe2',0,.07,-hd+.07);for(const s of [-1,1])put(g,.1,.14,d-.3,'#f4efe2',s*(hw-.07),.07,0);
 put(g,w-.3,.12,.12,'#f4efe2',0,3.54,-hd+.07);for(const s of [-1,1])put(g,.12,.12,d-.3,'#f4efe2',s*(hw-.07),3.54,0);
}
// Front wall with a doorway gap and flanking windows, so the room is fully enclosed.
export function frontWall(g,w,d,{tint='#e8dcc3',winColor='#7b3d3a'}={},solids){
 const z=d/2-.02,gap=1.95,seg=(w-gap)/2,cx=gap/2+seg/2;
 for(const s of [-1,1]){
  put(g,seg,3.6,.18,'#dbcab2',s*cx,1.8,z);
  put(g,seg-.1,3.5,.05,tint,s*cx,1.8,z-.12);
  put(g,seg-.1,1.1,.07,'#3b5848',s*cx,.62,z-.13);
  if(seg>3)windowPane(g,s*cx,2.0,z-.16,Math.min(2.4,seg-1.6),1.55,Math.PI,{curtain:winColor});
 }
 put(g,gap,.9,.18,'#dbcab2',0,3.15,z);put(g,gap+.3,.14,.24,'#f4efe2',0,2.7,z-.04);
 put(g,.14,2.7,.22,'#f4efe2',-gap/2-.04,1.35,z-.04);put(g,.14,2.7,.22,'#f4efe2',gap/2+.04,1.35,z-.04);
 if(solids)solids.push([-w/2,-gap/2-.1,z-.2,z+.2],[gap/2+.1,w/2,z-.2,z+.2]);
}
export function rug(g,x,z,w,d,color='#7a2f2c',border='#d9c28a'){
 put(g,w,.03,d,border,x,.03,z);put(g,w-.35,.04,d-.35,color,x,.04,z);put(g,w-.8,.045,d-.8,border,x,.045,z,{});put(g,w-.95,.05,d-.95,color,x,.05,z);
}
export function plant(g,x,z,s=1,solids){
 const pot=new T.Mesh(new T.CylinderGeometry(.3*s,.22*s,.5*s,12),mat('#8a5a3c'));pot.position.set(x,.25*s,z);g.add(pot);
 for(const [dx,dy,dz,r] of [[0,.95,0,.45],[.22,.75,.1,.32],[-.22,.8,-.1,.34],[.05,1.2,.05,.3]]){
  const leaf=new T.Mesh(new T.IcosahedronGeometry(r*s,1),mat(dy>1?'#4f8a52':'#3d7445'));leaf.position.set(x+dx*s,dy*s,z+dz*s);g.add(leaf);
 }
 if(solids)solids.push([x-.35*s,x+.35*s,z-.35*s,z+.35*s]);
}
export function floorLamp(g,x,z){
 put(g,.4,.05,.4,'#2d2d2a',x,.03,z);put(g,.04,1.6,.04,'#b8995b',x,.85,z);
 const shade=new T.Mesh(new T.CylinderGeometry(.18,.28,.36,14,1,true),new T.MeshBasicMaterial({color:0xffe9b8,side:T.DoubleSide}));shade.position.set(x,1.78,z);g.add(shade);
}
export function mannequin(g,x,z,color='#365f4a',yaw=0,solids){
 const grp=new T.Group();grp.position.set(x,0,z);grp.rotation.y=yaw;g.add(grp);
 put(grp,.5,.04,.5,'#2d2d2a',0,.03,0);put(grp,.04,1.0,.04,'#b8995b',0,.55,0);
 const torso=new T.Mesh(new T.CylinderGeometry(.2,.17,.62,12),mat(color));torso.position.y=1.35;grp.add(torso);
 const sh=new T.Mesh(new T.SphereGeometry(.22,12,8,0,Math.PI*2,0,Math.PI/2),mat(color));sh.position.y=1.64;sh.scale.y=.5;grp.add(sh);
 for(const s of [-1,1]){const arm=new T.Mesh(new T.CylinderGeometry(.06,.05,.5,8),mat(color));arm.position.set(s*.27,1.38,0);arm.rotation.z=s*.12;grp.add(arm)}
 const neck=new T.Mesh(new T.CylinderGeometry(.05,.06,.14,8),mat('#d8cbb3'));neck.position.y=1.78;grp.add(neck);
 const head=new T.Mesh(new T.SphereGeometry(.12,12,10),mat('#d8cbb3'));head.position.y=1.92;grp.add(head);
 const slacks=new T.Mesh(new T.CylinderGeometry(.17,.14,.5,12),mat('#e6dfc9'));slacks.position.y=.9;grp.add(slacks);
 if(solids)solids.push([x-.3,x+.3,z-.3,z+.3]);
}
// Back-wall product shelving: three shelf boards filled with folded stock, boxes and balls.
export function stockWall(g,w,d,colors,{x0=-w/2+1.1,x1=w/2-1.1,skip=[]}={}){
 const z=-d/2+.45,span=x1-x0;
 put(g,span+.2,2.3,.1,'#5b3f2b',(x0+x1)/2,1.75,-d/2+.2);
 for(const y of [.95,1.65,2.35,3.05])put(g,span+.3,.07,.55,'#8d694f',(x0+x1)/2,y,z);
 for(let k=0;k<=Math.round(span/1.6);k++)put(g,.07,2.2,.55,'#6e4f38',x0+k*span/Math.round(span/1.6),1.95,z);
 let n=0;
 for(const [row,y] of [[0,1.03],[1,1.73],[2,2.43],[3,3.13]]){
  for(let x=x0+.5;x<x1-.3;x+=.62){
   if(skip.some(([a,b])=>x>a&&x<b)){continue}
   const color=colors[(n++*5+row*3)%colors.length];
   const kind=(n+row)%4;
   if(kind===0){put(g,.5,.1,.42,color,x,y+.03,z);put(g,.5,.1,.42,colors[(n+1)%colors.length],x,y+.14,z)}
   else if(kind===1){put(g,.34,.22,.36,color,x,y+.1,z);put(g,.3,.03,.3,'#f4efe2',x,y+.23,z)}
   else if(kind===2){const b=new T.Mesh(new T.SphereGeometry(.1,10,8),mat('#f7f4ea'));b.position.set(x-.12,y+.12,z);g.add(b);const b2=b.clone();b2.position.x=x+.12;g.add(b2)}
   else{put(g,.36,.26,.3,color,x,y+.12,z)}
  }
 }
}
// A branded plaque with the gear logo, sitting over the counter.
export function logoPlaque(g,brand,x,y,z,wd=3.1,{frame='#b8995b',backing='#1c3a30'}={}){
 put(g,wd+.3,wd*.31+.3,.08,frame,x,y,z);put(g,wd+.15,wd*.31+.15,.09,backing,x,y,z+.005);
 const plate=new T.Mesh(new T.PlaneGeometry(wd,wd*.31),new T.MeshBasicMaterial({map:gearLogo(brand),transparent:true,depthWrite:false}));
 plate.position.set(x,y,z+.06);g.add(plate);
}
// Round display table with a stack of stock.
export function displayTable(g,x,z,colors,solids){
 const top=new T.Mesh(new T.CylinderGeometry(.85,.85,.08,24),mat('#e6dcc3'));top.position.set(x,.95,z);g.add(top);
 const base=new T.Mesh(new T.CylinderGeometry(.14,.3,.92,10),mat('#6e4f38'));base.position.set(x,.48,z);g.add(base);
 const foot=new T.Mesh(new T.CylinderGeometry(.5,.55,.06,18),mat('#4a3425'));foot.position.set(x,.03,z);g.add(foot);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;put(g,.38,.08,.3,colors[i%colors.length],x+Math.cos(a)*.48,1.03+Math.floor(i/3)*.09,z+Math.sin(a)*.48)}
 put(g,.4,.16,.3,colors[0],x,1.08,z);put(g,.36,.14,.28,colors[1%colors.length],x,1.2,z);
 if(solids)solids.push([x-.95,x+.95,z-.95,z+.95]);
}
export function bench(g,x,z,yaw=0,solids){
 const grp=new T.Group();grp.position.set(x,0,z);grp.rotation.y=yaw;g.add(grp);
 put(grp,1.6,.12,.5,'#8d694f',0,.46,0);put(grp,1.5,.2,.4,'#2f6b4f',0,.6,0);
 for(const s of [-1,1])put(grp,.1,.44,.42,'#3a2a1e',s*.7,.22,0);
 if(solids)solids.push([x-.9,x+.9,z-.4,z+.4]);
}
export function fullMirror(g,x,y,z,yaw){
 const grp=new T.Group();grp.position.set(x,y,z);grp.rotation.y=yaw;g.add(grp);
 put(grp,.95,2.1,.08,'#b8995b',0,0,0);
 const glass=new T.Mesh(new T.PlaneGeometry(.78,1.94),new T.MeshStandardMaterial({color:0xcfe1e6,roughness:.06,metalness:.85}));glass.position.z=.05;grp.add(glass);
}
// The full treatment for a shop: enclosure, windows, shelving, display furniture and plants.
export function dressShop({g,solids},{w,d,i=0,brand,colors,theme}){
 const tints=['#eadfc7','#efe0cb','#e1e5e0','#eee4d4'],inks=theme||['#274837','#623b34','#354856','#574438'][i%4];
 const wall=tints[i%4];
 panelWalls(g,w,d,{tint:wall,wainscot:inks});
 ceiling(g,w,d);
 frontWall(g,w,d,{tint:wall,winColor:inks},solids);
 const winY=2.15;
 for(const x of [-w/2+3.2,w/2-3.2,0]){if(Math.abs(x)<1){windowPane(g,x,winY,-d/2+.2,2.5,1.5,0,{curtain:inks})}else windowPane(g,x,winY,-d/2+.2,2.1,1.5,0,{curtain:inks})}
 for(const [s,z] of [[-1,-d/4],[-1,d/4],[1,-d/4]])windowPane(g,s*(w/2-.2),winY,z,2.1,1.5,s>0?-Math.PI/2:Math.PI/2,{curtain:inks});
 rug(g,0,.6,Math.min(6.4,w-5),Math.min(5.2,d-5),inks==='#274837'?'#2f5b46':inks,'#d9c28a');
 rug(g,0,d/2-1.5,2.4,1.5,'#4a3425','#a9895a');
 plant(g,-w/2+.9,d/2-1.1,1.1,solids);plant(g,w/2-.9,d/2-1.1,1.1,solids);plant(g,-w/2+.9,-d/2+1.0,1.25,solids);plant(g,w/2-.9,-d/2+1.0,1.25,solids);
 floorLamp(g,-w/2+.8,-1.2);floorLamp(g,w/2-.8,-1.2);
 mannequin(g,-w/2+1.5,d/2-2.2,colors[0],.5,solids);mannequin(g,w/2-1.5,d/2-2.2,colors[1%colors.length],-.5,solids);
 bench(g,-3.8,d/2-1.1,0,solids);
 fullMirror(g,w/2-.2,1.5,d/4,-Math.PI/2);
 stockWall(g,w,d,colors,{x0:-w/2+1.1,x1:w/2-1.1,skip:[[-2.1,2.1]]});
 logoPlaque(g,brand,0,2.62,-d/2+.5,3.3);
 displayTable(g,0,d/2-3.4,colors,solids);
}
