const market = document.querySelector('#market');
const canvas = market.querySelector('canvas');
const ctx = canvas.getContext('2d');
const backdrop = new Image();
const cast = new Image();
backdrop.src = gameAsset('game/market.png');
cast.src = gameAsset('game/cast.png');
const keys = new Set();
const player = { x: 736, y: 792, face: 1, stunnedUntil: 0 };
const maxHits = 20;
const mayor = { x: 856, y: 790, speed: 0, hits: 0, sound: 'lettuce', lines: [
  'Amtsbeleidigung!', 'Das kommt ins Gemeindeblatt!', 'Ich bin unbestechlich. Außer mit Dressing.',
  'Sie haben mich kalt erwischt!', 'Ich berufe den Salat ein!', 'Das ist doch Rufmord mit Beilage!',
  'Ich verlange ein Kohlitionsgespräch!', 'Noch bin ich im Amt!', 'Meine Kette! Die ist nur geliehen!',
  'Wählen Sie doch einen anderen!', 'Ich hab doch schon den Strunk voll!',
] };
const flowers = [
  { x: 995, y: 710, color: '#ffa45e', tilt: -1, sound: 'flower', lines: [
    'Ich hab Albträume von Rasenmähern. Immer dieser Schnitt am Ende!',
    'Ich blüh gleich auf!', 'Hast du ’nen grünen Daumen oder nur die Faust?',
  ] },
  { x: 695, y: 710, color: '#fffdf5', tilt: 1, sound: 'flower', lines: [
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
  [1550, 665, 'tin', 'Besetzt!', 'Ich arbeite im Homeoffice!', 'Mach den Deckel zu, es zieht!'],
  [469, 465, 'baker', 'Noch alle Brötchen im Schrank?', 'Ich geh gleich auf wie Hefeteig!', 'Meine Nase war mal ein Baguette.'],
  [1544, 830, 'lettuce', 'Ich bin eine Zimmerpflanze!', 'Ich kandidiere nicht!', 'Welcher Bürgermeister?'],
  [120, 918, 'lettuce', 'Psst! Ich bin im Untergrund.', 'Nur ein Busch. Weitergehen!', 'Ich weiß von nix!'],
].map(([x, y, sound, ...lines]) => ({ x, y, sound, lines }));
const dandelion = { x: 910, y: 875, sound: 'flower', lines: [
  'Wer pustet hier wen weg?', 'Siehst du jetzt auch Pusteblumen?', 'Klein, aber Löwe!',
] };
const marketCat = {x:137,y:848,sound:'meow',hit:-Infinity,lines:[
  'Pfoten weg!', 'Du hast noch acht Versuche.', 'Ich kündige. Fang deine Mäuse selbst!',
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
let frame, previous, pointer, punchUntil = 0, flash, speech;
let lastAction=0;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function openMarket() {
  cancelAnimationFrame(frame);
  roadTrip.stop();
  gardenScene.stop();
  motorsport.stop();
  keys.clear();
  pointer = null;
  const next = location.hash === '#wursthausen' ? 'markt' : location.hash.slice(1);
  const from = room;
  room = Object.hasOwn(rooms, next) ? next : '';
  market.hidden = !room;
  forestChat.replaceChildren();
  updateChat();
  document.querySelector('main').hidden = !market.hidden;
  if (market.hidden) return;
  const [x,y,face] = rooms[room].entries[from] || rooms[room].start;
  Object.assign(player, {x,y,face,stunnedUntil: 0});
  if (!from) Object.assign(mayor, {x: 856, y: 790, speed: 0, hits: 0, hit: undefined});
  if (!from) for (const item of breakables) item.hit=-Infinity;
  prepareRoom(from);
  if (room === 'obstgarten') gardenScene.reset();
  punchUntil = 0;
  flash = null;
  scene.hidden = true;
  menu.hidden = false;
  canvas.focus({preventScroll: true});
  previous = performance.now();
  lastAction=previous;
  speech = { text: 'Der da ist der Bürgermeister!', x: 523, y: 611,
    until: !from && room==='markt' ? previous + 5500 : 0 };
  frame = requestAnimationFrame(draw);
}
window.addEventListener('hashchange', openMarket);
openMarket();
document.querySelector('#leave').onclick = () => { location.hash = ''; };
document.querySelector('#punch').onclick = () => { punch(); canvas.focus(); };
window.addEventListener('keydown', e => {
  if (market.hidden) return;
  if (e.code === 'Escape') location.hash = '';
  if ((room==='ausbruch' || room==='motorsport') && e.code==='KeyE' && !e.altKey && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    if (!e.repeat) {
      if (room==='motorsport') motorsport.interact();
      else courtyardAction();
    }
    return;
  }
  if (e.target.tagName === 'BUTTON' && e.code === 'Space') return;
  if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','Space'].includes(e.code)) return;
  e.preventDefault();
  if (e.code === 'Space' && !e.repeat) punch();
  if (room==='provence') roadTrip.startEngine();
  keys.add(e.code);
});
window.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); pointer = null; });
function steer(e) {
  const box = canvas.getBoundingClientRect();
  pointer = { x: (e.clientX - box.left) * canvas.width / box.width,
    y: (e.clientY - box.top) * canvas.height / box.height };
}
canvas.onpointerdown = e => {
  if (room==='obstgarten' && mower.started!==null) return;
  if (room==='stadt') return;
  if (room==='provence') roadTrip.startEngine();
  steer(e);
  if (room==='motorsport') {
    if (motorsport.click(pointer.x,pointer.y)) canvas.setPointerCapture(e.pointerId);
    else pointer=null;
    return;
  }
  const target=pointer;
  pointer=null;
  if (room==='obstgarten' && target.x>1235 && target.x<1525 && target.y>538 && target.y<721) {
    pointer={x:1450,y:710,face:-1,onArrival:punch};
    return;
  }
  const item=room==='markt' && breakables.find(obj=>obj.hit===-Infinity &&
    Math.abs(target.x-obj.x)<(obj===basket?63:34) &&
    (obj===basket ? target.y>730 && target.y<850 : target.y>302 && target.y<433) &&
    Math.hypot(Math.abs(player.x-obj.x)-65,player.y-obj.y)<85);
  if (item) {
    player.face=player.x>item.x ? -1 : 1;
    return;
  }
  if (interactAt(target.x,target.y)) return;
  // Stop at the foot of the stairs when the clicked step is above the walkable area.
  if (room==='negativ' && target.x>=606 && target.x<=1066 && target.y>537) {
    target.y=Math.max(target.y,660);
  }
  pointer=target;
  if (room==='gasse') {
    const bin=nearestBin(pointer.x);
    if (Math.abs(pointer.x-bin.x)<52 && pointer.y>(bin===raccoon?350:395) && pointer.y<515) {
      const face=player.x<bin.x ? 1 : -1;
      pointer={x:bin.x-face*70,y:540,face};
      return;
    }
  }
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId)) steer(e); };
canvas.onpointercancel = () => { pointer = null; };
canvas.onpointerup = () => { if (room==='provence' || room==='motorsport') pointer=null; };
canvas.ondblclick = e => {
  if (room==='provence') { roadTrip.honk(); return; }
  if (e.button!==0 || !canPunch()) return;
  const box=canvas.getBoundingClientRect();
  const dx=(e.clientX-box.left)*canvas.width/box.width-player.x;
  if (Math.abs(dx)>10 && performance.now()>=player.stunnedUntil) player.face=Math.sign(dx);
  punch();
};

