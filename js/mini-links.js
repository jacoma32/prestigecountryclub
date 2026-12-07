import * as T from 'three';
const names=['Peppermint Gate','Clockwork Alley','Moon Portal','Ribbon Run','Copper Bells','Cloud Arch','Lantern Walk','Double Scoop','Golden Key','Pinwheel Parade','Mint Maze','Saturn Ring','Candy Crossing','Brass Arcade','Northern Lights','Coral Canyon','Royal Ribbon','The Grand Carousel'];
export const miniHoles=names.map((name,i)=>{
 const length=11+(i*7%13),width=3.3+(i%3)*.55,pin=(i%3-1)*1.35;
 return {name,contour:i%4,difficulty:i/17,par:i%3===0?2:3,hint:['Roll over the ridge with enough pace to clear the crest.','The lane banks sideways. Start your putt on the high side.','Control the pace over both rises.','The bank changes direction halfway down the lane.'][i%4],route:[[0,0,width,0],[length,pin,width,0]],green:[width,3],water:[],sand:[],miniWidth:width};
});
export function miniRails(h,i){
 const d=h.route[1][0],w=h.miniWidth,rails=[[-w-.12,70-d/2,.24,d+4],[w+.12,70-d/2,.24,d+4],[0,72.1,w*2+.48,.2],[0,67.9-d,w*2+.48,.2]];
 const n=1+i%3;
 for(let k=0;k<n;k++){
  const side=(k+i)%2?1:-1,z=70-d*(k+1)/(n+1),span=w*(.73+(i%4)*.14+i/42);
  rails.push([side*(w-span/2),z,span,.32]);
 }
 return rails;
}
// End slopes ease to zero so a ball can settle at the tee and beside the cup.
export function miniHeight(h,x,z){
 const t=Math.max(0,Math.min(1,(70-z)/h.route[1][0])),side=Math.max(-1,Math.min(1,x/h.miniWidth));
 const wave=Math.sin(Math.PI*t)**2,amp=.32+.36*h.difficulty;
 switch(h.contour){
  case 0:return amp*wave;
  case 1:return amp*wave*(.82+.76*side);
  case 2:return amp*Math.sin(2*Math.PI*t)**2*(.72+.24*side);
  default:return amp*wave*(.83+.78*side*Math.cos(Math.PI*t));
 }
}
export const miniCupRadius=.105;
export function miniCupCapture(pin,x,z,ox,oz,v){
 const dx=x-ox,dz=z-oz,length=dx*dx+dz*dz;
 const t=length?Math.max(0,Math.min(1,((pin.x-ox)*dx+(pin.z-oz)*dz)/length)):0;
 const offset=Math.hypot(ox+dx*t-pin.x,oz+dz*t-pin.z);
 const radius=miniCupRadius-.009;
 return offset<radius && Math.hypot(v.x,v.z)<2.35*Math.sqrt(1-(offset/radius)**2);
}
export function bankMiniBall(rails,p,v,ox,oz){
 for(const [x,z,w,d] of rails){
  const a=w/2+.025,b=d/2+.025;
  if(Math.abs(p.x-x)>=a||Math.abs(p.z-z)>=b)continue;
  if(Math.abs(ox-x)>=a){p.x=x+Math.sign(ox-x)*a;v.x*=-.73;v.z*=.94}
  else if(Math.abs(oz-z)>=b){p.z=z+Math.sign(oz-z)*b;v.z*=-.73;v.x*=.94}
 }
}
// Place each feature between two rail stations. Its stone plinth is also its collision footprint.
export function laneFeatures(h,i){
 const count=1+i%3,station=Math.floor(count/2)+.5;
 const z=70-h.route[1][0]*station/(count+1),side=i%2?1:-1;
 if(i%3===0)return [-1,1].map(k=>({kind:'arch',x:k*1.05,z,r:.34}));
 if(i%3===1)return [{kind:'tower',x:side*.68,z,r:.58}];
 return [-1,1].map(k=>({kind:'lantern',x:k*(1.22+i*.012),z:z+k*.48,r:.33}));
}
export function bankFeature(posts,p,v,ballRadius){
 for(const post of posts){
  const dx=p.x-post.x,dz=p.z-post.z,dist=Math.hypot(dx,dz),limit=post.r+ballRadius;
  if(dist>=limit)continue;
  const nx=dist?dx/dist:1,nz=dist?dz/dist:0;
  p.x=post.x+nx*limit;p.z=post.z+nz*limit;
  const inward=v.x*nx+v.z*nz;
  if(inward<0){v.x=.95*(v.x-inward*nx)-.68*inward*nx;v.z=.95*(v.z-inward*nz)-.68*inward*nz}
 }
}
export function dressMini(world){
 const i=world.holeIndex,h=world.hole,d=world.length,w=h.miniWidth;
 const accents=[0xe58279,0x5196a0,0xa083c2,0xe2ac56,0x87b879,0x759ed1],color=accents[i%6];
 const shape=(geometry,c,x,y,z)=>{const m=world.mesh(geometry,world.mat(c));m.position.set(x,y,z);return m};
 const box=(x,y,z,w,h,d,c)=>shape(new T.BoxGeometry(w,h,d),c,x,y,z);
 // Deform both the carpet and its edging against the same surface used by the ball.
 function contoured(geo,x,y,z,c,turf=false){
  const v=geo.attributes.position,colors=[];
  for(let n=0;n<v.count;n++){
   const px=x+v.getX(n),pz=z+v.getZ(n);
   v.setXYZ(n,px,y+v.getY(n)+miniHeight(h,px,pz),pz);
   if(turf){const shade=.94+.045*Math.cos((70-pz)*Math.PI/1.4);colors.push(shade,shade,shade)}
  }
  geo.computeVertexNormals();const mat=world.mat(c);
  if(turf){geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));mat.vertexColors=true}
  world.mesh(geo,mat);
 }
 const carpet=new T.PlaneGeometry(2*w,d+4,16,Math.ceil((d+4)*4));carpet.rotateX(-Math.PI/2);
 contoured(carpet,0,.065,70-d/2,0x519569,true);
 world.miniRails=miniRails(h,i);
 for(const [x,z,width,depth] of world.miniRails){const nx=Math.ceil(width*2),nz=Math.ceil(depth*2);contoured(new T.BoxGeometry(width,.29,depth,nx,1,nz),x,.18,z,color);contoured(new T.BoxGeometry(width,.04,depth,nx,1,nz),x,.34,z,0xffe9bf)}
 const posts=world.miniPosts=laneFeatures(h,i);
 const stone=0xcebea0,metal=0x465652,glass=0xffcf7c;
 function drum(x,y,z,top,bottom,height,c){return shape(new T.CylinderGeometry(top,bottom,height,24),c,x,y,z)}
 const archY=1.12+Math.max(...posts.map(p=>miniHeight(h,p.x,p.z)));
 for(const {kind,x,z,r} of posts){
  const y=.065+miniHeight(h,x,z);
  drum(x,y+.085,z,r,r,.20,stone);drum(x,y+.225,z,r*.83,r*.93,.10,0x988775);
  if(kind==='arch'){
   drum(x,(archY+y+.25)/2,z,.22,.26,archY-y-.25,stone);
   drum(x,archY-.07,z,.30,.28,.14,0xac987b);
  }else if(kind==='tower'){
   drum(x,y+.98,z,.30,.47,1.46,0xe6d5ae);
   drum(x,y+1.18,z,.355,.37,.14,color);
   drum(x,y+1.75,z,.40,.33,.13,metal);
   drum(x,y+2.00,z,.25,.25,.41,glass);
   for(let j=0;j<6;j++){const a=j*Math.PI/3;drum(x+.26*Math.cos(a),y+2,z+.26*Math.sin(a),.026,.026,.45,metal)}
   shape(new T.ConeGeometry(.42,.34,12),color,x,y+2.37,z);
  }else{
   drum(x,y+.68,z,.068,.095,.85,metal);drum(x,y+1.11,z,.22,.11,.14,metal);
   drum(x,y+1.34,z,.19,.16,.35,glass);shape(new T.ConeGeometry(.28,.24,8),metal,x,y+1.63,z);
  }
 }
 if(posts[0].kind==='arch'){
  for(let j=0;j<11;j++){
   const a=(j+.5)*Math.PI/11;
   const block=box(1.05*Math.cos(a),archY+1.05*Math.sin(a),posts[0].z,.32,j===5?.34:.27,.44,j===5?0xe8d8b5:stone);
   block.rotation.z=a+Math.PI/2;
  }
 }
 const mid=70-d*.53;
 if(i%3===0){
  for(const side of [-1,1]){
   const x=side*(w+1.15);box(x,1.35,mid,.5,2.7,.55,0xffdfab);
   for(let k=0;k<6;k++){const arm=box(x,2.7,mid+.3,.22,2.5,.12,k%2?color:0xffe6ad);arm.rotation.z=k*Math.PI/6}
   shape(new T.SphereGeometry(.23,14,10),color,x,2.7,mid+.47);
  }
 }else if(i%3===1){
  for(let k=0;k<5;k++){const x=(k%2?1:-1)*(w+.8),z=69-d*k/5;box(x,1,z,.12,2,.12,0xffefd4);shape(new T.SphereGeometry(.69,18,12),accents[(i+k)%6],x,2.2,z)}
 }else{
  for(let k=0;k<2;k++){const ring=shape(new T.TorusGeometry(w+.35,.18,10,48),k?0xf1c477:color,0,.18,mid-k*2.25);ring.castShadow=true}
 }
 for(let k=0;k<7;k++){const x=(k%2?1:-1)*(w+4+(k%3)*1.4),z=72-d*k/6;shape(new T.ConeGeometry(1.2,3.4,8),0x60875f,x,1.6,z)}
}
