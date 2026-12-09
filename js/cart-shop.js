import {pinGoal} from './creek-bank.js';
import * as T from 'three';
import {buildCart} from './cart-trip.js?v=cartshop1';

export const models=[
 {id:'classic',name:'Club Classic',speed:4,control:5,price:0},
 {id:'metro',name:'Village Runabout',speed:4,control:8,price:480},
 {id:'utility',name:'Groundskeeper',speed:5,control:7,price:700},
 {id:'tour',name:'Grand Touring',speed:7,control:6,price:950},
 {id:'trail',name:'Ridge Rover',speed:7,control:9,price:1350},
 {id:'sport',name:'Apex Sport',speed:10,control:7,price:1650}
];
const colors={Forest:'#244638',Pearl:'#e8e4d9',Crimson:'#a83443',Navy:'#29456d',Sky:'#75acbe',Gold:'#c59b46',Coral:'#df806b',Violet:'#81648c',Graphite:'#4d5159',Mint:'#91b9a0'};
const starter='classic:Forest';
export function drivingStats(model){return {topSpeed:7+model.speed,turnRate:1.05+model.control*.1}}
export function displayCarts(group,area,point,sign,action){
 models.forEach((m,i)=>{
  const x=i%2?4:-4,z=-5+Math.floor(i/2)*4.4;
  const cart=buildCart(m.id,Object.values(colors)[i]);cart.position.set(x,0,z);cart.rotation.y=(i%2?-1:1)*.55;group.add(cart);
  area.blocks.push([x-1.15,x+1.15,z-1.3,z+1.3]);
  sign(m.name,x,1.95,z-.7,2.4);
  point(x,z+1.65,'browse '+m.name,()=>action('cartshop:'+m.id));
 });
}
function disposeCart(cart){const materials=new Set();cart.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material)}});materials.forEach(material=>material.dispose());}
function owns(state,key){return key===starter||!!state.garage?.owned?.[key]}
export function setupGarage(town,game,save,refresh){
 const dialog=document.getElementById('garageDialog'),select=document.getElementById('garageModel'),paint=document.getElementById('garageColor'),button=document.getElementById('garageBuy'),status=document.getElementById('garageStatus');
 for(const m of models)select.add(new Option(m.name,m.id));for(const c of Object.keys(colors))paint.add(new Option(c,c));
 const pin=document.createElement('button');pin.className='glass';pin.type='button';pin.textContent='Pin savings goal';button.after(pin);
 pin.onclick=async()=>{
  if(busy)return;
  const {model,key,price}=selection(),name=model.name+' · '+paint.value;
  busy=true;render();
  try{lastPicture='';picture(model,colors[paint.value]);await pinGoal(save,{id:key,name,price},document.getElementById('garagePreview'));status.textContent=name+' saved as your goal.'}
  catch(e){status.textContent=e.message}finally{busy=false;render()}
 };
 let busy=false;
 function equip(){
  const [id,c]=(save.state.garage?.equipped||starter).split(':');
  const m=models.find(m=>m.id===id)||models[0],color=colors[c]||colors.Forest;
  game.cartStyle={id:m.id,color};Object.assign(town,drivingStats(m));
  const old=town.car,cart=buildCart(m.id,color);
  cart.position.copy(old.position);cart.rotation.copy(old.rotation);cart.scale.copy(old.scale);
  old.parent.add(cart);old.removeFromParent();town.car=cart;
  disposeCart(old);
 }
 function selection(){const model=models.find(m=>m.id===select.value),key=model.id+':'+paint.value;
  return {model,key,price:owns(save.state,key)?0:(model.price||220)}}
 let studio,lastPicture;
 function picture(model,color){
  const key=model.id+color;if(lastPicture===key)return;
  const canvas=document.getElementById('garagePreview');
  if(!studio){
   try{const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setSize(520,288,false);
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.95,1.95,1.08,-1.08,.1,30);
    camera.position.set(3.6,2.45,4.4);camera.lookAt(0,.91,0);
    scene.add(new T.HemisphereLight(0xfff9eb,0x92998d,2.15));
    const light=new T.DirectionalLight(0xfff4e1,2.3);light.position.set(3,5,3);scene.add(light);
    studio={scene,camera,renderer};
   }catch{canvas.hidden=true;return}
  }
  const display=buildCart(model.id,color);studio.scene.add(display);studio.renderer.render(studio.scene,studio.camera);
  display.removeFromParent();disposeCart(display);lastPicture=key;
 }
 function render(){
  const {model,price}=selection();
  picture(model,colors[paint.value]);
  document.getElementById('garageStats').textContent='Speed '+model.speed+'/10 · Control '+model.control+'/10';
  document.getElementById('garageBalance').textContent=(save.state.wallet?.credits||0)+' coins available';
  document.getElementById('garageSwatch').style.backgroundColor=colors[paint.value];
  pin.hidden=!price;pin.disabled=busy||!price;
  button.textContent=price?'Buy · '+price+' coins':'Owned';
  select.disabled=paint.disabled=busy;button.disabled=busy||!price;
 }
 select.onchange=paint.onchange=()=>{status.textContent='';render()};
 button.onclick=async()=>{
  if(busy||town.area.id!=='cartshop')return;
  const {model,key}=selection();busy=true;render();
  try{await save.update(s=>{
   const cost=owns(s,key)?0:(model.price||220);if((s.wallet?.credits||0)<cost)throw Error('You need '+cost+' coins for this cart.');
   if(cost)s.wallet.credits-=cost;
   const garage=s.garage??={};(garage.owned??={})[key]=true;
  },"Purchased "+model.name+" · "+paint.value);refresh();status.textContent=model.name+' in '+paint.value+' is in your Locker.'}
  catch(e){status.textContent=e.message}finally{busy=false;render()}
 };
 equip();
 function locker(){
  const list=document.getElementById('lockerCarts'),equipped=save.state.garage?.equipped||starter;
  list.replaceChildren();
  for(const model of models)for(const color of Object.keys(colors)){
   const key=model.id+':'+color;
   if(!owns(save.state,key))continue;
   const b=document.createElement('button');b.type='button';b.className='smallbtn';
   b.textContent=model.name+' · '+color+' · '+(key===equipped?'Equipped':'Equip');
   b.disabled=busy||key===equipped;list.append(b);
   b.onclick=async()=>{
    if(busy)return;busy=true;locker();
    const notice=document.getElementById('lockerCartNotice');notice.textContent='';
    try{await save.update(s=>{
     if(!owns(s,key))throw Error('This cart is unavailable.');
     (s.garage??={}).equipped=key;
    });equip();notice.textContent=model.name+' in '+color+' equipped.'}
    catch(e){notice.textContent=e.message}finally{busy=false;locker()}
   };
  }
 }
 return {locker,open(id){if(busy||town.area.id!=='cartshop')return;const [current,c]=(save.state.garage?.equipped||starter).split(':');select.value=id||current;paint.value=c;status.textContent='';render();dialog.showModal()}};
}
