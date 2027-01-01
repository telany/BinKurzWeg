const market = document.querySelector('#market');
const canvas = market.querySelector('canvas');
const ctx = canvas.getContext('2d');
const backdrop = new Image();
const cast = new Image();
backdrop.src = gameAsset('game/market.png');
cast.src = gameAsset('game/cast.png');
const keys = new Set();
const player = { x: 736, y: 792, face: 1, stunnedUntil: 0 };
const maxHits = 15;
const mayor = { x: 856, y: 790, speed: 0, hits: 0, sound: 'lettuce', lines: [
  'Amtsbeleidigung!', 'Das kommt ins Gemeindeblatt!', 'Ich bin unbestechlich. Außer mit Dressing.',
  'Sie haben mich kalt erwischt!', 'Ich berufe den Salat ein!', 'Das ist doch Rufmord mit Beilage!',
  'Ich verlange ein Kohlitionsgespräch!', 'Noch bin ich im Amt!', 'Meine Kette! Die ist nur geliehen!',
  'Wählen Sie doch einen anderen!', 'Ich hab doch schon den Strunk voll!',
  'Wer hat Sie denn zur Faust ermächtigt?',
  'Beschwerden bitte schriftlich. Au!',
  'Ich fordere eine Neuauszählung der Schläge!',
  'Das war mein letztes sauberes Blatt!',
  'Ich hab die Stelle auch nur geerbt!',
  'Der Brunnen war schon so, als ich kam!',
  'Nicht ins Gesicht! Das hängt noch auf Plakaten!',
] };
const flowers = [
  { x: 995, y: 710, color: '#ffa45e', tilt: -1, sound: 'rustle', rate:1.13, lines: [
    'Ich hab Albträume von Rasenmähern. Immer dieser Schnitt am Ende!',
    'Ich blüh gleich auf!', 'Hast du ’nen grünen Daumen oder nur die Faust?',
  ] },
  { x: 695, y: 710, color: '#fffdf5', tilt: 1, sound: 'rustle', rate:.89, lines: [
    'Er liebt mich. Er liebt mich. Ich hör jetzt auf.', 'Mich knickt so schnell keiner!',
    'Kannst du das bitte durch die Blume sagen?', 'Ich bin hier fest verwurzelt.',
  ] },
];
const props = [
  [290, 790, 'vendor', 'Nicht auf die Birne!', 'Himbeeren! Frisch vermöbelt!', 'Probieren kostet extra!'],
  [944, 561, 'water', 'Die Wurst hat Durst.', 'Ich bin doch schon nass!', 'Bitte nur Kleingeld einwerfen.'],
  [1230, 588, 'engine', 'Charlie. P1. Noch Fragen?', 'In England nennen sie mich Charles.', 'Charlé Peugeot, wenn ich bitten darf!', 'Ich war nur kurz in der Box!'],
  [1320, 588, 'pigeon', 'Ich bin nur wegen der Brötchen hier.', 'Gurr nicht so blöd!', 'Der fährt. Ich flieg.'],
  [1440, 587, 'mail', 'Heute keine Post.', 'Empfänger verzogen. Gesicht auch.', 'War das ein Einschreiben mit Rückhand?'],
  [1550, 665, 'tin', 'Besetzt!', 'Ich arbeite im Homeoffice!', 'Mach den Deckel zu, es zieht!',
    'Kann man hier nicht EINMAL seine Ruhe haben?!', 'Ich zahl hier Miete!',
    'Ich bin nicht zu Hause!', 'Ich hab nichts bestellt!'],
  [469, 465, 'baker', 'Noch alle Brötchen im Schrank?', 'Ich geh gleich auf wie Hefeteig!', 'Meine Nase war mal ein Baguette.'],
  [1544, 830, 'lettuce', 'Ich bin eine Zimmerpflanze!', 'Ich kandidiere nicht!', 'Welcher Bürgermeister?'],
  [120, 918, 'lettuce', 'Psst! Ich bin im Untergrund.', 'Nur ein Busch. Weitergehen!', 'Ich weiß von nix!'],
].map(([x, y, sound, ...lines]) => ({ x, y, sound, lines }));
const dandelion = { x: 910, y: 875, sound: 'flower', lines: [
  'Wer pustet hier wen weg?', 'Siehst du jetzt auch Pusteblumen?', 'Klein, aber Löwe!',
] };
const marketCat = {x:137,y:848,sound:'meow',hit:-Infinity,lines:[
  'Pfoten weg!', 'Du hast noch acht Versuche.', 'Ich kündige. Fang deine Mäuse selbst!',
  'Ich hab dich nicht gerufen.',
  'Ich wollte sowieso gerade gehen.',
  'Der Napf ist übrigens leer. In der Mitte.',
  'Ich mag dich. Aber bitte woanders.',
  'Mach die Tür auf. Ich will nicht raus.',
  'Ich schlafe nicht. Ich ignoriere dich.',
  'Das kostet dich heute Nacht den Schlaf.',
  'Streichel mich. NICHT DA!',
  'Ich hab deine Entschuldigung noch nicht gehört. Sie sollte nach Thunfisch riechen.',
]};
const planters = [764,1090].map(x=>({x,y:442,hit:-Infinity,sound:'burst',
  lines:['Jetzt bin ich bodenständig!', 'Topf war gestern.', 'Ich wollte sowieso umtopfen.']}));
const basket = {x:450,y:820,hit:-Infinity,sound:'burst',lines:[
  'Jetzt gibt’s Birnen einzeln!', 'Die rollen mir noch bis zum Brunnen!', 'Das war mein letzter Korb!',
]};
const breakables = [...planters,basket];
const targets = [mayor, dandelion, marketCat, ...props, ...breakables];
const mower = {x: 1340, y: 710, direction: -1, started: null, sound: 'mower'};

function nextLine(target) {
  if (!target.remaining?.length) target.remaining = [...target.lines];
  const options = target.remaining.filter(line => line !== target.last);
  const line = options[Math.floor(Math.random() * options.length)];
  target.remaining.splice(target.remaining.indexOf(line), 1);
  target.last = line;
  return line;
}
let frame, previous, pointer, hoveredPoint, punchUntil = 0, flash, speech;
let lastAction=0;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function enterTownHall() {
  if (inventory.has('townKey')) location.hash='rathaus';
  else inventory.notify('Rathaus verschlossen. Der Bürgermeister hat den Schlüssel.');
}

