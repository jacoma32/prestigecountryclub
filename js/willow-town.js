import * as T from 'three';
import {gearLogo} from './gear-logos.js?v=shortgame1';
import {brandedGear} from './pro-shop-catalog.js?v=brandgear1';
import {creekGoods,merchants,venues,creekRows,creekAvenues,creekStreetRuns,creekBridges,creekSquare} from './willow-directory.js?v=clockSquare1';
const finishes=['brick','siding','stucco','oak'],inks=['#274837','#623b34','#354856','#574438'];
export function buildCreekOutside(town,area,{box,mesh,column,road,sign,door,point,bench,person,bank,guidepost,streetLamp}){
 area.bounds[1]=575;
 // Only the six-metre shoulders of the highway pass through the old boundary.
 area.blocks.push([140,246,-90,11],[140,246,25,115]);
 box(410,-.17,12,330,.30,198,'lawn');
 road(132,18,269,18);
 for(const side of [-1,1]){
  box(194,3.3,18+side*6.7,104,6.6,.7,'slate',true);
  box(194,.39,18+side*5.85,104,.78,.30,'#898d85');
  box(194,2.5,18+side*6.22,104,.14,.15,'#dbc47a');
 }
 box(194,7.15,18,104,.8,14.2,'slate');
 for(let x=144;x<=245;x+=9){
  box(x,6.62,18,.35,.42,13.4,'#87867e');
  for(const z of [14,22])box(x,6.36,z,1.65,.09,.44,'#fff2bd');
 }
 for(const x of [142,246]){
  box(x,7.5,18,2,1.1,16,'brick');
  for(const z of [10.8,25.2])box(x,3.65,z,2,7.3,1.35,'brick');
 }
 // Reflector bands, stone portal arches and lane lighting mark the tunnel in both directions.
 for(const x of [142,246]){
  const arch=mesh(new T.TorusGeometry(6.65,.48,8,48,Math.PI),'#cfc7af',x,1.18,18);
  arch.rotation.y=Math.PI/2;
 }
 for(let x=146;x<243;x+=8){
  for(const side of [-1,1]){
   box(x,1.07,18+side*5.79,.34,.14,.09,'#ffd886');
   box(x,.059,18+side*5.25,6.7,.012,.10,'#e2dbc9');
   box(x,4.5,18+side*6.19,2.4,.09,.10,'#f7e1b2');
  }
 }
 const gateway=sign('WILLOW CREEK  →',132,3.1,9,6);gateway.rotation.y=-Math.PI*.37;
 sign('Willow Creek Highway',251,3.1,10,6);
 const returnSign=sign('Prestige Village',251,3,24,5);returnSign.rotation.y=Math.PI/2;
 for(const z of creekRows){
  for(const [from,to] of creekStreetRuns(z))road(from,z,to,z);
  for(const x of [366,526])for(const side of [-1,1]){
   box(x,.046,z+side*7.45,x===366?185:72,.075,2.15,'#c4b9a5');
  }
 }
 for(const x of creekAvenues)road(x,-54,x,87);
 for(const x of creekAvenues)for(const z of creekRows)box(x,.018,z,12,.06,12,'road');
 // Turf and sloping rock bury the passage between the two portals.
 box(194,7.72,18,98,.45,15,'#75865a');
 for(const side of [-1,1]){
  const slope=box(194,3.8,18+side*12,99,1.2,14,'#79895f');slope.rotation.x=side*.64;
 }
 // The five streets cross a continuous channel with a moving current.
 const riverX=z=>488+3*Math.sin(z*.038);
 const vertices=[],indices=[];
 for(let z=-83,i=0;z<=109;z+=2,i++){
  const x=riverX(z);vertices.push(x-8,.066,z,x+8,.066,z);
  if(i)indices.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1);
  if(creekBridges.every(row=>Math.abs(z-row)>6.8))area.blocks.push([x-8,x+8,z-1,z+1]);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
 const river=mesh(g,'#48878c',0,0,0);river.material.side=T.DoubleSide;
 river.material.onBeforeCompile=shader=>{
  shader.uniforms.streamTime=town.waveClock;
  shader.vertexShader='varying vec2 streamPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreamPos=position.xz;');
  shader.fragmentShader='varying vec2 streamPos; uniform float streamTime;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb+=vec3(.07,.12,.12)*smoothstep(.68,1.,sin(streamPos.y*1.55-streamTime*1.65+sin(streamPos.x*1.2)));');
 };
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
  guidepost(261,z+7.8,Math.PI/2,streets[i],[['Brand district',east],i===2?['Prestige Village',west]:['Highway to Prestige',i<2?south:north]]);
  guidepost(454,z+7.8,0,streets[i],[crossing?['East bank',east]:['River crossing',bridgeDir],['Country club & square',i===2?west:i<2?south:north]]);
  guidepost(559,z+7.6,Math.PI/2,streets[i],[crossing?['West bank & shops',west]:['River crossing',bridgeDir],[i<2?'Mill Kitchen':'Riverstone Hotel',i<2?south:north]]);

 }
 const [sx,sz]=creekSquare;
 box(sx,.065,sz,22,.12,19,'#a9967d');
 box(sx,.143,sz,20.8,.045,17.8,'#d3c5a8');
 column(sx,.30,sz,2.12,.40,'#9b9782');column(sx,.63,sz,1.72,.32,'#c0ac8e');
 column(sx,2.52,sz,.32,3.55,'#405c51');
 const clock=mesh(new T.CylinderGeometry(.88,.88,.36,32),'#52695e',sx,4.71,sz);clock.rotation.x=Math.PI/2;
 for(const side of [-1,1]){
  const dial=mesh(new T.CircleGeometry(.74,32),'#fff1cd',sx,4.71,sz+side*.19);dial.rotation.y=side>0?0:Math.PI;
  box(sx,4.94,sz+side*.22,.045,.46,.04,'#303e34');
  box(sx+.17,4.77,sz+side*.22,.38,.055,.04,'#303e34').rotation.z=.32;
 }
 area.blocks.push([sx-1.8,sx+1.8,sz-1.8,sz+1.8]);
 area.vehicleBlocks.push([sx-11,sx+11,sz-9.5,sz+9.5]);
 for(const dx of [-7,7]){bench(sx+dx,sz-4);streetLamp(sx+dx,sz+6)}
 sign('Willow Clock Square',sx,1.36,sz+2.12,3.3);
 function marquee(id,name,x,y,z,w,ink,civic){
  const c=document.createElement('canvas');c.width=1024;c.height=224;const g=c.getContext('2d');
  const accents={willowClub:'#e3c276',willowInn:'#edd2a5',willowDining:'#e7bb84',riverGear:'#aece99',millGoods:'#f2c4a0'};
  const accent=accents[id]||'#dfd7b8',bg=civic?({willowClub:'#213e31',willowInn:'#374958',willowDining:'#66392e',riverGear:'#324d48',millGoods:'#574237'})[id]||ink:ink;
  g.fillStyle=bg;g.fillRect(0,0,1024,224);g.strokeStyle=accent;g.lineWidth=4;g.strokeRect(12,12,1000,200);
  if(civic){
   const art={dock:'M12 61Q40 68 75 17L83 24Q54 75 15 70Z M76 24Q94 45 80 57Q70 64 73 51',trail:'M16 75Q76 69 46 54Q25 42 65 28 M55 36Q46 15 76 12Q80 33 55 36Z',hide:'M13 69L34 48Q47 33 61 46L73 29L82 31L89 35L78 38L70 55Q58 70 43 66 M45 66L41 81 M53 65L54 81',willowClub:'M15 78Q44 71 87 78 M46 74V18L79 28L46 42',willowInn:'M12 77H89 M19 77V38H81V77 M12 38L50 14L88 38Z M33 46V60 M66 46V60 M45 77V58H55V77',willowDining:'M12 52Q17 83 56 80Q77 77 79 52Z M78 55L95 44 M32 43Q44 33 32 21 M56 43Q67 32 56 18',riverGear:'M12 76L39 29L62 66L72 44L89 76Z M30 45L39 52L45 42',millGoods:'M12 80V36L48 17L84 36V80Z M43 78V52H60V78 M26 41H35V49H26Z'};
   g.save();g.translate(45,30);g.scale(1.7,1.7);g.strokeStyle=accent;g.lineWidth=3;g.lineJoin='round';g.stroke(new Path2D(art[id]));g.restore();
  }else g.drawImage(gearLogo(name).image,22,68,214,76);
  g.fillStyle=accent;g.fillRect(248,44,3,136);g.fillStyle='#fff8e8';g.textBaseline='middle';
  const font=civic?'bold 77px Georgia':'bold 87px Arial';g.font=font;g.fillText(name,281,112,705);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  box(x,y,z,w+.09,w*.22+.09,.17,bg);
  const plate=mesh(new T.PlaneGeometry(w,w*.219),ink,x,y,z+.10);
  plate.material=new T.MeshBasicMaterial({map:tex,toneMapped:false});
 }
 const windowGlass=new T.MeshStandardMaterial({color:0xa5c9d2,roughness:.15,metalness:.12,transparent:true,opacity:.36,depthWrite:false});
 function storefront(id,name,x,z,i,civic){
  const hotel=id==='willowInn',w=civic?19:16,d=civic?14:10,h=hotel?7.1:civic?5:3.9,front=z+d/2;
  const wall=finishes[i%4],ink=inks[i%4];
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
   for(const frac of [-.26,.08,.29]){
    box(wx+ww*frac,1.55,front-.28,.37,.68,.23,civic?'#c1af90':ink);
    box(wx+ww*frac,1.95,front-.28,.22,.15,.22,'#d7cdb6');
   }
   const glass=mesh(new T.PlaneGeometry(ww-.06,1.94),ink,wx,1.88,front+.14);
   glass.material=windowGlass;
   for(const frac of [-.28,0,.28])box(wx+ww*frac,1.88,front+.30,.055,1.81,.095,'#ddd8c6');
   box(wx,2.30,front+.31,ww,.065,.095,ink);
   box(wx,.82,front+.21,ww+.39,.14,.46,'#d7cab3');
   for(const frac of [-.35,.22])box(wx+ww*frac,1.81,front+.28,.09,1.23,.025,'#b4c9c8').rotation.z=-.33;
   const awning=box(x+side*w*.30,3.05,front+.63,w*.32,.14,1.45,ink);awning.rotation.x=.12;
   if(hotel)for(let dx=0;dx<3;dx++)box(x+side*(1.6+dx*2.8),5.62,front+.10,1.65,1.55,.16,'#739298');
  }
  if(!civic){
   const badge=mesh(new T.PlaneGeometry(3.2,1),ink,x+w*.30,1.9,front+.21);
   badge.material=new T.MeshBasicMaterial({map:gearLogo(name),transparent:true,depthWrite:false});
  }
  if(id==='willowClub'){
   for(const dx of [-6.3,-3.8,3.8,6.3])column(x+dx,1.95,front+2,.27,3.9,'#e8d9b9');
   box(x,3.94,front+1.3,15,.28,3.4,'#d6cbb4');
   const top=mesh(new T.ConeGeometry(1,2,4),'slate',x,h+1,z);top.rotation.y=Math.PI/4;top.scale.set(w*.76,1,d*.76);
  }
  const entry=door(x,front+.22);area[id+'Door']=entry;
  point(x,front+1.75,'enter '+name,()=>town.crossDoor(id)).door=true;
  box(x,.04,front+1.8,w+.8,.10,3.5,'#c6bdaa');
  marquee(id,name,x,h+.17,front+.52,civic?8.4:6.8,ink,civic);
 }
 merchants.forEach(({id,brand,x,z},i)=>storefront(id,brand,x,z,i,false));
 venues.forEach(({id,name,x,z},i)=>storefront(id,name,x,z,i+2,true));
 for(const [from,to] of [[-79,-61],[-47,-23],[-9,11],[25,42],[56,80],[94,105]]){
  box(473,.055,(from+to)/2,2.7,.10,to-from,'#c8b89a');
 }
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
 point(473,1,'cast a fishing line',()=>town.action('creek:fish'));
 point(473,31,'start the heron trail',()=>town.action('creek:trail'));
 point(473,65,'record a riverside sighting',()=>town.action('creek:sighting'));
 for(const [id,name,z] of [['dock','Casting Dock',1],['trail','Heron Trail',31],['hide','Bird Hide',65]]){
  column(471.7,1.02,z-2,.10,2.04,'oak');marquee(id,name,471.7,2.15,z-2,3.9,'#334f49',true);
 }
 for(const x of [258,475,506,570])for(let z=-77;z<103;z+=13){
  if(creekRows.some(row=>Math.abs(row-z)<8)||[1,31,65].some(row=>Math.abs(row-z)<4))continue;
  column(x,1.72,z,.24,3.44,'#66503d');const crown=mesh(new T.IcosahedronGeometry(2.35,1),'#68835e',x,4.0,z);crown.scale.y=1.22;
  area.blocks.push([x-.4,x+.4,z-.4,z+.4]);
 }
 for(const z of creekRows)for(const x of [277,330,389,450,513,557]){
  streetLamp(x,z+7.5);
 }
 person(275,25,'Rowan',['Welcome to Willow Creek. Follow the shopfronts east to the river. The country club faces Clock Square on the west bank.']);
 person(472,35,'Reed',['Look for the heron at the quiet hide past the next bridge.']);
 bank(246,-83,246,11,-1,0);bank(246,25,246,108,-1,0);
 bank(245,-83,590,-83,0,-1);bank(590,108,245,108,0,1);bank(575,-90,575,116,1,0);
}
export function furnishCreek(town,{interior,box,column,counter,table,couch,sign,point,person,mesh}){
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
  interior(id,brand,13,10,i%2?'oak':'slate');
  counter(0,-2.9,brand,'browse '+brand,()=>town.action('brand:'+id));
  displayStock(brandedGear.filter(item=>item.brand===brand),4.7);
 }
 for(const v of venues.filter(v=>v.id!=='willowDining')){
  interior(v.id,v.name,20,16,v.id==='willowClub'?'marble':'oak');
  if(v.id==='willowClub'){
   counter(0,-5,'Willow Creek CC','start a Willow Creek round',()=>town.action('willowCourses'));
   couch(-5,0);couch(5,0);person(2.6,-5.8,'Morgan',['River Bends has the most water. Heron Bluffs has the strongest wind. Mill Meadow rewards a careful approach.']);
  }else if(v.id==='willowInn'){
   counter(-4,-4.8,'Reception','visit hotel reception',()=>town.action('creek:hotel'));
   counter(4,-4.8,'Housekeeping','visit housekeeping',()=>town.action('creek:shift'));
   couch(-5,2);person(-6.2,-5.6,'Avery',['Welcome to Riverstone. Your room key is available at reception.']);
   for(const [i,x] of [-5,0,5].entries()){
    box(x,1.3,-7.73,1.8,2.6,.15,'oak');sign('Room '+(201+i),x,2.88,-7.60,1.7);
    point(x,-6.76,i===0?'open guest suite':'deliver fresh linen',()=>town.action('creek:'+(i===0?'suite':'delivery'+i)));
   }
  }else{counter(0,-3.8,v.name,'browse the shop',()=>town.action('brand:'+v.id));displayStock(creekGoods.filter(i=>i.store===v.id),6.5)}
 }
 interior('willowSuite','Riverstone · Room 201',10,9,'oak');
 const suite=town.areas.willowSuite;suite.points[0].action='return to the hotel lobby';suite.points[0].run=()=>town.moveTo(town.areas.willowInn,-5,-6.4,0);
 box(-1,.36,-1.5,3,.72,4.1,'oak',true);box(-1,.77,-1.5,3.05,.18,4.05,'#d8d1b9');box(-1,.9,-.8,3.1,.16,2.5,'#416456');
 box(-1,.96,-2.9,2,.20,.7,'#fff5df');point(1,-1,'rest in the suite',()=>town.action('creek:rest'));
 couch(2,1);sign('Riverstone Inn',0,2.7,-4.3,3);
}
