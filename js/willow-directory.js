import {brandedGear} from './pro-shop-catalog.js?v=brandgear1';
const names=[...new Set(brandedGear.map(item=>item.brand))].sort((a,b)=>a.localeCompare(b));
// Keep the central blocks open around the promenade and leave a gap between shop roofs.
const shopRows=[
 [[286,-71],[311,-71],[336,-71],[360,-71],[510,-71],[416,-71],[442,-71]],
 [[286,-34],[311,-34],[334,-34],[355,-35],[516,-34],[382,-71],[442,-34]],
 [[286,33],[311,33],[334,33],[355,34],[550,33],[380,70],[442,33]],
 [[286,70],[311,70],[336,70],[360,70],[513,70],[416,70],[442,70]]
].flat();
// Group neighboring doors by what a player is shopping for. Coordinates remain
// shared by the street scene, map, deliveries and shop entrances.
const tenants=[
 'adidas','Nike','PUMA','FootJoy','Bridgestone','TravisMathew','Under Armour',
 'Bettinardi','L.A.B. Golf','Odyssey','Scotty Cameron','Jones','Peter Millar','Cleveland Golf',
 'TaylorMade','PING','Callaway','Mizuno','Vice Golf','Srixon','Titleist',
 'Cobra','Wilson','Tour Edge','RLX Ralph Lauren','VESSEL','Sun Mountain'
];
const addresses=new Map(tenants.map((brand,i)=>[brand,shopRows[i]]));
export const merchants=names.map((brand,i)=>{
 const [x,z]=addresses.get(brand)||shopRows[i];
 return {id:'wc-'+brand.toLowerCase().replace(/[^a-z0-9]+/g,'-'),brand,x,z};
});
export const venues=[
 {id:'willowClub',name:'Willow Creek Country Club',x:325,z:-1,w:32,d:16},
 {id:'willowInn',name:'Riverstone Hotel',x:546,z:-34},
 {id:'willowDining',name:'The Mill Kitchen',x:525,z:32},
 {id:'riverGear',name:'Heron Trail Outfitters',x:546,z:-71},
 {id:'millGoods',name:'Old Mill Mercantile',x:543,z:69}
];
export const creekCourses=[
 ['willow-bends','The River Bends','royal','River',0x94c4cd,4],
 ['willow-bluffs','Heron Bluffs','summit','Bluff',0xb0cbd8,9],
 ['willow-meadow','Mill Meadow','royal','Meadow',0xf0c49a,6]
];
export const creekRows=[-54,-16,18,49,87];
export const creekBridges=[18,87];
export const creekSquare=[395,1];
// The clock tower stands on a circular island. Creek Highway and the street north of it feed the ring.
export const creekRing={island:27,outer:39};
const [cx,cz]=creekSquare;
const mid=(creekRing.island+creekRing.outer)/2;
export const feederX=[cx-creekRing.outer-7,cx+creekRing.outer+7];
export const squareStreets=[
 [feederX[0],-16,feederX[0],cz],[feederX[0],cz,feederX[0],18],
 [feederX[1],-16,feederX[1],cz],[feederX[1],cz,feederX[1],18],
 [feederX[0],cz,cx-mid,cz],[cx+mid,cz,feederX[1],cz],
 [cx,-54,cx,cz-mid],[cx,cz+mid,cx,49],[cx,49,cx,87]
];
export const squareLane=Array.from({length:48},(_,i)=>[cx+Math.round(mid*Math.cos(i*Math.PI/24)*1000)/1000,cz+Math.round(mid*Math.sin(i*Math.PI/24)*1000)/1000]);
export function creekStreetRuns(z){
 const gap=feederX;
 if(z===-16)return [[269,gap[0]],[gap[1],462],[510,566]];
 if(z===18)return [[269,gap[0]],[gap[1],566]];
 return creekBridges.includes(z)?[[269,566]]:[[269,462],[510,566]];
}
export const creekAvenues=[269,462,566];
export const creekGoods=[
 {id:'wc-heron-cap',name:'Heron Trail field cap',slot:'hat',brand:'Heron Trail',price:55,color:'#526746',store:'riverGear'},
 {id:'wc-heron-bag',name:'River reed stand bag',slot:'bag',brand:'Heron Trail',price:120,color:'#758359',trim:'#beab78',stand:true,store:'riverGear'},
 {id:'wc-mill-shirt',name:'Millworker stripe polo',slot:'shirt',brand:'Old Mill',price:75,color:'#854737',pattern:'pinstripe',store:'millGoods'},
 {id:'wc-mill-ball',name:'Millpond blue golf ball',slot:'ball',brand:'Old Mill',price:40,color:'#8abfc9',store:'millGoods'}
];
export const creekGear=merchants.flatMap(({brand,id})=>{
 const stock=brandedGear.filter(i=>i.brand===brand);
 const base=stock.find(i=>['hat','bag','shirt','ball'].includes(i.slot))||stock[0];
 return [['River Blue','#406c81'],['Willow Green','#527453'],['Copper Mill','#945c47']].map(([name,color],i)=>({...base,id:id+'-'+i,name:base.name+' · '+name,price:Math.max(40,base.price)+15+i*5,color,accent:color,trim:color,store:id}));
}).concat(creekGoods);
export function addCreekCourses(courses){
 const pars=[4,3,5,4,4,3,5,4,4,5,3,4,4,5,4,3,4,4];
 creekCourses.forEach(([id,name,biome,theme,sky,wind],course)=>{
  const holes=pars.map((par,i)=>{
   const length=({3:95,4:194,5:278})[par]+(i*13+course*11)%31;
   const side=(i+course)%2?1:-1,bend=side*(course===2?9+i%7:19+i%14),pin=-side*(5+i%11);
   const rise=course===1?7+i%8:course===2?1:2;
   const route=[[0,0,11,0],[length*.30,bend*.4,17,rise*.3],[length*.64,bend,course===2?21:14,rise],[length,pin,9,course===1?-2:1]];
   const sand=[[pin+side*11,length-5,4,6],[bend-side*15,length*.63,5,9]];
   if(course===2)sand.push([bend+side*11,length*.49,4,6],[pin-side*12,length+3,3,5]);
   const water=course===0?[[bend+side*18,length*.53,9,25],[pin-side*14,length-10,7,13]]:course===2&&i%3===0?[[side*12,length*.35,8,12]]:[];
   return {name:theme+' '+['Reach','Crossing','Landing','Gate','Turn','Rise','Point','Hollow','Run'][i%9]+(i>=9?' West':''),par,route,green:[9+i%4,9+course],water,sand,hint:['Play the inside bend to leave the river behind.','Check the breeze before the downhill approach.','Aim between the staggered fairway bunkers.'][course]};
  });courses[id]={...courses[biome],name,biome,sky,wind,holes};
 });
}
