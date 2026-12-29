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
    name:'Sockengasse', art:'lane', start:[165,705,1], entries:{ausbruch:[1490,705,-1]},
    exits:[
      {x:52,y:713,arrow:'←',to:'wursthausen',reached:x=>x<60},
      {x:1620,y:705,arrow:'→',to:'ausbruch',reached:x=>x>1610},
    ],
  },
  ausbruch: {
    name:'Tanya und Lany brechen aus', art:'courtyard', start:[925,825,-1], entries:{},
    exits:[{x:54,y:810,arrow:'←',to:'gasse',reached:x=>x<60}],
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
  if (room==='ausbruch') {
    picture('duo');
    washStarted=null;
    hasKey=false;
  }
  market.setAttribute('aria-label',rooms[room].name);
  const action = room==='ausbruch' ? 'Untersuchen' : forest ? 'Glubschi' : 'Schlagen';
  document.querySelector('#punch').textContent = action + ' · Leertaste';
  canvas.setAttribute('aria-label',rooms[room].name + '. Pfeile oder WASD zum Laufen. Leertaste zum ' + action);
  canvas.animate([{opacity:0},{opacity:1}],{duration:280});
}

function accessible(x,y) {
  if (room==='ausbruch') return y>=755 && x<1575;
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
      const edge=ctx.measureText(label).width/2+12;
      const tx=clamp(x,edge,1672-edge);
      const ty = y - (room==='obstgarten' ? 200 : 38);
      ctx.strokeText(label,tx,ty);
      ctx.fillText(label,tx,ty);
    }
  }
  ctx.restore();
}

function interactAt(x,y) {
  const exit=rooms[room].exits.find(e=>Math.hypot(x-e.x,y-e.y)<48);
  if (exit) { location.hash=exit.to; return true; }
  if (room==='ausbruch') return courtyardAction(x,y);
  if (room!=='wald') return false;
  if (Math.hypot(x-spider.x,y-spider.y)<100) { babyTalk(); return true; }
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
  ['olaf_montgomery_jr', 'Der Typ der am Strick baumelt und sich trotzdem noch beschwert muss einfach deutscher sein'],
  ['olaf_montgomery_jr', 'Hank, wahrscheinlich weil er da hankt'],
  ['olaf_montgomery_jr', 'Se-ast-ian.... Grandios.'],
  ['olaf_montgomery_jr', 'Linde de Mol'],
  ['olaf_montgomery_jr', 'Er trinkt bestimmt gern Hankel trocken'],
  ['xsleepyhollow95x', 'seastian macht gerade Astralprojektion :D'],
  ['olaf_montgomery_jr', 'Er kann bestimmt sehr gut Wurzeln berechnen'],
  ['olaf_montgomery_jr', 'Ge-scheit-ert?'],
  ['xsleepyhollow95x', 'Sozusagen ein Akt der Höflichkeit :D'],
  ['xsleepyhollow95x', 'oder ein Ast'],
  ['olaf_montgomery_jr', 'Das hat ihn jetzt gekr-hankt'],
  ['nationdemon', 'Hank hängt rum ...'],
  ['olaf_montgomery_jr', 'Vielleicht muss er gesp-hankt werden'],
  ['olaf_montgomery_jr', 'Vielleicht musst du ihm ein Gesch-hank machen'],
  ['nationdemon', 'tHank you very much'],
  ['olaf_montgomery_jr', 'Du kannst ihm das Harz von se-ast-ian geben'],
  ['olaf_montgomery_jr', 'Se-ast-ian lebt bestimmt von Harz vier'],
  ['nationdemon', 'Harzlichen Glückwunsch, da brauchste aber lange, bist Du Dir da was abgeZWEIGt hast. ..'],
];
const toggleChat = document.querySelector('#toggle-chat');
let nextChatLine = 0;
let chatEnabled = true;

function updateChat() {
  clearTimeout(chatTimeout);
  toggleChat.hidden = room !== 'wald';
  toggleChat.setAttribute('aria-pressed', String(chatEnabled));
  forestChat.hidden = toggleChat.hidden || !chatEnabled;
  if (!forestChat.hidden) chatTimeout = setTimeout(postChat, 700);
}
toggleChat.onclick = () => {
  chatEnabled = !chatEnabled;
  updateChat();
  canvas.focus({preventScroll:true});
};

