// Coordinates are in the 1672 × 941 scene. Spawns sit outside the return trigger.
const rooms = {
  recore: {
    name:'Far Eden', art:'recore.webp', start:[550,789,1], entries:{},
    exits:[{x:60,y:790,arrow:'←',to:'kruste',reached:(x,y)=>x<95 && y>735}],
  },
  markt: {
    name: 'Markt', start: [736,792,1],
    entries: { wurst:[1390,655,-1], rathaus:[849,470,-1], lieferhof:[1120,451,-1], gasse:[1480,724,-1], obstgarten:[395,496,1], kruste:[384,470,1] },
    exits: [
      {x:849,y:350,arrow:'↑',to:'rathaus',reached:(x,y)=>x>810 && x<888 && y<439 && inventory.has('townKey')},
      {x:1436,y:348,arrow:'↑',to:'wurst',reached:(x,y)=>x>1378 && x<1459 && y<606},
      {x:375,y:367,arrow:'↑',to:'kruste',reached:(x,y)=>x>355 && x<399 && y<439},
      {x:1120,y:268,arrow:'↑',to:'lieferhof',reached:(x,y)=>x>1055 && x<1180 && y<415},
      {x:1620,y:719,arrow:'→',to:'gasse',reached:(x,y)=>x>1610 && y>=685 && y<780},
      {x:352,y:494,arrow:'←',to:'obstgarten',reached:(x,y)=>x<=315 && y<=529},
    ],
  },
  rathaus: {
    name:'Rathaus', art:'rathaus', start:[286,740,1], entries:{},
    exits:[{x:190,y:505,arrow:'←',to:'markt',reached:(x,y)=>x<246 && y<699}],
  },
  wurst: {
    name:'Wurst & Durst', art:'wurst', start:[249,827,1], entries:{},
    exits:[{x:87,y:567,arrow:'←',to:'markt',reached:x=>x<66}],
  },
  kruste: {
    name:'Zur Kruste', art:'kruste', start:[225,808,1], entries:{},
    exits:[{x:95,y:590,arrow:'←',to:'markt',reached:x=>x<66}],
  },
  lieferhof: {
    name:'Lieferhof', art:'hof', start:[830,815,-1], entries:{box:[1370,690,-1]},
    exits:[
      {x:830,y:898,arrow:'↓',to:'markt',reached:(x,y)=>y>897},
      {x:1330,y:526,arrow:'↑',to:'box',label:'Box',
        reached:(x,y)=>x>1230 && x<1430 && y<550},
    ],
  },
  gasse: {
    name:'Gasse', art:'lane', start:[165,705,1], entries:{einbruch:[1490,705,-1],wohnzimmer:[468,607,1]},
    exits:[
      {x:469,y:353,arrow:'↑',to:'wohnzimmer',reached:(x,y)=>x>432 && x<505 && y<537},
      {x:52,y:713,arrow:'←',to:'markt',reached:x=>x<60},
      {x:1620,y:705,arrow:'→',to:'einbruch',reached:x=>x>1610},
    ],
  },
  wohnzimmer: {
    name:'Wohnzimmer', art:'stube', start:[168,680,1], entries:{kamin:[942,691,-1]},
    exits:[{x:129,y:409,arrow:'←',to:'gasse',reached:(x,y)=>x<200 && y<609}],
  },
  einbruch: {
    name:'Waschhof', art:'courtyard', start:[925,825,-1], entries:{eingang:[1130,815,1]},
    exits:[{x:54,y:810,arrow:'←',to:'gasse',reached:x=>x<60}],
  },
  empfang: {
    name:'Empfang', art:'empfang.webp', start:[259,827,1], entries:{treppenhaus:[1530,829,-1]},
    exits:[
      {x:64,y:821,arrow:'←',to:'eingang',label:'Fenster',reached:x=>x<60},
      {x:1610,y:821,arrow:'→',to:'treppenhaus',label:'Flur',reached:x=>x>1615},
    ],
  },
  eingang: {
    name:'Eingang', art:'grounds', start:[556,851,1], entries:{gartenweg:[1221,847,-1]},
    exits:[
      {x:54,y:810,arrow:'←',to:'einbruch',reached:x=>x<60},
      {x:1610,y:838,arrow:'→',to:'gartenweg',label:'Gartenweg',blocked:blockedGarden,reached:()=>false},
    ],
  },
  obstgarten: {
    name:'Obstgarten', art:'orchard', start:[1500,710,-1], entries:{wald:[165,710,1]},
    exits:[
      {x:1620,y:710,arrow:'→',to:'markt',reached:x=>x>1610},
      {x:52,y:710,arrow:'←',to:'wald',reached:x=>x<60},
    ],
  },
  provence: {
    name:'Unternehmen Ackergold', art:'provence', start:[480,787,1], entries:{}, exits:[],
  },
  hafen: {
    name:'2042 – Sturmflut', art:'hafen', start:[0,0,1], entries:{}, exits:[],
  },
  kirchplatz: {
    name:'In der Provence – Kirchplatz', art:'platz', start:[480,787,1], entries:{}, exits:[],
  },
  box: {
    name:'Box', art:'pit', start:[0,0,1], entries:{}, exits:[],
  },
  traum: {
    name:'Seastians Traum', art:'dream', start:[375,566,1], entries:{},
    exits:[{x:185,y:410,arrow:'←',to:'wald',reached:x=>x<=180}],
  },
  wald: {
    name:'Hanks Wald', art:'forest', start:[1080,818,-1], entries:{traum:[760,786,1]},
    exits:[{x:1610,y:706,arrow:'→',to:'obstgarten',reached:x=>x>1595}],
  },
};
let room = '';
const pictures = new Map();
function picture(name) {
  if (!pictures.has(name)) {
    const image = new Image();
    image.src = gameAsset('game/' + (name.endsWith('.webp') ? name : name + '.png'));
    pictures.set(name,image);
  }
  return pictures.get(name);
}
const forestChat = document.querySelector('#forest-chat');
let chatTimeout, babyClip, babyTime = -Infinity;
function canPunch() {
  return ['markt','rathaus','kruste','wurst','gasse','wohnzimmer','lieferhof','obstgarten'].includes(room);
}

function prepareRoom(from) {
  if(from==='telefon')effects.get('droggelbecher')?.pause();
  if(room==='telefon')getClip('droggelbecher','voice');
  anstalt.prepareFlush(from);
  if(from==='badflur'){
    effects.get('drip-1')?.pause();
    effects.get('drip-2')?.pause();
  }
  if(room==='badflur'){
    getClip('drip-1');
    getClip('drip-2');
  }
  if (room==='recore') eden.enter();
  babyClip?.pause();
  const forest = room === 'wald';
  // Leave the previous full-size illustration to the browser's image cache.
  if (anstalt.has(from) && room!==from) pictures.delete(rooms[from].art);
  if (rooms[room].art) picture(rooms[room].art);
  if (forest || room==='traum') picture('tanya');
  if (room==='gasse') for (const bin of laneBins) bin.hit=-Infinity;
  if(from==='gummizelle'&&room!==from)pictures.delete(cellVisit.art);
  if(anstalt.has(room))roomDoors.prepare(room);
  if(room==='gummizelle')cellVisit.enter();
  if(room==='zimmer1')roommates.enter();
  const escapeRoom=chapters.ednaRoom(room);
  landingStart=room==='empfang' && from==='eingang' ? null : -Infinity;
  if (escapeRoom) picture('tanya-telany');
  if (room==='einbruch') {
    washStarted=null;
    keyVisible=false;
  }
  if (room==='eingang') {
    getClip('datsch');
    kickSoundPending=false;
    kickStart=-Infinity;
    brickFlight=null;
    groundsTopic='';
    if (from==='empfang') {
      if (leftByFrontDoor) Object.assign(player,{x:836,y:681});
      else if (brokenPane()) player.x=brokenPane().x;
    }
  }
  leftByFrontDoor=false;
  market.setAttribute('aria-label',rooms[room].name);
  const action = room==='recore' ? 'Mack rufen' : room==='traum' ? 'Licht berühren' : escapeRoom ? 'Untersuchen' : forest ? 'Glubschi' : 'Schlagen';
  const actionButton=document.querySelector('#punch');
  actionButton.hidden=canPunch();
  actionButton.textContent = action + ' · Leertaste';
  canvas.setAttribute('aria-label',rooms[room].name + '. Pfeile oder WASD zum Laufen. ' +
    (canPunch() ? 'Doppelklick oder Leertaste zum Schlagen' : 'Leertaste zum ' + action));
  const help=document.querySelector('.controls span');
  help.removeAttribute('title');
  help.innerHTML='<kbd>WASD</kbd> / Pfeile · Zum Laufen ziehen' +
    (canPunch() ? ' · Doppelklick oder <kbd>Leertaste</kbd> zum Schlagen' : room==='einbruch' ? ' · <kbd>E</kbd> zum Untersuchen' : '');
  if (room==='eingang' && brokenPane()) showWindowHint();
  if (room==='empfang') help.insertAdjacentHTML('beforeend',' · <kbd>E</kbd> an Fenster oder Haustür · Rechts zum Flur');
  if (room==='gummizelle') help.insertAdjacentHTML('beforeend',' · Edna oder Harvey anklicken · Weiter mit Klick oder <kbd>E</kbd> · Zum Abbrechen loslaufen');
  else if (room==='zimmer1') help.insertAdjacentHTML('beforeend',' · Shy, Suka oder Wecker anklicken · <kbd>E</kbd> in der Nähe');
  else if (anstalt.has(room)) help.insertAdjacentHTML('beforeend',' · Ziel anklicken oder <kbd>E</kbd> am Durchgang');
  if (room==='traum') {
    help.textContent='A/D laufen · H Herzlicht · S gleiten · Leertaste 2× springen · Shift Lichtsprung · F Lichtwelle · M reisen';
    canvas.setAttribute('aria-label','Glühwürmchensee. '+help.textContent+'. E für das Licht oder links am Baum zurück zu Hank.');
    dream.enter();
  }
  if (forest) help.textContent='H · Mit Hank reden';
  if(room==='kamin'){
    for(const art of ['stube','teetisch','lesesessel','moebel'])picture(art);
  }
  if(room==='gasse'){picture('stube');streetCrew.prepare();}
  if(room==='wohnzimmer'){sootAt=-Infinity;livingRoom.prepare(from);}
  if(room==='gasse'||room==='wohnzimmer')help.insertAdjacentHTML('beforeend',' · <kbd>E</kbd> an der Haustür');
  if(room==='lieferhof')snackVan.reset();
  roadTrip.prepare();
  storm.prepare();
  motorsport.prepare();
  if (room==='kruste' || room==='wurst' || room==='markt' || room==='rathaus') {
    help.insertAdjacentHTML('beforeend',' · <kbd>E</kbd> an der Tür');
    if (from && [room,from].some(id=>id==='kruste'||id==='wurst')) ringDoorBell();
  }
  canvas.animate([{opacity:0},{opacity:1}],{duration:280});
}

