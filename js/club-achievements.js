import {COURSES} from './world.js?v=landmarks1';
import {rememberScore} from './golf-badges.js';
export function rememberCard(w,card){
 const holes=COURSES[card.course]?.holes||[];
 card.scores.forEach((n,i)=>rememberScore(w,n,holes[i]?.par));
}
export function achievementRows(s){
 const w=s.wallet||{},a=w.activities||{},cards=Object.values(w.scorebook||{}),history={golfBadges:{...w.golfBadges}};
 cards.forEach(c=>rememberCard(history,c));
 const b=history.golfBadges,rounds=Object.values(w.rounds||{}),holes=rounds.reduce((n,mask)=>n+(mask>>>0).toString(2).replaceAll('0','').length,0);
 const courses=new Set([...(w.market?.finished||[]),...cards.map(c=>c.course)]).size;
 const pieces=Object.values(s.furniture||{}),garage=Object.keys(s.garage?.owned||{}).filter(k=>k!=='classic:Forest').length;
 const goals=[];
 function add(group,name,now,goal=1){goals.push({group,name,now:Math.min(goal,Number(now)||0),goal})}
 for(const n of [1,9,18,50,100])add('On the course',n===1?'First hole':n+' holes played',Math.max(holes,cards.reduce((sum,c)=>sum+c.scores.length,0)),n);
 for(const [key,name] of [['par','First par'],['birdie','First birdie'],['eagle','First eagle'],['ace','First hole in one'],['albatross','First albatross']])add('On the course',name,b[key]);
 for(const n of [1,3,5,10])add('Course explorer','Finish rounds on '+n+(n===1?' course':' courses'),courses,n);
 for(const n of [10,50,100,500])add('Grounds crew','Collect '+n+' range balls',a.balls,n);
 for(const n of [1,5,10])add('Mini putting','Finish '+n+(n===1?' mini round':' mini rounds'),a.miniRounds,n);
 add('Mini putting','Six mini holes in 18 strokes or fewer',a.miniBest<=18);
 add('Village life','Buy a Prestige Phone',w.phone);
 add('Village life','Frame a picture',Object.keys(s.frames||{}).length);
 add('Village life','Buy your first furnishing',pieces.length);
 add('Village life','Collect five furnishings',pieces.length,5);
 add('Village life','Buy another home',Object.keys(s.realty?.owned||{}).some(id=>id!=='cottage'));
 add('Village life','Renovate your home',Object.keys(s.realty?.upgrades||{}).length);
 add('Village life','Buy a cart from Cart Works',garage);add('Village life','Own three Cart Works purchases',garage,3);
 return goals;
}
