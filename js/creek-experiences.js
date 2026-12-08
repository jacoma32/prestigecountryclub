import {changeCreekStay,wallet} from './locker.js?v=willow1';
export function creekExperience(town,action,refresh){
 const dialog=document.getElementById('villageDialog'),body=document.getElementById('villageBody');
 function open(title,copy){town.speak(title,copy)}
 function choice(label,fn){
  const b=document.createElement('button');b.className='glass';b.textContent=label;body.append(b);
  b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){const p=document.createElement('p');p.textContent=e.message;body.append(p)}finally{b.disabled=false}};
 }
 async function save(op){const result=await changeCreekStay(op);refresh();return result}
 const info=wallet().creek||{};
 if(action==='hotel'){
  open('Riverstone Hotel',info.booked?'Room 201 is yours. Its door is behind reception.':'A private suite costs 35 coins for one stay. Keep your key until checkout.');
  choice(info.booked?'Check out':'Book room 201 · 35 coins',async()=>{await save(info.booked?'checkout':'book');dialog.close();open('Reception',info.booked?'Thank you for staying.':'Your suite is ready. Look for room 201.')});
 }else if(action==='suite'){
  if(!info.booked)return open('Room 201','Pick up your room key at reception.');
  town.moveTo(town.areas.willowSuite,0,2.2,Math.PI);
 }else if(action==='rest'){
  open('Room 201','Settle in for the night.');choice('Rest until morning',async()=>{await save('rest');dialog.close();town.keys.clear();const fade=document.createElement('div');Object.assign(fade.style,{position:'fixed',inset:0,background:'#10222d',zIndex:120,pointerEvents:'none'});document.body.append(fade);const a=fade.animate([{opacity:0},{opacity:1,offset:.35},{opacity:1,offset:.68},{opacity:0}],{duration:2100});a.onfinish=()=>{fade.remove();open('Good morning','The river is quiet. Your room key still works until checkout.')}});
 }else if(action==='shift'){
  open('Riverstone housekeeping',info.shift===3?'Both rooms are ready. Collect 16 coins.':info.shift?'Deliver fresh linen to room '+(201+info.shift)+'.':'Deliver linen to rooms 202 and 203, then return here for 16 coins.');
  if(!info.shift||info.shift===3)choice(info.shift?'Collect 16 coins':'Pick up linen',async()=>{await save(info.shift?'pay':'shift');dialog.close()});
 }else if(action.startsWith('delivery')){
  const room=Number(action.slice(-1));if(info.shift!==room)return open('Housekeeping',info.shift===3?'Return to the desk for your pay.':'Check the assignment at the housekeeping desk.');
  open('Room '+(201+room),'Replace the towels and leave a fresh stack of linen.');choice('Deliver linen',async()=>{await save('delivery'+room);dialog.close()});
 }else if(action==='trail'){
  open('Heron Trail','Follow the west bank to the bird hide at the next dock south. Record the heron sighting there for 5 coins.');choice('Start the survey',async()=>{await save('trail');dialog.close()});
 }else if(action==='sighting'){
  open('Bird hide',info.trail?'A grey heron stands in the reeds, watching the current.':'Check in at the Heron Trail dock to start a survey.');
  if(info.trail)choice('Record sighting · 5 coins',async()=>{await save('sighting');dialog.close()});
 }else if(action==='fish'){
  open('Casting dock','Cast into the current. Reel in when the float dips to land a catch for 4 coins.');
  const cast=document.createElement('button');cast.className='glass';cast.textContent='Cast line';body.append(cast);
  const float=document.createElement('div');Object.assign(float.style,{height:'68px',margin:'12px 0',borderRadius:'8px',background:'linear-gradient(#9ecdd7 45%,#54888b 45%,#305969)',textAlign:'center',fontSize:'26px'});float.textContent='🎣';body.append(float);
  let bite=0,end=0,timer,expire;dialog.addEventListener('close',()=>{clearTimeout(timer);clearTimeout(expire)},{once:true});
  cast.onclick=async()=>{
   if(!end){bite=performance.now()+1600+Math.random()*3000;end=bite+1400;cast.textContent='Reel in';float.textContent='🔴';timer=setTimeout(()=>{float.textContent='💦';cast.textContent='Bite! Reel in'},bite-performance.now());
    expire=setTimeout(()=>{end=0;float.textContent='The fish slipped away';cast.textContent='Cast again'},end-performance.now());return}
   clearTimeout(timer);clearTimeout(expire);const now=performance.now(),caught=now>=bite&&now<=end;end=0;cast.disabled=true;
   try{if(caught)await save('fish');float.textContent=caught?'Catch recorded · +4 coins':'Too soon';cast.textContent='Cast again'}catch(e){float.textContent=e.message}finally{cast.disabled=false}
  };
 }
}