function accessible(x,y) {
  if (room==='recore') return x>=75 && x<=1570 && y>=eden.floor(x) && y<=900;
  if(room==='gasse')return streetCrew.accessible(x,y);
  if(room==='wohnzimmer')return livingRoom.accessible(x,y);
  if(room==='lieferhof')return y>=(x>470&&x<1195?625:525);
  if (room==='rathaus') return y>=(x<280?660:696);
  if (room==='wurst') return y>=769;
  if (room==='kruste') return y>=(x<210?763:x>1300?752:726);
  if (room==='eingang') return x<=sheepLimit && y>=Math.min(792,660+Math.max(0,Math.abs(x-836)-230)*0.35);
  if (crawlPose.active(room)) return y===crawlPose.floor;
  if (anstalt.has(room)) return y>=790;
  if (room==='empfang') return y>=(x>318 && x<1080?800:765);
  if (room==='einbruch') return y>=755 && x<1575;
  if (room==='wald') return y>=Math.max(655,789-x*0.082) && y<=890 && x>=135;
  if (room!=='markt') return y>=(room==='obstgarten'?465:525);
  if (x<733) {
    // Keep the passage behind the crates open. The vendor and basket project farther out.
    if (y<=529) return y>=435;
    if (y<635) return x>=365;
    if (y<744) return x>=442;
    if (Number.isFinite(basket.hit)) return y>=850 || x>=405;
    return y>=850 || x>=530-Math.max(0,775-y)*0.8;
  }
  if (x<1170) return y>=574 || (y>=435 && y<=485) || (x>1055 && y<=465);
  if (x<1460) return y>=602;
  return y>=690 && (x<1495 || y<780);
}

function drawForeground() {
  if (!backdrop.naturalWidth || player.y>530) return;
  // Repaint just the parts of the original illustration in front of Tanya.
  ctx.save();
  const mask = new Path2D(
    // Basin, pedestal, sausage and water jet share one outer silhouette.
    'M750 548 L757 506 Q740 481 880 463 Q870 444 899 445 L933 443 L935 430 ' +
    'L920 426 Q920 449 903 441 Q897 435 904 429 Q887 431 897 417 L913 414 ' +
    'Q908 396 930 379 Q883 357 944 343 L933 317 Q926 305 936 299 ' +
    'Q916 294 929 284 L938 286 Q951 268 954 291 Q995 294 1003 344 ' +
    'Q1055 352 1014 376 Q1017 391 998 390 L995 400 ' +
    'Q1056 408 1061 467 Q1159 476 1139 510 L1147 542 L1070 563 L855 565 ' +
    'L750 548 Z M946 354 L945 371 L928 361 Z M1004 355 L1018 357 L1003 370 Z ' +
    'M989 409 Q984 420 968 425 L969 444 Q1005 442 996 463 L1049 466 ' +
    'Q1042 420 989 409 Z ' +
    'M0 394 L302 389 Q372 423 350 460 L341 479 L341 530 L0 531 Z');
  ctx.clip(mask,'evenodd');
  ctx.drawImage(backdrop,0,0,1672,941);
  ctx.restore();
}

function exitAvailable(exit) {
  if (exit.to==='box') return chapters.pitOpen();
  return exit.to!=='wald' || chapters.forestOpen();
}

function drawExits() {
  ctx.save();
  ctx.textAlign='center';
  ctx.lineWidth=3;
  for (const exit of rooms[room].exits) {
    if (!exitAvailable(exit) || (room==='obstgarten' && exit.to==='wald')) continue; // The rolling shadow marks this path.
    const {x,y,arrow,to}=exit;
    const near=Math.hypot(x-player.x,y-player.y)<205;
    ctx.strokeStyle='#191620';
    oval(x,y,28,25,room==='wald'?'#ddd':'#ffe6a1');
    ctx.fillStyle='#191620';
    ctx.font='bold 34px system-ui';
    if (exit.blocked || (to==='rathaus' && !inventory.has('townKey'))) {
      ctx.beginPath();ctx.arc(x,y-5,8,Math.PI,2*Math.PI);ctx.stroke();
      ctx.fillRect(x-12,y-5,24,17);
    } else ctx.fillText(arrow,x,y+10);
    if (near || exit.label) {
      ctx.font='bold 23px system-ui';
      ctx.lineWidth=6;
      ctx.fillStyle='white';
      const label=exit.label || rooms[to].name;
      const edge=ctx.measureText(label).width/2+12;
      const tx=clamp(x,edge,1672-edge);
      const ty = y - (room==='obstgarten' ? 200 : 38);
      ctx.strokeText(label,tx,ty);
      ctx.fillText(label,tx,ty);
    }
  }
  ctx.restore();
}

// Queue the action on the movement target itself. Steering or another click cancels it.
function approach(x,y,action,reach=155){
  pointer=null;
  if(Math.hypot(player.x-x,player.y-y)<=reach){
    action();
    return true;
  }
  const goal={x,y,onArrival:action};
  if(room==='gasse')streetCrew.route(goal);
  else if(room==='wohnzimmer')livingRoom.route(goal);
  else if(room==='markt' && player.y>485 && y<=485){
    // Reach the passage above the stalls through its opening on the left.
    const lane={x:690,y:468,onArrival:()=>{pointer=goal}};
    pointer=player.y>529 ? {x:690,y:player.y,onArrival:()=>{pointer=lane}} : lane;
  }else if(room==='markt' && player.y<=485 && y>=574){
    pointer={x:690,y:468,onArrival:()=>{
      pointer={x:690,y:628,onArrival:()=>{pointer=goal}};
    }};
  }else if(room==='empfang' && player.y<800){
    pointer={x:player.x,y:826,onArrival:()=>{pointer=goal}};
  }else pointer=goal;
  return true;
}

function interactAt(x,y,probe=false) {
  if (anstalt.has(room)) return anstalt.click(x,y,probe);
  if (room==='traum') return !probe && dream.click(x,y);
  if(room==='gasse'&&streetCrew.click(x,y,probe))return true;
  if(room==='gasse' && x>427 && x<511 && y>310 && y<508){
    return probe || approach(469,563,()=>{location.hash='wohnzimmer';});
  }
  if(room==='wohnzimmer' && x<192 && y>191 && y<590){
    return probe || approach(130,650,()=>{location.hash='gasse';});
  }
  if(room==='wohnzimmer'&&livingRoom.click(x,y,probe))return true;
  if(room==='lieferhof'&&snackVan.click(x,y,probe))return true;
  if (room==='markt' && x>801 && x<897 && y>282 && y<402) {
    return probe || approach(849,466,enterTownHall);
  }
  if (room==='rathaus' && x<256 && y>155 && y<652) {
    return probe || approach(190,725,()=>{location.hash='markt'});
  }
  if (room==='markt' && x>1379 && x<1490 && y>320 && y<383) {
    return probe || approach(1390,628,()=>{location.hash='wurst';});
  }
  if (room==='wurst' && x<217 && y>174 && y<758) {
    return probe || approach(115,812,()=>{location.hash='markt';});
  }
  if (room==='markt' && x>346 && x<405 && y>302 && y<430) {
    return probe || approach(375,466,()=>{location.hash='kruste';});
  }
  if (room==='kruste' && x<204 && y>193 && y<738) {
    return probe || approach(119,785,()=>{location.hash='markt'});
  }
  if (room==='lieferhof' && x>1230 && x<1430 && y>230 && y<550) {
    return probe || approach(1330,575,()=>{
      if (chapters.pitOpen()) location.hash='box';
      else speech={text:'Charlie will Körnerbrot. Schau mal bei „Zur Kruste“!',x:1315,y:181,until:performance.now()+3200};
    });
  }
  if (room==='obstgarten' && x>420 && x<645 && y>300 && y<450) {
    return probe || approach(540,527,()=>{
      if (inventory.installBelt()) location.hash='provence';
      else speech={text:'Der Keilriemen fehlt! In Box 23 hängt bestimmt einer.',x:540,y:288,until:performance.now()+4000};
    });
  }
  const exit=rooms[room].exits.find(e=>exitAvailable(e)&&Math.hypot(x-e.x,y-e.y)<48);
  if(exit && probe)return true;
  if (exit?.blocked) { exit.blocked(); return true; }
  if (exit?.to==='wald') { pointer={x:35,y:exit.y}; return true; }
  if (exit && exit.y<650) {
    if (room==='markt' && exit.to==='lieferhof')return probe || approach(1120,451,()=>{location.hash='lieferhof'});
    if (room==='markt' && exit.to==='obstgarten')return probe || approach(341,489,()=>{location.hash='obstgarten'});
    // The marker can extend beyond its doorway. Use the same interaction at its centre.
    if(x!==exit.x || y!==exit.y)return interactAt(exit.x,exit.y);
  }
  if (exit) { location.hash=exit.to; return true; }
  if (room==='einbruch') return courtyardAction(x,y,probe);
  if (room==='eingang') return groundsAction(x,y,probe);
  if (room==='empfang') return receptionAction(x,y,probe);
  if (room!=='wald') return false;
  if (!inventory.has('glubschi') && Math.hypot(x-spider.x,y-spider.y)<100) return probe || approach(spider.x,812,babyTalk);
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
  ['olaf_montgomery_jr', 'Übers Harz.... Junge'],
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

const hollow = (() => {
  const target = document.querySelector('#hollow');
  const foot = {x:760, y:786, face:-1};
  let started = null;
  let scout = false;
  target.onclick = () => {
    keys.clear();
    canvas.focus({preventScroll:true});
    pointer = {...foot, onArrival(now) {
      Object.assign(player,foot);
      if (chapters.dreamOpen()) {
        inventory.deselect();
        location.hash='traum';
        return;
      }
      scout = inventory.selected()==='glubschi';
      inventory.deselect();
      if (scout && dream.ready()) picture('dream');
      started = now;
      market.classList.add('searching');
    }};
  };
  function reset() {
    dream.reset();
    scout = false;
    started = null;
    target.hidden = true;
    market.classList.remove('searching');
  }
  function draw(now, sheet, bg, pose) {
    const elapsed = started === null ? 0 : (now-started)/1000;
    const crossing = scout && dream.ready();
    if (!crossing && elapsed >= (scout ? 4.6 : 3.8)) {
      started = null;
      market.classList.remove('searching');
      if (scout) {
        babyTalk();
        if (inventory.ringFound()) inventory.notify('Glubschi hat schon alles durchkämmt.');
        else inventory.add('annualRing', 'Glubschi hat einen goldenen Jahresring gefunden!');
      } else if (inventory.ringFound()) {
        inventory.notify(dream.ready() ? 'Da leuchtet was. Glubschi, schaust du noch mal nach?' : 'Nur Staub. Und jetzt hab ich Rinde im Haar.');
      } else {
        inventory.notify('Da funkelt was! Meine Hand passt nicht durch den Spalt.');
      }
      scout = false;
    }
    const t = scout || started === null ? 0 : elapsed;
    const ease = (a,b) => {
      const u = clamp((t-a)/(b-a),0,1);
      return u*u*(3-2*u);
    };
    const up = ease(.2,1.05)-ease(2.85,3.55);
    const lean = ease(.63,1.42)-ease(2.48,3.15);
    const reach = Math.sin(t*10)*lean;
    const crouch = ease(0,.2)-ease(.2,.45)+ease(3.43,3.57)-ease(3.57,3.8);
    const size = 260+(player.y-780)*.41-20*up;
    const x = player.x+26*up-35*lean+reach*7;
    const y = player.y-215*up-28*Math.sin(up*Math.PI)+reach*6;
    if (up>0) pose = 1+Math.floor(t*5)%2;
    oval(player.x,player.y,58-29*up,10,'#14121b66',0,false);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-lean*1.03+reach*.07);
    ctx.scale(-player.face,1-.13*crouch);
    if (sheet.naturalWidth) ctx.drawImage(sheet,pose*724,0,724,724,-size*.45,-size*.974,size,size);
    ctx.restore();

    if (crossing && elapsed>=4.6) {
      const backdrop=picture('dream');
      if (backdrop.complete && !backdrop.naturalWidth) {
        pictures.delete('dream');
        reset();
        target.hidden=false;
        softenForestMusic(false);
        inventory.notify('Der Traum konnte nicht geladen werden. Versuch es noch einmal.');
        return;
      }
      dream.cross(elapsed-4.6);
      return;
    }
    if (scout) drawScout(now,elapsed);
    if (crossing && elapsed>2.6) dream.dust(elapsed);
    // The upper body disappears behind the carved edge of the hollow.
    if (lean>0) {
      ctx.save();
      ctx.globalAlpha = ease(.92,1.36)-ease(2.52,2.95);
      ctx.beginPath();
      ctx.moveTo(420,285);
      ctx.lineTo(720,285);
      ctx.lineTo(720,425);
      ctx.quadraticCurveTo(684,455,672,520);
      ctx.lineTo(652,507);
      ctx.lineTo(628,529);
      ctx.lineTo(599,615);
      ctx.lineTo(420,615);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(bg,0,0,1672,941);
      ctx.restore();
      if (!inventory.ringFound()) {
        ctx.save();
        ctx.globalAlpha = lean;
        ctx.translate(603,463);
        const size = 8+5*Math.sin(t*9);
        oval(0,0,2,size,'#ffe899',0,false);
        oval(0,0,size,2,'#fff5d0',0,false);
        ctx.restore();
      }
      for (let i=0;i<12;i++) {
        const f=(t*1.4+i*.37)%1;
        oval(682+Math.sin(i*31)*f*65,535+160*f*f,2,2,'rgba(239,227,201,'+lean*(1-f)+')',0,false);
      }
    }
  }
  function drawScout(now,t) {
    // Follow the roots from Tanya's pocket to the opening, then retrace the path.
    const u = Math.min(t,4.6-t);
    const points = [
      [0,739,673,0], [.35,712,695,.46], [.7,668,677,.46],
      [1.1,625,612,.44], [1.5,612,520,.42], [1.8,623,493,.32], [2,628,487,0],
    ];
    const i=points.findIndex(p=>p[0]>u);
    if (i<1) return;
    const [a,x,y,s]=points[i-1];
    const [b,x2,y2,s2]=points[i];
    const f=(u-a)/(b-a);
    ctx.save();
    ctx.translate(x+(x2-x)*f,y+(y2-y)*f-4*Math.abs(Math.sin(u*19)));
    const scale=s+(s2-s)*f;
    ctx.scale(scale,scale);
    ctx.rotate(.1*Math.sin(u*18));
    if (t>2.3 && !inventory.ringFound()) {
      ctx.save();
      ctx.shadowColor='#ffc344';
      ctx.shadowBlur=8;
      ctx.lineWidth=10;
      ctx.strokeStyle='#ffcb63';
      ctx.beginPath();
      ctx.arc(32,-62,26,0,2*Math.PI);
      ctx.stroke();
      oval(49,-82,5,11,'#fff8d8',0,false);
      oval(49,-82,11,4,'#fff8d8',0,false);
      ctx.restore();
    }
    if (t>2.3 && dream.ready()) dream.glow(0,-32,145,.95);
    drawSpiderBody(now,0,0,t<2.3 ? -7 : 7,true);
    ctx.restore();
  }
  return {
    enter() {
      target.hidden = false;
    },
    reset, busy:()=>started!==null, draw,
  };
})();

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
  drawSpiderBody(now,bounce,hop,clamp((player.x-spider.x)/31,-9,9),false);
  ctx.restore();
}

