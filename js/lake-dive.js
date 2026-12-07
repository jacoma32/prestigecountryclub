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

export function setupDive(renderer,save,refresh,restore,town){
 const $=id=>document.getElementById(id),dialog=$('diveDialog'),view=$('diveView'),take=$('diveTake'),status=$('diveStatus'),meter=$('diveCount');
 const camera=new T.PerspectiveCamera(62,1,.03,65),ray=new T.Raycaster(),aim=new T.Vector2(),held=new Set();
 let lake,parent,target,busy=false,retry=null,yaw=0,pitch=-.40,height=1.1,lastW=0,lastH=0,pointer,px,py;
 const directions={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
 function updateCount(){const count=save.state.wallet?.diveJob?.balls||0;meter.textContent=count%5+'/5 balls · '+(save.state.wallet?.credits||0)+' coins'}
 async function collect(){
  if(busy||!dialog.open)return;const ball=retry?.ball||target;if(!ball)return;
  const event=retry?.event||crypto.randomUUID();busy=true;take.disabled=true;
  try{const earned=await save.update(s=>creditRecovery(s,event));lake.place(ball);target=null;retry=null;refresh();updateCount();status.textContent=earned?'Five balls recovered · +5 coins':'Golf ball recovered'}
  catch{retry={ball,event};status.textContent='Could not save the recovery. Try again.'}
  finally{busy=false;take.disabled=false}
 }
 function leave(){if(!busy)dialog.close()}
 dialog.oncancel=e=>{e.preventDefault();leave()};$('diveExit').onclick=leave;take.onclick=collect;
 dialog.onclose=()=>{held.clear();pointer=null;target=retry=null;parent.append(renderer.domElement);restore();town.keys.clear()};
 dialog.addEventListener('keydown',e=>{
  if(directions[e.code]){e.preventDefault();held.add(directions[e.code])}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)collect()}
 });
 window.addEventListener('keyup',e=>held.delete(directions[e.code]));window.addEventListener('blur',()=>held.clear());
 for(const b of dialog.querySelectorAll('[data-swim]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.swim)};
  b.onlostpointercapture=()=>held.delete(b.dataset.swim);
 }
 view.onpointerdown=e=>{if(pointer!=null)return;pointer=e.pointerId;px=e.clientX;py=e.clientY;view.setPointerCapture(pointer);view.focus()};
 view.onpointermove=e=>{if(e.pointerId!==pointer)return;yaw-=(e.clientX-px)*.006;pitch=clamp(pitch-(e.clientY-py)*.005,-1.32,.63);px=e.clientX;py=e.clientY};
 view.onlostpointercapture=()=>{pointer=null};
 function open(){
  if(dialog.open||town.driving)return;lake??=buildLake();parent=renderer.domElement.parentElement;view.prepend(renderer.domElement);town.keys.clear();
  yaw=0;pitch=-.4;height=1.1;camera.position.set(0,bed(0,12)+height,12);held.clear();lastW=lastH=0;status.textContent='Search the gravel and the edges of the weeds.';updateCount();take.disabled=true;dialog.showModal();view.focus();
 }
 function step(dt){
  if(!dialog.open)return false;
  const w=view.clientWidth,h=view.clientHeight;if(w&&h&&(w!==lastW||h!==lastH)){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();lastW=w;lastH=h}
  const turn=Number(held.has('left'))-Number(held.has('right')),speed=(Number(held.has('up'))-Number(held.has('down')))*2.7;
  yaw+=turn*1.65*dt;camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);
  const p=camera.position;p.x-=Math.sin(yaw)*speed*dt;p.z-=Math.cos(yaw)*speed*dt;
  const r=Math.hypot(p.x,p.z);if(r>radius){p.x*=radius/r;p.z*=radius/r}
  height=clamp(height+(Number(held.has('rise'))-Number(held.has('sink')))*dt,.36,3.9);
  p.y=T.MathUtils.damp(p.y,bed(p.x,p.z)+height,8,dt);
  camera.updateMatrixWorld();lake.animate(dt);renderer.render(lake.scene,camera);
  ray.setFromCamera(aim,camera);ray.far=2.1;target=ray.intersectObjects(lake.balls,false)[0]?.object;
  if(target){const blockers=ray.intersectObjects([lake.rocks,lake.floor],false);if(blockers.length&&blockers[0].distance+.03<ray.ray.origin.distanceTo(target.position)-.071)target=null}
  take.disabled=busy||(!target&&!retry);take.textContent=retry?'Retry recovery':'Collect ball';view.classList.toggle('in-reach',!!target);
  return true;
 }
 return {open,step};
}
