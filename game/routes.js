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
const forestChat = document.querySelector('#forest-chat');
let chatTimeout, babyClip, babyTime = -Infinity;
function prepareRoom() {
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
  if (Math.hypot(x-spider.x,y-spider.y)<100) { babyTalk(); return true; }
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
// Twitch chat, 2025-04-30. Names and messages follow the archived log.
const chatColors = {
  olaf_montgomery_jr: '#89eee2',
  xsleepyhollow95x: '#ffacdc',
  nationdemon: '#ffcf80',
};
const forestLines = [
  ['Hank', 'olaf_montgomery_jr', 'Der Typ der am Strick baumelt und sich trotzdem noch beschwert muss einfach deutscher sein'],
  ['Hank', 'olaf_montgomery_jr', 'Hank, wahrscheinlich weil er da hankt'],
  ['Baum', 'olaf_montgomery_jr', 'Se-ast-ian.... Grandios.'],
  ['Baum', 'olaf_montgomery_jr', 'Linde de Mol'],
  ['Hank', 'olaf_montgomery_jr', 'Er trinkt bestimmt gern Hankel trocken'],
  ['Baum', 'xsleepyhollow95x', 'seastian macht gerade Astralprojektion :D'],
  ['Baum', 'olaf_montgomery_jr', 'Er kann bestimmt sehr gut Wurzeln berechnen'],
  ['Baum', 'olaf_montgomery_jr', 'Ge-scheit-ert?'],
  ['Baum', 'xsleepyhollow95x', 'Sozusagen ein Akt der Höflichkeit :D'],
  ['Baum', 'xsleepyhollow95x', 'oder ein Ast'],
  ['Hank', 'olaf_montgomery_jr', 'Das hat ihn jetzt gekr-hankt'],
  ['Hank', 'nationdemon', 'Hank hängt rum ...'],
  ['Hank', 'olaf_montgomery_jr', 'Vielleicht muss er gesp-hankt werden'],
  ['Hank', 'olaf_montgomery_jr', 'Vielleicht musst du ihm ein Gesch-hank machen'],
  ['Hank', 'nationdemon', 'tHank you very much'],
  ['Baum', 'olaf_montgomery_jr', 'Du kannst ihm das Harz von se-ast-ian geben'],
  ['Baum', 'olaf_montgomery_jr', 'Se-ast-ian lebt bestimmt von Harz vier'],
  ['Baum', 'nationdemon', 'Harzlichen Glückwunsch, da brauchste aber lange, bist Du Dir da was abgeZWEIGt hast. ..'],
];
const toggleChat = document.querySelector('#toggle-chat');
let pendingLines = [];
let chatEnabled = true;

function updateChat() {
  clearTimeout(chatTimeout);
  toggleChat.hidden = room !== 'wald';
  toggleChat.setAttribute('aria-pressed', String(chatEnabled));
  forestChat.hidden = toggleChat.hidden || !chatEnabled;
  if (!forestChat.hidden) chatTimeout = setTimeout(() => postChat(), 700);
}
toggleChat.onclick = () => {
  chatEnabled = !chatEnabled;
  updateChat();
  canvas.focus({preventScroll:true});
};

function postChat(topic) {
  clearTimeout(chatTimeout);
  if (!pendingLines.length) pendingLines = [...forestLines];
  const index = topic ? pendingLines.findIndex(line => line[0] === topic) : 0;
  // Manual requests can finish one thread before the other.
  if (index < 0) {
    pendingLines.push(...forestLines.filter(line => line[0] === topic));
    return postChat(topic);
  }
  const [[,name,text]] = pendingLines.splice(index,1);
  const message = document.createElement('div');
  const author = document.createElement('strong');
  author.style.color = chatColors[name];
  author.textContent = name + ': ';
  message.append(author,text);
  forestChat.append(message);
  const rise = message.offsetHeight + parseFloat(getComputedStyle(forestChat).rowGap);
  while (forestChat.childElementCount > 1 &&
         (forestChat.childElementCount > 5 || forestChat.firstElementChild.offsetTop < 0)) {
    forestChat.firstElementChild.remove();
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const row of forestChat.children) {
      row.animate([{ transform: 'translateY(' + rise + 'px)' }, { transform: 'none' }],
        {duration: 300, easing: 'ease-out'});
    }
  }
  chatTimeout = setTimeout(() => postChat(), 1650 + text.length*39 + Math.random()*800);
}

function talkToForest(x) {
  if (x>=760) { babyTalk(); return; }
  chatEnabled = true;
  updateChat();
  postChat(x<400 ? 'Hank' : 'Baum');
}

