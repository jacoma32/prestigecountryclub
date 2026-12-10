import * as T from 'three';
import {gearLogo} from './gear-logos.js?v=shortgame1';
import {brandedGear} from './pro-shop-catalog.js?v=brandgear1';
import {creekGoods,merchants,venues,creekRows,creekAvenues,creekStreetRuns,creekBridges,creekSquare,creekRing,feederX} from './willow-directory.js?v=lookout1';
import {paintedSign,boardFor,signRatio} from './willow-signs.js?v=emb1';
import {buildClubExterior,furnishClub} from './willow-club.js?v=wc3';
import {buildClockSquare,sideBench} from './willow-square.js?v=clean1';
import {buildHighway} from './willow-terrain.js?v=merge1';
import {pier,pierFloor,buildFishing} from './willow-fishing.js?v=merge1';
import {buildLandscape} from './willow-landscape.js?v=clean2';
import {furnishHotel} from './willow-hotel.js?v=wc3';
import {dressShop} from './willow-interiors.js?v=wc3';
const finishes=['brick','siding','stucco','oak'],inks=['#274837','#623b34','#354856','#574438'];
const palette=brand=>{const list=brandedGear.filter(i=>i.brand===brand).map(i=>i.color).filter(Boolean);return [...new Set(list)].slice(0,8).concat(['#365f4a','#7a2f2c','#2f4e6e','#d9c28a']).slice(0,10)};
// A lit shop window: warm back wall, shelves of stock and a hanging lamp, painted once per shop.
const backdrops=new Map();
function windowBackdrop(key,colors,tint){
 if(backdrops.has(key))return backdrops.get(key);
 const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');
 const wall=g.createLinearGradient(0,0,0,256);wall.addColorStop(0,'#f4e4bf');wall.addColorStop(1,'#d9bf8c');g.fillStyle=wall;g.fillRect(0,0,256,256);
 g.fillStyle=tint;g.fillRect(0,170,256,86);
 for(const y of [70,125]){g.fillStyle='#7a5a40';g.fillRect(14,y,228,6);
  for(let x=24;x<230;x+=34){g.fillStyle=colors[(x/34+y)%colors.length|0]||colors[0];g.fillRect(x,y-26,26,24);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+3,y-23,6,18)}}
 g.fillStyle='#4a3425';g.fillRect(126,0,4,26);g.fillStyle='#ffd88a';g.beginPath();g.arc(128,34,15,0,7);g.fill();
 g.fillStyle='rgba(255,226,150,.28)';g.beginPath();g.arc(128,34,50,0,7);g.fill();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;backdrops.set(key,t);return t;
}
const lettering=new Map();
function glassLettering(text,sub){
 const key=text+'|'+sub;if(lettering.has(key))return lettering.get(key);
 const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 let size=76;g.font='bold '+size+'px Georgia';while(g.measureText(text.toUpperCase()).width>440&&size>28){size-=3;g.font='bold '+size+'px Georgia'}
 g.lineWidth=7;g.strokeStyle='rgba(40,28,10,.6)';g.strokeText(text.toUpperCase(),256,92);g.fillStyle='#e8c872';g.fillText(text.toUpperCase(),256,92);
 g.font='italic 40px Georgia';g.fillStyle='rgba(240,225,170,.95)';g.fillText(sub,256,160,455);
 g.strokeStyle='rgba(232,200,114,.9)';g.lineWidth=3;g.beginPath();g.moveTo(96,130);g.lineTo(416,130);g.stroke();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;lettering.set(key,t);return t;
}
export function buildCreekOutside(town,area,{box,mesh,column,road,sign,door,point,bench,picnic,person,bank,guidepost,streetLamp}){
 area.bounds[1]=575;
 // Only the six-metre shoulders of the highway pass through the old boundary.
 area.blocks.push([140,246,-105,11],[140,246,25,130]);
 box(410,-.17,12,330,.30,198,'lawn');
 road(132,18,269,18);
 buildHighway(area,{box,mesh});
 const gateway=paintedSign(area.group,'club',132,3.2,9,6.4,'Willow Creek','flag');gateway.rotation.y=-Math.PI*.37;
 paintedSign(area.group,'club',251,3.2,10,6.4,'Willow Creek Highway','flag');
 const returnSign=sign('Prestige Village',251,3,24,5);returnSign.rotation.y=Math.PI/2;
 const [csx,csz]=creekSquare,club=venues.find(v=>v.id==='willowClub');
 // Pavements stop at the roundabout and the club frontage, and never reach the river.
 function walk(a,b,zz){
  if(b<=a)return;
  const half=Math.sqrt(Math.max(0,(creekRing.outer+1.4)**2-(zz-csz)**2));
  const cuts=creekAvenues.map(x=>[x-6.1,x+6.1]);
  if(half>0)cuts.push([csx-half,csx+half]);
  if(zz>club.z-club.d/2-1.5&&zz<club.z+club.d/2+5)cuts.push([club.x-club.w/2-1,club.x+club.w/2+1]);
  if(Math.abs(zz-csz)>creekRing.outer-6)cuts.push([csx-6.8,csx+6.8]);
  if(zz>=-23&&zz<=25)for(const x of feederX)cuts.push([x-6.6,x+6.6]);
  let segs=[[a,b]];
  for(const [lo,hi] of cuts)segs=segs.flatMap(([st,en])=>en<=lo||st>=hi?[[st,en]]:[[st,Math.min(en,lo)],[Math.max(st,hi),en]]).filter(([st,en])=>en-st>.5);
  for(const [st,en] of segs){
   box((st+en)/2,.046,zz,en-st,.075,2.35,'#d1c4ad');
   const roadZ=creekRows.reduce((near,z)=>Math.abs(z-zz)<Math.abs(near-zz)?z:near);
   box((st+en)/2,.066,zz+Math.sign(roadZ-zz)*1.2,en-st,.08,.16,'#b6a78e');
  }
 }
 for(const z of creekRows){
  for(const [from,to] of creekStreetRuns(z))road(from,z,to,z);
  for(const [from,to] of creekStreetRuns(z))for(const side of [-1,1]){
   const bankZ=z+side*7.35;
   walk(from,Math.min(to,473),bankZ);
   if(to>502)walk(Math.max(502,from),to,bankZ);
  }
 }
 for(const x of creekAvenues)road(x,-54,x,87);
 for(const x of creekAvenues)for(const z of creekRows)box(x,.018,z,12,.06,12,'road');
 // The five streets cross a continuous channel. It uses the Prestige Lake's colour, shoreline and wave pattern.
 const riverX=z=>488+3*Math.sin(z*.038);
 function ribbon(offsetA,offsetB,y,color,side=0){
  const vertices=[],indices=[];
  for(let z=-83,i=0;z<=109;z+=2,i++){
   const x=riverX(z);
   if(side===0)vertices.push(x+offsetA,y,z,x+offsetB,y,z);
   else vertices.push(x+side*(8+offsetA),y,z,x+side*(8+offsetB),y,z);
   if(i)indices.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const strip=mesh(geo,color,0,0,0);strip.material.side=T.DoubleSide;return strip;
 }
 for(const side of [-1,1]){ribbon(0,1.15,.065,'#aaae89',side);ribbon(1.15,1.5,.059,'#a89979',side)}
 for(let z=-83,i=0;z<=109;z+=2,i++){
  if(Math.abs(z-pier.z)<=2.1)continue;
  if(creekBridges.every(row=>Math.abs(z-row)>6.8))area.blocks.push([riverX(z)-8,riverX(z)+8,z-1,z+1]);
 }
 // The pier crosses the strip the river wall skips, so close both sides of the deck and its end.
 area.blocks.push([479.4,497,pier.z-2.1,pier.z-1.55],[479.4,497,pier.z+1.55,pier.z+2.1],[pier.x1,497,pier.z-1.55,pier.z+1.55]);
 area.floorAt=(x,z)=>area.lookoutFloor?.(x,z)||pierFloor(x,z);
 buildFishing(town,area,{box,mesh,column,point,sign});
 const river=ribbon(-8,8,.071,'#507f83');
 river.material.onBeforeCompile=shader=>{
  shader.uniforms.waveClock=town.waveClock;
  shader.vertexShader='varying vec2 lakePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lakePos=position.xz;');
  shader.fragmentShader='uniform float waveClock;varying vec2 lakePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float wave=sin(lakePos.y*2.4+lakePos.x*.66-waveClock*1.9+sin(lakePos.x*.43+waveClock*.6));
   diffuseColor.rgb+=vec3(.10,.16,.15)*smoothstep(.78,1.,wave)*(.54+.45*sin(lakePos.x*.63+lakePos.y*.29));`);
 };
 for(let k=0;k<90;k++){
  const z=-81+k*2.1,u=Math.abs(Math.sin(k*12.9898)*43758.5453)%1;
  box(riverX(z)+(u-.5)*13,.08,z,1+u*1.8,.008,.025,'#80a5a3');
 }
 for(const z of creekBridges){
  const x=riverX(z);box(x,.09,z,29,.08,12,'slate');
  for(const side of [-1,1]){
   box(x,1.15,z+side*6.12,29,.16,.16,'#334842',true);
   for(let dx=-14;dx<=14;dx+=3.5)column(x+dx,.66,z+side*6.12,.11,1.22,'#57574c');
  }
 }
 const east=[1,0],west=[-1,0],north=[0,-1],south=[0,1];
 const streets=['North Arcade','Foundry Lane','Creek Highway','Mill Street','Old Mill Lane'];
 for(const [i,z] of creekRows.entries()){
  const bridgeDir=z<18?south:z>18&&z<87?south:north;
  const crossing=creekBridges.includes(z);
  guidepost(261,z+7.8,Math.PI/2,streets[i],[[['Apparel arcade','Putter workshops','Clock Square','Club makers','Old Mill shops'][i],east],i===2?['Prestige Village',west]:['Highway to Prestige',i<2?south:north]]);
  if(i===2||i===4)guidepost(454,z+7.8,0,streets[i],[crossing?['East bank',east]:['River crossing',bridgeDir],['Country club & square',i===2?west:i<2?south:north]]);
  if(i%2===0)guidepost(559,z+7.6,Math.PI/2,streets[i],[crossing?['West bank & shops',west]:['River crossing',bridgeDir],[i<2?'Mill Kitchen':'Riverstone Hotel',i<2?south:north]]);

 }
 buildClockSquare(town,area,{box,mesh,column,sign,point,person,bench,picnic,streetLamp,road,guidepost});
 buildLandscape(town,area,{box,mesh,column,bench,streetLamp,point,sign});
 const boardIds={willowInn:'hotel',willowDining:'kitchen',riverGear:'outfitters',millGoods:'mercantile'};
 // A painted board stands off the parapet on two steel arms, as on the Prestige shopfronts.
 function mountSign(id,name,x,h,front,w,ink,board){
  const height=w*signRatio,y=Math.min(h+.12,4.7),z=front+.36;
  for(const side of [-1,1])box(x+side*w*.32,y-height*.3,front+.17,.12,.14,.34,'#353b36');
  box(x,y,z,w+.14,height+.14,.14,ink);
  paintedSign(area.group,board,x,y,z+.09,w,name);
 }
 const windowGlass=new T.MeshStandardMaterial({color:0xa5c9d2,roughness:.15,metalness:.12,transparent:true,opacity:.36,depthWrite:false});
 function storefront(id,name,x,z,i,civic){
  const hotel=id==='willowInn',w=civic?19:16,d=civic?14:10,h=hotel?7.1:civic?5:3.9,front=z+d/2;
  const stock=civic?creekGoods.filter(item=>item.store===id):brandedGear.filter(item=>item.brand===name);
  const slots=[...new Set(stock.map(item=>item.slot))];
  const feature=(slot)=>stock.find(item=>item.slot===slot);
  const dress=slots.includes('shirt')&&!slots.some(slot=>['irons','driver','clubs'].includes(slot));
  const workshop=slots.some(slot=>['putter','irons','driver','wedges','clubs'].includes(slot));
  const lodge=id==='riverGear'||id==='millGoods'||slots.length===1&&slots[0]==='bag';
  const wall=lodge?'oak':workshop?(i%2?'brick':'slate'):dress?(i%2?'siding':'stucco'):finishes[i%4];
  const ink=({Nike:'#222726',adidas:'#29384e',PUMA:'#85453c',Titleist:'#76403c',TaylorMade:'#324553',PING:'#3f4940','L.A.B. Golf':'#45563d','Vice Golf':'#596b3b',Bettinardi:'#796047'})[name]||inks[i%4];
  const style=hotel?'hotel':id==='willowDining'?'bistro':lodge?'timber':workshop?'workshop':dress?'tailor':'gallery';
  const displaySlots=slots.length?[slots[0],slots[slots.length-1]]:[null,null];
  (area.mapBuildings??=[]).push({id,x,z,w,d});
  box(x,h/2,z-d/2,w,h,.20,wall);
  for(const side of [-1,1]){
   box(x+side*w/2,h/2,z,.20,h,d,wall);
   // Leave actual recesses for the glazing as well as clearance for the swinging door.
   const center=w*.30,half=w*.15,lo=center-half,hi=center+half;
   for(const [start,end] of [[.96,lo],[hi,w/2]])box(x+side*(start+end)/2,h/2,front,end-start,h,.20,wall);
   box(x+side*center,.43,front,half*2,.86,.20,wall);
   box(x+side*center,(h+2.9)/2,front,half*2,h-2.9,.20,wall);
  }
  box(x,2.70+(h-2.70)/2,front,1.92,h-2.70,.20,wall);
  area.blocks.push([x-w/2,x+w/2,z-d/2,front-.2]);
  box(x,h+.12,z,w+.65,.24,d+.65,ink);
  for(const side of [-1,1]){
   const wx=x+side*w*.30,ww=w*.30;
   box(wx,1.86,front-.53,ww+.16,2.08,.10,hotel?'#756553':'#37474a');
   for(const dir of [-1,1]){
    box(wx+dir*ww/2,1.88,front+.03,.12,2.08,.31,ink);
    box(wx,1.88+dir*.98,front+.03,ww,.10,.31,ink);
   }
   // Stage each display between its painted backdrop and the glazing.
   const slot=displaySlots[side<0?0:1],item=feature(slot);
   const department=({ball:'balls',hat:'hat',shirt:'polo',bag:'bag'})[slot]||(item?'club':id);
   const specialty=item?.name||(hotel?'Guest reception':'Seasonal dining');
   const shelf=front-.19;
   box(wx,1.17,shelf,ww-.26,.09,.34,'oak');
   for(const [j,frac] of [-.28,0,.28].entries()){
    const px=wx+ww*frac,col=item?.color||ink;
    if(department==='club'){
     column(px,1.75,shelf,.024,1.1,'#c7cbcc').rotation.z=-.15;
     box(px+.14,1.22,shelf,.31,.15,.17,ink).rotation.z=.15;
    }else if(department==='balls'){
     for(let k=0;k<3;k++)mesh(new T.SphereGeometry(.095,12,8),k===2?'#e4da71':'#fff9e6',px+k*.11,1.32+(k===1?.14:0),shelf);
    }else if(department==='hat'){
     const cap=mesh(new T.SphereGeometry(.2,12,8,0,Math.PI*2,0,Math.PI/2),col,px,1.25,shelf);cap.scale.y=.7;
     box(px,1.25,shelf+.07,.31,.035,.2,col);
    }else if(department==='willowDining'){
     column(px,1.26,shelf,.22,.04,'#efe7cf');mesh(new T.SphereGeometry(.11,10,6),'#a9653a',px,1.34,shelf);
    }else if(department==='willowInn'){
     column(px,1.46,shelf,.035,.44,'#b99c59');column(px,1.75,shelf,.15,.24,'#f6dda2',.22);
    }else if(department==='polo'){
     box(px,1.72,shelf,.45,.66,.12,col);
     for(const side of [-1,1])box(px+side*.26,1.93,shelf,.2,.22,.12,col).rotation.z=side*.38;
    }else if(department==='bag'){
     column(px,1.63,shelf,.17,.78,col,.22).rotation.z=-.1;
     for(let k=0;k<3;k++)column(px+(k-1)*.09,2.1,shelf,.022,.3+k*.06,'#c4c8c2');
    }else{
     box(px,1.43,shelf,.42,.42,.19,col);box(px,1.66,shelf,.44,.05,.2,'#cba770');
    }
   }
   const glass=mesh(new T.PlaneGeometry(ww-.06,1.94),ink,wx,1.88,front+.14);
   glass.material=windowGlass;
   for(const frac of [-.28,0,.28])box(wx+ww*frac,1.88,front+.30,.055,1.81,.095,'#ddd8c6');
   box(wx,2.30,front+.31,ww,.065,.095,ink);
   box(wx,.82,front+.21,ww+.39,.14,.46,'#d7cab3');
   for(const frac of [.39])box(wx+ww*frac,1.81,front+.28,.09,1.23,.025,'#b4c9c8').rotation.z=-.33;
   // Lit shop interior behind the glass, gilt lettering on the pane, shutters and a flower box.
   const back=mesh(new T.PlaneGeometry(ww-.1,1.9),'#ffffff',wx,1.88,front-.40);
   back.material=new T.MeshBasicMaterial({map:windowBackdrop(id,civic?['#526746','#854737','#8abfc9','#d9c28a']:palette(name),ink),toneMapped:false});
   if(side<0||civic){const gild=mesh(new T.PlaneGeometry(ww*.78,ww*.39),'#ffffff',wx,2.0,front+.17);
   gild.material=new T.MeshBasicMaterial({map:glassLettering(name,specialty),transparent:true,depthWrite:false,toneMapped:false});}
   if(style==='tailor'||style==='bistro'){
   for(const dir of [-1,1]){
    box(wx+dir*(ww/2+.38),1.9,front+.08,.56,2.1,.1,ink);
    for(let slat=0;slat<9;slat++)box(wx+dir*(ww/2+.38),.95+slat*.23,front+.15,.5,.035,.04,'#e9e1cf');
   }
   box(wx,.98,front+.5,ww*.92,.24,.36,'#5b4332');
   for(let f=0;f<9;f++){mesh(new T.SphereGeometry(.12,8,6),['#d9526a','#f2c14e','#f4efe2','#9d6bc9'][f%4],wx-ww*.4+f*ww*.1,1.18+(f%2)*.06,front+.5);mesh(new T.SphereGeometry(.1,8,6),'#4f8a52',wx-ww*.4+f*ww*.1+.05,1.12,front+.42)}
   // Striped canvas awning with a scalloped valance.
   const stripeW=(w*.32)/8;
   for(let st=0;st<8;st++){
    const sx=x+side*w*.30-w*.16+stripeW*(st+.5),col=st%2?'#f2ead3':ink;
    const sl=box(sx,3.05,front+.63,stripeW,.14,1.45,col);sl.rotation.x=.12;
    mesh(new T.CircleGeometry(stripeW/2,10,Math.PI,Math.PI),col,sx,2.97,front+1.36);
   }
   }else if(style==='workshop'){
    box(wx,3.08,front+.62,ww+.65,.12,1.38,ink);
    for(const edge of [-1,1]){box(wx+edge*(ww/2+.22),3.34,front+.63,.05,.05,1.36,'#a6a59a').rotation.x=.4}
    for(let j=0;j<3;j++)box(wx-ww*.4+j*.25,2.99,front+1.32,.12,.16,.08,'#c3b78e');
   }else if(style==='timber'){
    const roof=box(wx,3.27,front+.75,ww+.6,.18,1.75,'slate');roof.rotation.x=.24;
    for(const edge of [-1,1])box(wx+edge*ww*.48,1.48,front+1.36,.12,2.96,.13,'oak');
   }else{
    box(wx,2.96,front+.4,ww+.35,.13,.94,hotel?'#b99964':'#b3c6c6');
   }
   if(hotel)for(let dx=0;dx<3;dx++)box(x+side*(1.6+dx*2.8),5.62,front+.10,1.65,1.55,.16,'#739298');
  }
  box(x,h-.16,front+.17,w+.32,.16,.4,ink);
  for(const side of [-1,1]){
   const px=x+side*1.3;box(px,2.18,front+.26,.19,.40,.18,'#f6d8a1');box(px,2.42,front+.26,.28,.08,.25,ink);
  }
  if(!civic){
   const badge=mesh(new T.PlaneGeometry(3.2,1),ink,x+w*.30,1.9,front+.21);
   badge.material=new T.MeshBasicMaterial({map:gearLogo(name),transparent:true,depthWrite:false});
  }
  if(style==='workshop'){
   // Raised clerestory and a stepped brick parapet distinguish club makers.
   box(x,h+.48,z-.9,w*.70,.78,d*.65,wall);
   for(let j=-2;j<=2;j++)box(x+j*w*.12,h+.5,z-.9+d*.325,.92,.44,.08,'#91a5a6');
  }else if(style==='timber'||style==='bistro'){
   const pitch=.28,run=d/2+.24,rise=run*Math.tan(pitch),eave=h+.22;
   // A closed gable prism spans both end walls. The two roof panels follow its slopes.
   const profile=new T.Shape();profile.moveTo(-run,0);profile.lineTo(run,0);profile.lineTo(0,rise);profile.closePath();
   const gable=mesh(new T.ExtrudeGeometry(profile,{depth:w,bevelEnabled:false}),wall,x-w/2,eave,z);
   gable.rotation.y=Math.PI/2;
   const panelLength=Math.hypot(run,rise);
   for(const side of [-1,1]){
    box(x,eave+rise/2+.08,z+side*run/2,w+.65,.18,panelLength+.10,style==='timber'?'slate':'#995e46').rotation.x=side*pitch;
   }
  }else if(style==='hotel'){
   box(x,h+.45,z,w+.9,.45,d+.9,'#cfbf9a');
   box(x,3.32,front+1.2,4.5,.25,2.5,'#504c41');
   for(const side of [-1,1])column(x+side*2,1.63,front+2.1,.12,3.26,'#aa8956');
  }else if(style==='tailor'){
   for(const side of [-1,1])box(x+side*w*.475,h*.5,front+.17,.28,h,.32,'#ece2cc');
  }
  const entry=door(x,front+.22);area[id+'Door']=entry;
  point(x,front+1.75,'enter '+name,()=>town.crossDoor(id)).door=true;
  // Link each entry to the public walk with the same stone threshold.
  const street=creekRows.find(row=>row>front),pathEnd=street-7.35;
  if(pathEnd>front){
   box(x,.05,(front+pathEnd)/2,2.65,.07,pathEnd-front,'#d1c4ad');
   box(x,.055,front+.78,w+.28,.075,1.55,'#c5b79e');
  }
  mountSign(id,name,x,h,front,civic?6.8:5.8,ink,civic?boardIds[id]:boardFor(brandedGear.filter(item=>item.brand===name)));
 }
 merchants.forEach(({id,brand,x,z},i)=>storefront(id,brand,x,z,i,false));
 venues.forEach((v,i)=>v.id==='willowClub'?buildClubExterior(town,area,{box,mesh,column,door,point,group:()=>area.group},v):storefront(v.id,v.name,v.x,v.z,i+2,true));
 for(const [from,to] of [[-79,-61],[-47,-23],[-9,11],[25,42],[56,80],[94,105]]){
  box(473,.055,(from+to)/2,2.7,.10,to-from,'#c8b89a');
 }
 // Reeds and shoreline stones follow the bends; they stay clear of the bridges and docks.
 for(const z of [-69,-59,-35,-25,8,36,54,75,99]){
  const edge=riverX(z)+8;
  for(let j=0;j<7;j++){
   const stem=column(edge+.18*Math.sin(j*3),.28+(j%3)*.06,z+j*.18,.026,.58+j%3*.12,'#778958');stem.rotation.z=.12*Math.sin(j);
   if(j%3===0)column(edge,.61+(j%3)*.12,z+j*.18,.047,.16,'#70583f');
  }
  const rock=mesh(new T.DodecahedronGeometry(.5), '#9d9983',edge+.3,.08,z-.8);rock.scale.set(1.3,.62,.86);
 }
 for(const [name,x,z] of [['Clock Square',csx-12,csz+19],['Mill Wheel',502,38],['Bird Hide',474,68]]){
  column(x,.63,z,.11,1.26,'oak');sign('WALKING PASSPORT',x,1.45,z,2.2);
  point(x,z+.8,'stamp the walking passport',()=>town.action('creek:stamp-'+name));
 }
 const throwZ=56;
 box(476,.1,throwZ,4,.18,2.8,'oak');sign('SKIPPING STONES',475.3,1.5,throwZ+1.25,2.5);
 const stoneLanding=point(477,throwZ,'skip a river stone',()=>{town.heading=Math.PI/2;town.action('creek:skip-stone')});
 const stone=mesh(new T.DodecahedronGeometry(.14),'#8f8673',0,0,0);
 const wake=mesh(new T.RingGeometry(.79,.86,32),'#d6e9db',0,0,0);
 for(const object of [stone,wake]){object.visible=false;object.userData.dynamic=true}
 wake.rotation.x=-Math.PI/2;let flight=null;
 town.skipStone=count=>{flight={count,age:0};stone.visible=true;stoneLanding.notice='Stone in flight…'};
 (town.hooks??=[]).push(dt=>{
  if(!flight)return;
  flight.age+=dt;const hops=flight.age/.46,idx=Math.floor(hops),u=hops-idx;
  const bank=riverX(throwZ)-7.5;
  stone.position.set(bank-2+2.1*hops,.13+Math.sin(Math.PI*u)*1.1/(1+idx*.35),throwZ-.28*hops);
  stone.visible=idx<flight.count;wake.visible=idx>0;
  wake.position.set(bank-2+2.1*idx,.103,throwZ-.28*idx);wake.scale.setScalar(.15+u*.75);
  if(idx>flight.count){stoneLanding.notice=flight.count+(flight.count===1?' skip':' skips')+' · '+(town.touch?'Tap':'Space')+' to throw again';stone.visible=wake.visible=false;flight=null}
 });
 // Moored skiffs and a working mill wheel mark the east bank.
 for(const z of [-5,30]){
  const boat=mesh(new T.SphereGeometry(1,16,8),'#684938',498,.27,z);
  boat.scale.set(.84,.32,2.65);
  const well=mesh(new T.SphereGeometry(1,16,6),'#c4ae84',498,.45,z);
  well.scale.set(.64,.16,2.14);
  for(const dz of [-.85,.75])box(498,.60,z+dz,1.16,.09,.38,'oak');
 }
 const wheel=new T.Group();wheel.position.set(499,1.4,38);area.group.add(wheel);
 const rim=new T.Mesh(new T.TorusGeometry(1.55,.10,7,32),new T.MeshStandardMaterial({color:0x6c4e37}));wheel.add(rim);
 for(let i=0;i<8;i++){
  const spoke=new T.Mesh(new T.BoxGeometry(.11,3.1,.14),rim.material);spoke.rotation.z=i*Math.PI/8;wheel.add(spoke);
  const blade=new T.Mesh(new T.BoxGeometry(.38,.17,1.05),rim.material);const a=i*Math.PI/4;blade.position.set(1.5*Math.cos(a),1.5*Math.sin(a),0);blade.rotation.z=a;wheel.add(blade);
 }
 town.millWheel=wheel;
 for(const [x,z] of [[471,1],[471,31],[471,65]]){
  box(x,.10,z,6,.15,6,'oak');bench(x-1.2,z);
 }
 // A life-size heron stands among the reeds at the survey hide.
 for(const leg of [-.11,.11])column(480+leg,.46,65,.023,.82,'#695c44');
 const body=mesh(new T.SphereGeometry(.39,12,8),'#86989c',480,.99,65);body.scale.set(.7,.75,1.5);
 column(480,1.28,65.30,.067,.62,'#bac8c6');
 const head=mesh(new T.SphereGeometry(.14,10,8),'#d2dad4',480,1.58,65.33);head.scale.z=1.4;
 const bill=mesh(new T.ConeGeometry(.064,.36,6),'#d4a557',480,1.57,65.62);bill.rotation.x=Math.PI/2;
 for(let i=0;i<24;i++)column(478.8+Math.sin(i*5)*.85,.47,63+i*.19,.027,.8+i%4*.14,'#869663');
 point(473,31,'start the heron trail',()=>town.action('creek:trail'));
 point(473,65,'record a riverside sighting',()=>town.action('creek:sighting'));
 for(const [id,name,z] of [['dock','Casting Dock',1],['trail','Heron Trail',31],['hide','Bird Hide',65]]){
  column(471.7,1.02,z-2,.10,2.04,'oak');box(471.7,2.2,z-2,4.0,.9,.12,'#334f49');paintedSign(area.group,id,471.7,2.2,z-1.92,3.9,name);
 }
 // Benches along both banks look out over the water; the east bank gets its own paved promenade.
 for(const [from,to] of [[-79,-61],[-47,-23],[-9,11],[25,42],[56,80],[94,105]])box(500.9,.055,(from+to)/2,2.6,.10,to-from,'#c8b89a');
 for(const z of [-70,-31.5,-6,33.5,73,100])sideBench(town,area,{box,point},475.4,z,1);
 for(const z of [-70,-31.5,8,70,100])sideBench(town,area,{box,point},501.5,z,-1);
 for(const x of [258,475,570])for(let z=-77;z<103;z+=13){
  if(creekRows.some(row=>Math.abs(row-z)<8)||[1,31,65].some(row=>Math.abs(row-z)<4))continue;
  column(x,1.72,z,.24,3.44,'#66503d');const crown=mesh(new T.IcosahedronGeometry(2.35,1),'#68835e',x,4.0,z);crown.scale.y=1.22;
  area.blocks.push([x-.4,x+.4,z-.4,z+.4]);
 }
 // Plant in the gaps between storefronts, away from doors, sidewalks and cart lanes.
 for(const row of creekRows){
  const block=area.mapBuildings.filter(b=>b.x>270&&b.x<455&&b.z<row&&row-b.z<22).sort((a,b)=>a.x-b.x);
  for(let i=1;i<block.length;i++){
   const left=block[i-1],right=block[i],lo=left.x+left.w/2,hi=right.x-right.w/2;
   if(hi-lo<3.8||hi-lo>17)continue;
   const x=(lo+hi)/2,z=row-10.8;
   if(Math.hypot(x-csx,z-csz)<creekRing.outer+3||Math.abs(x-csx)<8||feederX.some(f=>Math.abs(f-x)<8&&z>=-23&&z<=24))continue;
   box(x,.11,z,2.25,.16,2.25,'#b9ab91');box(x,.21,z,1.94,.06,1.94,'#675848');
   column(x,1.43,z,.16,2.6,'oak');
   const canopy=mesh(new T.IcosahedronGeometry(1.48,1),'#647f58',x,3.25,z);canopy.scale.y=1.22;
   area.blocks.push([x-.26,x+.26,z-.26,z+.26]);
  }
  for(const x of [281,343,446,555]){
   const z=row+9.1;
   if(Math.hypot(x-csx,z-csz)<creekRing.outer+3||feederX.some(f=>Math.abs(f-x)<7&&z>=-22&&z<=24))continue;
   if(area.mapBuildings.some(b=>Math.abs(b.x-x)<b.w/2+1&&Math.abs(b.z-z)<b.d/2+3))continue;
   streetLamp(x,z);
  }
 }
 person(275,25,'Rowan',['Welcome to Willow Creek. Follow the shopfronts east to the river. The country club faces the roundabout and clock tower on the west bank.']);
 person(472,35,'Reed',['Look for the heron at the quiet hide past the next bridge.']);
 bank(246,-83,246,11,-1,0);bank(246,25,246,108,-1,0);
 bank(245,-83,590,-83,0,-1);bank(590,108,245,108,0,1);bank(575,-90,575,116,1,0);
}
export function furnishCreek(town,{interior,box,column,counter,table,couch,sign,point,person,mesh,room,staircase}){
 function displayStock(stock,offset){
  const types=[...new Set(stock.map(i=>i.slot))];
  for(const [index,side] of [-1,1].entries()){
   const x=side*offset;
   box(x,.67,-.3,1.2,1.34,5.8,'oak',true);box(x,1.38,-.3,1.36,.09,5.94,'#e2d7bf');
   for(let j=0;j<5;j++){
    const slot=types[(index*5+j)%types.length],items=stock.filter(i=>i.slot===slot),item=items[(j+index)%items.length];
    const color=item.color||'#667e86',z=-2.5+j*1.1;
    if(slot==='ball'){
     for(const dx of [-.2,.18])for(const dz of [-.19,.16])mesh(new T.SphereGeometry(.135,12,9),color,x+dx,1.58,z+dz);
    }else if(slot==='shirt'){
     box(x,1.94,z,.16,.80,.58,color);for(const d of [-1,1])box(x,2.18,z+d*.34,.18,.25,.22,color).rotation.x=d*.30;
     box(x,2.4,z,.11,.13,.2,'#e3d9c2');
    }else if(slot==='hat'){
     const crown=mesh(new T.SphereGeometry(.29,12,8,0,Math.PI*2,0,Math.PI/2),color,x,1.47,z);crown.scale.z=1.12;
     const bill=box(x-side*.24,1.48,z,.42,.055,.43,color);bill.rotation.z=side*.09;
    }else if(slot==='bag'){
     column(x,2.04,z,.26,1.2,color,.31);column(x,2.65,z,.29,.10,'#333e3d');box(x-side*.23,1.95,z,.23,.54,.36,item.trim||'#51493c');
     for(const dz of [-.12,.08]){column(x,2.91,z+dz,.022,.54,'#aab6b5');box(x+.055,3.19,z+dz,.15,.09,.09,'#4f5454')}
    }else{
     for(const dz of [-.18,.15]){
      column(x,2.22,z+dz,.024,1.55,'#afb9bb');column(x,2.93,z+dz,.043,.26,'#323737');
      const head=mesh(new T.SphereGeometry(1,10,7),color,x-side*.105,1.51,z+dz);
      head.scale.set(slot==='driver'||slot==='wood'?.22:.16,.075,slot==='putter'?.15:.10);
     }
    }
   }
  }
 }
 for(const [i,{id,brand}] of merchants.entries()){
  interior(id,brand,16,12,i%2?'oak':'slate',true);
  counter(0,-2.9,brand,'browse '+brand,()=>town.action('brand:'+id));
  displayStock(brandedGear.filter(item=>item.brand===brand),5.6);
  const here=town.areas[id];dressShop({g:here.group,solids:here.blocks},{w:16,d:12,i,brand,colors:palette(brand)});
 }
 for(const v of venues.filter(v=>v.id!=='willowDining')){
  if(v.id==='willowClub'){furnishClub(town,{interior,room,staircase,box,column,counter,table,couch,sign,point,person,mesh},v);continue}
  if(v.id==='willowInn'){furnishHotel(town,{interior,room,box,column,counter,couch,sign,point,person,mesh});continue}
  interior(v.id,v.name,20,16,'oak',true);
  {
   counter(0,-3.8,v.name,'browse the shop',()=>town.action('brand:'+v.id));displayStock(creekGoods.filter(i=>i.store===v.id),6.5);
   const here=town.areas[v.id];dressShop({g:here.group,solids:here.blocks},{w:20,d:16,i:v.id==='riverGear'?0:3,brand:v.name,colors:creekGoods.filter(i=>i.store===v.id).map(i=>i.color).concat(['#526746','#854737','#8abfc9','#d9c28a'])});
  }
 }
}
