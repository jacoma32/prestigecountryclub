import {fitPalm,reachForClub} from './club-grip.js?v=curl2';
import * as THREE from 'three';

export function buildCart(model='classic',paint=0x244638){
 const cart=new THREE.Group();
 const box=(w,h,d,x,y,z,color)=>{
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color}));
  mesh.position.set(x,y,z);cart.add(mesh);return mesh;
 };
 box(1.28,.28,2.05,0,.43,0,paint);
 box(1.18,.08,1.2,0,.34,.36,0x252c29);
 box(1.22,.16,.17,0,.48,1.04,0x333a37);
 for(const x of [-.44,.44])box(.19,.10,.035,x,.62,1.04,0xffeed0);
 box(.065,.49,.065,-.26,.89,.25,0x343936);
 box(1.24,.09,1.79,0,1.65,.17,0xeee3c8);
 box(1.12,.14,.50,0,.76,-.18,0xbba989);
 box(1.12,.39,.10,0,.93,-.46,0xbba989);
 box(.86,.10,.52,0,.62,-.77,0x232825);
 box(1.18,.24,.55,0,.64,.67,paint);
 const steering=new THREE.Group();
 steering.position.set(-.26,1.14,.25);
 steering.rotation.x=-.36;
 const wheel=new THREE.Mesh(new THREE.TorusGeometry(.15,.019,10,28),new THREE.MeshStandardMaterial({color:0x171b19}));
 steering.add(wheel);
 const spoke=box(.28,.025,.027,0,0,0,0x232825);
 steering.add(spoke);
 cart.add(steering);
 cart.userData.steering=steering;
 for(const x of [-.56,.56]){
  for(const z of [-.62,.81])box(.045,1.14,.045,x,1.1,z,0x333a37);
  for(const z of [-.68,.68]){
   const axle=new THREE.Group();axle.position.set(x*1.13,.22,z);cart.add(axle);
   if(z>0)(cart.userData.frontWheels??=[]).push(axle);
   const wheel=new THREE.Group();wheel.rotation.z=-Math.sign(x)*Math.PI/2;axle.add(wheel);
   const rubber=new THREE.MeshStandardMaterial({color:0x252825,roughness:.95});
   const alloy=new THREE.MeshStandardMaterial({color:0xa7adaa,metalness:.55,roughness:.35});
   const profile=[[.118,-.077],[.165,-.091],[.201,-.080],[.218,-.052],[.221,-.024],[.216,-.021],[.216,-.016],[.221,-.013],[.221,.013],[.216,.016],[.216,.021],[.221,.024],[.218,.052],[.201,.080],[.165,.091],[.118,.077],[.118,-.077]];
   const tire=new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),48),rubber);
   wheel.add(tire);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(.119,.012,8,40),alloy);
   rim.rotation.x=Math.PI/2;rim.position.y=.076;wheel.add(rim);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.046,.054,.045,20),alloy);
   hub.position.y=.073;wheel.add(hub);
   for(let i=0;i<6;i++){
    const angle=i*Math.PI/3;
    const spoke=new THREE.Mesh(new THREE.BoxGeometry(.025,.021,.089),alloy);
    spoke.rotation.y=angle;
    spoke.position.set(.079*Math.sin(angle),.073,.079*Math.cos(angle));wheel.add(spoke);
   }
   wheel.userData.rollSign=Math.sign(x);
   (cart.userData.rollingWheels??=[]).push(wheel);
  }
 }
 const trim=0x333a37;
 if(model==='metro'){
  box(1.12,.09,.77,0,1.68,-.67,0xeee3c8);
  box(.98,.21,.24,0,.67,-.8,paint);
 }else if(model==='utility'){
  for(const x of [-.54,.54])box(.08,.25,.62,x,.78,-.77,paint);
  box(1.15,.25,.08,0,.78,-1.04,paint);
 }else if(model==='tour'){
  box(1.24,.09,.65,0,1.65,-.93,0xeee3c8);
  box(1.08,.16,.42,0,.74,-.85,0xbba989);
  for(const x of [-.54,.54])box(.045,1,.045,x,1.12,-.98,trim);
 }else if(model==='trail'){
  for(const x of [-.62,.62])for(const z of [-.68,.68])box(.24,.09,.59,x,.48,z,trim);
  box(1.09,.08,.10,0,1.75,.82,trim);
  for(const x of [-.4,-.14,.14,.4])box(.15,.10,.08,x,1.81,.84,0xffe9b5);
 }else if(model==='sport'){
  const nose=box(1.13,.12,.45,0,.75,.8,paint);nose.rotation.x=.16;
  for(const x of [-.25,.25])box(.085,.02,.39,x,.82,.78,0xe5dac6).rotation.x=.16;
  box(1.17,.075,.24,0,.9,-.97,trim);
  for(const x of [-.44,.44])box(.065,.26,.065,x,.77,-.97,trim);
 }
 return cart;
}

