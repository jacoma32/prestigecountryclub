import {mealRefund,menus,restaurants,meals} from './meals.js?v=wc2';
import {wallet,orderMeal,reservedSnack} from './locker.js?v=wc2';
import {marketItem} from './market-catalog.js?v=greenwalk1';

export function openDining(town,venue,refresh){
 const dialog=document.getElementById('diningDialog'),list=dialog.querySelector('.menu-list');
 const status=dialog.querySelector('[role=status]'),order=dialog.querySelector('.dining-order'),back=dialog.querySelector('.dining-back');
 const balance=dialog.querySelector('.dining-balance');
 const entries=menus[venue];
 let selected=null,pending=false,previous=null,snack=null,refund=0;
 dialog.querySelector('h2').textContent=restaurants[venue];
 function message(text){status.textContent=text}
 function browse(){
  const state=wallet();balance.textContent=state.credits+' coins';
  selected=null;order.hidden=back.hidden=true;list.hidden=false;list.replaceChildren();
  message('Choose a dish. Its power can be used once, on one solo hole.');
  entries.forEach((dish,i)=>{
   if(dish.section){if(i===0||entries[i-1].section!==dish.section){const heading=document.createElement('h3');heading.textContent=dish.section;list.append(heading)}}
   else if(i===0||i===10){
    const heading=document.createElement('h3');heading.textContent=i?'House specialties':'Club favorites';list.append(heading);
   }
   const card=document.createElement('button'),title=document.createElement('strong'),price=document.createElement('b'),detail=document.createElement('small');
   title.textContent=dish.name;price.textContent=dish.price+' coins';detail.textContent=dish.description;
   card.append(title,price,detail);list.append(card);
   card.onclick=()=>{
    selected=dish;const current=wallet(),stock=current.market;
    refund=mealRefund(stock);previous=stock?.readyPower||null;snack=reservedSnack(stock)||null;
    const swap=snack?'Your '+marketItem(snack).name+' will go back in your locker. ':meals[previous]?'This meal will replace your '+meals[previous].name+'. You’ll get all '+refund+' coins back when you confirm. ':'';
    list.hidden=true;order.hidden=back.hidden=false;const alreadyReady=previous===dish.id;
    order.disabled=current.credits+refund<dish.price||alreadyReady;
    order.textContent=refund?'Replace meal and eat':'Order and eat · '+dish.price+' coins';
    message((alreadyReady?'':swap)+dish.name+' · '+dish.price+' coins. '+dish.description+(refund&&!alreadyReady&&!order.disabled?' Balance after order: '+(current.credits+refund-dish.price)+' coins.':'')+(alreadyReady?' This meal is already ready to use.':order.disabled?' You need more coins for this dish.':''));back.focus();
   };
  });
 }
 back.onclick=browse;
 const close=dialog.querySelector('.dining-close');close.onclick=()=>{if(!pending)dialog.close()};
 dialog.oncancel=e=>{if(pending)e.preventDefault()};
 order.onclick=async()=>{
  if(!selected||pending)return;
  pending=true;back.disabled=close.disabled=order.disabled=true;
  try{
   await orderMeal(venue,selected.id,previous,snack,refund);
   dialog.close();town.eatDinner(selected);refresh();
  }catch(error){browse();message(error.message)}
  finally{pending=false;back.disabled=close.disabled=false}
 };
 browse();dialog.showModal();
}