function drawSpiderBody(now,bounce,hop,gaze,crawling) {
  ctx.lineJoin='round';
  for(const side of [-1,1]) {
    for(let i=0;i<4;i++) {
      const tilt=crawling ? Math.sin(now/55+i*2+side)*12 : Math.sin(now/420+i*1.7+side)*4+hop*18;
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
  ctx.translate(gaze,5-hop*5);
  const radius=23+4*bounce;
  oval(0,0,radius,radius,'#07060a',0,false);
  oval(-8,-10,7,6,'white',-0.5,false);
  oval(10,8,3.8,3.8,'white',0,false);
  oval(4,14,1.8,1.8,'#fff',0,false);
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


function drawMower(now,running) {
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


let washStarted=null, keyVisible=false;
const washDuration=1850;

function courtyardSay(text) {
  speech={text,x:836,y:126,until:performance.now()+3600};
}

const looseBrick={x:696,y:695};

function drawBrick() {
  ctx.save();
  ctx.rotate(-.08);
  ctx.lineJoin='round';
  ctx.lineWidth=3;
  ctx.strokeStyle='#27172a';
  for (const [color,shape] of [
    ['#b95641','M-48 -4 L22 -2 L23 20 L-45 18 L-49 14Z'],
    ['#773649','M22 -2 L47 -17 L46 5 L23 20Z'],
    ['#eb9461','M-48 -4 L-24 -20 L43 -19 L47 -17 L22 -2 L-9 -3 L-14 -7 L-18 -3Z']
  ]) {
    const face=new Path2D(shape);
    ctx.fillStyle=color;
    ctx.fill(face);
    ctx.stroke(face);
  }
  for (const x of [-23,-2,19]) {
    oval(x,-11,8,3.8,'#743448',-.21,false);
    oval(x+1,-12,6,2,'#432135',-.21,false);
  }
  ctx.lineWidth=2;
  ctx.stroke(new Path2D('M-14 -6 L-17 3 L-12 8 L-15 13 M-17 3 L-24 6 M33 8 L39 4'));
  ctx.strokeStyle='#ffbb7a';
  ctx.stroke(new Path2D('M-43 -6 L-25 -5 M-6 -5 L21 -4 L34 -12 M-44 1 L-43 9'));
  ctx.restore();
}

function courtyardAction(x=player.x,y=500,probe=false) {
  const unlocked=inventory.courtyardUnlocked();
  const hasKey=inventory.has('key');
  if (keyVisible && (!arguments.length || Math.hypot(x-268,y-535)<85)) {
    return probe || approach(268,815,()=>{
      keyVisible=false;
      washStarted=null;
      inventory.add('key');
      document.querySelector('#punch').textContent='Untersuchen · Leertaste';
      courtyardSay('Tanya: Schlüssel eingesteckt! Jetzt zur Tür rechts.');
    });
  } else if (arguments.length && pickDandelion(x,y,probe)) {
    return true;
  } else if (!inventory.brickFound() && (arguments.length
      ? Math.abs(x-looseBrick.x)<58 && Math.abs(y-looseBrick.y)<34
      : Math.hypot(player.x-looseBrick.x,player.y-looseBrick.y)<185)) {
    return probe || approach(looseBrick.x,805,()=>inventory.add('brick'));
  } else if (!arguments.length && pickDandelion()) {
    return true;
  } else if (arguments.length && x>=405 && x<=1130 && y>player.y-410 && y<player.y && Math.abs(x-player.x)<83) {
    if(probe)return true;
    courtyardSay(unlocked ? 'Telany: Die Tüür rechts is offähn!'
      : hasKey ? 'Telany: Probier den Schlüssel. Ich bleib untähhrm Ahhhrm.'
      : 'Telany: Die Sockähhh klappert. Seit wann is da Metall drin?');
  } else if (x<405 && y>365 && y<730) {
    return probe || approach(268,815,()=>{
      if (unlocked) return courtyardSay('Tanya: Nur noch eine Socke. Die Tür ist ja schon offen.');
      if (!hasKey && washStarted===null) washStarted=performance.now();
      courtyardSay(keyVisible ? 'Telany: Klick auf den Schlüssel odähr drück E!'
      : hasKey ? 'Tanya: Den Schlüssel hab ich. Die Socke darf bleiben.'
      : 'Tanya: Seit wann klappern Socken?');
    });
  } else if (x>1130 && y>275 && y<695) {
    return probe || approach(1340,815,()=>{
      if (inventory.unlockCourtyard()) location.hash='eingang';
      else courtyardSay(keyVisible ? 'Telany: Der Schlüssel steckt noch in der Maschinähhh!'
      : 'Telany: Tzu! Hast du die Wäschähhh schon durchsucht?');
    });
  } else if (y>150 && y<330 && x>185 && x<610) {
    return probe || approach(422,810,()=>courtyardSay('Tanya: Eine Ringelsocke. Wo ist denn die zweite?'));
  } else if (y>350 && y<630) {
    return probe || approach(clamp(x,115,1510),810,()=>courtyardSay(unlocked ? 'Telany: Rechts geht’s raaauhs!'
      : hasKey ? 'Telany: Mit dem Schlüssel kommähn wir rechts raus.'
      : x<780 ? 'Tanya: OLF war zehnmal hier. Wie kam der wieder raus?'
      : 'Telany: Du wolltest rein! Jetzt guck in die Maschinähhh!'));
  } else return false;
  pointer=null;
  return true;
}

function drawCourtyard(now,bg) {
  if (!inventory.brickFound()) {
    ctx.save();
    ctx.translate(looseBrick.x,looseBrick.y);
    oval(4,17,58,12,'#19142b88',-.08,false);
    drawBrick();
    ctx.restore();
  }
  const t=(now-washStarted)/washDuration;
  if (washStarted!==null && t<1) {
    ctx.save();
    ctx.translate(267,546);
    ctx.beginPath(); ctx.arc(0,0,74,0,2*Math.PI); ctx.clip();
    ctx.rotate(6*Math.PI*t*t*(3-2*t));
    ctx.drawImage(bg,-267,-546,1672,941);
    ctx.restore();
  } else if (washStarted!==null && !inventory.courtyardUnlocked() && !inventory.has('key')) {
    if (!keyVisible) {
      keyVisible=true;
      document.querySelector('#punch').textContent='Schlüssel nehmen · E';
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
}

let groundsTopic='', knockTime=-Infinity;
let kickStart=-Infinity, kickSoundPending=false;
const kickDuration=660, contactTime=300;
const sheepLimit=1250;
function blockedGarden() {
  pointer=null;
  player.face=1;
  courtyardSay('Tanya: Datsch lässt mich nicht durch. Der hat hier wohl Wegerecht.');
}
const groundsLines={
  bin:['Tanya: Alles Negative muss weg. Soll ich dich da reinstecken, Einhörnchen?',
    'Telany: Trau dich. Ich glitzähhr auch im Müll.'],
  door:['Tanya: Wir wollen ausbrechen. Muss ich dafür erst mal rein?',
    'Telany: Klingähhl doch. Vielleicht lassähn sie uns draußen.'],
  sheep:['Tanya: Datsch? Bist du hier das Wachschaf?',
    'Telany: Seit drei Nächtähn. Es zählt sich selbst und schläft ein.'],
  tower:['Tanya: Die Uhr geht falsch.', 'Telany: Die geht wenigstens. Wir schtehähn hier immer noch.'],
  lany:['Telany: Fluchtplaaahn! Siehst du den Weg hinterm Schaahf?',
    'Tanya: Ja. Aber erklär das mal dem Schaf.'],
};

// Keep the original save IDs for the two ground-floor windows beside the door.
const asylumWindows=[
  {id:15,x:602,y:427,size:1},
  {id:16,x:1070,y:435,size:1}
];
let brickFlight=null;

function brickTarget(x,y) {
  return asylumWindows.find(w=>Math.hypot(w.x-x,(w.y-y)*.68)<36);
}
function throwBrick(x,y) {
  const target=brickTarget(x,y);
  if (!target) {
    inventory.notify('Nur die beiden Fenster direkt neben der Tür.');
    return;
  }
  pointer=null;
  if(Math.abs(player.x-target.x)>390){
    const from=target.x+Math.sign(player.x-target.x)*270;
    return approach(from,815,()=>{
      if(inventory.selected()==='brick')throwBrick(x,y);
    },0);
  }
  player.face=target.x<player.x ? -1 : 1;
  brickFlight={target,start:performance.now(),x:player.x+player.face*62,y:player.y-218};
  inventory.deselect();
}

function drawWindowDamage(now) {
  if (inventory.selected()==='brick') {
    ctx.save();
    ctx.strokeStyle='#fff9b2';
    ctx.lineWidth=2.5;
    ctx.globalAlpha=.7+.24*Math.sin(now/190);
    for (const w of asylumWindows) {
      ctx.beginPath();
      ctx.ellipse(w.x,w.y,19*w.size,33*w.size,0,0,Math.PI*2);
      ctx.stroke();
    }
    ctx.restore();
  }
  const flight=brickFlight;
  const age=flight ? now-flight.start-690 : Infinity;
  if (age<0) return;
  if (flight && inventory.has('brick')) {
    inventory.breakWindow(flight.target.id);
    showWindowHint();
    if (soundSlider.valueAsNumber) playClip('burst',1.45);
    courtyardSay('Telany: Ich hätt erst mal ans Fähnztahhh geklopft.');
  }
  const pane=brokenPane();
  if (!pane) return;
  ctx.save();
  ctx.translate(pane.x,pane.y);
  ctx.scale(pane.size,pane.size);
  ctx.fillStyle='#160f23';
  ctx.strokeStyle='#fff5bc';
  ctx.lineWidth=1.6;
  const hole=new Path2D('M-16 -14 L-9 -11 L-5 -26 L3 -16 L12 -23 L9 -8 L17 -4 L12 5 L16 18 L5 13 L0 26 L-6 15 L-15 19 L-12 6 L-18 1 L-10 -4Z');
  ctx.fill(hole); ctx.stroke(hole);
  ctx.stroke(new Path2D('M-9 -11 L-14 -24 M3 -16 L1 -30 M12 5 L18 9 M5 13 L11 29 M-6 15 L-12 28'));
  if (age<800) {
    const t=age/800;
    ctx.globalAlpha=1-t*t;
    for(let i=0;i<21;i++) {
      const a=i*2.4;
      ctx.save();
      ctx.translate(Math.cos(a)*(18+t*(80+i*4)),Math.sin(a)*(22+145*t)+280*t*t);
      ctx.rotate(a+9*t);
      ctx.fillStyle=i%2?'#b9efff':'#fff4af';
      ctx.strokeStyle='#322138';
      const shard=new Path2D('M-4 -8 L5 -3 L-1 9Z');
      ctx.fill(shard);ctx.stroke(shard);
      ctx.restore();
    }
  } else brickFlight=null;
  ctx.restore();
}

function drawFlyingBrick(now) {
  const {start,target,x,y}=brickFlight;
  const t=Math.max(0,(now-start)/690);
  if (t>=1) return;
  ctx.save();
  ctx.translate(x+(target.x-x)*t,y+(target.y-y)*t-480*t*(1-t));
  ctx.rotate(player.face*t*10);
  ctx.scale(.62-.36*t,.62-.36*t);
  drawBrick();
  ctx.restore();
}

function brokenPane() {
  return asylumWindows.find(w=>w.id===inventory.brokenWindow());
}

function showWindowHint() {
  document.querySelector('.controls span').insertAdjacentHTML('beforeend',' · <kbd>E</kbd> durchs Fenster');
}

function enterWindow() {
  const pane=brokenPane();
  if (!pane || brickFlight || performance.now()-kickStart<kickDuration) return;
  picture(rooms.empfang.art);
  pointer={x:pane.x,y:815,onArrival:()=>{location.hash='empfang';}};
}

let landingStart=-Infinity, leftByFrontDoor=false;
function receptionAction(x=player.x,y=485,probe=false) {
  if (x<350 && y<610) return probe || approach(209,821,()=>{location.hash='eingang'});
  else if (Math.hypot(x-768,y-542)<65) {
    return probe || approach(768,839,()=>{
      if (soundSlider.valueAsNumber) playClip('desk-bell');
      courtyardSay('Telany: Tzwei neue Patientähn. Einähhr davon waschbaaahr.');
    });
  } else if (x>1120 && x<1470 && y>235 && y<742) {
    // The front door opens from the inside only.
    return probe || approach(1297,825,()=>{leftByFrontDoor=true;location.hash='eingang'});
  } else if (x>=1500 && (!arguments.length || y>=285)) {
    return probe || approach(1550,818,()=>{location.hash='treppenhaus'});
  }
  return false;
}

function groundsAction(x=player.x,y=500,probe=false) {
  if (brickFlight || performance.now()-kickStart<kickDuration) return !probe;
  const pane=brokenPane();
  if (arguments.length && pane && Math.hypot(x-pane.x,(y-pane.y)*.75)<42) {
    if(!probe)enterWindow();
    return true;
  }
  if (inventory.selected()==='brick') {
    if(probe)return !!brickTarget(x,y);
    if (arguments.length) throwBrick(x,y);
    else throwBrick(asylumWindows[1].x,asylumWindows[1].y);
    return true;
  }
  let topic;
  if (arguments.length && Math.abs(x-player.x)<78 && y>player.y-360 && y<player.y-40) topic='lany';
  else if (x>sheepLimit && y>708) { if(!probe)blockedGarden(); return true; }
  else if (y>743) return false;
  else if (x<370 && y>455) topic='bin';
  else if (arguments.length ? x>1286 && x<1418 && y>507 && y<708 : x>1180) topic='sheep';
  else if (x>1180 && y>425) return false;
  else if (y<245) topic='tower';
  else if (x>=763 && x<=909 && y>=395 && y<=537) topic='door';
  else return false;
  if(topic==='bin' || topic==='door' || topic==='tower'){
    return probe || approach(topic==='bin'?234:topic==='tower'?1190:836,810,()=>respondOutside(topic));
  }
  return probe || respondOutside(topic);
}

function respondOutside(topic){
  if (topic==='door') knockTime=performance.now();
  const reply=groundsTopic===topic && speech.until>performance.now();
  if (topic==='sheep' && (!reply || Math.abs(player.x-1221)>160)) {
    pointer={x:1221,y:734,face:1,onArrival:greetDatsch};
    groundsTopic='';
    return true;
  }
  courtyardSay(groundsLines[topic][reply ? 1 : 0]);
  groundsTopic=reply ? '' : topic;
  pointer=null;
  return true;
}

function greetDatsch(now) {
  kickStart=now;
  kickSoundPending=true;
  groundsTopic='sheep';
  courtyardSay(groundsLines.sheep[0]);
}

function drawDatsch(age,bg) {
  const startled=age>=0 && age<980;
  const pop=startled ? Math.sin(Math.PI*Math.min(1,age/420)) : 0;
  ctx.save();
  // Continue the adjacent fence and grass behind the smaller sprite.
  ctx.translate(1277,607);
  ctx.transform(1,-0.116,0,1,0,0);
  ctx.clip(new Path2D('M0 11 L9 -5 L21 -9 L43 -37 L106 -33 L128 -9 L144 24 L133 63 L122 85 L38 85 L12 49 L10 23 L0 21Z'));
  ctx.drawImage(bg,1212,557,34,146,0,-59,74,146);
  ctx.drawImage(bg,1212,557,34,146,74,-59,72,146);
  ctx.restore();
  ctx.save();
  ctx.translate(1352,668);
  ctx.scale(0.72,0.72);
  ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.lineCap='round';
  ctx.strokeStyle='#462735';
  function shape(path,color) {
    const line=new Path2D(path);
    if (color) { ctx.fillStyle=color;ctx.fill(line); }
    ctx.stroke(line);
  }
  const wool='#fff9ee',ink='#211923';
  ctx.strokeStyle=ink;
  oval(0,43,69,9,'#36223565',0,false);
  for (const side of [-1,1]) {
    ctx.save();
    ctx.translate(side*32,0);
    ctx.rotate(-side*0.08);
    shape('M-9 -15 L-8 35 H9 L9 -15Z',wool);
    shape('M-8 31 L9 31 Q14 53 1 40 Q-10 53 -8 31Z','#35272a');
    ctx.restore();
  }
  shape('M50 -16 Q81 -32 77 -9 Q82 4 54 4Z',wool);
  shape('M-61 -79 Q-83 -100 -58 -111 Q-65 -132 -34 -132 Q-17 -148 3 -134 Q24 -144 37 -130 Q67 -136 62 -108 Q80 -104 67 -81 Q82 -65 66 -55 Q81 -40 65 -26 Q78 -6 55 2 Q56 24 31 16 Q21 31 1 19 Q-11 34 -30 16 Q-56 26 -56 5 Q-80 4 -67 -20 Q-87 -35 -67 -51 Q-85 -66 -61 -79Z',wool);
  ctx.strokeStyle='#e2cbd8';
  shape('M-59 -15 Q-63 -4 -49 -4 Q-47 10 -32 5 M31 6 Q48 8 46 -7 Q60 -4 59 -16');
  ctx.strokeStyle=ink;
  const lift=startled ? Math.min(1,age/110,(980-age)/190)+0.12*pop : 0;
  for (const side of [-1,1]) {
    ctx.save();
    ctx.translate(side*47,-94);
    ctx.scale(side,1);
    ctx.rotate(0.35-2.28*lift);
    shape('M-9 5 Q-8 39 15 68 L32 60 Q12 24 11 -3',wool);
    shape('M15 68 Q22 94 27 75 Q43 87 32 60Z','#39282b');
    ctx.restore();
  }
  ctx.translate(-6+pop*10,-133-10*pop);
  ctx.rotate(-0.06+pop*0.21);
  shape('M-50 -18 Q-77 -37 -69 -14 Q-66 -5 -48 -4 M48 -22 Q75 -40 71 -18 Q65 -9 48 -6','#f4bd99');
  shape('M-50 -17 Q-45 -54 1 -50 Q50 -50 51 -9 Q54 45 4 49 Q-62 51 -50 -17Z','#ffdebf');
  shape('M-51 -28 Q-70 -41 -45 -51 Q-53 -78 -26 -67 Q-10 -90 5 -67 Q31 -79 33 -55 Q55 -57 51 -36 Q68 -35 58 -15 Q72 4 50 12 Q43 -4 43 -24 Q24 -17 16 -31 Q2 -19 -12 -32 Q-26 -21 -33 -35 Q-40 -26 -51 -28Z',wool);
  for (const side of [-1,1]) {
    const ex=side*23;
    oval(ex,-6,20,22,'#fffefa',0.15);
    oval(ex+(startled ? -3 : -8),startled ? -8 : -3,4,5,ink,0,false);
  }
  if (startled) {
    shape('M-28 29 Q-32 6 -19 17 Q-12 25 0 17 Q22 6 25 30 Q25 46 12 38 Q2 30 -9 35 Q-27 42 -28 29Z','#822122');
    shape('M-7 34 Q8 21 20 34 Q21 43 12 38 Q2 30 -7 34Z','#ff7973');
    shape('M-62 -54 Q-85 -57 -79 -68 Q-75 -74 -62 -54 M61 -52 Q72 -75 79 -67 Q85 -59 61 -52 M69 -36 Q91 -51 91 -41 Q93 -33 69 -36','#85dfff');
  } else shape('M-10 31 Q-3 17 6 30');
  ctx.restore();
  if (!startled) return;
  ctx.save();
  ctx.strokeStyle='#281934';
  ctx.lineWidth=3;
  if (age<300) {
    ctx.save();
    ctx.translate(1312,658);
    ctx.rotate(age/650);
    const r=0.5+Math.sin(Math.PI*age/300)*0.6;
    ctx.scale(r,r);
    const burst=new Path2D('M-28 -4 L-9 -9 L-14 -29 L2 -13 L15 -24 L11 -5 L32 1 L11 8 L14 24 L0 12 L-19 28 L-12 8 Z');
    ctx.fillStyle='#ffde63';ctx.fill(burst);ctx.stroke(burst);
    ctx.restore();
  }
  ctx.globalAlpha=Math.min(1,(980-age)/190);
  ctx.translate(1360,492-17*pop);
  ctx.rotate(-0.12);
  ctx.font='bold 34px system-ui';ctx.textAlign='center';
  ctx.lineWidth=6;ctx.fillStyle='#fff4c9';
  ctx.strokeText('MÄH?!',0,0);ctx.fillText('MÄH?!',0,0);
  ctx.restore();
}

const dandelionLeaf=new Path2D('M0 0 L-7 -8 L-3 -7 L-9 -16 L-4 -14 L-7 -22 L-3 -20 L0 -31 L5 -19 L2 -20 L7 -12 L3 -14 L6 -6 L2 -8 Z');
const dandelionBloom=new Path2D('M-16 0 L-12 0 L-16 -6 L-11 -5 L-12 -10 L-8 -8 L-7 -13 L-4 -10 L-2 -15 L1 -11 L5 -14 L5 -10 L10 -12 L9 -7 L14 -9 L12 -4 L17 -5 L14 0 L17 1 Q11 10 1 10 Q-11 10 -16 0Z');
const dandelionPetals=new Path2D('M-13 0 L-7 3 L-9 -4 L-4 1 L-3 -6 L0 -1 L4 -7 L4 0 L10 -5 L8 2 L14 -1 Q1 13 -13 0Z');

// Flower centres, scale and stem lean on the painted verge.
const flowerSpots={
  markt:[[1443,620,1,-5]], gasse:[[768,477,.94,6]],
  rathaus:[[345,609,.82,-6]], wohnzimmer:[[1518,353,.95,-6]],
  kruste:[[917,631,.77,-5]], lieferhof:[[235,495,1,-5]],
  obstgarten:[[994,539,1.1,6]], wald:[[1483,739,1,-6]],
  empfang:[[399,456,1.18,6]],
  einbruch:[[481,634,.82,-5],[512,614,.86,6]],
  eingang:[
  [472,584,.49,-4],[490,582,.32,5],[463,592,.35,-6],
  [1157,602,.35,-5],[1169,596,.44,4],[1148,618,.33,-4],
  [1178,647,.46,-5],[1226,663,.63,5],[1429,644,.55,-6],
  [381,659,.83,5],[362,677,.75,-6],[400,681,.95,6],[421,696,.6,5],
  [175,697,.9,6],[140,706,1,-7],[112,721,.98,-6],[164,727,.76,5],
  [1515,712,.48,5],[1485,718,.92,-6],[1504,726,.58,4],
  [1633,728,.65,6],[1624,739,.94,-6],[1651,748,.62,5]
  ]
};

function pickDandelion(x=player.x,y=player.y,probe=false) {
  if (!flowerSpots[room] || inventory.pickedFlowerX()!=null) return false;
  if (room==='eingang' && (brickFlight || inventory.selected()==='brick' || performance.now()-kickStart<kickDuration)) return false;
  let nearest=null, distance=arguments.length ? 28 : 225;
  for (const [cx,cy,size] of flowerSpots[room]) {
    const d=Math.hypot(cx-x,cy+size*8-y);
    if (d<distance) {
      nearest=cx;
      distance=d;
    }
  }
  if (nearest===null) return false;
  if(probe)return true;
  pointer=null;
  groundsTopic='';
  // Use the floor below the flower and avoid the automatic exits on the lawn.
  const floor={markt:701,gasse:582,wohnzimmer:672,lieferhof:700,rathaus:729,
    kruste:770,obstgarten:607,wald:795};
  return approach(clamp(nearest,110,1550),floor[room]??824,()=>inventory.pickDandelion(nearest));
}

function drawDandelions() {
  const forest=room==='wald';
  const ink=forest?'#161616':'#211522';
  for (const [x,y,size,lean] of flowerSpots[room] || []) {
    if (room!=='einbruch' && room!=='eingang' && room!=='treppenhaus' && inventory.pickedFlowerX()!=null) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size,size);
    ctx.lineJoin='round';
    ctx.strokeStyle=ink;
    ctx.beginPath();
    ctx.moveTo(-lean,35);
    ctx.quadraticCurveTo(lean,18,0,4);
    ctx.lineWidth=6;
    ctx.stroke();
    ctx.lineWidth=2.6;
    ctx.strokeStyle=forest?'#aaa':'#a1b541';
    ctx.stroke();
    ctx.strokeStyle=ink;
    for (const angle of [-1.12,.97,-.45]) {
      ctx.save();
      ctx.translate(-lean,36);
      ctx.rotate(angle+lean*.02);
      ctx.fillStyle=forest ? (angle<0?'#555':'#898989') : (angle<0?'#69842d':'#9aaf36');
      ctx.fill(dandelionLeaf);
      ctx.lineWidth=2;
      ctx.stroke(dandelionLeaf);
      ctx.restore();
    }
    if (x===inventory.pickedFlowerX()) {
      // Cover the original painted flower with the remaining leaves.
      ctx.translate(0,14);
      ctx.scale(1.35,1.1);
      for (const angle of [-.65,0,.65]) {
        ctx.save();
        ctx.rotate(angle);
        ctx.fillStyle=angle ? '#69842d' : '#9aaf36';
        ctx.fill(dandelionLeaf);
        ctx.lineWidth=1.5;
        ctx.stroke(dandelionLeaf);
        ctx.restore();
      }
      ctx.restore();
      continue;
    }
    ctx.rotate(lean*.045);
    ctx.fillStyle=forest?'#eee':'#ffdc26';
    ctx.fill(dandelionBloom);
    ctx.lineWidth=2.5;
    ctx.stroke(dandelionBloom);
    ctx.fillStyle=forest?'#898989':'#f39a12';
    ctx.fill(dandelionPetals);
    ctx.fillStyle=forest?'#fff':'#fff480';
    ctx.fillRect(-6,-8,2,5);
    ctx.fillRect(-2,-10,2,6);
    ctx.fillRect(2,-8,2,4);
    ctx.restore();
  }
}

function drawGrounds(now,bg) {
  drawWindowDamage(now);
  const age=now-kickStart-contactTime;
  if(kickSoundPending && age>=0){
    kickSoundPending=false;
    if(age<420 && soundSlider.valueAsNumber) playClip('datsch');
  }
  drawDatsch(age,bg);
  ctx.save();
  for (const x of [644,1028]) {
    const glow=ctx.createRadialGradient(x,415,5,x,415,58);
    glow.addColorStop(0,'rgba(255,230,110,'+(0.38+0.12*Math.sin(now/480+x))+')');
    glow.addColorStop(1,'rgba(255,196,66,0)');
    oval(x,415,58,58,glow,0,false);
  }
  const elapsed=now-knockTime;
  if (elapsed>=0 && elapsed<720) {
    ctx.translate(836,441-Math.sin(elapsed*Math.PI/240)*7);
    ctx.rotate(-0.1);
    ctx.font='bold 32px system-ui'; ctx.textAlign='center';
    ctx.lineWidth=6; ctx.strokeStyle='#271631'; ctx.fillStyle='#ffe697';
    ctx.strokeText('KLOPF!',0,0); ctx.fillText('KLOPF!',0,0);
  }
  ctx.restore();
}

function drawKick(sheet,age) {
  // Local coordinates are mirrored. Pivot the moving leg under the hem.
  const t=age<contactTime ? age/contactTime : (kickDuration-age)/(kickDuration-contactTime);
  const swing=t*t*(3-2*t);
  ctx.save();
  ctx.translate(-25,-225);
  ctx.rotate(1.34*swing-0.24*Math.sin(t*Math.PI*2));
  ctx.lineWidth=10;ctx.lineJoin='round';ctx.strokeStyle='#100c12';
  const leg=new Path2D('M-28 0 L-29 147 Q-31 171 -80 182 L0 192 L28 158 L25 0Z');
  ctx.fillStyle='#ffe2bd';ctx.fill(leg);ctx.stroke(leg);
  const shoe=new Path2D('M-42 170 Q-12 190 27 151 Q50 197 24 207 Q-80 228 -92 206 Q-99 186 -42 170Z');
  ctx.fillStyle='#211c21';ctx.fill(shoe);ctx.stroke(shoe);
  ctx.restore();
  // Keep the planted shoe and the dress over the articulated leg.
  ctx.clip(new Path2D('M-265 -995 H205 V29 H-44 V-12 Q-55 -29 -16 -37 Q11 -46 7 -70 H-265Z'));
  ctx.drawImage(sheet,0,0,470,1024,-265,-995,470,1024);
}

function drawDuo(now,pose,jump=0,reach=0) {
  const {x,y,face}=player;
  const sheet=picture('tanya-telany');
  const scale=(385+(y-755)*0.45)/955;
  if (landingStart===null && sheet.naturalWidth) landingStart=now;
  const landing=landingStart===null ? 0 : Math.min(1,(now-landingStart)/500);
  const age=now-kickStart;
  const kicking=room==='eingang' && age>=0 && age<kickDuration;
  const frame=[
    [0,265,470,159],[470,731,1000,628],[1000,1241,1536,1124]
  ][kicking ? 0 : pose];
  oval(x,y,83*landing,12*landing,'#20173265',0,false);
  ctx.save();
  // Drop from the inside sill to the floor, feet first.
  ctx.translate(x-155*(1-landing),y-260*(1-landing*landing)-55*Math.sin(Math.PI*landing));
  if(jump){ctx.translate(23*jump,-47*jump);ctx.rotate(.12*jump);}
  ctx.rotate(.21*(1-landing));
  ctx.scale(-face*scale,scale);
  if (sheet.naturalWidth) {
    if (kicking) drawKick(sheet,age);
    if(kicking||landing<1||speech.until>now||pointer||inventory.active())lastAction=now;
    const space=face>0?1672-x:x;
    if(reach){
      // Bend the free arm back up towards the shower valve, behind the dress.
      ctx.save();
      ctx.translate(-265,-995);
      const handX=152+((856-x)/scale+265-152)*reach;
      const handY=607+((527-y)/scale+995-607)*reach;
      const elbowX=171-62*reach,elbowY=483-36*reach;
      ctx.lineCap=ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(201,365);ctx.lineTo(elbowX,elbowY);ctx.lineTo(handX,handY);
      ctx.strokeStyle='#120e12';ctx.lineWidth=44;ctx.stroke();
      ctx.strokeStyle='#40373d';ctx.lineWidth=32;ctx.stroke();
      ctx.translate(handX,handY);ctx.rotate(Math.atan2(handY-elbowY,handX-elbowX)-Math.PI/2);
      const hand=new Path2D('M-16 -2 Q-25 43 -5 47 Q12 47 15 21 L19 7 L14 -3Z');
      ctx.fillStyle='#ffdab4';ctx.fill(hand);
      ctx.strokeStyle='#120e12';ctx.lineWidth=6;ctx.stroke(hand);
      ctx.stroke(new Path2D('M4 20 Q0 37 8 38'));
      ctx.restore();
      ctx.clip(new Path2D('M-300 -1100H400V100H-300V-326H-100L-69 -574H-300Z'));
    }
    inspection.draw(sheet,now,frame,kicking,space>335*scale?now-lastAction:0);
  }
  ctx.restore();
  ctx.strokeStyle='#281934';
  drawHitFeedback(now);
}

const raccoon={x:373,y:399,hit:-Infinity,sound:'pedro'};
const laneBins=[
  {x:169,eyes:179,y:449,color:'#ffdb26',mood:'shock',
    lines:['Ich hab doch gerade erst zugemacht!', 'Deckel drauf und Ruhe!', 'Hilfe! Sperrmüll!']},
  {x:264,eyes:273,y:449,color:'#66c1f5',mood:'dizzy',
    lines:['Wer hat die Straße gedreht?', 'Ich seh zwei gelbe Tonnen!', 'Mir wird ganz grün.']},
  raccoon,
  {x:861,eyes:863,y:443,color:'#d8b5d3',mood:'tongue',
    lines:['Bäh! Restgeschmack!', 'War das etwa Bio?', 'Ich spuck dir den Pfandbon aus!']},
  {x:947,eyes:947,y:443,color:'#ffdc27',mood:'angry',
    lines:['Dafür gibt’s einen auf den Deckel!', 'Ich kenn die Müllabfuhr persönlich!', 'Trenn dich von der Faust!']},
  {x:1029,eyes:1029,y:443,color:'#67c6fa',mood:'cry',
    lines:['Ich bin doch schon leer!', 'Das geht mir an die Räder.', 'Jetzt läuft mir der Boden aus!']},
];
function nearestBin(x) {
  return laneBins.reduce((a,b)=>Math.abs(a.x-x)<Math.abs(b.x-x)?a:b);
}

// The front door opens inward. Keep the painted arch, steps and bins intact.
function drawOpenDoor(){
  ctx.save();
  ctx.lineWidth=3;
  ctx.strokeStyle='#191320';
  const opening=new Path2D('M431 475V348C431 300 504 299 504 348V475Z');
  ctx.fillStyle='#774438';ctx.fill(opening);ctx.stroke(opening);ctx.clip(opening);
  const inside=picture('stube');
  if(inside.naturalWidth){
    ctx.drawImage(inside,480,0,800,941,392,311,148,174);
    ctx.fillStyle='#4b1f3450';ctx.fillRect(430,310,78,166);
  }
  const panel=new Path2D('M430 475V342Q437 299 453 342L453 463Z');
  ctx.fillStyle='#56bc91';ctx.fill(panel);ctx.stroke(panel);
  ctx.strokeStyle='#276c58';ctx.lineWidth=2;
  ctx.strokeRect(436,351,10,49);ctx.strokeRect(436,410,10,43);
  ctx.strokeStyle='#191320';oval(448,405,4,6,'#ffe45a');
  ctx.restore();
}

let sootAt=-Infinity;
function tapHearth(now){
  const x=player.x+player.face*65;
  if(player.y>690||x<635||x>1108)return;
  sootAt=now;
  flash={x,y:548,until:now+145};
  speech={text:'Tanya: Da pass ich durch.',x:875,y:337,until:now+1870};
  playClip('slap');
}
function drawSoot(now){
  const age=(now-sootAt)/1000;
  if(age>1.6)return;
  ctx.save();
  for(let i=0;i<42;i++){
    const t=age-(i%8)*.07;
    if(t<0||t>1)continue;
    ctx.globalAlpha=.82*(1-t*t);
    const x=875+((i*71)%183-91)+Math.sin(i+t*6)*10;
    oval(x,390+192*t*t,2+i%5,2+i%3,'#21171b',i,false);
  }
  ctx.restore();
}

function drawLaneBins(now,bg) {
  drawOpenDoor();
  ctx.save();
  ctx.lineWidth=3;
  ctx.lineCap='round';
  ctx.strokeStyle='#191320';
  for (const bin of laneBins) {
    if (bin===raccoon) continue;
    const {x,y,eyes,color,mood}=bin;
    const age=now-bin.hit;
    const phase=(now+x*17)%(2600+x%7*290);
    const blink=Math.max(0,1-Math.abs(phase-110)/105);
    const hit=age<1650;
    if (!hit && !blink) continue;
    const pulse=hit ? Math.min(1,age/90,(1650-age)/260) : 0;
    const wave=hit ? Math.sin(age/75) : 0;
    // Cover the painted eyes only while the expression changes.
    ctx.fillStyle=color;
    ctx.fillRect(eyes-21,y-12,42,25);
    for (const side of [-1,1]) {
      const ex=eyes+side*9.5;
      const height=hit ? 10+(mood==='shock'?5*pulse:0) : 10*(1-blink);
      oval(ex,y,9.5,Math.max(0.5,height),'#fffdf7');
      if (height>3) {
        const dx=mood==='dizzy' ? wave*5*side : -side*2;
        const dy=mood==='dizzy' ? Math.cos(age/75)*5 : 0;
        oval(ex+dx,y+dy,2.7,Math.min(3,height-1),'#191320',0,false);
      }
      if (hit && mood==='angry') {
        ctx.beginPath(); ctx.moveTo(ex-side*8,y-4); ctx.lineTo(ex+side*10,y-14); ctx.stroke();
      }
      if (hit && mood==='cry') {
        const fall=(age+side*100)%380/380;
        oval(ex+side*fall*15,y+11+fall*46,4,7,'#89e9ff',-side*0.3);
      }
    }
    if (!hit) continue;
    const mouth=y+27;
    oval(eyes,mouth,12,3+6*pulse,'#40152d');
    if (mood==='tongue') oval(eyes+wave*4,mouth+10,8,13,'#ff738b',-wave*0.4);
    // Raise the original illustrated lid above a dark opening.
    const lift=pulse*(mood==='shock'?47:16)*(0.72+wave*0.28);
    const top=y-46;
    ctx.save();
    ctx.translate(x,top);
    ctx.beginPath(); ctx.roundRect(-41,-lift+8,82,lift+16,9); ctx.fillStyle='#241827'; ctx.fill();
    ctx.translate(0,-lift); ctx.rotate(wave*pulse*0.13);
    ctx.beginPath(); ctx.roundRect(-42,0,84,26,[15,15,4,4]); ctx.clip();
    ctx.drawImage(bg,x-42,top,84,26,-42,0,84,26);
    ctx.restore();
  }
  ctx.restore();
  drawRaccoon(now,bg);
}

function drawRaccoon(now,bg) {
  const {x,y,hit}=raccoon;
  const t=(now-hit)/3000;
  if (t>=1) return;
  // Magnify the painted face in a spinning circular close-up.
  const rise=Math.min(1,t*9,(1-t)*9);
  const radius=34+rise*(60+6*Math.sin(t*12*Math.PI));
  ctx.save();
  ctx.translate(x,y-rise*54);
  ctx.rotate(t*4*Math.PI);
  ctx.lineWidth=7;
  ctx.strokeStyle='#251829';
  oval(0,0,radius,radius,'#ffec93');
  ctx.clip();
  ctx.drawImage(bg,x-36,y-36,72,72,-radius,-radius,2*radius,2*radius);
  ctx.restore();
}

let deskBellAt=-Infinity;
function drawClerk(now,bg) {
  const age=now-deskBellAt;
  const glance=age<1750 ? Math.min(1,age/120,(1750-age)/200) :
    clamp((1050-Math.abs(now%7600-4800))/210,0,1);
  const blink=clamp((155-Math.abs(now%4200-2100))/110,0,1);
  ctx.save();
  if (age<620) {
    // Rock the brass dome above its stationary wooden foot.
    ctx.save();
    ctx.translate(1052,480);
    ctx.rotate(.075*Math.sin(age/24)*Math.exp(-age/200));
    ctx.drawImage(bg,998,410,106,70,-54,-70,106,70);
    ctx.restore();
  }
  if (blink || glance) {
    for (const [x,y] of [[820,372],[855,371]]) {
      ctx.save();
      ctx.translate(x,y);
      ctx.beginPath();
      ctx.moveTo(-12,3);
      ctx.quadraticCurveTo(-3,-1,12,0);
      ctx.lineTo(12,6);
      ctx.quadraticCurveTo(-1,15,-12,7);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle='#fffbef';
      ctx.fill();
      oval((x===820?4:-2)+glance*5,1,4.7,2.7,'#16151a',0,false);
      if (blink) {
        ctx.fillStyle='#ffc09c';
        ctx.fillRect(-13,-3,26,3+blink*11);
        ctx.strokeStyle='#281619';
        ctx.lineWidth=1.8;
        ctx.beginPath();
        ctx.moveTo(-12,3+blink*4);
        ctx.quadraticCurveTo(0,blink*11,12,blink*6);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

// The original dough is painted into the room. Build the empty mixer once,
// then turn the dough in the space between the spindle and the steel lip.
const bakeryMixer=(()=>{
  let running=true, speed=1, angle=-.5, last=0, plate;
  const button={x:1314,hit:-Infinity,contains:(x,y)=>Math.hypot(x-1314,y-559)<32};
  const ink='#201515';
  function emptyMixer(bg) {
    const layer=document.createElement('canvas');
    layer.width=450; layer.height=220;
    const g=layer.getContext('2d');
    g.translate(-890,-287);
    const tile=document.createElement('canvas');
    tile.width=44;tile.height=56;
    tile.getContext('2d').drawImage(bg,1058,228,44,56,0,0,44,56);
    g.fillStyle=g.createPattern(tile,'repeat');
    g.fill(new Path2D('M900 301H1108V316H1203L1242 328L1271 349L1305 434L1325 458Q1200 480 1064 464L1056 439L1032 436L1008 415H900Z'));
    g.strokeStyle=ink;g.lineWidth=5;g.lineJoin='round';
    function part(d,color) {
      const p=new Path2D(d);g.fillStyle=color;g.fill(p);g.stroke(p);
    }
    part('M1267 310Q1281 324 1280 354L1276 454L1322 461L1320 312L1308 310L1300 292Z','#80c59d');
    part('M1244 306Q1268 310 1268 343L1264 450L1285 450L1288 337Q1288 316 1276 302Z','#467669');
    g.drawImage(bg,1147,292,52,21,1147,292,52,21);
    g.beginPath();g.ellipse(1189,465,127,17,-.017,0,Math.PI*2);
    g.fillStyle='#956f65';g.fill();g.stroke();
    g.clip(new Path2D('M1054 466Q1190 481 1320 461L1334 460V500H1054Z'));
    g.drawImage(bg,1054,458,280,42,1054,458,280,42);
    return layer;
  }
  function draw(now,bg) {
    const dt=Math.min(.06,Math.max(0,(now-last)/1000));
    last=now;
    speed=running?Math.min(1,speed+dt*2.7):Math.max(0,speed-dt*3.6);
    angle+=speed*dt*1.72;
    plate??=emptyMixer(bg);
    ctx.drawImage(plate,890,287);
    ctx.save();
    ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.lineJoin=ctx.lineCap='round';
    // The front edge of the bowl masks the dough at every angle.
    ctx.clip(new Path2D('M1040 302H1330V462Q1189 485 1040 468Z'));
    const hook=1170+36*Math.sin(angle*2);
    const stem=new Path2D('M1167 311V331 Q1167 345 '+hook+' 359 V414');
    for (const [width,color] of [[22,ink],[14,'#ab9190'],[4,'#fff4d8']]) {
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(stem);
    }
    ctx.lineWidth=4;ctx.strokeStyle=ink;
    const x=1188+9*Math.sin(angle), y=415+5*Math.cos(angle*2);
    ctx.translate(x,y);
    const dough=new Path2D();
    // Offset the crown and two folds out of phase as they pass the hook.
    const roll=17*Math.sin(angle),lift=9*Math.cos(angle);
    dough.moveTo(-109,72);
    dough.bezierCurveTo(-128,39,-106,19,-102,18);
    dough.bezierCurveTo(-116,-9,-87,-42-lift,-68,-39-lift);
    dough.bezierCurveTo(-46,-72-lift,roll-15,-80,roll+13,-65);
    dough.bezierCurveTo(58,-75+lift,89,-40+lift,87,-23);
    dough.bezierCurveTo(113,-17,116,7,111,21);
    dough.quadraticCurveTo(126,40,111,70);
    dough.closePath();
    const crust=ctx.createRadialGradient(-32,-42,10,0,0,114);
    crust.addColorStop(0,'#fff1c8');crust.addColorStop(.72,'#ffdea0');crust.addColorStop(1,'#edad6c');
    ctx.fillStyle=crust;ctx.fill(dough);ctx.stroke(dough);ctx.clip(dough);
    // Project surface details onto the near half of the spinning dough.
    function surface(offset,h,drawDetail) {
      const a=angle+offset, z=Math.cos(a);
      if(z<=0) return;
      ctx.save();
      ctx.translate((97+h*.27)*Math.sin(a),h+9*z);
      ctx.scale(z,1);
      drawDetail();
      ctx.restore();
    }
    for(let i=0;i<42;i++) {
      const h=(i*37)%95-56;
      surface(i*2.4,h,()=>{
        if(i%5===0) {
          ctx.lineWidth=2;ctx.strokeStyle='#c37b40';
          oval(0,0,5,3.8,'#faca87',.3);
          oval(2,3,3,1.3,'#fff7dc',-.2,false);
        } else oval(0,0,3,1.6,'#fff7df',i,false);
      });
    }
    for(let i=0;i<5;i++) surface(i*1.257,20,()=>{
      ctx.lineWidth=3;ctx.strokeStyle='#cb814c';
      ctx.stroke(new Path2D('M-29 17 Q-13 -14 11 1 Q26 2 32 -9'));
      ctx.strokeStyle='#fff4c9';
      ctx.stroke(new Path2D('M-28 21 Q-13 -9 3 2'));
    });
    for(const side of [-1,1]) surface(side*.26,-24,()=>{
      ctx.scale(side,1);
      const eye=new Path2D('M3 2 Q41 -22 43 -9 C45 11 15 20 3 2Z');
      ctx.fillStyle='#fffdf8';ctx.fill(eye);ctx.stroke(eye);
      oval(12,1,3.8,4.5,ink,0,false);
      oval(13,0,1.2,1.3,'white',0,false);
    });
    surface(0,-3,()=>{
      const grin=new Path2D('M-15 0 Q1 4 17 -8 Q11 22 -15 0Z');
      ctx.fillStyle='#631d23';ctx.fill(grin);ctx.stroke(grin);
      oval(4,5,6,2.4,'#ef7568',-.3,false);
    });
    ctx.restore();
    ctx.save();
    const pressed=now-button.hit<160;
    ctx.strokeStyle=ink;ctx.lineWidth=3;
    if(running){ctx.shadowColor='#ff6729';ctx.shadowBlur=14;}
    oval(1314,559,20,22,running?'#ff3e25':'#962e2b',0);
    ctx.shadowBlur=0;
    oval(1314,pressed?560:555,17,17,running?'#ff6241':'#c94637',0,false);
    oval(1308,pressed?554:548,6,3,'#ffeadd',-.65,false);
    ctx.restore();
  }
  function toggle(now) {
    running=!running;
    button.hit=now;
    gameAudio.hit('tin',running?1.38:.84);
  }
  return {draw,button,toggle};
})();

function drawBakeryLife(now,bg) {
  ctx.save();
  ctx.strokeStyle='#251419';
  ctx.lineWidth=3;
  bakeryMixer.draw(now,bg);

  // Eyelids over the painted eyes, with a second short blink in the oven.
  const oven=now%4800;
  const shut=clamp((155-Math.min(Math.abs(oven-900),Math.abs(oven-1260)))/105,0,1);
  if (shut) for (const x of [1491,1522]) {
    ctx.save();
    ctx.beginPath();ctx.arc(x,373,16,0,2*Math.PI);ctx.clip();
    ctx.fillStyle='#ffae35';
    ctx.fillRect(x-16,356,32,34*shut);
    ctx.fillRect(x-16,390,32,-14*shut);
    ctx.beginPath();ctx.moveTo(x-15,356+18*shut);
    ctx.quadraticCurveTo(x,357+23*shut,x+15,356+18*shut);ctx.stroke();
    ctx.restore();
  }
  const impact=now-shopkeeper.hit;
  ctx.save();
  if (impact<330) {
    ctx.translate(704,364);
    ctx.rotate(.045*Math.sin(impact/37)*(1-impact/330));
    ctx.translate(-704,-364);
    ctx.save();
    ctx.clip(new Path2D('M535 339 Q520 309 556 314 C555 246 623 237 685 282 Q850 268 854 340 Q853 389 701 400 Q593 402 535 339Z'));
    ctx.drawImage(bg,520,240,340,165,520,240,340,165);
    ctx.restore();
  }
  const blink=Math.abs(now%3840-2100)<95 || impact<235;
  if (blink) {
    for(const eye of ['M618 331 Q639 360 676 330Z','M749 322 Q780 349 803 313Z']) {
      const lid=new Path2D(eye);
      ctx.fillStyle='#ffc49c';ctx.fill(lid);ctx.stroke(lid);
    }
  }
  ctx.restore();
  for(const sack of flourSacks) {
    const t=(now-sack.hit)/1050;
    if (t<0 || t>=1) continue;
    const spread=1-(1-t)**3;
    ctx.save();
    ctx.translate(sack.x,sack.top);
    for(let i=0;i<42;i++) {
      const dx=Math.sin(i*17)*spread*(25+i*1.7);
      const dy=-spread*(30+(i*37)%85)+t*t*(i<12?12:102);
      const size=i<12 ? 9+spread*(10+i) : 1+i%4;
      ctx.globalAlpha=(1-t)*(i<12?.56:.95);
      oval(dx,dy,size,size*.89,'#fffdf0',0,false);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawBakeryGoods(now) {
  ctx.save();

  ctx.strokeStyle='#32171a';
  ctx.lineWidth=3;
  ctx.lineJoin=ctx.lineCap='round';
  function paint(d,color) {
    const path=new Path2D(d);
    ctx.fillStyle=color;
    ctx.fill(path);
    ctx.stroke(path);
  }
  // Keep the wicker rim and tea towel in front of the muffins.
  ctx.save();
  ctx.clip(new Path2D('M225 320 H400 V442 L351 448 L319 449 Q254 449 241 439Z'));
  oval(300,423,47,24,'#8e401f');
  for (const [x,y,a] of [[273,421,-.06],[326,423,.1],[358,451,.11],[278,464,-.14],[322,464,.06]]) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(a);
    paint('M-28 -31 L-21 -4 Q0 2 21 -4 L28 -31Z','#ed806b');
    ctx.strokeStyle='#ffdab2';
    for(let x=-18;x<=18;x+=9) {
      ctx.beginPath();ctx.moveTo(x,-27);ctx.lineTo(x*.82,-6);ctx.stroke();
    }
    ctx.strokeStyle='#32171a';
    paint('M-31 -28 C-38 -37 -24 -54 -14 -53 Q-6 -63 6 -56 C25 -58 38 -34 30 -27 Q1 -20 -31 -28Z','#efa445');
    for(const [x,y] of [[-23,-35],[-12,-46],[-6,-32],[7,-40],[18,-32],[25,-41]]) {
      oval(x,y,4,3.5,'#50251c',x,false);
    }
    oval(10,-54,13,10,'#ffe056',.37);
    oval(10,-54,9,7,'#fff3b7',.37,false);
    for(const x of [6,10,14]) oval(x,-54,1.2,2,'#b47638',x,false);
    ctx.restore();
  }
  ctx.restore();
  const t=(chapters.pitOpen() || inventory.has('grainBread')) ? clamp((now-breadTakenAt)/640,0,1) : 0;
  if (t<1) {
    ctx.translate(401+(player.x-401)*t,330+(player.y-66-330)*t-630*t*(1-t));
    ctx.rotate(t*5);
    ctx.scale(1-t,1-t);
    oval(0,0,66,7,'#642f254f',0,false);
    paint('M-60 -9 C-64 -34 -42 -55 -2 -54 Q53 -56 60 -19 Q68 1 33 2 Q-56 8 -60 -9Z','#ac5327');
    oval(-3,-30,49,20,'#d58039',-.03,false);
    ctx.strokeStyle='#6b331b';
    ctx.lineWidth=2;
    for(const x of [-32,-5,22]) {
      ctx.save();ctx.translate(x,0);
      paint('M-9 -21 Q-8 -37 8 -46 Q6 -32 -9 -21Z','#ffcf80');
      ctx.restore();
    }
    for(let i=0;i<29;i++) {
      const x=(i*37)%99-49,y=-10-(i*17)%36;
      if (Math.abs(x)>39 && y<-29) continue;
      oval(x,y,i%3?3.7:2.6,1.7,i%3?'#ffe6ac':'#542413',i*2.4,false);
    }
  }
  ctx.restore();
}

let salesmanHitAt=-Infinity;
function drawWaitingSalesman(now) {
  const age=now-salesmanHitAt;
  const startled=age<740;
  const jump=clamp(age/420,0,1);
  ctx.save();
  ctx.translate(1521,601);
  const ink='#201215', yellow='#ffdf40', hair='#ff885c', navy='#32446f';
  ctx.lineWidth=3.1;
  ctx.strokeStyle=ink;
  ctx.lineJoin=ctx.lineCap='round';
  function shape(d,fill) {
    const path=new Path2D(d);
    if (fill) {ctx.fillStyle=fill;ctx.fill(path);}
    ctx.stroke(path);
  }
  oval(0,1,39,7,'#67172766',0,false);
  if (startled) {
    ctx.translate(0,-164*jump*(1-jump));
    ctx.rotate(.17*Math.sin(age/47)*(1-age/740));
  }
  oval(0,-2,19,9,navy);
  for (const side of [-1,1]) {
    ctx.save();
    ctx.translate(side*12,1);
    ctx.rotate(startled ? .26+side*.82*Math.sin(age/42) : .26+side*.27*Math.sin(now/290));
    shape('M-6 0 L-5 22 H6 L6 0',navy);
    oval(-3,22,10,6,'#565154',-.12);
    ctx.restore();
    // Sleeves and fingers resting on the edge of the seat.
    ctx.save();
    ctx.scale(side,1);
    shape('M12 -29 Q33 -26 31 -6 L20 -4 L12 -13Z','#fffaf6');
    shape('M24 -5 Q21 -14 26 -13 L29 -9 Q37 -14 35 -7 Q44 -6 38 -2 Q41 4 33 2 Q23 4 24 -5Z',yellow);
    ctx.restore();
  }
  shape('M-19 -28 Q-26 -13 -18 -3 Q-7 3 17 -3 Q23 -14 17 -30Z','#fffaf6');
  shape('M-10 -26 L-3 -21 L-7 -16 L-7 -6 L-14 1 L-17 -6 L-11 -17 L-15 -22Z','#ef5341');
  ctx.translate(0,-53+1.3*Math.sin(now/580));
  ctx.rotate(.1+.045*Math.sin(now/950));
  oval(0,0,40,29,yellow);
  shape('M-33 -13 C-45 -31 -34 -35 -32 -26 C-32 -42 -20 -37 -24 -27 C-14 -36 -14 -21 -24 -22 Q-31 -23 -33 -13Z',hair);
  shape('M-4 -28 C-10 -39 1 -39 2 -32 C3 -44 15 -40 10 -31 C22 -38 22 -23 10 -24 Q-1 -24 -4 -28Z',hair);
  shape('M29 -9 C29 -22 38 -25 36 -14 C46 -30 51 -17 42 -10 C55 -14 49 1 36 2Z',hair);
  shape('M33 1 C44 -9 49 8 34 14',yellow);
  const blink=now%3700<135;
  for (const x of [-23,3]) {
    ctx.save();
    ctx.translate(x,1);
    oval(0,-13,7.5,4.2,hair,-.1);
    if (startled) {
      oval(0,1,9,9,'white');
      oval(-1,0,2.7,3,'#699afa',0,false);
    } else if (!blink) {
      oval(0,1,9,6.8,'white',0,false);
      oval(-3,0,3.8,4,'#699afa',0,false);
      shape('M-9 2 Q-2 -13 9 0');
    } else shape('M-8 1 Q0 5 8 1');
    ctx.restore();
  }
  shape('M-14 0 C-11 5 -19 11 -10 11 Q-6 11 -6 7',yellow);
  if (startled) oval(-9,18,4,5,ink,0,false);
  else shape('M-21 13 Q-9 17 6 10 M5 7 Q5 12 9 14');
  ctx.restore();
}

const deliEyes=[
  new Path2D('M689 283 C691 304 736 312 751 286Z'),
  new Path2D('M806 280 C820 298 855 293 861 269Z'),
];

function drawDeliFaces(now,bg) {
  const blink=(period,offset)=>clamp((155-Math.abs(now%period-offset))/105,0,1);
  const reaction=now-deliTargets[1].hit;
  const closed=reaction<235 ? 1 : Math.max(blink(4170,1310),blink(8340,1680));
  const gaze=Math.tanh((player.x-760)/320);
  ctx.save();
  ctx.strokeStyle='#190f14';
  for (const [i,eye] of deliEyes.entries()) {
    ctx.save();
    ctx.clip(eye);
    ctx.fillStyle='#fffcf6';ctx.fill(eye);
    const x=i?833:721, y=i?280:286;
    oval(x+gaze*(i?16:21),y+3-(i?3*gaze:0),4,5,'#19141a',0,false);
    ctx.fillStyle='#ffc49c';
    if (closed) ctx.fillRect(x-40,y-19,80,44*closed);
    ctx.restore();
    ctx.lineWidth=3.4;
    ctx.stroke(eye);
  }
  // Pin the whiskers at the nose and curl just their ends.
  const twitch=reaction<650 ? Math.sin(reaction/47)*(1-reaction/650)*7 :
    1.8*Math.sin(now/490)+4*Math.sin(now/74)*Math.max(0,Math.sin(now/810))**8;
  for (const [left,top] of [[662,306],[824,288]]) {
    for(let i=0;i<72;i++) {
      const weight=Math.sin(i*Math.PI/72)**2;
      const shift=weight*twitch;
      if (Math.abs(shift)<.02) continue;
      const x=left+i, mid=top+22-shift;
      ctx.drawImage(bg,x,top,1,mid-top,x,top,1,22);
      ctx.drawImage(bg,x,mid,1,top+48-mid,x,top+22,1,26);
    }
  }
  const potHit=now-deliTargets[2].hit;
  for (const [x,y,amount] of [[1153,407,blink(3100,730)],[1165,410,blink(3100,730)],
                              [1216,408,blink(3920,1930)],[1227,412,blink(3920,1930)]]) {
    const lid=potHit<180 ? 1 : amount;
    if (!lid) continue;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.54);
    ctx.beginPath();ctx.ellipse(0,0,8.2,9.3,0,0,2*Math.PI);ctx.clip();
    ctx.fillStyle='#ff9846';
    ctx.fillRect(-9,-10,18,22*lid);
    ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-8,-9+9*lid);
    ctx.quadraticCurveTo(0,-8+13*lid,8,-9+9*lid);ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawRoom(now,walking) {
  if (room==='recore') return eden.draw(now,walking);
  if (anstalt.has(room)) return anstalt.draw(now,walking);
  const bg=picture(rooms[room].art);
  // PNG dimensions arrive before the pixels. Never cache an empty wall
  // pattern over the painted dough while the bakery is still loading.
  if (!bg.naturalWidth || (room==='kruste' && !bg.complete)) {
    ctx.clearRect(0,0,1672,941);
    return;
  }
  const pose=walking ? [0,1,0,2][Math.floor(now/115)%4] : 0;
  if(room==='lieferhof'){snackVan.draw(now,bg,pose);return;}
  if (room==='obstgarten') {
    gardenScene.draw(now,pose,bg);
    if (!gardenScene.busy()) drawExits();
    return;
  }
  if (room==='traum') { dream.draw(now,pose,walking); return; }
  ctx.drawImage(bg,0,0,1672,941);
  drawDandelions();
  const {x,y,face}=player;
  if (room==='wald') {
    hank.draw(now,bg);
    drawMist(now);
    if (inventory.ringFound() && !inventory.has('annualRing')) {
      dream.ring(now);
      // The tip of the branch just above Hank's hat passes through the ring.
      ctx.save();
      ctx.translate(349,202);
      ctx.rotate(-.16);
      ctx.shadowColor='#ffc344';
      ctx.shadowBlur=6;
      ctx.lineWidth=5;
      ctx.strokeStyle='#ffcb63';
      ctx.beginPath();
      ctx.ellipse(0,0,11,17,0,-.96,Math.PI+.96);
      ctx.stroke();
      oval(9,-9,2,4+2*Math.sin(now/600),'#fff8d8',0,false);
      ctx.restore();
    }
    for(let i=0;i<38;i++) {
      const light=0.36+Math.sin(now/700+i)*0.28;
      oval((i*347+now/65)%1672,360+i*13+Math.sin(now/1200+i)*16,2,2,'rgba(255,255,255,'+light+')',0,false);
    }
    if (!inventory.has('glubschi')) drawSpider(now);
    hollow.draw(now,picture('tanya'),bg,pose);
  } else if (room==='einbruch' || room==='eingang' || room==='empfang') {
    if (room==='einbruch') drawCourtyard(now,bg);
    else if (room==='eingang') drawGrounds(now,bg);
    drawDuo(now,pose);
    if (room==='eingang' && brickFlight) drawFlyingBrick(now);
  } else {
    if (room==='gasse') {drawLaneBins(now,bg);streetCrew.draw(now,false);}
    if (room==='rathaus') {
      drawClerk(now,bg);
      drawWaitingSalesman(now);
    }
    if (room==='kruste') {
      drawBakeryLife(now,bg);
      drawBakeryGoods(now);
    }
    if (room==='wurst') {
      drawDeliFaces(now,bg);
      ctx.save();
      for (let i=0;i<7;i++) {
        const t=(now/1700+i/7)%1;
        oval(1181+Math.sin(7*t+i)*19,416-t*128,9+t*16,12+t*19,
          'rgba(255,251,222,'+(.34*Math.sin(t*Math.PI))+')',0,false);
      }
      ctx.restore();
    }
    if (room==='wohnzimmer') livingRoom.background(now);
    if(room==='wohnzimmer' && livingRoom.busy())livingRoom.tumble(now);
    else {
      oval(x,y,46,9,'#55253b44',0,false);
      drawCartoonTanya(now,now<punchUntil?3:pose,x,y,100+(y-480)*0.08,face);
    }
    if (room==='gasse') streetCrew.draw(now,true);
    if (room==='wohnzimmer') livingRoom.foreground(now);
    if (room==='gasse' || room==='kruste' || room==='rathaus' || room==='wurst' || room==='wohnzimmer') drawHitFeedback(now);
  }
  drawExits();
}
