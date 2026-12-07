import * as T from 'three';
import {dressMini,miniHoles} from './mini-links.js?v=lanepieces1';

// Build the next putting lane beyond the current cup so the walk has a visible destination.
export class MiniWalk {
 constructor(game,next,index){
  this.game=game;this.next=next;this.time=0;
  const {world,golfer,ball}=game,pin=world.holePosition;
  this.start=golfer.root.position.clone();
  this.pick=new T.Vector3(pin.x,.065,pin.z+.38);
  this.tee=new T.Vector3(pin.x,.065,pin.z-7);
  this.walkTime=Math.max(.24,this.start.distanceTo(this.pick)/3.7);
  this.reach=Math.min(2.6,Math.max(.95,golfer.actions.get('pick')?.getClip().duration||1.6));
  this.hand=[...golfer.basePose.keys()].find(b=>/LeftHandMiddle1$/.test(b.name))||golfer.palm?.socket;
  this.preview=new T.Group();this.preview.position.set(this.tee.x,0,this.tee.z-70);world.root.add(this.preview);
  const hole=miniHoles[index],lane={hole,holeIndex:index,length:hole.route.at(-1)[0],mat:c=>world.mat(c),mesh:(g,m)=>{const mesh=new T.Mesh(g,m);this.preview.add(mesh);return mesh}};
  dressMini(lane);
  const path=new T.Mesh(new T.BoxGeometry(1.45,.04,7),world.mat(0xc4ac87));path.position.set(0,.025,73.5);this.preview.add(path);
  this.onEnd=golfer.onShotEnd;golfer.onShotEnd=null;
  golfer.root.visible=true;golfer.carrying=false;golfer.setClub('putter');golfer.club.visible=true;
  golfer.stanceGround=null;golfer.animate('walk',true);ball.position.copy(pin);ball.position.y+=.023;ball.visible=true;
  this.panel=document.getElementById('cartTrip');this.panel.hidden=false;
  this.label=this.panel.querySelector('p');this.label.textContent='Walking to the cup';
 }
 update(dt){
  const {game}=this,{golfer,ball,camera}=game,root=golfer.root;
  this.time+=Math.min(dt,.06);
  const t=this.time-this.walkTime;
  if(t<0){
   root.position.lerpVectors(this.start,this.pick,this.time/this.walkTime);
   root.rotation.y=Math.atan2(this.pick.x-this.start.x,this.pick.z-this.start.z);
  }else if(t<this.reach){
   if(!this.picking){this.picking=true;golfer.shot('pick');this.label.textContent='Picking up the ball'}
   root.position.copy(this.pick);root.rotation.y=Math.PI;
  }else{
   if(!this.leaving){this.leaving=true;golfer.animate('walk',true);golfer.club.visible=true;this.label.textContent='Walking to the next putting lane'}
   const u=Math.min(1,(t-this.reach)*2.65/this.pick.distanceTo(this.tee));
   root.position.lerpVectors(this.pick,this.tee,u);root.rotation.y=Math.PI;
   if(u>=1){game.finishCartTrip();return}
  }
  if(!this.leaving)root.position.y=game.world.ground(root.position.x,root.position.z);
  golfer.update(dt);
  if(t>=this.reach*.48){if(this.hand)this.hand.getWorldPosition(ball.position);else ball.visible=false}
  const target=root.position.clone().add(new T.Vector3(0,.85,-.45));
  camera.position.lerp(target.clone().add(new T.Vector3(2.5,2,4.6)),1-Math.exp(-dt*4));camera.lookAt(target);
 }
 dispose(){
  this.panel.hidden=true;this.game.golfer.onShotEnd=this.onEnd;
  this.preview.removeFromParent();this.preview.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
 }
}
