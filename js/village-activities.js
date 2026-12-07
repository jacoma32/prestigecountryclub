import * as T from 'three';
import {World} from './world.js?v=rangecrew1';
import {buildCart,holdWheel} from './cart-trip.js?v=cartshop1';

export function payout(total,count){return Math.floor((total+count)/10)-Math.floor(total/10)}
function pickerRig(){
 const cart=buildCart('utility',0x496145),steel=new T.MeshStandardMaterial({color:0x8d9891,metalness:.56,roughness:.42}),rubber=new T.MeshStandardMaterial({color:0x303733,roughness:.86});
 function bar(x,y,z,w,h,d){const m=new T.Mesh(new T.BoxGeometry(w,h,d),steel);m.position.set(x,y,z);cart.add(m);return m}
 // Front gang picker: three rows of spaced rubber discs feed wire baskets.
 const discs=new T.InstancedMesh(new T.CylinderGeometry(.22,.22,.05,24),rubber,39);
 const rail=new T.Object3D(),rollers=[];cart.add(discs);
 for(let gang=-1;gang<=1;gang++){
  const cx=gang*1.3,z=gang===0?2.02:1.86;
  bar(cx,.36,1.40,1.25,.065,.06);bar(cx,.46,1.57,.07,.07,.52);
  for(const side of [-1,1])bar(cx+side*.59,.36,z,.05,.35,.06);
  for(let i=-6;i<=6;i++){
   rail.position.set(cx+i*.095,.225,z);rail.rotation.z=Math.PI/2;rail.updateMatrix();discs.setMatrixAt((gang+1)*13+i+6,rail.matrix);
  }
  for(let i=-5;i<=5;i++)bar(cx+i*.11,.32,z-.23,.016,.24,.016);
  for(let i=0;i<3;i++)bar(cx,.22+i*.095,z-.24,1.18,.015,.018);
  const hub=new T.Group();hub.position.set(cx,.225,z);cart.add(hub);
  for(const side of [-1,1]){
   const end=new T.Mesh(new T.CylinderGeometry(.164,.164,.025,16),steel);
   end.rotation.z=Math.PI/2;end.position.x=side*.63;hub.add(end);
   const spoke=new T.Mesh(new T.BoxGeometry(.03,.24,.024),rubber);spoke.position.x=side*.65;hub.add(spoke);
  }
  rollers.push(hub);
 }
 for(const x of [-.57,.57]){
  bar(x,1.3,.15,.025,.028,1.43);
  for(let i=0;i<8;i++)bar(x,1.21,-.55+i*.18,.014,.82,.014);
 }
 for(let i=-4;i<=4;i++)bar(i*.128,1.22,.79,.012,.79,.013);
 for(let i=0;i<4;i++)bar(0,.87+i*.21,.79,1.13,.012,.013);
 bar(0,.4,1.2,2.84,.08,.08);
 cart.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return {cart,rollers};
}

