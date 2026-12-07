import {foodPower} from './food-powers.js';
export const shelves={
 food:'Picnic counter',tee:'Colored tee packs',marker:'Ball markers',towel:'Bag towels',card:'Course postcards'
};
export const marketGoods=[
 ['lemonade','Lemonade',5,'food','#f7c956'],['tea','Iced tea',8,'food','#ae6739'],['sandwich','Club sandwich',15,'food','#c7924e'],
 ['coral','Coral tees',20,'tee','#ff695c'],['sky','Sky blue tees',20,'tee','#39abef'],['lime','Lime tees',20,'tee','#acd948'],
 ['sun','Sunburst marker',40,'marker','#e9ad36'],['wave','Ocean wave marker',60,'marker','#3595a3'],['star','Club star marker',75,'marker','#bc8254'],
 ['linen','Ivory towel',60,'towel','#e6dfc6'],['sage','Sage stripe towel',80,'towel','#739478'],['navy','Navy tour towel',100,'towel','#344c70'],
 ['berry','Berry lemonade',8,'food','#c74c72'],['peach','Peach iced tea',9,'food','#df9057'],['limeade','Mint limeade',8,'food','#91ba68'],['orange','Orange juice',10,'food','#f79639'],
 ['turkey','Turkey & cheddar sandwich',16,'food','#deb768'],['garden','Garden sandwich',14,'food','#91ae67'],['apple','Orchard apple',6,'food','#bc514d'],['cookie','Chocolate chip cookie',7,'food','#ba8852'],
 ['orchid','Orchid tees',20,'tee','#ab78b5'],['cherry','Cherry tees',20,'tee','#ba4848'],['pearl','Pearl tees',20,'tee','#e9e3cf'],['oceanblue','Deep blue tees',20,'tee','#3e61b1'],['honey','Honey gold tees',20,'tee','#d6a749'],['pine','Pine green tees',20,'tee','#41745a'],
 ['moon','Crescent marker',55,'marker','#515583'],['diamond','Diamond marker',65,'marker','#598f87'],['clover','Clover marker',60,'marker','#538356'],['flag','Pin flag marker',50,'marker','#ba6856'],['anchor','Anchor marker',70,'marker','#436b8a'],
 ['clay','Clay stripe towel',70,'towel','#b46d55'],['aqua','Lagoon towel',65,'towel','#4eaaad'],['plum','Plum towel',70,'towel','#795879'],['gold','Goldenrod towel',75,'towel','#ce9e4c'],['spruce','Spruce tour towel',90,'towel','#427161'],
 ...[['royal','The Royal Classic','#698453'],['ocean',"Ocean’s Edge",'#679aab'],['summit','Summit Pines','#69796b'],['misty','Misty Pinnacle','#888a98'],['dunes','The Dunes','#c7945e']].map(([id,name,color])=>[id,name,15,'card',color])
 ,...[['royal','Royal at Sunrise'],['ocean','Coastal Sunset'],['summit','Summit Afterglow'],['misty','Misty Twilight'],['dunes','Desert Sundown']].map(([course,name])=>[course+'-sky',name,20,'card','#d19272'])
].map(([id,name,price,slot,color])=>({id,name,price,slot,color}));
export const markerSymbols={sun:'☀',wave:'≈',star:'★',moon:'☾',diamond:'◆',clover:'♣',flag:'⚑',anchor:'⚓'};
export const courseOf=id=>id.split('-')[0];
export const foodShape=id=>['sandwich','turkey','garden'].includes(id)?'sandwich':['apple','cookie'].includes(id)?id:'drink';
export const marketItem=id=>marketGoods.find(item=>item.id===id);
export function marketStock(wallet){
 return wallet.market??={counts:{},selected:{},finished:[]};
}
export function marketChange(wallet,id,action){
 const m=marketStock(wallet),item=marketItem(id);
 if(!item)throw Error('Unknown market item.');
 const count=m.counts[id]||0;
 if(action==='buy'){
  if(item.slot==='card'&&!m.finished.includes(id))throw Error('Finish a round on this course first.');
  if(item.slot!=='food'&&count)throw Error('Already owned.');
  if(wallet.credits<item.price)throw Error('You need '+item.price+' coins.');
  wallet.credits-=item.price;m.counts[id]=count+1;
 }else if(action==='use'){
  if(!count)throw Error('Pick this up at the market first.');
  if(item.slot==='food'){
   if(m.readyPower)throw Error('Use your saved power-up before eating another food.');
   m.counts[id]--;m.readyPower=foodPower(id);m.readyFood=id;
  }
  else m.selected[item.slot]=m.selected[item.slot]===id?null:id;
 }else throw Error('Unknown market action.');
}
