import {snackModel} from './market-visuals.js?v=phone1';
import * as T from 'three';
import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js';
import {fitPalm,reachForClub} from './club-grip.js?v=curl2';
import {buildCart,holdWheel} from './cart-trip.js?v=cartshop1';
import {buildTown} from './town-scene.js?v=lookout1';
const $=id=>document.getElementById(id);
const keys={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

export class Town {
 constructor(golfer,action){
  this.actor=golfer;this.action=action;this.areas={};this.keys=new Set();
  this.scene=new T.Scene();this.scene.background=new T.Color(0xc4d8e0);this.scene.fog=new T.FogExp2(0xc4d8e0,.008);
  this.camera=new T.PerspectiveCamera(57,1,.08,300);this.target=v();
  this.ambient=new T.HemisphereLight(0xfff4dc,0x949781,2);this.scene.add(this.ambient);
  const sun=new T.DirectionalLight(0xffe4bf,2.6);sun.castShadow=true;sun.shadow.mapSize.setScalar(1024);
  Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,far:100});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;
  this.sun=sun;this.scene.add(sun,sun.target);
  const outside=buildTown(this);this.car=buildCart();this.car.scale.setScalar(1.2);this.car.position.set(-42,.07,5.7);this.car.rotation.y=Math.PI/2;
  outside.group.add(this.car);this.location=v(0,0,2.4);this.heading=0;this.area=this.areas.home;
  this.area.group.visible=true;this.npcs=[];this.speed=0;this.time=0;
  const blocked=()=>!this.active||document.querySelector('dialog[open]');
  window.addEventListener('keydown',e=>{
   if(blocked()||e.ctrlKey||e.metaKey||e.altKey)return;
   if(keys[e.code]||e.code==='ShiftLeft'||e.code==='ShiftRight'){e.preventDefault();this.keys.add(e.code)}
   if(e.code==='Space'){e.preventDefault();if(!e.repeat)this.interact()}
  });
  window.addEventListener('keyup',e=>this.keys.delete(e.code));
  window.addEventListener('blur',()=>this.keys.clear());
  this.touch=$('lobbyStage').dataset.touch==='true';
  this.hint=$(this.touch?'villagePrompt':'villageKeyHint');
  if(this.touch)this.hint.onclick=()=>this.interact();
  for(const button of $('townPad').querySelectorAll('[data-key]')){
   button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);this.keys.add(button.dataset.key)};
   button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>this.keys.delete(button.dataset.key);
  }
 }
 populate(){
  if(!this.actor.model||!this.actor.actions.has('idle')||(this.model===this.actor.model&&this.hasPutt===this.actor.actions.has('putt')))return;
  this.model=this.actor.model;this.hasPutt=this.actor.actions.has('putt');
  this.leftGrip?.socket.removeFromParent();
  const bones=[...this.actor.basePose.keys()];
  this.headBone=bones.find(b=>/head$/i.test(b.name));
  this.hips=bones.find(b=>/hips$|pelvis$/i.test(b.name));
  const left=bones.find(b=>/LeftHand$/i.test(b.name));
  this.leftGrip=left&&fitPalm(left);
  for(const npc of this.npcs)npc.root.removeFromParent();
  this.npcs=[];
  for(const a of Object.values(this.areas))for(const p of a.people){
   const root=cloneRig(this.actor.model),bronze=p.statue?new T.MeshStandardMaterial({color:0x806343,roughness:.39,metalness:.68}):null;
   // Preserve the fitted rig and clothing. Club attachments use their actor's hand socket.
   const attached=root.getObjectByName(this.clubName);
   if(attached)attached.visible=!!p.statue&&!p.putting;
   if(p.putting){
    const hand=root.getObjectByProperty('isBone',true)&&[...this.actor.basePose.keys()].find(b=>/RightHand$/.test(b.name));
    const wrist=hand&&root.getObjectByName(hand.name);
    if(wrist){
     const grip=new T.Group();wrist.add(grip);
     const shaft=new T.Mesh(new T.CylinderGeometry(.013,.014,.88,10),bronze);shaft.position.y=-.44;grip.add(shaft);
     const head=new T.Mesh(new T.BoxGeometry(.19,.055,.085),bronze);head.position.set(.045,-.88,0);grip.add(head);
     p.putter=grip;
    }
   }
   if(!bronze){
    const palettes=[['#813f41','#c0ac8c','#514237'],['#396178','#dccfac','#e9dbbf'],['#d4aa6b','#394c48','#584839'],['#68577a','#a9a194','#41505a'],['#3b7469','#524749','#d7c7a9']];
    const colors=palettes[[...p.name].reduce((n,c)=>n+c.charCodeAt(0),0)%palettes.length];
    root.traverse(o=>{
     if(!o.isSkinnedMesh)return;
     if(o.userData.fitted){
      o.material=o.material.slice();
      for(const [i,color] of [[1,colors[0]],[2,colors[1]],[7,colors[2]]]){
       const m=o.material[i].clone();m.color.set(color);o.material[i]=m;
      }
     }else if(o.visible){const m=(Array.isArray(o.material)?o.material[0]:o.material).clone();m.color.set(colors[0]);o.material=m}
    });
   }
   root.position.set(p.x,(p.y||0)+this.actor.restHeight,p.z);root.scale.copy(this.actor.model.scale).multiplyScalar(p.scale||1);root.position.y=(p.y||0)+this.actor.restHeight*(p.scale||1);
   if(bronze)root.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(()=>bronze):bronze});
   a.group.add(root);
   const mixer=new T.AnimationMixer(root);
   const clip=(this.actor.actions.get(p.putting?'putt':p.statue?'drive':p.lap!==undefined?'walk':'idle')||this.actor.actions.get('idle'))?.getClip();
   if(clip){const act=mixer.clipAction(clip);act.play();if(p.statue){mixer.setTime(clip.duration*(p.putting?.42:.74));act.paused=true}}
   if(p.putter){
    root.updateMatrixWorld(true);const scale=p.putter.parent.getWorldScale(v()).x;
    p.putter.scale.setScalar(p.scale/scale);p.putter.quaternion.copy(p.putter.parent.getWorldQuaternion(new T.Quaternion()).invert());
    p.putter.rotateX(-.18);
   }
   if(p.seated){
    if(p.yaw!==undefined)root.rotation.y=p.yaw;
    mixer.stopAllAction();
    root.traverse(b=>{if(!b.isBone)return;const n=b.name.toLowerCase();if(/upleg|thigh/.test(n))b.rotateX(-1.48);else if(/leftleg|rightleg|calf|shin/.test(n))b.rotateX(1.5)});
    const hip=bones.find(b=>/hips$|pelvis$/i.test(b.name));
    const pelvis=hip&&root.getObjectByName(hip.name);
    if(pelvis)root.position.y+=.62-pelvis.getWorldPosition(v()).y;
   }
   const gait=[];
   if(p.lap!==undefined)root.traverse(bone=>{
    if(!bone.isBone)return;
    const n=bone.name.toLowerCase(),part=/upleg|thigh/.test(n)?'hip':/leftleg|rightleg|shin|calf/.test(n)?'knee':/leftarm|rightarm/.test(n)?'arm':null;
    if(part)gait.push({bone,rest:this.actor.basePose.get(this.actor.model.getObjectByName(bone.name))?.clone()||bone.quaternion.clone(),part,side:n.includes('left')?1:-1});
   });
   this.npcs.push({root,mixer,area:a,person:p,gait,stride:p.lap||0,last:null});
  }
 }
 enter(){
  if(this.snack)this.snack.visible=true;
  if(this.openLocker){this.openLocker.rotation.y=0;this.openLocker=null}
  this.active=true;this.keys.clear();this.scene.add(this.actor.root);this.actor.root.visible=true;this.actor.club.visible=false;
  this.actor.stanceGround=null;this.motion='';this.snap=true;
  this.clubName=this.actor.club.name||'TownHeldClub';this.actor.club.name=this.clubName;
 }
 escortToTable(){
  const room=this.area,host=room.host;
  if(!host||this.seat||room.escort||this.transition||!room.checkIn)return;
  if(Math.hypot(this.location.x-room.checkIn.x,this.location.z-room.checkIn.z)>room.checkIn.range)return;
  const vacant=room.diningTables.filter(table=>!room.people.some(guest=>
   guest.seated&&Math.abs(guest.z-table.z)<.8&&Math.abs(guest.x-table.x)<1.8));
  if(!vacant.length){this.speak(host.name,'All tables are occupied. Please check back shortly.');return}
  const table=vacant[(room.visits||0)%vacant.length],side=Math.sign(table.x),row=table.z;
  room.visits=(room.visits||0)+1;
  const chair=v(side*3.65,0,row);
  const route=(start,end,lane)=>new T.CatmullRomCurve3([start,v(lane,0,3.65),v(lane,0,row+.65),end]);
  const guestPath=new T.CatmullRomCurve3([this.location.clone(),v(.68,0,4.18),v(side*2,0,row),chair]);
  const hostPath=route(v(host.x,0,host.z),v(chair.x,0,row-.9),side*1.42);
  const duration=.42+Math.max(guestPath.getLength(),hostPath.getLength())/1.85;
  room.escort={path:hostPath,u:0};
  this.motionTo(chair,duration,()=>{
   this.heading=side*Math.PI/2;this.seat=v(chair.x,.62,row);
   room.escort.returning=true;this.action('dine:'+room.id);
  });
  this.transition.sample=u=>{
   const elapsed=u*duration,guest=T.MathUtils.clamp((elapsed-.42)/(duration-.42),0,1);
   room.escort.u=Math.min(1,elapsed/(duration-.42));
   const tangent=guestPath.getTangentAt(guest);
   this.heading=Math.atan2(tangent.x,tangent.z);
   return guestPath.getPointAt(guest);
  };
 }
 eatDinner(meal){
  this.carrySnack(null);
  const fork=new T.Group(),steel=new T.MeshStandardMaterial({color:0xd5d4c3,metalness:.55,roughness:.31});
  const handle=new T.Mesh(new T.CylinderGeometry(.012,.017,.17,8),steel);handle.position.y=.07;fork.add(handle);
  for(const x of [-.018,0,.018]){
   const tine=new T.Mesh(new T.CylinderGeometry(.003,.004,.062,6),steel);tine.position.set(x,.171,0);fork.add(tine);
  }
  const bite=new T.Mesh(new T.SphereGeometry(.043,10,7),new T.MeshStandardMaterial({color:meal.cut?0x965635:0xd9a659}));bite.position.y=.18;fork.add(bite);
  const serving=new T.Group(),dish=new T.MeshStandardMaterial({color:0xf4ead6,roughness:.32});
  const plate=new T.Mesh(new T.CylinderGeometry(.25,.18,.035,24),dish);serving.add(plate);
  const portions=new T.Group();serving.add(portions);
  for(let i=0;i<3;i++){
   const food=new T.Mesh(new T.SphereGeometry(.072,10,8),new T.MeshStandardMaterial({color:[0xbd814e,0x799254,0xe8ba72][i]}));
   food.scale.set(1,.66,.78);food.position.set((i-1)*.086,.047,(i%2)*.062);portions.add(food);
  }
  serving.position.set(this.seat.x+.83*Math.sin(this.heading),.90,this.seat.z+.83*Math.cos(this.heading));
  this.area.group.add(serving);this.serving=serving;this.portions=portions;
  this.actor.root.add(fork);this.snack=fork;this.dinner=true;this.snackUntil=this.time+4.6;
 }
 carrySnack(item){
  this.dinner=false;
  this.serving?.removeFromParent();this.serving?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});this.serving=this.portions=null;
  this.snack?.removeFromParent();this.snack?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  this.snackUntil=0;this.snack=item?snackModel(item):null;
  if(this.snack){this.actor.root.add(this.snack);this.snack.position.set(.34,.88,.16)}
 }
 leave(){
  if(this.snack)this.snack.visible=false;
  this.active=false;this.keys.clear();this.near=null;this.hint.hidden=true;
 }
 moveTo(area,x,z,yaw){
  this.area.group.visible=false;this.area=area;area.group.visible=true;
  this.location.set(x,0,z);this.heading=yaw;this.snap=true;this.keys.clear();
 }
 motionTo(end,seconds,finish,pose){
  this.transition={start:this.location.clone(),end,age:0,seconds,finish,pose};
  this.speed=0;this.keys.clear();
 }
 crossDoor(id){
  const entering=id!=='outside',room=entering?this.areas[id]:this.area;
  const parentRoom=this.areas[room.parentRoom||'outside'];
  const outside=parentRoom[room.id+'Door'];
  const from=entering?outside:room.door,to=entering?room.door:outside;
  const dir=entering?-1:1;
  // Align both doorways before crossing so the destination is visible through the opening.
  const next=entering?room:parentRoom;
  next.group.position.set(from.x-to.x,0,from.z-to.z);
  next.group.visible=true;
  to.hinge.rotation.y=1.45;
  this.heading=entering?Math.PI:0;
  const animate=(u,door,opening)=>{
   const open=opening?T.MathUtils.smoothstep(u,0,.67):1-T.MathUtils.smoothstep(u,.23,1);
   door.hinge.rotation.y=1.45*open;
   const reach=opening?Math.sin(Math.PI*Math.min(1,u/.8)):0;
   if(reach&&this.actor.palm)reachForClub(this.actor.palm,door.hinge.localToWorld(v(1.48,1.08,.13)),reach);
  };
  this.motionTo(v(from.x,0,from.z),.82,()=>{
   from.hinge.rotation.y=0;
   // The two coordinate systems meet at the threshold. Preserve camera offset and walking phase.
   const offset=v(to.x-from.x,0,to.z-from.z);
   this.area.group.visible=false;this.area=next;this.area.group.position.set(0,0,0);
   this.area.group.visible=true;this.location.add(offset);this.camera.position.add(offset);this.target.add(offset);
   to.hinge.rotation.y=1.45;
   this.motionTo(v(to.x,0,to.z+dir*2.1),.85,()=>{to.hinge.rotation.y=0},u=>animate(u,to,false));
  },u=>animate(u,from,true));
 }
 speak(name,line){
  this.keys.clear();$('villageTitle').textContent=name;$('villageBody').replaceChildren(document.createTextNode(line));$('villageDialog').showModal();
 }
 interact(){
  if(!this.active||!this.near||this.transition||document.querySelector('dialog[open]'))return;
  const p=this.near;
  this.keys.clear();
  if(p.door||p.vehicle||this.seat){p.run();return}
  const dx=p.x-this.location.x,dz=p.z-this.location.z,dist=Math.hypot(dx,dz);
  this.heading=Math.atan2(dx,dz);
  const u=dist>.78?1-.78/dist:0;
  const end=this.location.clone().add(v(dx*u,0,dz*u));
  // Approach only as far as the furniture permits.
  for(let i=1;i<=12;i++){
   const test=this.location.clone().lerp(end,i/12);
   if(!this.clear(test.x,test.z,.32)){end.lerp(this.location,1-(i-1)/12);break}
  }
  this.motionTo(end,Math.max(.33,this.location.distanceTo(end)/2.6),p.run);
 }
 board(){
  const car=this.car,side=car.localToWorld(v(-1.1,0,-.18));side.y=0;
  this.heading=Math.atan2(side.x-this.location.x,side.z-this.location.z);
  this.motionTo(side,Math.max(.38,this.location.distanceTo(side)/2.8),()=>{
   this.heading=car.rotation.y;const seat=car.localToWorld(v(-.26,0,-.18));seat.y=0;
   this.motionTo(seat,.58,()=>{this.driving=true},u=>{this.boardWeight=u});
  });
 }
 park(){
  for(const dx of [-1.35,1.35]){
   const end=this.car.localToWorld(v(dx,0,-.18));end.y=0;
   if(!this.clear(end.x,end.z,.36))continue;
   this.driving=false;this.location.copy(this.car.localToWorld(v(-.26,0,-.18)));this.location.y=0;
   this.motionTo(end,.65,()=>{},u=>{this.boardWeight=1-u});return;
  }
 }
 clear(x,z,r){
  const [l,h,t,b]=this.area.bounds,pond=this.area.lake;
  const green=this.area.practiceBoundary;
  if(green&&((x-green.x)/(green.rx+r))**2+((z-green.z)/(green.rz+r))**2<=1)return false;
  if(pond){
   const dx=x-pond.x,dz=z-pond.z,angle=Math.atan2(dz/pond.rz,dx/pond.rx),w=pond.shape(angle);
   if((dx/(pond.rx*w+r))**2+(dz/(pond.rz*w+r))**2<1)return false;
  }
  if(this.driving&&this.area.vehicleBlocks.some(([l,h,t,b])=>x>l-r&&x<h+r&&z>t-r&&z<b+r))return false;
  if(this.area.stair&&x>13.5&&x<16.5&&z<10&&z>2.6&&!(this.location.x>13.4&&this.location.x<16.6)&&z<9.7)return false;
  if(this.area.stair&&this.location.x>13.5&&this.location.x<16.5&&this.location.z<9.7&&this.location.z>2.6&&(x<13.5||x>16.5||z<2.65))return false;
  const creek=this.area.creekRoundabout;
  if(this.driving&&creek&&Math.hypot(x-creek.x,z-creek.z)<creek.island+r)return false;
  const ring=this.area.roundabout;
  if(this.driving&&ring&&Math.hypot(x-ring.x,z-ring.z)<ring.island+r)return false;
  return x>=l+r&&x<=h-r&&z>=t+r&&z<=b-r&&!this.area.blocks.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r);
 }
 step(renderer,dt){
  this.populate();
  const actor=this.actor,transition=this.transition,blocked=!!document.querySelector('dialog[open]')||!!transition;
  this.time+=dt;this.boardWeight=0;
  let progress=0;
  if(transition){
   transition.age+=dt;progress=Math.min(1,transition.age/transition.seconds);
   if(transition.sample)this.location.copy(transition.sample(progress));
   else this.location.lerpVectors(transition.start,transition.end,T.MathUtils.smoothstep(progress,0,1));
  }
  const a=this.area;
  const indoors=a.id!=='outside',dim=a.id==='grille';
  this.ambient.intensity=dim ? .47 : 2;this.sun.intensity=dim ? .52 : 2.6;
  this.scene.background.set(dim?0x3e302c:indoors?0xd9cdb8:0xc4d8e0);this.scene.fog.density=indoors?0:.008;
  if(a.firelight){
   a.flames.forEach((flame,i)=>{
    const flicker=Math.sin(this.time*6.3+i*2)+.5*Math.sin(this.time*10.7+i);
    flame.scale.y=.24+.065*flicker;flame.rotation.z=.13*Math.sin(this.time*4+i);
   });
   a.firelight.intensity=30+3*Math.sin(this.time*7)+2*Math.sin(this.time*11);
  }
  if(a.id==='outside')for(const [i,jet] of this.jets.entries())jet.drop.position.copy(jet.path.getPoint((this.time*.8+i/12)%1));
  if(blocked)this.keys.clear();
  const held=dir=>Object.keys(keys).some(k=>keys[k]===dir&&this.keys.has(k));
  const gas=Number(held('forward'))-Number(held('back')),turn=Number(held('left'))-Number(held('right'));
  this.heading+=turn*dt*(this.driving?(this.turnRate??1.55)*Math.min(1,Math.abs(this.speed)/1.5)*Math.sign(this.speed):2.55);
  const sprint=!this.driving&&gas>0&&(this.keys.has('ShiftLeft')||this.keys.has('ShiftRight'));
  // A steering input can briefly outlast the throttle when the driver changes lanes.
  const coasting=this.driving&&!gas;
  const goal=gas*(this.driving?(gas>0?(this.topSpeed??11):4):sprint?6.1:3.4);
  if(this.seat&&(gas||turn))this.seat=null;
  this.speed=T.MathUtils.damp(this.speed,goal,coasting?1.05:this.driving?3:12,dt);
  const pos=this.driving?this.car.position:this.location;
  const dx=Math.sin(this.heading)*this.speed*dt,dz=Math.cos(this.heading)*this.speed*dt,r=this.driving?1.49:.32;
  // Traverse large frame intervals in short steps, with the same speed across the whole road.
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.24));
  for(let i=0;i<steps;i++){
   if(this.clear(pos.x+dx/steps,pos.z,r))pos.x+=dx/steps;
   if(this.clear(pos.x,pos.z+dz/steps,r))pos.z+=dz/steps;
  }
  const floor=a.floorAt?a.floorAt(pos.x,pos.z):a.stair&&pos.x>=13.45&&pos.x<=16.55&&pos.z>=2.59?T.MathUtils.clamp((10.25-pos.z)/6.1,0,1)*3.30:0;
  const mode=!this.driving&&(transition||Math.abs(this.speed)>.2)?(sprint?'run':'walk'):'idle';
  if(mode!==this.motion){actor.animate(mode,true);this.motion=mode}
  actor.update(dt);actor.root.rotation.y=this.heading;actor.club.visible=false;actor.root.position.set(pos.x,floor,pos.z);
  transition?.pose?.(progress);
  if(this.driving||this.seat||this.boardWeight){
   if(this.driving){this.car.rotation.y=this.heading;
   for(const tire of this.car.userData.rollingWheels)tire.rotateY(tire.userData.rollSign*this.speed*dt/.264);
   for(const axle of this.car.userData.frontWheels)axle.rotation.y=turn*.32;
   this.car.userData.steering.rotation.z=-turn*.55;}
   for(const [bone,rest] of actor.basePose){
    const name=bone.name.toLowerCase(),bend=/upleg|thigh/.test(name)?-1.42:/leftleg|rightleg|calf|shin/.test(name)?1.55:/leftarm|rightarm/.test(name)?-.7:0;
    if(bend){const pose=rest.clone().multiply(new T.Quaternion().setFromAxisAngle(v(1,0,0),bend));bone.quaternion.slerp(pose,this.boardWeight||1)}
   }
   const seat=this.driving||this.boardWeight?this.car.localToWorld(v(-.26,.86,-.18)):this.seat.clone();
   const hips=this.hips;
   if(hips)actor.root.position.addScaledVector(seat.sub(hips.getWorldPosition(v())),this.boardWeight||1);
   if(this.driving&&actor.palm?.arm){
    const side=actor.root.worldToLocal(actor.palm.arm[1].getWorldPosition(v())).x>0?1:-1;
    holdWheel(actor.palm,this.car.userData.steering,side,1);
    holdWheel(this.leftGrip,this.car.userData.steering,-side,1);
   }
  }
  if(this.waveClock)this.waveClock.value=this.time;
  if(this.hooks)for(const hook of this.hooks)hook(dt);
  if(this.clockHands&&a.id==='outside'){const now=new Date(),m=now.getMinutes()+now.getSeconds()/60,h=now.getHours()%12+m/60;for(const c of this.clockHands){c.minute.rotation.z=-m/30*Math.PI;c.hour.rotation.z=-h/6*Math.PI}}
  if(this.millWheel&&a.id==='outside')this.millWheel.rotation.z=this.time*.22;
  for(const npc of this.npcs)if(npc.area===a){
   if(npc.person.host){
    const escort=a.escort;
    if(escort?.returning)escort.u=Math.max(0,escort.u-dt*1.85/escort.path.getLength());
    const moving=escort&&(escort.returning?escort.u>0:escort.u<1);
    const clip=this.actor.actions.get(moving?'walk':'idle')?.getClip();
    if(clip&&npc.hostClip!==clip){
     npc.mixer.stopAllAction();npc.mixer.clipAction(clip).reset().play();npc.hostClip=clip;
    }
    if(escort){
     const at=escort.path.getPointAt(escort.u),dir=escort.path.getTangentAt(escort.u);
     npc.root.position.x=at.x;npc.root.position.z=at.z;
     npc.root.rotation.y=Math.atan2(dir.x,dir.z)+(escort.returning?Math.PI:0);
     if(escort.returning&&escort.u===0){a.escort=null;npc.root.rotation.y=0}
    }
   }
   npc.mixer.update(dt);
   if(npc.person.lap!==undefined){
    const lake=a.lake,angle=this.time*.043+npc.person.lap*Math.PI*2;
    const path=t=>v(lake.x+(lake.rx*lake.shape(t)+4.5)*Math.cos(t),0,lake.z+(lake.rz*lake.shape(t)+4.5)*Math.sin(t));
    const at=path(angle),ahead=path(angle+.005);
    const distance=npc.last?Math.min(.25,npc.last.distanceTo(at)):0;
    npc.last=at;npc.stride+=distance*2*Math.PI/1.52;
    const walk=this.actor.actions.get('walk')?.getClip();
    if(walk){
     if(!npc.walk){npc.mixer.stopAllAction();npc.walk=npc.mixer.clipAction(walk);npc.walk.play();npc.walk.paused=true}
     npc.walk.time=(npc.stride/(2*Math.PI)%1)*walk.duration;npc.mixer.update(0);
    }else for(const {bone,rest,part,side} of npc.gait){
     const swing=side*Math.sin(npc.stride);bone.quaternion.copy(rest);
     bone.rotateX(part==='hip'?.46*swing:part==='arm'?-.32*swing:.65*Math.max(0,-side*Math.cos(npc.stride)));
    }
    npc.root.position.x=at.x;npc.root.position.z=at.z;
    npc.root.rotation.y=Math.atan2(ahead.x-at.x,ahead.z-at.z);
   }
  }
  if(this.snack){
   this.snack.visible=!this.driving;
   const hand=this.actor.palm?.socket;
   if(hand&&this.snackUntil>this.time&&this.seat){
    if(this.dinner){
     const elapsed=4.6-(this.snackUntil-this.time),lift=.5-.5*Math.cos(elapsed*Math.PI*2/2.3);
     const target=actor.root.localToWorld(v(.16,1.02,.51));
     if(this.headBone){
      const mouth=this.headBone.getWorldPosition(v()).add(v(.12*Math.sin(this.heading),-.055,.12*Math.cos(this.heading)));
      mouth.y-=.13;target.lerp(mouth,lift);
     }else target.lerp(actor.root.localToWorld(v(.05,1.48,.2)),lift);
     reachForClub(this.actor.palm,target,.95);
     this.snack.rotation.z=-.4*lift;
     this.portions.children.forEach((bite,i)=>{bite.visible=elapsed<(i+1)*1.45});
    }else{
     const target=actor.root.localToWorld(v(.09,1.05,.19));
     reachForClub(this.actor.palm,target,.82*Math.sin(Math.PI*Math.min(1,(this.snackUntil-this.time)/3)));
    }
   }
   if(hand)this.snack.position.copy(actor.root.worldToLocal(hand.getWorldPosition(v())));
   if(this.snackUntil&&this.time>=this.snackUntil)this.carrySnack(null);
  }
  const forward=v(Math.sin(this.heading),0,Math.cos(this.heading));
  const target=v(pos.x,1.25+floor,pos.z).addScaledVector(forward,.85);
  const eye=v(pos.x,floor+(this.driving?4.3:3.15),pos.z).addScaledVector(forward,this.driving?-7:-4.9);
  if(a.lookoutFloor?.(pos.x,pos.z)>3.45){
   eye.copy(pos).y=floor+1.75;eye.addScaledVector(forward,.48);
   target.copy(eye).addScaledVector(forward,8);target.y-=.95;
  }
  if(a.id==='outside'&&eye.x>139&&eye.x<249){eye.z=T.MathUtils.clamp(eye.z,12.4,23.6);eye.y=Math.min(eye.y,5.7)}
  if(a.id!=='outside'){
   eye.x=T.MathUtils.clamp(eye.x,a.bounds[0]+.12,a.bounds[1]-.12);
   eye.z=T.MathUtils.clamp(eye.z,a.bounds[2]+.12,a.bounds[3]-.12);
  }
  const k=this.snap?1:1-Math.exp(-dt*9);
  this.camera.position.lerp(eye,k);this.target.lerp(target,k);this.camera.lookAt(this.target);this.snap=false;
  this.camera.aspect=renderer.domElement.clientWidth/Math.max(1,renderer.domElement.clientHeight);this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld();
  this.sun.target.position.copy(pos);this.sun.position.copy(pos).add(v(-17,31,19));
  const car={x:this.car.position.x,z:this.car.position.z,y:1.72,vehicle:true,action:this.driving?'park and get out':'drive the cart',run:()=>{
   if(this.driving)this.park();else this.board()
  }};
  const stand={x:pos.x,z:pos.z,y:1.6,action:'stand up',run:()=>{this.seat=null}};
  const points=this.seat?[this.seatedAction?.() || stand]:this.driving?[car]:a===this.areas.outside?[...a.points,car]:a.points;
  this.near=null;let best=3.15;
  for(const p of points){if(p.serviceKey&&!this.service?.available(p.serviceKey))continue;if(p.notice&&a.id==='grille'&&this.service?.available('table1'))continue;if(a.escort&&p===a.checkIn)continue;const dist=Math.hypot(p.x-pos.x,p.z-pos.z);if(dist<best&&dist<=(p.range??3.15)){this.near=p;best=dist}}
  const hint=this.hint;hint.hidden=!this.near||blocked;
  if(!hint.hidden){
   const p=this.near,screen=v(p.x,p.y,p.z).project(this.camera);
   hint.textContent=p.notice||(this.touch ? p.action[0].toUpperCase()+p.action.slice(1) : 'Space to '+p.action);
   hint.style.left=T.MathUtils.clamp(50+screen.x*50,17,83)+'%';hint.style.top=T.MathUtils.clamp(50-screen.y*50,17,78)+'%';
  }
  $('townPlace').textContent=a.id==='outside'&&pos.x>140?(pos.x<246?'Willow Creek Highway':'Willow Creek'):a.label;
  renderer.render(this.scene,this.camera);
  if(transition&&progress===1){this.transition=null;transition.finish()}
 }
}
