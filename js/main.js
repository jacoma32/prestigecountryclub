import {bankPanel,pinGoal} from './creek-bank.js';
import {merchants,creekGoods} from './willow-directory.js?v=lookout1';
import {creekExperience} from './creek-experiences.js?v=lookout1';
import {setupCaddie} from './caddie-job.js';
import {setupService} from './grille-service.js';
import {meals} from './meals.js?v=wc3';
import {openDining} from './restaurant.js?v=wc3';
import {setupDive} from './lake-dive.js';
import {setupRangePicker} from './village-activities.js?v=rangecrew1';
import {setupGarage} from './cart-shop.js?v=locker1';
import {setupRealty} from './realty.js';
import {setupDecor} from './home-decor.js?v=playerMirror1';
import {setupPhone} from './club-phone.js?v=lookout1';
import {beginGreenWalk,endGreenWalk,greenAction} from './green-walk.js?v=landmarks1';
import {updateControls} from './round-controls.js?v=phone1';
import {powers} from './food-powers.js';
import {updatePuttGuide} from './putt-guide.js';
import {openMarket} from './market.js?v=phone1';
import {syncMarketGear} from './market-visuals.js?v=marker1';
import {bindDeveloperTools} from './developer-panel.js';
import {memberFinish} from './club-design.js?v=shirt300';
import {openStudio,placePracticeBall} from './village-services.js?v=shirt300';
import {Town} from './town.js?v=lookout1';
import {CLUBS,clubStats,equipmentTypes} from './club-stats.js';
import {setHatFinish} from './gear-logos.js?v=shortgame1';
import {gearImage} from './gear-preview.js?v=shortgame1';
import {setBallFinish} from './golf-ball.js?v=shortgame1';
import {Match} from './match.js?v=arrival1';
import {Clubhouse} from './clubhouse.js?v=party4';
import {poloTile} from './polo-patterns.js?v=playergear1';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {lightClubs} from './club-model.js?v=proshop1';
import * as THREE from 'three';
import {GolfGame,shopFullPowerDistance} from './game.js?v=willow1';
import {SoundEngine} from './sound.js?v=settings1';
import {applyTextSize,readPreferences,savePreferences} from './preferences.js?v=developer1';
import {OnlineRoom,partyLimit} from './online.js?v=willow1';
import {walletKey,wallet,catalog,gearSections,clubTypes,itemById,award,buy,wear,unequip,clubLoadout,clubChoice,fitClub,fittingStats,activateFoodPower} from './locker.js?v=wc3';
import {HoleMap} from './hole-map.js?v=lanepieces1';
import {golfDevice,bindTouchGolf} from './device-controls.js?v=mobileonly1';
import {loadPlayerSave,playerSave} from './player-save.js?v=giftbatch1';
const $=id=>document.getElementById(id);
let account;
try {
 account = await loadPlayerSave();
} catch (error) {
 console.error('Player save unavailable', error);
 $('loader').classList.add('hidden');
 $('error').textContent = 'Your account save could not load. Reload to try again.';
 $('error').classList.remove('hidden');
 throw error;
}
function returnToSignIn() {
 document.body.inert = true;
 const partyCode = new URLSearchParams(location.search).get('party');
 const destination = /^[A-Z0-9]{6}$/i.test(partyCode || '') ? '?party=' + encodeURIComponent(partyCode) : '?play=1';
 location.replace('./' + destination);
}
if (!account) {
 returnToSignIn();
 throw new Error('Sign-in required');
}
const { auth } = await import('./member-auth.js?v=username1');
let signingOut=false;
auth.onAuthStateChange((_event, session) => {
 $('quickDeveloper').hidden=session?.user?.email!=='bogeyboy@players.prestige.invalid';
 if (!session?.user?.user_metadata?.username){
  if(signingOut)location.replace('./');else returnToSignIn();
 }
});
window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
document.body.inert = false;
const device=golfDevice();
const holeMap=new HoleMap($('holeMap'),$('holeMapCanvas'));
document.body.dataset.golfDevice=device.name;
document.body.classList.toggle('touch-golf',device.touch);
$('shotHelp').textContent=device.touch?'HOLD SWING FOR POWER · RELEASE TO HIT':'HOLD SPACE FOR POWER · RELEASE TO SWING';
$('openBag').textContent=device.touch?'Club bag':'C · CLUB BAG';
const renderer=new THREE.WebGLRenderer({antialias:!device.touch,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio,device.touch?1.25:1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;$('viewport').appendChild(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,1100);const sun=new THREE.DirectionalLight(0xffe7c7,2.1);sun.position.set(-65,100,42);sun.castShadow=true;sun.shadow.mapSize.setScalar(device.touch?1024:2048);sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=14;sun.shadow.camera.bottom=-14;sun.shadow.camera.near=.5;sun.shadow.camera.far=320;sun.shadow.normalBias=.009;sun.shadow.bias=-.00012;scene.add(sun.target);scene.add(sun);scene.add(new THREE.HemisphereLight(0xc3e8ff,0x55513e,1.25));
lightClubs(renderer,new RoomEnvironment());
const game=new GolfGame(renderer,scene,camera),sound=new SoundEngine();game.touchControls=device.touch;
if(device.touch)bindTouchGolf(game,{swing:$('touchSwing'),left:$('touchAimLeft'),right:$('touchAimRight')});
game.onSfx=(event,detail)=>sound.play(event,detail);let page='home';
const activeUser=account;
$('lobbyStage').dataset.touch=String(device.touch);
$('gameSignOut').onclick=async()=>{
 signingOut=true;
 $('gameSignOut').disabled=true;
 try{
  const {error}=await auth.signOut({scope:'local'});
  if(error)throw error;
  location.replace('./');
 }catch{
  signingOut=false;$('gameSignOut').disabled=false;
  town.speak('Sign out','Sign-out failed. Please try again.');
 }
};
bindDeveloperTools(enabled=>{
 clearTimeout(developerTimer);
 playerSave().developerUntil=enabled?Date.now()+30*60*1000:0;
 applyGear();renderGear();
 if(enabled)developerTimer=setTimeout(()=>{applyGear();renderGear()},30*60*1000+50);
});
let developerTimer;
const developerRemaining=playerSave().developerUntil-Date.now();
if(developerRemaining>0)developerTimer=setTimeout(()=>{applyGear();renderGear();},developerRemaining+50);
const preview = document.querySelector('#golfer .preview');
const stage=$('lobbyStage'),lobby=new Clubhouse(game.golfer,stage,finishApparel);
let boutique=false,ballsOnly=false,creekStore=null;
const town=new Town(game.golfer,action=>{
 creekStore=null;
 if(action==='bankATM'){
  town.speak('Prestige Bank ATM','');bankPanel($('villageBody'),playerSave(),false,renderGear,true);return;
 }
 if(action==='bank'){
  town.speak('Prestige Bank','');bankPanel($('villageBody'),playerSave(),true,renderGear);return;
 }
 if(action.startsWith('creek:'))return creekExperience(town,action.slice(6),renderGear,sound);
 if(action.startsWith('brand:')){
  const id=action.slice(6),brand=merchants.find(m=>m.id===id)?.brand||creekGoods.find(i=>i.store===id)?.brand;
  creekStore={id,brand};boutique=ballsOnly=false;
  const first=catalog.find(i=>i.brand===brand);
  Object.assign(gearView.store,{slot:Object.hasOwn(clubTypes,first.slot)?'clubs':first.slot,brand:'',clubType:''});showPage('store');return;
 }
 if(action==='furniture'||action.startsWith('furniture:'))return decor.shop(action.split(':')[1]);
 if(action==='cartshop'||action.startsWith('cartshop:'))return garage.open(action.split(':')[1]);
 if(action==='realty'||action.startsWith('realty:'))return realty.open(action.split(':')[1]);
 if(action==='mini'){if(room.connected)return openPartyPanel(room.role==='host'?'host':'guest');if(savedRound('mini'))return showSoloPrompt(false,'mini');return chooseRound($('miniCourse'))}
 if(action.startsWith('dine:'))return openDining(town,action.split(':')[1],renderGear);
 if(action==='dive')return dive.open();
 if(action==='caddie')return caddie.open();
 if(action.startsWith('service:'))return town.service.act(action.slice(8));
 if(action==='picker')return picker.open();
 if(action==='phone')return phone.buy();
 if(action==='frames')return phone.frameShop();
 if(action.startsWith('market:')){openMarket(town,action.slice(7),()=>{renderGear();applyGear()});return}
 if(action==='studio'){openStudio(town,()=>{applyGear();renderGear()});return}
 if(action==='practice'){if(room.room)endOnline();start('practice').then(()=>{if(game.started&&game.course==='practice')placePracticeBall(game)});return}
 ballsOnly=action==='ballshop';
 if(ballsOnly){boutique=false;Object.assign(gearView.store,{slot:'ball',brand:'',clubType:''});showPage('store');return}
 if(action==='settings'){location.assign('./settings.html?from=clubhouse');return}
 if(action==='range'){$('rangeTab').click();return}
 if(action==='fit'){openFitting();return}
 if(action==='courses'||action==='willowCourses'){
  const kind=action==='willowCourses'?'willow':'golf';
  if(room.connected&&room.settings?.course&&courseKind(room.settings.course)!==kind){
   town.speak('Start your round','Your group has a round at another club. Leave that group to start a round here.');
   const leave=document.createElement('button');leave.className='glass';leave.textContent='Leave group and choose a course';leave.onclick=()=>{endOnline();$('villageDialog').close();town.action(action)};$('villageBody').append(leave);return;
  }
  if(room.connected){openPartyPanel(room.role==='host'?'host':'guest');return}
  if(savedRound(kind)){showPage('courses');showSoloPrompt(false,kind);return}
  town.speak('Start your round','');
  for(const card of document.querySelectorAll('[data-course]:not(#miniCourse)')){
   if(card.dataset.course.startsWith('willow-')!==(action==='willowCourses'))continue;
   const b=document.createElement('button');b.className='glass';b.textContent=card.querySelector('h3').textContent;
   b.onclick=()=>{$('villageDialog').close();chooseRound(card)};$('villageBody').append(b);
  }
  return;
 }
 boutique=action==='boutique';
 if(boutique)Object.assign(gearView.store,{slot:'shirt',brand:'',clubType:''});
 showPage(boutique?'store':action);
});
const dive=setupDive(renderer,playerSave(),()=>renderGear(),sizeCanvas,town);
const caddie=setupCaddie(renderer,town,playerSave(),renderGear,sizeCanvas);
town.service=setupService(town,playerSave(),renderGear);
const picker=setupRangePicker(renderer,town,playerSave(),renderGear,sizeCanvas);
const garage=setupGarage(town,game,playerSave(),()=>renderGear());
const realty=setupRealty(town,playerSave(),()=>renderGear());
const decor=setupDecor(town,playerSave(),()=>page,()=>renderGear());
const phone=setupPhone({town,game,renderer,page:()=>page,save:playerSave(),username:account.username,refresh:()=>{renderGear();applyGear()}});
function sizeCanvas() {
 const box = renderer.domElement.parentElement.getBoundingClientRect();
 if (!box.width || !box.height) return;
 camera.aspect = box.width / box.height;
 camera.updateProjectionMatrix();
 renderer.setSize(box.width, box.height);
}
new ResizeObserver(sizeCanvas).observe(preview);new ResizeObserver(sizeCanvas).observe(stage);
const showPage=id=>{if(id==='courses')filterClubCourses();if(id!=='store')creekStore=null;if(id==='locker'){$('marketPurchases').open=false;$('lockerCartNotice').textContent=''}if(id!=='playing'){document.body.classList.remove('reading-green');endGreenWalk(game);game.ballMarked=false;game.lastPlayableShot=null;if(game.marketMarker)game.marketMarker.visible=false;if(game.unmarkedScale){game.ball.scale.copy(game.unmarkedScale);game.unmarkedScale=null}updatePuttGuide(game,false)}if(town.snack)town.snack.visible=id==='home';if(id!=='playing'&&page==='playing'&&onlineActive)endOnline();if(page==='home'&&id!=='home'){town.leave();scene.add(game.golfer.root)}page=id;$('backToVillage').hidden=['playing','home'].includes(id);document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('selected',b.dataset.page===id));document.body.classList.toggle('is-playing',id==='playing');(id==='home'?stage:id==='golfer'?preview:$('viewport')).appendChild(renderer.domElement);sizeCanvas();if(id==='store'||id==='locker')renderGear();if(id!=='playing'){game.enterMenu();if(id==='golfer')game.enterPreview();if(id==='home'){town.enter();refreshTags();if(room.connected)room.send({type:'appearance',profile:playerCard()})}}};
$('backToVillage').onclick=()=>{boutique=ballsOnly=false;showPage('home')};

$('picnicBag').onclick=()=>{if(town.seat)openMarket(town,'picnic',()=>{renderGear();applyGear()})};
$('markBall').onclick=()=>{if(game.greenWalk)endGreenWalk(game);else beginGreenWalk(game)};
for(const button of $('greenWalkPad').querySelectorAll('[data-walk]')){
 button.onpointerdown=e=>{if(!game.greenWalk)return;if(button.dataset.walk==='read'||button.dataset.walk==='return'){greenAction(game,button.dataset.walk);return}e.preventDefault();button.setPointerCapture(e.pointerId);game.greenWalk.keys.add(button.dataset.walk)};
 button.onlostpointercapture=()=>game.greenWalk?.keys.delete(button.dataset.walk);
}
function eligiblePower(kind){
 if(game.greenWalk||page!=='playing'||!game.started||game.course==='range'||onlineActive||game.spectating||game.swinging||game.charging||game.bagPhase||game.cartTrip||game.modal||game.placing||game.waterWait||document.querySelector('dialog[open]'))return false;
 if(kind==='retry')return !!game.lastPlayableShot;
 if(kind==='read')return game.club==='putter'&&game.world.lie(game.position.x,game.position.z)==='GREEN';
 return true;
}
$('usePower').onclick=async()=>{
 const round=game.roundId,hole=game.index,kind=playerSave().state.wallet?.market?.readyPower;
 if(!kind||game.powerBusy||!eligiblePower(kind))return;
 game.powerBusy=true;
 try{
  await activateFoodPower(round,hole,kind);
  if(game.roundId===round&&game.index===hole&&page==='playing'){
   if(meals[kind])game.mealEffect=meals[kind];
   if(kind==='retry')game.replayShot();else game.notify(powers[kind].name.toUpperCase()+' ACTIVE');
  }
 }catch(error){game.notify(error.message)}finally{game.powerBusy=false}
};
$('quickLocker').onclick=()=>{if(page!=='playing'){boutique=ballsOnly=false;showPage('locker')}};
const lessons=[
 ['WELCOME TO PRESTIGE','I’m Coach Timmy. Welcome to the club! I’ll show you how to set up, aim, swing and putt.','talk'],
 ['SET UP YOUR BALL','First, place your tee and ball. Watch me demonstrate the setup.','tee'],
 ['CHOOSE YOUR CLUB','The game starts you with a club for the distance to the pin. '+(device.touch?'Tap Club bag':'Press C or click Club Bag')+' to choose a different club. Use a driver for long shots, an iron for approaches, a wedge for short shots, and a putter on the green.','pointGesture'],
 ['AIM YOUR SHOT',(device.touch?'Tap the left and right arrows to aim.':'Press A or D, or use the left and right arrow keys to aim.')+' Keep the blue tracer on your target and check the wind before you swing.','point'],
 ['WATCH A FULL SWING',(device.touch?'Touch and hold Swing to build power.':'Hold Space to build power.')+' Release near the highlighted zone to hit the ball.','drive'],
 ['CHIPPING & PUTTING','Use your wedge around the green and the putter once you reach the putting surface. The putting grid arrows point downhill, and the distance to the cup is shown in feet.','chip'],
 ['YOU’RE READY','That’s the basics. Your golfer is ready. Play the hole, keep your score, and I’ll be here if you need a hand.','clap']
];let lessonIndex=0;
const renderLesson=()=>{const [title,body,action]=lessons[lessonIndex];$('coachTitle').textContent=title;$('coachText').textContent=body;$('coachProgress').textContent=`LESSON ${lessonIndex+1} / ${lessons.length}`;$('coachNext').textContent=lessonIndex===lessons.length-1?'START PLAYING →':'NEXT →';game.coachAction(action);sound.play('menu')};
const closeTutorial=()=>{$('tutorialOverlay').classList.add('hidden');try{localStorage.setItem('prestiege-v4-tutorial-done','yes')}catch{}};
const openTutorial=()=>{lessonIndex=0;$('tutorialOverlay').classList.remove('hidden');renderLesson()};
$('coachNext').onclick=()=>{if(++lessonIndex>=lessons.length)closeTutorial();else renderLesson()};$('coachSkip').onclick=closeTutorial;
game.onPracticeCup=()=>{game.lastPlayableShot=null;placePracticeBall(game)};
$('practiceReposition').onclick=()=>{if(!game.powerBusy){endGreenWalk(game);game.lastPlayableShot=null;placePracticeBall(game)}};
const start=async(name='royal',tutorial=false,length=18,checkpoint=null)=>{
 $('practiceReposition').hidden=name!=='practice';showPage('playing');$('loader').classList.remove('hidden');try{await game.begin(name,tutorial,length,checkpoint);
 if(!onlineActive&&name!=='practice'&&name!=='range'&&!checkpoint){
  try{await saveSoloCheckpoint(game.roundId,[],true)}catch(error){game.notify(error.message)}
 }$('loader').classList.add('hidden');if(tutorial)openTutorial()}catch(e){$('loader').classList.add('hidden');$('error').textContent='Could not start round: '+e.message;$('error').classList.remove('hidden')}};
document.querySelectorAll('[data-page]:not(#playGolf)').forEach(button=>button.addEventListener('click',()=>showPage(button.dataset.page)));
$('settingsTab').onclick=()=>location.assign('./settings.html?from=clubhouse');
const playMode=$('playMode');
let selectedCourse='',selectedLength=18;
function chooseRound(button){
 if(button.dataset.course!=='mini'&&courseKind(button.dataset.course)!==currentClub())return;
 selectedCourse=button.dataset.course;
 $('playModeCourse').textContent=button.querySelector('h3').textContent;
 $('playModeTitle').textContent='How many holes do you want to play?';
 $('roundLengths').hidden=false;
 $('playChoices').hidden=true;
 playMode.showModal();
}
function courseKind(course){return course==='mini'?'mini':course?.startsWith('willow-')?'willow':'golf'}
function currentClub(){return town.area.id==='willowClub'||(town.area.id==='outside'&&town.location.x>246)||town.area.id.startsWith('willow')||town.area.id.startsWith('wc-')||['riverGear','millGoods'].includes(town.area.id)?'willow':'golf'}
function filterClubCourses(){
 const kind=currentClub();
 for(const card of document.querySelectorAll('.course-grid [data-course]')){
  const visible=courseKind(card.dataset.course)===kind;card.hidden=!visible;card.style.display=visible?'':'none';
 }
 const description=document.querySelector('#courses .course-grid')?.previousElementSibling?.querySelector('p:last-child');
 if(description)description.textContent=kind==='willow'?'A winding river, clifftop wind and staggered bunkers · Three courses · 9 or 18 holes.':'Prestige Country Club · Ten courses · 9 or 18 holes.';
}
function openPlayGolf(){
 if(playMode.open)return;
 showPage(room.connected?'home':'courses');
 if(!room.connected)showSoloPrompt(false,currentClub());
}
const soloDialog=$('soloRoundDialog');
const soloStatus=$('soloRoundStatus');

const roundKeys={golf:'soloRound',willow:'willowRound',mini:'miniRound'};
function savedRound(kind,state=playerSave().state){
 const stored=state[roundKeys[kind]];
 if(stored&&courseKind(stored.course)===kind)return stored;
 const legacy=state.soloRound;
 return legacy&&courseKind(legacy.course)===kind?legacy:null;
}
function splitRoundSaves(state){
 const old=state.soloRound;
 if(!old)return;
 const target=roundKeys[courseKind(old.course)];
 if(target!=='soloRound'){state[target]??=old;delete state.soloRound}
}
function saveSoloCheckpoint(id,scores,create=false){
 const {course,roundLength:length}=game,key=roundKeys[courseKind(course)];
 return playerSave().update(state=>{
  splitRoundSaves(state);
  if(create&&state[key])throw Error('Finish or end your saved round first.');
  if(!create&&(state[key]?.id!==id||state[key].scores.length>=scores.length))return;
  if(scores.length>=length)delete state[key];
  else state[key]={id,course,length,scores};
 });
}
let promptKind='golf',leavingRound=false;
function showSoloPrompt(leaving=false,kind='golf'){
 const saved=savedRound(kind);
 if(!saved||soloDialog.open)return;
 promptKind=kind;leavingRound=leaving;
 const course=[...document.querySelectorAll('[data-course]')].find(button=>button.dataset.course===saved.course);
 if(!course)return;
 $('soloRoundTitle').textContent=leaving?'Leave your round?':kind==='mini'?'Continue your mini-putting round?':'Continue your round?';
 $('soloRoundDetails').textContent=course.querySelector('h3').textContent+' · Hole '+(saved.scores.length+1)+' of '+saved.length+' · Saved between holes';
 $('resumeSolo').hidden=leaving;
 $('keepSolo').textContent=leaving?'Save and leave':kind==='mini'?'Round options':'Keep for later';
 soloStatus.textContent='';
 soloDialog.showModal();
}
$('resumeSolo').onclick=()=>{
 const saved=savedRound(promptKind);
 soloDialog.close();
 if(saved)start(saved.course,false,saved.length,saved);
};
$('keepSolo').onclick=()=>{
 soloDialog.close();
 if(game.started&&page==='playing')showPage('home');
 else if(promptKind==='mini'&&!leavingRound)chooseRound($('miniCourse'));
};
$('endSolo').onclick=async()=>{
 const id=savedRound(promptKind)?.id,key=roundKeys[promptKind];
 if(!id)return;
 const button=$('endSolo');
 button.disabled=$('keepSolo').disabled=$('resumeSolo').disabled=true;
 try{
  await playerSave().update(state=>{splitRoundSaves(state);if(state[key]?.id===id)delete state[key]});
  soloDialog.close();
  if(promptKind==='mini'){showPage('home');if(!leavingRound)chooseRound($('miniCourse'))}else showPage(page==='playing'?'home':'courses');
 }catch{
  soloStatus.textContent='Could not end the saved round. Try again.';
 }finally{
  button.disabled=$('keepSolo').disabled=$('resumeSolo').disabled=false;
 }
};
$('heroPlay').onclick=$('playGolf').onclick=openPlayGolf;
for(const button of document.querySelectorAll('[data-round-length]')){
 button.onclick=()=>{
  selectedLength=Number(button.dataset.roundLength);
  $('playModeTitle').textContent='Are you playing by yourself or with friends?';
  $('roundLengths').hidden=true;
  $('playChoices').hidden=false;
  $('playSolo').textContent=selectedCourse==='mini'&&savedRound('mini')?'Continue solo mini round':'By myself';
  $('playSolo').focus();
 };
}
$('playSolo').onclick=()=>{
 playMode.close();
 const kind=courseKind(selectedCourse);if(savedRound(kind)){if(kind==='mini'){if(room.room)endOnline();const saved=savedRound(kind);start('mini',false,saved.length,saved)}else showSoloPrompt(false,kind);return}
 if(room.room)endOnline();
 start(selectedCourse,selectedCourse!=='mini'&&!localStorage.getItem('prestiege-v4-tutorial-done'),selectedLength);
};
$('playWithFriend').onclick=()=>{
 playMode.close();
 openPartyPanel('role');
};
for(const button of document.querySelectorAll('[data-course]')){
 button.onclick=()=>chooseRound(button);
}
$('rangeTab').onclick=()=>{if(room.room)endOnline();start('range',false)};$('exitRound').onclick=()=>{
 if(game.course==='practice'){showPage('home');return}
 const kind=courseKind(game.course);if(!onlineActive&&savedRound(kind)?.id===game.roundId)showSoloPrompt(true,kind);
 else showPage('home');
};$('toClubhouse').onclick=()=>showPage('home');$('nextHole').onclick=()=>{if(!match){if(game.index===game.roundLength)start(game.course,false,game.roundLength);else game.actionNext();}else if(match.complete)showPage('home');else match.nextHole()};$('resetAim').onclick=()=>{game.aimDelta(-game.aim)};$('openBag').onclick=()=>{game.cancelCharge();game.openBag()};
$('closeBag').onclick=()=>game.returnFromBag(game.club);
$('bagContents').addEventListener('click',event=>{
 const button=event.target.closest('[data-pick]');
 if(button)game.returnFromBag(button.dataset.pick);
});
$('playing').addEventListener('pointermove',event=>{
 if(event.target.closest('button'))return;
 if(game.bagPhase==='select')game.highlightBagClub(game.clubUnderPointer(event));
});
$('playing').addEventListener('pointerleave',()=>game.highlightBagClub(null));
$('playing').addEventListener('click',event=>{
 if(event.target.closest('button'))return;
 const club=game.clubUnderPointer(event);if(club)game.returnFromBag(club);
});
document.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>game.setShape(b.dataset.shape));
const saved=playerSave() ? (playerSave().state.golfer || {}) : (()=>{try{return JSON.parse(localStorage.getItem('prestiege-golfer'))||{}}catch{return {}}})();$('golferName').value=saved.name||'ROOKIE';$('golferFrame').value=saved.frame||'male';$('shirtColor').value=saved.shirt||'#e9f0e9';$('hairColor').value=saved.hair||'#36261f';$('eyeColor').value=saved.eyes||'#4c8069';$('skinColor').value=saved.skin||'#ba8c70';$('pantsColor').value=saved.pants||'#1d3535';
const palette=()=>({shirt:$('shirtColor').value,pants:$('pantsColor').value,hair:$('hairColor').value,eyes:$('eyeColor').value,skin:$('skinColor').value});
function applyGear(){
 syncMarketGear(game,town,wallet().market?.selected||{},wallet().market?.custom);
 const {equipped,fittings={}}=wallet();
 setBallFinish(game.ball,itemById(equipped.ball));
 game.equipment={...clubLoadout(equipped),bag:equipped.bag,ball:equipped.ball};
 game.equipment.fittings=fittings;
 game.equipment.windFit=Object.fromEntries(Object.keys(CLUBS).map(type=>[type,fittings[clubChoice(equipped,type).id]?.[type]?.['wind control']||0]));
 game.previewKey=null;game.fullPowerKey=null;
 game.setBagFinish(itemById(equipped.bag),game.equipment);
 game.golfer.applyAppearance(palette());
 finishApparel(game.golfer,equipped.shirt,equipped.hat,game.equipment);
}
function finishApparel(actor,shirt,hat,clubs){
 finishShirt(actor,shirt);
 const cap=itemById(hat);
 if(actor.outfit?.cap)setHatFinish(actor.outfit.cap,cap?.slot==='hat'?cap:itemById('club-cap'));
 actor.setEquipmentFinish(clubLoadout(clubs));
}
function finishShirt(actor,id){
 const shirt=itemById(id)?.slot==='shirt'?itemById(id):itemById('custom');
 const fabric=actor.outfit?.shirt;
 if(!fabric)return;
 if(shirt.brand==='PCC'||shirt.brand==='Member Studio'){fabric.userData.finish=null;memberFinish(fabric,shirt);return}
 fabric.userData.memberID=null;
 if(shirt.color)fabric.color.set(shirt.color);
 if(fabric.userData.finish===shirt.id)return;
 fabric.userData.finish=shirt.id;
 fabric.customProgramCacheKey=()=>shirt.pattern||'club-solid';
 fabric.onBeforeCompile=shader=>{
  if(!shirt.pattern)return;
  shader.uniforms.poloMask={value:poloTile(shirt.pattern).map};
  shader.vertexShader='varying vec2 poloUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n poloUV=vec2(position.x + 0.6*position.z,position.y)*12.0;');
  shader.fragmentShader='uniform sampler2D poloMask; varying vec2 poloUV;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float ink=texture2D(poloMask,poloUV).a;
   float lightness=dot(diffuse,vec3(.2126,.7152,.0722));
   vec3 thread=mix(vec3(.91,.89,.80),vec3(.045,.065,.06),smoothstep(.14,.45,lightness));
   diffuseColor.rgb=mix(diffuseColor.rgb,thread,ink*.78);`);
 };
 fabric.needsUpdate=true;
}
const gearPreviews=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  const item=itemById(target.dataset.item);
  try{
   const src=gearImage(item,game.golfer,$('shirtColor').value,game.equippedFrame,finishShirt);
   if(src){
    const image=new Image();image.src=src;image.alt='';target.replaceChildren(image);
   }
  }catch(error){console.warn('Gear preview unavailable:',error)}
  gearPreviews.unobserve(target);
 }
},{rootMargin:'150px'});
const gearView={
 store:{slot:'shirt',brand:''},
 locker:{slot:'shirt',brand:''}
};
function fittedItem(item,type){return {...item,fitting:game.equipment?.fittings?.[item.id]?.[type]}}
function showClubStats(item,types){
 $('clubStatsTitle').textContent=item.name;
 const rows=types.map(type=>{
  const stats=clubStats(type,item),row=document.createElement('tr');
  const title=document.createElement('th');title.scope='row';title.textContent=CLUBS[type].name;
  row.append(title);
  for(const value of type==='putter'?['—',stats.moi+(fittedItem(item,type).fitting?.forgiveness||0),stats.feel]:[shopFullPowerDistance(type,fittedItem(item,type))+' yd','—','—']){
   const cell=document.createElement('td');cell.textContent=value;row.append(cell);
  }
  return row;
 });
 $('clubStatsRows').replaceChildren(...rows);
 $('clubStatsDialog').showModal();
}

function openFitting(){
 const state=wallet(),owned=catalog.filter(item=>state.owned.includes(item.id)&&equipmentTypes(item).length);
 town.speak('Club fitting','');
 const body=$('villageBody');
 const select=(title)=>{
  const label=document.createElement('label'),field=document.createElement('select');
  label.textContent=title;label.append(field);body.append(label);return field;
 };
 const equipment=select('Equipment'),club=select('Club'),stat=select('Stat');
 equipment.replaceChildren(...owned.map(i=>new Option(i.name,i.id)));
 const current=clubChoice(state.equipped,'driver');
 if(owned.some(i=>i.id===current.id))equipment.value=current.id;
 const button=document.createElement('button'),status=document.createElement('p');
 button.className='cta';button.textContent='Confirm fitting · 200 coins';status.setAttribute('role','status');body.append(status,button);
 function refresh(){
  const w=wallet(),done=w.fittings?.[equipment.value]?.[club.value]?.[stat.value];
  status.textContent=done?'Already fitted · +5':w.credits<200?'Balance '+w.credits+' coins · 200 needed':'+5 '+stat.value+' · Balance '+w.credits+' coins';
  button.disabled=!!done||w.credits<200||!stat.value;
 }
 club.onchange=()=>{stat.replaceChildren(...fittingStats(club.value).map(s=>new Option(s,s)));refresh()};
 equipment.onchange=()=>{club.replaceChildren(...equipmentTypes(itemById(equipment.value)).map(t=>new Option(CLUBS[t].name,t)));club.onchange()};
 stat.onchange=refresh;equipment.onchange();
 button.onclick=async()=>{
  button.disabled=true;equipment.disabled=club.disabled=stat.disabled=true;
  try{await fitClub(equipment.value,club.value,stat.value);applyGear();renderGear();refresh();status.textContent='Fitting saved · +5 '+stat.value}
  catch(e){refresh();status.textContent=e.message}
  finally{equipment.disabled=club.disabled=stat.disabled=false}
 };
}
let savingBag=false;
function renderBag(state){
 const panel=$('lockerBag'),focused=document.activeElement?.dataset.bagSlot;
 const owned=state.owned.map(itemById).filter(Boolean);
 const set=itemById(state.equipped.clubs);
 panel.replaceChildren();
 for(const [slot,label] of Object.entries({clubs:'Full set',driver:'Driver',wood:'Fairway wood',hybrid:'Hybrid',irons:'Irons',wedges:'Wedges',putter:'Putter'})){
  const row=document.createElement('label'),title=document.createElement('span'),select=document.createElement('select');
  title.textContent=label;select.dataset.bagSlot=slot;
  if(slot!=='clubs')select.add(new Option('From set · '+(set?.name||'Starter set'),''));
  const options=owned.filter(i=>i.slot===slot).sort((a,b)=>a.name.localeCompare(b.name));
  for(const item of options)select.add(new Option(item.name,item.id));
  select.value=state.equipped[slot]||'';select.disabled=savingBag||select.length<2;
  select.onchange=async()=>{
   if(savingBag)return;const choice=select.value;savingBag=true;
   panel.querySelectorAll('select').forEach(s=>s.disabled=true);
   try{
    if(choice)await wear(choice);else await unequip(slot);
    applyGear();if(room.connected)room.send({type:'appearance',profile:playerCard()});
    $('lockerBagNotice').textContent=label+' equipped · '+(itemById(choice)?.name||set?.name||'Starter set');
   }catch(error){$('lockerBagNotice').textContent=error.message}
   finally{savingBag=false;renderGear();panel.querySelector('[data-bag-slot="'+slot+'"]')?.focus()}
  };
  row.append(title,select);panel.append(row);
 }
 if(focused)panel.querySelector('[data-bag-slot="'+focused+'"]')?.focus();
}
function renderGear(){
 const state=wallet();
 $('creditBalance').textContent=state.credits+' COINS';
 $('creditBalance').ariaLabel=state.credits+' coins';
 if(page!=='store'&&page!=='locker')return;
 if(page==='locker'){renderBag(state);garage.locker()}
 if(page==='locker')openMarket(town,'pouch',()=>{applyGear();renderGear()},$('lockerMarket'));
 const view=page,list=$(view+'Items'),filters=$(view+'Categories');
 const filter=gearView[view],{slot}=filter;
 if(!filters.children.length){
  for(const [category,label] of Object.entries(gearSections)){
   const button=document.createElement('button');
   button.type='button';button.className='glass';button.dataset.category=category;button.textContent=label;
   button.onclick=()=>{Object.assign(filter,{slot:category,brand:'',clubType:''});$(view+'Status').textContent='';renderGear()};
   filters.append(button);
  }
 }
 for(const button of filters.children){
  button.hidden=(ballsOnly&&view==='store'&&button.dataset.category!=='ball')||boutique&&view==='store'&&!['bag','hat','shirt','ball'].includes(button.dataset.category);
  button.setAttribute('aria-pressed',String(button.dataset.category===slot));
 }
 if(view==='store')$('store').querySelector('h2').textContent=creekStore?creekStore.brand:boutique?'PCC OUTFITTER':ballsOnly?'BALL SHOP':'PRESTIGE PRO SHOP';
 gearPreviews.disconnect();
 list.replaceChildren();
 const typeSelect=$(view+'ClubType');
 typeSelect.parentElement.hidden=slot!=='clubs';
 typeSelect.replaceChildren(new Option('All club types',''),...Object.entries(clubTypes).map(([value,label])=>new Option(label,value)));
 typeSelect.value=filter.clubType||'';
 typeSelect.onchange=()=>{
  Object.assign(filter,{clubType:typeSelect.value,brand:''});renderGear();
 };
 const inventory=view==='locker'?state.owned.map(itemById).filter(Boolean):catalog;
 const items=inventory.filter(item=>{
  const matches=slot==='clubs'?Object.hasOwn(clubTypes,item.slot)&&(!filter.clubType||item.slot===filter.clubType):item.slot===slot;
  if(view==='store'&&(creekStore?item.brand!==creekStore.brand||item.store&&item.store!==creekStore.id:item.store))return false;
  return matches&&(view==='locker'||boutique||item.brand!=='PCC'||item.slot!=='ball')&&(!boutique||view!=='store'||item.brand==='PCC')&&(view==='locker'||ballsOnly||item.brand);
 });
 const brandSelect=$(view+'Brand');
 const brands=[...new Set(items.map(item=>item.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 brandSelect.replaceChildren(new Option('All brands',''),...brands.map(brand=>new Option(brand,brand)));
 brandSelect.value=filter.brand;
 brandSelect.onchange=()=>{
  Object.assign(filter,{brand:brandSelect.value});renderGear();
 };
 const results=filter.brand?items.filter(item=>item.brand===filter.brand):items;
 $(view+'Count').textContent=results.length+` item${results.length===1?'':'s'}`;
 if(!results.length){
  const message=document.createElement('p');
  message.textContent='Visit the Pro Shop to add gear in this category.';
  list.append(message);
 }
 for(const item of results){
  const owned=state.owned.includes(item.id),wearing=state.equipped[item.slot]===item.id;
  const card=document.createElement('article'),preview=document.createElement('div');
  const name=document.createElement('strong'),brand=document.createElement('small'),action=document.createElement('button');
  card.className='gear-card';preview.className='gear-preview';
  preview.dataset.item=item.id;
  brand.textContent=item.brand||'Prestiege';
  name.append(brand,document.createTextNode(item.name));
  action.className='glass';action.type='button';
  const canReset=wearing&&['driver','wood','hybrid','irons','wedges','putter'].includes(item.slot);
  if(canReset){
   const equippedTag=document.createElement('small');
   equippedTag.textContent='Equipped';
   name.append(equippedTag);
  }
  action.textContent=view==='locker'?(canReset?'Use club set':wearing?'Equipped':'Equip'):(owned?(item.price?'Owned':'In Locker'):'Buy · '+item.price+' coins');
  action.disabled=view==='locker'?wearing&&!canReset:owned||state.credits<item.price;
  action.setAttribute('aria-label',action.textContent+' · '+[item.brand,item.name].filter(Boolean).join(' '));
  action.onclick=async()=>{try{
   if(canReset)await unequip(item.slot);else if(view==='locker')await wear(item.id);else await buy(item.id);
   applyGear();
   if(view==='locker'&&room.connected)room.send({type:'appearance',profile:playerCard()});
   renderGear();$(view+'Status').textContent=canReset?'Using clubs from your equipped set.':[item.brand,item.name].filter(Boolean).join(' ')+(view==='locker'?' equipped.':' is in your Locker.');
  }catch(error){$(view+'Status').textContent=error.message}};
  const types=equipmentTypes(item);
  if(types.length>1){
   const statsButton=document.createElement('button');
   statsButton.className='glass';statsButton.type='button';statsButton.textContent='View stats';
   statsButton.onclick=()=>showClubStats(item,types);
   card.append(preview,name,statsButton,action);
  }else{
   if(types.length){
    const type=types[0],stats=clubStats(type,item);
    const line=document.createElement('small');
    line.className='club-card-stat';
    line.textContent=type==='putter'
     ? (item.blade?'Blade':'Mallet')+' · Feel '+stats.feel+'/100 · MOI '+(stats.moi+(fittedItem(item,type).fitting?.forgiveness||0))+'/100'
     : shopFullPowerDistance(type,fittedItem(item,type))+' yds · Full power';
    name.append(line);
   }
   card.append(preview,name,action);
  }
  if(view==='store'&&!owned&&item.price>0){
   const pin=document.createElement('button');pin.className='glass';pin.textContent='Pin savings goal';
   pin.onclick=async()=>{pin.disabled=true;try{await pinGoal(playerSave(),{id:item.id,name:[item.brand,item.name].filter(Boolean).join(' '),price:item.price},preview.querySelector('img'));pin.textContent='Goal saved'}catch(e){pin.textContent=e.message}finally{pin.disabled=false}};
   card.append(pin);
  }
  list.append(card);gearPreviews.observe(preview);
 }
}
game.onShotSettled=()=>{
 const session=match;
 if(session)queueMicrotask(()=>{if(match===session)session.strokeSettled()});
};
game.onHoleComplete=async(round,hole,shots)=>{
 const mini=game.course==='mini';
 const scoringPar=!game.tutorial&&!['range','practice'].includes(game.course)?game.world.hole.par:null;
 const completedCourse=!game.tutorial&&hole===game.roundLength-1&&[9,18].includes(game.roundLength)?game.course:null;
 const finished=hole===game.roundLength-1&&[9,18].includes(game.roundLength)&&game.scores.length===game.roundLength;
 const scorecard=finished?{id:round,date:new Date().toISOString(),course:game.course,scores:[...game.scores]}:null;
 const session=match;if(session)queueMicrotask(()=>{if(match===session)session.holed(shots)});
 if(!session){
  const scores=game.scores.slice();
  $('nextHole').disabled=true;
  try{await saveSoloCheckpoint(round,scores)}catch{if(game.roundId===round&&game.index===hole)$('roundDescription').append(' · Round progress could not be saved.')}
  finally{$('nextHole').disabled=false}
 }
 const sameHole=()=>game.roundId===round&&game.index===hole&&game.modal;
 try{
  const coins=await award(round,hole,shots,completedCourse,scorecard,scoringPar,mini);
  renderGear();
  if(coins&&sameHole())$('roundDescription').append(' · +'+coins+' COINS');
 }catch{if(sameHole())$('roundDescription').append(' · Coins could not be saved on this browser.')}
};
window.addEventListener('storage',e=>{if(e.key===walletKey||e.key?.startsWith(walletKey+'-')){renderGear();applyGear()}});
renderGear();

async function equip(){const frame=$('golferFrame').value;$('animationStatus').textContent='LOADING GOLF ANIMATIONS…';const source=await game.prepareGolfer(frame);applyGear();renderGear();$('modelSource').textContent=source.toUpperCase();const ready=['idle','drive','chip','putt','walk','run','tee','pick'].filter(name=>game.golfer.actions.has(name)).length;$('animationStatus').textContent=ready===8?`8/8 GOLF ANIMATIONS READY · ${game.golfer.actions.size}/19 CLIPS LOADED`:`${ready}/8 GOLF ANIMATIONS · BUILT-IN SWING BACKUP`;return source}
$('saveGolfer').onclick=async()=>{const golfer={name:$('golferName').value.trim()||'ROOKIE',frame:$('golferFrame').value,...palette()};$('loader').classList.remove('hidden');try{const cloud=playerSave();if(cloud)await cloud.update(save=>{save.golfer=golfer});else localStorage.setItem('prestiege-golfer',JSON.stringify(golfer));await equip();$('loader').classList.add('hidden');showPage('home')}catch(e){$('loader').classList.add('hidden');$('error').textContent='Golfer could not load: '+e.message;$('error').classList.remove('hidden')}};
['shirtColor','pantsColor','hairColor','eyeColor','skinColor'].forEach(id=>$(id).addEventListener('input',()=>applyGear()));$('golferFrame').addEventListener('change',async()=>{$('golferFrame').disabled=true;$('loader').classList.remove('hidden');try{await equip()}catch(e){$('error').textContent='Golfer preview could not load: '+e.message;$('error').classList.remove('hidden')}finally{$('golferFrame').disabled=false;$('loader').classList.add('hidden')}});
const soundButton = $('soundBtn');
function showSoundPreference(enabled) {
 soundButton.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
 soundButton.setAttribute('aria-pressed', String(enabled));
}
let gameplayPreferences=readPreferences();
function refreshPreferences() {
 const preferences = gameplayPreferences = readPreferences();
 applyTextSize(preferences.textSize);
 if (!preferences.sound) sound.setEnabled(false);
 showSoundPreference(preferences.sound);
}
refreshPreferences();
window.addEventListener('pageshow', refreshPreferences);
window.addEventListener('storage', refreshPreferences);
function activatePreferredSound(event) {
 if (soundButton.contains(event.target) || soundButton.disabled || soundButton.getAttribute('aria-pressed') !== 'true' || sound.enabled) return;
 sound.setEnabled(true).catch(() => {});
}
window.addEventListener('click', activatePreferredSound, true);
window.addEventListener('keydown', activatePreferredSound, true);
soundButton.onclick = async () => {
 soundButton.disabled = true;
 const enabled = soundButton.getAttribute('aria-pressed') !== 'true';
 try {
  await sound.setEnabled(enabled, enabled);
  savePreferences({ sound: enabled });
  showSoundPreference(enabled);
 } catch {
  showSoundPreference(sound.enabled);
 } finally {
  soundButton.disabled = false;
 }
};

const onlinePanel=$('onlinePanel'),onlineStatus=$('onlineStatus'),onlineCode=$('onlineCode'),rivalStats=$('rivalStats');
let onlineActive=false,match=null;
function playerCard(){
 const {equipped}=wallet();
 return {name:activeUser?.username||$('golferName').value||'Rookie',frame:$('golferFrame').value,colors:palette(),pattern:equipped.shirt,hat:equipped.hat,clubs:equipped.clubs,clubStyles:clubLoadout(equipped)};
}
function refreshTags(){
 const name=playerCard().name;
 $('localName').textContent='@'+name;$('headerTag').textContent='@'+name;
 const party=room.connected;stage.querySelector('.party-menu').hidden=!party;
 const course=Array.from(document.querySelectorAll('[data-course]')).find(button=>button.dataset.course===room.settings?.course);
 const round=course?course.querySelector('h3').textContent+' · '+room.settings.length+' HOLES · ':'';
 $('partyCount').textContent=round+Math.max(1,room.playerIds.length)+' / '+partyLimit+' GOLFERS';
 $('inviteFriend').hidden=!room.canInvite;$('leaveParty').hidden=!room.room;
 $('heroPlay').hidden=party;
 $('startFriendRound').hidden=room.role!=='host'||!party||room.inMatch;
 $('onlineJoin').disabled=Boolean(room.room);
 $('startLobbyRound').disabled=room.role!=='host'||room.playerIds.length<2||room.inMatch;

}
const room=new OnlineRoom({
 profile:playerCard,
 onParty:(players,joined)=>{
  const profiles={};
  for(const [id,profile] of Object.entries(players)){
   if(id===room.id)continue;
   const colors={};for(const key of Object.keys(palette()))if(/^#[0-9a-f]{6}$/i.test(profile.colors?.[key]))colors[key]=profile.colors[key];
   profiles[id]={name:profile.name,frame:profile.frame==='female'?'female':'male',colors,pattern:profile.pattern,hat:profile.hat,clubs:clubLoadout({...profile.clubStyles,clubs:profile.clubs})};
  }
  lobby.setMembers(profiles,showPartyError);
  if(joined&&room.role==='guest'){
   onlinePanel.close();if(page!=='home')showPage('home');
  }
  renderPartyPlayers();
  refreshTags();
 },
 onHosted:code=>{onlineCode.textContent=code;$('onlineCopy').disabled=false;refreshTags()},
 onStatus:message=>{
  refreshTags();
  onlineStatus.textContent=message;
  if(!room.room){onlineCode.textContent='';$('onlineCopy').disabled=true;}
 },
 onStart:async (course,length,order,wind)=>{
  selectedCourse='';
  onlineActive=true;onlinePanel.close();
  $('rivalName').textContent='FRIEND ROUND';rivalStats.hidden=false;document.body.classList.add('friend-round');
  const session=match=new Match(game,room,lobby,length,order,wind);
  await start(course,false,length);
  if(match===session&&game.started)session.start();
 },
 onState:state=>match?.receive(state),
 onDisconnect:()=>{
  if(match?.complete){return}
  const wasPlaying=onlineActive;
  onlineActive=false;match?.stop();match=null;lobby.setMembers({},showPartyError);renderPartyPlayers();refreshTags();
  rivalStats.hidden=true;document.body.classList.remove('friend-round');
  if(wasPlaying){showPage('home');openPartyPanel('guest');onlineStatus.textContent='Your friend disconnected. The match has ended.'}
 }
});
function endOnline(){onlineActive=false;match?.stop();match=null;rivalStats.hidden=true;document.body.classList.remove('friend-round');room.close()}
function showPartyError(error){onlineStatus.textContent=error.message||String(error)}
function renderPartyPlayers(){
 $('partyPlayers').replaceChildren(...Object.entries(room.players).map(([id,profile])=>{
  const item=document.createElement('li');
  item.textContent=profile.name+(id==='host'?' (Host)':'');
  return item;
 }));
}
function openPartyPanel(mode){
 $('onlineTitle').textContent=mode==='host'?'Host lobby':mode==='guest'?'Join a game':'Are you the host?';
 $('createParty').parentElement.hidden=mode!=='role';
 $('partyJoinForm').hidden=mode!=='guest';
 $('partyHost').hidden=mode!=='host';
 $('onlineClose').textContent=mode==='host'?'Close game':'Cancel';
 onlineStatus.textContent='';
 if(!onlinePanel.open)onlinePanel.showModal();
 if(mode==='guest')$('onlineJoinCode').focus();
 renderPartyPlayers();
}
function closePartyPanel(){
 if(room.room)endOnline();
 onlinePanel.close();
}
$('onlineClose').onclick=closePartyPanel;
onlinePanel.addEventListener('cancel',event=>{event.preventDefault();closePartyPanel()});
$('homeRange').onclick=()=>$('rangeTab').click();
$('inviteFriend').onclick=()=>openPartyPanel('host');
$('startFriendRound').onclick=$('startLobbyRound').onclick=()=>room.beginRound();
$('leaveParty').onclick=()=>{endOnline();refreshTags()};
$('createParty').onclick=()=>{
 openPartyPanel('host');
 room.host(selectedCourse,selectedLength);
 renderPartyPlayers();
};
$('chooseGuest').onclick=()=>openPartyPanel('guest');
$('partyJoinForm').addEventListener('submit',event=>{
 event.preventDefault();
 if(!$('onlineJoin').disabled)room.join($('onlineJoinCode').value);
});
$('onlineCopy').onclick=async()=>{const url=new URL(location.href);url.search='';url.searchParams.set('party',room.room);try{await navigator.clipboard.writeText(url.href);onlineStatus.textContent='Invite link copied'}catch{onlineStatus.textContent=url.href}};
const inviteCode=new URL(location.href).searchParams.get('party');
if(/^[A-Z0-9]{6}$/i.test(inviteCode||'')){openPartyPanel('guest');$('onlineJoinCode').value=inviteCode;onlineStatus.textContent='You have a clubhouse invitation. Select Join game.'}
const sunOffset=new THREE.Vector3(-39,53,27);
function loop(){requestAnimationFrame(loop);phone.tick();decor.tick();const elapsed=game.clock.getDelta();if(caddie.step(Math.min(elapsed,.05))||picker.step(Math.min(elapsed,.05))||dive.step(Math.min(elapsed,.05)))return;if(page==='home'){town.step(renderer,Math.min(elapsed,.2));town.service.tick();phone.afterRender();$('picnicBag').hidden=!town.seat;return}const dt=Math.min(elapsed,.05);if(match)match.update(dt);else game.update(dt);const course=game.world.current;
 if(sun.userData.course!==course){
  sun.userData.course=course;
  const settings=course==='dunes'?[-45,38,26,0xffddaa,2.14]:course==='misty'?[-24,12,-64,0xffbb85,1.75]:course==='ocean'?[-48,34,16,0xffe4bc,2.15]:course==='summit'?[29,55,-38,0xfff2df,2.02]:[-39,43,27,0xffdfb3,2.08];
  sunOffset.set(settings[0],settings[1],settings[2]);sun.color.setHex(settings[3]);sun.intensity=settings[4];
 }
 const canMark=!game.powerBusy&&!game.placing&&page==='playing'&&game.started&&!!game.marketMarker&&!game.spectating&&!game.modal&&!game.swinging&&!game.cartTrip&&!game.charging&&!game.bagPhase&&game.world.lie(game.position.x,game.position.z)==='GREEN';
 const market=playerSave().state.wallet?.market,ready=market?.readyPower,used=market?.powerRounds?.[game.roundId];
 const current=!onlineActive&&used?.hole===game.index?used.kind:null;
 const button=$('usePower');button.hidden=!(page==='playing'&&game.started&&!onlineActive&&!game.spectating&&game.course!=='range'&&ready&&!used);
 if(!button.hidden){button.disabled=game.powerBusy||!eligiblePower(ready);const label='Use '+powers[ready].name;if(button.textContent!==label)button.textContent=label}
 game.mealEffect=meals[current]||null;
 game.slowSwing=current==='tempo';
 const read=(current==='read'||game.mealEffect?.read)&&page==='playing'&&game.started&&game.club==='putter'&&!game.swinging&&!game.modal&&!game.cartTrip&&game.world.lie(game.position.x,game.position.z)==='GREEN';
 updatePuttGuide(game,read);
 $('guidePace').hidden=!read;if(read)$('guidePace').textContent='Putting line · '+game.puttGuidePower+'% power';
 const markerButton=$('markBall');markerButton.hidden=!canMark;
 if(!canMark&&game.greenWalk)endGreenWalk(game);
 document.body.classList.toggle('reading-green',!!game.greenWalk);
 $('greenWalkPad').hidden=!game.greenWalk||!device.touch;
 markerButton.disabled=!!game.greenWalk&&game.greenWalk.phase!=='walk';
 updateControls(game,page);
 const label=game.ballMarked?'Replace ball':'Place ball marker';if(markerButton.textContent!==label)markerButton.textContent=label;
 holeMap.update(game,page==='playing'&&!game.cartTrip&&gameplayPreferences.minimap);
 if(game.world.puttGrid)game.world.puttGrid.visible=(game.ballMarked||gameplayPreferences.puttingGrid)&&page==='playing'&&game.started&&(game.spectating
  ? match?.frame?.putting===true
  : (game.ballMarked||game.club==='putter')&&!game.swinging&&!game.bagPhase&&!game.modal);
 const lightTarget=game.spectating?game.ball.position:game.position;
 sun.target.position.copy(lightTarget);sun.position.copy(lightTarget).add(sunOffset);renderer.render(scene,camera);phone.afterRender()}window.addEventListener('resize',sizeCanvas);showPage('home');loop();
window.dispatchEvent(new Event('pcc-game-ready'));
(async()=>{$('loader').classList.add('hidden');refreshTags();try{await equip()}catch(e){console.warn('Golfer preview unavailable:',e);$('modelSource').textContent='MODEL WILL LOAD WHEN ASSETS ARE AVAILABLE'}})();