async function openMarket() {
  if (room==='wald') softenForestMusic(false);
  hollow.reset();
  hank.leave();
  inventory.leave();
  cancelAnimationFrame(frame);
  roadTrip.stop();
  provenceMusic.play(null);
  square.stop();
  gardenScene.stop();
  motorsport.stop();
  keys.clear();
  pointer = null;
  const next = roomName(location.hash.slice(1));
  if (chapters.tractorRoute(next) && !chapters.tractorOpen()) {
    location.replace('#obstgarten');
    return;
  }
  if (next==='box' && !chapters.pitOpen()) {
    location.replace('#lieferhof');
    return;
  }
  if (next==='traum' && !chapters.dreamOpen()) {
    location.replace('#wald');
    return;
  }
  if (next==='wald' && !chapters.forestOpen()) {
    location.replace('#obstgarten');
    return;
  }
  if (next==='einbruch' && location.hash!=='#waschhof') history.replaceState(history.state,'','#waschhof');
  if (location.hash==='#motorsport') history.replaceState(history.state,'','#box');
  if (location.hash==='#stadt') history.replaceState(history.state,'','#kirchplatz');
  if (next==='empfang' && room!=='treppenhaus' && !anstalt.tour && !brokenPane()) {
    location.replace('#eingang');
    return;
  }
  if (next==='rathaus' && !inventory.has('townKey')) {
    location.replace('#markt');
    return;
  }
  if (next==='hafen' && !storm.unlocked()) {
    location.replace('#kirchplatz');
    return;
  }
  clearHover();
  const from = room;
  room = Object.hasOwn(rooms, next) ? next : '';
  if (room==='partybad' && from!==room) partyRadio.enter();
  chapters.cancel();
  if (marketMusic) marketMusic.muted=false;
  syncMusic();
  market.hidden = !room;
  document.querySelector('main').hidden = !market.hidden;
  forestChat.replaceChildren();
  if (room && chapters.needsIntro(from,room)) {
    if (!await chapters.show(room)) return;
    keys.clear();
  }
  chapters.visit(room);
  rememberRoom(room);
  updateChat();
  if (market.hidden) return;
  const [x,y,face] = rooms[room].entries[from] || rooms[room].start;
  Object.assign(player, {x,y,face,stunnedUntil: 0});
  prepareRoom(from);
  inventory.sync();
  if (room==='wald') hank.enter();
  if (room==='wald') hollow.enter();
  if (room === 'obstgarten') gardenScene.reset();
  punchUntil = 0;
  flash = null;
  scene.hidden = true;
  menu.hidden = false;
  canvas.focus({preventScroll: true});
  previous = performance.now();
  lastAction=previous;
  speech = { text: 'Der da ist der Bürgermeister!', x: 540, y: 546,
    until: !from && room==='markt' && mayor.hits<maxHits ? previous + 5500 : 0 };
  frame = requestAnimationFrame(draw);
}
if (inventory.has('townKey')) {
  mayor.hits=maxHits;
  mayor.hit=-Infinity;
}
window.addEventListener('hashchange', openMarket);
openMarket();
document.querySelector('#leave').onclick = () => { location.hash = ''; };
document.querySelector('#punch').onclick = () => { punch(); canvas.focus(); };
window.addEventListener('keydown', e => {
  if (market.hidden || market.inert || anstalt.bathroomBusy()) return;
  if (chapters.ednaRoom(room)) lastAction=performance.now();
  if (hank.active()) return;
  if (inventory.active()) return;
  if ((hollow.busy() || (room==='obstgarten' && gardenScene.busy())) && e.code!=='Escape') return;
  if (!e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey) {
    if (room==='traum' && dream.command(e.code)) { e.preventDefault(); return; }
    if (room==='traum' && e.code==='KeyE') { dream.touch(); return; }
    if (e.code==='KeyE' && room==='empfang' && (player.x<350 || player.x>1120)) { receptionAction(); return; }
    if (e.code==='KeyE' && room==='markt' && !chapters.pitOpen() &&
        Math.hypot(player.x-charlie.x,player.y-charlie.y)<126) {
      feedCharlie();
      return;
    }
    // Keep the dandelion beside the postbox reachable to the right of the entrance.
    if (e.code==='KeyE' && room==='markt' && player.x>=1355 && player.x<1420 && player.y<700) {
      location.hash='wurst';
      return;
    }
    if (e.code==='KeyI') { inventory.open(); return; }
    if (e.code==='KeyE' && anstalt.has(room)) { anstalt.use(); return; }
    if (e.code==='KeyE' && room!=='einbruch' && room!=='eingang' && room!=='wald' && pickDandelion()) return;
    if (room==='wald' && e.code==='KeyH') { hank.start(); return; }
    if (room==='wald' && e.code==='KeyE') { inventory.takeSpider(); return; }
  }
  if (e.code==='Escape') {
    if (inventory.selected()) {
      inventory.deselect();
      canvas.focus({preventScroll:true});
      return;
    }
    location.hash = '';
    return;
  }
  if (e.code==='KeyE' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) {
    if (room==='markt' && Math.hypot(player.x-849,player.y-438)<105) enterTownHall();
    else if (room==='rathaus' && Math.hypot(player.x-190,player.y-670)<150) location.hash='markt';
    else if (room==='wurst' && player.x<300) location.hash='markt';
    else if (room==='markt' && Math.hypot(player.x-375,player.y-438)<105) location.hash='kruste';
    else if (room==='gasse' && Math.hypot(player.x-468,player.y-525)<115) location.hash='wohnzimmer';
    else if (room==='wohnzimmer' && Math.hypot(player.x-130,player.y-602)<145) location.hash='gasse';
    else if (room==='kruste' && player.x<285) location.hash='markt';
  }
  if ((room==='einbruch' || room==='eingang' || room==='box') && e.code==='KeyE' && !e.altKey && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    if (!e.repeat) {
      if (room==='box') motorsport.interact();
      else if (room==='eingang') {
        if (inventory.selected()==='brick') groundsAction();
        else if (brokenPane()) enterWindow();
        else pickDandelion();
      }
      else courtyardAction();
    }
    return;
  }
  if (e.target.tagName === 'BUTTON' && e.code === 'Space') return;
  if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','Space'].includes(e.code)) return;
  e.preventDefault();
  if (room==='traum' && !e.repeat && ['Space','KeyW','ArrowUp'].includes(e.code)) dream.jump();
  else if (e.code === 'Space' && !e.repeat) punch();
  if (room==='provence') roadTrip.startEngine();
  if(room==='traum' && !e.repeat)keys.delete(e.code);
  keys.add(e.code);
});
window.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); pointer = null; });
function canvasPoint(e) {
  const box = canvas.getBoundingClientRect();
  return { x: (e.clientX - box.left) * canvas.width / box.width,
    y: (e.clientY - box.top) * canvas.height / box.height };
}
function steer(e) { pointer=canvasPoint(e); }
function refreshHover(){
  if(anstalt.bathroomBusy()||!hoveredPoint)return;
  const {x,y}=hoveredPoint;
  const hand=partyRadio.active()
    ? x>=1310 && y>=840
    : (!hollow.busy() && !(room==='obstgarten' && gardenScene.busy()) && targetAction(hoveredPoint,true));
  const cursor=hand ? 'pointer' : '';
  if(canvas.style.cursor!==cursor)canvas.style.cursor=cursor;
}
function clearHover(){
  if(hoveredPoint)canvas.style.cursor='';
  hoveredPoint=null;
}
canvas.onpointerleave=clearHover;
// Use the same targets for the hand cursor and the click, without running actions on hover.
function targetAction(target,probe=false){
  if (room==='wurst') {
    const item=deliTargets.find(o=>Math.abs(o.x-target.x)<o.width && target.y>o.top && target.y<o.bottom);
    if (item) {
      if(probe)return true;
      const face=player.x>item.x?-1:1;
      pointer={x:item.x-face*65,y:805,face,onArrival:punch};
      return true;
    }
  }
  if (room==='kruste') {
    const {x,y}=target;
    if (x>236 && x<401 && y>352 && y<503) {
      if(probe)return true;
      approach(315,779,()=>{
        speech={text:'Bananen-Schoko-Muffins. Fast wie meine!',x:315,y:345,until:performance.now()+2400};
      });
      return true;
    }
    const item=bakeryTargets.find(obj=>obj.contains?.(x,y));
    if (item) {
      if(probe)return true;
      const face=player.x>item.x ? -1 : 1;
      pointer={x:item.x-face*65,y:773,face,onArrival:punch};
      return true;
    }
  }
  if (room==='wohnzimmer' && livingRoom.busy())return !probe;
  if (room==='eingang' && brickFlight) return !probe;
  if (room!=='einbruch' && pickDandelion(target.x,target.y,probe)) return true;
  if (room==='markt') {
    const bird=birds.find(([obj,outline])=>{
      if (!obj.toLocal) return false;
      const {x,y}=obj.toLocal.transformPoint(target);
      return ctx.isPointInPath(outline,x,y);
    })?.[0];
    if (bird) {
      if(probe)return true;
      const feed=bird===charlie && !chapters.pitOpen();
      const approach={x:bird.x-65,y:614,face:1,onArrival:feed?feedCharlie:punch};
      // Coming from the yard, go around the left end of the market stalls.
      if (player.y<574) {
        const corner={x:700,y:614,onArrival:()=>{pointer=approach}};
        pointer=player.x>=733 ? {x:700,y:466,onArrival:()=>{pointer=corner}} : corner;
      } else pointer=approach;
      return true;
    }
  }
  if (room==='obstgarten' && gardenScene.basketClick(target.x,target.y,probe)) return true;
  if (room==='obstgarten' && gardenScene.benchClick(target.x,target.y,probe)) return true;
  if (room==='obstgarten' && target.x>1235 && target.x<1525 && target.y>538 && target.y<721) {
    if(probe)return true;
    pointer={x:1450,y:710,face:-1,onArrival:punch};
    return true;
  }
  if (room==='rathaus' && Math.abs(target.x-1521)<49 && target.y>504 && target.y<635) {
    if(probe)return true;
    const face=player.x>1521 ? -1 : 1;
    pointer={x:1521-face*74,y:709,face,onArrival:punch};
    return true;
  }
  if (room==='rathaus' && target.x>994 && target.x<1110 && target.y>412 && target.y<494) {
    if(probe)return true;
    const face=player.x>1052 ? -1 : 1;
    pointer={x:1052-face*65,y:711,face,onArrival:punch};
    return true;
  }
  const item=room==='markt' && breakables.find(obj=>obj.hit===-Infinity &&
    Math.abs(target.x-obj.x)<(obj===basket?63:34) &&
    (obj===basket ? target.y>730 && target.y<850 : target.y>302 && target.y<433) &&
    Math.hypot(Math.abs(player.x-obj.x)-65,player.y-obj.y)<85);
  if (item) {
    if(probe)return true;
    player.face=player.x>item.x ? -1 : 1;
    return true;
  }
  if(interactAt(target.x,target.y,probe))return true;
  if (room==='gasse') {
    const bin=nearestBin(target.x);
    if (Math.abs(target.x-bin.x)<52 && target.y>(bin===raccoon?350:395) && target.y<515) {
      if(probe)return true;
      const face=player.x<bin.x ? 1 : -1;
      streetCrew.route({x:bin.x-face*70,y:540,face});
      return true;
    }
  }
  return false;
}
canvas.onpointerdown = e => {
  if(anstalt.bathroomBusy())return;
  if (chapters.ednaRoom(room)) lastAction=performance.now();
  if (hollow.busy()) return;
  if (room==='obstgarten' && gardenScene.busy()) return;
  if (room==='hafen') { steer(e); storm.select(pointer.x,pointer.y); pointer=null; return; }
  if (room==='kirchplatz') { square.fire(e); return; }
  if (room==='provence') roadTrip.startEngine();
  steer(e);
  if (room==='box') {
    if (motorsport.click(pointer.x,pointer.y)) canvas.setPointerCapture(e.pointerId);
    else pointer=null;
    return;
  }
  const target=pointer;
  pointer=null;
  if(targetAction(target))return;
  // Stop at the foot of the stairs when the clicked step is above the walkable area.
  if (room==='eingang' && target.x>=606 && target.x<=1066 && target.y>537) {
    target.y=Math.max(target.y,660);
  }
  pointer=target;
  if (room==='gasse') {
    streetCrew.route(target);
  }
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = e => {
  if(canvas.hasPointerCapture(e.pointerId))steer(e);
  if(e.pointerType!=='touch' && room && !['hafen','kirchplatz','provence','box','traum'].includes(room)){
    hoveredPoint=canvasPoint(e);
    refreshHover();
  }
};
canvas.onpointercancel = () => { pointer = null; };
canvas.onpointerup = () => { if (room==='provence' || room==='box') pointer=null; };
canvas.ondblclick = e => {
  if (room==='provence') { roadTrip.honk(); return; }
  if (e.button!==0 || !canPunch()) return;
  if (pointer?.onArrival && ['markt','wohnzimmer','gasse','obstgarten','rathaus','kruste','wurst'].includes(room)) return;
  const box=canvas.getBoundingClientRect();
  const dx=(e.clientX-box.left)*canvas.width/box.width-player.x;
  if (Math.abs(dx)>10 && performance.now()>=player.stunnedUntil) player.face=Math.sign(dx);
  punch();
};

const shopkeeper={x:700,y:257,sound:'vendor',hit:-Infinity,
  contains:(x,y)=>x>535 && x<852 && y>287 && y<493,
  lines:['Das geht auf Ihre Rechnung!', 'Darf’s ein bisschen mehr sein?']};
function flourSack(x,top,left,right) {
  return {x,y:top-93,top,hit:-Infinity,sound:'burst',
    contains:(px,py)=>px>left && px<=right && py>top-18 && py<top+145,
    lines:['Jetzt staubt’s!', 'Typ 405. Und du?']};
}
const flourSacks=[flourSack(1363,634,1305,1404),flourSack(1480,587,1404,1570)];
let breadTakenAt=-Infinity;
const deliTargets=[
  {x:370,width:92,top:395,bottom:532,y:378,sound:'tin',lines:['Darf’s ein Schlag mehr sein?', 'Die Waage lügt. Aus Höflichkeit.']},
  {x:759,width:198,top:230,bottom:498,y:219,sound:'baker',lines:['Ich sagte AUFSCHNITT!', 'Bei mir hat alles zwei Enden. Außer die Schicht.']},
  {x:1185,width:110,top:382,bottom:581,y:345,sound:'tin',lines:['Tür zu! Wir baden!', 'Erst die Blasen, jetzt noch Wellengang!']},
  {x:1488,width:166,top:150,bottom:570,y:142,sound:'water',lines:['Mit oder ohne Wumms?', 'Einmal still. Bitte.']},
];
const bakeryTargets = [
  {x:306,y:345,sound:'burst',lines:['Schoko trifft Banane!', 'Jetzt gibt’s Streusel.']},
  {x:418,y:533,sound:'burst',lines:['Das war meine gute Füllung!', 'Ist nur Marmelade. Hoffentlich.']},
  {x:506,y:355,sound:'tin',lines:['Stimmt so!', 'Wechselgeld gibt’s morgen.']},
  shopkeeper,
  {x:1185,y:320,sound:'lettuce',lines:['Ich geh dann mal auf.', 'Lass mich kneten!']},
  bakeryMixer.button,
  ...flourSacks,
  {x:1575,y:321,contains:(x,y)=>x>1435 && x<1610 && y>332 && y<425,sound:'baker',lines:['ICH BIN SCHON DURCH!', 'Noch fünf Minuten, hat er gesagt.']},
];
function punch() {
  if(anstalt.bathroomBusy())return;
  if(room==='wohnzimmer' && livingRoom.busy())return;
  if (chapters.ednaRoom(room)) lastAction=performance.now();
  if (room==='recore') { eden.call(); return; }
  if (hollow.busy()) return;
  const now = performance.now();
  if (room==='obstgarten' && gardenScene.busy()) return;
  if (room==='box') { motorsport.action(); return; }
  if (room==='provence') { roadTrip.honk(); return; }
  if (room==='hafen') { location.hash='kirchplatz'; return; }
  if (room==='kirchplatz') { location.hash='provence'; return; }
  if (room === 'einbruch') { courtyardAction(); return; }
  if (room === 'eingang') { groundsAction(); return; }
  if (room === 'empfang') { receptionAction(); return; }
  if (anstalt.has(room)) { anstalt.use(); return; }
  if (room==='traum') { dream.touch(); return; }
  if (room === 'wald') { babyTalk(); return; }
  if (room==='lieferhof' && snackVan.punch()) return;
  if (now < player.stunnedUntil || (punchUntil && now < punchUntil + 90)) return;
  pointer = null;
  punchUntil = now + 165;
  if (room==='wohnzimmer') return livingRoom.hit(now);
  if (room==='rathaus') {
    if (player.y<775 && Math.abs(player.x+player.face*65-1521)<82) {
      salesmanHitAt=now;
      playClip('slap');
    } else if (player.y<786 && Math.abs(player.x+player.face*65-1052)<90) {
      deskBellAt=now;
      gameAudio.hit('desk-bell');
    } else if (player.y<796 && player.x>340 && player.x<1250) {
      gameAudio.hit('tin');
      speech={text:'Für eine Abwahl brauchen Sie Formular A38 1/2.',x:835,y:305,until:now+3000};
    }
    return;
  }
  if (room==='kruste' || room==='wurst') {
    const fist = player.x + player.face*65;
    const target = (room==='wurst'?deliTargets:bakeryTargets).reduce((a,b)=>Math.abs(fist-a.x)<Math.abs(fist-b.x)?a:b);
    if (Math.abs(fist-target.x)>108 || player.y>839 || fist<220 || fist>1610) return;
    if (target===flourSacks[1] && target.hit!==-Infinity) {
      location.hash='recore';
      return;
    }
    target.hit=now;
    if (target===bakeryMixer.button) {
      bakeryMixer.toggle(now);
      flash={x:target.x,y:559,until:now+150};
      return;
    }
    if (target===shopkeeper && !chapters.pitOpen() && !inventory.has('grainBread')) {
      breadTakenAt=now;
      inventory.add('grainBread');
    }
    flash={x:fist,y:player.y-62,until:now+150};
    speech={text:target===flourSacks[1]?'Sand? Noch mal!':nextLine(target),x:target.x,y:target.y,until:now+2150};
    gameAudio.hit(target.sound);
    return;
  }
  if (room === 'gasse') {
    const fist = player.x + player.face * 65;
    if (streetCrew.hit(fist,player.y,now)) return;
    const bin=nearestBin(fist);
    if (Math.hypot(fist-bin.x, player.y-525)<92) {
      bin.hit=now;
      flash={x:bin.x,y:470,until:now+135};
      speech=bin===raccoon ? {until:0} : {text:nextLine(bin),x:bin.x,y:304,until:now+2450};
      if (bin===raccoon) gameAudio.hit(raccoon.sound);
      else gameAudio.hit('tin',0.79+laneBins.indexOf(bin)*0.09);
    }
    return;
  }
  if (room==='obstgarten' && gardenScene.benchHit(now)) return;
  if (room !== 'markt' && room !== 'obstgarten') return;
  const distance = obj => Math.hypot(obj.x - player.x - player.face * 65, obj.y - player.y);
  const candidates = room==='obstgarten' ? [mower,gardenScene.basket,...flowers] : targets;
  const target = candidates.filter(obj => {
    if (obj===mower) return mower.started===null && distance(obj)<130;
    if (obj===gardenScene.basket || breakables.includes(obj)) return obj.hit===-Infinity && distance(obj)<85;
    return obj.hits!==maxHits && distance(obj)<90;
  })
    .sort((a,b) => distance(a) - distance(b))[0];
  if (!target) return;
  flash = { x: player.x + player.face * 76, y: player.y - 47, until: now + 135 };
  target.hit = now;
  if (target===basket || target===gardenScene.basket) {
    if (target===basket) marketVendor.hit=now;
    inventory.add('pear');
  }
  if (target === mower) {
    gardenScene.start(now);
    return;
  }
  if (target === dandelion) {
    player.stunnedUntil = now + 1250;
    player.x = clamp(player.x - player.face * 55, 70, 1495);
  }
  if (target === mayor) mayor.hits++;
  const burst = target === mayor && mayor.hits === maxHits;
  if (burst) inventory.add('townKey');
  if (target === mayor) {
    mayor.speed = burst ? 0 : player.face * 890;
    mayor.y = clamp(mayor.y + (mayor.y - player.y) * 0.6, 655, 905);
  }
  const text = target===charlie && !chapters.pitOpen() ? 'Körnerbrot! Keine Kopfnuss!' :
    burst ? `${maxHits}/${maxHits} · Das Amt ist jetzt frei!` : nextLine(target);
  const vendor = target.sound === 'vendor';
  speech = { text, x: vendor ? 540 : target.x, y: vendor ? 546 : target===marketCat ? 601 : target===bin ? 427 : target.y - 180,
    until: now + Math.max(1800, text.length*57) };
  try {
    if (voiceRoles.includes(target.sound)) {
      speech.recording = target.sound + '-' + (target.lines.indexOf(text) + 1);
    }
    gameAudio.hit(burst ? 'burst' : target.sound, target.rate ?? 1, speech.recording ? speech : null);
  } catch (error) {
    console.warn('Trefferton nicht verfügbar', error);
  }
}

function oval(x, y, rx, ry, color, angle = 0, stroke = true) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) ctx.stroke();
}
function sprite(index,x,y,size,face=1,anchor=0.5) {
  if (!cast.naturalWidth) return;
  ctx.save(); ctx.translate(x,y); ctx.scale(face,1);
  ctx.drawImage(cast,index%3*512,index>=3?512:0,512,512,-size*anchor,-size*0.93,size,size);
  ctx.restore();
}

