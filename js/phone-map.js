import {merchants,venues,creekRows,creekAvenues,creekBridges,creekSquare,creekStreetRuns,creekRing,squareStreets,squareLane} from './willow-directory.js?v=lookout1';
import * as T from 'three';
const destinations={home:'Home',mini:'Mini Putting',club:'Clubhouse',shop:'Prestige Pro Shop',market:'Village Market',grille:'Village Grille',cartshop:'Prestige Cart Works',realty:'Prestige Realty',frames:'Prestige Frames',furniture:'Prestige Home',museum:'Golf History Museum'};
for(const place of [...venues,...merchants])destinations[place.id]=place.name||place.brand;
const landmarks={
 bank:['Willow Creek Bank',creekSquare[0]+7,creekSquare[1]-17.15],clockSquare:['Willow Clock Square',creekSquare[0],creekSquare[1]+creekRing.island],markerStudio:['Marker Studio',creekSquare[0],creekSquare[1]+creekRing.island-.1],towerKeeper:['Clock Tower Lookout',creekSquare[0],creekSquare[1]+15],practice:['Short Game Green'],square:['Founders Circle · Fountain',0,18],studio:['Member Studio',-10,17.55],ballshop:['Ball Shop',10,17.55],
 park:['Lakeside Walk',80,88],dive:['Lake ball recovery',87,89.57],highway:['Willow Creek Highway',140,18],
 stones:['Stone-skipping Landing',477,56],passport:['Walking Passport',creekSquare[0]-12,creekSquare[1]+19],dock:['Fishing Pier',474.5,1],wcRange:['Willow Driving Range','willowClub'],wcCafe:['Willow Club Café','willowClub'],wcLounge:['Willow Upper Terrace','willowClub'],trail:['Heron Trail',473,31],hide:['Bird Hide',473,65],wheel:['Mill Wheel',501,38],
 range:['Driving Range','club'],picker:['Grounds Crew','club'],starter:['Prestige Starter Desk','club'],fitter:['Club Fitter','shop'],caddie:['Caddie Desk','club'],tavern:['Prestige Tavern','club'],outfitter:['PCC Outfitter','club'],
 gallery:['Clubhouse Upper Gallery','club'],museumUpper:['Museum Equipment Gallery','museum'],service:['Grille Serving Desk','grille'],phone:['Phone Counter','market'],
 wcStarter:['Willow Creek Starter Desk','willowClub'],innJob:['Hotel Housekeeping','willowInn'],suite:['Riverstone Guest Suite','willowInn']
};
for(const [id,[name]] of Object.entries(landmarks))destinations[id]=name;
const cartPoint=t=>[t.car.position.x,t.car.position.z];
function door(t,id){
 const a=t.areas.outside,place=landmarks[id];
 if(id==='practice')return a.practiceGate;
 if(place&&typeof place[1]==='number')return place.slice(1);
 const d=a[(place?.[1]||id)+'Door'];return [d.x,d.z+1.8];
}
function position(t){
 if(t.driving)return cartPoint(t);
 if(t.area.id==='outside')return [t.location.x,t.location.z];
 return door(t,({willowClubUpper:'willowClub',willowSuite:'willowInn',gallery:'club',tavern:'club',museumUpper:'museum'})[t.area.id]||t.area.id);
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Junctions follow the painted street centrelines, including the four roundabout exits.
function roadSegments(){
 const edges=[];
 function street(...points){for(let i=1;i<points.length;i++)edges.push([points[i-1],points[i]])}
 for(const z of [-74,99])street([-132,z],[0,z],[132,z]);
 street([-132,-74],[-132,18],[-132,99]);street([132,-74],[132,-32],[132,18],[132,99]);
 street([0,-74],[0,-32],[0,-7]);street([0,-32],[132,-32]);street([0,43],[0,99]);
 street([-132,18],[-25,18]);street([25,18],[132,18]);
 const circle=Array.from({length:48},(_,i)=>[Math.round(25*Math.cos(i*Math.PI/24)*1000)/1000,18+Math.round(25*Math.sin(i*Math.PI/24)*1000)/1000]);
 street(...circle,circle[0]);street([132,18],[269,18]);
 for(const z of creekRows)for(const [left,right] of creekStreetRuns(z)){
  const junctions=[...creekAvenues];
  if([-54,49,87].includes(z))junctions.push(creekSquare[0]);
  street(...[left,...junctions.filter(x=>x>left&&x<right).sort((a,b)=>a-b),right].map(x=>[x,z]));
 }
 for(const x of creekAvenues)street(...creekRows.map(z=>[x,z]));
 for(const [x,z,u,v] of squareStreets)street([x,z],[u,v]);
 street(...squareLane,squareLane[0]);
 return edges;
}
const streets=roadSegments();
function snap(point){
 let best;
 streets.forEach(([a,b],i)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dz)/(dx*dx+dz*dz)));
  const p=t===0?a:t===1?b:[a[0]+t*dx,a[1]+t*dz],gap=distance(point,p);
  if(!best||gap<best.gap)best={i,t,p,gap};
 });return best;
}
export function villageRoute(area,start,end){
 const first=snap(start),last=snap(end),graph=new Map(),points=new Map();
 function join(a,b){const k=a.join(),v=b.join();points.set(k,a);if(!graph.has(k))graph.set(k,[]);if(k!==v)graph.get(k).push([v,distance(a,b)])}
 streets.forEach(([a,b],i)=>{
  const stops=[{t:0,p:a},...[first,last].filter(s=>s.i===i),{t:1,p:b}].sort((u,v)=>u.t-v.t);
  for(let j=1;j<stops.length;j++){join(stops[j-1].p,stops[j].p);join(stops[j].p,stops[j-1].p)}
 });
 const src=first.p.join(),dst=last.p.join(),cost=new Map([[src,0]]),prev=new Map(),todo=new Set(graph.keys());
 while(todo.size){let here;for(const k of todo)if(cost.has(k)&&(here===undefined||cost.get(k)<cost.get(here)))here=k;
  if(here===undefined)return [];if(here===dst)break;todo.delete(here);
  for(const [k,len] of graph.get(here)){const next=cost.get(here)+len;if(next<(cost.get(k)??Infinity)){cost.set(k,next);prev.set(k,here)}}
 }
 const result=[];for(let k=dst;k!==undefined;k=prev.get(k))result.unshift(points.get(k));return result;
}
export function routeRibbon(town,path){
 const group=town.areas.outside.group,old=town.routeLine;
 if(old){old.removeFromParent();old.geometry.dispose();old.material.dispose();town.routeLine=null}
 if(!path?.length)return;
 const vertices=[];
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],len=Math.hypot(u-x,v-z);if(!len)continue;
  const nx=(v-z)*.8/len,nz=(x-u)*.8/len;
  const y=.165,a=[x+nx,y,z+nz],b=[x-nx,y,z-nz],c=[u+nx,y,v+nz],d=[u-nx,y,v-nz];
  vertices.push(...a,...b,...c,...b,...d,...c);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 const line=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xf32d32,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
 group.add(line);town.routeLine=line;
}
export function drawMap(ui,town,onCourse,navigate){
 const area=town.areas.outside,pos=position(town);
 const select=ui.select(Object.entries({...destinations,cart:'My Cart'}));select.setAttribute('aria-label','Destination');
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=510;canvas.className='phone-map';canvas.style.touchAction='manipulation';
 canvas.setAttribute('aria-label','Street map. Tap a place or choose a destination from the list.');ui.body.append(canvas);
 const status=ui.text(''),c=canvas.getContext('2d');let planned,pins=[],zoom=1,focus=null;
 const get=id=>id==='cart'?cartPoint(town):door(town,id);
 const roadNames=[[-76,18,'Heritage Ln'],[69,18,'Market St'],[-62,99,'Fairway Dr'],[345,-54,'North Arcade'],[343,-16,'Foundry Ln'],[350,18,'Creek Hwy'],[350,49,'Mill St'],[350,87,'Old Mill Ln'],[193,18,'Highway Tunnel']];
 function paint(){
  const id=select.value,end=get(id),path=villageRoute(area,pos,end);planned={id,path,driving:town.driving};
  const center=focus||[(pos[0]+end[0])/2,(pos[1]+end[1])/2];
  const scale=zoom*Math.min(3.25,610/(Math.abs(pos[0]-end[0])+76),420/(Math.abs(pos[1]-end[1])+66));
  const X=x=>360+(x-center[0])*scale,Y=z=>255+(z-center[1])*scale;
  function line(points,color,width,closed=false){
   c.beginPath();for(const [i,[x,z]] of points.entries())c[i?'lineTo':'moveTo'](X(x),Y(z));
   if(closed){c.closePath();c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.stroke()}
  }
  function oval(x,z,rx,rz,color){c.beginPath();c.ellipse(X(x),Y(z),rx*scale,rz*scale,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
  function rect(x,z,w,d,color){c.fillStyle=color;c.fillRect(X(x-w/2),Y(z-d/2),w*scale,d*scale)}
  c.fillStyle='#ede9db';c.fillRect(0,0,720,510);
  const lake=area.lake;const shore=Array.from({length:101},(_,i)=>{const a=i*Math.PI/50,k=lake.shape(a);return [lake.x+lake.rx*k*Math.cos(a),lake.z+lake.rz*k*Math.sin(a)]});
  oval(80,59,45,33,'#c3d6ad');line(shore.map(([x,z])=>[80+(x-80)*1.11,59+(z-59)*1.16]),'#f9f2dd',3*scale);
  line(shore,'#8dbcc5',1,true);
  const green=area.practiceBoundary;oval(green.x,green.z,green.rx,green.rz,'#b2c99d');oval(green.x,green.z,12,10,'#83aa7c');
  for(const [dx,dz] of [[-14,0],[14,0],[0,-12],[0,12]])oval(green.x+dx,green.z+dz,4,2.7,'#e9d59d');
  const river=Array.from({length:99},(_,i)=>[488+3*Math.sin((i*2-84)*.038),i*2-84]);line(river,'#c1d5b8',23*scale);line(river,'#86b7c2',16*scale);
  for(const [color,w] of [['#bbb8a9',12.5],['#fffdf3',10.7]]){
   for(const edge of streets)line(edge,color,w*scale);
  }
  oval(0,18,19,19,'#bad0ab');oval(0,18,5.8,5.8,'#91bbc2');
  oval(...creekSquare,creekRing.island,creekRing.island,'#bdd2ac');oval(...creekSquare,8.9,8.9,'#91bbc2');rect(...creekSquare,4.4,4.4,'#b7a58d');
  for(const z of creekBridges){const x=488+3*Math.sin(z*.038);for(const dz of [-6,6])line([[x-14,z+dz],[x+14,z+dz]],'#797e75',1.3*scale)}
  for(const b of area.mapBuildings||[]){rect(b.x+.4,b.z+.6,b.w,b.d,'#b9b4a4');rect(b.x,b.z,b.w,b.d,b.id===id?'#caa17c':'#d4c8b5')}
  c.textAlign='center';c.font='italic 13px Georgia';c.fillStyle='#576e75';c.fillText('Prestige Lake',X(80),Y(59));
  if(scale>1.3){c.font='12px sans-serif';for(const [x,z,name] of roadNames){c.fillStyle='#777363';c.fillText(name,X(x),Y(z)+4)}}
  if(path.length){line(path,'#fff4e3',7);line(path,'#ba4938',4)}
  const indoor=key=>typeof landmarks[key]?.[1]==='string';pins=[];
  const occupied=[];
  function marker(key,point,label,color,priority){
   const x=X(point[0]),y=Y(point[1]);if(x<0||x>720||y<0||y>510)return;
   c.beginPath();c.arc(x,y,priority?6:3.7,0,Math.PI*2);c.fillStyle=color;c.fill();c.lineWidth=1.6;c.strokeStyle='#fffdf2';c.stroke();
   if(key)pins.push({key,x,y});
   c.font=(priority?'bold 15':'13')+'px sans-serif';const width=c.measureText(label).width;
   const left=Math.max(4,Math.min(716-width,x-width/2)),top=y-23;
   const overlaps=occupied.some(([l,t,r,b])=>left<r&&left+width>l&&top<b&&top+17>t);
   if(priority||(!overlaps&&scale>1.55)){occupied.push([left-3,top-1,left+width+3,top+18]);c.textAlign='left';c.lineWidth=3;c.strokeStyle='#faf7eb';c.strokeText(label,left,top+13);c.fillStyle=color;c.fillText(label,left,top+13)}
  }
  marker(id,end,select.selectedOptions[0].textContent,'#883928',true);
  for(const [key,label] of Object.entries(destinations)){if(key!==id&&!indoor(key))marker(key,get(key),label,landmarks[key]?'#466f52':'#665444',false)}
  if(id!=='cart')marker('cart',cartPoint(town),'Cart','#926a28',false);
  marker(null,pos,'You','#205b83',true);
  c.textAlign='right';c.fillStyle='#304b48';c.font='bold 16px sans-serif';c.fillText('↑ N',704,25);
  status.textContent=(onCourse?'Village return point':'You are here')+' · '+(distance(pos,end)<5?'At destination.':(town.driving?'Drive':'Walk')+' to '+(indoor(id)?destinations[landmarks[id][1]]+' for ':'')+select.selectedOptions[0].textContent+'.');
 }
 function choose(id){select.value=id;focus=null;zoom=1;paint()}
 canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*720/r.width,y=(e.clientY-r.top)*510/r.height;
  const hit=pins.map(p=>({...p,d:Math.hypot(x-p.x,y-p.y)})).sort((a,b)=>a.d-b.d)[0];if(hit?.d<19)choose(hit.key)};
 select.onchange=()=>choose(select.value);
 ui.button('Zoom in',()=>{focus=get(select.value);zoom=Math.min(8,zoom*1.5);paint()});
 ui.button('Zoom out',()=>{zoom=Math.max(.32,zoom/1.5);if(zoom<=1)focus=null;paint()});
 ui.button('Find my cart',()=>choose('cart'));ui.button('Start directions',()=>{if(planned.path.length)navigate(planned)});
 choose(pos[0]>245?'willowClub':'home');
}

export function followRoute(town,route){
 if(town.area.id!=='outside')return false;
 const pos=position(town),end=route.id==='cart'?cartPoint(town):door(town,route.id);
 if(distance(pos,end)<5)return true;
 const key=snap(pos).p.map(Math.round).join()+';'+end.map(Math.round).join();
 if(route.last!==key){route.last=key;route.path=villageRoute(town.areas.outside,pos,end);routeRibbon(town,route.path)}
 return false;
}
export function drawHole(ui,game){
 const w=game.world,canvas=document.createElement('canvas');canvas.width=350;canvas.height=240;canvas.className='phone-map';ui.text('Current hole · '+w.hole.name);ui.body.append(canvas);
 const c=canvas.getContext('2d'),tee=w.teePosition,pin=w.holePosition,minZ=Math.min(tee.z,pin.z)-10,maxZ=Math.max(tee.z,pin.z)+10;
 const y=z=>12+(z-minZ)/(maxZ-minZ)*216,x=v=>175+v*Math.min(2.5,215/(maxZ-minZ));
 c.fillStyle='#466545';c.fillRect(0,0,350,240);c.beginPath();
 for(let i=0;i<=60;i++){const z=tee.z+(pin.z-tee.z)*i/60;c[i?'lineTo':'moveTo'](x(w.fairwayX(z)-w.station(z,2)),y(z))}
 for(let i=60;i>=0;i--){const z=tee.z+(pin.z-tee.z)*i/60;c.lineTo(x(w.fairwayX(z)+w.station(z,2)),y(z))}c.fillStyle='#91ad72';c.fill();
 for(const [p,color,label] of [[pin,'#fff6db','Pin'],[game.spectating?game.ball.position:game.position,'#64c9ff',game.spectating?'Observed ball':'Your ball']]){
  c.beginPath();c.arc(x(p.x),y(p.z),4,0,Math.PI*2);c.fillStyle=color;c.fill();c.font='bold 13px sans-serif';c.fillText(label,x(p.x)+7,y(p.z)+4)
 }
}

