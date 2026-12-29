// Coordinates are in the 1672 × 941 scene. Spawns sit outside the return trigger.
const rooms = {
  wursthausen: {
    name: 'Wursthausen', start: [736,792,1],
    entries: { lieferhof:[1120,451,-1], gasse:[1480,724,-1], obstgarten:[395,496,1] },
    exits: [
      {x:1120,y:397,arrow:'↑',to:'lieferhof',reached:(x,y)=>x>1055 && x<1180 && y<415},
      {x:1620,y:719,arrow:'→',to:'gasse',reached:(x,y)=>x>1610 && y>=685 && y<780},
      {x:352,y:494,arrow:'←',to:'obstgarten',reached:(x,y)=>x<=315 && y<=529},
    ],
  },
  lieferhof: {
    name:'Lieferhof', art:'yard', start:[830,815,-1], entries:{},
    exits:[{x:830,y:898,arrow:'↓',to:'wursthausen',reached:(x,y)=>y>897}],
  },
  gasse: {
    name:'Sockengasse', art:'lane', start:[165,705,1], entries:{},
    exits:[{x:52,y:713,arrow:'←',to:'wursthausen',reached:x=>x<60}],
  },
  obstgarten: {
    name:'Obstgarten', art:'orchard', start:[1500,710,-1], entries:{wald:[165,710,1]},
    exits:[
      {x:1620,y:710,arrow:'→',to:'wursthausen',reached:x=>x>1610},
      {x:52,y:710,arrow:'←',to:'wald',reached:x=>x<60},
    ],
  },
  wald: {
    name:'Hanks Wald', art:'forest', start:[1080,818,-1], entries:{},
    exits:[{x:1610,y:706,arrow:'→',to:'obstgarten',reached:x=>x>1595}],
  },
};
let room = '';
const pictures = new Map();
function picture(name) {
  if (!pictures.has(name)) {
    const image = new Image();
    image.src = gameAsset('game/' + name + '.png');
    pictures.set(name,image);
  }
  return pictures.get(name);
}
let dialogue, babyClip, babyTime = -Infinity;
function prepareRoom() {
  dialogue = null;
  babyClip?.pause();
  const forest = room === 'wald';
  if (rooms[room].art) picture(rooms[room].art);
  if (forest) picture('tanya');
  market.setAttribute('aria-label',rooms[room].name);
  const action = forest ? 'Ansprechen' : 'Schlagen';
  document.querySelector('#punch').textContent = action + ' · Leertaste';
  canvas.setAttribute('aria-label',rooms[room].name + '. Pfeile oder WASD zum Laufen. Leertaste zum ' + action);
  canvas.animate([{opacity:0},{opacity:1}],{duration:280});
}

function accessible(x,y) {
  if (room==='wald') return y>=Math.max(655,789-x*0.082) && y<=890 && x>=135;
  if (room!=='wursthausen') return y>=(room==='obstgarten'?465:525);
  if (x<610) return y>=850 || (y>=435 && y<=529);
  if (x<733) return y>=439;
  if (x<1170) return y>=574 || (y>=435 && y<=485) || (x>1055 && y<=465);
  if (x<1460) return y>=602;
  return y>=690 && (x<1495 || y<780);
}

function drawForeground() {
  if (!backdrop.naturalWidth || player.y>530) return;
  // Repaint just the parts of the original illustration in front of Tanya.
  ctx.save();
  const mask = new Path2D(
    'M750 548 L757 494 Q762 470 881 457 L884 438 L907 430 L927 402 ' +
    'L905 368 L942 339 L917 297 L937 277 Q1012 288 993 366 L974 432 ' +
    'L996 447 L998 461 Q1110 462 1140 487 L1147 542 L1070 563 L855 565 Z ' +
    'M0 394 L302 389 Q372 423 350 460 L341 479 L341 530 L0 531 Z');
  ctx.clip(mask);
  ctx.drawImage(backdrop,0,0,1672,941);
  ctx.restore();
}

function drawExits() {
  ctx.save();
  ctx.textAlign='center';
  ctx.lineWidth=3;
  for (const exit of rooms[room].exits) {
    const {x,y,arrow,to}=exit;
    const near=Math.hypot(x-player.x,y-player.y)<205;
    ctx.strokeStyle='#191620';
    oval(x,y,28,25,room==='wald'?'#ddd':'#ffe6a1');
    ctx.fillStyle='#191620';
    ctx.font='bold 34px system-ui';
    ctx.fillText(arrow,x,y+10);
    if (near) {
      ctx.font='bold 23px system-ui';
      ctx.lineWidth=6;
      ctx.fillStyle='white';
      const label=rooms[to].name;
      const tx=clamp(x,110,1560);
      ctx.strokeText(label,tx,y-38);
      ctx.fillText(label,tx,y-38);
    }
  }
  ctx.restore();
}

