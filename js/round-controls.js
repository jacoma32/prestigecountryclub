const guides={
 walk:[['Arrows / WASD','Move'],['Shift','Raise view'],['Space','Lower view'],['G','Read slope'],['R','Return to marker']],
 swing:[['Space','Hold for power, release to swing'],['← / →','Aim'],['C','Club bag']],
 shape:[['1','Hook'],['2','Draw'],['3','Straight'],['4','Fade'],['5','Slice']],
 charge:[['Space','Release to swing']],bag:[['Esc','Return to ball']],cart:[['Space','Skip ride']]
};
export function updateControls(game,page){
 const bar=document.getElementById('roundControls');
 const state=page!=='playing'||game.spectating?'':game.cartTrip?'cart':game.modal?'':game.greenWalk?(game.greenWalk.phase==='walk'?'walk':''):game.bagPhase?(game.bagPhase==='select'||!document.getElementById('bagPanel').hidden?'bag':''):game.swinging||game.placing?'':game.charging?'charge':game.club==='putter'?'swing':'shape';
 if(bar.dataset.state===state)return;
 bar.dataset.state=state;bar.hidden=!state;bar.replaceChildren();
 const controls=state==='shape'?[...guides.swing,...guides.shape]:guides[state]||[];
 for(const [key,action] of controls){const span=document.createElement('span'),kbd=document.createElement('kbd');kbd.textContent=key;span.append(kbd,' '+action);bar.append(span)}
}
