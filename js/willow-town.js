import * as T from 'three';
import {gearLogo} from './gear-logos.js?v=shortgame1';
import {merchants,venues,creekRows,creekAvenues} from './willow-directory.js';
const finishes=['brick','siding','stucco','oak'],inks=['#274837','#623b34','#354856','#574438'];
export function buildCreekOutside(town,area,{box,mesh,column,road,sign,door,point,bench,person,bank}){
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
 const gateway=sign('WILLOW CREEK  →',132,3.1,9,6);gateway.rotation.y=-Math.PI*.37;
 sign('Willow Creek Highway',251,3.1,10,6);
 const returnSign=sign('Prestige Village',251,3,24,5);returnSign.rotation.y=Math.PI/2;
 for(const z of creekRows){
  road(269,z,566,z);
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
  if(creekRows.every(row=>Math.abs(z-row)>6.8))area.blocks.push([x-8,x+8,z-1,z+1]);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
 const river=mesh(g,'#48878c',0,0,0);river.material.side=T.DoubleSide;
 river.material.onBeforeCompile=shader=>{
  shader.uniforms.streamTime=town.waveClock;
  shader.vertexShader='varying vec2 streamPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreamPos=position.xz;');
  shader.fragmentShader='varying vec2 streamPos; uniform float streamTime;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb+=vec3(.07,.12,.12)*smoothstep(.68,1.,sin(streamPos.y*1.55-streamTime*1.65+sin(streamPos.x*1.2)));');
 };
 for(const z of creekRows){
  const x=riverX(z);box(x,.09,z,29,.08,12,'slate');
  for(const side of [-1,1]){
   box(x,1.15,z+side*6.12,29,.16,.16,'#334842',true);
   for(let dx=-14;dx<=14;dx+=3.5)column(x+dx,.66,z+side*6.12,.11,1.22,'#57574c');
  }
 }
 for(const [x,z,label] of [[273,-46,'North Arcade'],[273,-8,'Foundry Lane'],[273,26,'Country Club · North Bridge'],[273,57,'Mill Kitchen · East Bank'],[273,95,'Old Mill Mercantile'],[467,10,'Riverwalk · Casting Dock'],[536,-20,'Riverstone Hotel']]){
  column(x,.96,z,.09,1.9,'#514a39');sign(label,x,2.15,z,4.9);
 }
 function storefront(id,name,x,z,i,civic){
  const hotel=id==='willowInn',w=civic?19:16,d=civic?14:10,h=hotel?7.1:civic?5:3.9,front=z+d/2;
  const wall=finishes[i%4],ink=inks[i%4];
  box(x,h/2,z,w,h,d,wall,true);box(x,h+.12,z,w+.65,.24,d+.65,ink);
  for(const side of [-1,1]){
   box(x+side*w*.30,1.88,front+.07,w*.30,2,.12,'#769598');
   box(x+side*w*.30,1.88,front+.17,.10,2,.1,'#e4d8bc');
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
  const board=sign(name,x,h-.03,front+.28,civic?9.5:7.8);board.material.color.set(i%3===0?'#fff1ce':'#ffffff');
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
 for(const z of [1,31,65])sign(z===1?'Casting Dock':z===31?'Heron Trail':'Bird Hide',472,2,z-2,3);
 for(const x of [258,475,506,570])for(let z=-77;z<103;z+=13){
  if(creekRows.some(row=>Math.abs(row-z)<8)||[1,31,65].some(row=>Math.abs(row-z)<4))continue;
  column(x,1.72,z,.24,3.44,'#66503d');const crown=mesh(new T.IcosahedronGeometry(2.35,1),'#68835e',x,4.0,z);crown.scale.y=1.22;
  area.blocks.push([x-.4,x+.4,z-.4,z+.4]);
 }
 for(const z of creekRows)for(const x of [277,330,389,450,513,557]){
  column(x,2,z+7,.08,4,'#485751');column(x,4.1,z+7,.23,.5,'#f3dd9e');
  area.vehicleBlocks.push([x-.2,x+.2,z+6.8,z+7.2]);
 }
 person(275,25,'Rowan',['Welcome to Willow Creek. Follow the shopfronts east to the river. The country club is across the north bridge.']);
 person(472,35,'Reed',['Look for the heron at the quiet hide past the next bridge.']);
 bank(245,-83,590,-83,0,-1);bank(590,108,245,108,0,1);bank(575,-90,575,116,1,0);
}
export function furnishCreek(town,{interior,box,column,counter,table,couch,sign,point,person}){
 for(const [i,{id,brand}] of merchants.entries()){
  interior(id,brand,13,10,i%2?'oak':'slate');
  counter(0,-2.9,brand,'browse '+brand,()=>town.action('brand:'+id));
  for(const side of [-1,1]){
   box(side*5.3,1.0,-.45,1.05,2.0,3.8,'oak',true);
   for(let j=0;j<4;j++){const z=-1.8+j*.85;
    if(i%3===0){column(side*5.3,2.55,z,.027,1.16,'#bdc4bd');box(side*5.3+.09,2.03,z,.25,.16,.14,'#485451')}
    else{box(side*5.3,2.11,z,.66,.2,.6,inks[(j+i)%4]);box(side*5.3,2.29,z,.61,.15,.55,'#c3b18a')}
   }
  }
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
  }else counter(0,-3.8,v.name,'browse the shop',()=>town.action('brand:'+v.id));
 }
 interior('willowSuite','Riverstone · Room 201',10,9,'oak');
 const suite=town.areas.willowSuite;suite.points[0].action='return to the hotel lobby';suite.points[0].run=()=>town.moveTo(town.areas.willowInn,-5,-6.4,0);
 box(-1,.36,-1.5,3,.72,4.1,'oak',true);box(-1,.77,-1.5,3.05,.18,4.05,'#d8d1b9');box(-1,.9,-.8,3.1,.16,2.5,'#416456');
 box(-1,.96,-2.9,2,.20,.7,'#fff5df');point(1,-1,'rest in the suite',()=>town.action('creek:rest'));
 couch(2,1);sign('Riverstone Inn',0,2.7,-4.3,3);
}