function postChat() {
  const [name,text] = forestLines[nextChatLine];
  nextChatLine = (nextChatLine + 1) % forestLines.length;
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
  chatTimeout = setTimeout(postChat, 1650 + text.length*39 + Math.random()*800);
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

function advanceMower(now) {
  if (mower.started === null) return;
  const t = clamp((now-mower.started)/2700,0,1);
  const travel = (1-Math.cos(t*Math.PI))/2;
  const previousX = mower.x;
  mower.x = 275 + 1065*(mower.direction===1 ? travel : 1-travel);
  for (const f of flowers) {
    // Test the whole swept edge, including frames skipped in a background tab.
    const contact = f.x-mower.direction*60;
    if ((previousX-contact)*mower.direction<0 && (mower.x-contact)*mower.direction>=0) {
      f.flattened = f.hit = now;
      f.spray = mower.direction;
      gameAudio.hit('flower');
    }
  }
  if (t===1) {
    mower.started=null;
    mower.direction*=-1;
  }
}

function drawMower(now) {
  const running=mower.started!==null;
  ctx.save();
  ctx.translate(mower.x,mower.y);
  ctx.scale(mower.direction,1);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  ctx.strokeStyle='#281628';
  oval(0,0,107,13,'#44520d55',0,false);
  const handle = new Path2D('M-51 -33 L-143 -163 L-179 -163 M-28 -49 L-112 -163 L-143 -163');
  ctx.lineWidth=11; ctx.stroke(handle);
  ctx.lineWidth=5; ctx.strokeStyle='#d2d7d0'; ctx.stroke(handle);
  ctx.strokeStyle='#281628';
  ctx.lineWidth=14; ctx.stroke(new Path2D('M-178 -163 L-117 -163'));
  ctx.lineWidth=4;
  function casing(x,y,w,h,r,color) {
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r);
    ctx.fillStyle=color; ctx.fill(); ctx.stroke();
  }
  casing(-135,-77,95,59,12,'#484052');
  ctx.stroke(new Path2D('M-118 -66 L-118 -32 M-104 -66 L-104 -32 M-90 -66 L-90 -32'));
  ctx.save();
  if (running) ctx.translate(0,Math.sin(now/17)*2.5);
  casing(-53,-95,107,60,15,'#353141');
  casing(-32,-114,39,18,6,'#312636');
  casing(-58,-104,119,38,14,'#f34436');
  casing(-10,-94,56,18,6,'#ffe395');
  ctx.stroke(new Path2D('M4 -89 L4 -82 M18 -89 L18 -82 M32 -89 L32 -82'));
  ctx.restore();
  casing(-91,-57,186,41,17,'#e63731');
  casing(-95,-31,195,14,6,'#a92533');
  for (const x of [-65,65]) {
    ctx.save(); ctx.translate(x,-25); ctx.rotate(mower.x*mower.direction/25);
    oval(0,0,26,26,'#353042');
    oval(0,0,17,17,'#fff0c1');
    ctx.stroke(new Path2D('M0 -16 V16 M-16 0 H16'));
    oval(0,0,6,6,'#ef5945');
    ctx.restore();
  }
  if (running) {
    for (let i=0;i<13;i++) {
      const t=(now/380+i/13)%1;
      oval(-95-t*(55+i*5),-15-180*t*(1-t),3,9,'#689c38',i+t*5,false);
    }
  }
  ctx.restore();
}

function drawOrchard(now,pose) {
  advanceMower(now);
  ctx.strokeStyle='#321627';
  const drawPlayer=()=>{
    const {x,y,face}=player;
    oval(x,y,46,9,'#55253b44',0,false);
    sprite(now<punchUntil?3:pose,x,y,100+(y-480)*0.08,face,now<punchUntil?0.32:0.46);
  };
  if (player.y<mower.y) drawPlayer();
  for (const f of flowers) {
    oval(f.x,f.y,38,8,'#44520d55',0,false);
    flower(f,now);
    const t=(now-f.flattened)/850;
    if (t<1) {
      ctx.lineWidth=2;
      for (let i=0;i<9;i++) {
        oval(f.x+(i-4)*t*32-f.spray*30*t, f.y-12-(500+i*40)*t*(1-t),
          6,12,f.color,i+8*t);
      }
    }
  }
  drawMower(now);
  if (player.y>=mower.y) drawPlayer();
  drawHitFeedback(now);
}