// Aim a joint in world space, including the avatar's scaled and rotated parents.
function aimJoint(joint, end, target){
 const pivot=joint.getWorldPosition(new THREE.Vector3());
 const from=end.getWorldPosition(new THREE.Vector3()).sub(pivot).normalize();
 const to=target.clone().sub(pivot).normalize();
 const delta=new THREE.Quaternion().setFromUnitVectors(from,to);
 const world=joint.getWorldQuaternion(new THREE.Quaternion()).premultiply(delta);
 joint.quaternion.copy(joint.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
}

export function holdWheel(grip,wheel,side,weight){
 if(!grip?.arm || weight<=0)return;
 const [elbow,shoulder]=grip.arm;
 const target=wheel.localToWorld(new THREE.Vector3(side*.15*Math.cos(.28),.15*Math.sin(.28),0));
 const start=shoulder.getWorldPosition(new THREE.Vector3());
 const hinge=elbow.getWorldPosition(new THREE.Vector3());
 const palm=grip.socket.getWorldPosition(new THREE.Vector3());
 target.lerp(palm,1-weight);
 const upper=start.distanceTo(hinge), lower=hinge.distanceTo(palm);
 const axis=target.clone().sub(start).normalize();
 const distance=THREE.MathUtils.clamp(start.distanceTo(target),Math.abs(upper-lower)+.00001,upper+lower-.00001);
 const along=(upper*upper-lower*lower+distance*distance)/(2*distance);
 // Keep elbows below and slightly outside the rim as it rotates.
 const outward=new THREE.Vector3(side*.45,-1,-.25).applyQuaternion(wheel.parent.getWorldQuaternion(new THREE.Quaternion()));
 outward.addScaledVector(axis,-outward.dot(axis)).normalize();
 const elbowGoal=start.clone().addScaledVector(axis,along).addScaledVector(outward,Math.sqrt(Math.max(0,upper*upper-along*along)));
 const initial=shoulder.quaternion.clone(), initialElbow=elbow.quaternion.clone();
 aimJoint(shoulder,elbow,elbowGoal);
 aimJoint(elbow,grip.socket,target);
 shoulder.quaternion.slerp(initial,1-weight);
 elbow.quaternion.slerp(initialElbow,1-weight);
 for(const {bone,closed} of grip.fingers)bone.quaternion.slerp(closed,.73*weight);
}

export class CartTrip {
 constructor(game,next,overlay,nextIndex){
  Object.assign(this,{game,next,overlay,nextIndex,age:0});
  const {golfer,world,scene,bag}=game;
  this.cart=buildCart(game.cartStyle?.id,game.cartStyle?.color);
  const left=[...golfer.basePose.keys()].find(bone=>/LeftHand$/i.test(bone.name));
  this.leftGrip=left && fitPalm(left);
  this.seatPose=[];
  for(const [bone,rest] of golfer.basePose){
   const name=bone.name.toLowerCase();
   const bend=/upleg|thigh/.test(name)?-1.42:/leftleg|rightleg|calf|shin/.test(name)?1.55:/spine/.test(name)?.09:0;
   if(bend)this.seatPose.push([bone,rest.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),bend))]);
  }
  this.origin=golfer.root.position.clone();
  this.hips=[...(golfer.basePose?.keys()??[])].find(bone=>/hips$|pelvis$/i.test(bone.name));
  const direction=new THREE.Vector3(0,0,-1);
  this.direction=direction;
  const side=world.current==='ocean'?-1:1;
  this.side=new THREE.Vector3(side,0,0);
  // Leave the bag on dry ground beyond the collar, between the cup and cart.
  const green=world.green;
  this.bagSpot=new THREE.Vector3(green.x+side*(green.rx*1.2+1),0,green.z);
  for(let offset=0;offset<16;offset+=.5){
   this.bagSpot.x=green.x+side*(green.rx*1.2+1+offset);
   if(!['WATER','BUNKER','GREEN','FRINGE'].includes(world.lie(this.bagSpot.x,this.bagSpot.z)))break;
  }
  this.pickupSpot=this.bagSpot.clone().addScaledVector(this.side,-.38);
  const greenEdge=world.green.x+side*(world.green.rx*1.2+4);
  const fairwayEdge=world.fairwayX(world.holePosition.z)+side*(world.station(world.holePosition.z,2)+5);
  const edge=side*Math.max(side*greenEdge,side*fairwayEdge,side*this.bagSpot.x+3);
  this.cartSpot=new THREE.Vector3(edge,0,world.holePosition.z-4);
  this.boardSpot=this.cartSpot.clone().addScaledVector(this.side,-.85);
  this.heading=Math.atan2(direction.x,direction.z);
  this.cart.rotation.y=this.heading;
  this.place(this.cart,this.cartSpot);
  scene.add(this.cart);
  // Draw the webbing around the actual bag so it follows the rack on bends.
  const belt=new THREE.CylinderGeometry(.236,.236,.055,48,1,true,Math.PI);
  this.strap=new THREE.Mesh(belt,new THREE.MeshStandardMaterial({color:0x493d2c,roughness:.95,side:THREE.DoubleSide}));
  this.strap.position.y=.59;this.strap.scale.z=.82;bag.add(this.strap);
  this.buckle=new THREE.Mesh(new THREE.BoxGeometry(.067,.068,.022),new THREE.MeshStandardMaterial({color:0xc7c3b5,metalness:.6,roughness:.35}));
  this.buckle.position.set(0,.59,-.195);bag.add(this.buckle);
  this.setStrap(0);
  this.destination=world.nextTee??new THREE.Vector3(green.x+side*(green.rx+6),0,green.z-green.rz-13);
  const stop=this.destination.clone().addScaledVector(this.side,8.8);
  stop.z+=2;
  this.route=this.makeRoute(this.cartSpot,stop);
  const planarDistance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  this.durations=[Math.max(.8,planarDistance(this.origin,this.pickupSpot)/2.1),.8,
   Math.max(.9,planarDistance(this.pickupSpot,this.boardSpot)/1.95),1,.85,
   Math.max(2.4,this.route.getLength()/5.8),1.1,3.4];
  this.phaseEnds=[];
  for(const duration of this.durations)this.phaseEnds.push((this.phaseEnds.at(-1)||0)+duration);
  this.bagPosition=bag.position.clone();
  this.bagRotation=bag.rotation.clone();
  this.place(bag,this.bagSpot);bag.rotation.set(0,this.heading,0);bag.visible=true;
  golfer.stanceGround=null;
  golfer.setVisible(true);golfer.club.visible=false;golfer.animate('walk',true);this.motion='walk';
  game.ball.visible=false;game.tee.visible=false;game.shotPreview.group.visible=false;
  game.contactShadow.visible=false;game.coachActor?.setVisible(false);
  this.fade=document.getElementById('cartTripFade');
  this.fade.hidden=true;
  overlay.hidden=false;overlay.querySelector('button').focus();
 }
 makeRoute(start,stop){
  const points=Array.from({length:25},(_,i)=>{
   const t=i/24;
   return new THREE.Vector3(THREE.MathUtils.lerp(start.x,stop.x,t*t*(3-2*t)),0,THREE.MathUtils.lerp(start.z,stop.z,t));
  });
  const vertices=[],indices=[];
  // Keep pavement visible behind the parked cart and ahead of its final stop.
  const pavement=[start.clone().addScaledVector(this.direction,-10),...points,
   points.at(-1).clone().addScaledVector(this.direction,12)];
  for(const [i,point] of pavement.entries()){
   for(const width of [-.92,.92]){
    const edge=point.clone().addScaledVector(this.side,width);
    vertices.push(edge.x,this.game.world.ground(edge.x,edge.z)+.035,edge.z);
   }
   if(i){const j=2*i;indices.push(j-2,j-1,j,j-1,j+1,j);}
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  this.path=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0x9b8e78,side:THREE.DoubleSide}));
  this.game.scene.add(this.path);
  return new THREE.CatmullRomCurve3(points);
 }
 clearPath(){
  this.path.removeFromParent();this.path.geometry.dispose();this.path.material.dispose();
 }
 setStrap(amount){
  this.strap.visible=amount>0;
  this.strap.geometry.setDrawRange(0,6*Math.round(48*amount));
  this.buckle.visible=amount>=.99;
 }
 poseSeat(weight){
  for(const [bone,target] of this.seatPose)bone.quaternion.slerp(target,weight);
 }
 steerHands(weight){
  const right=this.game.golfer.palm;
  if(!weight || !right?.arm)return;
  const wheel=this.cart.userData.steering;
  const shoulder=this.game.golfer.root.worldToLocal(right.arm[1].getWorldPosition(new THREE.Vector3()));
  const side=shoulder.x>0?1:-1;
  holdWheel(right,wheel,side,weight);
  holdWheel(this.leftGrip,wheel,-side,weight);
 }
 carryBag(spot,blend){
  const {golfer,bag}=this.game;
  const offset=new THREE.Vector3(-.36,0,.03).applyAxisAngle(new THREE.Vector3(0,1,0),golfer.root.rotation.y);
  this.place(bag,spot.clone().add(offset),.32);
  bag.position.lerp(this.phaseBagPosition,1-blend);
  bag.rotation.set(0,golfer.root.rotation.y,-.12);
  golfer.root.updateMatrixWorld(true);
  reachForClub(golfer.palm,bag.localToWorld(new THREE.Vector3(0,.64,.18)),.95);
 }
 place(object,point,lift=0){
  object.position.copy(point);
  object.position.y=this.game.world.ground(point.x,point.z)+lift;
 }
 update(dt){
  this.age+=dt;
  const {game,cart,direction,side}=this;
  const {golfer,bag,camera}=game;
  const status=this.overlay.querySelector('p');
  game.world.waterClock.value+=dt;
  const last=this.durations.length-1;
  const nextPhase=this.phaseEnds.findIndex(end=>this.age<end);
  const phase=nextPhase<0?last:nextPhase;
  const u=THREE.MathUtils.clamp((this.age-(this.phaseEnds[phase-1]||0))/this.durations[phase],0,1);
  const ease=THREE.MathUtils.smoothstep(u,0,1);
  if(phase!==this.phase){
   this.phaseStartPosition=golfer.root.position.clone();
   this.phaseStartYaw=golfer.root.rotation.y;
   this.phaseBagPosition=bag.position.clone();
   this.phase=phase;
   const motion=phase===0||phase===2||phase===7?'walk':'idle';
   if(motion!==this.motion)golfer.animate(motion,true);
   this.motion=motion;
   status.textContent=['Walking off the green to the bag','Picking up the bag','Walking to the cart','Strapping the bag in','Sitting in the cart','Driving to the next hole','Unloading the bag','Walking to the tee box'][phase];
  }
  bag.userData.foldStand?.(phase===0?0:phase===1?ease:1);
  golfer.update(dt);
  if(phase===0){
   const spot=this.origin.clone().lerp(this.pickupSpot,u-Math.sin(2*Math.PI*u)*.055);
   this.place(golfer.root,spot);
   const walk=this.pickupSpot.clone().sub(this.origin);
   golfer.root.rotation.y=this.blendYaw(Math.atan2(walk.x,walk.z),THREE.MathUtils.smoothstep(u,0,.2));
  }else if(phase===1){
   this.place(golfer.root,this.pickupSpot);
   golfer.root.rotation.y=this.blendYaw(Math.atan2(side.x,side.z),ease);
   this.place(bag,this.bagSpot,.32*THREE.MathUtils.smoothstep(u,.4,1));
   bag.rotation.z=-.12*ease;
   golfer.root.updateMatrixWorld(true);
   reachForClub(golfer.palm,bag.localToWorld(new THREE.Vector3(0,.64,.18)),THREE.MathUtils.smoothstep(u,0,.45));
  }else if(phase===2){
   const spot=this.pickupSpot.clone().lerp(this.boardSpot,u-Math.sin(2*Math.PI*u)*.055);
   this.place(golfer.root,spot);
   const walk=this.boardSpot.clone().sub(this.pickupSpot);
   golfer.root.rotation.y=this.blendYaw(Math.atan2(walk.x,walk.z),THREE.MathUtils.smoothstep(u,0,.3));
   this.carryBag(spot,THREE.MathUtils.smoothstep(u,0,.3));
  }else if(phase===3){
   const t=ease;
   const rack=this.cartSpot.clone().addScaledVector(direction,-.83);
   this.place(golfer.root,this.boardSpot.clone().lerp(rack.clone().addScaledVector(side,-.72),t));
   rack.y=game.world.ground(rack.x,rack.z)+.60;
   bag.position.lerpVectors(this.phaseBagPosition,rack,t);
   const target=bag.position.clone().add(new THREE.Vector3(0,.5,0));
   golfer.root.updateMatrixWorld(true);
   reachForClub(golfer.palm,target,Math.sin(Math.PI*t)*.9);
   this.setStrap(THREE.MathUtils.smoothstep(t,.52,.98));
  }else if(phase>=6){
   const rack=cart.localToWorld(new THREE.Vector3(0,0,-.83));
   const unload=cart.localToWorld(new THREE.Vector3(-.9,0,-.7));
   if(phase===6){
    const t=ease;
    const seat=cart.localToWorld(new THREE.Vector3(-.26,.86,-.18));
    this.place(golfer.root,unload);
    golfer.root.rotation.y=cart.rotation.y;
    this.poseSeat(1-t);
    golfer.root.updateMatrixWorld(true);
    const hips=this.hips?.getWorldPosition(new THREE.Vector3())??golfer.root.position.clone().add(new THREE.Vector3(0,.92,0));
    golfer.root.position.addScaledVector(seat.sub(hips),1-t);
    this.setStrap(1-THREE.MathUtils.smoothstep(t,.15,.43));
    this.place(bag,rack.lerp(unload,THREE.MathUtils.smoothstep(t,.43,1)),.60-.12*t);
    golfer.root.updateMatrixWorld(true);
    reachForClub(golfer.palm,bag.position.clone().add(new THREE.Vector3(0,.5,0)),Math.sin(Math.PI*t));
    this.steerHands(1-THREE.MathUtils.smoothstep(t,0,.32));
   }else{
    const tee=this.destination;
    const spot=unload.clone().lerp(tee,ease);
    this.place(golfer.root,spot);
    golfer.root.rotation.y=this.blendYaw(Math.atan2(tee.x-unload.x,tee.z-unload.z),THREE.MathUtils.smoothstep(u,0,.15));
    this.carryBag(spot,THREE.MathUtils.smoothstep(u,0,.15));
   }
  }else{
   this.setStrap(1);
   const sit=(phase===4?ease:1);
   const t=phase===4?0:ease;
   const point=this.route.getPointAt(t),forward=this.route.getTangentAt(t);
   this.place(cart,point);
   cart.rotation.y=Math.atan2(forward.x,forward.z);
   const seat=cart.localToWorld(new THREE.Vector3(-.26,.86,-.18));
   const standing=this.phaseStartPosition;
   golfer.root.position.copy(phase===4?standing:cart.position);
   golfer.root.rotation.y=phase===4?this.blendYaw(cart.rotation.y,sit):cart.rotation.y;
   this.poseSeat(sit);
   golfer.root.updateMatrixWorld(true);
   const hips=this.hips?.getWorldPosition(new THREE.Vector3())??standing.clone().add(new THREE.Vector3(0,.92,0));
   golfer.root.position.addScaledVector(seat.sub(hips),sit);
   const wheel=cart.userData.steering;
   const ahead=this.route.getTangentAt(Math.min(1,t+.045));
   const steer=THREE.MathUtils.clamp(Math.atan2(forward.z*ahead.x-forward.x*ahead.z,forward.dot(ahead))*4,-.66,.66);
   wheel.rotation.z=steer*1.8;
   for(const axle of cart.userData.frontWheels)axle.rotation.y=steer;
   const traveled=this.previousCartPoint?.distanceTo(point)??0;
   if(traveled<2)for(const tire of cart.userData.rollingWheels)tire.rotateY(tire.userData.rollSign*traveled/.22);
   this.previousCartPoint=point;
   golfer.root.updateMatrixWorld(true);
   this.steerHands(sit);
   this.place(bag,cart.position.clone().addScaledVector(forward,-.83),.60);
   bag.rotation.set(0,cart.rotation.y,0);

  }
  const subject=golfer.root.position.clone().add(new THREE.Vector3(0,1,0));
  if(phase>=4&&phase<=6){
   const seat=this.cart.localToWorld(new THREE.Vector3(-.26,1.12,-.12));
   subject.lerp(seat,phase===4?ease:phase===6?1-ease:1);
  }
  // Keep the tee and road ahead in the opening view while tracking the golfer.
  const lookAhead=phase<4?.22:phase===4?.22*(1-ease):0;
  subject.lerp(this.destination,lookAhead);
  if(!this.focus)this.focus=subject.clone();
  const focus=this.focus.lerp(subject,1-Math.exp(-dt*9));
  const eye=focus.clone().addScaledVector(side,-4.2).addScaledVector(direction,-3.0);
  eye.y+=1.9+lookAhead*12;
  camera.position.lerp(eye,1-Math.exp(-dt*7));
  camera.lookAt(focus);
  if(this.age>=this.phaseEnds[last])game.finishCartTrip();
 }
 blendYaw(target,t){
  const delta=target-this.phaseStartYaw;
  return this.phaseStartYaw+Math.atan2(Math.sin(delta),Math.cos(delta))*t;
 }
 dispose(){
  for(const part of [this.strap,this.buckle]){
   part.removeFromParent();part.geometry.dispose();part.material.dispose();
  }
  this.game.bag.userData.foldStand?.(0);
  this.leftGrip?.socket.removeFromParent();
  this.overlay.hidden=true;
  this.fade.hidden=true;
  this.game.bag.position.copy(this.bagPosition);
  this.game.bag.rotation.copy(this.bagRotation);
  this.game.bag.visible=false;
  this.clearPath();
  this.game.golfer.animate('idle',true);
  this.cart.removeFromParent();
  this.cart.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});
 }
}



