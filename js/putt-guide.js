import * as T from 'three';

// Search pace and aim using the same launch, green slope, friction and cup rules as a live putt.
export function suggestPutt(game){
 const saved=game.aim,pin=game.world.holePosition;
 let best={score:Infinity,aim:0,power:.4};
 function tryPutt(aim,power){
  game.aim=aim;
  const result=game.simulateShot(power,undefined,false),p=result.state.position;
  const score=result.outcome==='cup'?-1:Math.hypot(p.x-pin.x,p.z-pin.z);
  if(score<best.score)best={score,aim,power};
 }
 try{
  for(const aim of [0,-6,6,-14,14])for(let i=1;i<=10&&best.score>=0;i++)tryPutt(aim,i/10);
  for(const [angleStep,powerStep] of [[4,.04],[1.5,.016],[.5,.006]]){
   const center=best;
   for(const a of [-1,0,1])for(const p of [-1,0,1])if(best.score>=0)tryPutt(center.aim+a*angleStep,Math.max(.02,Math.min(1,center.power+p*powerStep)));
  }
  game.aim=best.aim;
  return {points:game.simulateShot(best.power).points,power:Math.round(best.power*100)};
 }finally{game.aim=saved}
}
export function updatePuttGuide(game,show){
 if(!show){if(game.puttGuide)game.puttGuide.visible=false;return}
 const key=[game.roundId,game.index,game.position.x,game.position.z].join('/');
 if(key!==game.puttGuideKey){
  const result=suggestPutt(game);
  if(!game.puttGuide){
   game.puttGuide=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffd365,depthTest:false}));
   game.puttGuide.renderOrder=52;game.scene.add(game.puttGuide);
  }
  game.puttGuide.geometry.dispose();
  game.puttGuide.geometry=new T.BufferGeometry().setFromPoints(result.points.map(p=>new T.Vector3(p.x,game.world.ground(p.x,p.z)+.04,p.z)));
  game.puttGuidePower=result.power;game.puttGuideKey=key;
 }
 game.puttGuide.visible=true;
}
