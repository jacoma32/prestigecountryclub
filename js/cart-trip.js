import {fitPalm,reachForClub} from './club-grip.js?v=curl2';
import * as THREE from 'three';

function buildCart(){
 const cart=new THREE.Group();
 const box=(w,h,d,x,y,z,color)=>{
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color}));
  mesh.position.set(x,y,z);cart.add(mesh);return mesh;
 };
 box(1.28,.28,2.05,0,.43,0,0x244638);
 box(1.18,.08,1.2,0,.34,.36,0x252c29);
 box(1.22,.16,.17,0,.48,1.04,0x333a37);
 for(const x of [-.44,.44])box(.19,.10,.035,x,.62,1.04,0xffeed0);
 box(.065,.49,.065,-.26,.89,.25,0x343936);
 box(1.24,.09,1.79,0,1.65,.17,0xeee3c8);
 box(1.12,.14,.50,0,.76,-.18,0xbba989);
 box(1.12,.39,.10,0,.93,-.46,0xbba989);
 box(.86,.10,.52,0,.62,-.77,0x232825);
 box(1.18,.24,.55,0,.64,.67,0x244638);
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
   const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.16,16),new THREE.MeshStandardMaterial({color:0x181b19}));
   wheel.rotation.z=Math.PI/2;axle.add(wheel);
   (cart.userData.rollingWheels??=[]).push(wheel);
  }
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