// Coordinates are local to the 512px idle frame. Keep the tattooed arm and legs still.
function drawVapeIdle(t) {
  function ease(start,duration) {
    const u=Math.min(1,Math.max(0,(t-start)/duration));
    return u*u*(3-2*u);
  }
  const reach=ease(.12,.49)-ease(4.6,.48);
  const raise=ease(.72,.76)-ease(3.96,.6);
  const inhale=ease(1.48,.21)-ease(2.51,.18);
  const lower=ease(2.56,.43)-ease(3.88,.5);
  const wristX=282-77*reach+82*raise+59*lower;
  const wristY=357-11*reach-83*raise+43*lower;
  const elbowX=277-14*reach+51*raise;
  const elbowY=312+10*reach-5*raise;
  const arm=new Path2D('M259 265 Q274 265 286 295 L313 340 L316 391 L265 385 L260 322 L254 282Z');
  arm.rect(0,0,512,512);
  ctx.save();
  ctx.clip(arm,'evenodd');
  ctx.drawImage(cast,0,0,512,512,0,0,512,512);
  ctx.restore();
  ctx.strokeStyle='#160c14';
  ctx.lineWidth=5;
  ctx.lineCap='round';
  const skin='#ffe500';
  const blink=ease(1.42,.19)-ease(2.64,.15);
  if (blink>0) {
    for (const x of [172,368]) {
      oval(x,189,39,13,skin,0,false);
      oval(x,189,31,9*(1-blink),'#fffaf0');
      oval(x+13,190,6,6*(1-blink),'#170e12',0,false);
    }
  }
  const exhale=ease(2.84,.16)-ease(3.8,.17);
  if (exhale || inhale) {
    oval(260,226,14,9,skin,0,false);
    oval(260,226,5,3+5*exhale,'#291622');
  }
  // Bent elbow, with the forearm passing in front of the belt.
  ctx.lineJoin='round';
  for (const [width,color] of [[35,'#160c14'],[25,skin]]) {
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.beginPath();
    ctx.moveTo(259,279);
    ctx.lineTo(elbowX,elbowY);
    ctx.lineTo(wristX,wristY);
    ctx.stroke();
  }
  ctx.strokeStyle='#160c14';
  ctx.lineWidth=4;
  ctx.save();
  ctx.translate(wristX,wristY);
  ctx.rotate(-.64*raise-.36*lower);
  const visible=ease(.51,.28)-ease(4.39,.27);
  if (visible>0) {
    ctx.save();
    ctx.scale(visible,visible);
    ctx.fillStyle='#24212f';
    ctx.fillRect(-6,-46,12,16);
    ctx.beginPath();ctx.roundRect(-11,-34,22,63,6);
    ctx.fillStyle='#615273';ctx.fill();ctx.stroke();
    ctx.fillStyle='#ff739e';ctx.fillRect(-8,14,16,6);
    if (inhale>0) {
      ctx.shadowColor='#65edff';ctx.shadowBlur=10;
      oval(0,25,6,4,'#8fffff',0,false);
    }
    ctx.restore();
  }
  oval(-2,0,21,17,skin);
  ctx.stroke(new Path2D('M-16 -9 Q-5 -3 4 -8 M-19 0 Q-10 5 1 1'));
  ctx.restore();
  // Stagger small puffs, then let them rise and disperse.
  for (let i=0;i<16;i++) {
    const u=(t-2.87-i*.055)/1.58;
    if (u<=0 || u>=1) continue;
    const px=262+u*(315+27*Math.sin(i*3.1));
    const py=226-168*u*u+u*37*Math.sin(i*1.72+u*4);
    const radius=4+u*(30+13*Math.cos(i));
    ctx.save();
    ctx.globalAlpha=.78*(1-u)**1.4;
    oval(px,py,radius*1.23,radius,'#f8fbff',u,false);
    ctx.restore();
  }
}

