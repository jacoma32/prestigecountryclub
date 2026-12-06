const courses=[
 {name:'Opening Gate',tee:[90,200],cup:[535,200],rails:[[300,24,16,120],[300,250,16,126]]},
 {name:'Dogleg',tee:[82,310],cup:[530,80],rails:[[245,128,24,248]]},
 {name:'Twin Bridges',tee:[78,82],cup:[550,310],rails:[[205,24,20,180],[390,198,20,178]]},
 {name:'Bank Shot',tee:[88,305],cup:[480,305],rails:[[284,156,22,220]]},
 {name:'The Switchback',tee:[74,310],cup:[550,95],rails:[[188,140,20,236],[374,24,20,207]]},
 {name:'Home Stretch',tee:[80,200],cup:[548,200],rails:[[190,110,20,180],[340,24,18,122],[340,254,18,122],[460,151,16,98]]}
];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function payout(total,count){return Math.floor((total+count)/10)-Math.floor(total/10)}
export function setupActivities(save,refresh){
 const $=id=>document.getElementById(id),dialog=$('activityDialog'),canvas=$('activityField'),g=canvas.getContext('2d'),note=$('activityNote'),action=$('activityAction'),keys=new Set();
 let mode='',frame,last=0,balls,cart,session,index,ball,aim,shots,total,done,busy=false,pending,error='',lastStatus='';
 function say(message){if(lastStatus!==message){note.textContent=message;lastStatus=message}}
 function field(){g.fillStyle='#467747';g.fillRect(0,0,640,400);for(let i=0;i<8;i+=2){g.fillStyle='#548354';g.fillRect(i*80,0,80,400)}}
 function disc(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function scatter(){return {x:30+Math.random()*580,y:32+Math.random()*336}}
 async function commit(){
  if(!pending||busy)return;busy=true;error='';const batch=pending;
  try{await save.update(s=>{
   const w=s.wallet??={credits:0,owned:[],equipped:{},rounds:{}},a=w.activities??={};
   if(a.lastEvent===batch.id)return;
   if(batch.kind==='picker'){const n=a.balls||0;w.credits+=payout(n,batch.count);a.balls=n+batch.count}
   else{a.miniRounds=(a.miniRounds||0)+1;a.miniBest=Math.min(a.miniBest??Infinity,batch.score)}
   a.lastEvent=batch.id;
  });pending=null;refresh()}
  catch(e){error='Progress could not be saved. Press Retry.'}
  finally{busy=false;action.hidden=mode==='picker'&&!error;action.textContent=error?'Retry':done?'Play again':'Putt'}
 }
 function picker(dt){
  if(!pending&&!error){
   const turn=Number(keys.has('right'))-Number(keys.has('left')),gas=Number(keys.has('up'))-Number(keys.has('down'));
   cart.angle+=turn*2.8*dt;cart.x=clamp(cart.x+Math.sin(cart.angle)*gas*130*dt,23,617);cart.y=clamp(cart.y-Math.cos(cart.angle)*gas*130*dt,23,377);
   let count=0;for(let i=0;i<balls.length;i++)if(Math.hypot(balls[i].x-cart.x,balls[i].y-cart.y)<23){balls[i]=scatter();count++}
   if(count){session+=count;pending={id:crypto.randomUUID(),kind:'picker',count};commit()}
  }
  field();for(const b of balls){disc(b.x+1,b.y+2,3.7,'#345634');disc(b.x,b.y,3.5,'#fffbed')}
  g.save();g.translate(cart.x,cart.y);g.rotate(cart.angle);
  g.fillStyle='#252f28';for(const x of [-11,7])for(const y of [-12,6])g.fillRect(x,y,5,9);
  g.fillStyle='#bd883e';g.fillRect(-9,-14,18,30);g.fillStyle='#e9ddba';g.fillRect(-10,-5,20,14);
  g.fillStyle='#343c38';g.fillRect(-20,-19,40,5);for(let x=-18;x<20;x+=4)g.fillRect(x,-22,2,7);g.restore();
  const n=save.state.wallet?.activities?.balls||0;
  say(error||('Collected this shift: '+session+' · '+(n%10)+'/10 toward the next coin'+(busy?' · Saving…':'')));
 }
 function startHole(){const h=courses[index];ball={x:h.tee[0],y:h.tee[1],vx:0,vy:0};shots=0;aim=Math.atan2(h.cup[1]-ball.y,h.cup[0]-ball.x);action.textContent='Putt'}
 function moving(){return Math.hypot(ball.vx,ball.vy)>0}
 function simulate(dt,h){
  const ox=ball.x,oy=ball.y;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
  if(ball.x<29||ball.x>611){ball.vx*=-.78;ball.x=clamp(ball.x,29,611)}
  if(ball.y<29||ball.y>371){ball.vy*=-.78;ball.y=clamp(ball.y,29,371)}
  for(const [x,y,w,d] of h.rails){
   if(ball.x>x-5&&ball.x<x+w+5&&ball.y>y-5&&ball.y<y+d+5){
    if(ox<=x-5||ox>=x+w+5){ball.x=ox;ball.vx*=-.78}else{ball.y=oy;ball.vy*=-.78}
   }
  }
  const v=Math.hypot(ball.vx,ball.vy),f=v?Math.max(0,1-66*dt/v):0;ball.vx*=f;ball.vy*=f;
  if(Math.hypot(ball.x-h.cup[0],ball.y-h.cup[1])<9&&v<165){
   total+=shots;index++;if(index<courses.length){startHole();return true}
   done=true;ball.vx=ball.vy=0;pending={kind:'mini',id:crypto.randomUUID(),score:total};commit();return true;
  }
  return false;
 }
 function putting(dt){
  let h=courses[Math.min(index,5)];
  if(!done&&moving()){for(let i=0;i<4;i++)if(simulate(dt/4,h))break}
  h=courses[Math.min(index,5)];if(!done&&!moving())aim+=(Number(keys.has('right'))-Number(keys.has('left')))*1.5*dt;
  field();g.strokeStyle='#d3c09d';g.lineWidth=6;g.strokeRect(21,21,598,358);
  g.fillStyle='#d3c09d';for(const r of h.rails)g.fillRect(...r);
  disc(...h.cup,10,'#142d21');if(!done&&!moving()){g.strokeStyle='#eee9ce';g.lineWidth=2;g.setLineDash([5,5]);g.beginPath();g.moveTo(ball.x,ball.y);g.lineTo(ball.x+60*Math.cos(aim),ball.y+60*Math.sin(aim));g.stroke();g.setLineDash([])}
  disc(ball.x,ball.y,5,'white');action.disabled=busy||(!done&&moving());
  say(error||(done?'Six holes complete · '+total+' strokes'+(busy?' · Saving…':''):'Hole '+(index+1)+'/6 · '+h.name+' · Strokes '+shots+' · Total '+(total+shots)));
 }
 function loop(t){if(!dialog.open)return;const dt=Math.min(.05,(t-last)/1000);last=t;if(mode==='picker')picker(dt);else putting(dt);frame=requestAnimationFrame(loop)}
 function fire(){if(error){commit();return}if(mode!=='mini'||busy)return;if(done){open('mini');return}if(moving())return;shots++;const speed=50+Number($('puttPower').value)*3.5;ball.vx=speed*Math.cos(aim);ball.vy=speed*Math.sin(aim)}
 action.onclick=fire;
 const dirs={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
 dialog.addEventListener('keydown',e=>{if(e.target===$('puttPower'))return;if(dirs[e.code]){e.preventDefault();keys.add(dirs[e.code])}else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)fire()}});
 window.addEventListener('keyup',e=>keys.delete(dirs[e.code]));window.addEventListener('blur',()=>keys.clear());
 for(const b of dialog.querySelectorAll('[data-drive]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.drive)};b.onlostpointercapture=()=>keys.delete(b.dataset.drive)}
 canvas.onpointerdown=e=>{if(mode!=='mini'||done||moving())return;const r=canvas.getBoundingClientRect();aim=Math.atan2((e.clientY-r.top)*400/r.height-ball.y,(e.clientX-r.left)*640/r.width-ball.x)};
 function leave(){if(busy){say('Saving progress…');return}if(pending){if(!window.confirm('Leave without saving this last result?'))return;pending=null}dialog.close()}
 $('activityExit').onclick=leave;dialog.oncancel=e=>{e.preventDefault();leave()};dialog.onclose=()=>{cancelAnimationFrame(frame);keys.clear()};
 function open(kind){
  if(busy||pending)return;cancelAnimationFrame(frame);keys.clear();mode=kind;done=false;error='';lastStatus='';session=index=total=0;
  $('activityTitle').textContent=kind==='picker'?'Range ball pickup':'Champions Mini Putting';
  $('activityHelp').textContent=kind==='picker'?'Drive the picker with WASD, arrows, or the buttons. Every 10 balls earns 1 coin.':'Tap the green or use left and right to aim. Choose power, then putt.';
  $('pickerPad').hidden=kind!=='picker';$('miniPower').hidden=kind!=='mini';action.hidden=kind==='picker';action.disabled=false;
  if(kind==='picker'){balls=Array.from({length:44},scatter);cart={x:320,y:355,angle:0}}else startHole();
  if(!dialog.open)dialog.showModal();last=performance.now();frame=requestAnimationFrame(loop)
 }
 return open;
}
