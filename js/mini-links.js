import * as T from 'three';
const names=['Peppermint Gate','Clockwork Alley','Moon Portal','Ribbon Run','Copper Bells','Cloud Arch','Lantern Walk','Double Scoop','Golden Key','Pinwheel Parade','Mint Maze','Saturn Ring','Candy Crossing','Brass Arcade','Northern Lights','Coral Canyon','Royal Ribbon','The Grand Carousel'];
export const miniHoles=names.map((name,i)=>{
 const length=11+(i*7%13),width=3.3+(i%3)*.55,pin=(i%3-1)*1.35;
 return {name,par:i%3===0?2:3,hint:'Bank a putt off the rails or find a gap.',route:[[0,0,width,0],[length,pin,width,0]],green:[width,3],water:[],sand:[],miniWidth:width};
});
export function miniRails(h,i){
 const d=h.route[1][0],w=h.miniWidth,rails=[[-w-.12,70-d/2,.24,d+4],[w+.12,70-d/2,.24,d+4],[0,72.1,w*2+.48,.2],[0,67.9-d,w*2+.48,.2]];
 const n=1+i%3;
 for(let k=0;k<n;k++){
  const side=(k+i)%2?1:-1,z=70-d*(k+1)/(n+1),span=w*(.68+(i%4)*.14);
  rails.push([side*(w-span/2),z,span,.32]);
 }
 return rails;
}
export function bankMiniBall(rails,p,v,ox,oz){
 for(const [x,z,w,d] of rails){
  const a=w/2+.025,b=d/2+.025;
  if(Math.abs(p.x-x)>=a||Math.abs(p.z-z)>=b)continue;
  if(Math.abs(ox-x)>=a){p.x=x+Math.sign(ox-x)*a;v.x*=-.82}
  else if(Math.abs(oz-z)>=b){p.z=z+Math.sign(oz-z)*b;v.z*=-.82}
 }
}
export function dressMini(world){
 const i=world.holeIndex,h=world.hole,d=world.length,w=h.miniWidth;
 const accents=[0xe58279,0x5196a0,0xa083c2,0xe2ac56,0x87b879,0x759ed1],color=accents[i%6];
 const shape=(geometry,c,x,y,z)=>{const m=world.mesh(geometry,world.mat(c));m.position.set(x,y,z);return m};
 const box=(x,y,z,w,h,d,c)=>shape(new T.BoxGeometry(w,h,d),c,x,y,z);
 box(0,.04,70-d/2,2*w,.05,d+4,0x519569);
 world.miniRails=miniRails(h,i);
 for(const [x,z,width,depth] of world.miniRails){box(x,.18,z,width,.29,depth,color);box(x,.34,z,width,.04,depth,0xffe9bf)}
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
