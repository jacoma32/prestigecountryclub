// The postcard routes have their own scorecards and landing corridors.
export const postcardCourses=[
 ['royal','Royal at Sunrise',0xf6cea5,4,'Orchard','Terrace'],
 ['ocean','Coastal Sunset',0xf4ad91,10,'Harbour','Headland'],
 ['summit','Summit Afterglow',0xe9b4a6,7,'Aspen','Saddle'],
 ['misty','Misty Twilight',0xb0abc9,8,'Granite','Lookout'],
 ['dunes','Desert Sundown',0xf1b281,12,'Arroyo','Mesa']
];
export function addPostcardCourses(courses){
 const pars=[4,3,5,4,4,3,5,4,4,4,5,3,4,4,5,3,4,4];
 for(const [index,[biome,name,sky,wind,front,back]] of postcardCourses.entries()){
  const holes=pars.map((par,i)=>{
   const seed=(i+2)*(index+3),length=(par===3?78:par===4?182:252)+(seed*7)%39;
   const side=(i+index)%2?1:-1,bend=side*(10+seed%24),pin=biome==='ocean'?-10-seed%12:side*(seed%19);
   const rise=biome==='summit'||biome==='misty'?5+seed%11:1+seed%3;
   const route=[[0,0,10,0],[length*.32,bend*.45,14+seed%5,rise*.4],[length*.68,bend,13+seed%6,rise],[length,pin,9,rise*(i%2?.55:1.3)]];
   const sand=[[bend-side*13,length*.68,5,8],[pin+side*12,length-4,4,6]];
   const water=(biome==='ocean'||(biome==='royal'&&i%4===1))?[[bend+side*22,length*.53,9,13]]:[];
   return {name:(i<9?front:back)+' '+['Gate','Bend','Crossing','Shelf','Rise','Reach','Corner','Crest','Approach'][i%9],par,route,sand,water,green:[8+seed%4,8+i%5],hint:side>0?'Favor the right landing area before turning toward the green.':'Follow the left bend into the approach.'};
  });
  courses[biome+'-sky']={...courses[biome],name,biome,sky,wind,holes};
 }
}
