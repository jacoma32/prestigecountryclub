import {merchants,venues,creekRows,creekAvenues} from './willow-directory.js';
import * as T from 'three';
const destinations={home:'Home',mini:'Mini Putting',club:'Clubhouse',shop:'Prestige Pro Shop',market:'Village Market',grille:'Village Grille',cartshop:'Prestige Cart Works',realty:'Prestige Realty',frames:'Prestige Frames',furniture:'Prestige Home',museum:'Golf History Museum'};
for(const place of [...venues,...merchants])destinations[place.id]=place.name||place.brand;
const cartPoint=t=>[t.car.position.x,t.car.position.z];
function door(t,id){const d=t.areas.outside[id+'Door'];return [d.x,d.z+3]}
function position(t){
 if(t.driving)return cartPoint(t);
 if(t.area.id==='outside')return [t.location.x,t.location.z];
 return door(t,({willowSuite:'willowInn',gallery:'club',tavern:'club',museumUpper:'museum'})[t.area.id]||t.area.id);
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
 for(const z of creekRows)street(...creekAvenues.map(x=>[x,z]));
 for(const x of creekAvenues)street(...creekRows.map(z=>[x,z]));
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
  const a=[x+nx,.105,z+nz],b=[x-nx,.105,z-nz],c=[u+nx,.105,v+nz],d=[u-nx,.105,v-nz];
  vertices.push(...a,...b,...c,...b,...d,...c);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 const line=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xf32d32,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
 group.add(line);town.routeLine=line;
}
export function drawMap(ui,town,onCourse,navigate){
 const select=ui.select(Object.entries({...destinations,cart:'My Cart'})),canvas=document.createElement('canvas');
 canvas.width=620;canvas.height=430;canvas.className='phone-map';ui.body.append(canvas);
 const status=ui.text(''),pos=position(town),a=town.areas.outside,c=canvas.getContext('2d');
 let planned;
 function paint(){
  const id=select.value,end=id==='cart'?cartPoint(town):door(town,id);
  const path=villageRoute(a,pos,end,town.driving);planned={id,path,driving:town.driving};
  const wide=pos[0]>140||end[0]>140;
  const X=x=>wide?14+(x+140)*.82:310+x*2.06,Y=z=>wide?117+(z+83)*1.10:39+(z+78)*1.93;
  function dot(p,color,r){c.fillStyle=color;c.beginPath();c.arc(X(p[0]),Y(p[1]),r,0,Math.PI*2);c.fill()}
  c.fillStyle='#dce4c8';c.fillRect(0,0,620,430);c.fillStyle='#a4a49a';
  for(const [l,r,t,b] of a.roads)c.fillRect(X(l),Y(t),X(r)-X(l),Y(b)-Y(t));
  c.beginPath();c.arc(X(0),Y(18),wide?20:50,0,Math.PI*2);c.strokeStyle='#a4a49a';c.lineWidth=20;c.stroke();
  const lake=a.lake;c.fillStyle='#74aeb6';c.beginPath();for(let n=0;n<=100;n++){const angle=n*Math.PI/50,s=lake.shape(angle);c[n?'lineTo':'moveTo'](X(lake.x+lake.rx*s*Math.cos(angle)),Y(lake.z+lake.rz*s*Math.sin(angle)))}c.fill();
  if(wide){c.strokeStyle='#74aeb6';c.lineWidth=12;c.beginPath();for(let z=-82;z<=108;z+=2)c[z===-82?'moveTo':'lineTo'](X(488+3*Math.sin(z*.038)),Y(z));c.stroke()}
  c.lineWidth=5;c.strokeStyle='#ed2b32';c.beginPath();path.forEach(([x,z],i)=>c[i?'lineTo':'moveTo'](X(x),Y(z)));c.stroke();
  c.font='bold 14px sans-serif';for(const [key,label] of Object.entries(destinations)){if(wide&&key!==id&&!['home','willowClub','willowInn'].includes(key))continue;const p=door(town,key);dot(p,'#45513b',4);c.fillStyle='#223924';c.fillText(label,X(p[0])-20,Y(p[1])-8)}
  dot(cartPoint(town),'#e4a52c',7);dot(end,'#ab452e',6);dot(pos,'#144f8a',6);
  const origin=onCourse?'Village return point':town.area.id==='outside'?'You are here':town.area.label+' entrance';
  status.textContent=origin+' (blue) · Cart (gold). '+(distance(pos,end)<5?'You are at your destination.':(town.driving?'Drive':'Walk')+' along the highlighted route to '+select.selectedOptions[0].textContent+'.');
  if(!path.length)status.textContent=origin+' · No clear route found from this spot.';
 }
 select.onchange=paint;ui.button('Find my cart',()=>{select.value='cart';paint()});ui.button('Start directions',()=>{if(planned.path.length)navigate(planned)});paint();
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
