import {creekGear} from './willow-directory.js';
import {mealRefund,meals,menus} from './meals.js?v=wc3';
import {rememberScore} from './golf-badges.js';
import {spendPower} from './food-powers.js';
import {marketItem,marketStock,marketChange} from './market-catalog.js?v=greenwalk1';
import {customItem} from './club-design.js?v=shirt300';
import {playerSave} from './player-save.js?v=giftbatch1';

import {equipmentTypes} from './club-stats.js';
import {brandedGear} from './pro-shop-catalog.js?v=brandgear1';

// The clubhouse supports one local member per browser, including guest play before registration.
export const walletKey='prestiege-club-wallet-v1';
export const gearSections={shirt:'Polos',ball:'Golf balls',hat:'Hats',bag:'Golf bags',clubs:'Golf Clubs'};
export const clubTypes={clubs:'Complete sets',driver:'Drivers',wood:'Fairway woods',hybrid:'Hybrids',irons:'Irons',wedges:'Wedges',putter:'Putters'};
const legacyDefaults={shirt:'custom',ball:'white',hat:'club-cap',bag:'club-bag',clubs:'club-set'};
const defaults=Object.fromEntries(brandedGear.filter(item=>item.price===0).map(item=>[item.slot,item.id]));
export const catalog=[
 ...brandedGear,...creekGear,
 ...brandedGear.filter(i=>i.slot==='ball').flatMap(i=>[['Yellow','#f3df3a'],['Pink','#f184b5']].map(([color,hex])=>({...i,id:i.id+'-'+color.toLowerCase(),name:i.name+' · '+color,color:hex,price:Math.max(20,i.price)}))),
 {id:'pcc-village-cap',slot:'hat',brand:'PCC',name:'Members Crest Cap',price:75,color:'#214534'},
 {id:'pcc-village-polo',slot:'shirt',brand:'PCC',name:'Founders Stripe Polo',price:125,color:'#e5ddc7',pattern:'pinstripe',design:'stripes'},
 {id:'pcc-village-bag',slot:'bag',brand:'PCC',name:'Clubhouse Stand Bag',price:190,color:'#234738',trim:'#bd9a58',stand:true},
 ...['Laurel','Marina','Sandstone','Claret','Mist','Midnight','Honey','Ocean','Spruce'].map((name,i)=>({id:'pcc-polo-'+i,slot:'shirt',brand:'PCC',name:name+' Crest Polo',price:85+i*5,color:['#476844','#517b9d','#cdb98c','#803f49','#bbbfb1','#343e50','#b29855','#308082','#335c48'][i],design:['stripes','dots','solid','chevrons'][i%4]})),
 ...['Sand','Ocean','Claret','Pearl','Charcoal','Laurel'].map((name,i)=>({id:'pcc-cap-'+i,slot:'hat',brand:'PCC',name:name+' Crest Cap',price:60+i*5,color:['#c6b185','#4d7391','#7b3845','#dddacf','#444944','#465e40'][i],design:i%2?'solid':'stripes'})),
 ...['Links','Marina'].map((name,i)=>({id:'pcc-bag-'+i,slot:'bag',brand:'PCC',name:name+' Crest Bag',price:165+i*15,color:i?'#33556d':'#4d6045',trim:'#c3ab76',stand:true})),
 ...['Tour White','Sunrise','Glacier','Laurel','Coral'].map((name,i)=>({id:'pcc-ball-'+i,slot:'ball',brand:'PCC',name,price:35+i*5,color:['#fffcec','#ffd44c','#bce6f5','#c7df96','#ff9390'][i],design:['line','dots','rings','line','dots'][i]})),
 {id:'custom',slot:'shirt',name:'Creator polo',price:0,color:null},
 {id:'white',slot:'ball',name:'Classic white',price:0,color:'#f9f9f3'},
 {id:'links',slot:'shirt',name:'Links pinstripe',price:70,pattern:'pinstripe'},
 {id:'marina',slot:'shirt',name:'Marina sailor stripe',price:50,pattern:'breton'},
 {id:'claret',slot:'shirt',name:'Club twin stripe',price:90,pattern:'twin'},
 {id:'pane',slot:'shirt',name:'Windowpane check',price:65,pattern:'windowpane'},
 {id:'argyle',slot:'shirt',name:'Highland argyle',price:100,pattern:'argyle'},
 {id:'dot',slot:'shirt',name:'Tour microdot',price:45,pattern:'dot'},
 {id:'chevron',slot:'shirt',name:'Summit chevron',price:75,pattern:'chevron'},
 {id:'wave',slot:'shirt',name:'Ocean swell',price:85,pattern:'wave'},
 {id:'gingham',slot:'shirt',name:'Clubhouse gingham',price:60,pattern:'gingham'},
 {id:'links-cross',slot:'shirt',name:'Cross stitch',price:50,pattern:'cross'},
 {id:'scallop',slot:'shirt',name:'Deco scallop',price:95,pattern:'scallop'},
 {id:'pine',slot:'shirt',name:'Summit spruce',price:100,pattern:'spruce'},
 {id:'bolt',slot:'shirt',name:'Lightning bolts',price:90,pattern:'bolt'},
 {id:'flag',slot:'shirt',name:'Pin flags',price:80,pattern:'flag'},
 {id:'ruby',slot:'ball',name:'Cherry red',price:35,color:'#ed2442'},
 {id:'mint',slot:'ball',name:'Seafoam mint',price:40,color:'#76efb1'},
 {id:'cobalt',slot:'ball',name:'Cobalt blue',price:50,color:'#294ddd'},
 {id:'pink',slot:'ball',name:'Hot pink',price:45,color:'#ff319d'},
 {id:'jade',slot:'ball',name:'Deep jade',price:55,color:'#008c78'},
 {id:'gold',slot:'ball',name:'Marigold',price:40,color:'#ffc42d'},
 {id:'plum',slot:'ball',name:'Black cherry',price:60,color:'#621943'},
 {id:'pearl',slot:'ball',name:'Silver mist',price:50,color:'#afbcca'},
 {id:'lime',slot:'ball',name:'Electric lime',price:40,color:'#91ff19'},
 {id:'graphite',slot:'ball',name:'Graphite',price:65,color:'#414650'},
 {id:'tangerine',slot:'ball',name:'Tangerine',price:45,color:'#ff9d26'},
 {id:'violet',slot:'ball',name:'Orchid',price:55,color:'#d493ff'},
 {id:'lemon',slot:'ball',name:'Tour yellow',price:20,color:'#eaff35'},
 {id:'coral',slot:'ball',name:'Sunset coral',price:35,color:'#ff694b'},
 {id:'ice',slot:'ball',name:'Glacier blue',price:50,color:'#7adaff'},
 {id:'club-cap',slot:'hat',name:'Club cap',price:0,color:'#213b45'},
 {id:'sand-cap',slot:'hat',name:'Sandstone performance cap',price:40,color:'#e5d0aa'},
 {id:'pine-cap',slot:'hat',name:'Pine tour cap',price:55,color:'#22775a'},
 {id:'claret-cap',slot:'hat',name:'Claret twill cap',price:50,color:'#96293d'},
 {id:'club-bag',slot:'bag',name:'Club cart bag',price:0,color:'#202824',trim:'#3c4541'},
 {id:'coastal-bag',slot:'bag',name:'Coastal cart bag',price:95,color:'#235880',trim:'#d9eaf0'},
 {id:'saddle-bag',slot:'bag',name:'Saddle leather cart bag',price:125,color:'#844b2c',trim:'#dab276'},
 {id:'club-set',slot:'clubs',name:'Starter complete set',price:0},
 {id:'smoke-set',slot:'clubs',name:'Smoked chrome set',price:145,color:'#505d75',accent:'#567fde'},
 {id:'copper-set',slot:'clubs',name:'Brushed copper set',price:170,color:'#ce8b60',accent:'#773b26'}
];
const products=new Map(catalog.map(item=>[item.id,item]));
export const itemById=id=>products.get(id)??customItem(id);
const clubSlots=['clubs','driver','wood','hybrid','irons','wedges','putter'];
export function clubLoadout(equipped){
 const loadout={clubs:'club-set'};
 for(const slot of clubSlots){
  const item=itemById(equipped?.[slot]);
  if(item?.slot===slot)loadout[slot]=item.id;
 }
 return loadout;
}
export function clubChoice(loadout,type){
 const slot=typeof type==='string'&&type.startsWith('iron')?'irons':['pitching','approach','wedge','lob'].includes(type)?'wedges':type;
 return itemById(loadout?.[slot])??itemById(loadout?.clubs)??itemById('club-set');
}
export function wallet(){
 const cloud = playerSave();
 if (cloud) return normalizeWallet(structuredClone(cloud.state.wallet), slot => cloud.state.slots?.[slot], Date.now()<cloud.developerUntil);
 const raw=localStorage.getItem(walletKey);
 return normalizeWallet(raw ? JSON.parse(raw) : undefined, slot => localStorage.getItem(walletKey+'-'+slot));
}
function normalizeWallet(saved, readSlot, developer=false){
 const state=saved??{credits:0,owned:[],equipped:{},rounds:{}};
 const legacy=state.owned.includes('white');
 state.owned=[...new Set([...state.owned,'custom',...Object.values(defaults),...(legacy?Object.values(legacyDefaults):[])])];
 if(developer)state.owned=[...new Set([...state.owned,...catalog.map(item=>item.id)])];
 const previousSet=itemById(state.equipped.clubs);
 state.equipped={...defaults,...state.equipped};
 if(previousSet?.slot==='irons')state.equipped.clubs=defaults.clubs;
 for(const slot of new Set([...Object.keys(gearSections),...clubSlots])){
  if(clubSlots.includes(slot)&&slot!=='clubs')delete state.equipped[slot];
  const choice=readSlot(slot);
  if(state.owned.includes(choice)&&itemById(choice)?.slot===slot)state.equipped[slot]=choice;
  if(slot==='clubs'&&itemById(choice)?.slot==='irons'&&state.owned.includes(choice))state.equipped.irons=choice;
  if(slot==='irons'&&!state.equipped.irons&&previousSet?.slot==='irons'&&state.owned.includes(previousSet.id))state.equipped.irons=previousSet.id;
 }
 return state;
}
// Older saves kept only the power. Return its original picnic-counter equivalent.
export function reservedSnack(stock){
 return stock?.readyPower&&(stock.readyFood||({tempo:'lemonade',read:'tea',retry:'sandwich'})[stock.readyPower]);
}
export function orderMeal(venue,id,previous,previousSnack,quotedRefund){
 return update(w=>{
  const stock=marketStock(w),meal=menus[venue]?.find(m=>m.id===id);
  if(!meal)throw Error('That dish is not on this menu.');
  const refund=mealRefund(stock);
  if(refund!==quotedRefund||(stock.readyPower||null)!==previous||(reservedSnack(stock)||null)!==previousSnack)throw Error('Your ready food changed. Please choose again.');
  if(stock.readyPower===id)throw Error('This meal is already ready to use.');
  if(w.credits+refund<meal.price)throw Error('You need '+(meal.price-refund-w.credits)+' more coins after the refund.');
  if(previousSnack)stock.counts[previousSnack]=(stock.counts[previousSnack]||0)+1;
  w.credits+=refund-meal.price;stock.mealPaid=meal.price;stock.readyPower=id;delete stock.readyFood;
 });
}
export function activateFoodPower(round,hole,kind){return update(w=>spendPower(marketStock(w),round,hole,kind))}
export function changeMarket(id,action){return update(w=>marketChange(w,id,action))}
// The Marker Studio pop-up in Willow Creek square keeps one hand-drawn marker per player.
export const customMarkerPrice=75;
export function saveCustomMarker(art,name){
 if(typeof art!=='string'||!art.startsWith('data:image/')||art.length>60000)throw Error('That drawing could not be saved.');
 return update(w=>{
  const m=marketStock(w);
  if(w.credits<customMarkerPrice)throw Error('You need '+customMarkerPrice+' coins.');
  w.credits-=customMarkerPrice;m.custom={art,name:String(name||'Custom marker').slice(0,24)};m.selected.marker='custom';
 });
}
export function useCustomMarker(on){
 return update(w=>{const m=marketStock(w);if(!m.custom)throw Error('Draw a marker first.');m.selected.marker=on?'custom':null});
}
function update(change,label){
 const cloud = playerSave();
 if (cloud) return cloud.update(save => {
  const state = normalizeWallet(save.wallet, () => undefined);
  const result = change(state);
  save.wallet = state;
  return result;
 },label);
 const commit=()=>{
  const state=wallet(),result=change(state);
  localStorage.setItem(walletKey,JSON.stringify(state));
  return result;
 };
 return navigator.locks?navigator.locks.request(walletKey,commit):Promise.resolve().then(commit);
}
export function award(round,hole,shots,finishedCourse,scorecard,par,mini=false){
 if(!Number.isInteger(shots)||shots<1||!Number.isInteger(hole)||hole<0||hole>17||!round)throw Error('Invalid hole result');
 return update(state=>{
  if(finishedCourse&&marketItem(finishedCourse)?.slot==='card'){
   const courses=marketStock(state).finished;
   if(!courses.includes(finishedCourse))courses.push(finishedCourse);
  }
  const bit=1<<hole;
  if(state.rounds[round]&bit)return 0;
  if(!mini&&Number.isFinite(par))rememberScore(state,shots,par);
  const used=state.market?.powerRounds?.[round];
  const mealBonus=used?.hole===hole?(meals[used.kind]?.bonus||0):0;
  const credits=mealBonus+(mini?(shots===1?2:1):([100,50,35][shots-1]??20));
  if(mini&&finishedCourse){const a=state.activities??={};a.miniRounds=(a.miniRounds||0)+1;
   if(scorecard){const firstSix=scorecard.scores.slice(0,6).reduce((sum,n)=>sum+n,0);a.miniBest=Math.min(a.miniBest??Infinity,firstSix)}
  }
  state.rounds[round]=(state.rounds[round]||0)|bit;
  if(scorecard){state.scorebook??={};state.scorebook[round]=scorecard}
  state.credits+=credits;
  return credits;
 },mini?"Mini putting payout":"Golf hole payout");
}
export function buy(id){
 return update(state=>{
  const item=itemById(id);
  if(!item||state.owned.includes(id))return false;
  if(state.credits<item.price)throw Error('Earn more coins on the course.');
  state.credits-=item.price;state.owned.push(id);return true;
 },"Purchased "+(itemById(id)?.name||"gear"));
}
export function wear(id){
 const item=itemById(id);
 if(!item||!wallet().owned.includes(id))throw Error('Purchase this item first.');
 const cloud = playerSave();
 if (cloud) return cloud.update(save => {
  save.slots ??= {};
  save.slots[item.slot] = id;
 });
 // A single-slot write commits before navigation and cannot overwrite a concurrent payout.
 localStorage.setItem(walletKey+'-'+item.slot,id);
}

