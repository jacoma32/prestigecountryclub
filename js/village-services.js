import {patterns,shapes,customItem,customShirtPrice,crestURL} from './club-design.js?v=shirt300';
import {saveDesign} from './locker.js?v=shirt300';
const $=id=>document.getElementById(id);
function button(text,fn){
 const b=document.createElement('button');b.type='button';b.className='glass';b.textContent=text;b.onclick=fn;return b;
}
export function openStudio(town,refresh){
 town.speak('Member Studio','');
 const body=$('villageBody'),image=document.createElement('canvas');image.width=320;image.height=190;
 image.style.cssText='width:100%;height:auto;background:#e7dcc6;border-radius:4px';body.append(image);
 function field(title,options){
  const label=document.createElement('label'),node=document.createElement(options?'select':'input');
  if(options)node.replaceChildren(...options.map(value=>new Option(value,value)));else{node.type='color';node.value='#315643'}
  label.append(title,node);body.append(label);node.oninput=preview;return node;
 }
 const slot=field('Garment',['shirt','hat']),color=field('Fabric color'),pattern=field('Pattern',patterns),shape=field('Embroidered shape',shapes);
 const logo=new Image();logo.onload=preview;logo.src=crestURL;
 function preview(){
  save.textContent=slot.value==='shirt'?`Buy shirt · ${customShirtPrice} coins`:'Add hat to locker';
  const ctx=image.getContext('2d'),hat=slot.value==='hat';
  ctx.clearRect(0,0,320,190);ctx.save();ctx.beginPath();
  if(hat){ctx.moveTo(73,121);ctx.bezierCurveTo(69,16,229,5,234,116);ctx.quadraticCurveTo(280,121,268,134);ctx.quadraticCurveTo(185,145,73,121)}
  else{const outline=[[113,23],[137,18],[160,30],[184,18],[206,23],[251,58],[224,88],[204,74],[205,170],[113,170],[115,74],[94,88],[68,58]];outline.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))}
  ctx.closePath();ctx.clip();ctx.fillStyle=color.value;ctx.fillRect(0,0,320,190);ctx.fillStyle=ctx.strokeStyle='#ecdfbb';ctx.lineWidth=3;
  for(let y=0;y<190;y+=17){
   if(pattern.value==='stripes')ctx.fillRect(0,y,320,3);
   if(pattern.value==='dots')for(let x=4;x<320;x+=17){ctx.beginPath();ctx.arc(x,y,2.3,0,Math.PI*2);ctx.fill()}
   if(pattern.value==='chevrons'){ctx.beginPath();for(let x=0;x<330;x+=9)ctx.lineTo(x,y+(x%18?4:0));ctx.stroke()}
  }
  if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,hat?143:172,hat?64:45,32,32);
  const x=hat?113:133,y=66;ctx.beginPath();
  if(shape.value==='circle')ctx.arc(x,y,8,0,Math.PI*2);
  else if(shape.value!=='none'){const star=shape.value==='star',count=star?10:4;for(let i=0;i<count;i++){const a=i*2*Math.PI/count-Math.PI/2,r=star&&i%2?4:9;ctx.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}}
  ctx.fill();ctx.restore();
 }
 const status=document.createElement('p');const save=button('',async()=>{
  const id=['studio',slot.value,color.value.slice(1),pattern.value,shape.value].join('-');
  if(!customItem(id))return;save.disabled=true;
  try{const added=await saveDesign(id);refresh();if(added&&body.contains(save))$('villageDialog').close();else status.textContent='Already in your locker.'}catch(e){status.textContent=e.message}finally{save.disabled=false}
 });
 body.append(save,status);preview();
}

export function placePracticeBall(game){
 if(game.swinging||game.charging||game.bagPhase)return;
 const dialog=$('practiceDialog'),canvas=$('practiceMap'),ctx=canvas.getContext('2d'),pin=game.world.holePosition;
 const extent=25,n=canvas.width,colors={GREEN:'#8eaf68',FRINGE:'#668d54',BUNKER:'#dcc797',FAIRWAY:'#59814c',ROUGH:'#3d643e'};
 const coord=(u,v)=>[pin.x+(u-.5)*extent*2,pin.z+(v-.5)*extent*2];
 for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2){ctx.fillStyle=colors[game.world.lie(...coord(x/n,y/n))]||colors.ROUGH;ctx.fillRect(x,y,2,2)}
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(n/2,n/2,4,0,Math.PI*2);ctx.fill();
 function place(u,v){
  if(Math.hypot(u-.5,v-.5)<.02)u=.53;
  const [x,z]=coord(u,v);game.position.set(x,game.world.ground(x,z)+.02135,z);
  game.placing=false;game.ball.visible=true;game.ball.position.copy(game.position);game.tee.visible=false;
  game.shots=0;game.flightShape=0;game.biteTimer=0;game.aim=game.shotShape=game.charge=0;game.modal=false;game.vel.set(0,0,0);
  game.applyClub(game.world.lie(x,z)==='GREEN'?'putter':'wedge');game.placeGolfer();game.refresh();game.moveCamera(0,true);dialog.close();
 }
 canvas.onclick=e=>{const r=canvas.getBoundingClientRect();place((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
 $('practiceRandom').onclick=()=>place(.04+.92*Math.random(),.04+.92*Math.random());if(!dialog.open)dialog.showModal();
}
