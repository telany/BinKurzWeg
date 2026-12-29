const market = document.querySelector('#market');
const canvas = market.querySelector('canvas');
const ctx = canvas.getContext('2d');
const backdrop = new Image();
const cast = new Image();
backdrop.src = gameAsset('game/market.png');
cast.src = gameAsset('game/cast.png');
const keys = new Set();
const player = { x: 736, y: 792, face: 1 };
const mayor = { x: 856, y: 790, speed: 0 };
const flowers = [
  { x: 505, y: 886, color: '#ffa45e', tilt: -1 },
  { x: 1320, y: 864, color: '#fffdf5', tilt: 1 },
];
const props = [
  [290, 790, 'Finger weg vom Gemüse!'], [944, 561, 'Die Wurst hat Durst.'],
  [1275, 588, 'Gurr.'], [1440, 587, 'Heute keine Post.'],
  [1550, 665, 'Besetzt!'], [469, 465, 'Noch alle Brötchen im Schrank?'],
  [1544, 830, 'Ich bin eine Zimmerpflanze!'],
].map(([x, y, text]) => ({ x, y, text }));
let frame, previous, pointer, punchUntil = 0, flash, speech;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function openMarket() {
  cancelAnimationFrame(frame);
  keys.clear();
  pointer = null;
  market.hidden = location.hash !== '#wursthausen';
  document.querySelector('main').hidden = !market.hidden;
  if (market.hidden) return;
  scene.hidden = true;
  menu.hidden = false;
  canvas.focus({preventScroll: true});
  previous = performance.now();
  speech = { text: 'Der da ist der Bürgermeister!', x: 325, y: 540, until: previous + 5500 };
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
canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); steer(e); };
canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId)) steer(e); };
canvas.onpointercancel = () => { pointer = null; };

function punch() {
  const now = performance.now();
  if (punchUntil && now < punchUntil + 90) return;
  pointer = null;
  punchUntil = now + 165;
  const distance = obj => Math.hypot(obj.x - player.x - player.face * 65, obj.y - player.y);
  const target = [mayor, ...flowers, ...props].filter(obj => distance(obj) < 90)
    .sort((a,b) => distance(a) - distance(b))[0];
  if (!target) return;
  flash = { x: player.x + player.face * 76, y: player.y - 47, until: now + 135 };
  target.hit = now;
  if (target === mayor) {
    mayor.speed = player.face * 890;
    mayor.y = clamp(mayor.y + (mayor.y - player.y) * 0.6, 655, 905);
  }
  const text = target.text || (target === mayor ? 'Amtsbeleidigung!' : target.tilt < 0 ? 'Ich blüh gleich auf!' : 'Er liebt mich nicht.');
  speech = { text, x: target.x, y: target.y - 168, until: now + 1300 };
  try {
    gameAudio.hit();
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
function draw(now) {
  const dt = Math.min((now-previous)/1000,0.04);
  previous = now;
  const down = (a,b) => Number(keys.has(a)||keys.has(b));
  let dx = down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
  let dy = down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  if (dx || dy) pointer = null;
  if (pointer) {
    dx = pointer.x-player.x; dy = pointer.y-player.y;
    if (Math.hypot(dx,dy)<10) { pointer=null; dx=dy=0; }
  }
  const walking = (dx || dy) && now > punchUntil;
  if (walking) {
    const step = dt*365/Math.hypot(dx,dy);
    if (Math.abs(dx)>0.1) player.face = Math.sign(dx);
    const x = clamp(player.x+dx*step,360,1495);
    const y = clamp(player.y+dy*step,480,922);
    const floor = x => x<440 ? 850 : x<733 ? 480 : x<1170 ? 574 : x<1460 ? 602 : 690;
    if (player.y>=floor(x) || y>=floor(x)) player.x=x;
    player.y=Math.max(y,floor(player.x));
  }
  mayor.x += mayor.speed*dt;
  mayor.speed *= Math.exp(-3.3*dt);
  if (mayor.x<455 || mayor.x>1420) {
    mayor.speed *= -0.75;
    mayor.x = clamp(mayor.x,455,1420);
  }
  ctx.strokeStyle='#321627';
  if (backdrop.naturalWidth) ctx.drawImage(backdrop,0,0,1672,941);
  const actors = [...flowers,player,mayor].sort((a,b)=>a.y-b.y);
  for (const actor of actors) {
    oval(actor.x,actor.y,46,9,'#55253b44',0,false);
    if (actor === player) {
      const pose = now < punchUntil ? 3 : walking ? 1+Math.floor(now/125)%2 : 0;
      const size = 94+(player.y-480)*0.077;
      sprite(pose,player.x,player.y,size,player.face,pose===3 ? 0.32 : 0.46);
    } else if (actor === mayor) {
      const t = now-mayor.hit;
      const hop = t<420 ? 87*Math.sin(t*Math.PI/420) : 5*Math.abs(Math.sin(now/290));
      sprite(4,mayor.x,mayor.y+13-hop,147,mayor.speed<0?-1:1);
    } else flower(actor,now);
  }
  if (flash?.until>now) sprite(5,flash.x,flash.y+48,115);
  if (speech.until>now) {
    ctx.font='bold 30px system-ui';
    const width=ctx.measureText(speech.text).width+44;
    const x=clamp(speech.x, width/2+12,1660-width/2);
    ctx.lineWidth=4;
    ctx.beginPath(); ctx.roundRect(x-width/2,speech.y-64,width,62,28);
    ctx.fillStyle='#fffcf0'; ctx.fill(); ctx.stroke();
    ctx.fillStyle='#30162b'; ctx.textAlign='center';
    ctx.fillText(speech.text,x,speech.y-23);
  }
  frame=requestAnimationFrame(draw);
}