let washStarted=null, hasKey=false;

function courtyardSay(text) {
  speech={text,x:836,y:126,until:performance.now()+3600};
}

function courtyardAction(x=player.x,y=500) {
  if (arguments.length && y>player.y-410 && y<player.y && Math.abs(x-player.x)<83) {
    courtyardSay(hasKey ? 'Lany: Probier den Schlüssel. Ich bleib hier unterm Arm.'
      : 'Lany: Die Socke in der Maschine klingt verdächtig metallisch.');
  } else if (x<405 && y>365 && y<730) {
    if (washStarted===null) washStarted=performance.now();
    courtyardSay(hasKey ? 'Tanya: Den Schlüssel hab ich. Die Socke darf bleiben.'
      : 'Tanya: Seit wann klappern Socken?');
  } else if (x>1130 && y>275 && y<695) {
    if (hasKey) location.hash='lieferhof';
    else courtyardSay('Lany: Abgeschlossen. Hast du schon die Wäsche durchsucht?');
  } else if (y>150 && y<330 && x>185 && x<610) {
    courtyardSay('Tanya: Eine Ringelsocke. Wo ist denn die zweite?');
  } else if (y>350 && y<630) {
    courtyardSay(hasKey ? 'Lany: Mit dem Schlüssel kommen wir rechts raus.'
      : x<780 ? 'Tanya: OLF war zehnmal hier. Wie kam der wieder raus?'
      : 'Lany: Du wolltest hier unbedingt rein. Jetzt such in der Maschine!');
  } else return false;
  pointer=null;
  return true;
}

function drawCourtyard(now,pose,bg) {
  const {x,y,face}=player;
  const t=(now-washStarted)/1850;
  if (washStarted!==null && t<1) {
    ctx.save();
    ctx.translate(267,546);
    ctx.beginPath(); ctx.arc(0,0,74,0,2*Math.PI); ctx.clip();
    ctx.rotate(6*Math.PI*t*t*(3-2*t));
    ctx.drawImage(bg,-267,-546,1672,941);
    ctx.restore();
  } else if (washStarted!==null) {
    if (!hasKey) {
      hasKey=true;
      courtyardSay('Tanya: Ein Schlüssel! Der ist ja eingelaufen.');
    }
    ctx.save();
    ctx.translate(268,535+5*Math.sin(now/280));
    ctx.rotate(-0.65);
    for (const [color,width] of [['#281934',18],['#ffdc62',10]]) {
      ctx.strokeStyle=color; ctx.lineWidth=width; ctx.lineCap='round';
      ctx.beginPath(); ctx.arc(-29,0,17,0,2*Math.PI);
      ctx.moveTo(-12,0); ctx.lineTo(42,0); ctx.lineTo(42,14);
      ctx.moveTo(24,0); ctx.lineTo(24,11); ctx.stroke();
    }
    ctx.restore();
  }
  const sheet=picture('duo');
  const scale=(385+(y-755)*0.45)/955;
  const [left,center,right]=[[0,265,470],[470,727,1000],[1000,1260,1536]][pose];
  oval(x,y,83,12,'#20173265',0,false);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(-face*scale,scale);
  if (sheet.naturalWidth) ctx.drawImage(sheet,left,0,right-left,1024,left-center,-995,right-left,1024);
  ctx.restore();
  ctx.strokeStyle='#281934';
  drawHitFeedback(now);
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
  } else if (room==='ausbruch') {
    drawCourtyard(now,pose,bg);
  } else if (room==='obstgarten') {
    drawOrchard(now,pose);
  } else {
    oval(x,y,46,9,'#55253b44',0,false);
    sprite(now<punchUntil?3:pose,x,y,100+(y-480)*0.08,face,now<punchUntil?0.32:0.46);
  }
  drawExits();
}
