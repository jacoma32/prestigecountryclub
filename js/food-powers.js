import {meals} from './meals.js';
export const powers={
 ...meals,
 tempo:{name:'Slow swing',description:'A slower swing bar for one hole.'},
 read:{name:'Putting line',description:'Shows a suggested putting line and power on the green for one hole.'},
 retry:{name:'Mulligan',description:'Replay your last completed shot on the current hole, including a water penalty.'}
};
export function foodPower(id){
 if(['tea','peach','apple'].includes(id))return 'read';
 if(['sandwich','garden','turkey','cookie'].includes(id))return 'retry';
 return 'tempo';
}
export function spendPower(stock,round,hole,expected){
 if(!round||!Number.isInteger(hole)||hole<0||!powers[expected])throw Error('Start a round first.');
 if(stock.powerRounds?.[round])throw Error('You already used a power-up this round.');
 if(stock.readyPower!==expected)throw Error('Eat or drink something from your locker first.');
 (stock.powerRounds??={})[round]={kind:expected,hole};
 delete stock.mealPaid;delete stock.readyPower;delete stock.readyFood;
}