function punch() {
  const now = performance.now();
  if (room==='obstgarten' && mower.started!==null) return;
  if (room==='motorsport') { motorsport.action(); return; }
  if (room==='provence') { roadTrip.honk(); return; }
  if (room==='stadt') { location.hash='provence'; return; }
  if (room === 'ausbruch') { courtyardAction(); return; }
  if (room === 'negativ') { groundsAction(); return; }
  if (room === 'wald') { babyTalk(); return; }
  if (now < player.stunnedUntil || (punchUntil && now < punchUntil + 90)) return;
  pointer = null;
  punchUntil = now + 165;
  if (room === 'gasse') {
    const fist = player.x + player.face * 65;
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
  if (room !== 'markt' && room !== 'obstgarten') return;
  const distance = obj => Math.hypot(obj.x - player.x - player.face * 65, obj.y - player.y);
  const candidates = room==='obstgarten' ? [mower,...flowers] : targets;
  const target = candidates.filter(obj => {
    if (obj===mower) return mower.started===null && distance(obj)<130;
    if (breakables.includes(obj)) return obj.hit===-Infinity && distance(obj)<85;
    return obj.hits!==maxHits && distance(obj)<90;
  })
    .sort((a,b) => distance(a) - distance(b))[0];
  if (!target) return;
  flash = { x: player.x + player.face * 76, y: player.y - 47, until: now + 135 };
  target.hit = now;
  if (target===basket) marketVendor.hit=now;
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
  if (target === mayor) {
    mayor.speed = burst ? 0 : player.face * 890;
    mayor.y = clamp(mayor.y + (mayor.y - player.y) * 0.6, 655, 905);
  }
  const text = burst ? '20/20 · Das Amt ist jetzt frei!' : nextLine(target);
  const vendor = target.sound === 'vendor';
  speech = { text, x: vendor ? 523 : target.x, y: vendor ? 611 : target===marketCat ? 601 : target.y - 180,
    until: now + Math.max(1800, text.length*57) };
  try {
    if (voiceRoles.includes(target.sound)) {
      speech.recording = target.sound + '-' + (target.lines.indexOf(text) + 1);
    }
    gameAudio.hit(burst ? 'burst' : target.sound, 1, speech.recording ? speech : null);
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

// Only the four rooms with the yellow Tanya use this sprite sheet.
function drawCartoonTanya(now,pose,x,y,size,face) {
  const idle=now-lastAction;
  const phase=(idle-8000)%17000;
  const scrape=phase>=0 && phase<1440;
  const stare=phase>=7300 && phase<9900;
  if (pose || (!scrape && !stare) || !cast.naturalWidth) {
    sprite(pose,x,y,size,face,pose===3 ? 0.32 : 0.46);
    return;
  }
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(face*size/512,size/512);
  ctx.translate(-512*0.46,-512*0.93);
  if (scrape) {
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
let voiceSample = 0;
document.querySelector('#test-voice').onclick = () => {
  stopReaction();
  const name = voiceRoles[voiceSample % voiceRoles.length];
  const lines = props.find(obj => obj.sound === name).lines;
  const number = Math.floor(voiceSample++ / voiceRoles.length) % lines.length + 1;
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

function drawVendor(now) {
  const age=now-marketVendor.hit;
  const shocked=age<1350;
  const blink=(now+730)%3950;
  ctx.save();
  ctx.strokeStyle='#27151d';
  ctx.lineWidth=2.4;
  ctx.lineCap='round';
  if (shocked || blink<170) {
    for (const [x,y,angle] of [[269,663,0.12],[383,658,-0.22]]) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      oval(0,0,21,10,'#ffc19d',0,false);
      if (shocked) {
        oval(0,0,11,11,'#fffdf4');
        oval(2,2,3,5,'#251422',0,false);
      } else {
        ctx.beginPath(); ctx.moveTo(-14,-2); ctx.quadraticCurveTo(0,5,14,-2); ctx.stroke();
      }
      ctx.restore();
    }
  }
  const phase=now%3650;
  if (shocked || phase<720) {
    const wag=shocked ? 0.6+0.32*Math.sin(age/59) : 0.34*Math.sin(phase*Math.PI/360)**2;
    // Keep the forearm in place and pivot the pointing hand at the wrist.
    ctx.fillStyle='#ffefa9';
    ctx.fill(new Path2D('M403 704 L415 696 H447 V716 L430 728 H408 L401 722 Z'));
    ctx.beginPath();
    ctx.moveTo(391,706);
    ctx.save();
    ctx.translate(404,714);
    ctx.rotate(-wag);
    ctx.lineTo(5,-9);
    ctx.quadraticCurveTo(15,-14,33,-13);
    ctx.bezierCurveTo(42,-12,40,-4,33,-4);
    ctx.lineTo(25,-4);
    ctx.quadraticCurveTo(31,11,17,10);
    ctx.quadraticCurveTo(10,13,6,9);
    ctx.restore();
    ctx.lineTo(394,729);
    ctx.fillStyle='#ffba96'; ctx.fill(); ctx.stroke();
    ctx.translate(404,714);
    ctx.rotate(-wag);
    ctx.stroke(new Path2D('M25 -4 L19 -6 M17 10 Q21 4 14 2 M6 9 L5 5'));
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
    const peck=!flight && phase<850 ? Math.sin(phase*Math.PI/425)**2 : 0;
    const {x,y}=bird;
    oval(x,y+2,46-flight*14,7,'#87462355',0,false);
    ctx.save();
    ctx.translate(x-side*peck*23,y-flight*87);
    ctx.rotate(side*(peck*0.39+0.028*Math.sin(now/280+x)));
    ctx.translate(-x,-y);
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

function street(now) {
  ctx.save();
  for (const pot of planters) brokenPlanter(pot,now);
  drawCat(now);
  drawBakerFoot(now);
  drawVendor(now);
  brokenBasket(now);
  ctx.lineWidth = 3;
  if (now > blinkAt + 165) blinkAt = now + 2000 + Math.random()*3500;
  if (now >= blinkAt || now-bin.hit < 470) {
    for (const x of [1563,1586]) {
      oval(x,542,11,8,'#ffb989',0,false);
      ctx.beginPath(); ctx.moveTo(x-9,540); ctx.quadraticCurveTo(x,547,x+9,540); ctx.stroke();
    }
  }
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
  const dt = Math.min((now-previous)/1000,0.04);
  previous = now;
  const down = (a,b) => Number(keys.has(a)||keys.has(b));
  let dx = down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
  let dy = down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  if (room==='motorsport') {
    motorsport.draw(dt,dx,dy);
    frame=requestAnimationFrame(draw);
    return;
  }
  if (room==='provence' || room==='stadt') {
    roadTrip.draw(dt,dx,dy);
    frame=requestAnimationFrame(draw);
    return;
  }
  if (dx || dy) pointer = null;
  if ((room==='negativ' && now-kickStart<kickDuration) || (room==='obstgarten' && mower.started!==null)) {
    dx=dy=0;
    pointer=null;
  }
  if (pointer) {
    dx = pointer.x-player.x; dy = pointer.y-player.y;
    if (Math.hypot(dx,dy)<10) {
      if (pointer.face) player.face=pointer.face;
      const onArrival=pointer.onArrival;
      pointer=null; dx=dy=0;
      onArrival?.(now);
    }
  }
  const stunned = now < player.stunnedUntil;
  const walking = (dx || dy) && now > punchUntil && !stunned;
  if (walking || stunned || now<=punchUntil) lastAction=now;
  if (walking) {
    const step = dt*365/Math.hypot(dx,dy);
    if (Math.abs(dx)>0.1) player.face = Math.sign(dx);
    const x = clamp(player.x+dx*step,30,1642);
    const y = clamp(player.y+dy*step,395,922);
    if (accessible(x,player.y)) player.x=x;
    if (accessible(player.x,y)) player.y=y;
    const exit = rooms[room].exits.find(e => e.reached(player.x,player.y));
    if (exit) { location.hash=exit.to; return; }
  }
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