// Only rooms with the yellow Tanya use this sprite sheet.
function drawCartoonTanya(now,pose,x,y,size,face) {
  const idle=now-lastAction;
  const phase=(idle-8000)%25000;
  const scrape=phase>=0 && phase<1440;
  const stare=phase>=7300 && phase<9900;
  const vape=phase>=14600 && phase<19900;
  if (pose || (!scrape && !stare && !vape) || !cast.naturalWidth) {
    sprite(pose,x,y,size,face,pose===3 ? 0.32 : 0.46);
    return;
  }
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(face*size/512,size/512);
  ctx.translate(-512*0.46,-512*0.93);
  if (vape) {
    drawVapeIdle((phase-14600)/1000);
  } else if (scrape) {
    const step=(phase%480)/480;
    const swing=Math.sin(step*Math.PI);
    const leg=new Path2D('M232 370 L267 370 L268 390 L320 401 L320 485 L232 485 Z');
    const still=new Path2D(leg);
    still.rect(0,0,512,512);
    ctx.save(); ctx.clip(still,'evenodd');
    ctx.drawImage(cast,0,0,512,512,0,0,512,512);
    ctx.restore();
    oval(251,370,13,10,'#61454a',0,false);
    ctx.save();
    ctx.translate(251,370);
    ctx.rotate(-0.41*swing);
    ctx.translate(-251,-370);
    ctx.clip(leg);
    ctx.drawImage(cast,0,0,512,512,0,0,512,512);
    ctx.restore();
    if (step>0.48) {
      const t=(step-0.48)/0.52;
      ctx.globalAlpha=1-t;
      for (let i=0;i<4;i++) oval(316+(45+i*16)*t,469-(i%3+1)*32*t,9+6*t,7,'#c38b54',0,false);
    }
  } else {
    ctx.drawImage(cast,0,0,512,512,0,0,512,512);
    const open=Math.min(1,(phase-7300)/130,(9900-phase)/160,Math.abs(phase-8890)/90);
    ctx.strokeStyle='#120e10'; ctx.lineWidth=6; ctx.lineCap='round';
    for (const eye of [172,367]) {
      oval(eye,189,39,14,'#ffe600',0,false);
      oval(eye,188,30,1+20*open,'#fffdf6');
      oval(eye,188,9,10*open,'#17121c',0,false);
      if (eye===172) {
        ctx.beginPath(); ctx.moveTo(143,161-open*8);
        ctx.quadraticCurveTo(171,149-open*15,199,160-open*6); ctx.stroke();
      }
    }
  }
  ctx.restore();
}
const bin = props.find(obj => obj.sound === 'tin');
const mailbox = props.find(obj => obj.sound === 'mail');
const marketVendor = props.find(obj => obj.sound === 'vendor');
// Recording numbers follow the original order of each character's lines.
const voiceRoles = ['baker','vendor','tin'];
const voiceTests = [...voiceRoles.map(name => props.find(obj => obj.sound === name)), livingRoom.reader];
let voiceSample = 0;
document.querySelector('#test-voice').onclick = () => {
  stopReaction();
  const {sound:name,lines} = voiceTests[voiceSample % voiceTests.length];
  const number = Math.floor(voiceSample++ / voiceTests.length) % lines.length + 1;
  speakLine(name,{recording:name + '-' + number});
};
let blinkAt = 2200;
function drawCat(now) {
  const age=now-marketCat.hit;
  const startled=age<950;
  const lift=startled ? 26+6*Math.sin(age/47) : 6+6*Math.sin(now/480);
  ctx.save();
  ctx.lineCap='round';
  // The tail curls up from the end of the painted tail.
  ctx.beginPath();
  ctx.moveTo(117,846);
  ctx.bezierCurveTo(145,846,150,846-lift,139,845-lift);
  ctx.lineWidth=15; ctx.strokeStyle='#1f1323'; ctx.stroke();
  ctx.lineWidth=9; ctx.strokeStyle='#62445e'; ctx.stroke();
  if (startled) {
    ctx.lineWidth=2; ctx.strokeStyle='#211326';
    for (const x of [136,163]) {
      oval(x,800,10,9,'#ffef63');
      oval(x+2,800,4,7,'#191220',0,false);
    }
    oval(150,815,5,4+3*Math.sin(age/80),'#ec8e97');
  }
  ctx.restore();
}

