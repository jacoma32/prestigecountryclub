const authorPrefix='cadd1e00-1100-4000-8000-',postPrefix='cadd1e00-1200-4000-8000-';
export const isStarter=id=>typeof id==='string'&&id.startsWith(authorPrefix)&&Number(id.slice(-12))>=1&&Number(id.slice(-12))<=20;
const courses=['royal','ocean','summit','misty','dunes'];
const clips=[['prestige-montage',0,4.9],['prestige-montage',5,9],['prestige-montage',9.2,13.95],['prestige-montage',14,17.85],['village-tour',0,3.1],['village-tour',3.2,6.95],['village-tour',7.2,9.95]];
export function starterMedia(id){
 if(!id?.startsWith(postPrefix))return null;
 const n=Number(id.slice(-12));
 if(n>=1&&n<=15)return {url:'./assets/starter-shorts/photo-'+String(n).padStart(2,'0')+'.webp'};
 if(n>=16&&n<=20)return {url:'./assets/course/card-'+courses[n-16]+'.webp'};
 if(n>=21&&n<=27){const [file,start,end]=clips[n-21];return {url:'./assets/'+file+'.mp4#t='+start+','+end,start,end}}
 return null;
}
export function loopExcerpt(video,{start,end}){
 video.addEventListener('play',()=>{if(video.currentTime<start||video.currentTime>=end)video.currentTime=start});
 video.addEventListener('timeupdate',()=>{if(!video.paused&&video.currentTime>=end-.06)video.currentTime=start});
}

