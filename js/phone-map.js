const destinations={mini:'Mini Putting',home:'Your home',club:'Clubhouse',shop:'Prestige Pro Shop',market:'Village Market',cartshop:'Prestige Cart Works',realty:'Prestige Realty',frames:'Prestige Frames',furniture:'Prestige Home',museum:'Golf History Museum'};
const cartPoint=t=>[t.car.position.x,t.car.position.z];
function door(t,id){if(id==='mini')return [92.5,-40];const d=t.areas.outside[id+'Door'];return [d.x,d.z+3]}
function position(t){
 if(t.driving)return cartPoint(t);
 if(t.area.id==='outside')return [t.location.x,t.location.z];
 return door(t,({gallery:'club',museumUpper:'museum'})[t.area.id]||t.area.id);
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function villageRoute(area,start,end,driving){
 const ring=area.roundabout,lake=area.lake,blocks=driving?[...area.blocks,...area.vehicleBlocks]:area.blocks;
 const onRoad=(x,z)=>area.roads.some(([l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b)||Math.abs(Math.hypot(x,z-ring.z)-25)<5;
 function open(x,z){
  const g=area.practiceBoundary;if(g&&((x-g.x)/(g.rx+1))**2+((z-g.z)/(g.rz+1))**2<1)return false;
  if(x<-138||x>138||z<-81||z>106)return false;
  if(blocks.some(([l,r,t,b])=>x>l-.5&&x<r+.5&&z>t-.5&&z<b+.5))return false;
  if(driving&&Math.hypot(x,z-ring.z)<ring.island+1)return false;
  const dx=(x-lake.x)/lake.rx,dz=(z-lake.z)/lake.rz;
  return Math.hypot(dx,dz)>lake.shape(Math.atan2(dz,dx))+.025;
 }
 const step=3,front=[{p:start,c:0,f:distance(start,end),prev:null}],best=new Map();
 while(front.length){
  let k=0;for(let i=1;i<front.length;i++)if(front[i].f<front[k].f)k=i;
  const n=front[k];front[k]=front[front.length-1];front.pop();
  if(distance(n.p,end)<4.5){const path=[end];for(let v=n;v;v=v.prev)path.push(v.p);return path.reverse()}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const x=n.p[0]+dx*step,z=n.p[1]+dz*step,key=Math.round(x)+','+Math.round(z);
   if(!open(x,z)||!open(x-dx*1.5,z-dz*1.5))continue;
   const cost=n.c+Math.hypot(dx,dz)*step*(driving&&!onRoad(x,z)?5:1);
   if(cost>=(best.get(key)??Infinity))continue;
   best.set(key,cost);front.push({p:[x,z],c:cost,f:cost+distance([x,z],end),prev:n});
  }
 }
 return [];
}
export function drawMap(ui,town,onCourse,navigate){
 const select=ui.select(Object.entries({...destinations,cart:'Parked cart'})),canvas=document.createElement('canvas');
 canvas.width=620;canvas.height=430;canvas.className='phone-map';ui.body.append(canvas);
 const status=ui.text(''),pos=position(town),a=town.areas.outside,c=canvas.getContext('2d');
 let planned;
 function paint(){
  const id=select.value,end=id==='cart'?cartPoint(town):door(town,id);
  const path=villageRoute(a,pos,end,town.driving);planned={id,path,driving:town.driving};
  const X=x=>310+x*2.06,Y=z=>39+(z+78)*1.93;
  function dot(p,color,r){c.fillStyle=color;c.beginPath();c.arc(X(p[0]),Y(p[1]),r,0,Math.PI*2);c.fill()}
  c.fillStyle='#dce4c8';c.fillRect(0,0,620,430);c.fillStyle='#a4a49a';
  for(const [l,r,t,b] of a.roads)c.fillRect(X(l),Y(t),X(r)-X(l),Y(b)-Y(t));
  c.beginPath();c.arc(X(0),Y(18),50,0,Math.PI*2);c.strokeStyle='#a4a49a';c.lineWidth=20;c.stroke();
  const lake=a.lake;c.fillStyle='#74aeb6';c.beginPath();for(let n=0;n<=100;n++){const angle=n*Math.PI/50,s=lake.shape(angle);c[n?'lineTo':'moveTo'](X(lake.x+lake.rx*s*Math.cos(angle)),Y(lake.z+lake.rz*s*Math.sin(angle)))}c.fill();
  c.lineWidth=5;c.strokeStyle='#a45624';c.beginPath();path.forEach(([x,z],i)=>c[i?'lineTo':'moveTo'](X(x),Y(z)));c.stroke();
  c.font='bold 14px sans-serif';for(const [key,label] of Object.entries(destinations)){const p=door(town,key);dot(p,'#45513b',4);c.fillStyle='#223924';c.fillText(label,X(p[0])-20,Y(p[1])-8)}
  dot(cartPoint(town),'#e4a52c',7);dot(end,'#ab452e',6);dot(pos,'#144f8a',6);
  const origin=onCourse?'Village return point':town.area.id==='outside'?'You are here':town.area.label+' entrance';
  status.textContent=origin+' (blue) · Cart (gold). '+(distance(pos,end)<5?'You are at your destination.':(town.driving?'Drive':'Walk')+' along the highlighted route to '+select.selectedOptions[0].textContent+'.');
  if(!path.length)status.textContent=origin+' · No clear route found from this spot.';
 }
 select.onchange=paint;ui.button('Find my cart',()=>{select.value='cart';paint()});ui.button('Start directions',()=>{if(planned.path.length)navigate(planned)});paint();
}

export function followRoute(town,route){
 const pos=position(town),end=route.id==='cart'?cartPoint(town):door(town,route.id);
 if(distance(pos,end)<5&&town.area.id==='outside')return 'Arrived';
 if(town.area.id!=='outside')return 'Exit '+town.area.label+' to follow your route.';
 if(!route.path.length)return 'Open Map to select a new route.';
 const nearest=route.path.reduce((best,p,i,arr)=>distance(pos,p)<distance(pos,arr[best])?i:best,0);
 if(distance(pos,route.path[nearest])>9||route.driving!==town.driving){
  route.path=villageRoute(town.areas.outside,pos,end,town.driving);route.driving=town.driving;
  if(!route.path.length)return 'Open Map to select a new route.';
  return followRoute(town,route);
 }
 const next=route.path[Math.min(nearest+2,route.path.length-1)];
 const delta=Math.atan2(next[0]-pos[0],next[1]-pos[1])-town.heading;
 const degrees=Math.atan2(Math.sin(delta),Math.cos(delta))*180/Math.PI;
 const cue=Math.abs(degrees)>145?'Turn around':degrees>25?'Turn left':degrees< -25?'Turn right':'Straight ahead';
 return cue+' · '+(destinations[route.id]||'Parked cart');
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
