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
  { x: 945, y: 710, color: '#ffa45e', tilt: -1, sound: 'flower', lines: [
    'Ich hab Albträume von Rasenmähern. Immer dieser Schnitt am Ende!',
    'Ich blüh gleich auf!', 'Hast du ’nen grünen Daumen oder nur die Faust?',
  ] },
  { x: 555, y: 710, color: '#fffdf5', tilt: 1, sound: 'flower', lines: [
    'Er liebt mich. Er liebt mich. Ich hör jetzt auf.', 'Mich knickt so schnell keiner!',
    'Kannst du das bitte durch die Blume sagen?', 'Ich bin hier fest verwurzelt.',
  ] },
];
const props = [
  [290, 790, 'vendor', 'Nicht auf die Birne!', 'Himbeeren! Frisch vermöbelt!', 'Probieren kostet extra!'],
  [944, 561, 'water', 'Die Wurst hat Durst.', 'Ich bin doch schon nass!', 'Bitte nur Kleingeld einwerfen.'],
  [1230, 588, 'engine', 'Charlie. P1. Noch Fragen?', 'In England nennen sie mich Charles.', 'Charlé Peugeot, wenn ich bitten darf!', 'Boxenstopp! Zwei frische Flügel!'],
  [1320, 588, 'pigeon', 'Charlie, das war ein Frühstart!', 'Gurr nicht so blöd!', 'Der fährt. Ich flieg.'],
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
const targets = [mayor, dandelion, marketCat, ...props];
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
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function openMarket() {
  cancelAnimationFrame(frame);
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
  prepareRoom(from);
  if (room === 'obstgarten') {
    Object.assign(mower, {x:1340, direction:-1, started:null});
    for (const f of flowers) f.flattened = f.hit = -Infinity;
  }
  punchUntil = 0;
  flash = null;
  scene.hidden = true;
  menu.hidden = false;
  canvas.focus({preventScroll: true});
  previous = performance.now();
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
  if (e.target.tagName === 'BUTTON' && e.code === 'Space') return;
  if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','Space'].includes(e.code)) return;
  e.preventDefault();
  if (e.code === 'Space' && !e.repeat) punch();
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
  steer(e);
  if (interactAt(pointer.x,pointer.y)) { pointer=null; return; }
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

function punch() {
  const now = performance.now();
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
    return obj.hits!==maxHits && !(now-obj.flattened<3500) && distance(obj)<90;
  })
    .sort((a,b) => distance(a) - distance(b))[0];
  if (!target) return;
  flash = { x: player.x + player.face * 76, y: player.y - 47, until: now + 135 };
  target.hit = now;
  if (target === mower) {
    mower.started = now;
    speech = {text:'Oh nein. Genau wie im Traum!', x:flowers[mower.direction<0 ? 0 : 1].x,
      y:510, until:now+1950};
    gameAudio.hit(mower.sound);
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
    gameAudio.hit(burst ? 'burst' : target.sound);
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
function flower(f, now) {
  const elapsed = now - f.hit;
  const hit = elapsed < 600;
  ctx.save();
  ctx.translate(f.x, f.y);
  const age = now-f.flattened;
  if (age < 3950) {
    const rise = clamp((age-3500)/450,0,1);
    const height = 0.13+0.87*rise+Math.sin(rise*Math.PI)*0.28;
    ctx.scale(1.15-0.15*rise,height);
  }
  ctx.rotate(f.tilt * (0.12 + Math.sin(now/540)*0.065 + (hit ? Math.sin(elapsed/55)*(1-elapsed/600)*0.8 : 0)));
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-95); ctx.stroke();
  oval(-17,-18,11,26,'#85c855',-0.8);
  oval(17,-26,12,29,'#9bda57',0.7);
  ctx.translate(0,-103);
  for (let i=0;i<10;i++) {
    ctx.rotate(Math.PI/5);
    oval(0,-38,15,24,f.color);
  }
  oval(0,0,34,32,'#ffe341');
  for (const side of [-1,1]) {
    oval(side*12,-6,10,hit ? 2 : 10,'white',side*0.25);
    if (!hit) oval(side*12-f.tilt*4,-5,3,4,'#291729',0,false);
    oval(side*22,8,6,4,'#ff9870',0,false);
  }
  ctx.beginPath(); ctx.moveTo(-10,12); ctx.quadraticCurveTo(0,12-f.tilt*14,10,12); ctx.stroke();
  ctx.restore();
}
function sprite(index,x,y,size,face=1,anchor=0.5) {
  if (!cast.naturalWidth) return;
  ctx.save(); ctx.translate(x,y); ctx.scale(face,1);
  ctx.drawImage(cast,index%3*512,index>=3?512:0,512,512,-size*anchor,-size*0.93,size,size);
  ctx.restore();
}
const bin = props.find(obj => obj.sound === 'tin');
const mailbox = props.find(obj => obj.sound === 'mail');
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
  const shoe=new Path2D('M480 452 L495 431 Q501 424 505 433 Q507 440 492 461 L481 456 Z');
  ctx.save();
  ctx.fillStyle='#ffeca9'; ctx.fill(shoe);
  ctx.translate(485,451);
  ctx.rotate(0.33*(1+Math.sin(now/225)));
  ctx.translate(-485,-451);
  ctx.clip(shoe);
  ctx.drawImage(backdrop,0,0,1672,941);
  ctx.restore();
}

function street(now) {
  ctx.save();
  drawCat(now);
  drawBakerFoot(now);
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
  oval(1249,541,18,14,'#ffda45');
  ctx.font='900 17px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#321627';
  ctx.fillText('P1',1249,547);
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
  if (dx || dy) pointer = null;
  if (pointer) {
    dx = pointer.x-player.x; dy = pointer.y-player.y;
    if (Math.hypot(dx,dy)<10) {
      if (pointer.face) player.face=pointer.face;
      pointer=null; dx=dy=0;
    }
  }
  const stunned = now < player.stunnedUntil;
  const walking = (dx || dy) && now > punchUntil && !stunned;
  if (walking) {
    const step = dt*365/Math.hypot(dx,dy);
    if (Math.abs(dx)>0.1) player.face = Math.sign(dx);
    const x = clamp(player.x+dx*step,30,1642);
    const minY = room==='markt' && x<610 && player.y<540 ? 465 : 395;
    const y = clamp(player.y+dy*step,minY,922);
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
      sprite(pose,player.x+(stunned ? Math.sin(now/34)*5 : 0),player.y,size,player.face,pose===3 ? 0.32 : 0.46);
      if (stunned) {
        for(let i=0;i<3;i++) {
          const angle=now/140+i*2*Math.PI/3;
          sprite(5,player.x+Math.cos(angle)*42,player.y-size+Math.sin(angle)*9,42);
        }
      }
    } else if (actor === mayor) {
      const t = now-mayor.hit;
      const hop = t<420 ? 87*Math.sin(t*Math.PI/420) : 5*Math.abs(Math.sin(now/290));
      sprite(4,mayor.x,mayor.y+13-hop,147,mayor.speed<0?-1:1);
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