export const starterMembers=[
 {
  "id": "cadd1e00-1100-4000-8000-000000000001",
  "handle": "WrenOnTheGreen",
  "avatar": "flag"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000002",
  "handle": "BirchBag",
  "avatar": "bird"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000003",
  "handle": "PiperPutts",
  "avatar": "trophy"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000004",
  "handle": "SunnyBunker",
  "avatar": "pine"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000005",
  "handle": "TeeTimeTess",
  "avatar": "ball"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000006",
  "handle": "LakeLoopLeo",
  "avatar": "sun"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000007",
  "handle": "MossyMarker",
  "avatar": "flag"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000008",
  "handle": "FernFairway",
  "avatar": "bird"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000009",
  "handle": "AtlasOnNine",
  "avatar": "trophy"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000010",
  "handle": "PoppyPins",
  "avatar": "pine"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000011",
  "handle": "RangeRaven",
  "avatar": "ball"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000012",
  "handle": "HazelHybrid",
  "avatar": "sun"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000013",
  "handle": "CedarCaddie",
  "avatar": "flag"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000014",
  "handle": "OceanOtter",
  "avatar": "bird"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000015",
  "handle": "BirdieBea",
  "avatar": "trophy"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000016",
  "handle": "SandySpruce",
  "avatar": "pine"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000017",
  "handle": "JuniperJack",
  "avatar": "ball"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000018",
  "handle": "DivotDaisy",
  "avatar": "sun"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000019",
  "handle": "FinchAtFour",
  "avatar": "flag"
 },
 {
  "id": "cadd1e00-1100-4000-8000-000000000020",
  "handle": "MapleMulligan",
  "avatar": "bird"
 }
];
export const starterPosts=[
 {
  "id": "cadd1e00-1200-4000-8000-000000000071",
  "author": "cadd1e00-1100-4000-8000-000000000018",
  "kind": "scorecard",
  "title": "Misty Pinnacle · 39 over 9",
  "caption": "Took the scenic route on a few holes.",
  "detail": "H1 · 2  |  H2 · 4  |  H3 · 6  |  H4 · 4  |  H5 · 6  |  H6 · 3  |  H7 · 6  |  H8 · 3  |  H9 · 5"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000041",
  "author": "cadd1e00-1100-4000-8000-000000000008",
  "kind": "achievement",
  "title": "Finish rounds on 10 courses",
  "caption": "Finally played the last course on my list.",
  "detail": "Finish rounds on 10 courses"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000011",
  "author": "cadd1e00-1100-4000-8000-000000000018",
  "kind": "photo",
  "title": "Water down the right",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000082",
  "author": "cadd1e00-1100-4000-8000-000000000015",
  "kind": "scorecard",
  "title": "The Dunes · 72 over 18",
  "caption": "My putting practice paid off today.",
  "detail": "H1 · 3  |  H2 · 4  |  H3 · 5  |  H4 · 2  |  H5 · 3  |  H6 · 4  |  H7 · 6  |  H8 · 2  |  H9 · 3  |  H10 · 5  |  H11 · 6  |  H12 · 2  |  H13 · 4  |  H14 · 5  |  H15 · 6  |  H16 · 3  |  H17 · 4  |  H18 · 5"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000052",
  "author": "cadd1e00-1100-4000-8000-000000000005",
  "kind": "achievement",
  "title": "Buy your first furnishing",
  "caption": "Starting with a chair by the window.",
  "detail": "Buy your first furnishing"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000022",
  "author": "cadd1e00-1100-4000-8000-000000000015",
  "kind": "video",
  "title": "Across the desert green",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000093",
  "author": "cadd1e00-1100-4000-8000-000000000012",
  "kind": "scorecard",
  "title": "Royal at Sunrise · 42 over 9",
  "caption": "My front nine from the club archives.",
  "detail": "H1 · 5  |  H2 · 3  |  H3 · 6  |  H4 · 5  |  H5 · 3  |  H6 · 6  |  H7 · 5  |  H8 · 3  |  H9 · 6"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000063",
  "author": "cadd1e00-1100-4000-8000-000000000002",
  "kind": "scorecard",
  "title": "Royal at Sunrise · 39 over 9",
  "caption": "My front nine from the club archives.",
  "detail": "H1 · 6  |  H2 · 2  |  H3 · 3  |  H4 · 5  |  H5 · 6  |  H6 · 2  |  H7 · 4  |  H8 · 5  |  H9 · 6"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000033",
  "author": "cadd1e00-1100-4000-8000-000000000012",
  "kind": "achievement",
  "title": "First par",
  "caption": "Two putts were just enough.",
  "detail": "First par"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000003",
  "author": "cadd1e00-1100-4000-8000-000000000002",
  "kind": "photo",
  "title": "The fairway opens up",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000074",
  "author": "cadd1e00-1100-4000-8000-000000000019",
  "kind": "scorecard",
  "title": "Coastal Sunset · 27 over 9",
  "caption": "The back half of this card was my favorite.",
  "detail": "H1 · 2  |  H2 · 2  |  H3 · 2  |  H4 · 3  |  H5 · 3  |  H6 · 3  |  H7 · 4  |  H8 · 4  |  H9 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000044",
  "author": "cadd1e00-1100-4000-8000-000000000009",
  "kind": "achievement",
  "title": "Collect 100 range balls",
  "caption": "Ten coins, one bucket at a time.",
  "detail": "Collect 100 range balls"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000014",
  "author": "cadd1e00-1100-4000-8000-000000000019",
  "kind": "photo",
  "title": "Outside the clubhouse",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000085",
  "author": "cadd1e00-1100-4000-8000-000000000016",
  "kind": "scorecard",
  "title": "Summit Afterglow · 73 over 18",
  "caption": "Keeping this one in the scorebook.",
  "detail": "H1 · 4  |  H2 · 6  |  H3 · 3  |  H4 · 6  |  H5 · 3  |  H6 · 5  |  H7 · 3  |  H8 · 5  |  H9 · 2  |  H10 · 5  |  H11 · 2  |  H12 · 4  |  H13 · 2  |  H14 · 4  |  H15 · 6  |  H16 · 4  |  H17 · 6  |  H18 · 3"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000055",
  "author": "cadd1e00-1100-4000-8000-000000000006",
  "kind": "achievement",
  "title": "Renovate your home",
  "caption": "The fresh paint was worth it.",
  "detail": "Renovate your home"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000025",
  "author": "cadd1e00-1100-4000-8000-000000000016",
  "kind": "video",
  "title": "Rolling into town",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000096",
  "author": "cadd1e00-1100-4000-8000-000000000013",
  "kind": "scorecard",
  "title": "Misty Twilight · 40 over 9",
  "caption": "Took the scenic route on a few holes.",
  "detail": "H1 · 5  |  H2 · 6  |  H3 · 2  |  H4 · 4  |  H5 · 5  |  H6 · 6  |  H7 · 3  |  H8 · 4  |  H9 · 5"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000066",
  "author": "cadd1e00-1100-4000-8000-000000000003",
  "kind": "scorecard",
  "title": "Misty Twilight · 37 over 9",
  "caption": "Took the scenic route on a few holes.",
  "detail": "H1 · 6  |  H2 · 5  |  H3 · 4  |  H4 · 4  |  H5 · 3  |  H6 · 2  |  H7 · 2  |  H8 · 6  |  H9 · 5"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000036",
  "author": "cadd1e00-1100-4000-8000-000000000013",
  "kind": "achievement",
  "title": "First hole in one",
  "caption": "Still looking at the scorecard. A one!",
  "detail": "First hole in one"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000006",
  "author": "cadd1e00-1100-4000-8000-000000000003",
  "kind": "photo",
  "title": "My desert setup",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000077",
  "author": "cadd1e00-1100-4000-8000-000000000020",
  "kind": "scorecard",
  "title": "Desert Sundown · 32 over 9",
  "caption": "My putting practice paid off today.",
  "detail": "H1 · 3  |  H2 · 4  |  H3 · 5  |  H4 · 2  |  H5 · 3  |  H6 · 4  |  H7 · 6  |  H8 · 2  |  H9 · 3"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000047",
  "author": "cadd1e00-1100-4000-8000-000000000010",
  "kind": "achievement",
  "title": "Finish 5 mini rounds",
  "caption": "Five rounds of learning the bank shots.",
  "detail": "Finish 5 mini rounds"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000017",
  "author": "cadd1e00-1100-4000-8000-000000000020",
  "kind": "photo",
  "title": "Postcard from the coast",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000088",
  "author": "cadd1e00-1100-4000-8000-000000000017",
  "kind": "scorecard",
  "title": "The Royal Classic · 72 over 18",
  "caption": "My full round from the club archives.",
  "detail": "H1 · 4  |  H2 · 4  |  H3 · 4  |  H4 · 5  |  H5 · 5  |  H6 · 5  |  H7 · 6  |  H8 · 6  |  H9 · 6  |  H10 · 2  |  H11 · 2  |  H12 · 2  |  H13 · 3  |  H14 · 3  |  H15 · 3  |  H16 · 4  |  H17 · 4  |  H18 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000058",
  "author": "cadd1e00-1100-4000-8000-000000000007",
  "kind": "scorecard",
  "title": "The Royal Classic · 84 over 18",
  "caption": "My full round from the club archives.",
  "detail": "H1 · 5  |  H2 · 3  |  H3 · 6  |  H4 · 5  |  H5 · 3  |  H6 · 6  |  H7 · 5  |  H8 · 3  |  H9 · 6  |  H10 · 5  |  H11 · 3  |  H12 · 6  |  H13 · 5  |  H14 · 3  |  H15 · 6  |  H16 · 5  |  H17 · 3  |  H18 · 6"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000028",
  "author": "cadd1e00-1100-4000-8000-000000000017",
  "kind": "achievement",
  "title": "First hole",
  "caption": "Kept the ball in play and finally finished.",
  "detail": "First hole"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000099",
  "author": "cadd1e00-1100-4000-8000-000000000014",
  "kind": "scorecard",
  "title": "Ocean’s Edge · 35 over 9",
  "caption": "The back half of this card was my favorite.",
  "detail": "H1 · 6  |  H2 · 3  |  H3 · 5  |  H4 · 3  |  H5 · 5  |  H6 · 2  |  H7 · 5  |  H8 · 2  |  H9 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000069",
  "author": "cadd1e00-1100-4000-8000-000000000004",
  "kind": "scorecard",
  "title": "Ocean’s Edge · 35 over 9",
  "caption": "The back half of this card was my favorite.",
  "detail": "H1 · 6  |  H2 · 3  |  H3 · 5  |  H4 · 3  |  H5 · 5  |  H6 · 2  |  H7 · 5  |  H8 · 2  |  H9 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000039",
  "author": "cadd1e00-1100-4000-8000-000000000014",
  "kind": "achievement",
  "title": "Finish rounds on 3 courses",
  "caption": "Three very different greens to learn.",
  "detail": "Finish rounds on 3 courses"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000009",
  "author": "cadd1e00-1100-4000-8000-000000000004",
  "kind": "photo",
  "title": "Looking back from the stick",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000080",
  "author": "cadd1e00-1100-4000-8000-000000000001",
  "kind": "scorecard",
  "title": "Summit Pines · 35 over 9",
  "caption": "Keeping this one in the scorebook.",
  "detail": "H1 · 3  |  H2 · 2  |  H3 · 6  |  H4 · 6  |  H5 · 5  |  H6 · 4  |  H7 · 4  |  H8 · 3  |  H9 · 2"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000050",
  "author": "cadd1e00-1100-4000-8000-000000000011",
  "kind": "achievement",
  "title": "Buy a Prestige Phone",
  "caption": "First post from my new phone.",
  "detail": "Buy a Prestige Phone"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000020",
  "author": "cadd1e00-1100-4000-8000-000000000001",
  "kind": "photo",
  "title": "Sand and sage at The Dunes",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000091",
  "author": "cadd1e00-1100-4000-8000-000000000018",
  "kind": "scorecard",
  "title": "Misty Pinnacle · 73 over 18",
  "caption": "Took the scenic route on a few holes.",
  "detail": "H1 · 5  |  H2 · 6  |  H3 · 2  |  H4 · 4  |  H5 · 5  |  H6 · 6  |  H7 · 3  |  H8 · 4  |  H9 · 5  |  H10 · 2  |  H11 · 3  |  H12 · 4  |  H13 · 6  |  H14 · 2  |  H15 · 3  |  H16 · 5  |  H17 · 6  |  H18 · 2"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000061",
  "author": "cadd1e00-1100-4000-8000-000000000008",
  "kind": "scorecard",
  "title": "Misty Pinnacle · 73 over 18",
  "caption": "Took the scenic route on a few holes.",
  "detail": "H1 · 5  |  H2 · 6  |  H3 · 2  |  H4 · 4  |  H5 · 5  |  H6 · 6  |  H7 · 3  |  H8 · 4  |  H9 · 5  |  H10 · 2  |  H11 · 3  |  H12 · 4  |  H13 · 6  |  H14 · 2  |  H15 · 3  |  H16 · 5  |  H17 · 6  |  H18 · 2"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000031",
  "author": "cadd1e00-1100-4000-8000-000000000018",
  "kind": "achievement",
  "title": "50 holes played",
  "caption": "Halfway to a hundred.",
  "detail": "50 holes played"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000001",
  "author": "cadd1e00-1100-4000-8000-000000000008",
  "kind": "photo",
  "title": "Ready on the tee",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000072",
  "author": "cadd1e00-1100-4000-8000-000000000005",
  "kind": "scorecard",
  "title": "The Dunes · 30 over 9",
  "caption": "My putting practice paid off today.",
  "detail": "H1 · 2  |  H2 · 5  |  H3 · 3  |  H4 · 2  |  H5 · 5  |  H6 · 3  |  H7 · 2  |  H8 · 5  |  H9 · 3"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000042",
  "author": "cadd1e00-1100-4000-8000-000000000015",
  "kind": "achievement",
  "title": "Collect 10 range balls",
  "caption": "First coin from the grounds crew shift.",
  "detail": "Collect 10 range balls"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000012",
  "author": "cadd1e00-1100-4000-8000-000000000005",
  "kind": "photo",
  "title": "Last look at the putt",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000083",
  "author": "cadd1e00-1100-4000-8000-000000000002",
  "kind": "scorecard",
  "title": "Royal at Sunrise · 33 over 9",
  "caption": "My front nine from the club archives.",
  "detail": "H1 · 3  |  H2 · 5  |  H3 · 2  |  H4 · 5  |  H5 · 2  |  H6 · 4  |  H7 · 2  |  H8 · 4  |  H9 · 6"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000053",
  "author": "cadd1e00-1100-4000-8000-000000000012",
  "kind": "achievement",
  "title": "Collect five furnishings",
  "caption": "The house finally feels furnished.",
  "detail": "Collect five furnishings"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000023",
  "author": "cadd1e00-1100-4000-8000-000000000002",
  "kind": "video",
  "title": "A flight beside the water",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000094",
  "author": "cadd1e00-1100-4000-8000-000000000019",
  "kind": "scorecard",
  "title": "Coastal Sunset · 72 over 18",
  "caption": "The back half of this card was my favorite.",
  "detail": "H1 · 5  |  H2 · 4  |  H3 · 3  |  H4 · 3  |  H5 · 2  |  H6 · 6  |  H7 · 6  |  H8 · 5  |  H9 · 4  |  H10 · 4  |  H11 · 3  |  H12 · 2  |  H13 · 2  |  H14 · 6  |  H15 · 5  |  H16 · 5  |  H17 · 4  |  H18 · 3"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000064",
  "author": "cadd1e00-1100-4000-8000-000000000009",
  "kind": "scorecard",
  "title": "Coastal Sunset · 74 over 18",
  "caption": "The back half of this card was my favorite.",
  "detail": "H1 · 6  |  H2 · 3  |  H3 · 5  |  H4 · 3  |  H5 · 5  |  H6 · 2  |  H7 · 5  |  H8 · 2  |  H9 · 4  |  H10 · 2  |  H11 · 4  |  H12 · 6  |  H13 · 4  |  H14 · 6  |  H15 · 3  |  H16 · 6  |  H17 · 3  |  H18 · 5"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000034",
  "author": "cadd1e00-1100-4000-8000-000000000019",
  "kind": "achievement",
  "title": "First birdie",
  "caption": "That approach finally left a short one.",
  "detail": "First birdie"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000004",
  "author": "cadd1e00-1100-4000-8000-000000000009",
  "kind": "photo",
  "title": "Sand past the landing zone",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000075",
  "author": "cadd1e00-1100-4000-8000-000000000006",
  "kind": "scorecard",
  "title": "Summit Afterglow · 33 over 9",
  "caption": "Keeping this one in the scorebook.",
  "detail": "H1 · 2  |  H2 · 3  |  H3 · 4  |  H4 · 6  |  H5 · 2  |  H6 · 3  |  H7 · 5  |  H8 · 6  |  H9 · 2"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000045",
  "author": "cadd1e00-1100-4000-8000-000000000016",
  "kind": "achievement",
  "title": "Collect 500 range balls",
  "caption": "I know where every yardage sign is now.",
  "detail": "Collect 500 range balls"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000015",
  "author": "cadd1e00-1100-4000-8000-000000000006",
  "kind": "photo",
  "title": "A little lakeside quiet",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000086",
  "author": "cadd1e00-1100-4000-8000-000000000003",
  "kind": "scorecard",
  "title": "Misty Twilight · 33 over 9",
  "caption": "Took the scenic route on a few holes.",
  "detail": "H1 · 4  |  H2 · 2  |  H3 · 5  |  H4 · 4  |  H5 · 2  |  H6 · 5  |  H7 · 4  |  H8 · 2  |  H9 · 5"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000056",
  "author": "cadd1e00-1100-4000-8000-000000000013",
  "kind": "achievement",
  "title": "Buy a cart from Cart Works",
  "caption": "First drive around the square.",
  "detail": "Buy a cart from Cart Works"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000026",
  "author": "cadd1e00-1100-4000-8000-000000000003",
  "kind": "video",
  "title": "Clubhouse drive-by",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000097",
  "author": "cadd1e00-1100-4000-8000-000000000020",
  "kind": "scorecard",
  "title": "Desert Sundown · 71 over 18",
  "caption": "My putting practice paid off today.",
  "detail": "H1 · 5  |  H2 · 2  |  H3 · 4  |  H4 · 2  |  H5 · 4  |  H6 · 6  |  H7 · 4  |  H8 · 6  |  H9 · 3  |  H10 · 6  |  H11 · 3  |  H12 · 5  |  H13 · 3  |  H14 · 5  |  H15 · 2  |  H16 · 5  |  H17 · 2  |  H18 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000067",
  "author": "cadd1e00-1100-4000-8000-000000000010",
  "kind": "scorecard",
  "title": "Desert Sundown · 78 over 18",
  "caption": "My putting practice paid off today.",
  "detail": "H1 · 6  |  H2 · 6  |  H3 · 6  |  H4 · 2  |  H5 · 2  |  H6 · 2  |  H7 · 3  |  H8 · 3  |  H9 · 3  |  H10 · 4  |  H11 · 4  |  H12 · 4  |  H13 · 5  |  H14 · 5  |  H15 · 5  |  H16 · 6  |  H17 · 6  |  H18 · 6"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000037",
  "author": "cadd1e00-1100-4000-8000-000000000020",
  "kind": "achievement",
  "title": "First albatross",
  "caption": "My longest hole-out yet.",
  "detail": "First albatross"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000007",
  "author": "cadd1e00-1100-4000-8000-000000000010",
  "kind": "photo",
  "title": "Watching the desert approach",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000078",
  "author": "cadd1e00-1100-4000-8000-000000000007",
  "kind": "scorecard",
  "title": "The Royal Classic · 33 over 9",
  "caption": "My front nine from the club archives.",
  "detail": "H1 · 3  |  H2 · 5  |  H3 · 2  |  H4 · 5  |  H5 · 2  |  H6 · 4  |  H7 · 2  |  H8 · 4  |  H9 · 6"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000048",
  "author": "cadd1e00-1100-4000-8000-000000000017",
  "kind": "achievement",
  "title": "Finish 10 mini rounds",
  "caption": "I have a favorite mini hole now.",
  "detail": "Finish 10 mini rounds"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000018",
  "author": "cadd1e00-1100-4000-8000-000000000007",
  "kind": "photo",
  "title": "Summit Pines in my camera roll",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000089",
  "author": "cadd1e00-1100-4000-8000-000000000004",
  "kind": "scorecard",
  "title": "Ocean’s Edge · 36 over 9",
  "caption": "The back half of this card was my favorite.",
  "detail": "H1 · 4  |  H2 · 5  |  H3 · 6  |  H4 · 3  |  H5 · 4  |  H6 · 5  |  H7 · 2  |  H8 · 3  |  H9 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000059",
  "author": "cadd1e00-1100-4000-8000-000000000014",
  "kind": "scorecard",
  "title": "Ocean’s Edge · 38 over 9",
  "caption": "The back half of this card was my favorite.",
  "detail": "H1 · 5  |  H2 · 4  |  H3 · 3  |  H4 · 3  |  H5 · 2  |  H6 · 6  |  H7 · 6  |  H8 · 5  |  H9 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000029",
  "author": "cadd1e00-1100-4000-8000-000000000004",
  "kind": "achievement",
  "title": "9 holes played",
  "caption": "Nine in the book. The last putt was the longest.",
  "detail": "9 holes played"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000100",
  "author": "cadd1e00-1100-4000-8000-000000000001",
  "kind": "scorecard",
  "title": "Summit Pines · 72 over 18",
  "caption": "Keeping this one in the scorebook.",
  "detail": "H1 · 6  |  H2 · 4  |  H3 · 2  |  H4 · 6  |  H5 · 4  |  H6 · 2  |  H7 · 6  |  H8 · 4  |  H9 · 2  |  H10 · 6  |  H11 · 4  |  H12 · 2  |  H13 · 6  |  H14 · 4  |  H15 · 2  |  H16 · 6  |  H17 · 4  |  H18 · 2"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000070",
  "author": "cadd1e00-1100-4000-8000-000000000011",
  "kind": "scorecard",
  "title": "Summit Pines · 69 over 18",
  "caption": "Keeping this one in the scorebook.",
  "detail": "H1 · 2  |  H2 · 3  |  H3 · 4  |  H4 · 6  |  H5 · 2  |  H6 · 3  |  H7 · 5  |  H8 · 6  |  H9 · 2  |  H10 · 4  |  H11 · 5  |  H12 · 6  |  H13 · 3  |  H14 · 4  |  H15 · 5  |  H16 · 2  |  H17 · 3  |  H18 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000040",
  "author": "cadd1e00-1100-4000-8000-000000000001",
  "kind": "achievement",
  "title": "Finish rounds on 5 courses",
  "caption": "Half a shelf of course postcards.",
  "detail": "Finish rounds on 5 courses"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000010",
  "author": "cadd1e00-1100-4000-8000-000000000011",
  "kind": "photo",
  "title": "Another one airborne",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000081",
  "author": "cadd1e00-1100-4000-8000-000000000008",
  "kind": "scorecard",
  "title": "Misty Pinnacle · 36 over 9",
  "caption": "Took the scenic route on a few holes.",
  "detail": "H1 · 3  |  H2 · 3  |  H3 · 3  |  H4 · 4  |  H5 · 4  |  H6 · 4  |  H7 · 5  |  H8 · 5  |  H9 · 5"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000051",
  "author": "cadd1e00-1100-4000-8000-000000000018",
  "kind": "achievement",
  "title": "Frame a picture",
  "caption": "This one is going on the wall.",
  "detail": "Frame a picture"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000021",
  "author": "cadd1e00-1100-4000-8000-000000000008",
  "kind": "video",
  "title": "Watch the opening drive",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000092",
  "author": "cadd1e00-1100-4000-8000-000000000005",
  "kind": "scorecard",
  "title": "The Dunes · 36 over 9",
  "caption": "My putting practice paid off today.",
  "detail": "H1 · 5  |  H2 · 2  |  H3 · 4  |  H4 · 2  |  H5 · 4  |  H6 · 6  |  H7 · 4  |  H8 · 6  |  H9 · 3"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000062",
  "author": "cadd1e00-1100-4000-8000-000000000015",
  "kind": "scorecard",
  "title": "The Dunes · 36 over 9",
  "caption": "My putting practice paid off today.",
  "detail": "H1 · 5  |  H2 · 2  |  H3 · 4  |  H4 · 2  |  H5 · 4  |  H6 · 6  |  H7 · 4  |  H8 · 6  |  H9 · 3"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000032",
  "author": "cadd1e00-1100-4000-8000-000000000005",
  "kind": "achievement",
  "title": "100 holes played",
  "caption": "Saved the hundredth hole for my favorite course.",
  "detail": "100 holes played"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000002",
  "author": "cadd1e00-1100-4000-8000-000000000015",
  "kind": "photo",
  "title": "Holding the finish",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000073",
  "author": "cadd1e00-1100-4000-8000-000000000012",
  "kind": "scorecard",
  "title": "Royal at Sunrise · 73 over 18",
  "caption": "My full round from the club archives.",
  "detail": "H1 · 2  |  H2 · 6  |  H3 · 5  |  H4 · 5  |  H5 · 4  |  H6 · 3  |  H7 · 3  |  H8 · 2  |  H9 · 6  |  H10 · 6  |  H11 · 5  |  H12 · 4  |  H13 · 4  |  H14 · 3  |  H15 · 2  |  H16 · 2  |  H17 · 6  |  H18 · 5"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000043",
  "author": "cadd1e00-1100-4000-8000-000000000002",
  "kind": "achievement",
  "title": "Collect 50 range balls",
  "caption": "Getting the hang of turning the picker.",
  "detail": "Collect 50 range balls"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000013",
  "author": "cadd1e00-1100-4000-8000-000000000012",
  "kind": "photo",
  "title": "Crossing the village",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000084",
  "author": "cadd1e00-1100-4000-8000-000000000009",
  "kind": "scorecard",
  "title": "Coastal Sunset · 36 over 9",
  "caption": "The back half of this card was my favorite.",
  "detail": "H1 · 4  |  H2 · 5  |  H3 · 6  |  H4 · 3  |  H5 · 4  |  H6 · 5  |  H7 · 2  |  H8 · 3  |  H9 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000054",
  "author": "cadd1e00-1100-4000-8000-000000000019",
  "kind": "achievement",
  "title": "Buy another home",
  "caption": "Picked up the keys today.",
  "detail": "Buy another home"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000024",
  "author": "cadd1e00-1100-4000-8000-000000000009",
  "kind": "video",
  "title": "One last putt",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000095",
  "author": "cadd1e00-1100-4000-8000-000000000006",
  "kind": "scorecard",
  "title": "Summit Afterglow · 39 over 9",
  "caption": "Keeping this one in the scorebook.",
  "detail": "H1 · 5  |  H2 · 5  |  H3 · 5  |  H4 · 6  |  H5 · 6  |  H6 · 6  |  H7 · 2  |  H8 · 2  |  H9 · 2"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000065",
  "author": "cadd1e00-1100-4000-8000-000000000016",
  "kind": "scorecard",
  "title": "Summit Afterglow · 36 over 9",
  "caption": "Keeping this one in the scorebook.",
  "detail": "H1 · 6  |  H2 · 4  |  H3 · 2  |  H4 · 6  |  H5 · 4  |  H6 · 2  |  H7 · 6  |  H8 · 4  |  H9 · 2"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000035",
  "author": "cadd1e00-1100-4000-8000-000000000006",
  "kind": "achievement",
  "title": "First eagle",
  "caption": "The second shot set it up.",
  "detail": "First eagle"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000005",
  "author": "cadd1e00-1100-4000-8000-000000000016",
  "kind": "photo",
  "title": "A ribbon of green",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000076",
  "author": "cadd1e00-1100-4000-8000-000000000013",
  "kind": "scorecard",
  "title": "Misty Twilight · 72 over 18",
  "caption": "Took the scenic route on a few holes.",
  "detail": "H1 · 2  |  H2 · 4  |  H3 · 6  |  H4 · 4  |  H5 · 6  |  H6 · 3  |  H7 · 6  |  H8 · 3  |  H9 · 5  |  H10 · 3  |  H11 · 5  |  H12 · 2  |  H13 · 5  |  H14 · 2  |  H15 · 4  |  H16 · 2  |  H17 · 4  |  H18 · 6"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000046",
  "author": "cadd1e00-1100-4000-8000-000000000003",
  "kind": "achievement",
  "title": "Finish 1 mini round",
  "caption": "Kept the scorecard from my first mini round.",
  "detail": "Finish 1 mini round"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000016",
  "author": "cadd1e00-1100-4000-8000-000000000013",
  "kind": "photo",
  "title": "The Royal Classic postcard",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000087",
  "author": "cadd1e00-1100-4000-8000-000000000010",
  "kind": "scorecard",
  "title": "Desert Sundown · 34 over 9",
  "caption": "My putting practice paid off today.",
  "detail": "H1 · 4  |  H2 · 3  |  H3 · 2  |  H4 · 2  |  H5 · 6  |  H6 · 5  |  H7 · 5  |  H8 · 4  |  H9 · 3"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000057",
  "author": "cadd1e00-1100-4000-8000-000000000020",
  "kind": "achievement",
  "title": "Own three Cart Works purchases",
  "caption": "A cart for every mood.",
  "detail": "Own three Cart Works purchases"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000027",
  "author": "cadd1e00-1100-4000-8000-000000000010",
  "kind": "video",
  "title": "Along the lakeshore",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000098",
  "author": "cadd1e00-1100-4000-8000-000000000007",
  "kind": "scorecard",
  "title": "The Royal Classic · 39 over 9",
  "caption": "My front nine from the club archives.",
  "detail": "H1 · 6  |  H2 · 2  |  H3 · 3  |  H4 · 5  |  H5 · 6  |  H6 · 2  |  H7 · 4  |  H8 · 5  |  H9 · 6"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000068",
  "author": "cadd1e00-1100-4000-8000-000000000017",
  "kind": "scorecard",
  "title": "The Royal Classic · 39 over 9",
  "caption": "My front nine from the club archives.",
  "detail": "H1 · 6  |  H2 · 2  |  H3 · 3  |  H4 · 5  |  H5 · 6  |  H6 · 2  |  H7 · 4  |  H8 · 5  |  H9 · 6"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000038",
  "author": "cadd1e00-1100-4000-8000-000000000007",
  "kind": "achievement",
  "title": "Finish rounds on 1 course",
  "caption": "Starting the course collection.",
  "detail": "Finish rounds on 1 course"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000008",
  "author": "cadd1e00-1100-4000-8000-000000000017",
  "kind": "photo",
  "title": "The Dunes from greenside",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000079",
  "author": "cadd1e00-1100-4000-8000-000000000014",
  "kind": "scorecard",
  "title": "Ocean’s Edge · 78 over 18",
  "caption": "The back half of this card was my favorite.",
  "detail": "H1 · 3  |  H2 · 6  |  H3 · 4  |  H4 · 3  |  H5 · 6  |  H6 · 4  |  H7 · 3  |  H8 · 6  |  H9 · 4  |  H10 · 3  |  H11 · 6  |  H12 · 4  |  H13 · 3  |  H14 · 6  |  H15 · 4  |  H16 · 3  |  H17 · 6  |  H18 · 4"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000049",
  "author": "cadd1e00-1100-4000-8000-000000000004",
  "kind": "achievement",
  "title": "Six mini holes in 18 strokes or fewer",
  "caption": "Pace mattered more than power.",
  "detail": "Six mini holes in 18 strokes or fewer"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000019",
  "author": "cadd1e00-1100-4000-8000-000000000014",
  "kind": "photo",
  "title": "A flag in the mist",
  "caption": "",
  "detail": ""
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000090",
  "author": "cadd1e00-1100-4000-8000-000000000011",
  "kind": "scorecard",
  "title": "Summit Pines · 37 over 9",
  "caption": "Keeping this one in the scorebook.",
  "detail": "H1 · 4  |  H2 · 6  |  H3 · 3  |  H4 · 6  |  H5 · 3  |  H6 · 5  |  H7 · 3  |  H8 · 5  |  H9 · 2"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000060",
  "author": "cadd1e00-1100-4000-8000-000000000001",
  "kind": "scorecard",
  "title": "Summit Pines · 39 over 9",
  "caption": "Keeping this one in the scorebook.",
  "detail": "H1 · 5  |  H2 · 5  |  H3 · 5  |  H4 · 6  |  H5 · 6  |  H6 · 6  |  H7 · 2  |  H8 · 2  |  H9 · 2"
 },
 {
  "id": "cadd1e00-1200-4000-8000-000000000030",
  "author": "cadd1e00-1100-4000-8000-000000000011",
  "kind": "achievement",
  "title": "18 holes played",
  "caption": "Played both nines this time.",
  "detail": "18 holes played"
 }
];
