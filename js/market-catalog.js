export const shelves={
 food:'Picnic counter',tee:'Colored tee packs',marker:'Ball markers',towel:'Bag towels',card:'Course postcards'
};
export const marketGoods=[
 ['lemonade','Lemonade',5,'food','#f7c956'],['tea','Iced tea',8,'food','#ae6739'],['sandwich','Club sandwich',15,'food','#c7924e'],
 ['coral','Coral tees',20,'tee','#ff695c'],['sky','Sky blue tees',20,'tee','#39abef'],['lime','Lime tees',20,'tee','#acd948'],
 ['sun','Sunburst marker',40,'marker','#e9ad36'],['wave','Ocean wave marker',60,'marker','#3595a3'],['star','Club star marker',75,'marker','#bc8254'],
 ['linen','Ivory towel',60,'towel','#e6dfc6'],['sage','Sage stripe towel',80,'towel','#739478'],['navy','Navy tour towel',100,'towel','#344c70'],
 ...[['royal','The Royal Classic','#698453'],['ocean',"Ocean’s Edge",'#679aab'],['summit','Summit Pines','#69796b'],['misty','Misty Pinnacle','#888a98'],['dunes','The Dunes','#c7945e']].map(([id,name,color])=>[id,name,15,'card',color])
].map(([id,name,price,slot,color])=>({id,name,price,slot,color}));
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
  if(item.slot==='food')m.counts[id]--;
  else m.selected[item.slot]=m.selected[item.slot]===id?null:id;
 }else throw Error('Unknown market action.');
}
