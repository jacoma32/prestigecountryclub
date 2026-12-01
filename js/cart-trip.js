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
 constructor(game,next,overlay){
  Object.assign(this,{game,next,overlay,age:0});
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
  this.bagPosition=bag.position.clone();
  this.bagRotation=bag.rotation.clone();
  this.place(bag,this.bagSpot);bag.rotation.set(0,this.heading,0);bag.visible=true;
  golfer.stanceGround=null;
  golfer.setVisible(true);golfer.club.visible=false;golfer.animate('walk',true);
  game.ball.visible=false;game.tee.visible=false;game.shotPreview.group.visible=false;
  game.contactShadow.visible=false;game.coachActor?.setVisible(false);
  overlay.hidden=false;overlay.querySelector('button').focus();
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
  const phase=age<.8?0:age<1.3?1:age<2.65?2:3;
  if(phase!==this.phase){
   this.phase=phase;
   golfer.animate(phase===0||phase===2?'walk':'idle',true);
   status.textContent=['Walking to the bag','Picking up the bag','Walking to the cart','Driving to the next tee'][phase];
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
  }else{
   const t=age-2.65;
   this.place(cart,this.cartSpot.clone().addScaledVector(direction,Math.min(13,t*t*5.8)));
   const seat=cart.position.clone().addScaledVector(side,-.24);
   golfer.root.position.copy(seat);golfer.root.position.y+=.57;
   golfer.root.rotation.y=heading;
   this.place(bag,cart.position.clone().addScaledVector(direction,-.83),.57);
   bag.rotation.z=0;
  }
  const focus=(phase===3?cart.position:golfer.root.position).clone().add(new THREE.Vector3(0,.86,0));
  const eye=focus.clone().addScaledVector(side,-4.2).addScaledVector(direction,-3.0);
  eye.y+=1.9;
  camera.position.lerp(eye,1-Math.exp(-dt*7));
  camera.lookAt(focus);
  if(age>=4.2)game.finishCartTrip();
 }
 dispose(){
  this.overlay.hidden=true;
  this.game.bag.position.copy(this.bagPosition);
  this.game.bag.rotation.copy(this.bagRotation);
  this.game.bag.visible=false;
  this.cart.removeFromParent();
  this.cart.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});
 }
}
