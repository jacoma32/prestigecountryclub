import * as T from 'three';

const open='The Open',museum='USGA Golf Museum and Library';
export const exhibits=[
 ['The Challenge Belt','belt','The first Open at Prestwick in 1860 awarded a leather belt with a silver buckle. Young Tom Morris won it outright with his third straight victory in 1870.',open],
 ['The Claret Jug','jug','Tom Kidd received the finished silver pitcher in 1873. It became the trophy known around the world as the Claret Jug.',open],
 ['Ouimet’s irons','irons','Francis Ouimet used these irons during his victory at the 1913 U.S. Open. The original clubs are preserved in the USGA collection.',museum],
 ['Calamity Jane II','blade','Bobby Jones gave his putter a name. Calamity Jane II is one of the best-known named clubs in the USGA collection.',museum],
 ['Hogan’s 1-iron','longiron','Ben Hogan carried this long iron at Merion in the 1950 U.S. Open. Its small head and low loft demanded a precise strike.',museum],
 ['Palmer’s visor','visor','Arnold Palmer wore this style of visor at the 1960 U.S. Open. His visor from that championship survives in the museum collection.',museum],
 ['Hutchison’s Masters bag','bag','Jock Hutchison’s bag and clubs from the 1962 Masters entered the Hall of Fame collection together.',museum],
 ['Miller’s irons','set','Johnny Miller’s clubs from the 1973 U.S. Open are part of the USGA collection. Displayed together, they show the progression of loft through an iron set.',museum],
 ['Woods’s wedge','wedge','Tiger Woods used the original wedge at the 2000 U.S. Open. The angled face of a wedge helps lift the ball on short approaches.',museum],
 ['Irwin’s tour medal','medal','The collection includes eight gold medals from PGA Tour events won by Hale Irwin. This exhibit illustrates one of those awards.',museum],
 ['Apollo 14 Moon Club','moon','In 1971 Alan Shepard attached a 6-iron head to a lunar sampling tool. He used it to hit two golf balls on the Moon.',museum],
 ['The Shuttle Putter','shuttle','Astronaut Brian Duffy took a putter into orbit. The club later joined Shepard’s Moon Club in the USGA collection.',museum],
 ['Duffy’s space golf ball','ball','A Precept golf ball traveled aboard the space shuttle with Brian Duffy’s putter. Both were preserved after the flight.',museum],
 ['The shuttle pouch','pouch','The canvas pouch associated with Duffy’s space golf equipment is part of the museum collection.',museum],
 ['Shuttle headcover','cover','Duffy’s putter headcover survives alongside the club. A headcover protects the striking surface during transport.',museum],
 ['The Reddy Tee','tee','In the early 1920s William Lowell developed the Reddy Tee. Manufactured tees helped replace hand-shaped mounds of wet sand.',museum],
 ['Sand tee mold','mold','Courses once provided wet sand at the tee. A golfer could press it into a cone-shaped mold to make a small support for the ball.',museum],
 ['The Stimpmeter','ramp','A ball released from a notch rolls down a grooved ramp. Measuring its rollout gives greenkeepers a repeatable way to compare putting speeds.',museum],
 ['Snead’s ball marker','marker','Sam Snead owned a tombstone-shaped marker bearing the words “Here lies Sam Snead.” It marked the spot where his ball rested.',museum],
 ['Dinah Shore record','record','Record albums featuring Dinah Shore’s songs are preserved in the World Golf Hall of Fame collection. They recall her career in entertainment as well as her place in golf.',museum]
];