function drawBakerFoot(now) {
  if (!backdrop.naturalWidth) return;
  ctx.save();
  // Restore the wall behind the shoe, keeping the planted foot intact.
  ctx.fillStyle='#ffecaa';
  ctx.fill(new Path2D('M480 440 L495 427 H508 V455 H493 V461 L488 459 L484 455 Z'));
  ctx.fillStyle='#e8ca85';
  ctx.fillRect(489,458,5,3);
  ctx.strokeStyle='#1b1019';
  ctx.lineWidth=3;
  ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(487,457); ctx.lineTo(499,457); ctx.stroke();
  // Overlap the moving shoe with the trouser cuff at the ankle.
  ctx.fillStyle='#783047';
  const cuff=new Path2D('M480 431 L492 443 L486 448 L475 438');
  ctx.fill(cuff); ctx.stroke(cuff);
  ctx.translate(489,445);
  ctx.rotate(0.19*(1+Math.sin(now/225)));
  const shoe=new Path2D('M-3 1 Q2 -5 8 -13 C12 -18 18 -13 14 -6 L5 7 L3 12 Q2 15 -3 12 Q-6 10 -3 1 Z');
  ctx.fill(shoe); ctx.stroke(shoe);
  ctx.restore();
}

const vendorArm = new Path2D('M795 681 Q816 601 865 584 L913 562 L898 402 L1061 402 L1185 423 V748 H801 Z');
const vendorBody = new Path2D(vendorArm);
vendorBody.rect(0,0,1185,1327);

function drawVendor(now) {
  const image=picture('vendor');
  if (!image.naturalWidth) return;
  const age=now-marketVendor.hit;
  const shocked=age<1250;
  const hop=age<440 ? Math.sin(Math.PI*age/440) : 0;
  const offer=Math.max(0,Math.sin(now/660))**4;
  const tilt=shocked ? .14*Math.sin(age/55)*(1-age/1250) : .016*Math.sin(now/520);
  ctx.save();
  oval(286,843,94-15*hop,11,'#67351d44',0,false);
  ctx.translate(286-14*hop,846-29*hop);
  ctx.rotate(tilt);
  ctx.scale(.204,.204);
  ctx.translate(-568,-1285);
  ctx.save();
  ctx.clip(vendorBody,'evenodd');
  ctx.drawImage(image,0,0);
  ctx.restore();
  // Lift the forearm and punnet together around the elbow.
  ctx.save();
  ctx.translate(828,671);
  ctx.rotate(shocked ? -.22*hop : -.115*offer);
  ctx.translate(-828,-671);
  ctx.clip(vendorArm);
  ctx.drawImage(image,0,0);
  ctx.restore();
  ctx.strokeStyle='#27151d';
  ctx.lineWidth=12;
  ctx.lineCap='round';
  if (shocked || (now+730)%3950<165) {
    for (const [x,y,a] of [[600,315,.12],[974,291,-.23]]) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(a);
      oval(0,0,92,34,'#ffc399',0,false);
      if (shocked) {
        oval(0,0,46,49,'#fffdf4');
        oval(16,6,13,22,'#251422',0,false);
      } else {
        ctx.stroke(new Path2D('M-54 0 Q0 25 54 0'));
      }
      ctx.restore();
    }
  }
  if (shocked) {
    oval(786,380,73,71,'#ffc399',0,false);
    oval(786,373,32,40+11*Math.sin(age/72),'#6b1222');
    for (let i=0;i<3;i++) {
      const t=clamp((age-i*54)/620,0,1);
      if (t===0 || t===1) continue;
      const x=1015+46*i+Math.sin(t*Math.PI)*(70+i*30);
      const y=465-4*t*(1-t)*(300-i*64);
      for (const [dx,dy] of [[0,-14],[-14,6],[14,6]]) oval(x+dx,y+dy,17,17,'#fd2058');
    }
  }
  ctx.restore();
}