const spider = {x: 895, y: 430, scale: 0.45};
function drawSpider(now) {
  const age = now-babyTime;
  const bounce = Math.max(0,1-age/750);
  const hop = bounce ? bounce*Math.abs(Math.sin(age/105)) : 0;
  spider.x = 895+Math.sin(now/1230)*10*spider.scale;
  spider.y = 430+(Math.sin(now/760)*7-hop*46)*spider.scale;
  ctx.save();
  ctx.strokeStyle='#ddd'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(896,230); ctx.lineTo(spider.x,spider.y-42*spider.scale); ctx.stroke();
  ctx.translate(spider.x,spider.y);
  ctx.scale(spider.scale,spider.scale);
  ctx.rotate(Math.sin(now/1230)*0.065+hop*0.14);
  ctx.lineJoin='round';
  for(const side of [-1,1]) {
    for(let i=0;i<4;i++) {
      const tilt=Math.sin(now/420+i*1.7+side)*4+hop*18;
      const knee=side*(43+i*11);
      ctx.beginPath(); ctx.moveTo(side*27,22);
      ctx.quadraticCurveTo(side*41,18,knee,-12-i*13-tilt);
      ctx.quadraticCurveTo(knee+side*22,-17,knee+side*10,66-i*7+tilt);
      ctx.strokeStyle='#ddd9'; ctx.lineWidth=7-i*0.5; ctx.stroke();
      ctx.strokeStyle='#0b0a0e'; ctx.lineWidth=5-i*0.5; ctx.stroke();
    }
  }
  ctx.lineWidth=3;
  const fur=ctx.createRadialGradient(-12,-34,3,0,-12,64);
  fur.addColorStop(0,'#fff'); fur.addColorStop(0.54,'#aba8af'); fur.addColorStop(1,'#27252e');
  oval(0,-3,47,51,fur);
  // Soft tufts catch the moonlight above the eye.
  for (let i=-3;i<=3;i++) oval(i*9,-44+i*i,9,10,fur,i/6,false);
  const blink=Math.max(0,1-Math.abs(now%4760-3810)/105);
  ctx.translate(0,4);
  ctx.scale(1,1-blink*0.96);
  const pearl=ctx.createRadialGradient(-5,-6,16,0,0,43);
  pearl.addColorStop(0,'white'); pearl.addColorStop(0.72,'#f3f2ef'); pearl.addColorStop(1,'#86858c');
  oval(0,0,41,41,pearl);
  ctx.translate(clamp((player.x-spider.x)/31,-9,9),5-hop*5);
  const radius=23+4*bounce;
  oval(0,0,radius,radius,'#07060a',0,false);
  oval(-8,-10,7,6,'white',-0.5,false);
  oval(10,8,3.8,3.8,'white',0,false);
  oval(4,14,1.8,1.8,'#fff',0,false);
  ctx.restore();
}

// Paint soft ribbons once. Only their position and opacity change each frame.
function mistRibbon(phase) {
  const layer=document.createElement('canvas');
  layer.width=2100; layer.height=220;
  const g=layer.getContext('2d');
  for(let i=0;i<68;i++) {
    g.save();
    g.translate(i*32,110+22*Math.sin(i/4+phase)+12*Math.cos(i*1.6));
    g.rotate(Math.sin(i+phase)*0.09);
    g.scale(100+34*Math.cos(i),26+14*Math.sin(i*2+phase));
    const fade=g.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'rgba(230,232,238,0.22)');
    fade.addColorStop(1,'rgba(230,232,238,0)');
    g.fillStyle=fade;
    g.fillRect(-1,-1,2,2);
    g.restore();
  }
  return layer;
}
let mist;
function drawMist(now) {
  mist ??= [mistRibbon(0),mistRibbon(3)];
  ctx.save();
  ctx.globalAlpha=0.36+Math.sin(now/5100)*0.08;
  ctx.drawImage(mist[0],-210+145*Math.sin(now/9700),300+7*Math.sin(now/4500));
  ctx.globalAlpha=0.29+Math.cos(now/6300)*0.06;
  ctx.drawImage(mist[1],-210-155*Math.sin(now/12000),450+10*Math.cos(now/5300));
  ctx.restore();
}

function drawRoom(now,walking) {
  const bg=picture(rooms[room].art);
  if (!bg.naturalWidth) { ctx.clearRect(0,0,1672,941); return; }
  ctx.drawImage(bg,0,0,1672,941);
  const pose=walking ? [0,1,0,2][Math.floor(now/115)%4] : 0;
  const {x,y,face}=player;
  if (room==='wald') {
    drawMist(now);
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
  } else {
    oval(x,y,46,9,'#55253b44',0,false);
    sprite(now<punchUntil?3:pose,x,y,100+(y-480)*0.08,face,now<punchUntil?0.32:0.46);
  }
  drawExits();
}
