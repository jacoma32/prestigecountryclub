import {changeCreekStay,wallet,saveCustomMarker,useCustomMarker,customMarkerPrice} from './locker.js?v=wc3';
export function creekExperience(town,action,refresh,sound){
 const dialog=document.getElementById('villageDialog'),body=document.getElementById('villageBody');
 function open(title,copy){town.speak(title,copy)}
 function choice(label,fn){
  const b=document.createElement('button');b.className='glass';b.textContent=label;body.append(b);
  b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){const p=document.createElement('p');p.textContent=e.message;body.append(p)}finally{b.disabled=false}};return b;
 }
 async function save(op,fn){const result=await (fn?fn():changeCreekStay(op));refresh();return result}
 const info=wallet().creek||{};

 if(action==='markers'){
  const market=wallet().market||{},owned=market.custom;
  open('Marker Studio',owned?'Your drawn marker is ready. Pick a base color and draw a new one for '+customMarkerPrice+' coins, or switch your current marker on or off.':'Pick a base color, draw anything you like on it, then we press it into a ball marker for '+customMarkerPrice+' coins.');
  const make=(tag,text,props)=>{const el=document.createElement(tag);if(text)el.textContent=text;Object.assign(el,props);return el};
  const row=make('div');Object.assign(row.style,{display:'flex',gap:'10px',flexWrap:'wrap',alignItems:'center',margin:'8px 0'});
  const base=make('input','',{type:'color',value:'#2f6b4f',title:'Base color'}),ink=make('input','',{type:'color',value:'#fff6cb',title:'Pen color'});
  const size=make('input','',{type:'range',min:2,max:24,value:7,title:'Pen size'});
  const label=(t,el)=>{const l=make('label',t+' ');Object.assign(l.style,{display:'inline-flex',gap:'6px',alignItems:'center'});l.append(el);return l};
  row.append(label('Base',base),label('Pen',ink),label('Size',size));
  const eraser=make('button','Eraser',{type:'button',className:'glass'}),clear=make('button','Clear',{type:'button',className:'glass'}),undo=make('button','Undo',{type:'button',className:'glass'});
  row.append(undo,eraser,clear);
  const wrap=make('div');Object.assign(wrap.style,{display:'flex',justifyContent:'center',margin:'6px 0'});
  const canvas=make('canvas','',{width:256,height:256,ariaLabel:'Ball marker drawing area'});
  Object.assign(canvas.style,{width:'min(256px,72vw)',height:'min(256px,72vw)',borderRadius:'50%',border:'4px solid #c3ab76',touchAction:'none',cursor:'crosshair',boxShadow:'0 4px 14px rgba(0,0,0,.35)'});
  wrap.append(canvas);body.append(row,wrap);
  const g=canvas.getContext('2d');let strokes=[],drawing=null,erasing=false;
  const paint=()=>{
   g.clearRect(0,0,256,256);g.fillStyle=base.value;g.fillRect(0,0,256,256);
   g.lineCap=g.lineJoin='round';
   for(const st of strokes){
    g.strokeStyle=st.erase?base.value:st.color;g.fillStyle=g.strokeStyle;g.lineWidth=st.size;
    g.beginPath();g.moveTo(st.pts[0][0],st.pts[0][1]);for(const p of st.pts.slice(1))g.lineTo(p[0],p[1]);
    if(st.pts.length===1)g.arc(st.pts[0][0],st.pts[0][1],st.size/2,0,Math.PI*2),g.fill();else g.stroke();
   }
   g.strokeStyle='rgba(255,246,203,.9)';g.lineWidth=5;g.beginPath();g.arc(128,128,119,0,Math.PI*2);g.stroke();
  };
  const at=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width*256,(e.clientY-r.top)/r.height*256]};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drawing={pts:[at(e)],color:ink.value,size:+size.value,erase:erasing};strokes.push(drawing);paint()};
  canvas.onpointermove=e=>{if(!drawing)return;drawing.pts.push(at(e));paint()};
  canvas.onpointerup=canvas.onpointercancel=()=>{drawing=null};
  base.oninput=paint;undo.onclick=()=>{strokes.pop();paint()};clear.onclick=()=>{strokes=[];paint()};
  eraser.onclick=()=>{erasing=!erasing;eraser.textContent=erasing?'Pen':'Eraser'};
  const nameBox=make('input','',{type:'text',maxLength:24,placeholder:'Name your marker',value:''});Object.assign(nameBox.style,{width:'100%',margin:'6px 0',padding:'8px',borderRadius:'8px'});body.append(nameBox);
  const note=make('p','');note.setAttribute('role','status');
  paint();
  choice('Press my marker · '+customMarkerPrice+' coins',async()=>{
   if(!strokes.length)throw Error('Draw something on your marker first.');
   const out=document.createElement('canvas');out.width=out.height=128;const o=out.getContext('2d');
   o.save();o.beginPath();o.arc(64,64,64,0,Math.PI*2);o.clip();o.drawImage(canvas,0,0,128,128);o.restore();
   const art=out.toDataURL('image/webp',.82);
   await save(null,()=>saveCustomMarker(art,nameBox.value.trim()||'Custom marker'));
   dialog.close();open('Marker Studio','Your marker is pressed and ready. It is equipped now and will mark your ball on the green.');
  });
  if(owned)choice(market.selected?.marker==='custom'?'Stop using my drawn marker':'Use my drawn marker',async()=>{await save(null,()=>useCustomMarker(market.selected?.marker!=='custom'));dialog.close()});
  body.append(note);return;
 }
 if(action==='hotel'){
  open('Riverstone Hotel',info.booked?'Room 201 is yours. Take the staircase to the second floor.':'A private suite costs 35 coins for one stay. Keep your key until checkout.');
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
 }else if(action==='tower'){
  const clockTime=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  open('Willow Clock Tower','The clock reads '+clockTime+'. Help Tobias play the three-note quarter chime. Strike when the white hammer crosses each gold band. The complete chime earns 6 coins.');
  const notes=[{name:'Low bell',center:.32,hz:392},{name:'Middle bell',center:.68,hz:494},{name:'High bell',center:.5,hz:587}];
  const track=document.createElement('div'),zone=document.createElement('div'),hammer=document.createElement('div'),result=document.createElement('p');
  Object.assign(track.style,{position:'relative',height:'28px',margin:'14px 0',borderRadius:'14px',overflow:'hidden',background:'#294e43'});
  Object.assign(zone.style,{position:'absolute',height:'100%',width:'20%',background:'#dab868'});
  Object.assign(hammer.style,{position:'absolute',height:'100%',width:'6px',marginLeft:'-3px',background:'#fff'});
  result.setAttribute('role','status');track.append(zone,hammer);body.append(track,result);
  let step=0,frame,start=performance.now(),complete=false;
  const position=now=>.5-.46*Math.cos((now-start)/460);
  const prompt=()=>{const n=notes[step];zone.style.left=(n.center-.10)*100+'%';result.textContent=(step+1)+' of 3 · '+n.name};
  const loop=now=>{hammer.style.left=position(now)*100+'%';frame=requestAnimationFrame(loop)};
  prompt();frame=requestAnimationFrame(loop);dialog.addEventListener('close',()=>cancelAnimationFrame(frame),{once:true});
  const strike=choice('Strike the bell',async()=>{
   if(complete)return;
   if(step<notes.length){
    const note=notes[step];if(Math.abs(position(performance.now())-note.center)>.10){result.textContent=note.name+' · Missed the band. Try again.';return}
    town.ringBell?.();sound?.tone(note.hz,1.3,'sine',.07);sound?.tone(note.hz*2.4,.45,'sine',.024);
    if(++step<notes.length){prompt();return}
    cancelAnimationFrame(frame);strike.textContent='Collect chime reward';
   }
   await save('chime');complete=true;strike.hidden=true;result.textContent='Quarter chime complete · +6 coins';
  });
  choice('Ask Tobias about the tower',async()=>{
   const facts=['The brick shaft is 12 metres tall and every dial is wound by the same brass movement.','The bell was cast from the old mill wheel bearings, which is why it rings a little low.','On calm evenings you can hear the chime from the highway tunnel.','The weather vane on top points toward Prestige Village, so travellers always know the way home.'];
   result.textContent=facts[Math.floor(Math.random()*facts.length)];
  });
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
