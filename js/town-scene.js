import {buildCreekOutside,furnishCreek} from './willow-town.js?v=lookout1';
import {displayCarts} from './cart-shop.js';
import {homes,houseModel,listingPicture,parquetTexture} from './realty.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {furnishings,furnitureModel,footprint} from './furniture.js';
import {emblemBoard,lettering} from './willow-signs.js?v=emb1';
import {frameStyles,framedPrint} from './frame-studio.js';
import {postcard} from './market-visuals.js?v=phone1';
import {marketItem} from './market-catalog.js?v=greenwalk1';
import {addRangeDecor} from './range-decor.js';
import {exhibits,makeReplica,inspectReplica} from './museum.js';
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
  g.fillStyle={marble:'#e8e3d8',road:'#55575a',lawn:'#719153',brick:'#b49377',oak:'#8d694f',slate:'#485551',stucco:'#f5ebdd',siding:'#d8cbb1'}[kind];g.fillRect(0,0,256,256);
  for(let i=0;i<4300;i++){
   g.fillStyle=random()>.5?'rgba(255,255,240,.10)':'rgba(22,29,23,.12)';
   g.fillRect(random()*256,random()*256,kind==='oak'?15:2,kind==='lawn'?4:1);
  }
  if(kind==='marble')for(let i=0;i<16;i++){
   let x=random()*330-50;g.beginPath();g.moveTo(x,0);
   for(let y=0;y<=260;y+=8){x+=Math.sin(y/39+i)*3+random()*6;g.lineTo(x,y)}
   g.lineWidth=.3+random();g.strokeStyle='rgba(94,104,99,.32)';g.stroke();
  }
  if(kind==='siding')for(let y=0;y<256;y+=24){g.fillStyle='#88775e';g.fillRect(0,y,256,2);g.fillStyle='#ece0c5';g.fillRect(0,y+2,256,1)}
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
 for(const key of ['marble','road','lawn','brick','oak','slate','stucco','siding'])materials.set(key,surface(key));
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
  m.position.set(x,y,z);group.add(m);return m;
 }
 function point(x,z,action,run,y=1.5){const p={x,z,y,action,run};area.points.push(p);return p}
 function person(x,z,name,lines){
  area.people.push({x,z,name});let line=0;
  point(x,z,'talk to '+name,()=>town.speak(name,lines[line++%lines.length]),1.95);
 }
 function room(id,label,bounds){
  group=new T.Group();group.visible=false;town.scene.add(group);
  area={id,label,group,bounds,points:[],blocks:[],vehicleBlocks:[],people:[]};town.areas[id]=area;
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
 // Paint lies flush with the asphalt and never contributes a collision box or a shadow.
 function roadPaint(x,z,width,length,yaw,color,y=.048){
  const paint=mesh(new T.PlaneGeometry(width,length),color,x,y,z);
  paint.rotation.order='YXZ';paint.rotation.x=-Math.PI/2;paint.rotation.y=yaw;
  paint.userData.roadPaint=true;
 }
 function road(x1,z1,x2,z2){
  (area.roads??=[]).push([Math.min(x1,x2)-6,Math.max(x1,x2)+6,Math.min(z1,z2)-6,Math.max(z1,z2)+6]);
  const across=z1===z2,n=across?x2-x1:z2-z1,cx=(x1+x2)/2,cz=(z1+z2)/2;
  box(cx,.01,cz,across?n:12,.065,across?12:n,'road');
  for(let d=2;d<n-2;d+=7){
   const x=across?x1+d:x1,z=across?z1:z1+d;
   if(across?[-93,2,93].some(j=>Math.abs(j-x)<7):[12,78].some(j=>Math.abs(j-z)<7))continue;
   for(const offset of [-.14,.14])roadPaint(x+(across?0:offset),z+(across?offset:0),across?3:.08,across?.08:3,0,'#d5bf7f');
  }
 }
 function ellipse(x,z,rx,rz,inner,color,height){
  const m=mesh(new T.RingGeometry(inner,1,96),color,x,height,z);m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);
 }
 const fronts={
  bank:['brick','#c8a995','#254537'],
  shop:['siding','#94aa93','#173d32'],
  club:['stucco','#fff5d8','#17372e'],
  market:['siding','#d3a360','#622f26'],
  cartshop:['brick','#c39d8a','#273948'],
  mini:['stucco','#f7c39c','#225b60'],
  realty:['siding','#a9bac8','#243c54'],
  grille:['stucco','#e7b69d','#522c30'],
  frames:['oak','#c8a388','#503826'],
  furniture:['siding','#aeb49b','#39452f'],
  museum:['brick','#c2aaa1','#432f37'],
  studio:['oak','#a99880','#56324c'],
  ballshop:['siding','#a1b787','#193f47']
 };
 const signLoader=new T.TextureLoader();
 function shopSign(id,label,x,y,z,width){
  const kiosk=id==='studio'||id==='ballshop';
  const span=width;
  const height=span*((id==='club'||id==='bank')?217/1024:.22),depth=kiosk?.08:.14;
  const trim=id==='studio'?'#715240':id==='ballshop'?pine:fronts[id][2];
  const frameColor=id==='club'?brass:trim;
  // Two steel arms bridge the gap to the canopy. The rails cast a real shadow on the board.
  for(const side of [-1,1]){
   const mount=x+side*Math.min(span*.30,kiosk?1.2:2);
   box(mount,y-height*.31,z-.54,.13,.15,1.05,'#353b36');
   box(mount,y-height*.41,z-.25,.13,height*.28,.14,'#353b36');
  }
  box(x,y,z,span+.12,height+.12,depth,frameColor);
  const face=sign(label,x,y,z+depth*.5+.012,span);
  face.scale.y=height/(span*120/640);
  const material=face.material;material.toneMapped=false;
  // The clubhouse and ball shop wear the same painted boards as Willow Creek, with the name printed on.
  const board={club:['club','Prestige Clubhouse','logo'],ballshop:['balls','Ball Shop'],bank:['bag','Prestige Bank','coins']}[id];
  signLoader.load(new URL(board?'../assets/willow-signs/'+board[0]+'.webp?v=signs1':'../assets/village-signs/'+id+'.webp?v=porch2',import.meta.url).href,art=>{
   const finish=()=>{
    art.colorSpace=T.SRGBColorSpace;art.anisotropy=8;art.needsUpdate=true;
    const placeholder=material.map;material.map=art;material.needsUpdate=true;placeholder.dispose();
   };
   if(board){
    const canvas=document.createElement('canvas');canvas.width=art.image.width;canvas.height=art.image.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(art.image,0,0);
    const done=()=>{
     if(id==='bank'){
      ctx.save();ctx.globalCompositeOperation='color';ctx.fillStyle=trim;
      ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();
     }
     lettering(ctx,canvas.width,canvas.height,board[1]);art.image=canvas;finish();
    };
    board[2]?emblemBoard(ctx,canvas.width,canvas.height,board[2],done):done();
    return;
   }
   if(id!=='club'){
    // Print the dark ink in the storefront trim color while retaining painted highlights and lettering.
    const canvas=document.createElement('canvas');canvas.width=art.image.width;canvas.height=art.image.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(art.image,0,0);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),rgb=pixels.data;
    const ink=[1,3,5].map(start=>parseInt(trim.slice(start,start+2),16));
    for(let i=0;i<rgb.length;i+=4){
     const light=.213*rgb[i]+.715*rgb[i+1]+.072*rgb[i+2];
     const blend=Math.max(0,1-light/148)*.86;
     for(let channel=0;channel<3;channel++){
      const pigment=ink[channel]*(.52+light/115);
      rgb[i+channel]+=(pigment-rgb[i+channel])*blend;
     }
    }
    ctx.putImageData(pixels,0,0);art.image=canvas;
   }
   finish();
  });
 }
 function exterior(id,label,x,z,w,d,street=18){
  const front=z+d/2;
  (area.mapBuildings??=[]).push({id,x,z,w,d});
  if(id==='home'){
   town.homeShell=new T.Group();town.homeShell.position.set(x,0,z);group.add(town.homeShell);
   area.blocks.push([x-w/2,x+w/2,z-d/2,front-.2]);
   box(x,.025,(front+street-6)/2,3,.05,Math.abs(street-6-front),'#b7aa92');
   const entry=door(x,front+.16);area.homeDoor=entry;
   point(x,front+1.8,'enter Home',()=>town.crossDoor('home')).door=true;
   return;
  }
  const [finish,color]=fronts[id],wall='facade-'+id;
  const plaster=materials.get(finish).clone();plaster.color.set(color);materials.set(wall,plaster);
  box(x,2,z-d/2,w,4,.2,wall);for(const side of [-1,1]){
   box(x+side*w/2,2,z,.2,4,d,wall);
   box(x+side*(w/4+.48),2,front,(w-1.92)/2,4,.2,wall);
  }
  area.blocks.push([x-w/2,x+w/2,z-d/2,front-.2]);
  box(x,3.35,front,1.94,1.3,.22,wall);
  
  box(x,4.28,z,w+1,.1,d+1,pine);
  if(id==='home'||id==='club'){box(x-w*.28,4.95,z-1,.8,2.2,.95,'brick');box(x-w*.28,6.1,z-1,.99,.15,1.13,stone)}
  for(const side of [-1,1]){
   box(x+side*(w*.5-.14),2,front+.16,.19,4,.2,stone);
   box(x+side*w*.31,1.12,front+.24,2.85,.16,.52,stone);
   box(x+side*(w*.5-.48),1.45,front+.14,.09,2.9,.10,'#605b4c');
   for(let k=0;k<4;k++)box(x+side*(w*.28+k*.49),.44,front+.64,.57,.58,.75,'#506344');
  }
  box(x,4.1,z,w+.7,.25,d+.7,stone);
  const roofGeo=new T.ConeGeometry(1,2,4).rotateY(Math.PI/4);const roof=mesh(roofGeo,'slate',x,5.12,z);roof.scale.set(w*.76,1,d*.78);
  box(x,.16,front+1,w*.73,.32,2,stone);
  const entry=door(x,front+.16);
  if(id==='shop'){
   for(const side of [-1,1]){
    box(x+side*6,1.73,front+.13,6.2,2.5,.12,'#344842');
    box(x+side*6,1.02,front+.36,5.8,.11,.39,wood);
    for(let i=-1;i<=1;i++){
     const px=x+side*6+i*1.46;
     if(side<0){
      const cloth=['#c9b58e','#416954','#b17d70'][i+1];
      box(px,1.84,front+.31,.57,.75,.14,cloth);
      for(const dir of [-1,1])box(px+dir*.33,2.06,front+.32,.24,.26,.14,cloth).rotation.z=dir*.38;
     }else{
      const shaft=box(px,1.73,front+.35,.035,1.3,.04,'#bbc4bf');shaft.rotation.z=-.12;
      box(px-.04,1.1,front+.36,.2,.11,.10,'#626f69');
     }
    }
    const glazing=new T.Mesh(new T.PlaneGeometry(6.2,2.5),new T.MeshStandardMaterial({color:0xbcd4d9,transparent:true,opacity:.16,depthWrite:false,roughness:.15}));
    glazing.position.set(x+side*6,1.73,front+.46);group.add(glazing);
    for(let i=-2;i<=2;i++)box(x+side*6+i*1.12,1.73,front+.25,.075,2.52,.08,wood);
    const awning=box(x+side*6,3.12,front+.72,6.6,.12,1.55,pine);awning.rotation.x=.16;
   }
  }
  if(id==='museum'||id==='bank'){
   // A recessed upper gallery leaves the original cornice visible between storeys.
   const glass='#496571',trim='#eedcc4',upperFront=front-.36,sideWall=w/2-.36;
   box(x,5.95,z,w-.72,3.58,d-.72,wall);
   box(x,4.24,z,w+.42,.24,d+.42,trim);
   box(x,7.74,z,w+.25,.25,d+.25,stone);
   box(x,7.94,z,w+.64,.16,d+.60,trim);
   roof.position.y=8.98;
   for(const dx of id==='bank'?[-6,-2,2,6]:[-7,-3.5,0,3.5,7]){
    const wx=x+dx;
    box(wx,6.08,upperFront+.09,2.12,2.36,.20,trim);
    box(wx,6.08,upperFront+.21,1.82,2.04,.10,glass);
    box(wx,6.08,upperFront+.29,.09,2.04,.07,trim);
    box(wx,6.42,upperFront+.29,1.82,.10,.07,trim);
    box(wx,4.85,upperFront+.17,2.4,.15,.40,stone);
   }
   for(const side of [-1,1]){
    const sx=x+side*sideWall;
    for(const dz of [-4,0,4]){
     box(sx+side*.08,6.08,z+dz,.2,2.36,2.08,trim);
     box(sx+side*.20,6.08,z+dz,.10,2.04,1.8,glass);
     box(sx+side*.28,6.38,z+dz,.07,.10,1.8,trim);
     box(sx+side*.28,6.08,z+dz,.07,2.04,.09,trim);
    }
   }
  }
  if(id==='club'){
   // A full upper storey rises above the existing entrance and carriage porch.
   box(x,5.72,z,w-.6,3.1,d-.7,wall);box(x,7.33,z,w+.5,.22,d+.4,linen);
   roof.position.y=8.34;
   for(const dx of [-18,-14,-10,-6,-2,2,6,10,14,18]){
    box(x+dx,5.8,front-.30,1.82,1.72,.18,'#455e65');
    box(x+dx,5.8,front-.17,.08,1.73,.07,linen);box(x+dx,5.8,front-.17,1.84,.07,.07,linen);
    box(x+dx,4.90,front-.20,2.07,.12,.30,stone);
   }
   box(x,8.85,z,3.6,1.8,3.6,linen);const cupola=mesh(new T.ConeGeometry(3.2,2.1,4),pine,x,10.72,z);cupola.rotation.y=Math.PI/4;
   box(x,3.65,front+1.7,14,.4,4,stone);
   for(const dx of [-6,-4,4,6]){column(x+dx,1.83,front+3,.34,3.35,stone,.41);column(x+dx,.20,front+3,.53,.35,stone)}
   area.vehicleBlocks.push([x-7,x+7,front,front+3.6]);
   for(const dx of [-12,12]){box(x+dx,4.9,z,5.4,2.3,5.5,'brick');const peak=mesh(new T.ConeGeometry(4.45,2.5,4),pine,x+dx,7.1,z);peak.rotation.y=Math.PI/4}
  }
  for(const s of [-1,1]){
   const wx=x+s*w*.31;box(wx,2,front+.1,2.5,1.65,.12,'#547573');
   box(wx,2,front+.19,.09,1.68,.09,linen);box(wx,2,front+.19,2.5,.09,.09,linen);
   column(x+s*2.15,1.64,front+1.55,.16,3.2,stone,.22);
  }
  if(['market','frames','furniture','realty','grille'].includes(id)){
   for(const side of [-1,1]){
    const wx=x+side*w*.31;
    if(id==='market'||id==='grille'){
     for(let i=0;i<7;i++){
      const canopy=box(wx+(i-3)*.47,2.94,front+.69,.47,.10,1.18,i%2?linen:fronts[id][2]);canopy.rotation.x=.19;
      box(wx+(i-3)*.47,2.75,front+1.27,.47,.22,.06,i%2?linen:fronts[id][2]);
     }
    }else{
     for(const dx of [-1.53,1.53])box(wx+dx,2,front+.2,.42,1.71,.11,fronts[id][2]);
     box(wx,1.04,front+.28,3.52,.18,.42,wood);
    }
   }
  }
  if(id==='cartshop'){
   const wx=x+w*.3;box(wx,1.52,front+.29,4,2.82,.13,'#849396');
   for(let j=0;j<9;j++)box(wx,.32+j*.29,front+.38,3.9,.04,.06,'#44565d');
  }
  for(const dx of [-1.9,1.9])box(x+dx,3.65,front+1.03,.10,.13,2.08,wood);
  box(x,3.31,front+.88,id==='bank'?8.5:5.1,.27,2.45,stone);shopSign(id,label,x,id==='club'?4.15:4.05,front+(id==='club'?3.84:2.16),id==='club'?9.8:id==='bank'?8:4.85);
  box(x,.025,(front+street-6)/2,3,.05,Math.abs(street-6-front),'#b7aa92');
  area.vehicleBlocks.push([x-w*.365,x+w*.365,front,front+2]);
  area[id+'Door']=entry;point(x,front+1.8,'enter '+label,()=>town.crossDoor(id)).door=true;
 }
 room('outside','Prestige Village',[-140,140,-83,108]);
 box(0,-.16,18,310,.3,206,'lawn');
 const squareZ=18,island=19,outer=31;
 // Four approaches terminate at the ring and leave the civic island pedestrian-only.
 road(-132,squareZ,-30,squareZ);road(30,squareZ,132,squareZ);
 road(0,-74,0,-12);road(0,48,0,99);
 for(const x of [-132,132])road(x,-74,x,99);
 road(0,-32,132,-32);
 for(const z of [-74,99])road(-132,z,132,z);
 for(const x of [-132,132])for(const z of [-74,99])box(x,.008,z,12,.066,12,'road');
 ellipse(0,squareZ,outer,outer,island/outer,'#54575a',.046);
 ellipse(0,squareZ,island,island,.966,stone,.062);
 ellipse(0,squareZ,18.5,18.5,0,'#c8bc9f',.059);
 for(let k=0;k<36;k++){
  const a=k*Math.PI/18;
  roadPaint(25*Math.cos(a),squareZ+25*Math.sin(a),.12,2.2,-a,'#ecdfbf',.058);
 }
 for(const sign of [-1,1]){
  for(let n=-4.8;n<=4.8;n+=1.35){
   box(sign*35,.065,squareZ+n,2.2,.014,.66,linen);
   box(n,.065,squareZ+sign*35,.66,.014,2.2,linen);
  }
 }
 for(const [x,z] of [[-80,10.8],[-80,25.2],[80,10.8]])box(x,.04,z,96,.085,1.65,'#c5bcab');
 area.roundabout={x:0,z:squareZ,island};
 column(0,.32,squareZ,5.8,.52,stone);
 column(0,.62,squareZ,5.46,.11,'#609399');
 column(0,1.19,squareZ,2.5,1.16,'#455952',3.12);
 column(0,1.87,squareZ,2.74,.24,stone);
 area.people.push({x:0,z:squareZ,y:1.99,statue:true,putting:true,scale:3.3});
 area.blocks.push([-5.75,5.75,squareZ-5.75,squareZ+5.75]);
 sign('THE FINAL PUTT',0,1.17,squareZ+2.85,2.8);
 town.jets=[];
 for(let k=0;k<16;k++){
  const a=k*Math.PI/8,c=Math.cos(a),d=Math.sin(a);
  const path=new T.QuadraticBezierCurve3(new T.Vector3(c*2.65,1.8,squareZ+d*2.65),new T.Vector3(c*3.9,3.8,squareZ+d*3.9),new T.Vector3(c*4.95,.69,squareZ+d*4.95));
  mesh(new T.TubeGeometry(path,18,.036,6,false),'#b5dcdb',0,0,0);
  const drop=mesh(new T.SphereGeometry(.075,8,6),'#dfefee',0,0,0);
  drop.userData.dynamic=true;town.jets.push({drop,path});
 }
 for(const [x,z] of [[-9,10],[9,10],[-10,25],[10,25],[74,87],[116,72],[-11,31],[8,31],[35,79],[98,88]])bench(x,z);
 function picnic(x,z){
  for(let i=-2;i<=2;i++)box(x,.87,z+i*.2,2.85,.12,.185,'oak');
  for(const side of [-1,1]){
   box(x,.47,z+side*.88,2.85,.12,.37,wood);
   for(const dx of [-.95,.95])box(x+dx,.4,z+side*.45,.13,.92,.16,pine).rotation.x=side*.58;
  }
  area.blocks.push([x-1.45,x+1.45,z-1.06,z+1.06]);
  point(x,z+1.6,'sit at the picnic table',()=>{town.heading=Math.PI;town.seat=new T.Vector3(x,.58,z+.88)});
 }
 picnic(-9,19);picnic(9,19);picnic(54,84);picnic(62,86);
 // Use one shoreline profile for the water, walking loop and collision boundary.
 const lake={x:80,z:59,rx:36,rz:23,shape:a=>1+.09*Math.sin(3*a+.4)+.055*Math.cos(2*a-.6)};
 area.lake=lake;
 function lakesideStrip(inner,outer,color,height){
  const vertices=[],indices=[];
  for(let i=0;i<=144;i++){
   const a=i*Math.PI/72,w=lake.shape(a),c=Math.cos(a),d=Math.sin(a);
   for(const off of [inner,outer]){
    vertices.push(lake.x+c*Math.max(0,lake.rx*w+off),height,lake.z+d*Math.max(0,lake.rz*w+off));
   }
   if(i){const j=i*2;indices.push(j-2,j,j-1,j-1,j,j+1)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const strip=mesh(geo,color,0,0,0);
  if(inner===-50){
   town.waveClock={value:0};
   strip.material.onBeforeCompile=shader=>{
    shader.uniforms.waveClock=town.waveClock;
    shader.vertexShader='varying vec2 lakePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lakePos=position.xz;');
    shader.fragmentShader='uniform float waveClock;varying vec2 lakePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float wave=sin(lakePos.y*2.4+lakePos.x*.66-waveClock*1.9+sin(lakePos.x*.43+waveClock*.6));
     diffuseColor.rgb+=vec3(.10,.16,.15)*smoothstep(.78,1.,wave)*(.54+.45*sin(lakePos.x*.63+lakePos.y*.29));`);
   };
  }
 }
 lakesideStrip(-50,0,'#507f83',.071);lakesideStrip(0,1.15,'#aaae89',.065);
 lakesideStrip(2.8,3.12,'#a89979',.059);lakesideStrip(3.12,5.85,'#cfbf9c',.06);
 lakesideStrip(5.85,6.15,'#a89979',.059);
 for(let k=0;k<65;k++){
  const a=k*.89,r=.83*Math.sqrt(random()),w=lake.shape(a);
  box(lake.x+lake.rx*w*r*Math.cos(a),.08,lake.z+lake.rz*w*r*Math.sin(a),1+random()*1.8,.008,.025,'#80a5a3');
 }
 // Low shoreline planting stays inside the walking loop, leaving the recovery stand clear.
 for(const a of [.18,.91,2.14,2.85,3.43,4.24,4.83,5.65]){
  for(let j=0;j<8;j++){
   const t=a+j*.012,w=lake.shape(t),x=lake.x+(lake.rx*w+.55)*Math.cos(t),z=lake.z+(lake.rz*w+.55)*Math.sin(t);
   column(x,.36,z,.025,.68+(j%3)*.13,'#758d51').rotation.z=.15*Math.sin(j);
   if(j%3===0)column(x,.73,z,.052,.18,'#7f6545');
  }
  const w=lake.shape(a),rock=mesh(new T.DodecahedronGeometry(.6),'#989285',lake.x+(lake.rx*w+1.6)*Math.cos(a),.14,lake.z+(lake.rz*w+1.6)*Math.sin(a));
  rock.scale.set(1.3,.52,.87);
 }
 // Recovery stand on the outer side of the lakeside path.
 box(87,.49,88,3.4,.98,1.4,'oak',true);box(87,1.02,88,3.6,.10,1.55,stone);
 for(const x of [85.45,88.55])column(x,1.64,87.42,.075,3.28,wood);
 box(87,3.22,88,3.8,.16,2.3,pine);sign('LAKE BALL RECOVERY',87,2.78,88.65,3.45);
 for(const x of [86.1,86.52]){column(x,1.43,87.9,.16,.76,'#97a5a2');column(x,1.86,87.9,.055,.12,brass)}
 mesh(new T.TorusGeometry(.35,.09,10,32),'#d87b46',88.12,.59,88.74);
 point(87,89.57,'dive for balls',()=>town.action('dive'));
 sign('LAKESIDE WALK',77,1.6,88,4);column(77,.7,87.9,.09,1.4,wood);
 person(-8,30,'Avery',['The bronze golfer stands above the fountain. Follow the west road for the golf museum.','The lakeside path makes a full loop.']);
 exterior('home','Home',-45,-5,10,10);exterior('shop','Prestige Pro Shop',-41,77,21,15,99);
 exterior('club','Prestige Clubhouse',54,-54,46,24,-32);exterior('market','Market',65,-8,9,9);
 exterior('cartshop','Prestige Cart Works',-72,81,19,12,99);
 exterior('mini','Champions Mini Putting',92.5,-52,18,13,-32);
 for(const side of [-1,1]){const x=92.5+side*6;box(x,3.05,-44.85,4.5,.15,1.5,'#638882');column(x,.85,-43.6,.34,1.7,'#cc8270');}
 exterior('realty','Prestige Realty',81,-8,13,10);
 exterior('grille','Village Grille',116,-8,15,12);
 for(const x of [111,121]){const shade=box(x,3,-1.4,3.8,.16,1.4,'#bd754b');shade.rotation.x=.14}
 exterior('frames','Prestige Frames',98,-10,13,10);
 exterior('furniture','Prestige Home',-112,-7,17,13);
 exterior('bank','Prestige Bank',-63,-7.5,21,15);
 exterior('museum','Golf History Museum',-85,-7,19,13);
 function streetLamp(x,z){
  area.vehicleBlocks.push([x-.12,x+.12,z-.12,z+.12]);
  column(x,2.2,z,.074,4.4,pine);column(x,4.4,z,.25,.52,'#f5deb2');column(x,4.72,z,.32,.15,pine,.18);
 }
 for(const x of [-116,-99,-69,-52,-37,37,54,72,90,107])streetLamp(x,10);
 // Each face uses the reader's direction of travel for its arrows.
 const north=[0,-1],east=[1,0],south=[0,1],west=[-1,0];
 function guidepost(x,z,yaw,street,routes){
  const width=4.7,height=.65+routes.length*.48;
  column(x,1.63,z,.10,3.26,wood);
  area.vehicleBlocks.push([x-.15,x+.15,z-.15,z+.15]);
  const backing=box(x,3.15,z,width+.07,height+.07,.15,brass);
  backing.rotation.y=yaw;
  for(const angle of [yaw,yaw+Math.PI]){
   const c=document.createElement('canvas');c.width=768;c.height=Math.round(height*768/width);
   const g=c.getContext('2d');g.fillStyle='#16392f';g.fillRect(0,0,c.width,c.height);
   g.fillStyle='#e5c47e';g.font='bold 54px Georgia';g.fillText(street,24,65,720);
   g.fillRect(24,84,720,2);g.font='bold 47px sans-serif';g.fillStyle='#fff6df';
   routes.forEach(([label,[dx,dz]],i)=>{
    const right=dx*Math.cos(angle)-dz*Math.sin(angle),forward=-dx*Math.sin(angle)-dz*Math.cos(angle);
    const n=(Math.round(Math.atan2(right,forward)/(Math.PI/4))+8)%8;
    const y=151+i*78;g.fillText(['↑','↗','→','↘','↓','↙','←','↖'][n],23,y);g.fillText(label,104,y,635);
   });
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   const face=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}));
   face.rotation.y=angle;face.position.set(x+.083*Math.sin(angle),3.15,z+.083*Math.cos(angle));group.add(face);
  }
 }
 const cross=Math.PI/2;
 const exits=[['Prestige Bank & Museum',west],['Market & Prestige Frames',east],['Clubhouse',north],['Pro Shop & Lakeside Walk',south]];
 for(const [x,z,a] of [[-36,26,cross],[36,26,cross],[8,-18,0],[-8,54,0]])guidepost(x,z,a,'Founders Circle · Exits',exits);
 guidepost(-61,9,cross,'Heritage Lane',[['Prestige Bank',north],['Museum & Prestige Home',west],['Your Home & Town Square',east]]);
 guidepost(-121,26,cross,'Heritage Lane',[['Prestige Home & Museum',east],['West Boundary Road',west]]);
 guidepost(52,26,cross,'Market Street',[['Market, Frames & Village Grille',east],['Town Square',west]]);
 guidepost(121,9,cross,'Market Street',[['Frames, Realty & Market',west],['East Shore Drive',east]]);
 guidepost(8,-40,0,'Clubhouse Approach',[['Clubhouse · Champions Way',east],['Town Square',south],['North Ridge Road',north]]);
 guidepost(44,-40,cross,'Champions Way',[['Clubhouse & Mini Putting',east],['Town Square via Approach',west]]);
 guidepost(-8,89,0,'Garden Avenue',[['Pro Shop · Fairway Drive',west],['Lakeside Walk',east],['Town Square',north]]);
 guidepost(-41,90,cross,'Fairway Drive',[['Cart Works',west],['Pro Shop entrance',north],['Garden Avenue & Lake',east]]);
 guidepost(72,90,cross,'Fairway Drive',[['Lakeside Walk',north],['Pro Shop',west]]);
 guidepost(-123,-65,.25*Math.PI,'North Ridge Road',[['Clubhouse Approach',east],['West Boundary Road',south]]);
 guidepost(122,-65,-.25*Math.PI,'North Ridge Road',[['Clubhouse Approach',west],['East Shore Drive',south]]);
 guidepost(-122,89,-.25*Math.PI,'West Boundary Road',[['Museum via Heritage Lane',north],['Pro Shop via Fairway Drive',east]]);
 guidepost(122,89,.25*Math.PI,'East Shore Drive',[['Market Street',north],['Lake & Pro Shop',west]]);
 guidepost(-123,9,cross,'West Boundary Road',[['Heritage Lane & Museum',east],['Fairway Drive',south]]);
 guidepost(123,-41,0,'East Shore Drive',[['Clubhouse · Champions Way',west],['Market Street',south]]);
 const crown=new T.IcosahedronGeometry(1,2);
 for(let i=0;i<88;i++){
  const x=random()*170-84,z=i%2===0?87+random()*5:-28-random()*15,h=3+random()*2;
  if(area.roads.some(([l,r,t,b])=>x>l-3&&x<r+3&&z>t-3&&z<b+3))continue;
  if((Math.abs(x+72)<14&&Math.abs(z-81)<11)||Math.abs(x)<8||(x>30&&z>80)||(x>22&&z<0)||(x<-20&&x>-60&&z>80))continue;
  area.vehicleBlocks.push([x-.29,x+.29,z-.29,z+.29]);
  column(x,h*.5,z,.13,h,wood,.28);
  const leaf=mesh(crown,i%3===0?'#4a6940':'#395b3b',x,h+.6,z);leaf.scale.set(2.3,h*.6,2);
  for(let j=0;j<3;j++){
   const angle=j*2.1+x;
   const branch=mesh(crown,j===1?'#536f42':'#446540',x+Math.sin(angle)*1.35,h-.2+j*.36,z+Math.cos(angle)*1.3);
   branch.scale.set(1.65,1.45,1.8);
  }
 }
 // Place a continuous earth berm at the same perimeter used by movement.
 const [westEdge,eastEdge,northEdge,southEdge]=area.bounds;
 function bank(x1,z1,x2,z2,nx,nz){
  const pts=[],idx=[],segments=Math.ceil(Math.hypot(x2-x1,z2-z1)/6);
  for(let i=0;i<=segments;i++){
   const f=i/segments,x=x1+(x2-x1)*f,z=z1+(z2-z1)*f;
   for(const [d,h] of [[0,0],[4,2.2],[10,6.5+1.1*Math.sin(x*.09+z*.12)],[18,4]]){
    pts.push(x+nx*d,h,z+nz*d);
   }
   if(i)for(let j=0;j<3;j++){const k=4*i+j;idx.push(k-4,k,k+1,k-4,k+1,k-3)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals();
  mesh(geo,'#70855d',0,0,0).material.side=T.DoubleSide;
 }
 bank(westEdge-15,northEdge,eastEdge+15,northEdge,0,-1);bank(eastEdge+15,southEdge,westEdge-15,southEdge,0,1);
 bank(westEdge,southEdge+15,westEdge,northEdge-15,-1,0);bank(eastEdge,northEdge-15,eastEdge,11,1,0);bank(eastEdge,25,eastEdge,southEdge+15,1,0);
 for(const [x,z,name] of [[-9.7,10.22,'Sam'],[8.3,10.22,'Pat'],[10.7,25.22,'Leslie'],[73.3,87.22,'Jules'],[-9.7,18.12,'Chris'],[9.7,18.12,'Jo'],[54.7,83.12,'Robin']]){
  area.people.push({x,z,name,seated:true});
 }
 for(const [name,lap] of [['Casey',0],['Devin',.54]])area.people.push({x:lake.x,z:lake.z,name,lap});
 person(-55,8,'Drew',['The course starter is inside the clubhouse.']);
 person(-33,86,'Blair',['The pro shop stocks the original ball colors as well as yellow and pink.']);
 // Short-game lawn, approached from the west side of the square.
 const lawnX=-66,lawnZ=51;
 area.practiceBoundary={x:lawnX,z:lawnZ,rx:23.8,rz:19.4};
 ellipse(lawnX,lawnZ,22,18,0,'#608152',.06);
 ellipse(lawnX,lawnZ,12.5,10.2,0,'#75985f',.07);
 const turf=surface('lawn');turf.color.set('#dae8ab');materials.set('practiceTurf',turf);
 ellipse(lawnX,lawnZ,11,9,0,'practiceTurf',.09);
 for(let i=-4;i<=4;i++){
  const x=i*2.15,z=Math.sqrt(1-(x/11)**2)*8.55;
  if(i%2===0){const stripe=box(lawnX+x,.092,lawnZ,1.55,.004,z*1.76,'#98ad74');stripe.material.transparent=true;stripe.material.opacity=.27}
 }
 for(const [dx,dz] of [[-14,0],[14,0],[0,-12],[0,12]]){
  const x=lawnX+dx,z=lawnZ+dz;
  ellipse(x,z,4.25,2.95,0,'#486640',.081);ellipse(x,z,4,2.73,0,'#bdab81',.087);ellipse(x+.13,z+.08,3.7,2.42,0,'#e2cda4',.095);
 }
 ellipse(lawnX,lawnZ,.19,.19,0,'#2c3528',.11);
 column(lawnX,1.32,lawnZ,.024,2.63,linen);box(lawnX+.36,2.45,lawnZ,.70,.38,.024,linen);
 // Omit one span in the direction of the home (north-east).
 const gate=Math.atan2(-5-lawnZ,-45-lawnX),spans=32,posts=[];
 for(let i=0;i<spans;i++){
  const a=gate+(i+.5)*2*Math.PI/spans,x=lawnX+23.8*Math.cos(a),z=lawnZ+19.4*Math.sin(a);
  column(x,.095,z,.27,.19,stone);column(x,.63,z,.077,1.06,brass);
  mesh(new T.SphereGeometry(.14,12,8),brass,x,1.22,z);posts.push(new T.Vector3(x,1.09,z));
  area.blocks.push([x-.13,x+.13,z-.13,z+.13]);
  if(i){
   const prev=posts[i-1],end=posts[i],mid=prev.clone().lerp(end,.5);mid.y-=.55;
   mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(prev,mid,end),12,.052,7,false),'#733b35',0,0,0);
   for(let k=1;k<=6;k++){const p=prev.clone().lerp(end,k/7);area.blocks.push([p.x-.13,p.x+.13,p.z-.13,p.z+.13])}
  }
 }
 const mouth=posts[0].clone().lerp(posts.at(-1),.5);
 sign('SHORT GAME GREEN',posts[0].x+1.2,1.65,posts[0].z,2.9);
 area.practiceGate=[mouth.x+Math.cos(gate)*.8,mouth.z+Math.sin(gate)*.8];
 point(mouth.x+Math.cos(gate)*.8,mouth.z+Math.sin(gate)*.8,'enter putting & chipping practice',()=>town.action('practice'));
 function kiosk(x,z,title,action,canopy){
  box(x,.56,z,3.3,1.12,1.45,wood,true);box(x,1.15,z,3.54,.12,1.62,linen);
  for(const dx of [-1.55,1.55])column(x+dx,1.8,z,.06,1.55,brass);
  box(x,2.59,z,3.95,.19,2.45,canopy);shopSign(action,title,x,2.65,z+1.26,3.05);
  point(x,z+1.55,action==='studio'?'design a shirt or hat':'shop golf balls',()=>town.action(action));
 }
 kiosk(-10,16,'MEMBER STUDIO','studio','#715240');kiosk(10,16,'BALL SHOP','ballshop',pine);
 for(let i=0;i<5;i++)mesh(new T.SphereGeometry(.11,12,8),[linen,'#c3da89','#f5c255','#c3d9ef','#dba090'][i],9+i*.4,1.33,16);
 person(-34,4,'Alex',['The pro shop is down the road. The fitter works in the simulator bay at the back.','Your round starts at the desk inside the clubhouse.']);
 person(19,3,'Coach Timmy',['White arrows on the green point downhill.','Check the wind before choosing your club.']);
 guidepost(-40,7,0,'Heritage Lane',[['Museum & Prestige Home',west],['Town Square',east],['Short-game green',south]]);
 buildCreekOutside(town,area,{box,mesh,column,road,sign,door,point,bench,picnic,person,bank,guidepost,streetLamp});
 const outdoors=area;
 function interior(id,label,w,d,floor,bare=false){
  room(id,label,[-w/2+.55,w/2-.55,-d/2+.55,d/2-.55]);
  box(0,-.09,0,w,.18,d,floor);box(0,1.8,-d/2,w,3.6,.18,stone);
  for(const s of [-1,1]){box(s*w/2,1.8,0,.16,3.6,d,stone);box(s*w/2,1,0,.24,.12,d,wood)}
  for(let x=-w/2+2;x<w/2&&!bare;x+=4){
   box(x,2.1,-d/2+.13,2.75,1.75,.12,'#829c9c');box(x,2.1,-d/2+.22,.09,1.78,.08,linen);
  }
  area.door=door(0,d/2-.12);
  point(0,d/2-1,'go outside',()=>town.crossDoor('outside')).door=true;
 }
 function staircase(label,arrive){
  area.stair=true;
  for(let i=0;i<15;i++){
   const h=(i+1)*.22,z=10-i*.41;
   box(15,h/2,z,3.12,h,.42,'oak');
   box(15,h+.018,z+.015,3.22,.04,.44,stone);
   box(15,h+.046,z,1.75,.018,.40,'#78493d');
   box(15,h-.024,z+.216,1.82,.033,.038,brass);
  }
  for(const x of [13.46,16.54]){
   const rail=box(x,2.72,7.13,.115,.13,6.69,wood);rail.rotation.x=.492;
   for(let i=0;i<15;i++){
    const h=(i+1)*.22,z=10-i*.41;
    column(x,h+.50,z,.037,1,brass);
    if(i%7===0){box(x,h+.53,z,.19,1.08,.19,wood);mesh(new T.SphereGeometry(.14,12,8),brass,x,h+1.12,z)}
   }
  }
  box(15,3.16,3.38,3.22,.34,1.67,'oak');box(15,3.35,3.38,1.8,.035,1.67,'#78493d');
  sign(label,15,2.57,11.65,3.2);point(15,3.65,'enter the upstairs gallery',arrive,4.65);
 }
 function collection(first){
  exhibits.slice(first,first+10).forEach((entry,i)=>{
   const x=-12+(i%5)*5.4,z=i<5?-6:2;
   box(x,.53,z,2.81,1.06,1.48,'oak',true);box(x,1.09,z,2.94,.10,1.58,pine);
   const replica=makeReplica(entry[1]);replica.position.set(x,1.15,z);group.add(replica);
   sign(entry[0],x,.85,z+.76,2.6);
   point(x,z+1.40,'inspect '+entry[0],()=>inspectReplica(town,entry));
  });
 }
 interior('bank','Prestige Bank',24,18,'marble',true);
 box(0,1.64,-7.83,14,3.15,.12,pine);
 for(const x of [-6.9,6.9])box(x,1.64,-7.73,.09,3.08,.08,brass);
 sign('PRESTIGE BANK',0,2.75,-7.66,6);
 counter(0,-5.3,'MEMBER SERVICES','visit the bank teller',()=>town.action('bank'));
 person(-.85,-6.5,'Morgan, the teller',['Welcome to Prestige Bank. Use the counter to manage your savings or loan.']);
 // The cash machine faces the entrance with a clear approach beside the waiting area.
 const atmX=-8,atmZ=-5;
 box(atmX,1.02,atmZ,1.48,2.04,.88,'#34433f',true);
 box(atmX,1.52,atmZ+.46,1.12,.69,.07,'#c0c8bd');
 box(atmX,1.51,atmZ+.51,.91,.48,.04,'#86c8c0');
 box(atmX,.96,atmZ+.56,1.14,.12,.39,'#afb4ab');
 for(let row=0;row<4;row++)for(let col=0;col<3;col++)
  box(atmX-.15+col*.105,1.035,atmZ+.45+row*.075,.078,.028,.051,'#405352');
 box(atmX,.73,atmZ+.46,.68,.09,.06,'#172320');
 sign('ATM',atmX,2.23,atmZ+.46,1.45);
 point(atmX,atmZ+1.22,'use the ATM',()=>town.action('bankATM'));
 // A brass wheel and inset deposit boxes line the secure wall behind the teller.
 box(7.8,1.57,-8.76,3.45,3.14,.3,'#535e59');
 mesh(new T.TorusGeometry(.48,.058,8,28),brass,7.8,1.49,-8.5);
 for(let spoke=0;spoke<3;spoke++)box(7.8,1.49,-8.49,.065,.91,.07,brass).rotation.z=spoke*Math.PI/3;
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){
  const x=-9.6+col*.66,y=.87+row*.42;
  box(x,y,-8.78,.61,.38,.1,'#918c78');box(x,y,-8.71,.14,.05,.04,brass);
 }
 bench(-5.2,1.8);bench(5.2,1.8);
 box(8.1,.57,4.2,2.4,1.14,.95,'oak',true);
 box(8.1,1.17,4.2,2.58,.1,1.08,'marble');
 for(const x of [7.6,8.27])box(x,1.24,4.24,.42,.04,.49,linen);
 column(8.94,1.36,4.1,.1,.28,pine);
 furnishCreek(town,{interior,box,column,counter,table,couch,sign,point,person,mesh,room,staircase});
 interior('museum','Golf History Museum',36,25,'marble');collection(0);
 person(-8,6,'Cameron',['Ten championship artifacts are on this floor. Take the staircase for ten exhibits on equipment and space exploration.']);
 staircase('EQUIPMENT GALLERY',()=>town.moveTo(town.areas.museumUpper,0,6,Math.PI));
 room('museumUpper','Museum · Equipment Gallery',[-17,17,-11,11]);
 box(0,-.1,0,35,.2,23,'oak');box(0,1.9,-11.5,35,3.8,.2,stone);
 for(const x of [-17.5,17.5])box(x,1.9,0,.2,3.8,23,stone);
 collection(10);sign('DOWNSTAIRS',0,1.8,8.3,2.8);
 point(0,7.7,'return to the museum staircase',()=>town.moveTo(town.areas.museum,15,3.7,0));
 interior('home','Your home',13,11,'oak');
 town.parquet=new T.Mesh(new T.PlaneGeometry(12.85,10.85),new T.MeshStandardMaterial({map:parquetTexture(),roughness:.78}));
 town.parquet.rotation.x=-Math.PI/2;town.parquet.position.y=.003;town.parquet.receiveShadow=true;town.parquet.visible=false;town.parquet.userData.dynamic=true;group.add(town.parquet);
 for(const side of [-1,1])box(side*3.68,1.8,5.5,5.58,3.6,.15,stone);
 box(0,3.15,5.5,1.85,.9,.15,stone);
 couch(-3,-2);table(3,-2);
 town.wallPanels=[];
 for(const x of [-3,0,3]){
  box(x,1.80,-5.04,2.12,1.52,.13,'oak');box(x,1.80,-4.96,1.96,1.37,.035,linen);
  const panel=new T.Mesh(new T.PlaneGeometry(1.83,1.22),new T.MeshBasicMaterial({color:0xffffff}));
  panel.position.set(x,1.80,-4.93);panel.userData.dynamic=true;panel.visible=false;group.add(panel);town.wallPanels.push(panel);
 }
 point(0,-4,'hang framed artwork',()=>town.action('frames'));
 box(-4.7,.36,2,2.8,.64,1.8,wood,true);
 box(-4.7,.74,2,2.78,.22,1.78,linen);box(-5.6,.91,2,.66,.15,1.42,'#f4ebdb');
 box(-4.25,.88,2,1.72,.12,1.78,'#526e65');
 // Mount the full-length mirror flush against the east wall, facing into the room.
 box(6.34,1.43,2,.11,2.57,1.55,'oak');
 const mirror=new Reflector(new T.PlaneGeometry(1.41,2.43),{color:0xf7f7f5,clipBias:.003,textureWidth:512,textureHeight:512,multisample:0});
 mirror.position.set(6.275,1.43,2);mirror.rotation.y=-Math.PI/2;mirror.userData.dynamic=true;group.add(mirror);
 sign('My Player',6.26,2.99,2,1.72).rotation.y=-Math.PI/2;
 point(5.62,2,'change my player',()=>town.action('golfer'),1.95);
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
 interior('club','Prestige Clubhouse',36,29,'marble');
 box(0,.041,8.7,4.4,.055,8.5,'#71483f');
 for(const x of [-2,2])box(x,.073,8.7,.045,.011,8.3,brass);
 const crestMap=new T.TextureLoader().load(new URL('../assets/pcc-member-crest.webp',import.meta.url).href);
 crestMap.colorSpace=T.SRGBColorSpace;
 const emblem=new T.Mesh(new T.PlaneGeometry(3.6,3.6),new T.MeshStandardMaterial({map:crestMap,transparent:true,alphaTest:.08,roughness:1}));
 emblem.rotation.x=-Math.PI/2;emblem.position.set(0,.082,9);group.add(emblem);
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
 counter(-13,-11,'CADDIE DESK','start a caddie shift',()=>town.action('caddie'));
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
 // The dining-room entrance faces the clubhouse carpet, clear of the gallery stairs.
 for(const x of [6.75,11.25])box(x,1.55,7.4,2.5,3.1,.22,'oak',true);
 box(9,3,7.4,2.1,.65,.22,'oak');
 area.tavernDoor=door(9,7.4);point(9,8.9,'enter Prestige Tavern',()=>town.crossDoor('tavern')).door=true;
 sign('MEMBERS LOUNGE',-9,2.9,-11.7,4.9);sign('PRESTIGE TAVERN',9,3.08,7.56,3.85);
 person(-8,-4,'Riley',['A draw curves less than a hook. Try both on the range.','A bunker takes distance off your shot.']);

 for(const x of [-12,-8])point(x,5,'sit in the lounge',()=>{town.heading=0;town.seat=new T.Vector3(x,.62,4)});
 addRangeDecor(group,[-6,0,9],[-10,0,10]);
 area.blocks.push([-11.2,-8.8,8.5,11.8],[-7.4,-5.65,8.65,9.4]);
 sign('GROUNDS CREW',-8,2.15,6.6,2.75);
 point(-8,6,'drive the range ball picker',()=>town.action('picker'));
 point(-4,8,'visit the practice range',()=>town.action('range'));sign('PRACTICE RANGE',-4,1.75,8,2.5);
 staircase('CHAMPIONS GALLERY',()=>town.moveTo(town.areas.gallery,0,4,Math.PI));
 person(2,-8.6,'Lee',['Welcome to the starter desk. Pick a course whenever you are ready.']);
 room('gallery','Clubhouse · Second floor',[-9,9,-7,7]);
 box(0,-.12,0,19,.24,15,'oak');box(0,2,-7.3,19,4,.22,stone);
 for(const side of [-1,1])box(side*9.3,2,0,.22,4,15,stone);
 for(let x=-8;x<=8;x+=4){
  box(x,2.05,-7.1,2.9,2.15,.18,wood);box(x,2.05,-6.96,2.65,1.89,.09,pine);
  column(x,1.91,-6.79,.28,.45,brass,.09);
 }
 sign('CHAMPIONS GALLERY',0,3.44,-6.9,5);couch(-5,1);table(4,-1);
 area.people.push({x:-5.6,z:1,name:'Sandy',seated:true});
 point(-4.35,1.9,'sit in the gallery',()=>{town.heading=0;town.seat=new T.Vector3(-4.35,.62,1)});
 person(-2,-4,'Quinn',['Welcome to the champions gallery. The members lounge is downstairs.']);
 point(0,5,'return to the staircase',()=>town.moveTo(town.areas.club,15,3.7,0));
 interior('mini','Champions Mini Putting',16,13,'oak');
 counter(0,-3.8,'MINI PUTTING','start a mini putting round',()=>town.action('mini'));
 area.people.push({x:0,z:-5,name:'Kit'});
 for(const side of [-1,1]){const x=side*5;box(x,.13,-1,2.85,.26,5.6,'#bca27d',true);box(x,.29,-1,2.65,.075,5.4,'#548461');column(x,.34,-3,.15,.02,'#20352c');}
 sign('CHAMPIONS MINI PUTTING',0,2.9,-6.2,6);
 interior('cartshop','Prestige Cart Works',18,18,'slate');
 counter(0,-6.7,'CART WORKS','browse golf carts',()=>town.action('cartshop'));
 area.people.push({x:0,z:-7.75,name:'Jules'});
 displayCarts(group,area,point,sign,action=>town.action(action));
 interior('realty','Prestige Realty',17,14,'oak');
 counter(0,-3.65,'PRESTIGE REALTY','browse homes and renovations',()=>town.action('realty'));
 area.people.push({x:0,z:-4.85,name:'Reese'});
 for(const [i,home] of homes.entries()){
  const x=[-5,0,5][i],z=i===1?2.2:-.3;
  box(x,.84,z,2.5,.12,2.3,'oak',true);
  for(const side of [-1,1])for(const end of [-1,1])box(x+side,.39,z+end*.88,.12,.78,.12,wood);
  const model=houseModel(home.id,'linen');model.scale.setScalar(.16);model.position.set(x,.91,z);group.add(model);
  sign(home.name,x,.76,z+1.17,1.9);point(x,z+1.65,'browse model homes',()=>town.action('realty'));
  const px=(i-1)*4.1;box(px,2.48,-6.68,3.38,1.96,.15,wood);
  const picture=new T.CanvasTexture(listingPicture(home.id,'linen'));picture.colorSpace=T.SRGBColorSpace;
  const print=new T.Mesh(new T.PlaneGeometry(3.17,1.74),new T.MeshBasicMaterial({map:picture}));print.position.set(px,2.48,-6.58);group.add(print);
 }
 sign('PAINT STUDIO',-6,2.25,-3,2.6);
 point(-5.8,-3,'browse paint colours',()=>town.action('realty:Paint'));
 sign('RENOVATIONS',6,2.25,-3,2.6);
 point(5.8,-3,'browse renovations',()=>town.action('realty:Renovations'));
 interior('furniture','Prestige Home',20,17,'oak');
 counter(0,-6,'PRESTIGE HOME','browse all furniture',()=>town.action('furniture'));
 area.people.push({x:0,z:-7.1,name:'Ellis'});
 sign('LOUNGE COLLECTION',-5,2.85,-8.15,4.2);sign('HOME ESSENTIALS',5,2.85,-8.15,4.2);
 const displays=[[-7,-4],[-4,-4],[4.6,-4],[5,1],[4.8,-2],[-4,1],[-7,1],[-7,4.5],[-4,4.5],[5,4.6]];
 furnishings.forEach((item,i)=>{
  const [x,z]=displays[i],model=furnitureModel(item);
  // Move display meshes into the room's static geometry batches.
  for(const mesh of [...model.children]){mesh.position.x+=x;mesh.position.z+=z;group.add(mesh)}
  if(item.kind!=='rug')area.blocks.push(footprint(item,x,z,0));
  point(x,z+item.d/2+.65,'inspect '+item.name.toLowerCase(),()=>town.action('furniture:'+item.id));
 });
 for(const [id,name] of [['grille','Village Grille'],['tavern','Prestige Tavern'],['willowDining','The Mill Kitchen']]){
  const tavern=id==='tavern',accent=tavern?'#593539':id==='willowDining'?'#446576':'#446656';
  interior(id,name,16,15,tavern?'marble':'oak');
  area.diningTables=[];
  function staffPoint(x,z,label,key){
   const p=point(x,z,label,()=>town.action('service:'+key));
   p.serviceKey=key;
  }
  if(id==='grille'){
   counter(-5,-6.35,'GRILLE STAFF','start a serving shift',()=>town.action('service:desk'));
   staffPoint(4.9,-4.58,'check the kitchen ticket','kitchen');
   sign('KITCHEN PICKUP',4.9,1.65,-5.83,2.25);
  }
  const staff=tavern?'host':'hostess';
  if(tavern){area.parentRoom='club';area.points.at(-1).action='return to the clubhouse'}
  box(0,.015,1,2.5,.025,10,accent);
  for(const x of [-1.15,1.15])box(x,.032,1,.04,.012,10,brass);
  box(4.9,.58,-5.7,3.4,1.16,.85,'oak',true);box(4.9,1.19,-5.7,3.58,.12,1.05,tavern?'marble':stone);
  if(id==='grille'){
   for(const x of [-5,5]){
    const glow=new T.PointLight(0xffb45e,23,12,2);glow.position.set(x,2.45,.8);group.add(glow);
    for(const z of [-2.4,2.1,5.5]){
     const candle=new T.Mesh(new T.SphereGeometry(.054,8,6),new T.MeshBasicMaterial({color:0xffd587}));
     candle.scale.y=1.55;candle.position.set(x,1.28,z);group.add(candle);
    }
   }
  }
  {
   box(0,1.75,-7.02,4.5,3.5,.62,tavern?'marble':'brick');
   box(0,.86,-6.66,2.75,1.55,.1,'#312921');
   for(const x of [-1.63,1.63])box(x,.85,-6.43,.52,1.64,.7,stone,true);
   box(0,1.75,-6.42,3.95,.27,.9,'oak');box(0,.14,-6.27,4.1,.28,1.45,'slate',true);
   for(const angle of [-.27,.31]){const log=column(0,.38,-6.25,.14,1.64,'#483023');log.rotation.set(0,angle,Math.PI/2)}
   area.flames=[];
   for(let i=0;i<11;i++){
    const flame=new T.Mesh(new T.SphereGeometry(1,9,8),new T.MeshBasicMaterial({color:i%2?0xff9a30:0xffde70}));
    flame.position.set((i%6-2.5)*.24,.42,-6.32+Math.floor(i/6)*.22);
    flame.geometry.translate(0,1,0);flame.scale.set(.135,.27,.115);flame.userData.dynamic=true;group.add(flame);area.flames.push(flame);
   }
   area.firelight=new T.PointLight(0xff932f,32,13,2);area.firelight.position.set(0,1.1,-5.8);group.add(area.firelight);
  }
  sign(name.toUpperCase(),0,2.75,-6.68,4);
  for(const x of [-5,5]){
   box(x,1.72,-7.15,3.1,.11,.52,wood);
   for(let j=-2;j<=2;j++){column(x+j*.45,1.96,-7.13,.09,.38,accent);column(x+j*.45,2.18,-7.13,.045,.11,brass)}
   for(const z of [-2.4,2.1,5.5]){
    table(x,z);column(x,.84,z,1.01,.035,tavern?linen:'#c9a982');
    for(const dx of [-.57,.57]){column(x+dx,.875,z,.25,.035,'#faf3df');box(x+dx,.901,z+.31,.27,.022,.12,accent)}
    column(x,.98,z,.052,.25,brass);column(x,1.16,z,.043,.18,'#fff1bc');
    for(const dx of [-1.35,1.35])box(x+dx+Math.sign(dx)*.28,.75,z,.09,.62,.62,accent);
    area.diningTables.push({x,z});
    if(id==='grille'){
     const n=area.diningTables.length;
     sign('TABLE '+n,x,1.03,z+.34,.6);
     staffPoint(x-Math.sign(x)*1.48,z,'serve table '+n,'table'+n);
    }
    for(const dx of [-1.35,1.35]){
     const hint=point(x+dx,z,'talk to the '+staff,()=>town.speak(name,'Please check in at the hostess stand beside the entrance. We’ll walk you to an empty table.'));
     hint.notice='Talk to the '+staff;hint.range=1.65;
    }
   }
   for(const z of [-3,3]){
    box(x>0?7.85:-7.85,1.95,z,.14,1.56,2.15,brass);
    box(x>0?7.73:-7.73,1.95,z,.1,1.4,2,accent);
    const wall=x>0?7.64:-7.64;
    box(wall,2.16,z,.06,.6,1.8,tavern?'#a49e85':'#c8ad88');
    box(wall,1.8,z,.06,.18,1.8,tavern?'#67735c':'#778d80');
    mesh(new T.SphereGeometry(.14,12,8),brass,wall+(x>0?-.055:.055),2.27,z+.48);
    column(x,2.95,z,.40,.35,linen,.55);column(x,3.36,z,.034,.5,brass);
   }
  }
  for(const [x,z,guest] of [[-5,-2.4,'Morgan'],[5,2.1,'Avery'],[-5,5.5,'Reese']]){
   area.people.push({x:x+Math.sign(x)*1.35,z,name:guest,seated:true,yaw:x>0?-Math.PI/2:Math.PI/2});
  }
  person(4.9,-6.35,tavern?'Chef Jules':'Chef Robin',['Our host by the entrance will show you to your table.']);
  area.host={x:1.75,z:4.58,name:tavern?'Ellis':'Maya',host:true};area.people.push(area.host);
  // Keep the approach on the aisle side, with the staff behind the lectern.
  box(1.95,.10,5.45,1.44,.20,.90,wood,true);
  box(1.95,.66,5.45,1.27,1.02,.76,'oak',true);
  box(1.95,1.21,5.45,1.53,.11,.98,brass,true);
  box(1.95,.75,5.844,1.12,.69,.035,accent);
  sign('HOSTESS STAND',1.95,.88,5.875,1.14);
  sign('PLEASE WAIT TO BE SEATED',1.95,.59,5.875,1.12);
  const book=box(1.9,1.29,5.45,.56,.06,.40,linen);book.rotation.y=-.14;
  column(2.44,1.36,5.45,.105,.12,brass,.13);
  area.checkIn=point(.83,5.48,'be seated',()=>town.escortToTable());
  area.checkIn.range=1.8;
 }
 interior('frames','Prestige Frames',13,10,'oak');
 counter(0,-2.4,'PRESTIGE FRAMES','frame a photo or postcard',()=>town.action('frames'));
 area.people.push({x:0,z:-3.55,name:'Morgan'});
 // Five finished course prints above the counter, plus sample rails and a mat-cutting bench.
 const prints=['royal','ocean','summit','misty','dunes'];
 prints.forEach((id,i)=>{
  const x=(i-2)*2.16,style=frameStyles[i*2+1],tex=postcard(marketItem(id));
  const art=new T.CanvasTexture(framedPrint(tex.image,style));art.colorSpace=T.SRGBColorSpace;tex.dispose();
  const piece=new T.Mesh(new T.PlaneGeometry(1.87,1.25),new T.MeshBasicMaterial({map:art}));
  piece.position.set(x,2.4,-4.67);group.add(piece);
 });
 for(let i=0;i<10;i++){
  const z=-2.7+(i%5)*1.17,y=1.36+Math.floor(i/5)*1.05,s=frameStyles[i];
  box(-6.28,y,z,.10,.64,.12,s.color);box(-6.28,y+.263,z+.25,.10,.12,.61,s.color);
  box(-6.21,y+.26,z+.25,.025,.032,.60,s.edge);
 }
 box(4.85,.48,-.7,1.7,.94,4.2,wood,true);box(4.85,1,-.7,1.86,.12,4.35,'oak');
 box(4.85,1.08,-.88,1.32,.05,1.75,'#44685d');
 for(let j=0;j<8;j++)box(4.28+j*.16,1.109,-.88,.009,.005,1.65,'#94ad98');
 for(let j=0;j<10;j++)box(4.85,1.109,-1.6+j*.16,1.24,.006,.009,'#94ad98');
 box(4.9,1.14,-1.16,.13,.04,1.4,'#bfbbb0').rotation.y=.22;
 for(let i=0;i<4;i++)box(4.83+i*.04,1.09+i*.035,.76,.94,.03,.63,i%2?linen:'#c8b392');
 for(let i=0;i<6;i++)column(5.1+(i%2)*.24,1.5,-2.32+Math.floor(i/2)*.2,.085,.86,i%2?linen:'#b99d75');
 for(const x of [-4.8,-3.5]){
  box(x,.48,2.6,.9,.92,1.22,'oak',true);
  for(let k=0;k<4;k++){
   const z=2.25+k*.17,h=1.3+.12*k,c=frameStyles[k+(x<-4?0:5)].color;
   for(const dx of [-.34,.34])box(x+dx,h,z,.072,.7,.062,c);
   for(const dy of [-.32,.32])box(x,h+dy,z,.74,.073,.062,c);
  }
 }
 interior('market','Village Market',16,14,'oak');
 counter(0,-4.3,'HARPER · CHECKOUT','shop with Harper',()=>town.action('market:checkout'));
 box(5.5,.64,4.65,1.55,1.28,.94,wood,true);box(5.5,1.32,4.65,.43,.08,.72,'#252e31');
 sign('PRESTIGE PHONE',5.5,1.97,4.49,2.35);point(5.5,5.45,'buy a Prestige Phone',()=>town.action('phone'));
 const departments=[
  [-5.6,-3,'PICNIC COUNTER','food'],[5.6,-3,'POSTCARDS','card'],[-4,1.5,'COLORED TEES','tee'],
  [4,1.5,'BALL MARKERS','marker'],[-5,4.5,'GOLF TOWELS','towel']
 ];
 for(const [x,z,label,slot] of departments){
  box(x,.7,z,2.36,1.4,.38,pine,true);
  for(const dx of [-1.28,1.28])box(x+dx,.83,z,.085,1.66,.92,wood);
  for(let level=0;level<3;level++){
   const y=.25+level*.46;box(x,y,z,2.7,.075,.97,'oak');box(x,y+.005,z+.49,2.69,.07,.035,brass);
   for(let row=0;row<2;row++)for(let j=0;j<7;j++){
    const px=x-1.08+j*.36,pz=z+.12+row*.21,palette=['#e5b562','#7f9f81','#bf7355','#7a9eac'];
    const color=palette[(j+level)%4];
    if(slot==='food'&&level<2){column(px,y+.14,pz,.084,.21,color);column(px,y+.26,pz,.052,.032,linen)}
    else if(slot==='towel'){for(let n=0;n<3;n++)box(px,y+.065+n*.061,pz,.30,.055,.20,color)}
    else{box(px,y+.15,pz,.24,.21,.055,slot==='card'?linen:color);box(px,y+.15,pz+.034,.19,.135,.012,slot==='card'?color:linen)}
   }
  }
  sign(label,x,1.87,z,2.45);point(x,z+.98,'browse '+label.toLowerCase(),()=>town.action('market:'+slot));
 }

 area.people.push({x:0,z:-5.35,name:'Harper'});
 for(let i=0;i<14;i++){const fruit=mesh(new T.SphereGeometry(.13,8,6),i%3?'#af4936':'#829c45',-1.4+i%7*.43,1.25,-4.3+Math.floor(i/7)*.27)}
 // Batch immobile scenery so a street full of trees and furniture still renders in few draws.
 for(const a of Object.values(town.areas)){
  const batches=new Map();
  for(const object of [...a.group.children]){
   if(!object.isMesh||object.isInstancedMesh||object.userData.dynamic)continue;
   object.updateMatrix();
   const geometry=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();
   geometry.applyMatrix4(object.matrix);
   if(object.userData.roadPaint)object.material.userData.roadPaint=true;
   if(!batches.has(object.material))batches.set(object.material,[]);
   batches.get(object.material).push(geometry);object.removeFromParent();
  }
  for(const [material,parts] of batches){
   const merged=mergeGeometries(parts);
   const mesh=new T.Mesh(merged,material);mesh.castShadow=!material.userData.roadPaint;mesh.receiveShadow=true;a.group.add(mesh);
   for(const geometry of parts)geometry.dispose();
  }
 }
 return outdoors;
}