const charlie=props.find(obj=>obj.sound==='engine');
const pigeon=props.find(obj=>obj.sound==='pigeon');
const birds=[
  [charlie, new Path2D(
    'M1179 571 Q1177 565 1191 555 Q1190 537 1216 521 Q1230 519 1233 499 ' +
    'L1228 499 Q1229 497 1235 495 C1239 478 1260 476 1264 494 ' +
    'L1269 494 L1266 497 Q1271 504 1262 507 Q1267 512 1266 519 ' +
    'Q1288 561 1250 574 L1251 582 L1260 587 L1256 593 L1215 593 L1211 585 L1222 581 L1222 575 L1200 573 Q1181 580 1179 571Z')],
  [pigeon, new Path2D(
    'M1275 512 Q1274 504 1283 501 L1284 496 L1280 495 L1282 492 L1286 493 ' +
    'C1293 473 1317 482 1320 504 Q1320 515 1326 517 ' +
    'Q1360 526 1379 562 L1376 569 L1351 572 L1327 576 L1332 583 L1340 589 L1331 594 L1291 593 L1289 586 L1301 581 L1301 574 Q1263 563 1284 527 L1289 515 Q1275 517 1275 512Z')],
];

let fedAt=-Infinity;
function feedCharlie() {
  pointer=null;
  if (chapters.pitOpen()) return;
  const now=performance.now();
  const fed=inventory.giveBread();
  if (fed) {
    fedAt=now;
    chapters.openPit();
    inventory.notify('Traumpfad geöffnet · Telany Motorsport');
  }
  playClip('charlie-coo');
  speech={text:fed ? 'Boxenstopp erledigt! Das Tor im Lieferhof ist offen!' :
    'Für den Weg zur Rennstrecke? Ein Körnerbrot von „Zur Kruste“!',
    x:charlie.x,y:410,until:now+4000};
}

