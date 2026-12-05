import {foodPower,powers} from './food-powers.js';
import {marketGoods,marketStock,shelves,foodShape,courseOf} from './market-catalog.js?v=greenwalk1';
import {wallet,changeMarket} from './locker.js?v=phone1';
import {productPicture} from './market-pictures.js';
export function openMarket(town,section,refresh,inline){
 const shelf=section==='pouch'?'Market purchases':section==='home'?'Postcard display':section==='picnic'?'Picnic bag':(shelves[section]||'Village Market');
 if(!inline)town.speak(shelf,'');
 const body=inline||document.getElementById('villageBody');
 let category=inline?.dataset.category||(shelves[section]?section:'food'),busy=false;
 function draw(message=''){
  const data=wallet(),m=marketStock(data),buying=!['home','pouch','picnic'].includes(section);
  body.replaceChildren();
  const status=document.createElement('p');status.setAttribute('role','status');status.textContent=message||(m.readyPower?'Ready to use: '+powers[m.readyPower].name:data.credits+' coins');
  body.append(status);
  if(section==='checkout'&&town.area.id==='market'){
   const phone=document.createElement('button');phone.className='glass';phone.textContent=data.phone?'Prestige Phone · Owned':'Prestige Phone · 5,000 coins';phone.disabled=!!data.phone;
   phone.onclick=()=>{document.getElementById('villageDialog').close();town.action('phone')};body.append(phone);
  }
  const tabs=document.createElement('div');tabs.className='market-tabs';
  if(section==='checkout'||section==='pouch'){
   for(const [key,title] of Object.entries(shelves)){const b=document.createElement('button');b.type='button';b.textContent=title;b.disabled=category===key;b.onclick=()=>{if(!busy){category=key;if(inline)inline.dataset.category=key;draw()}};tabs.append(b)}body.append(tabs);
  }
  const goods=marketGoods.filter(i=>i.slot===(section==='home'?'card':section==='picnic'?'food':category)&&(buying||m.counts[i.id]>0));
  if(!goods.length){const p=document.createElement('p');p.textContent='Pick something up at the Village Market first.';body.append(p)}
  for(const i of goods){
   const count=m.counts[i.id]||0,selected=m.selected[i.slot]===i.id,locked=i.slot==='card'&&!m.finished.includes(i.id);
   const b=document.createElement('button');b.type='button';b.className='glass market-item';b.style.borderLeft='5px solid '+i.color;
   let action=i.slot==='food'?(foodShape(i.id)==='drink'?'Drink':'Eat'):i.slot==='card'?'Frame at Prestige Frames':(selected?'Unequip':'Equip');
   b.disabled=buying?(locked||data.credits<i.price||(i.slot!=='food'&&count>0)):(i.slot==='card'||i.slot==='food'&&!!m.readyPower);
   b.textContent=i.name+' · '+(buying?(locked?'Finish this course to unlock':count&&i.slot!=='food'?'Owned':i.price+' coins'):(action+(i.slot==='food'?' ('+count+')':'')));
   const caption=document.createElement('span');caption.textContent=b.textContent;if(i.slot==='food'){const detail=document.createElement('small');detail.textContent=powers[foodPower(i.id)].description+' One power-up per round.';caption.append(detail)}
   b.replaceChildren(productPicture(i),caption);
   b.onclick=async()=>{
    if(busy)return;busy=true;b.disabled=true;
    try{
     await changeMarket(i.id,buying?'buy':'use');refresh();
     if(buying&&i.slot==='food')town.carrySnack(i);
     if(section==='picnic'&&i.slot==='food'){town.carrySnack(i);town.snackUntil=town.time+3;if(body.contains(b))document.getElementById('villageDialog').close();return}
     if(body.contains(b))draw(buying?i.name+' added to your purchases.':i.slot==='food'?'Enjoy your '+i.name.toLowerCase()+'!':'Display and equipment updated.');
    }catch(e){if(body.contains(b))draw(e.message)}finally{busy=false}
   };body.append(b);
  }
 }
 draw();
}