export function makeReplica(kind){
 const g=new T.Group(),silver=0xbbc3c2,wood=0x815638,gold=0xc9a458;
 function add(geo,color,x,y,z,metal=false){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:metal?.45:.03,roughness:metal?.34:.63}));
  m.position.set(x,y,z);g.add(m);return m;
 }
 const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),c,x,y,z);
 const disk=(x,y,z,r,h,c)=>add(new T.CylinderGeometry(r,r,h,48),c,x,y,z,true);
 const orb=(x,y,z,r,c)=>add(new T.SphereGeometry(r,24,16),c,x,y,z);
 function club(x,y,h,loft,shaftColor,headWidth){
  const shaft=box(x,y+h/2,0,.024,h,.024,shaftColor);shaft.rotation.z=-.16;
  box(x+.068*h,y+h*.91,0,.049,h*.22,.049,0x373534).rotation.z=-.16;
  const head=box(x-.08*h+.06,y,.01,headWidth,.09,.064,silver);head.rotation.x=loft;
 }
 if(['irons','blade','longiron','set','wedge','moon','shuttle'].includes(kind)){
  const count=kind==='irons'?3:kind==='set'?5:1;
  for(let i=0;i<count;i++)club((i-(count-1)/2)*.22,0,kind==='longiron'?1.52:1.23-i*.041,kind==='wedge'?.8:kind==='blade'?0:.28,['irons','blade'].includes(kind)?wood:silver,kind==='shuttle'?.36:.24);
  if(kind==='moon'){box(.06,.87,0,.065,.17,.065,silver);orb(.3,.045,.03,.045,0xeee9de)}
 }else if(kind==='belt'){
  const ring=add(new T.CylinderGeometry(.56,.56,.24,48,1,true),0x803b2e,0,.16,0);ring.scale.z=.68;ring.material.side=T.DoubleSide;
  box(0,.16,.38,.32,.22,.045,silver);for(const x of [-.34,.34])orb(x,.16,.3,.064,silver);
 }else if(kind==='jug'){
  const profile=[[.25,0],[.29,.06],[.12,.12],[.11,.22],[.25,.36],[.3,.55],[.21,.78],[.12,.88],[.16,1],[.22,1.06]];
  add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),48),silver,0,0,0,true);
  add(new T.TorusGeometry(.16,.027,10,32),silver,.24,.73,0,true).scale.y=1.5;
 }else if(kind==='visor'){
  const band=add(new T.CylinderGeometry(.4,.44,.18,40,1,true),0xeee9d7,0,.19,0);band.material.side=T.DoubleSide;
  orb(0,.09,.32,.42,0xe6dfcc).scale.set(1,.12,.7);
 }else if(kind==='bag'||kind==='cover'||kind==='pouch'){
  const bag=kind==='bag',cover=kind==='cover';
  orb(0,bag?.48:.31,0,.36,bag?0x684530:cover?0x384e5f:0xb9a379).scale.set(1,bag?1.5:1,.7);
  box(0,.35,.22,.43,.28,.08,bag?wood:cover?0x9ba7a4:0xa79570);
  if(bag)for(let i=0;i<4;i++)club(i*.12-.18,.55,.65+i*.055,.35,silver,.15);
  else disk(0,.57,0,.23,.06,cover?0xe1dfd3:wood);
 }else if(kind==='medal'||kind==='record'){
  const record=kind==='record';disk(0,.49,0,.46,.045,record?0x242424:gold).rotation.x=Math.PI/2;
  for(const r of record?[.27,.32,.38,.43]:[.38,.42])add(new T.TorusGeometry(r,.008,6,60),record?0x424242:gold,0,.49,.029,true);
  disk(0,.49,.033,record?.14:.16,.015,record?0xbb7159:0xd8b76c).rotation.x=Math.PI/2;
 }else if(kind==='ball'){orb(0,.30,0,.3,0xf2eee3);box(0,.31,.292,.18,.021,.009,0x453d3a)}
 else if(kind==='tee'||kind==='mold'){
  add(new T.ConeGeometry(kind==='tee'?.15:.32,kind==='tee'?.72:.49,32),kind==='tee'?0xb24c3a:silver,0,.37,0).rotation.z=kind==='tee'?Math.PI:0;
  if(kind==='tee')disk(0,.725,0,.15,.037,0xbd4b36);
 }else if(kind==='ramp'){for(const x of [-.07,.07])box(x,.22,0,.14,.036,1.4,silver).rotation.set(-.22,0,x>0?.28:-.28);orb(0,.32,-.43,.054,0xf2eee3)}
 else{box(0,.21,0,.44,.4,.07,0x888781);disk(0,.41,0,.22,.07,0x888781).rotation.x=Math.PI/2;box(0,.28,.051,.22,.024,.014,0x40403f)}
 return g;
}

export function inspectReplica(town,entry){
 town.speak(entry[0],'');
 const body=document.getElementById('villageBody'),photo=document.createElement('img'),text=document.createElement('p');
 photo.src=new URL('../assets/museum/'+entry[1]+'.webp',import.meta.url).href;
 photo.alt='Illustrated replica of '+entry[0];
 text.textContent=entry[2]+'  Source: '+entry[3]+'.';const panel=document.createElement('div');panel.className='exhibit-view';
 panel.append(photo,text);body.append(panel);
}
