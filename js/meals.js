// A meal applies to the hole where the player activates it.
const shared=[
 ['tomatoBisque','Roasted tomato bisque',32,{tempo:.36}],
 ['beetSalad','Beet and goat cheese salad',36,{wind:.4}],
 ['mushroomToast','Wild mushroom toast',42,{bonus:18}],
 ['crabCake','Crab cakes with lemon aioli',65,{read:true,tempo:.35}],
 ['ravioli','Ricotta ravioli',62,{wind:.6,tempo:.34}],
 ['salmon','Citrus glazed salmon',75,{cut:1}],
 ['risotto','Spring pea risotto',55,{read:true,bonus:12}],
 ['chicken','Herb-roasted chicken',58,{wind:.25,bonus:15}],
 ['tart','Lemon curd tart',45,{tempo:.31,bonus:10}],
 ['mousse','Dark chocolate mousse',50,{read:true,wind:.35}]
];
const grille=[
 ['chowder','Blue crab and sweet corn velouté',102,{tempo:.33,wind:.75}],
 ['burrata','Burrata with heirloom tomatoes and fig pearls',94,{wind:.2}],
 ['flatbread','Wild mushroom and black truffle tart',112,{bonus:22}],
 ['trout','Pistachio-crusted Arctic char',145,{read:true,tempo:.29}],
 ['scallops','Diver scallops with saffron risotto',168,{cut:1,wind:.5}],
 ['lamb','Herb-crusted rack of lamb',185,{cut:1,bonus:12}],
 ['gnocchi','Morel gnocchi with aged Parmesan',132,{tempo:.26}],
 ['paella','Butter-poached lobster and saffron paella',225,{cut:2}],
 ['galette','White peach mille-feuille',98,{read:true,wind:.55,bonus:8}],
 ['sundae','Vanilla bean parfait with spun honey',92,{tempo:.36,bonus:16}]
];
const tavern=[
 ['lobsterBisque','Lobster bisque',79,{wind:0}],
 ['pear','Poached pear salad',54,{read:true,bonus:20}],
 ['souffle','Twice-baked cheese soufflé',82,{cut:1,tempo:.34}],
 ['duck','Cherry-glazed duck breast',96,{cut:1,read:true}],
 ['halibut','Saffron-poached halibut',87,{wind:.15,tempo:.30}],
 ['wellington','Mushroom Wellington',88,{cut:1,wind:.25}],
 ['filet','Prestige filet mignon',175,{cut:2,tempo:.35}],
 ['pasta','Black truffle tagliatelle',94,{read:true,wind:.3,tempo:.32}],
 ['brulee','Vanilla bean crème brûlée',68,{bonus:28}],
 ['pavlova','Summer berry pavlova',65,{read:true,tempo:.38,bonus:10}]
];
export const restaurants={creekCafe:'Creek Café',willowDining:'The Mill Kitchen',grille:'Village Grille',tavern:'Prestige Tavern'};
const dish=([id,name,price,effect])=>{
 const perks=[];
 if(effect.cut)perks.push('Take '+effect.cut+' off your hole score (minimum 1)');
 if(effect.tempo)perks.push('slow the swing bar by '+Math.round((1-effect.tempo/.8)*100)+'%');
 if(effect.wind!==undefined)perks.push('reduce wind push by '+Math.round((1-effect.wind)*100)+'%');
 if(effect.read)perks.push('see the suggested putting line');
 if(effect.bonus)perks.push('earn '+effect.bonus+' extra coins for finishing this hole');
 const description=perks.join(' · ');
 return {id:'meal-'+id,name,price,...effect,description:description[0].toUpperCase()+description.slice(1)+'.'};
};
const house=shared.map(dish);
const cafe=[
 ['Coffee','espresso','Double espresso',14,{tempo:.30}],['Coffee','flatWhite','Flat white',18,{tempo:.34}],['Coffee','cappuccino','Cappuccino with cocoa dust',19,{tempo:.36,bonus:4}],
 ['Coffee','icedLatte','Vanilla iced latte',22,{tempo:.38,wind:.85}],['Coffee','coldBrew','Slow-steeped cold brew',20,{tempo:.32}],['Coffee','chai','Spiced chai latte',21,{wind:.6}],
 ['Coffee','cocoa','Hot chocolate with whipped cream',20,{bonus:8,wind:.8}],
 ['Donuts','glazed','Classic glazed donut',10,{bonus:6}],['Donuts','mapleDonut','Maple glazed donut',12,{bonus:8}],['Donuts','cinnamonDonut','Cinnamon sugar donut',11,{bonus:7}],
 ['Donuts','jamDonut','Raspberry jam donut',13,{bonus:9,tempo:.5}],['Donuts','sprinkleDonut','Chocolate sprinkle donut',12,{bonus:8}],
 ['Cafe treats','croissant','Almond croissant',17,{tempo:.42}],['Cafe treats','muffin','Blueberry muffin',15,{wind:.7}],['Cafe treats','lemonLoaf','Iced lemon loaf',16,{read:true}],
 ['Cafe treats','cinnamonRoll','Warm cinnamon roll',19,{bonus:12}],['Cafe treats','cookie','Brown butter chocolate chip cookie',12,{bonus:8,wind:.9}],['Cafe treats','scone','Cream scone with strawberry jam',18,{tempo:.4,bonus:5}],
 ['Cafe treats','macarons','Box of three macarons',24,{read:true,bonus:6}],['Cafe treats','bananaBread','Toasted banana bread',15,{wind:.65}]
].map(([section,...rest])=>({...dish(rest),section}));
export const menus={creekCafe:cafe,willowDining:[...house,...[
 ['riverTrout','Herb-crusted river trout',84,{read:true}],['millBread','Warm mill bread with honey butter',42,{tempo:.45}],['creekPie','Orchard berry pie',65,{bonus:18}],['creekSoup','Roasted squash soup',54,{wind:.35}],
 ['millPolenta','Stone-ground polenta with wild mushrooms',68,{tempo:.42,bonus:6}],['millSalmon','Maple-glazed salmon',96,{wind:.25,read:true}],['millGnocchi','Brown butter sweet potato gnocchi',79,{cut:1}],['millRibs','Cider-braised short ribs',116,{cut:1,bonus:12}],['millCorncake','Sweet corn cakes with pepper relish',58,{tempo:.50,read:true}],['millPudding','Warm maple bread pudding',63,{wind:.6,bonus:14}]
 ].map(dish)],grille:[...house.map(m=>({...m,price:m.price+25})),...grille.map(dish)],tavern:[...house,...tavern.map(dish)]};
export const meals=Object.fromEntries(Object.values(menus).flat().map(m=>[m.id,m]));

const previousGrillePrices={
 'meal-chowder':39,
 'meal-burrata':49,
 'meal-flatbread':54,
 'meal-trout':72,
 'meal-scallops':85,
 'meal-lamb':98,
 'meal-gnocchi':70,
 'meal-paella':145,
 'meal-galette':61,
 'meal-sundae':53
};
export function mealRefund(stock){
 const id=stock?.readyPower;
 if(!meals[id])return 0;
 return stock.mealPaid??previousGrillePrices[id]??meals[id].price;
}
