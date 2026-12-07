import * as T from 'three';
import {meals} from './meals.js';
const orders=[
 ['ravioli','ricotta, pasta, tomato sauce, basil','Please leave the grated cheese off the top.','pasta'],
 ['trout','Arctic char, pistachios, green beans, lemon','Lemon wedge on the side, please.','fish'],
 ['chowder','blue crab, sweet corn, cream, chives','A little extra corn on top.','soup'],
 ['tart','pastry, lemon curd, berries','Please put the berries beside the tart.','tart']
];
const guests=[['Morgan',1],['Avery',5],['Reese',3]];
function picture(kind){
 const canvas=document.createElement('canvas');canvas.width=320;canvas.height=190;
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Plating illustration for '+kind);
 const c=canvas.getContext('2d');
 function oval(x,y,rx,ry,color,angle=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill()}
 c.fillStyle='#5e3e32';c.fillRect(0,0,320,190);oval(162,106,122,66,'#442d25');oval(160,98,120,65,'#ece8dc');oval(160,98,99,51,'#d7cfc0');oval(160,97,95,48,'#fff9e6');
 if(kind==='pasta'){oval(157,101,76,34,'#b44425');for(const [x,y] of [[120,86],[165,79],[194,100],[146,119]]){oval(x,y,21,14,'#dfad56',-.28);oval(x,y-1,15,10,'#f5d389',-.28)}oval(160,99,12,5,'#51824b',-.6)}
 if(kind==='fish'){for(let i=0;i<6;i++)oval(136+i*7,84,37,3,'#668849',-.33);oval(156,102,58,22,'#996543',.16);oval(156,100,55,19,'#df946b',.16);for(let i=0;i<24;i++)oval(115+(i*17)%78,87+(i*13)%19,3,2,'#899447');oval(220,95,13,8,'#ebcc58',-.6)}
 if(kind==='soup'){oval(160,94,83,44,'#e3dbc8');oval(160,92,73,35,'#dfb65b');for(let i=0;i<22;i++)oval(117+(i*23)%85,81+(i*7)%23,3,2,i%3?'#fbd870':'#76924b')}
 if(kind==='tart'){oval(147,101,52,31,'#b67f48');oval(147,96,47,26,'#f1cd55');for(let i=0;i<5;i++)oval(201+(i%3)*8,96+Math.floor(i/3)*9,6,5,'#94454d')}
 return canvas;
}
export function setupService(town,save,refresh){
 const dialog=document.getElementById('serviceTicket'),body=dialog.querySelector('article'),status=document.getElementById('serviceStatus');
 const current=()=>save.state.wallet?.activities?.service;
 let busy=false,plate;
 const handPos=new T.Vector3();
 function slip(j){
  const [id,ingredients,request,kind]=orders[j.dish],name=meals['meal-'+id].name,[guest,table]=guests[j.guest];
  body.replaceChildren();const title=document.createElement('h3');title.textContent=name;body.append(title,picture(kind));
  for(const line of ['Table '+table+' · '+guest,'Ingredients: '+ingredients,'Guest request: '+request]){const p=document.createElement('p');p.textContent=line;body.append(p)}
  if(!dialog.open)dialog.showModal();
 }
 function tick(){
  const j=current(),inside=town.active&&town.area.id==='grille',carry=inside&&j?.phase==='carry';
  status.hidden=!inside||!j;
  if(!status.hidden){const help=j.phase==='carry'?'Deliver to table '+guests[j.guest][1]+' · View ticket':j.phase==='return'?'Return to the kitchen for 8 coins':'Pick up the plate at the kitchen';if(status.textContent!==help)status.textContent=help}
  if(carry&&!plate){
   plate=new T.Group();const add=(geo,color,x,y,z)=>{const m=new T.Mesh(geo,new T.MeshStandardMaterial({color}));m.position.set(x,y,z);plate.add(m)};
   add(new T.CylinderGeometry(.23,.17,.024,24),0xf5eedc,0,0,0);
   add(new T.SphereGeometry(.09,12,8),[0xe7bc68,0xd88e67,0xd8ac55,0xf2ce54][j.dish],0,.045,0);town.actor.root.add(plate);
  }
  if(!carry&&plate){plate.removeFromParent();plate.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});plate=null}
  if(plate){plate.position.set(.28,.93,.28);if(town.actor.palm?.socket)plate.position.copy(town.actor.root.worldToLocal(town.actor.palm.socket.getWorldPosition(handPos))).y+=.04}
 }
 status.onclick=()=>{const j=current();if(j?.phase==='carry')slip(j)};
 async function act(key){
  if(busy||town.area.id!=='grille')return;
  const j=current();
  if(key==='desk'&&j){town.speak('Village Grille',status.textContent);return}
  if(key==='kitchen'&&j?.phase==='carry'){slip(j);return}
  busy=true;
  const next={id:crypto.randomUUID(),phase:'pickup',dish:Math.floor(Math.random()*orders.length),guest:Math.floor(Math.random()*guests.length)};
  try{
   const result=await save.update(s=>{
    const w=s.wallet??={credits:0,owned:[],equipped:{},rounds:{}},a=w.activities??={},saved=a.service;
    if(key==='desk'&&!saved){a.service=next;return 'start'}
    if(!j||saved?.id!==j.id||saved.phase!==j.phase)throw Error('Your ticket changed. Check the kitchen again.');
    if(key==='kitchen'&&saved.phase==='pickup'){saved.phase='carry';return 'slip'}
    if(key==='kitchen'&&saved.phase==='return'){w.credits+=8;a.served=(a.served||0)+1;delete a.service;return 'pay'}
    if(key==='table'+guests[saved.guest][1]&&saved.phase==='carry'){saved.phase='return';return 'served'}
    throw Error('Check the table number on your ticket.');
   });
   tick();refresh();if(result==='slip')slip(current());
   else town.speak('Village Grille',result==='start'?'Your shift starts now. Walk to the kitchen counter and pick up the plate.':result==='served'?'Thank you! Return to the kitchen to close the ticket.':'Ticket complete · +8 coins. Visit the staff desk for another order.');
  }catch(e){town.speak('Village Grille',e.message)}finally{busy=false}
 }
 function available(key){
  const j=current();if(key==='desk')return true;if(!j)return false;
  return key==='kitchen'||(key.startsWith('table')&&j.phase==='carry');
 }
 return {act,tick,available};
}
