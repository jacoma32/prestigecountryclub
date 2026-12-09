import {developerRequest} from './member-auth.js?v=username1';
import {brandedGear} from './pro-shop-catalog.js?v=developer1';

export function bindDeveloperTools(onModeChange){
  const byId=id=>document.getElementById(id);
  const panel=byId('developerPanel'), trigger=byId('quickDeveloper');
  const unlock=byId('developerUnlock'),gift=byId('developerGift');
  const actions=byId('developerActions'),status=byId('developerStatus');
  const off=byId('developerOff');
  let busy=false;
  function show(enabled){
    unlock.hidden=enabled;
    actions.hidden=!enabled;
  }
  panel.addEventListener('close',()=>unlock.reset());
  trigger.onclick=async()=>{
    if(trigger.hidden||busy)return;
    unlock.hidden=actions.hidden=true;
    panel.showModal();
    await run(trigger,async()=>{
      const {enabled}=await developerRequest('status');
      show(enabled);
      status.textContent='';
      if(panel.open&&!enabled)byId('developerPin').focus();
    });
  };
  const itemGroup=byId('giftItem');
  const itemRows=byId('giftItems');
  const addItem=byId('addGiftItem');
  function addItemRow(){
    if(itemRows.children.length>=50)return;
    const row=document.createElement('div');
    const select=document.createElement('select');
    select.name='item';
    select.required=true;
    select.setAttribute('aria-label','Shop item');
    select.append(new Option('Choose an item',''),...brandedGear.map(item=>new Option(item.brand+' '+item.name,item.id)));
    const remove=document.createElement('button');
    remove.type='button';
    remove.className='button';
    remove.textContent='Remove item';
    remove.onclick=()=>{
      if(itemRows.children.length===1)return;
      row.remove();
      addItem.disabled=false;
      itemRows.firstElementChild.lastElementChild.disabled=itemRows.children.length===1;
    };
    row.append(select,remove);
    itemRows.append(row);
    itemRows.firstElementChild.lastElementChild.disabled=itemRows.children.length===1;
    addItem.disabled=itemRows.children.length>=50;
    return select;
  }
  addItemRow();
  addItem.onclick=()=>addItemRow()?.focus();
  gift.elements.kind.onchange=()=>{
    const coins=gift.elements.kind.value==='coins';
    byId('giftCoins').hidden=gift.elements.coins.disabled=!coins;
    itemGroup.hidden=itemGroup.disabled=coins;
  };
  async function run(button,action){
    if(busy)return;
    busy=button.disabled=true;
    status.textContent='Working…';
    try{await action()}catch(error){
      status.textContent=error.message;
      if(error.status===403&&button!==unlock.querySelector('button[type=submit]'))show(false);
    }finally{busy=button.disabled=false}
  }
  unlock.onsubmit=event=>{
    event.preventDefault();
    run(event.submitter,async()=>{
      const pin=byId('developerPin').value;
      unlock.reset();
      const {enabled}=await developerRequest('enable',{pin});
      show(enabled);onModeChange(enabled);
      status.textContent='Developer mode is on for 30 minutes.';
    });
  };
  off.onclick=()=>run(off,async()=>{await developerRequest('disable');show(false);onModeChange(false);status.textContent='Developer mode is off.';});
  // Sends every shop item in batches of 50, the most one request may carry.
  byId('giftAllItems').onclick=event=>{
    const name=gift.elements.username;
    if(!name.reportValidity())return;
    run(event.currentTarget,async()=>{
      const ids=brandedGear.map(item=>item.id),coins=Number(gift.elements.coins.value)||100;
      let sent=0;
      try{
        for(let i=0;i<ids.length;i+=50){
          status.textContent='Sending items '+(i+1)+' to '+Math.min(i+50,ids.length)+' of '+ids.length+'…';
          await developerRequest('gift',{username:name.value,kind:'item',coins,items:ids.slice(i,i+50),id:crypto.randomUUID()});
          sent=Math.min(i+50,ids.length);
        }
      }catch(error){
        if(sent)error.message='Sent '+sent+' of '+ids.length+' items, then: '+error.message;
        throw error;
      }
      status.textContent='Gifted all '+ids.length+' items to '+name.value+'.';
    });
  };
  let pendingGift;
  gift.onsubmit=event=>{
    event.preventDefault();
    run(event.submitter,async()=>{
      const fields=new FormData(gift);
      const payload={username:fields.get('username'),kind:fields.get('kind'),coins:Number(fields.get('coins')),items:[...new Set(fields.getAll('item'))]};
      const key=JSON.stringify(payload);
      if(pendingGift?.key!==key)pendingGift={key,id:crypto.randomUUID()};
      const result=await developerRequest('gift',{...payload,id:pendingGift.id});
      pendingGift=null;
      if(payload.kind==='item'){itemRows.replaceChildren();addItemRow();}
      status.textContent=result.message;
    });
  };
}