export function unequip(slot){
 if(!clubSlots.includes(slot)||slot==='clubs')return;
 const cloud = playerSave();
 if (cloud) return cloud.update(save => {
  if (save.slots) {
   delete save.slots[slot];
   if(slot==='irons'&&itemById(save.slots.clubs)?.slot==='irons')delete save.slots.clubs;
  }
  if(slot==='irons'&&itemById(save.wallet?.equipped?.clubs)?.slot==='irons')delete save.wallet.equipped.clubs;
 });
 localStorage.removeItem(walletKey+'-'+slot);
}


export function fittingStats(type){
 return type==='putter'?['pace','forgiveness']:['speed','wind control'];
}
export function fitClub(id,type,stat){
 const item=itemById(id);
 if(!item||!equipmentTypes(item).includes(type)||!fittingStats(type).includes(stat))throw Error('Choose a club and stat.');
 return update(state=>{
  if(!state.owned.includes(id))throw Error('Choose a club you own.');
  const fittings=state.fittings??={};
  const record=fittings[id]??={};
  const club=record[type]??={};
  if(club[stat])throw Error('This stat has already been fitted.');
  if(state.credits<200)throw Error('A fitting costs 200 coins.');
  state.credits-=200;
  club[stat]=5;
 });
}


export function saveDesign(id){
 const item=customItem(id);
 if(!item)throw Error('Invalid design');
 return update(state=>{
  if(state.owned.includes(id))return false;
  if(state.credits<item.price)throw Error('This design costs '+item.price+' coins.');
  state.credits-=item.price;state.owned.push(id);return true;
 });
}