function interactAt(x,y) {
  const exit=rooms[room].exits.find(e=>Math.hypot(x-e.x,y-e.y)<48);
  if (exit) { location.hash=exit.to; return true; }
  if (room!=='wald') return false;
  if (Math.hypot(x-840,y-568)<86) { babyTalk(); return true; }
  if ((x>190 && x<345 && y>170 && y<580) ||
      (x>440 && x<765 && y>200 && y<620)) {
    talkToForest(x);
    return true;
  }
  return false;
}

function babyTalk() {
  babyTime=performance.now();
  const name=Math.random()<0.5?'dada':'gugu';
  babyClip?.pause();
  if (!effects.has(name)) effects.set(name,effect(name));
  babyClip=effects.get(name);
  audioContext?.resume();
  babyClip.currentTime=0;
  babyClip.play().catch(console.warn);
}
function talkToForest(x) {
  if (x>=760) { babyTalk(); return; }
  const hank=x<400;
  dialogue={ x:hank?320:640, text:hank?'Hank: „Ich warte, bis der Baum einschläft.“':'„Ich höre dich, Hank.“',
    until:performance.now()+3200 };
}

function drawSpider(now) {
  const bounce=Math.max(0,1-(now-babyTime)/600);
  const y=568+Math.sin(now/620)*7-bounce*Math.abs(Math.sin(now/65))*34;
  ctx.save();
  ctx.translate(840,y);
  ctx.strokeStyle='#ccc'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(0,-y+195); ctx.lineTo(0,-25); ctx.stroke();
  ctx.lineWidth=4;
  ctx.strokeStyle='#100f13';
  for(const side of [-1,1]) {
    for(let i=0;i<4;i++) {
      ctx.beginPath(); ctx.moveTo(side*19,12);
      ctx.lineTo(side*(34+i*9),-8-i*8);
      ctx.lineTo(side*(46+i*10),32-i*4+Math.sin(now/110+i)*5);
      ctx.strokeStyle='#e2dedd'; ctx.lineWidth=7; ctx.stroke();
      ctx.strokeStyle='#100f13'; ctx.lineWidth=4; ctx.stroke();
    }
  }
  oval(0,0,35,34,'#5b5860');
  oval(0,2,29,28,'#faf9ef');
  oval(clamp((player.x-840)/60,-8,8),5,16+bounce*5,17+bounce*5,'#18161d');
  oval(-2,-4,6,6,'white',0,false);
  oval(8,10,3,3,'white',0,false);
  ctx.restore();
}

function drawRoom(now,walking) {
  const bg=picture(rooms[room].art);
  if (!bg.naturalWidth) { ctx.clearRect(0,0,1672,941); return; }
  ctx.drawImage(bg,0,0,1672,941);
  const pose=walking ? [0,1,0,2][Math.floor(now/115)%4] : 0;
  const {x,y,face}=player;
  if (room==='wald') {
    for(let i=0;i<38;i++) {
      const light=0.36+Math.sin(now/700+i)*0.28;
      oval((i*347+now/65)%1672,360+i*13+Math.sin(now/1200+i)*16,2,2,'rgba(255,255,255,'+light+')',0,false);
    }
    drawSpider(now);
    const sheet=picture('tanya');
    const size=260+(y-780)*0.41;
    oval(x,y,58,10,'#14121b66',0,false);
    ctx.save(); ctx.translate(x,y); ctx.scale(-face,1);
    if (sheet.naturalWidth) ctx.drawImage(sheet,pose*724,0,724,724,-size*0.45,-size*0.974,size,size);
    ctx.restore();
    if (dialogue?.until>now) {
      ctx.font='bold 29px Georgia'; ctx.textAlign='center'; ctx.lineWidth=7;
      ctx.strokeStyle='black'; ctx.fillStyle='white';
      const tx=Math.max(370,dialogue.x);
      ctx.strokeText(dialogue.text,tx,140); ctx.fillText(dialogue.text,tx,140);
    }
  } else {
    oval(x,y,46,9,'#55253b44',0,false);
    sprite(now<punchUntil?3:pose,x,y,100+(y-480)*0.08,face,now<punchUntil?0.32:0.46);
  }
  drawExits();
}
