import * as T from 'three';
import {changeCreekStay} from './locker.js?v=wc3';
import {reachForClub} from './club-grip.js?v=curl2';
// A real fishing pier. The golfer walks out over the river, sits on a stool, holds a bending rod,
// casts a bobber onto the water, waits for a bite, sets the hook and lands the fish.
export const pier={x0:474.5,x1:489.6,z:1,deck:.5,ramp:4.5,stool:[487.4,1]};
export function pierFloor(x,z){
 if(Math.abs(z-pier.z)>1.45||x<pier.x0||x>pier.x1)return 0;
 return Math.min(1,(x-pier.x0)/pier.ramp)*pier.deck;
}
const SPECIES=[
 ['perch',.4,.9,'#8f9d4c',24],['rainbow trout',1.4,1.6,'#c98f94',22],['smallmouth bass',2.1,1.9,'#738048',20],
 ['channel catfish',3.2,2.3,'#6f6c64',12],['river pike',4.6,2.7,'#7b8c55',6],['old boot',0,1.2,'#5b4430',8]
];
const rand=(a,b)=>a+Math.random()*(b-a);
export function buildFishing(town,area,{box,mesh,column,point,sign}){
 const [sx,sz]=pier.stool,top=pier.deck;
 // ---- The pier itself: a ramp from the bank, planked deck over the water, piles, rails, lantern. ----
 const ramp=box((pier.x0+pier.x0+pier.ramp)/2,top/2-.05,pier.z,Math.hypot(pier.ramp,top)+.1,.1,3.1,'#8a6a47');ramp.rotation.z=Math.atan2(top,pier.ramp);
 const flatX0=pier.x0+pier.ramp,len=pier.x1-flatX0;
 box(flatX0+len/2,top-.05,pier.z,len,.1,3.1,'#8a6a47');
 for(let x=flatX0+.4;x<pier.x1;x+=.8)box(x,top+.002,pier.z,.05,.012,3.1,'#6f5336');
 for(const dz of [-1.5,1.5])box(flatX0+len/2,top-.2,pier.z+dz,len,.16,.14,'#5b4630');
 for(let x=flatX0+1;x<=pier.x1-.3;x+=3.2)for(const dz of [-1.35,1.35])column(x,-.25,pier.z+dz,.13,1.5,'#4f3d2a');
 // Rails along the south side and the far end; the north side stays open for casting.
 for(let x=flatX0;x<=pier.x1;x+=3.5){column(x,top+.5,pier.z+1.5,.045,1,'#6f5336');}
 box(flatX0+len/2,top+.95,pier.z+1.5,len,.07,.08,'#6f5336');box(flatX0+len/2,top+.6,pier.z+1.5,len,.05,.06,'#6f5336');
 for(const z of [pier.z-1.5,pier.z+1.5])column(pier.x1-.1,top+.5,z,.05,1,'#6f5336');
 box(pier.x1-.1,top+.95,pier.z,.08,.07,3.1,'#6f5336');
 for(let x=flatX0;x<=flatX0+4;x+=3.5)column(x,top+.5,pier.z-1.5,.045,1,'#6f5336');
 box(flatX0+2,top+.95,pier.z-1.5,4,.07,.08,'#6f5336');
 const lamp=mesh(new T.SphereGeometry(.2,12,8),new T.Color('#fff1c8'),pier.x1-.1,top+1.75,pier.z-1.5);lamp.material=new T.MeshBasicMaterial({color:0xfff1c8});
 column(pier.x1-.1,top+.9,pier.z-1.5,.05,1.8,'#353b36');
 // The fishing stool, a tackle box and a bucket.
 column(sx,top+.26,sz,.25,.52,'#7a5a3c');column(sx,top+.55,sz,.29,.08,'#3f6b57');
 box(sx-1.2,top+.2,sz+1.0,.7,.34,.38,'#b8453b');box(sx-1.2,top+.4,sz+1.0,.72,.05,.4,'#8a2f28');
 column(sx-2.3,top+.22,sz+1.05,.2,.44,'#7d8f94',.24);
 area.blocks.push([sx-.35,sx+.35,sz-.35,sz+.35]);
 sign('CASTING PIER',pier.x0+1.0,2.35,pier.z-1.6,2.8);
 // ---- Rod, line, bobber, ripples and a fish, all kept out of sight until the golfer sits down. ----
 const group=new T.Group();group.visible=false;town.scene.add(group);
 const rod=new T.Group();rod.visible=false;
 const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.7,...o});
 const handle=new T.Mesh(new T.CylinderGeometry(.03,.034,.5,10),mat('#8a5b36'));handle.position.y=.05;rod.add(handle);
 const reel=new T.Mesh(new T.CylinderGeometry(.06,.06,.05,14),mat('#2f3a3a',{metalness:.5}));reel.rotation.z=Math.PI/2;reel.position.set(.06,.22,0);rod.add(reel);
 const N=8,segLen=.46,segs=[];
 let parent=rod,y=.3;
 for(let i=0;i<N;i++){
  const g=new T.Group();g.position.y=y;parent.add(g);
  const r0=.022*(1-i/N)+.004,r1=.022*(1-(i+1)/N)+.004;
  const m=new T.Mesh(new T.CylinderGeometry(r1,r0,segLen+.02,8),mat(i%2?'#2c4a3b':'#233d31'));m.position.y=segLen/2;g.add(m);
  segs.push(g);parent=g;y=segLen;
 }
 const tip=new T.Object3D();tip.position.y=segLen;parent.add(tip);
 group.add(rod);
 const lineGeo=new T.BufferGeometry(),POINTS=18;lineGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(POINTS*3),3));
 const line=new T.Line(lineGeo,new T.LineBasicMaterial({color:0xf2f2e6,transparent:true,opacity:.85}));line.frustumCulled=false;line.visible=false;group.add(line);
 const bobber=new T.Group();
 const top1=new T.Mesh(new T.SphereGeometry(.09,12,8,0,Math.PI*2,0,Math.PI/2),mat('#d9402f'));bobber.add(top1);
 const bottom=new T.Mesh(new T.SphereGeometry(.09,12,8,0,Math.PI*2,Math.PI/2,Math.PI/2),mat('#f5f1e4'));bobber.add(bottom);
 const stick=new T.Mesh(new T.CylinderGeometry(.008,.008,.12,6),mat('#f2c14e'));stick.position.y=.11;bobber.add(stick);
 bobber.visible=false;group.add(bobber);
 const ripples=[0,1,2].map(()=>{
  const m=new T.Mesh(new T.RingGeometry(.9,1,40),new T.MeshBasicMaterial({color:0xe9f6f4,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.visible=false;group.add(m);return {m,age:9,pos:new T.Vector3(),size:1};
 });
 let nextRipple=0;
 function ripple(pos,size=1){const r=ripples[nextRipple++%ripples.length];r.age=0;r.size=size;r.pos.copy(pos);r.m.visible=true}
 const fish=new T.Group();fish.visible=false;group.add(fish);
 function buildFish([name,,size,color]){
  fish.traverse(part=>{part.geometry?.dispose();part.material?.dispose()});fish.clear();fish.scale.setScalar(1);fish.rotation.set(0,0,0);
  if(name==='old boot'){
   const boot=new T.Mesh(new T.BoxGeometry(.18,.34,.12),mat(color));boot.position.y=-.1;fish.add(boot);
   const foot=new T.Mesh(new T.BoxGeometry(.18,.1,.3),mat(color));foot.position.set(0,-.3,.1);fish.add(foot);
   for(const x of [-.05,.05]){const lace=new T.Mesh(new T.BoxGeometry(.02,.02,.14),mat('#e6dcc3'));lace.position.set(x,.04,.05);fish.add(lace)}
   return;
  }
  const body=new T.Mesh(new T.SphereGeometry(.5,14,10),mat(color));body.scale.set(1,.34,.17);fish.add(body);
  const belly=new T.Mesh(new T.SphereGeometry(.5,14,10),mat('#ece6d2'));belly.scale.set(.96,.2,.15);belly.position.y=-.06;fish.add(belly);
  const tail=new T.Mesh(new T.ConeGeometry(.2,.36,4),mat(color));tail.rotation.z=Math.PI/2;tail.position.x=-.62;tail.scale.set(1,1,.25);fish.add(tail);
  const fin=new T.Mesh(new T.ConeGeometry(.12,.24,4),mat(color));fin.position.set(0,.2,0);fin.scale.set(1,1,.2);fish.add(fin);
  for(const s of [-1,1]){const eye=new T.Mesh(new T.SphereGeometry(.035,8,6),mat('#111'));eye.position.set(.38,.06,s*.07);fish.add(eye)}
  fish.scale.setScalar(.34*size);
  fish.rotation.set(0,0,Math.PI/2);
 }
 // ---- Little on-screen note, shown only while fishing. ----
 const toast=document.createElement('div');
 Object.assign(toast.style,{position:'fixed',left:'50%',bottom:'22%',transform:'translateX(-50%)',padding:'8px 16px',borderRadius:'14px',background:'rgba(18,40,36,.82)',color:'#f6ecd0',font:'600 16px Georgia,serif',zIndex:30,pointerEvents:'none',display:'none',textAlign:'center'});
 document.body.append(toast);
 let toastUntil=0;
 const say=(text,seconds=2.4)=>{toast.textContent=text;toast.style.display='block';toastUntil=clock+seconds};
 // ---- State machine ----
 let mode='off',clock=0,t=0,bobberAt=new T.Vector3(),target=new T.Vector3(),startAt=new T.Vector3(),biteAt=0,biteEnd=0,nibble=0,pick=SPECIES[0],caught=0,reels=0,reelReady=0,reelGoal=3,bend=0,tilt=1.0;
 const tipPos=new T.Vector3(),tmp=new T.Vector3(),handPos=new T.Vector3();
 const spot=point(sx-.1,sz,'sit down and fish',()=>{
  if(!isSeated()){town.heading=Math.PI;town.seat=new T.Vector3(sx,top+.64,sz);return}
  act();
 },1.7);
 // While on this stool the usual interaction operates the rod. Moving still stands the angler up.
 town.seatedAction=()=>isSeated()?spot:null;
 function isSeated(){return town.seat&&Math.hypot(town.seat.x-sx,town.seat.z-sz)<.5&&town.area===area}
 const choose=()=>{let n=rand(0,SPECIES.reduce((a,s)=>a+s[4],0));for(const s of SPECIES){n-=s[4];if(n<=0)return s}return SPECIES[0]};
 function setMode(next,label,notice=null){mode=next;t=0;spot.action=label;spot.notice=notice||undefined}
 function act(){
  if(mode==='ready'){
   target.set(sx+rand(-2.6,3.2),.09,sz-rand(6,10));startAt.copy(tipPos);setMode('cast','cast your line','Casting…');
   return;
  }
  if(mode==='fight'){
   if(t<reelReady){say('The line is tight. Wait for slack.',.7);return}
   reels++;reelReady=t+.75;
   if(reels===reelGoal){buildFish(pick);fish.visible=true;setMode('land','lift the catch','Lifting the catch…');land();return}
   say('Line gained · '+reels+' / '+reelGoal,1);return;
  }
  if(mode==='wait'){say('Too early. Reel in and wait for the float to dip.');startAt.copy(bobberAt);setMode('retrieve','cast your line','Reeling in…');return}
  if(mode==='bite'){reels=0;reelReady=.8;reelGoal=pick[1]>=3?4:3;setMode('fight','reel in');startAt.copy(bobberAt);say('Hook set! Reel when the line goes slack.',2);ripple(bobberAt,2.4);return}
 }
 function begin(){setMode('ready','cast your line');tilt=1.0;bend=0;rod.visible=true;line.visible=true;bobber.visible=false;fish.visible=false;group.visible=true;say((town.touch?'Tap the prompt':'Press Space')+' to cast. Move to stand up.',3.2)}
 function end(){
  mode='off';group.visible=false;rod.visible=false;bobber.visible=false;fish.visible=false;spot.action='sit down and fish';spot.notice=undefined;toast.style.display='none';
 }
 async function land(){
  const ok=pick[0]!=='old boot';
  try{if(ok){await changeCreekStay('fish');caught++}}catch(e){say(e.message,3);return}
  say(ok?'You landed a '+pick[0]+' ('+pick[1].toFixed(1)+' lb). +4 coins':'Only an old boot. Better luck on the next cast.',3.4);
 }
 function update(dt){
  clock+=dt;
  if(toastUntil&&clock>toastUntil){toast.style.display='none';toastUntil=0}
  const seated=isSeated();
  if(seated&&mode==='off')begin();
  if(!seated&&mode!=='off')end();
  if(mode==='off')return;
  const actor=town.actor,root=actor.root;
  // Hands hold the rod out in front, so the seated golfer is really gripping it.
  reachForClub(actor.palm,root.localToWorld(tmp.set(.1,1.0,.5)),.92);
  if(town.leftGrip)reachForClub(town.leftGrip,root.localToWorld(tmp.set(-.04,.9,.36)),.9);
  const hand=actor.palm?.socket;
  if(hand)handPos.copy(hand.getWorldPosition(tmp));else handPos.copy(root.localToWorld(tmp.set(.1,1,.5)));
  t+=dt;
  // Rod pose: swing for the cast, flex for a bite or a fighting fish.
  let wantTilt=1.0,wantBend=.05;
  if(mode==='cast'){wantTilt=t<.4?.3:1.35;wantBend=t<.4?-.1:.5}
  if(mode==='fight'){
   if(t<reelReady){say('The line is tight. Wait for slack.',.7);return}
   reels++;reelReady=t+.75;
   if(reels===reelGoal){buildFish(pick);fish.visible=true;setMode('land','lift the catch','Lifting the catch…');land();return}
   say('Line gained · '+reels+' / '+reelGoal,1);return;
  }
  if(mode==='wait'){wantBend=.07+.02*Math.sin(clock*1.7);wantTilt=.95}
  if(mode==='bite'){wantBend=.35+.18*Math.sin(clock*22);wantTilt=.9}
  if(mode==='fight'){wantBend=.85+.25*Math.sin(clock*9);wantTilt=.7+.1*Math.sin(clock*5)}
  if(mode==='land'){wantBend=.45;wantTilt=.75}
  tilt+=(wantTilt-tilt)*Math.min(1,dt*9);bend+=(wantBend-bend)*Math.min(1,dt*7);
  rod.position.copy(handPos);
  rod.rotation.set(tilt,root.rotation.y,0,'YXZ');
  segs.forEach(s=>{s.rotation.x=bend/N*1.1});
  rod.updateMatrixWorld(true);tip.getWorldPosition(tipPos);
  // Float behaviour.
  const bob=(p,amp)=>{bobber.position.set(p.x,.09+amp,p.z)};
  if(mode==='cast'){
   const u=Math.max(0,(t-.42)/.7);
   if(u>0){
    bobberAt.lerpVectors(startAt,target,Math.min(1,u));bobberAt.y+=Math.sin(Math.PI*Math.min(1,u))*2.6;
    bobber.position.copy(bobberAt);bobber.visible=true;
    if(u>=1){bobberAt.copy(target);bobber.position.set(target.x,.09,target.z);ripple(target,1.4);setMode('wait','wait for a bite','Waiting for a bite…');biteAt=rand(3,8.5);nibble=rand(1,2)}
   }else{bobber.visible=false;bobberAt.copy(tipPos)}
  }else if(mode==='wait'){
   bobberAt.copy(target);bob(target,.012*Math.sin(clock*2.4));
   if(t>nibble&&t<biteAt-.4){ripple(target,.7);nibble+=rand(1.3,2.6);bobber.position.y-=.03}
   if(t>=biteAt){setMode('bite','set the hook!',town.touch?'Fish on! Tap to hook!':'Fish on! Press Space!');biteEnd=1.7;pick=choose();say('A bite! Set the hook!',1.6);ripple(target,1.8)}
  }else if(mode==='bite'){
   bobberAt.copy(target);bob(target,-.07+.03*Math.sin(clock*30));
   if(Math.floor(t*6)!==Math.floor((t-dt)*6))ripple(target,1.1);
   if(t>biteEnd){say('It slipped away. Cast again.');startAt.copy(bobberAt);setMode('retrieve','cast your line','Reeling in…')}
  }else if(mode==='fight'){
   if(t>reelReady+3.5){say('The hook came loose. Try another cast.');startAt.copy(bobberAt);setMode('retrieve','retrieve the line','Reeling in…');return}
   spot.notice=t<reelReady?'Fish pulling · hold steady':(town.touch?'Tap to reel':'Space to reel')+' · '+reels+'/'+reelGoal;
   const u=(reels+Math.min(.75,t*.15))/reelGoal,pull=u*u*(3-2*u);
   bobberAt.lerpVectors(startAt,tmp.set(sx+.1,.09,sz-1.7),pull);
   bobberAt.x+=Math.sin(clock*7)*(1-pull)*1.1;bobberAt.z+=Math.cos(clock*5)*(1-pull)*.6;
   bob(bobberAt,-.02);if(Math.floor(t*5)!==Math.floor((t-dt)*5))ripple(bobberAt,1.5);

  }else if(mode==='land'){
   const u=Math.min(1,t/2.6);
   bobberAt.copy(tipPos).y-=.3;bobber.position.copy(bobberAt);
   fish.position.set(tipPos.x,tipPos.y-.85+(.2*Math.sin(clock*5)),tipPos.z);fish.rotation.y=clock*1.3;
   if(u>=1){fish.visible=false;setMode('ready','cast your line')}
  }else if(mode==='retrieve'){
   const u=Math.min(1,t/.9);bobberAt.lerpVectors(startAt,tipPos,u*u);bobberAt.y+=Math.sin(Math.PI*u)*.5;bobber.position.copy(bobberAt);
   if(u>=1){bobber.visible=false;setMode('ready','cast your line')}
  }
  // Line from rod tip to float, sagging while slack.
  if(bobber.visible&&mode!=='ready'){
   line.visible=true;
   const slack=mode==='fight'||mode==='land'?.05:mode==='cast'?.15:mode==='retrieve'?.3:.45;
   const arr=lineGeo.attributes.position.array;
   for(let i=0;i<POINTS;i++){
    const k=i/(POINTS-1);
    arr[i*3]=tipPos.x+(bobber.position.x-tipPos.x)*k;
    arr[i*3+1]=tipPos.y+(bobber.position.y+.2-tipPos.y)*k-Math.sin(Math.PI*k)*slack*Math.hypot(bobber.position.x-tipPos.x,bobber.position.z-tipPos.z)*.35;
    arr[i*3+2]=tipPos.z+(bobber.position.z-tipPos.z)*k;
   }
   lineGeo.attributes.position.needsUpdate=true;
  }else{
   // Idle line hangs from the tip.
   line.visible=true;const arr=lineGeo.attributes.position.array;
   for(let i=0;i<POINTS;i++){const k=i/(POINTS-1);arr[i*3]=tipPos.x;arr[i*3+1]=tipPos.y-k*.9;arr[i*3+2]=tipPos.z+Math.sin(clock*2+k*3)*.01}
   lineGeo.attributes.position.needsUpdate=true;
  }
  for(const r of ripples){
   if(!r.m.visible)continue;r.age+=dt;const u=r.age/1.3;
   if(u>=1){r.m.visible=false;continue}
   r.m.position.set(r.pos.x,.085,r.pos.z);r.m.scale.setScalar((.12+u*.9)*r.size);r.m.material.opacity=.7*(1-u);
  }
 }
 (town.hooks??=[]).push(update);
}