export const deliveryFee=5;
// Willow Creek stock is listed on the phone but can only be bought in town.
export const phoneCreek=catalog.filter(i=>i.store&&i.brand&&i.price>0);
export const phoneGear=catalog.filter(i=>!i.store&&i.brand&&i.brand!=='PCC'&&i.brand!=='Member Studio'&&!/-(yellow|pink)$/.test(i.id)&&i.price>0);
export function buyPhone(){return update(w=>{
 if(w.phone)return false;
 if(w.credits<5000)throw Error('The phone costs 5,000 coins.');
 w.credits-=5000;w.phone=true;return true;
})}
export function deliverItem(store,id){return update(w=>{
 if(!w.phone)throw Error('Buy a phone at the market first.');
 if(store==='market'){
  if(w.credits<deliveryFee)throw Error('Delivery costs 5 coins.');
  w.credits-=deliveryFee;marketChange(w,id,'buy');
 }else{
  const item=phoneGear.find(i=>i.id===id);
  if(!item||w.owned.includes(id))throw Error('This item is unavailable.');
  if(w.credits<item.price+deliveryFee)throw Error('You need '+(item.price+deliveryFee)+' coins including delivery.');
  w.credits-=item.price+deliveryFee;w.owned.push(id);
 }
})}

export function changeCreekStay(op){
 return update(w=>{
  const c=w.creek??={};
  if(op==='book'&&!c.booked){if(w.credits<35)throw Error('You need 35 coins to book a suite.');w.credits-=35;c.booked=true}
  else if(op==='checkout'&&c.booked)c.booked=false;
  else if(op==='rest'&&c.booked)c.nights=(c.nights||0)+1;
  else if(op==='shift'&&!c.shift)c.shift=1;
  else if(op==='delivery1'&&c.shift===1)c.shift=2;
  else if(op==='delivery2'&&c.shift===2)c.shift=3;
  else if(op==='pay'&&c.shift===3){c.shift=0;w.credits+=16}
  else if(op==='trail')c.trail=true;
  else if(op==='sighting'&&c.trail){c.trail=false;c.sightings=(c.sightings||0)+1;w.credits+=5}
  else if(op==='chime'){const now=Date.now();if(now-(c.lastChime||0)<60000)throw Error('The bell is still ringing. Come back in a minute.');c.lastChime=now;c.chimes=(c.chimes||0)+1;w.credits+=6}
  else if(op==='fish'){c.catchCount=(c.catchCount||0)+1;w.credits+=4}
  else throw Error('Your assignment or booking has changed. Check at the desk.');
 },({fish:'Fishing payout',pay:'Housekeeping pay',sighting:'Heron survey payout',book:'Hotel stay'})[op]);
}
