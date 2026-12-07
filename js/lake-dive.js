import * as T from 'three';

const radius=18;
const bed=(x,z)=>.42*Math.sin(x*.31)+.32*Math.cos(z*.36)+.24*Math.sin(z*.64+x*.23)-.5;
const clamp=T.MathUtils.clamp;
export function creditRecovery(state,event){
 const w=state.wallet??={credits:0,owned:[],equipped:{},rounds:{}};
 const job=w.diveJob??={balls:0,recent:[]};
 if(job.recent.includes(event))return 0;
 const earned=(job.balls+1)%5===0?5:0;
 job.balls++;w.credits+=earned;job.recent.push(event);if(job.recent.length>64)job.recent.shift();
 return earned;
}

function buildLake(){
 const scene=new T.Scene(),water=0x316963;
 scene.background=new T.Color(water);scene.fog=new T.FogExp2(water,.091);
 scene.add(new T.HemisphereLight(0xc7edcb,0x756b47,1.55));
 const sun=new T.DirectionalLight(0xffedbf,1.9);sun.position.set(-8,14,-5);scene.add(sun);
 const time={value:0},materials=new Map(),sphere=new T.SphereGeometry(1,16,10);
 function material(color){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.83}));return materials.get(color)}
 function oval(group,color,x,y,z,a,b,c){const mesh=new T.Mesh(sphere,material(color));mesh.position.set(x,y,z);mesh.scale.set(a,b,c);group.add(mesh);return mesh}
 // Light ripples and mottled silt follow the bed in world space.
 const floorMat=material(0xaca078).clone();
 floorMat.onBeforeCompile=shader=>{
  shader.uniforms.diveTime=time;
  shader.vertexShader='varying vec3 bedPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bedPoint=position;');
  shader.fragmentShader='uniform float diveTime; varying vec3 bedPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=bedPoint.xz;
   float reed=sin(p.x*1.8+cos(p.y*.72))+cos(p.y*1.6+sin(p.x*.7));
   float grit=fract(sin(dot(floor(p*42.),vec2(12.9898,78.233)))*43758.54);
   float net=sin(p.x*2.1+diveTime*.7+sin(p.y*1.5+diveTime*.29)) + cos(p.y*1.9-diveTime*.45+cos(p.x*1.4));
   diffuseColor.rgb*=.80+.10*reed+.09*grit+.29*pow(max(0.,1.-abs(net)),7.);`);
 };
 const surface=new T.PlaneGeometry(65,65,115,115);surface.rotateX(-Math.PI/2);
 const verts=surface.attributes.position;for(let n=0;n<verts.count;n++)verts.setY(n,bed(verts.getX(n),verts.getZ(n)));
 surface.computeVertexNormals();const floor=new T.Mesh(surface,floorMat);scene.add(floor);
 const ceiling=new T.Mesh(new T.PlaneGeometry(70,70),new T.MeshBasicMaterial({color:0x9ed0b4,side:T.DoubleSide,transparent:true,opacity:.68}));
 ceiling.rotation.x=Math.PI/2;ceiling.position.y=5.7;scene.add(ceiling);
 const random=(a,b)=>a+Math.random()*(b-a);
 const anchors=Array.from({length:72},()=>{const a=random(0,Math.PI*2),r=Math.sqrt(Math.random())*(radius-.7);return [Math.cos(a)*r,Math.sin(a)*r]});
 const stones=[],dummy=new T.Object3D(),rockGeo=new T.IcosahedronGeometry(1,1);
 const rocks=new T.InstancedMesh(rockGeo,material(0xffffff),anchors.length*3);
 let k=0;
 for(const [ax,az] of anchors)for(let j=0;j<3;j++){
  const x=ax+random(-.7,.7),z=az+random(-.7,.7),r=random(.12,.65),y=bed(x,z);
  dummy.position.set(x,y+.02,z);dummy.rotation.set(.12,random(0,6),.1);dummy.scale.set(r,r*.58,r*.79);dummy.updateMatrix();rocks.setMatrixAt(k,dummy.matrix);
  rocks.setColorAt(k++,new T.Color().setHSL(random(.12,.20),random(.08,.2),random(.28,.55)));stones.push({x,z,r});
 }scene.add(rocks);
 // A ribbon bends from its anchored root and narrows toward the leaf tip.
 const positions=[],tints=[],indices=[];
 for(const [ax,az] of anchors)for(let j=0;j<13;j++){
  const x=ax+random(-.85,.85),z=az+random(-.85,.85),y=bed(x,z),height=random(.32,1.48),angle=random(0,6.28),width=random(.025,.085),base=positions.length/3;
  for(let n=0;n<=6;n++){
   const t=n/6,w=width*(1-t*.92),bend=Math.sin(t*2.2)*t*.36;
   for(const side of [-1,1]){
    positions.push(x+Math.cos(angle)*bend+Math.sin(angle)*w*side,y+t*height,z+Math.sin(angle)*bend-Math.cos(angle)*w*side);
    tints.push(.07+.09*t,.17+.19*t,.075+.04*t);
   }
   if(n){const v=base+n*2;indices.push(v-2,v-1,v,v-1,v+1,v)}
  }
 }
 const blades=new T.BufferGeometry();blades.setAttribute('position',new T.Float32BufferAttribute(positions,3));blades.setAttribute('color',new T.Float32BufferAttribute(tints,3));blades.setIndex(indices);blades.computeVertexNormals();
 const vegetation=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96});
 vegetation.onBeforeCompile=shader=>{shader.uniforms.diveTime=time;shader.vertexShader='uniform float diveTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=.085*sin(diveTime*1.3+position.z)*clamp((color.g-.17)/.19,0.,1.);')};
 scene.add(new T.Mesh(blades,vegetation));
 const swimmers=[];
 for(let i=0;i<16;i++){
  const group=new T.Group(),turtle=i===15,c=turtle?0x526840:i%2?0x81917c:0x687e74;
  oval(group,c,0,0,0,turtle?.44:.32,turtle?.16:.14,turtle?.29:.082);
  let fin;
  if(turtle){oval(group,0x7b8a52,.43,0,0,.13,.1,.095);
   for(const side of [-1,1])for(const x of [-.22,.21])oval(group,0x697944,x,-.035,side*.27,.13,.045,.125);
  }else{
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.19,.15,0,-.19,-.15,0],3));geo.computeVertexNormals();
   const tail=material(0x61746c);tail.side=T.DoubleSide;fin=new T.Mesh(geo,tail);fin.position.x=-.27;group.add(fin);
   oval(group,0x485e52,-.03,.12,0,.105,.07,.015);
   for(const side of [-1,1])oval(group,0x202a24,.21,.035,side*.061,.018,.018,.012);
  }
  scene.add(group);swimmers.push({group,fin,phase:i*2.39,shoal:i%3,speed:turtle?.12:.22+i%4*.014,turtle});
 }
 const motes=new Float32Array(390*3);for(let n=0;n<motes.length;n+=3){motes[n]=random(-20,20);motes[n+1]=random(-.3,5);motes[n+2]=random(-20,20)}
 const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(motes,3));const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xd0d4ad,size:.023,transparent:true,opacity:.46,depthWrite:false}));scene.add(dust);
 const balls=[],ballMat=material(0xe3dfc8).clone();ballMat.roughness=.7;
 const dimples=document.createElement('canvas');dimples.width=256;dimples.height=128;
 const paint=dimples.getContext('2d');paint.fillStyle='#aaa';paint.fillRect(0,0,256,128);
 for(let row=0;row<16;row++)for(let col=-1;col<32;col++){
  const x=col*8+(row%2)*4,y=row*8+4,shade=paint.createRadialGradient(x,y,.5,x,y,3.4);
  shade.addColorStop(0,'#444');shade.addColorStop(1,'#aaa');paint.fillStyle=shade;paint.fillRect(x-3.5,y-3.5,7,7);
 }
 ballMat.bumpMap=new T.CanvasTexture(dimples);ballMat.bumpScale=.0015;
 function place(ball){
  for(let tries=0;tries<150;tries++){const [ax,az]=anchors[Math.floor(Math.random()*anchors.length)],x=ax+random(-1.6,1.6),z=az+random(-1.6,1.6);
   if(Math.hypot(x,z)>radius-.4||stones.some(s=>Math.hypot(x-s.x,z-s.z)<s.r+.085)||balls.some(b=>b!==ball&&Math.hypot(x-b.position.x,z-b.position.z)<1.1))continue;
   ball.position.set(x,bed(x,z)+.047,z);return;
  }
  const a=Math.random()*Math.PI*2,x=radius*Math.cos(a),z=radius*Math.sin(a);ball.position.set(x,bed(x,z)+.06,z);
 }
 for(let n=0;n<20;n++){const b=new T.Mesh(sphere,ballMat);b.scale.setScalar(.071);place(b);scene.add(b);balls.push(b)}
 function animate(dt){time.value+=dt;const t=time.value;dust.position.y=Math.sin(t*.23)*.15;
  for(const {group,fin,phase,shoal,speed,turtle} of swimmers){const a=t*speed+phase*.12,rx=turtle?6:3.8,rz=turtle?3:2.2;
   const x=Math.cos(a)*rx+Math.cos(shoal*2)*6,z=Math.sin(a)*rz+Math.sin(shoal*2)*6+Math.sin(phase)*1.3;
   group.position.set(x,bed(x,z)+(turtle?.66:2+Math.sin(phase)*.55)+Math.sin(t+phase)*.08,z);group.rotation.y=Math.atan2(-rz*Math.cos(a),-rx*Math.sin(a));if(fin)fin.rotation.y=.54*Math.sin(7*t+phase);
  }
 }
 return {scene,balls,rocks,floor,place,animate};
}

function makeDiver(scene){
 const root=new T.Group(),body=new T.Group(),limbs=[];
 scene.add(root);root.add(body);
 const fabric=new T.MeshStandardMaterial({color:0x202b34,roughness:.83});
 const trim=new T.MeshStandardMaterial({color:0xeaa341,roughness:.66});
 const metal=new T.MeshStandardMaterial({color:0xafc4be,metalness:.48,roughness:.34});
 const lens=new T.MeshStandardMaterial({color:0x7ecfce,metalness:.26,roughness:.15});
 const sphere=new T.SphereGeometry(1,16,12);
 function oval(parent,mat,x,y,z,w,h,d){
  const part=new T.Mesh(sphere,mat);parent.add(part);
  part.position.set(x,y,z);part.scale.set(w,h,d);return part;
 }
 function joint(parent,x,y,z){
  const part=new T.Group();parent.add(part);part.position.set(x,y,z);return part;
 }
 oval(body,fabric,0,0,0,.23,.15,.42);
 oval(body,fabric,0,.045,-.46,.15,.16,.16);
 oval(body,lens,0,.065,-.585,.14,.075,.055);
 oval(body,fabric,0,-.025,-.60,.074,.05,.05);
 oval(body,metal,0,.19,.025,.12,.12,.34);
 for(const z of [-.09,.16])oval(body,fabric,0,.19,z,.124,.124,.034);
 const hose=new T.CatmullRomCurve3([new T.Vector3(.05,.20,-.28),new T.Vector3(.24,.13,-.32),new T.Vector3(.20,-.04,-.50),new T.Vector3(.04,-.025,-.60)]);
 body.add(new T.Mesh(new T.TubeGeometry(hose,14,.014,6,false),fabric));
 for(const side of [-1,1]){
  const hip=joint(body,.115*side,0,.28),knee=joint(hip,0,0,.29);
  oval(hip,fabric,0,0,.15,.095,.095,.20);oval(knee,fabric,0,0,.14,.072,.075,.19);
  oval(knee,trim,0,-.035,.39,.105,.034,.21);
  const shoulder=joint(body,.185*side,0,-.24),elbow=joint(shoulder,.07*side,-.05,-.21);
  oval(shoulder,fabric,.045*side,-.025,-.105,.074,.075,.15);
  oval(elbow,fabric,0,0,-.12,.055,.063,.17);oval(elbow,trim,0,0,-.255,.056,.039,.07);
  limbs.push({side,hip,knee,shoulder,elbow});
 }
 const count=48,particles=Array.from({length:count},()=>({life:0,x:0,y:0,z:0,size:0}));
 const bubbles=new T.InstancedMesh(sphere,new T.MeshPhongMaterial({color:0xaccfd1,specular:0xffffff,shininess:100,transparent:true,opacity:.47,depthWrite:false}),count);
 bubbles.frustumCulled=false;scene.add(bubbles);
 const transform=new T.Object3D(),mouth=new T.Vector3();
 let phase=0,clock=0,cursor=0,next=0,effort=0;
 function reset(){for(const bubble of particles)bubble.life=0;next=0;clock=0}
 function animate(dt,moving,turn){
  effort=T.MathUtils.damp(effort,moving?1:0,5,dt);clock+=dt;phase+=dt*(2+4*effort);
  body.position.y=.035*Math.sin(phase*.5);body.rotation.z=.05*Math.sin(phase)-.10*turn;
  for(const {side,hip,knee,shoulder,elbow} of limbs){
   const kick=side*Math.sin(phase),sweep=side*Math.cos(phase);
   hip.rotation.x=kick*(.10+.27*effort);knee.rotation.x=-Math.max(0,kick)*(.22+.43*effort);
   shoulder.rotation.y=side*(.18+.30*(1+sweep)*effort);
   shoulder.rotation.x=-.23+.14*kick;elbow.rotation.y=-side*(.2+.4*(1-sweep)*effort);
  }
  if(clock>=next){
   mouth.set(.08,-.01,-.61);body.localToWorld(mouth);
   const bubble=particles[cursor++%count];Object.assign(bubble,{life:2.8,x:mouth.x,y:mouth.y,z:mouth.z,size:.018+Math.random()*.026});
   next=clock+(Math.sin(clock*2.7)>.15?.08:.55);
  }
  particles.forEach((p,i)=>{
   p.life=Math.max(0,p.life-dt);p.y+=dt*(.63+p.size*5);p.x+=Math.sin(clock*2.4+i)*dt*.07;
   transform.position.set(p.x,p.y,p.z);transform.scale.setScalar(p.life?p.size*(1+(2.8-p.life)*.19)*Math.min(1,p.life*4):0);
   transform.updateMatrix();bubbles.setMatrixAt(i,transform.matrix);
  });
  bubbles.instanceMatrix.needsUpdate=true;
 }
 return {root,animate,reset};
}

export function setupDive(renderer,save,refresh,restore,town){
 const $=id=>document.getElementById(id),dialog=$('diveDialog'),view=$('diveView'),status=$('diveStatus'),meter=$('diveCount');
 const camera=new T.PerspectiveCamera(62,1,.03,65),ray=new T.Raycaster(),aim=new T.Vector2(),held=new Set();
 const position=new T.Vector3(),look=new T.Vector3(),screen=new T.Vector3();
 const pickupPrompt=$('divePickup'),reach=2.1;
 let nearby=null,nextScan=0;
 let diver,lake,parent,busy=false,retry=null,yaw=0,pitch=-.40,height=1.1,lastW=0,lastH=0,pointer,px,py,startX,startY,dragged;
 const directions={KeyQ:'sink',KeyE:'rise',KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
 function updateCount(){const count=save.state.wallet?.diveJob?.balls||0;meter.textContent=count%5+'/5 balls · '+(save.state.wallet?.credits||0)+' coins'}
 async function collect(ball){
  if(busy||!dialog.open)return;
  if(retry&&retry.ball!==ball){status.textContent='Pick up the previous ball again to finish saving it.';return}
  const event=retry?.event||crypto.randomUUID();busy=true;nearby=null;pickupPrompt.hidden=true;
  try{const earned=await save.update(s=>creditRecovery(s,event));lake.place(ball);retry=null;refresh();updateCount();status.textContent=earned?'Five balls recovered · +5 coins':'Golf ball recovered'}
  catch{retry={ball,event};status.textContent='Could not save the recovery. Try again.'}
  finally{busy=false;nextScan=0}
 }
 function leave(){if(!busy)dialog.close()}
 dialog.oncancel=e=>{e.preventDefault();leave()};$('diveExit').onclick=leave;
 dialog.onclose=()=>{held.clear();pointer=null;retry=null;parent.append(renderer.domElement);restore();town.keys.clear()};
 dialog.addEventListener('keydown',e=>{
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){
   e.preventDefault();e.stopPropagation();
   if(!e.repeat&&!busy){scanNearby();if(nearby)collect(nearby)}
   return;
  }
  if(directions[e.code]){e.preventDefault();held.add(directions[e.code])}
 });
 window.addEventListener('keyup',e=>held.delete(directions[e.code]));window.addEventListener('blur',()=>held.clear());
 for(const b of dialog.querySelectorAll('[data-swim]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.swim)};
  b.onlostpointercapture=()=>held.delete(b.dataset.swim);
 }
 function scanNearby(){
  nearby=null;
  let best=reach*reach;
  for(const ball of lake.balls){
   const distance=position.distanceToSquared(ball.position);
   if(distance>best||(retry&&retry.ball!==ball))continue;
   screen.copy(ball.position).project(camera);
   if(Math.abs(screen.x)>1||Math.abs(screen.y)>1||Math.abs(screen.z)>1)continue;
   aim.set(screen.x,screen.y);ray.setFromCamera(aim,camera);
   ray.far=camera.position.distanceTo(ball.position)-ball.scale.x;
   if(ray.intersectObjects([lake.rocks,lake.floor,diver.root],true).length)continue;
   nearby=ball;best=distance;
  }
  pickupPrompt.hidden=!nearby;
 }
 function pickBall(x,y){
  const rect=view.getBoundingClientRect();
  aim.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2);
  ray.setFromCamera(aim,camera);ray.far=5.1;
  const hit=ray.intersectObjects(lake.balls,false)[0];
  if(!hit)return;
  const obstacle=ray.intersectObjects([lake.rocks,lake.floor,diver.root],true)[0];
  if(obstacle&&obstacle.distance<hit.distance)return;
  if(position.distanceTo(hit.object.position)>reach){status.textContent='Swim a little closer to that ball.';return}
  collect(hit.object);
 }
 view.onpointerdown=e=>{
  if(pointer!=null||e.button!==0)return;
  pointer=e.pointerId;px=startX=e.clientX;py=startY=e.clientY;dragged=false;
  view.setPointerCapture(pointer);view.focus();
 };
 view.onpointermove=e=>{
  if(e.pointerId!==pointer)return;
  if(!dragged&&Math.hypot(e.clientX-startX,e.clientY-startY)<6)return;
  dragged=true;yaw-=(e.clientX-px)*.006;pitch=clamp(pitch-(e.clientY-py)*.005,-1.32,.63);px=e.clientX;py=e.clientY;
 };
 view.onpointerup=e=>{
  if(e.pointerId!==pointer)return;
  pointer=null;
  if(!dragged&&Math.hypot(e.clientX-startX,e.clientY-startY)<6)pickBall(e.clientX,e.clientY);
 };
 view.onpointercancel=view.onlostpointercapture=e=>{if(e.pointerId===pointer)pointer=null};
 function open(){
  if(dialog.open||town.driving)return;lake??=buildLake();diver??=makeDiver(lake.scene);diver.reset();nearby=null;pickupPrompt.hidden=true;nextScan=0;parent=renderer.domElement.parentElement;view.prepend(renderer.domElement);town.keys.clear();
  yaw=0;pitch=-.4;height=1.1;position.set(0,bed(0,12)+height,12);held.clear();lastW=lastH=0;status.textContent='Search the gravel and the edges of the weeds.';updateCount();dialog.showModal();view.focus();
 }
 function step(dt){
  if(!dialog.open)return false;
  const w=view.clientWidth,h=view.clientHeight;if(w&&h&&(w!==lastW||h!==lastH)){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();lastW=w;lastH=h}
  const turn=Number(held.has('left'))-Number(held.has('right')),speed=(Number(held.has('up'))-Number(held.has('down')))*2.7;
  yaw+=turn*1.65*dt;
  const p=position;p.x-=Math.sin(yaw)*speed*dt;p.z-=Math.cos(yaw)*speed*dt;
  const r=Math.hypot(p.x,p.z);if(r>radius){p.x*=radius/r;p.z*=radius/r}
  height=clamp(height+(Number(held.has('rise'))-Number(held.has('sink')))*dt,.36,3.9);
  p.y=T.MathUtils.damp(p.y,bed(p.x,p.z)+height,8,dt);
  diver.root.position.copy(p);diver.root.rotation.y=yaw;diver.root.rotation.order='YXZ';diver.root.rotation.x=pitch*.19;
  diver.animate(dt,!!speed||held.has('rise')||held.has('sink'),turn);
  const back=2.15,side=.46,sin=Math.sin(yaw),cos=Math.cos(yaw);
  camera.position.set(p.x+back*sin+side*cos,p.y+.82,p.z+back*cos-side*sin);
  camera.position.y=Math.max(camera.position.y,bed(camera.position.x,camera.position.z)+.24);
  look.set(p.x-1.7*sin,p.y+1.7*Math.tan(pitch),p.z-1.7*cos);camera.lookAt(look);
  camera.updateMatrixWorld();lake.animate(dt);renderer.render(lake.scene,camera);
  nextScan-=dt;
  if(!busy&&nextScan<=0){scanNearby();nextScan=.12}
  if(nearby){
   screen.copy(nearby.position).project(camera);
   pickupPrompt.style.left=((screen.x+1)*50)+'%';
   pickupPrompt.style.top=((1-screen.y)*50)+'%';
  }
  return true;
 }
 return {open,step};
}
