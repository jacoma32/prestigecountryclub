import * as T from 'three';
export function beginGreenWalk(game){
 const actor=game.golfer,ball=game.position;
 game.ballMarked=true;game.orbit=0;
 const root=actor.root,heading=Math.atan2(game.world.holePosition.x-ball.x,game.world.holePosition.z-ball.z);
 const walk=game.greenWalk={keys:new Set(),heading,height:3.15,time:0,phase:'pickup',mode:'',contact:false};
 root.position.set(ball.x-.32*Math.sin(heading),game.world.ground(ball.x,ball.z),ball.z-.32*Math.cos(heading));
 root.rotation.y=heading;actor.shot('pick');actor.club.visible=false;
 walk.duration=Math.min(4.2,actor.actions.get('pick')?.getClip().duration||1.2);
}
export function endGreenWalk(game){
 if(!game.greenWalk)return;
 document.getElementById('slopeReading').hidden=true;
 game.greenWalk=null;game.ballMarked=false;game.ball.visible=true;game.ball.position.copy(game.position);
 game.marketMarker.visible=false;game.golfer.endAt=0;game.golfer.club.visible=true;game.placeGolfer();game.refresh();game.moveCamera(0,true);
}
export function stepGreenWalk(game,dt){
 const walk=game.greenWalk,actor=game.golfer,root=actor.root,ball=game.position;
 const {keys}=walk,held=(...codes)=>codes.some(k=>keys.has(k));
 if(walk.phase!=='walk'){
  walk.time+=dt;
  const u=walk.time/walk.duration;
  const hand=actor.palm?.socket;
  if(walk.phase==='pickup'&&u>=.43){
   walk.contact=true;if(hand)hand.getWorldPosition(game.ball.position);
   if(u>.89)game.ball.visible=false;
  }
  if(walk.phase==='pickup'&&u>=1){
   walk.phase='place';walk.time=0;actor.shot('tee');walk.duration=Math.min(4.2,actor.actions.get('tee')?.getClip().duration||1.1);
  }else if(walk.phase==='place'){
   if(hand&&u<.48){hand.getWorldPosition(game.marketMarker.position);game.marketMarker.visible=true}
   if(u>=.48){game.marketMarker.visible=true;game.marketMarker.position.set(ball.x,game.world.ground(ball.x,ball.z)+.012,ball.z)}
   if(u>=1){walk.phase='walk';actor.animate('idle',true);walk.mode='idle'}
  }
 }else{
  walk.heading+=(Number(held('ArrowLeft','KeyA'))-Number(held('ArrowRight','KeyD')))*2.55*dt;
  const travel=Number(held('ArrowUp','KeyW'))-Number(held('ArrowDown','KeyS'));
  root.rotation.y=walk.heading;root.position.x+=Math.sin(walk.heading)*travel*3.4*dt;root.position.z+=Math.cos(walk.heading)*travel*3.4*dt;
  if(!game.world.insideGreen(root.position.x,root.position.z,3)){
   root.position.copy(ball);keys.clear();game.notify('BACK AT YOUR BALL MARKER');
  }
  root.position.y=game.world.ground(root.position.x,root.position.z);
  const mode=travel?'walk':'idle';if(mode!==walk.mode){actor.animate(mode,true);walk.mode=mode}
 }
 walk.height=T.MathUtils.clamp(walk.height+dt*3*(Number(held('ShiftLeft','ShiftRight'))-Number(held('Space'))),1.55,8);
 if(walk.readSlope&&walk.phase==='walk'){
  const p=root.position;
  if(!walk.sample||Math.hypot(p.x-walk.sample.x,p.z-walk.sample.z)>.08||Math.abs(walk.heading-walk.sample.heading)>.035)showSlope(game);
 }
 actor.update(dt);actor.club.visible=false;
 const dx=Math.sin(walk.heading),dz=Math.cos(walk.heading),p=root.position;
 const target=new T.Vector3(p.x+.85*dx,p.y+1.25,p.z+.85*dz),eye=new T.Vector3(p.x-4.9*dx,p.y+walk.height,p.z-4.9*dz);
 eye.y=Math.max(eye.y,game.world.ground(eye.x,eye.z)+.8);
 const ease=1-Math.exp(-dt*9);game.camera.position.lerp(eye,ease);game.cameraTarget.lerp(target,ease);game.camera.lookAt(game.cameraTarget);
}

export function greenAction(game,action){
 const walk=game.greenWalk;if(!walk)return;
 if(action==='read'){
  walk.readSlope=true;
  if(walk.phase==='walk')showSlope(game);
  else {const out=document.getElementById('slopeReading');out.hidden=false;out.textContent='Reading slope after marker placement…'}
  return;
 }
 if(walk.phase!=='walk')return;
 const root=game.golfer.root,ball=game.position;
 if(action==='return'){
  root.position.set(ball.x,game.world.ground(ball.x,ball.z),ball.z);walk.keys.clear();return;
 }
}
function showSlope(game){
 const walk=game.greenWalk,root=game.golfer.root,out=document.getElementById('slopeReading');
 out.hidden=false;walk.sample={x:root.position.x,z:root.position.z,heading:walk.heading};
 const {x,z}=root.position,height=(x,z)=>game.world.groundHeight(x,z);
 const dx=height(x-.5,z)-height(x+.5,z),dz=height(x,z-.5)-height(x,z+.5);
 const grade=Math.hypot(dx,dz)*100;
 if(grade<.15){out.textContent='Slope at your feet · Almost level ('+grade.toFixed(1)+'%)';return}
 const direction=['ahead','ahead and right','right','back and right','behind you','back and left','left','ahead and left'];
 // With +Z forward the camera's right vector points toward -X.
 const turn=Math.round((walk.heading-Math.atan2(dx,dz))/(Math.PI/4));
 const sector=((turn%8)+8)%8;
 out.textContent='Slope at your feet · '+grade.toFixed(1)+'% downhill '+direction[sector];
}
