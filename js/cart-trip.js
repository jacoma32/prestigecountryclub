import {reachForClub} from './club-grip.js?v=curl2';
import * as THREE from 'three';

function buildCart(){
 const cart=new THREE.Group();
 const box=(w,h,d,x,y,z,color)=>{
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color}));
  mesh.position.set(x,y,z);cart.add(mesh);return mesh;
 };
 box(1.28,.28,2.05,0,.43,0,0x244638);
 box(1.24,.09,1.79,0,1.65,.17,0xeee3c8);
 box(1.12,.14,.50,0,.76,-.18,0xbba989);
 box(1.12,.39,.10,0,.93,-.42,0xbba989);
 box(.86,.10,.52,0,.62,-.77,0x232825);
 for(const x of [-.56,.56]){
  for(const z of [-.62,.81])box(.045,1.14,.045,x,1.1,z,0x333a37);
  for(const z of [-.68,.68]){
   const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.16,16),new THREE.MeshStandardMaterial({color:0x181b19}));
   wheel.rotation.z=Math.PI/2;wheel.position.set(x*1.13,.22,z);cart.add(wheel);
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
  const direction=world.teePosition.clone().sub(world.holePosition);
  direction.y=0;direction.normalize();
  this.direction=direction;
  this.side=new THREE.Vector3(direction.z,0,-direction.x);
  this.bagSpot=this.origin.clone().addScaledVector(this.side,1.3);
  this.cartSpot=this.bagSpot.clone().addScaledVector(direction,3.5);
  this.boardSpot=this.cartSpot.clone().addScaledVector(this.side,-.7);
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
  overlay.hidden=false;overlay.querySelector('button').focus();
 }
 makeRoute(start,length){
  const points=Array.from({length:25},(_,i)=>{
   const t=i/24;
   return start.clone().addScaledVector(this.direction,length*t).addScaledVector(this.side,Math.sin(Math.PI*t)*1.5);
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
 place(object,point,lift=0){
  object.position.copy(point);
  object.position.y=this.game.world.ground(point.x,point.z)+lift;
 }
 update(dt){
  this.age+=dt;
  const {game,cart,age,heading,direction,side}=this;
  const {golfer,bag,camera}=game;
  const status=this.overlay.querySelector('p');
  game.world.waterClock.value+=dt;
  const phase=age<.8?0:age<1.3?1:age<2.65?2:age<3.6?3:age<4.25?4:age<5.7?5:6;
  if(phase!==this.phase){
   this.phase=phase;
   golfer.animate(phase===0||phase===2?'walk':'idle',true);
   status.textContent=['Walking to the bag','Picking up the bag','Walking to the cart','Strapping the bag in','Sitting in the cart','Driving to the next hole','Arriving at the next tee'][phase];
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
   const spot=this.bagSpot.clone().addScaledVector(side,-.38).lerp(this.boardSpot,(age-1.3)/1.35);
   this.place(golfer.root,spot);golfer.root.rotation.y=heading;
   this.place(bag,spot.clone().addScaledVector(side,.42),.48);
  }else if(phase===3){
   const t=THREE.MathUtils.smoothstep(age,2.65,3.6);
   const rack=this.cartSpot.clone().addScaledVector(direction,-.83);
   this.place(golfer.root,this.boardSpot.clone().lerp(rack.clone().addScaledVector(side,-.72),t));
   const bagStart=this.boardSpot.clone().addScaledVector(side,.42);
   this.place(bag,bagStart.lerp(rack,t),.48+.12*t);
   const target=bag.position.clone().add(new THREE.Vector3(0,.5,0));
   golfer.root.updateMatrixWorld(true);
   reachForClub(golfer.palm,target,Math.sin(Math.PI*t)*.9);
   this.strap.visible=t>.72;
  }else{
   const sit=THREE.MathUtils.smoothstep(age,3.6,4.25);
   if(phase===6&&!this.arriving){
    this.arriving=true;
    this.clearPath();
    game.world.create(game.course,this.nextIndex);
    game.ball.visible=false;game.tee.visible=false;
    const exit=game.world.teePosition.clone().addScaledVector(side,2.8);
    const start=exit.clone().addScaledVector(direction,-12);
    this.route=this.makeRoute(start,12);
   }
   const t=phase===6?THREE.MathUtils.smoothstep(age,5.7,7.45):THREE.MathUtils.smoothstep(age,4.25,5.7);
   const point=this.route.getPointAt(t),forward=this.route.getTangentAt(t);
   this.place(cart,point);
   cart.rotation.y=Math.atan2(forward.x,forward.z);
   const seat=cart.position.clone().addScaledVector(side,-.24).addScaledVector(direction,-.18);
   seat.y=cart.position.y-.12;
   const standing=this.boardSpot.clone();standing.y=game.world.ground(standing.x,standing.z);
   if(sit===1)golfer.root.position.copy(seat);
   else golfer.root.position.copy(standing).lerp(seat,sit);
   golfer.root.rotation.y=cart.rotation.y;
   this.poseSeat(sit);
   this.place(bag,cart.position.clone().addScaledVector(forward,-.83),.60);
   bag.rotation.set(0,cart.rotation.y,0);
   if(phase===6&&age-dt<5.7)camera.position.copy(point).addScaledVector(side,-4.2).add(new THREE.Vector3(0,2.4,0));
  }
  const focus=(phase>=4?cart.position:golfer.root.position).clone().add(new THREE.Vector3(0,.86,0));
  const eye=focus.clone().addScaledVector(side,-4.2).addScaledVector(direction,-3.0);
  eye.y+=1.9;
  camera.position.lerp(eye,1-Math.exp(-dt*7));
  camera.lookAt(focus);
  if(age>=7.45)game.finishCartTrip();
 }
 dispose(){
  this.overlay.hidden=true;
  this.game.bag.position.copy(this.bagPosition);
  this.game.bag.rotation.copy(this.bagRotation);
  this.game.bag.visible=false;
  this.clearPath();
  this.game.golfer.animate('idle',true);
  this.cart.removeFromParent();
  this.cart.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});
 }
}