function drawBirds(now) {
  if (!backdrop.naturalWidth) return;
  // The birds are painted into the square. Lay nearby paving under the moving cutouts.
  ctx.save();
  ctx.clip(new Path2D('M1176 579 L1176 553 L1203 519 L1222 478 H1320 L1381 550 V597 H1176Z'));
  ctx.drawImage(backdrop,1160,675,205,119,1176,478,205,119);
  ctx.restore();
  for (const [bird,outline] of birds) {
    const first=bird===charlie;
    const side=first?1:-1;
    const age=now-bird.hit;
    const flight=age<830 ? Math.sin(Math.PI*age/830) : 0;
    const phase=(now+(first?0:1600))%(first?4100:3350);
    const feeding=first && now-fedAt<1800;
    if (feeding) {
      const t=(now-fedAt)/1800;
      for(let i=0;i<10;i++) {
        if (t>.4+i*.06) continue;
        const u=Math.min(1,t*4);
        oval(1170+u*(52+Math.sin(i*12)*22),558+u*(38+Math.cos(i*7)*8)-108*u*(1-u),4,3,'#e7ae56',i);
      }
    }
    const peck=flight ? 0 : feeding ? Math.sin((now-fedAt)*Math.PI/360)**2 :
      phase<850 ? Math.sin(phase*Math.PI/425)**2 : 0;
    const {x,y}=bird;
    oval(x,y+2,46-flight*14,7,'#87462355',0,false);
    ctx.save();
    ctx.translate(x-side*peck*23,y-flight*87);
    ctx.rotate(side*(peck*0.39+0.028*Math.sin(now/280+x)));
    ctx.translate(-x,-y);
    bird.toLocal=ctx.getTransform().inverse();
    ctx.save();
    ctx.clip(outline);
    ctx.drawImage(backdrop,0,0,1672,941);
    ctx.restore();
    if (flight) {
      ctx.save();
      ctx.translate(x,544);
      ctx.scale(side,1);
      ctx.rotate(flight*(0.9+0.85*Math.sin(age/34)));
      ctx.beginPath(); ctx.moveTo(3,5);
      ctx.bezierCurveTo(-16,28,-50,13,-57,-10);
      ctx.quadraticCurveTo(-59,-18,-41,-10);
      ctx.quadraticCurveTo(-45,-25,-28,-14);
      ctx.quadraticCurveTo(-28,-26,-4,-10);
      ctx.fillStyle='#e6cada'; ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (first) {
      oval(1249,541,18,14,'#ffda45');
      ctx.font='900 17px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#321627';
      ctx.fillText('P1',1249,547);
    }
    ctx.restore();
  }
}

function brokenBasket(now) {
  const age=now-basket.hit;
  if (!Number.isFinite(age) || !backdrop.naturalWidth) return;
  ctx.save();
  // Replace only the painted basket, preserving the vendor's hand, skirt and shoes.
  ctx.save();
  ctx.clip(new Path2D('M385 749 L407 746 L429 730 L474 730 L493 750 L521 753 L516 812 L509 850 Q476 865 387 850 L383 821Z'));
  ctx.drawImage(backdrop,557,705,145,160,382,705,145,160);
  ctx.restore();
  ctx.strokeStyle='#321627';ctx.lineWidth=3;ctx.lineJoin='round';
  const t=clamp(age/480,0,1);
  // Split the original wickerwork along a jagged seam.
  for (const side of [-1,1]) {
    ctx.save();
    ctx.translate(450+side*(24+23*t),825+9*t-43*4*t*(1-t));
    ctx.rotate(side*t*0.49);
    ctx.translate(-450-side*24,-825);
    ctx.clip(new Path2D('M450 819 L455 827 L446 834 L453 840 L449 852 '+
      (side<0?'L390 852 L390 806 L418 817Z':'L508 852 L508 806 L483 817Z')));
    ctx.drawImage(backdrop,390,806,118,46,390,806,118,46);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(453+84*t,778+68*t-104*4*t*(1-t));
  ctx.rotate(t*2.85);
  const handle=new Path2D('M-42 15 Q-39 -45 -3 -41 Q33 -39 31 -4');
  ctx.lineWidth=13;ctx.stroke(handle);
  ctx.strokeStyle='#e59047';ctx.lineWidth=7;ctx.stroke(handle);
  ctx.restore();
  for (const [i,dx,dy] of [[0,-72,885],[1,113,785],[2,202,873]]) {
    const u=clamp(age/(850+i*190),0,1);
    const x=450+dx*u*(2-u), floor=820+(dy-820)*u;
    const bounce=Math.abs(Math.sin(u*Math.PI*3))*(1-u)**2*(114+i*18);
    oval(x,floor+14,21,5,'#613c2055',0,false);
    ctx.save();
    ctx.translate(x,floor-30*(1-u)-bounce);
    ctx.rotate(Math.sign(dx)*(i+1.5)*Math.PI*u);
    ctx.stroke(new Path2D('M0 -19 Q-3 -30 5 -34'));
    oval(9,-29,9,4,'#67ac31',-.45);
    const pear=new Path2D('M0 -24 C15 -25 9 -10 18 -1 C34 25 -32 26 -18 0 C-9 -12 -15 -23 0 -24Z');
    ctx.fillStyle=['#e6ec32','#ffdc28','#d9e71b'][i];
    ctx.fill(pear);ctx.stroke(pear);
    oval(-9,0,3,6,'#fff8a0',.46,false);
    ctx.restore();
  }
  ctx.restore();
}

function brokenPlanter(pot,now) {
  const age=now-pot.hit;
  if (!Number.isFinite(age)) return;
  ctx.save();
  // The unbroken shrubs are painted into the town hall backdrop.
  ctx.translate(620,250);
  ctx.strokeStyle='#27151d';ctx.lineWidth=2;ctx.lineJoin='round';
  const left=pot===planters[0];
  const wall=ctx.createLinearGradient(0,61,0,158);
  wall.addColorStop(0,'#ffefd4');wall.addColorStop(1,'#fff8e4');
  ctx.fillStyle=wall;
  ctx.fill(new Path2D(left
    ? 'M115 82 L124 66 L135 54 L162 54 L162 64 L177 66 L177 132 L168 134 L168 159 L118 159Z'
    : 'M438 91 L450 65 L485 65 L485 83 L499 87 L499 159 L438 159Z'));
  ctx.stroke(new Path2D(left?'M163 54 L160 157':'M488 73 L487 93'));
  ctx.fillStyle='#edd0ba';
  const sill=new Path2D(left?'M112 157 L165 157 L165 175 L112 173Z':'M437 158 L495 158 L495 179 L437 179Z');
  ctx.fill(sill);ctx.stroke(sill);
  ctx.translate(pot.x-620,left?178:181);
  oval(0,0,32,5,'#65312077',0,false);
  for (let i=0;i<19;i++) {
    const leaf=i>=8;
    const t=clamp(age/(460+i*28),0,1);
    const x=(i%2?1:-1)*(6+(i*(left?19:13))%39);
    const y=3+(i*(left?17:11))%16;
    ctx.save();
    ctx.translate(x*t,y*t-(1-t)*(leaf?75:27)-(40+i%5*11)*4*t*(1-t));
    ctx.rotate(i*2.7+t*5);
    if (leaf) oval(0,0,8,4,i%2?'#59a660':'#99ce70');
    else {
      ctx.fillStyle=i%2?'#ee7962':'#ffa07a';
      const chip=new Path2D('M-10 -4 L9 -6 L5 3 L-6 7Z');
      ctx.fill(chip);ctx.stroke(chip);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawMarketBin(now) {
  const age = now-bin.hit;
  const shaking = age>=0 && age<640 && backdrop.naturalWidth;
  ctx.save();
  ctx.translate(1372,320);
  if (shaking) {
    const rattle = Math.sin(age*.039) * (1-age/640)**2;
    const lift = age<215 ? 31*Math.sin(Math.PI*age/215)
      : age<340 ? 8*Math.sin(Math.PI*(age-215)/125) : 0;
    // Paint only the narrow strips exposed as the illustrated bin rocks.
    ctx.fillStyle='#ffedab';
    ctx.fill(new Path2D('M112 234 L115 202 L139 182 L144 151 L185 151 L195 162 L257 178 L270 234 L255 337 L116 337 Z'));
    oval(186,345,75,15,'#c79b61',0,false);
    ctx.fillStyle='#548776';
    const lamp = new Path2D('M207 157 L196 211 L241 209 L249 154');
    ctx.fill(lamp);ctx.stroke(lamp);
    ctx.translate(185,350);
    ctx.rotate(.048*rattle);
    ctx.translate(-185,-350);
    function piece(outline) {
      ctx.save();
      ctx.clip(new Path2D(outline));
      ctx.drawImage(backdrop,-1372,-320,1672,941);
      ctx.restore();
    }
    piece('M117 231 L171 223 Q197 215 263 228 Q274 236 261 253 L254 331 Q268 363 183 362 Q107 359 114 337 L120 333 L126 251 Q115 250 117 231');
    // The underside stays dark behind the startled face.
    oval(185,209,65,21,'#30172b',-.15);
    piece('M140 230 L146 219 L168 218 Q169 194 202 193 Q231 192 233 218 Q262 208 262 236 L249 246 L142 245 Z');
    ctx.save();
    ctx.translate(249,183-lift);
    ctx.rotate(lift*.0035);
    ctx.translate(-249,-183);
    piece('M112 231 Q112 197 147 182 L145 164 Q146 159 181 152 L190 166 Q233 161 258 185 Q261 191 251 197 Q192 180 119 233 Z');
    ctx.restore();
    ctx.globalAlpha=1-age/640;
    for (const [x,y] of [[104,246],[278,206],[133,153]]) {
      sprite(5,x+(x<185?-1:1)*age*.04,y-age*.055,30);
    }
    ctx.globalAlpha=1;
  }
  if (now > blinkAt + 165) blinkAt = now + 2000 + Math.random()*3500;
  if (now >= blinkAt || age < 470) {
    for (const x of [191,214]) {
      oval(x,222,11,8,'#ffb989',0,false);
      ctx.beginPath(); ctx.moveTo(x-9,220); ctx.quadraticCurveTo(x,227,x+9,220); ctx.stroke();
    }
  }
  ctx.restore();
}

function street(now) {
  ctx.save();
  for (const pot of planters) brokenPlanter(pot,now);
  drawCat(now);
  drawBakerFoot(now);
  drawVendor(now);
  brokenBasket(now);
  ctx.lineWidth = 3;
  drawMarketBin(now);
  for (let i=0;i<6;i++) {
    const t = (now/680+i/6)%1;
    oval(1060+(i%2 ? 1 : -1)*t*28,500-60*t*(1-t),3,4,'#e4fffa',0,false);
  }
  const letter = (now-mailbox.hit)/650;
  if (letter < 1) {
    ctx.save();
    ctx.translate(1439,430-100*Math.sin(letter*Math.PI));
    ctx.rotate(Math.sin(letter*Math.PI*2)*0.4);
    ctx.fillStyle='#ffefb9';
    ctx.fillRect(-24,-15,48,30); ctx.strokeRect(-24,-15,48,30);
    ctx.beginPath(); ctx.moveTo(-24,-15); ctx.lineTo(0,4); ctx.lineTo(24,-15); ctx.stroke();
    ctx.restore();
  }
  drawBirds(now);
  ctx.restore();
}

function drawDandelion(now) {
  const {x,y,hit} = dandelion;
  const t = (now-hit)/340;
  const reach = t<1 ? Math.sin(t*Math.PI) : 0;
  const head = x + 3*Math.sin(now/500) + (player.x-x)*reach;
  const top = y-39-24*reach;
  ctx.save();
  ctx.lineJoin='round';
  ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x-3,y-30,head,top);
  ctx.strokeStyle='#27371e'; ctx.lineWidth=5; ctx.stroke();
  ctx.strokeStyle='#98bb38'; ctx.lineWidth=2; ctx.stroke();
  const leaf=new Path2D('M0 0 L6 -5 L5 -2 L13 -7 L12 -3 L21 -8 L19 -4 L31 -2 L21 4 L22 1 L13 6 L14 2 L6 5 Z');
  for (const side of [-1,1]) for (const angle of [0.85,0.18,-0.16]) {
    ctx.save(); ctx.translate(x,y); ctx.scale(side,1); ctx.rotate(-angle);
    ctx.fillStyle=angle>0.5?'#84b732':'#55962b'; ctx.strokeStyle='#23331b';
    ctx.lineWidth=1.6; ctx.fill(leaf); ctx.stroke(leaf); ctx.restore();
  }
  ctx.translate(head,top); ctx.scale(1+reach*0.45,0.82+reach*0.35);
  ctx.strokeStyle='#462913'; ctx.lineWidth=2;
  oval(0,0,15,14,'#f49b14');
  for (let i=0;i<32;i++) {
    ctx.rotate(Math.PI/16);
    const r=16+i%3;
    ctx.beginPath(); ctx.moveTo(-2,-9); ctx.lineTo(-1,-r); ctx.lineTo(1,-r+1); ctx.lineTo(2,-9);
    ctx.lineWidth=1; ctx.strokeStyle='#77420c'; ctx.stroke();
    ctx.fillStyle=i%2?'#ffde20':'#ffb900'; ctx.fill();
    oval(0,-7,1.3,5,'#fff261',0,false);
  }
  for (let i=0;i<18;i++) {
    ctx.rotate(Math.PI/9);
    oval(0,-4,1.3,4+i%3,i%2?'#ffcd08':'#ffaf00',0,false);
  }
  ctx.restore();
  if (reach>0.8) sprite(5,head,top+40,95);
}

const topHat=new Path2D('M10 -105 L14 -125 L56 -119 L56 -86 L40 -79 L23 -87 L10 -96Z');
function drawMayor(age,hop) {
  const {x,y,speed}=mayor;
  const face=speed<0?-1:1;
  if (!(age<490)) {
    sprite(4,x,y+13-hop,147,face);
    return;
  }
  const lift=Math.sin(Math.PI*age/490);
  const squash=0.28*Math.max(0,1-age/120)+0.19*Math.max(0,1-Math.abs(age-420)/70);
  ctx.save();
  ctx.translate(x,y+13-hop);
  ctx.scale(face,1);
  ctx.save();
  ctx.scale(1+squash,1-squash);
  const body=new Path2D(topHat);
  body.rect(-80,-150,160,170);
  ctx.clip(body,'evenodd');
  sprite(4,0,0,147);
  ctx.restore();
  ctx.translate(32+lift*17,-101-lift*42);
  ctx.rotate(-lift*0.68);
  ctx.translate(-32,101);
  ctx.clip(topHat);
  sprite(4,0,0,147);
  ctx.restore();
}

function leaves(now) {
  const t = (now-mayor.hit)/1000;
  if (t>2) return;
  ctx.save();
  ctx.globalAlpha=Math.min(1,2-t);
  for(let i=0;i<22;i++) {
    const u=Math.min(1,t*(1+i%4*0.2));
    const x=mayor.x+Math.sin(i*17)*(55+i*7)*u;
    const y=mayor.y-40-4*u*(1-u)*(90+i*7)+u*(Math.cos(i)*48+20);
    ctx.save(); ctx.translate(x,y); ctx.rotate(i+u*7);
    ctx.lineWidth=2;
    oval(0,0,9,17,i%2 ? '#a9d935' : '#ddf361');
    ctx.beginPath(); ctx.moveTo(0,16); ctx.lineTo(0,-7); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function draw(now) {
  refreshHover();
  const dt = Math.min((now-previous)/1000,0.04);
  previous = now;
  const down = (a,b) => Number(keys.has(a)||keys.has(b));
  let dx = down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
  let dy = down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  if (room==='traum') {
    // Set iteration follows press order. A quick reversal can overlap the previous key.
    if(!dx && down('KeyA','ArrowLeft')) {
      for(const code of keys) {
        if(code==='KeyA'||code==='ArrowLeft')dx=-1;
        if(code==='KeyD'||code==='ArrowRight')dx=1;
      }
    }
    drawRoom(now,dream.move(now,dt,dx));
    frame=requestAnimationFrame(draw);
    return;
  }
  if (room==='box') {
    motorsport.draw(dt,dx,dy);
    frame=requestAnimationFrame(draw);
    return;
  }
  if (room==='provence' || room==='kirchplatz' || room==='hafen') {
    if (room==='hafen') storm.draw(dt);
    else if (room==='kirchplatz') square.draw(dt);
    else roadTrip.draw(dt,dx,dy);
    frame=requestAnimationFrame(draw);
    return;
  }
  if (room==='wohnzimmer' && livingRoom.busy()){pointer=null;dx=dy=0;}
  if (hollow.busy()||anstalt.bathroomBusy()) dx=dy=0;
  if (room==='empfang' && (landingStart===null || now-landingStart<500)) dx=dy=0;
  if(crawlPose.active(room))dy=0;
  if (dx || dy) pointer = null;
  if (room==='recore' && pointer) eden.route(pointer);
  if ((room==='lieferhof' && snackVan.busy()) || (room==='eingang' && (now-kickStart<kickDuration || brickFlight)) || (room==='obstgarten' && gardenScene.busy())) {
    dx=dy=0;
    pointer=null;
  }
  if (pointer) {
    if(crawlPose.active(room)){
      pointer.x=crawlPose.limit(pointer.x);
      pointer.y=crawlPose.floor;
    }
    dx = pointer.x-player.x; dy = pointer.y-player.y;
    if (Math.hypot(dx,dy)<10) {
      if (pointer.face) player.face=pointer.face;
      const onArrival=pointer.onArrival;
      pointer=null; dx=dy=0;
      onArrival?.(now);
    }
  }
  const stunned = now < player.stunnedUntil;
  let walking = false;
  if ((dx || dy) && dt>0 && now > punchUntil && !stunned) {
    const crawling=crawlPose.active(room);
    const distance = dt*(crawling?400:365);
    const step = distance/Math.hypot(dx,dy);
    const startX=player.x, startY=player.y;
    if (Math.abs(dx)>0.1) player.face = Math.sign(dx);
    const x = crawling?crawlPose.limit(player.x+dx*step):clamp(player.x+dx*step,30,1642);
    const y = clamp(player.y+dy*step,395,922);
    if (room==='recore') player.y=Math.max(player.y,eden.floor(x));
    if (room==='eingang' && x>sheepLimit && player.x<sheepLimit) {
      player.x=sheepLimit;
      blockedGarden();
    }
    if (accessible(x,player.y)) player.x=x;
    if (accessible(player.x,y)) player.y=y;
    // Slide along an obstacle without approaching the last few pixels forever.
    if (!crawling && pointer && player.y===startY && player.x!==startX) {
      const slide=clamp(startX+clamp(dx,-distance,distance),30,1642);
      if (accessible(slide,startY)) player.x=slide;
    } else if (pointer && player.x===startX && player.y!==startY) {
      const slide=clamp(startY+clamp(dy,-distance,distance),395,922);
      if (accessible(startX,slide)) player.y=slide;
    }
    walking = player.x!==startX || player.y!==startY;
    if(crawling) crawlPose.advance(Math.hypot(player.x-startX,player.y-startY));
    if (!walking) pointer=null;
    const exit = rooms[room].exits.find(e => exitAvailable(e) && e.reached(player.x,player.y));
    if (exit) { location.hash=exit.to; return; }
  }
  if (walking || stunned || now<=punchUntil) lastAction=now;
  if (room !== 'markt') {
    drawRoom(now,walking);
    frame=requestAnimationFrame(draw);
    return;
  }
  mayor.x += mayor.speed*dt;
  mayor.speed *= Math.exp(-3.3*dt);
  if (mayor.x<665 || mayor.x>1420) {
    mayor.speed *= -0.75;
    mayor.x = clamp(mayor.x,665,1420);
  }
  ctx.strokeStyle='#321627';
  if (backdrop.naturalWidth) ctx.drawImage(backdrop,0,0,1672,941);
  street(now);
  drawDandelions();
  const actors = [player,dandelion];
  if (mayor.hits < maxHits) actors.push(mayor);
  else leaves(now);
  actors.sort((a,b)=>a.y-b.y);
  for (const actor of actors) {
    if (actor === dandelion) { drawDandelion(now); continue; }
    oval(actor.x,actor.y,46,9,'#55253b44',0,false);
    if (actor === player) {
      const pose = now < punchUntil ? 3 : walking ? 1+Math.floor(now/125)%2 : 0;
      const size = 94+(player.y-480)*0.077;
      drawCartoonTanya(now,pose,player.x+(stunned ? Math.sin(now/34)*5 : 0),player.y,size,player.face);
      if (stunned) {
        for(let i=0;i<3;i++) {
          const angle=now/140+i*2*Math.PI/3;
          sprite(5,player.x+Math.cos(angle)*42,player.y-size+Math.sin(angle)*9,42);
        }
      }
    } else if (actor === mayor) {
      const t = now-mayor.hit;
      const hop = t<420 ? 87*Math.sin(t*Math.PI/420) : 5*Math.abs(Math.sin(now/290));
      drawMayor(t,hop);
      if (mayor.hits) {
        ctx.font='bold 23px system-ui'; ctx.textAlign='center';
        ctx.lineWidth=6; ctx.strokeStyle='#321627'; ctx.fillStyle='#fff5bd';
        const score = mayor.hits + '/' + maxHits;
        ctx.strokeText(score,mayor.x,mayor.y+19);
        ctx.fillText(score,mayor.x,mayor.y+19);
        ctx.lineWidth=3;
      }
    }
  }
  drawForeground();
  drawExits();
  drawHitFeedback(now);
  frame=requestAnimationFrame(draw);
}

function drawHitFeedback(now) {
  if (flash?.until>now) sprite(5,flash.x,flash.y+48,115);
  if (speech.until>now) {
    ctx.font='bold 30px system-ui';
    const width=ctx.measureText(speech.text).width+44;
    const x=clamp(speech.x, width/2+12,1660-width/2);
    // Reserve room for both the exit button and its nearby destination label.
    let y=speech.y;
    if (room==='markt') {
      for (const exit of rooms.markt.exits) {
        if (Math.abs(x-exit.x)<width/2+120 && y>exit.y-75 && y<exit.y+98)
          y=exit.y-80;
      }
    }
    ctx.lineWidth=4;
    ctx.beginPath(); ctx.roundRect(x-width/2,y-64,width,62,28);
    ctx.fillStyle='#fffcf0'; ctx.fill(); ctx.stroke();
    ctx.fillStyle='#30162b'; ctx.textAlign='center';
    ctx.fillText(speech.text,x,y-23);
  }
}
