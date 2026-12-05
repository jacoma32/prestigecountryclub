import * as T from 'three';
import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js';
import {fitPalm} from './club-grip.js?v=curl2';
import {buildCart,holdWheel} from './cart-trip.js?v=village1';
import {buildTown} from './town-scene.js';
const $=id=>document.getElementById(id);
const keys={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

export class Town {
 constructor(golfer,action){
  this.actor=golfer;this.action=action;this.areas={};this.keys=new Set();
  this.scene=new T.Scene();this.scene.background=new T.Color(0xc4d8e0);this.scene.fog=new T.FogExp2(0xc4d8e0,.008);
  this.camera=new T.PerspectiveCamera(57,1,.08,300);this.target=v();
  this.scene.add(new T.HemisphereLight(0xfff4dc,0x949781,2));
  const sun=new T.DirectionalLight(0xffe4bf,2.6);sun.castShadow=true;sun.shadow.mapSize.setScalar(1024);
  Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,far:100});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;
  this.sun=sun;this.scene.add(sun,sun.target);
  const outside=buildTown(this);this.car=buildCart();this.car.scale.setScalar(1.2);this.car.position.set(-42,.07,5.7);this.car.rotation.y=Math.PI/2;
  outside.group.add(this.car);this.location=v(0,0,2.4);this.heading=0;this.area=this.areas.home;
  this.area.group.visible=true;this.npcs=[];this.speed=0;
  const blocked=()=>!this.active||document.querySelector('dialog[open]');
  window.addEventListener('keydown',e=>{
   if(blocked()||e.ctrlKey||e.metaKey||e.altKey)return;
   if(keys[e.code]){e.preventDefault();this.keys.add(e.code)}
   if(e.code==='Space'){e.preventDefault();if(!e.repeat)this.interact()}
  });
  window.addEventListener('keyup',e=>this.keys.delete(e.code));
  window.addEventListener('blur',()=>this.keys.clear());
  $('villagePrompt').onclick=()=>this.interact();
  for(const button of $('townPad').querySelectorAll('[data-key]')){
   button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);this.keys.add(button.dataset.key)};
   button.onlostpointercapture=()=>this.keys.delete(button.dataset.key);
  }
 }
 populate(){
  if(!this.actor.model||!this.actor.actions.has('idle')||this.model===this.actor.model)return;
  this.model=this.actor.model;
  this.leftGrip?.socket.removeFromParent();
  const bones=[...this.actor.basePose.keys()];
  this.hips=bones.find(b=>/hips$|pelvis$/i.test(b.name));
  const left=bones.find(b=>/LeftHand$/i.test(b.name));
  this.leftGrip=left&&fitPalm(left);
  for(const npc of this.npcs)npc.root.removeFromParent();
  this.npcs=[];
  for(const a of Object.values(this.areas))for(const p of a.people){
   const root=cloneRig(this.actor.model),bronze=p.statue?new T.MeshStandardMaterial({color:0x806343,roughness:.39,metalness:.68}):null;
   // Preserve the fitted rig and clothing. Club attachments use their actor's hand socket.
   const attached=root.getObjectByName(this.clubName);
   if(attached)attached.visible=!!p.statue;
   root.position.set(p.x,(p.y||0)+this.actor.restHeight,p.z);root.scale.copy(this.actor.model.scale);
   if(bronze)root.traverse(o=>{if(o.isMesh)o.material=bronze});
   a.group.add(root);
   const mixer=new T.AnimationMixer(root);
   const clip=(this.actor.actions.get(p.statue?'drive':'idle')||this.actor.actions.get('idle'))?.getClip();
   if(clip){const act=mixer.clipAction(clip);act.play();if(p.statue){mixer.setTime(clip.duration*.74);act.paused=true}}
   this.npcs.push({root,mixer,area:a});
  }
 }
 enter(){
  this.active=true;this.keys.clear();this.scene.add(this.actor.root);this.actor.root.visible=true;this.actor.club.visible=false;
  this.actor.stanceGround=null;this.motion='';this.snap=true;
  this.clubName=this.actor.club.name||'TownHeldClub';this.actor.club.name=this.clubName;
 }
 leave(){
  this.active=false;this.keys.clear();this.near=null;$('villagePrompt').hidden=true;
 }
 moveTo(area,x,z,yaw){
  this.area.group.visible=false;this.area=area;area.group.visible=true;
  this.location.set(x,0,z);this.heading=yaw;this.snap=true;this.keys.clear();
 }
 enterDoor(id,x,z){this.door={x,z};const a=this.areas[id];this.moveTo(a,0,a.bounds[3]-2,Math.PI)}
 exitDoor(){
  const d=this.door||{x:-45,z:2.5};this.moveTo(this.areas.outside,d.x,d.z,0);
 }
 speak(name,line){
  this.keys.clear();$('villageTitle').textContent=name;$('villageBody').replaceChildren(document.createTextNode(line));$('villageDialog').showModal();
 }
 interact(){if(this.active&&this.near&&!document.querySelector('dialog[open]')){this.keys.clear();this.near.run()}}
 park(){
  for(const dx of [-1.7,1.7]){const p=v(dx,0,0).applyAxisAngle(v(0,1,0),this.heading).add(this.car.position);
   if(this.clear(p.x,p.z,.36)){this.location.copy(p);this.driving=false;this.speed=0;this.actor.root.visible=true;return}
  }
 }
 clear(x,z,r){
  const [l,h,t,b]=this.area.bounds;
  return x>=l+r&&x<=h-r&&z>=t+r&&z<=b-r&&!this.area.blocks.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r);
 }
 step(renderer,dt){
  this.populate();
  const a=this.area,actor=this.actor,blocked=!!document.querySelector('dialog[open]');
  if(blocked)this.keys.clear();
  const held=dir=>Object.keys(keys).some(k=>keys[k]===dir&&this.keys.has(k));
  const gas=Number(held('forward'))-Number(held('back')),turn=Number(held('left'))-Number(held('right'));
  this.heading+=turn*dt*(this.driving?1.55*Math.min(1,Math.abs(this.speed)/1.5)*Math.sign(this.speed):2.55);
  const goal=gas*(this.driving?(gas>0?11:4):3.4);
  if(this.seat&&(gas||turn))this.seat=null;
  this.speed=T.MathUtils.damp(this.speed,goal,this.driving?3:12,dt);
  const pos=this.driving?this.car.position:this.location;
  const dx=Math.sin(this.heading)*this.speed*dt,dz=Math.cos(this.heading)*this.speed*dt,r=this.driving?1.12:.32;
  if(this.clear(pos.x+dx,pos.z,r))pos.x+=dx;
  if(this.clear(pos.x,pos.z+dz,r))pos.z+=dz;
  const mode=!this.driving&&Math.abs(this.speed)>.2?'walk':'idle';
  if(mode!==this.motion){actor.animate(mode,true);this.motion=mode}
  actor.update(dt);actor.root.rotation.y=this.heading;actor.club.visible=false;actor.root.position.set(pos.x,0,pos.z);
  if(this.driving||this.seat){
   if(this.driving){this.car.rotation.y=this.heading;
   for(const tire of this.car.userData.rollingWheels)tire.rotateY(tire.userData.rollSign*this.speed*dt/.264);
   for(const axle of this.car.userData.frontWheels)axle.rotation.y=turn*.32;
   this.car.userData.steering.rotation.z=turn*.55;}
   for(const [bone,rest] of actor.basePose){
    const name=bone.name.toLowerCase(),bend=/upleg|thigh/.test(name)?-1.42:/leftleg|rightleg|calf|shin/.test(name)?1.55:/leftarm|rightarm/.test(name)?-.7:0;
    if(bend){bone.quaternion.copy(rest);bone.rotateX(bend)}
   }
   const seat=this.driving?this.car.localToWorld(v(-.26,.86,-.18)):this.seat.clone();
   const hips=this.hips;
   if(hips)actor.root.position.add(seat.sub(hips.getWorldPosition(v())));
   if(this.driving&&actor.palm?.arm){
    const side=actor.root.worldToLocal(actor.palm.arm[1].getWorldPosition(v())).x>0?1:-1;
    holdWheel(actor.palm,this.car.userData.steering,side,1);
    holdWheel(this.leftGrip,this.car.userData.steering,-side,1);
   }
  }
  for(const npc of this.npcs)if(npc.area===a)npc.mixer.update(dt);
  const forward=v(Math.sin(this.heading),0,Math.cos(this.heading));
  const target=v(pos.x,1.25,pos.z).addScaledVector(forward,.85);
  const eye=v(pos.x,this.driving?4.3:3.15,pos.z).addScaledVector(forward,this.driving?-7:-4.9);
  if(a.id!=='outside'){
   eye.x=T.MathUtils.clamp(eye.x,a.bounds[0]+.12,a.bounds[1]-.12);
   eye.z=T.MathUtils.clamp(eye.z,a.bounds[2]+.12,a.bounds[3]-.12);
  }
  const k=this.snap?1:1-Math.exp(-dt*9);
  this.camera.position.lerp(eye,k);this.target.lerp(target,k);this.camera.lookAt(this.target);this.snap=false;
  this.camera.aspect=renderer.domElement.clientWidth/Math.max(1,renderer.domElement.clientHeight);this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld();
  this.sun.target.position.copy(pos);this.sun.position.copy(pos).add(v(-17,31,19));
  const car={x:this.car.position.x,z:this.car.position.z,y:1.72,action:this.driving?'park and get out':'drive the cart',run:()=>{
   if(this.driving)this.park();else{this.driving=true;this.speed=0;this.heading=this.car.rotation.y}
  }};
  const stand={x:pos.x,z:pos.z,y:1.6,action:'stand up',run:()=>{this.seat=null}};
  const points=this.seat?[stand]:this.driving?[car]:a===this.areas.outside?[...a.points,car]:a.points;
  this.near=null;let best=3.15;
  for(const p of points){const dist=Math.hypot(p.x-pos.x,p.z-pos.z);if(dist<best){this.near=p;best=dist}}
  const hint=$('villagePrompt');hint.hidden=!this.near||blocked;
  if(!hint.hidden){
   const p=this.near,screen=v(p.x,p.y,p.z).project(this.camera);
   hint.textContent=(matchMedia('(pointer:coarse)').matches?'Tap':'Space')+' to '+p.action;
   hint.style.left=T.MathUtils.clamp(50+screen.x*50,17,83)+'%';hint.style.top=T.MathUtils.clamp(50-screen.y*50,17,78)+'%';
  }
  $('townPlace').textContent=a.label;
  renderer.render(this.scene,this.camera);
 }
}