export function setupRangePicker(renderer,town,save,refresh,restore){
 const $=id=>document.getElementById(id),dialog=$('activityDialog'),view=$('pickerView'),keys=new Set();
 const camera=new T.PerspectiveCamera(54,1,.08,1100),follow=new T.Vector3(),target=new T.Vector3(),tmp=new T.Vector3(),axis=new T.Vector3(1,0,0),bend=new T.Quaternion(),ballPose=new T.Object3D();
 const dirs={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
 let scene,world,cart,rollers,light,field,parent,actorParent,heading,speed,steer,shift,collected,saved,busy,error,closing,width,height;
 const balls=[],joints=[];
 function build(){
  scene=new T.Scene();world=new World(scene,'range');
  scene.add(new T.HemisphereLight(0xc3e8ff,0x55513e,1.4));
  light=new T.DirectionalLight(0xffe7c7,2.2);light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:125});light.shadow.camera.updateProjectionMatrix();light.shadow.mapSize.setScalar(town.touch?512:1024);light.shadow.bias=-.0002;scene.add(light,light.target);
  ({cart,rollers}=pickerRig());scene.add(cart);
  field=new T.InstancedMesh(new T.SphereGeometry(.088,12,8),new T.MeshStandardMaterial({color:0xfffcdb,roughness:.43}),240);field.frustumCulled=false;field.castShadow=true;scene.add(field);
 }
 function scatter(i,initial){
  const near=initial&&i<12;
  let x,z;
  do{x=near?3+Math.random()*6:(Math.random()-.5)*42;z=near?43+Math.random()*13:58-Math.random()*155}
  while(!near&&(Math.hypot(x-cart.position.x,z-cart.position.z)<8||world.rangePosts.some(post=>Math.hypot(x-post.x,z-post.z)<2.5)));
  balls[i]??=new T.Vector3();balls[i].set(x,world.ground(x,z)+.088,z);ballPose.position.copy(balls[i]);ballPose.updateMatrix();field.setMatrixAt(i,ballPose.matrix);
 }
 function status(){
  const n=save.state.wallet?.activities?.balls||0;
  $('pickerStats').textContent=collected+' balls this shift · '+n%10+'/10 toward next coin';
  $('activityNote').textContent=error?'Could not save. Your pickup is ready to retry.':closing?'Saving your shift…':'';
  $('pickerRetry').hidden=!error;
 }
 async function flush(){
  if(busy||error)return;
  busy=true;
  try{
   while(saved<collected){
    const count=collected;
    await save.update(s=>{
     const w=s.wallet??={credits:0,owned:[],equipped:{},rounds:{}},a=w.activities??={},ledger=a.pickerShifts??={};
     const delta=count-(ledger[shift]||0);if(delta<=0)return;
     const total=a.balls||0;w.credits+=payout(total,delta);a.balls=total+delta;ledger[shift]=count;
    });
    saved=count;refresh();
   }
  }catch{error=true;closing=false}
  finally{busy=false;status();if(closing&&!error)dialog.close()}
 }
 function end(){closing=true;keys.clear();error=false;status();flush()}
 $('activityExit').onclick=end;dialog.oncancel=e=>{e.preventDefault();end()};$('pickerRetry').onclick=()=>{error=false;flush()};
 dialog.onclose=()=>{keys.clear();actorParent.add(town.actor.root);if(town.snack)town.snack.visible=true;town.motion='';town.snap=true;town.keys.clear();parent.append(renderer.domElement);restore()};
 dialog.addEventListener('keydown',e=>{if(dirs[e.code]){e.preventDefault();keys.add(dirs[e.code])}});
 window.addEventListener('keyup',e=>keys.delete(dirs[e.code]));window.addEventListener('blur',()=>keys.clear());
 for(const b of dialog.querySelectorAll('[data-drive]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.drive)};
  b.onlostpointercapture=()=>keys.delete(b.dataset.drive);
 }
 function open(){
  if(dialog.open||busy)return;if(!scene)build();
  shift=crypto.randomUUID();collected=saved=speed=steer=width=height=0;closing=error=false;heading=Math.PI;
  cart.position.set(6,world.ground(6,59),59);cart.rotation.y=heading;
  for(let i=0;i<field.count;i++)scatter(i,true);field.instanceMatrix.needsUpdate=true;
  parent=renderer.domElement.parentElement;actorParent=town.actor.root.parent;
  scene.add(town.actor.root);if(town.snack)town.snack.visible=false;town.actor.animate('idle',true);joints.length=0;
  for(const [bone,rest] of town.actor.basePose){
   const n=bone.name.toLowerCase(),angle=/upleg|thigh/.test(n)?-1.42:/leftleg|rightleg|calf|shin/.test(n)?1.55:/leftarm|rightarm/.test(n)?-.7:0;
   if(angle)joints.push([bone,rest.clone().multiply(bend.setFromAxisAngle(axis,angle))]);
  }
  view.append(renderer.domElement);dialog.showModal();view.focus();town.keys.clear();keys.clear();status();
  camera.position.set(6,4.1,65.3);follow.copy(camera.position);
 }
 function step(dt){
  if(!dialog.open)return false;
  if(width!==view.clientWidth||height!==view.clientHeight){width=view.clientWidth;height=view.clientHeight;renderer.setSize(width,height);camera.aspect=width/Math.max(height,1);camera.updateProjectionMatrix()}
  const gas=Number(keys.has('up'))-Number(keys.has('down')),turn=Number(keys.has('left'))-Number(keys.has('right'));
  const goal=closing||error?0:gas*(gas>0?10:4);
  speed=T.MathUtils.damp(speed,goal,gas?(Math.sign(speed)!==gas?5:1.65):1.12,dt);
  steer=T.MathUtils.damp(steer,turn,7,dt);heading+=steer*1.45*Math.min(1,Math.abs(speed)/2)*Math.sign(speed)*dt;
  const sn=Math.sin(heading),cs=Math.cos(heading),p=cart.position,x=p.x+sn*speed*dt,z=p.z+cs*speed*dt;
  if(Math.abs(x)<=23&&z>=-100&&z<=60&&!world.rangePosts.some(post=>Math.hypot(x-post.x,z-post.z)<2.25))p.set(x,world.ground(x,z),z);
  else speed=0;
  cart.rotation.y=heading;
  for(const tire of cart.userData.rollingWheels)tire.rotateY(tire.userData.rollSign*speed*dt/.221);
  for(const axle of cart.userData.frontWheels)axle.rotation.y=steer*.32;
  cart.userData.steering.rotation.z=-steer*.55;for(const hub of rollers)hub.rotation.x+=speed*dt/.225;
  const actor=town.actor;actor.update(dt);actor.club.visible=false;actor.root.rotation.y=heading;actor.root.position.copy(p);
  for(const [bone,pose] of joints)bone.quaternion.copy(pose);
  if(town.hips){cart.localToWorld(tmp.set(-.26,.86,-.18));actor.root.position.add(tmp.sub(town.hips.getWorldPosition(target)))}
  if(actor.palm?.arm){const side=actor.root.worldToLocal(actor.palm.arm[1].getWorldPosition(tmp)).x>0?1:-1;holdWheel(actor.palm,cart.userData.steering,side,1);holdWheel(town.leftGrip,cart.userData.steering,-side,1)}
  let gained=0;
  if(!closing&&!error)balls.forEach((b,i)=>{
   const dx=b.x-p.x,dz=b.z-p.z,lateral=dx*cs-dz*sn,forward=dx*sn+dz*cs;
   if(Math.abs(lateral)<=1.95&&Math.abs(forward-(Math.abs(lateral)<.65?2.02:1.86))<.36){gained++;scatter(i,false)}
  });
  if(gained){collected+=gained;field.instanceMatrix.needsUpdate=true;status();flush()}
  follow.lerp(tmp.set(p.x-sn*6.5,p.y+3.75,p.z-cs*6.5),1-Math.exp(-dt*5));
  camera.position.copy(follow);camera.lookAt(p.x+sn*2,p.y+.75,p.z+cs*2);
  light.position.set(p.x-24,p.y+40,p.z+17);light.target.position.copy(p);
  renderer.render(scene,camera);return true;
 }
 return {open,step};
}
