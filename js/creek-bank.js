// The wallet and the account are changed together by the player's revision-checked save.
export const loanLimit=1000;
export const totalDue=n=>n+Math.ceil(n/20);

export function recordActivity(account,label,change){
 (account.activity??=[]).unshift({label,change,at:Date.now()});
 account.activity.length=Math.min(30,account.activity.length);
}

export function bankChange(state,operation,amount){
 if(operation==='open'){
  state.bank??={savings:0,debt:0,activity:[]};
  return;
 }
 const account=state.bank;
 if(!account)throw Error('Open an account on Heritage Lane first.');
 if(!Number.isSafeInteger(amount)||amount<1)throw Error('Enter a whole number of coins greater than zero.');
 const wallet=state.wallet??={credits:0,owned:[],equipped:{},rounds:{}};
 switch(operation){
  case 'borrow':
   if(account.debt)throw Error('Repay your current loan first.');
   if(amount>loanLimit)throw Error('The largest loan is 1,000 coins.');
   account.debt=totalDue(amount);wallet.credits+=amount;break;
  case 'repay':
   if(amount>account.debt)throw Error('That is more than you owe.');
   if(amount>wallet.credits)throw Error('You need more coins in your wallet.');
   wallet.credits-=amount;account.debt-=amount;break;
  case 'deposit':
   if(amount>wallet.credits)throw Error('You need more coins in your wallet.');
   wallet.credits-=amount;account.savings+=amount;break;
  case 'withdraw':
   if(amount>account.savings)throw Error('That is more than you have in savings.');
   account.savings-=amount;wallet.credits+=amount;break;
  default:throw Error('Unknown bank action.');
 }
}

export async function pinGoal(save,goal,source){
 if(!save.state.bank)throw Error('Visit Prestige Bank on Heritage Lane to open your account first.');
 let image='';
 if(source?.width){
  try{
   const preview=document.createElement('canvas');preview.width=160;preview.height=100;
   const scale=Math.min(160/source.width,100/source.height),w=source.width*scale,h=source.height*scale;
   preview.getContext('2d').drawImage(source,(160-w)/2,(100-h)/2,w,h);
   image=preview.toDataURL('image/webp',.7);
  }catch{}
 }
 await save.update(s=>{if(!s.bank)throw Error('Open a bank account first.');s.bank.goal={...goal,image}});
}

export function bankPanel(host,save,teller,refresh,atm=false){
 // Keep asynchronous redraws within this panel if the player navigates away.
 const panel=document.createElement('section');host.append(panel);
 const add=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;panel.append(node);return node};
 let busy=false;
 function render(){
  panel.replaceChildren();
  const account=save.state.bank,coins=save.state.wallet?.credits||0;
  const message=()=>{const p=add('p','');p.setAttribute('role','status');return p};
  function action(label,op,amount){
   const b=add('button',label);b.className='glass';b.type='button';
   b.onclick=async()=>{
    if(busy)return;busy=true;
    for(const button of panel.querySelectorAll('button'))button.disabled=true;
    try{const n=amount?.();await save.update(s=>bankChange(s,op,n),{borrow:'Loan received',repay:'Loan repayment',deposit:'Moved to savings',withdraw:'Withdrew savings'}[op]);
     refresh();if(panel.isConnected)render();
    }catch(e){if(panel.isConnected){render();message().textContent=e.message}}
    finally{busy=false}
   };return b;
  }
  const savings=account?.savings||0;
  add('h3',(coins+savings).toLocaleString()+' total coins');
  add('p','Wallet · '+coins.toLocaleString()+'   |   Savings · '+savings.toLocaleString());
  if(!account){
   add('p',teller?'Welcome to Prestige Bank. Your free account includes savings goals and one optional coin loan.':atm?'Visit Morgan at the member services counter to open your account.':'Visit the teller on Heritage Lane between Home and the Golf History Museum to open your free account.');
   if(teller)action('Open free account','open');return;
  }
  add('h3','Savings goal');const goal=account.goal;
  if(goal){
   if(goal.image){const img=add('img','');img.src=goal.image;img.alt=goal.name;img.width=160;img.height=100}
   const remaining=Math.max(0,goal.price-savings),percent=Math.min(100,Math.floor(100*savings/goal.price));
   add('strong',goal.name);
   add('p',percent+'% saved · '+Math.min(savings,goal.price).toLocaleString()+' of '+goal.price.toLocaleString()+' coins');
   add('p',remaining?remaining.toLocaleString()+' more coins to reach your goal.':'Goal reached!');
   const progress=add('progress','');progress.max=goal.price;progress.value=account.savings;progress.setAttribute('aria-label',goal.name);
  }else add('p','Pin an item at the pro shop or cart dealership to start a goal.');
  const field=(label,max)=>{
   const l=add('label',label+' '),input=document.createElement('input');input.type='number';input.min=1;input.step=1;input.max=max;input.value=Math.min(100,Math.max(1,max));l.append(input);return input;
  };
  const transfer=field('Coins to move',Math.max(coins,account.savings));
  action('Deposit','deposit',()=>transfer.valueAsNumber);action('Withdraw','withdraw',()=>transfer.valueAsNumber);
  if(atm)return;
  add('h3','Coin loan');
  if(account.debt){
   add('p','Remaining balance · '+account.debt+' coins. Repay any amount up to the balance.');
   const repay=field('Coins to repay',account.debt);action('Make payment','repay',()=>repay.valueAsNumber);
  }else{
   add('p','Borrow up to 1,000 coins. A one-time 5% interest charge rounds up to a whole coin. There is no deadline.');
   const loan=field('Coins to borrow',loanLimit),quote=add('p','');
   const borrow=action('Accept loan','borrow',()=>loan.valueAsNumber);
   loan.oninput=()=>{const n=loan.valueAsNumber;borrow.disabled=!Number.isInteger(n)||n<1||n>loanLimit;
    quote.textContent=borrow.disabled?'Choose 1–1,000 coins.':'Receive '+n+' coins · interest '+(totalDue(n)-n)+' · repay '+totalDue(n)+' coins.'};loan.oninput();
  }
  add('h3','Recent activity');
  for(const entry of account.activity||[])add('p',new Date(entry.at).toLocaleDateString()+' · '+entry.label+' · '+(entry.change>0?'+':'')+entry.change+' coins');
  if(!account.activity?.length)add('p','Your coin activity will appear here.');
 }
 render();
}
