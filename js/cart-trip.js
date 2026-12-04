import {reachForClub} from './club-grip.js?v=curl2';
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
 box(.065,.49,.065,-.26,.88,.40,0x343936);
 box(1.24,.09,1.79,0,1.65,.17,0xeee3c8);
 box(1.12,.14,.50,0,.76,-.18,0xbba989);
 box(1.12,.39,.10,0,.93,-.46,0xbba989);
 box(.86,.10,.52,0,.62,-.77,0x232825);
 box(1.18,.24,.55,0,.64,.67,0x244638);
 const steering=new THREE.Group();
 steering.position.set(-.26,1.09,.38);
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

export class CartTrip {
 constructor(game,next,overlay,nextIndex){
  Object.assign(this,{game,next,overlay,nextIndex,age:0});
  const {golfer,world,scene,bag}=game;
  this.cart=buildCart();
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
   return start.clone().addScaledVector(this.direction,length*t).addScaledVector(this.side,Math.sin(Math.PI*t)*2.3);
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
  const {golfer}=this.game;
  for(const [bone,rest] of golfer.basePose||[]){
   const name=bone.name.toLowerCase();
   let bend=0;
   if(/upleg|thigh/.test(name))bend=-1.42;
   else if(/leftleg|rightleg|calf|shin/.test(name))bend=1.55;
   else if(/forearm/.test(name))bend=.65;
   else if(/leftarm|rightarm|upperarm/.test(name))bend=-.7;
   else if(/spine/.test(name))bend=.09;
   const target=rest.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),bend));
   bone.quaternion.slerp(target,weight);
  }
 }
 carryBag(spot){
  const {golfer,bag}=this.game;
  const offset=new THREE.Vector3(-.36,0,.03).applyAxisAngle(new THREE.Vector3(0,1,0),golfer.root.rotation.y);
  this.place(bag,spot.clone().add(offset),.32);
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
   this.phase=phase;
   golfer.animate(phase===0||phase===2||phase===8?'walk':'idle',true);
   status.textContent=['Walking to the bag','Picking up the bag','Walking to the cart','Strapping the bag in','Sitting in the cart','Driving to the next hole','Arriving at the next tee','Unloading the bag','Walking to the tee box'][phase];
  }
  golfer.update(dt);
  if(phase===0){
   const spot=this.origin.clone().lerp(this.bagSpot,Math.min(1,age/.8)).addScaledVector(side,-.38*age/.8);
   this.place(golfer.root,spot);
   golfer.root.rotation.y=Math.atan2(side.x,side.z);
  }else if(phase===1){
   const lift=THREE.MathUtils.smoothstep(age,.8,1.3);
   this.place(bag,this.bagSpot,.48*lift);
   bag.rotation.z=-.23*lift;
  }else if(phase===2){
   const spot=this.bagSpot.clone().addScaledVector(side,-.38).lerp(this.boardSpot,(age-1.3)/2.7);
   this.place(golfer.root,spot);
   const walk=this.boardSpot.clone().sub(this.bagSpot);
   golfer.root.rotation.y=Math.atan2(walk.x,walk.z);
   this.carryBag(spot);
  }else if(phase===3){
   const t=THREE.MathUtils.smoothstep(age,4.0,4.95);
   const rack=this.cartSpot.clone().addScaledVector(direction,-.83);
   this.place(golfer.root,this.boardSpot.clone().lerp(rack.clone().addScaledVector(side,-.72),t));
   const bagStart=this.boardSpot.clone().addScaledVector(side,.42);
   this.place(bag,bagStart.lerp(rack,t),.48+.12*t);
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
   }else{
    const tee=game.world.teePosition;
    const spot=unload.lerp(tee,THREE.MathUtils.smoothstep(age,9.9,12.1));
    this.place(golfer.root,spot);
    golfer.root.rotation.y=Math.atan2(tee.x-unload.x,tee.z-unload.z);
    this.carryBag(spot);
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
   const t=phase===6?THREE.MathUtils.smoothstep(age,7.1,8.85):THREE.MathUtils.smoothstep(age,5.6,7.1);
   const point=this.route.getPointAt(t),forward=this.route.getTangentAt(t);
   this.place(cart,point);
   cart.rotation.y=Math.atan2(forward.x,forward.z);
   const seat=cart.localToWorld(new THREE.Vector3(-.26,.86,-.18));
   const standing=this.cartSpot.clone().addScaledVector(side,-.85).addScaledVector(direction,-.45);standing.y=game.world.ground(standing.x,standing.z);
   golfer.root.position.copy(standing);
   golfer.root.rotation.y=cart.rotation.y;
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
   reachForClub(golfer.palm,wheel.localToWorld(new THREE.Vector3(.13,.06,0)),sit);
   this.place(bag,cart.position.clone().addScaledVector(forward,-.83),.60);
   bag.rotation.set(0,cart.rotation.y,0);
   if(phase===6&&age-dt<7.1)camera.position.copy(point).addScaledVector(side,-4.2).add(new THREE.Vector3(0,2.4,0));
  }
  const focus=(phase>=4&&phase<=7?cart.position:golfer.root.position).clone().add(new THREE.Vector3(0,.86,0));
  const eye=focus.clone().addScaledVector(side,-4.2).addScaledVector(direction,-3.0);
  eye.y+=1.9;
  camera.position.lerp(eye,1-Math.exp(-dt*7));
  camera.lookAt(focus);
  if(age>=12.1)game.finishCartTrip();
 }
 dispose(){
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