function holdWheel(grip,wheel,side,weight){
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
  this.cart=buildCart();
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
  this.bagSpot=this.origin.clone().addScaledVector(this.side,1.3);
  const greenEdge=world.green.x+side*(world.green.rx*1.2+4);
  const fairwayEdge=world.fairwayX(world.holePosition.z)+side*(world.station(world.holePosition.z,2)+5);
  const edge=side*Math.max(side*greenEdge,side*fairwayEdge);
  this.cartSpot=new THREE.Vector3(edge,0,world.holePosition.z-4);
  this.boardSpot=this.cartSpot.clone().addScaledVector(this.side,-.85);
  this.heading=Math.atan2(direction.x,direction.z);
  this.cart.rotation.y=this.heading;
  this.place(this.cart,this.cartSpot);
  scene.add(this.cart);
  this.strap=new THREE.Mesh(new THREE.BoxGeometry(.38,.055,.045),new THREE.MeshStandardMaterial({color:0x242423}));
  this.strap.position.set(0,1.07,-.94);this.strap.visible=false;this.cart.add(this.strap);
  this.route=this.makeRoute(this.cartSpot,16);
  this.bagPosition=bag.position.clone();
  this.bagRotation=bag.rotation.clone();
  this.place(bag,this.bagSpot);bag.rotation.set(0,this.heading,0);bag.visible=true;
  golfer.stanceGround=null;
  golfer.setVisible(true);golfer.club.visible=false;golfer.animate('walk',true);
  game.ball.visible=false;game.tee.visible=false;game.shotPreview.group.visible=false;
  game.contactShadow.visible=false;game.coachActor?.setVisible(false);
  this.fade=document.getElementById('cartTripFade');
  this.fade.hidden=false;
  overlay.hidden=false;overlay.querySelector('button').focus();
 }
 makeRoute(start,length){
  const points=Array.from({length:25},(_,i)=>{
   const t=i/24;
   return start.clone().addScaledVector(this.direction,length*t).addScaledVector(this.side,(1-Math.cos(2*Math.PI*t))*1.15);
  });
  const vertices=[],indices=[];
  for(const [i,point] of points.entries()){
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
  const {game,cart,age,heading,direction,side}=this;
  const {golfer,bag,camera}=game;
  const status=this.overlay.querySelector('p');
  this.fade.style.opacity=String(Math.max(0,1-Math.abs(age-7.1)/.26));
  game.world.waterClock.value+=dt;
  const phase=age<.8?0:age<1.3?1:age<4.0?2:age<4.95?3:age<5.6?4:age<7.1?5:age<8.85?6:age<9.9?7:8;
  if(phase!==this.phase){
   this.phaseStartPosition=golfer.root.position.clone();
   this.phaseStartYaw=golfer.root.rotation.y;
   this.phaseBagPosition=bag.position.clone();
   this.phase=phase;
   const motion=phase===0||phase===2||phase===8?'walk':'idle';
   if(motion!==this.motion)golfer.animate(motion,true);
   this.motion=motion;
   status.textContent=['Walking to the bag','Picking up the bag','Walking to the cart','Strapping the bag in','Sitting in the cart','Driving to the next hole','Arriving at the next tee','Unloading the bag','Walking to the tee box'][phase];
  }
  golfer.update(dt);
  if(phase===0){
   const spot=this.origin.clone().lerp(this.bagSpot,Math.min(1,age/.8)).addScaledVector(side,-.38*age/.8);
   this.place(golfer.root,spot);
   golfer.root.rotation.y=this.blendYaw(Math.atan2(side.x,side.z),THREE.MathUtils.smoothstep(age,0,.3));
  }else if(phase===1){
   const lift=THREE.MathUtils.smoothstep(age,.8,1.3);
   this.place(bag,this.bagSpot,.48*lift);
   bag.rotation.z=-.23*lift;
  }else if(phase===2){
   const spot=this.bagSpot.clone().addScaledVector(side,-.38).lerp(this.boardSpot,(age-1.3)/2.7);
   this.place(golfer.root,spot);
   const walk=this.boardSpot.clone().sub(this.bagSpot);
   golfer.root.rotation.y=this.blendYaw(Math.atan2(walk.x,walk.z),THREE.MathUtils.smoothstep(age,1.3,1.64));
   this.carryBag(spot,THREE.MathUtils.smoothstep(age,1.3,1.65));
  }else if(phase===3){
   const t=THREE.MathUtils.smoothstep(age,4.0,4.95);
   const rack=this.cartSpot.clone().addScaledVector(direction,-.83);
   this.place(golfer.root,this.boardSpot.clone().lerp(rack.clone().addScaledVector(side,-.72),t));
   rack.y=game.world.ground(rack.x,rack.z)+.60;
   bag.position.lerpVectors(this.phaseBagPosition,rack,t);
   const target=bag.position.clone().add(new THREE.Vector3(0,.5,0));
   golfer.root.updateMatrixWorld(true);
   reachForClub(golfer.palm,target,Math.sin(Math.PI*t)*.9);
   this.strap.visible=t>.72;
  }else if(phase>=7){
   const rack=cart.localToWorld(new THREE.Vector3(0,0,-.83));
   const unload=cart.localToWorld(new THREE.Vector3(-.9,0,-.7));
   if(phase===7){
    const t=THREE.MathUtils.smoothstep(age,8.85,9.9);
    const seat=cart.localToWorld(new THREE.Vector3(-.26,.86,-.18));
    this.place(golfer.root,unload);
    golfer.root.rotation.y=cart.rotation.y;
    this.poseSeat(1-t);
    golfer.root.updateMatrixWorld(true);
    const hips=this.hips?.getWorldPosition(new THREE.Vector3())??golfer.root.position.clone().add(new THREE.Vector3(0,.92,0));
    golfer.root.position.addScaledVector(seat.sub(hips),1-t);
    this.strap.visible=t<.45;
    this.place(bag,rack.lerp(unload,THREE.MathUtils.smoothstep(t,.43,1)),.60-.12*t);
    golfer.root.updateMatrixWorld(true);
    reachForClub(golfer.palm,bag.position.clone().add(new THREE.Vector3(0,.5,0)),Math.sin(Math.PI*t));
    this.steerHands(1-THREE.MathUtils.smoothstep(t,0,.32));
   }else{
    const tee=game.world.teePosition;
    const spot=unload.clone().lerp(tee,THREE.MathUtils.smoothstep(age,9.9,12.1));
    this.place(golfer.root,spot);
    golfer.root.rotation.y=this.blendYaw(Math.atan2(tee.x-unload.x,tee.z-unload.z),THREE.MathUtils.smoothstep(age,9.9,10.28));
    this.carryBag(spot,THREE.MathUtils.smoothstep(age,9.9,10.25));
   }
  }else{
   const sit=THREE.MathUtils.smoothstep(age,4.95,5.6);
   if(phase===6&&!this.arriving){
    this.arriving=true;
    this.clearPath();
    game.world.create(game.course,this.nextIndex);
    game.ball.visible=false;game.tee.visible=false;
    const tee=game.world.teePosition;
    const exit=new THREE.Vector3(tee.x+side.x*(Math.max(9,game.world.station(tee.z,2))+4),0,tee.z+3);
    const start=exit.clone().addScaledVector(direction,-12);
    this.route=this.makeRoute(start,12);
   }
   const u=THREE.MathUtils.clamp(phase===6?(age-7.1)/1.75:(age-5.6)/1.5,0,1);
   // Match speed across the hidden course change. Brake only at the new tee.
   const slope=9*(phase===6?1.75:1.5)/this.route.getLength();
   const t=u*u*(3-2*u)+(phase===6?slope*u*(1-u)*(1-u):-slope*u*u*(1-u));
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
   if(traveled<2)for(const tire of cart.userData.rollingWheels)tire.rotateY(traveled/.22);
   this.previousCartPoint=point;
   golfer.root.updateMatrixWorld(true);
   this.steerHands(sit);
   this.place(bag,cart.position.clone().addScaledVector(forward,-.83),.60);
   bag.rotation.set(0,cart.rotation.y,0);

  }
  const subject=golfer.root.position.clone().add(new THREE.Vector3(0,1,0));
  if(phase>=4&&phase<=7){
   const seat=this.cart.localToWorld(new THREE.Vector3(-.26,1.12,-.12));
   subject.lerp(seat,phase===4?THREE.MathUtils.smoothstep(age,4.95,5.6):phase===7?1-THREE.MathUtils.smoothstep(age,8.85,9.9):1);
  }
  const cut=phase===6&&age-dt<7.1;
  if(!this.focus||cut)this.focus=subject.clone();
  const focus=this.focus.lerp(subject,1-Math.exp(-dt*9));
  const eye=focus.clone().addScaledVector(side,-4.2).addScaledVector(direction,-3.0);
  eye.y+=1.9;
  camera.position.lerp(eye,cut?1:1-Math.exp(-dt*7));
  camera.lookAt(focus);
  if(age>=12.1)game.finishCartTrip();
 }
 blendYaw(target,t){
  const delta=target-this.phaseStartYaw;
  return this.phaseStartYaw+Math.atan2(Math.sin(delta),Math.cos(delta))*t;
 }
 dispose(){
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

