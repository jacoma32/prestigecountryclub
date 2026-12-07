import * as T from 'three';
import {World} from './world.js?v=rangecrew1';
import {Golfer} from './actors.js?v=brandgear1';
import {GolfGame} from './game.js?v=lanepieces1';
import {buildBag} from './golf-bag.js?v=shortgame1';

export function payCaddie(state,id,correct){
 const w=state.wallet??={credits:0,owned:[],equipped:{},rounds:{}},a=w.activities??={},receipts=a.caddieShifts??={};
 if(receipts[id]!==undefined)return receipts[id];
 const pay=12+4*correct;w.credits+=pay;receipts[id]=pay;return pay;
}
export function setupCaddie(renderer,town,save,refresh,restore){
 const $=id=>document.getElementById(id),dialog=$('caddieJob'),view=$('caddieView'),panel=$('caddiePanel'),answers=$('caddieChoices'),line=$('caddieLine');
 const camera=new T.PerspectiveCamera(52,1,.08,1100),look=new T.Vector3(),eye=new T.Vector3();
 let sim,cpu,bag,ball,light,load,source,parent,phase,index,correct,shift,trace,elapsed,delay,version=0,w,h,feedback;
 const player=town.actor;
 function init(){
  const scene=new T.Scene(),world=new World(scene,'royal');
  sim=Object.assign(Object.create(GolfGame.prototype),{scene,world,course:'royal',position:new T.Vector3(),aim:0,shotShape:0,wind:0});
  scene.add(new T.HemisphereLight(0xc3e8ff,0x55513e,1.4));light=new T.DirectionalLight(0xffe6c0,2.1);light.position.set(-25,40,18);light.castShadow=true;scene.add(light,light.target);
  cpu=new Golfer(scene);bag=buildBag().bag;scene.add(bag);ball=sim.makeBall();
 }
 function option(label,click){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=click;answers.append(b)}
 function question(){
  phase='ask';$('caddieStatus').textContent='';panel.hidden=false;answers.replaceChildren();const world=sim.world,p=sim.position,pin=world.holePosition;
  const bunker=world.bunkers[0],right=Math.random()>.5;
  if(index===0)p.copy(world.teePosition);
  else if(index===1&&bunker)p.set(bunker.x,0,bunker.z);
  else p.set(pin.x+(index===1?9:1.1),0,pin.z+(index===1?16:2.8));
  p.y=world.ground(p.x,p.z)+.022;
  sim.wind=index===0?(right?4:-4):0;sim.aim=0;sim.club=['driver','wedge','putter'][index];
  const dir=sim.shotDirection(),shot=sim.shotName();
  cpu.setClub(sim.club);cpu.alignShot(shot,p,dir,world.ground(p.x,p.z),(x,z)=>world.ground(x,z));cpu.address(shot);cpu.club.visible=true;
  const lateral=new T.Vector3(-dir.z,0,dir.x);
  player.root.position.copy(p).addScaledVector(lateral,2.05).addScaledVector(dir,-1.05);player.root.position.y=world.ground(player.root.position.x,player.root.position.z);
  player.root.rotation.y=Math.atan2(-lateral.x,-lateral.z);player.animate('idle',true);player.club.visible=false;
  bag.position.copy(player.root.position).addScaledVector(lateral,.65);ball.position.copy(p);
  eye.copy(p).addScaledVector(dir,-5.9).addScaledVector(lateral,1.15);eye.y+=2.65;look.copy(p).addScaledVector(dir,1.1);look.y+=.9;camera.position.copy(eye);camera.lookAt(look);
  light.target.position.copy(p);light.position.copy(p).add(new T.Vector3(-25,40,18));
  const qs=[
   ['The wind is pushing my drive to the '+(right?'right':'left')+'. Where should I start it?',right?'Aim a little left':'Aim a little right',right?'Aim farther right':'Aim farther left','Aim straight up','Putt from the tee'],
   [bunker?'I’m in the greenside bunker. Which club helps me carry the lip?':'I need a short, high approach. Which club would you hand me?','Sand wedge','Driver','Putter','3-wood'],
   ['I’m on the green with '+Math.round(sim.distanceToPin()*3)+' feet left. How should I play it?','Read the slope and putt','Hit a full driver','Play a high lob','Take a bunker swing']
  ];
  const [prompt,...choices]=qs[index];line.textContent='Golfer · '+(index+1)+'/3 · '+prompt;
  const shuffled=choices.map((label,i)=>({label,i}));
  for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
  for(const {label,i} of shuffled)option(label,()=>{
   if(phase!=='ask')return;
   const good=i===0;if(good)correct++;
   feedback=good?'Good call · +4 coin tip':'The golfer recommends: '+choices[0];
   if(index===0)sim.aim=(right?-1:1)*(good?3:-4);
   if(index===1)sim.club=['wedge','driver','putter','wood'][i];
   if(index===2)sim.club=['putter','driver','lob','wedge'][i];
   cpu.setClub(sim.club);const swing=sim.shotName();cpu.alignShot(swing,p,sim.shotDirection(),world.ground(p.x,p.z),(x,z)=>world.ground(x,z));cpu.shot(swing);
   trace=sim.simulateShot([.84,.39,.23][index]).points;elapsed=0;delay=swing==='drive'?.85:.55;
   phase='shot';panel.hidden=true;$('caddieStatus').textContent=feedback;
  });
 }
 async function finish(){
  phase='saving';answers.replaceChildren();line.textContent='Saving shift pay…';
  try{const pay=await save.update(s=>payCaddie(s,shift,correct));refresh();phase='done';
   $('caddieStatus').textContent='';line.textContent='Shift complete · 12 coins + '+(correct*4)+' in tips = '+pay+' coins';option('Return to clubhouse',()=>dialog.close());
  }catch{phase='retry';line.textContent='Your shift pay could not be saved.';option('Retry payment',finish)}
 }
 async function open(){
  if(dialog.open)return;const active=++version;dialog.showModal();phase='loading';panel.hidden=false;answers.replaceChildren();line.textContent='Meeting your golfer…';$('caddieStatus').textContent='';
  try{
   if(!sim)init();load??=cpu.load('female').then(()=>cpu.loadAllAnimations(['idle','drive','chip','putt']));
   await load;if(version!==active||!dialog.open)return;
   cpu.applyAppearance({shirt:'#597a90',pants:'#e1d5b5',skin:'#ae795a'});
   parent=renderer.domElement.parentElement;source=player.root.parent;sim.scene.add(player.root);view.append(renderer.domElement);w=h=0;
   shift=crypto.randomUUID();index=correct=0;question();
  }catch{load=null;line.textContent='The course could not load. Return to the desk to try again.'}
 }
 function leave(){if(phase!=='saving'&&phase!=='retry')dialog.close()}
 $('caddieExit').onclick=leave;dialog.oncancel=e=>{e.preventDefault();leave()};
 dialog.onclose=()=>{version++;if(source){source.add(player.root);parent.append(renderer.domElement);restore();source=null;town.motion='';town.snap=true}town.keys.clear()};
 function step(dt){
  if(!dialog.open)return false;if(!source)return true;
  if(w!==view.clientWidth||h!==view.clientHeight){w=view.clientWidth;h=view.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix()}
  cpu.update(dt);player.update(dt);player.club.visible=false;
  if(phase==='shot'){
   elapsed+=dt;const t=Math.max(0,elapsed-delay)*16,k=Math.min(trace.length-1,Math.floor(t));
   ball.position.copy(trace[k]).lerp(trace[Math.min(k+1,trace.length-1)],Math.min(1,t-k));
   if(t>6){look.lerp(ball.position,1-Math.exp(-4*dt));camera.lookAt(look)}
   if(t>trace.length+10){phase='review';panel.hidden=false;line.textContent=feedback;answers.replaceChildren();
    if(index===2)finish();else option('Next shot',()=>{index++;question()});
   }
  }
  renderer.render(sim.scene,camera);return true;
 }
 return {open,step};
}
