const menu = document.querySelector('nav');
const scene = document.querySelector('#scene');
const line = scene.querySelector('p');
const start = document.querySelector('#start');
const settings = document.querySelector('dialog[aria-labelledby=heading]');
let ready = false;

// Audio clips use separate Web Audio buses for effects, speech and music.
let audioContext;
function volumeChannel(id) {
  const slider = document.getElementById(id);
  const output = document.querySelector(`output[for="${id}"]`);
  const key = `bkw.volume.${id}`;
  let bus;
  try {
    const saved = localStorage.getItem(key);
    if (/^(100|[1-9]?\d)$/.test(saved)) slider.value = saved;
  } catch { /* Storage is optional. */ }

  function update() {
    output.value = `${slider.value} %`;
    slider.setAttribute('aria-valuetext', output.value);
    if (bus) bus.gain.value = slider.valueAsNumber / 100;
  }
  update();
  slider.addEventListener('input', () => {
    update();
    try {
      localStorage.setItem(key, slider.value);
    } catch { /* Keep the setting for this session. */ }
  });

  // Create the context only when the game needs audio after a user gesture.
  return () => {
    if (!bus) {
      audioContext ??= new AudioContext();
      bus = audioContext.createGain();
      update();
      bus.connect(audioContext.destination);
    }
    return bus;
  };
}
const gameAudio = {
  sound: volumeChannel('sound'),
  voice: volumeChannel('voice'),
  music: volumeChannel('music'),
  hit: playHit,
};

// Relative to the unchanged slap. Trim longer and sharper reactions more.
const effectDb = {
  'duct-plush': -12, 'duct-creak': -6, 'duct-cloth': -1, 'duct-vent': -2,
  'provence-intro': -10.46, spitfires: -10.46, 'french-fog': -10.46, triumph: -10.46,
  rise: -26, 'market-music': -5, prim: -17, 'nadel-und-faden': -15.6, 'dream-lake': -9,
  'shop-bell': -11,
  // Keep the seated man's replies around -23 LUFS, just below the market voices.
  'sessel-1': -4, 'sessel-2': -3, 'sessel-3': -3, 'sessel-4': -2.5,
  'sessel-5': -4, 'sessel-6': -3.5, 'sessel-7': -4,
  rollladen: -8, scherben: -7, schuss: -7, magazin: -3, piks: -8,
  diesel: -6, horn: -6,
  tracks: -4, impact: -5,
  garden: -2, coo: -13, squeak: -14, snip: -3, sputter: -5, rustle: -4,
  dada: -14, gugu: -12, pedro: -14,
  lettuce: -6, engine: -8, vendor: -6, baker: -9, pigeon: -9,
  water: -6, tin: -3, mail: -12, flower: -11, burst: -9,
};
const soundSlider = document.querySelector('#sound');
const voiceSlider = document.querySelector('#voice');
function effect(name, channel='sound', spatial=null) {
  const clip = new Audio(gameAsset('game/' + name + '.mp3'));
  const gain = 10 ** ((effectDb[name] ?? 0) / 20);
  // Local file previews cannot reliably route media through Web Audio.
  if (location.protocol === 'file:') {
    const slider = document.getElementById(channel);
    const sync = () => { clip.volume = gain * slider.valueAsNumber / 100 * (spatial?.level ?? 1); };
    if (spatial) spatial.move = level => { spatial.level=level; sync(); };
    slider.addEventListener('input', sync);
    sync();
  } else {
    const bus = gameAudio[channel]();
    const trim = bus.context.createGain();
    trim.gain.value = gain;
    bus.context.createMediaElementSource(clip).connect(trim);
    if (spatial) {
      const pan=bus.context.createStereoPanner();
      trim.connect(pan).connect(bus);
      spatial.move = (level,position) => {
        trim.gain.setTargetAtTime(gain*level,bus.context.currentTime,.06);
        pan.pan.setTargetAtTime(position,bus.context.currentTime,.06);
      };
    } else trim.connect(bus);
  }
  return clip;
}

const provenceMusic=(()=>{
  const tracks=new Map();
  let active;
  function sync(){
    if(!active)return;
    if(document.hidden){active.pause();return}
    if(navigator.userActivation?.hasBeenActive===false)return;
    if(audioContext?.state==='suspended')audioContext.resume();
    if(active.paused&&!active.ended)active.play().catch(()=>{});
  }
  function play(name){
    active?.pause();
    active=null;
    if(!name)return;
    if(!tracks.has(name))tracks.set(name,effect(name,'music'));
    active=tracks.get(name);
    active.loop=name==='spitfires'||name==='french-fog';
    active.currentTime=0;
    sync();
  }
  function victory(){
    const squareMusic=active;
    play('triumph');
    const cue=active;
    cue.onended=cue.onerror=()=>{
      if(active!==cue)return;
      active=squareMusic;
      sync();
    };
  }
  return {play,sync,victory};
})();

let marketMusic, titleMusic, forestMusic, ednaMusic, dreamMusic;
const marketLevel = {level:1};
const forestLevel = {level:1};
function softenForestMusic(talking) {
  forestLevel.level = talking ? .32 : 1;
  forestLevel.move?.(forestLevel.level, 0);
}
function syncMusic() {
  provenceMusic.sync();
  const title=!room && !document.hidden;
  const playing=!document.hidden && navigator.userActivation?.hasBeenActive!==false;
  const market=playing && canPunch();
  const forest=playing && room==='wald';
  const dreaming=playing && room==='traum';
  const edna=playing && chapters.ednaRoom(room) && !partyRadio.active();
  if (!title) titleMusic?.pause();
  if (!market) marketMusic?.pause();
  if (!forest) forestMusic?.pause();
  if (!dreaming) dreamMusic?.pause();
  if (!edna) ednaMusic?.pause();
  if (!title && !market && !forest && !edna && !dreaming) return;

  const clip=forest ? (forestMusic ??= effect('prim','music',forestLevel))
                   : dreaming ? (dreamMusic ??= effect('dream-lake','music'))
                   : edna ? (ednaMusic ??= effect('nadel-und-faden','music'))
                   : title ? (titleMusic ??= effect('rise','music'))
                   : (marketMusic ??= effect('market-music','music',marketLevel));
  clip.loop=true;
  if (audioContext?.state==='suspended' && navigator.userActivation?.hasBeenActive!==false) {
    audioContext.resume();
  }
  if (clip.paused) clip.play().catch(error => {
    if (!['NotAllowedError','AbortError'].includes(error.name)) console.warn(error);
  });
}
window.addEventListener('pointerdown', syncMusic);
window.addEventListener('pointerup', syncMusic);
window.addEventListener('keydown', e => { if (!e.repeat) syncMusic(); });
document.addEventListener('visibilitychange', syncMusic);

function ringDoorBell() {
  if (soundSlider.valueAsNumber) playClip('shop-bell');
}

function speakLine(name, dialogue) {
  if (!voiceSlider.valueAsNumber) return;
  const clip = playClip(dialogue.recording,1,'voice');
  activeReaction = clip;
  clip.onplaying = () => {
    if (Number.isFinite(clip.duration)) {
      dialogue.until = Math.max(dialogue.until ?? 0, performance.now() + clip.duration*1000 + 100);
    }
  };
  clip.onerror = () => {
    if (activeReaction === clip && soundSlider.valueAsNumber) activeReaction = playClip(name);
  };
}
const effects = new Map();
let activeReaction, reactionTimer, lidTimer;
function getClip(name,channel='sound') {
  if (!effects.has(name)) effects.set(name, effect(name,channel));
  return effects.get(name);
}
function playClip(name, rate=1, channel='sound') {
  const clip = getClip(name,channel);
  audioContext?.resume();
  clip.preservesPitch=false;
  clip.playbackRate=rate;
  clip.currentTime=0;
  clip.play().catch(error => {
    if (error.name !== 'AbortError') console.warn(error);
  });
  return clip;
}

function playHit(name, rate=1, dialogue=null) {
  stopReaction();
  if (soundSlider.valueAsNumber) playClip('slap');
  if (name==='tin' && dialogue) {
    // The impact and the lid landing belong to the effects channel.
    if (soundSlider.valueAsNumber) {
      playClip('tin',.72);
      lidTimer = setTimeout(() => playClip('tin',1.18), 215);
    }
    if (voiceSlider.valueAsNumber) reactionTimer = setTimeout(() => speakLine(name,dialogue), 360);
  } else if (dialogue && voiceSlider.valueAsNumber) {
    reactionTimer = setTimeout(() => speakLine(name,dialogue), 150);
  } else if (soundSlider.valueAsNumber) {
    reactionTimer = setTimeout(() => {
      activeReaction = playClip(name,rate);
      if (name==='pedro' && marketMusic) {
        marketMusic.muted=true;
        activeReaction.onended=activeReaction.onerror=()=>{ marketMusic.muted=false; };
      }
    }, 100);
  }
}

const samples = ['lettuce','engine','vendor','baker','pigeon','water','tin','mail','flower','rustle','burst','meow','mower'];
let sampleIndex = 0;
document.querySelector('#test-hit').onclick = () => playHit(samples[sampleIndex++ % samples.length]);
function stopReaction() {
  if (marketMusic && activeReaction && activeReaction===effects.get('pedro')) marketMusic.muted=false;
  clearTimeout(lidTimer);
  effects.get('tin')?.pause();
  clearTimeout(reactionTimer);
  reactionTimer = null;
  activeReaction?.pause();
  activeReaction = null;
}
settings.addEventListener('close', stopReaction);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopReaction();
});
window.addEventListener('hashchange', stopReaction);

const settingsButton=document.querySelector('#settings');
const resumeButton=document.querySelector('#resume');
function roomName(id) {
  switch(id){
    case 'garagenhof': return 'garage';
    case 'lager': return 'waschkueche';
    case 'motorsport': return 'box';
    case 'stadt': return 'kirchplatz';
    case 'wursthausen': return 'markt';
    case 'waschhof':
    case 'ausbruch': return 'einbruch';
    case 'negativ': return 'eingang';
    default: return id;
  }
}
try {
  if (localStorage.getItem('bkw.visited.stadt')==='1' && !localStorage.getItem('bkw.visited.kirchplatz'))
    localStorage.setItem('bkw.visited.kirchplatz','1');
} catch { /* Session only. */ }
let lastRoom='';
try { lastRoom=roomName(localStorage.getItem('bkw.lastRoom') || ''); } catch { /* Session only. */ }
function rememberRoom(current) {
  if (current) {
    lastRoom=current;
    try { localStorage.setItem('bkw.lastRoom',current); } catch { /* Session only. */ }
  }
  resumeButton.hidden=!Object.hasOwn(rooms,lastRoom);
  if (!resumeButton.hidden) {
    resumeButton.title=rooms[lastRoom].name;
    resumeButton.setAttribute('aria-label','Wiedereintauchen – '+rooms[lastRoom].name);
  }
}
resumeButton.onclick=()=>{ if (Object.hasOwn(rooms,lastRoom)) location.hash=lastRoom; };
settingsButton.onclick = () => settings.showModal();
const menuOptions=[start,resumeButton,document.querySelector('#chapters'),settingsButton];
for (const option of menuOptions) {
  option.onpointerenter=()=>{ if (!settings.open) option.focus({preventScroll:true}); };
}
document.addEventListener('keydown', event => {
  if (menu.hidden || menu.closest('main').hidden || document.querySelector("dialog[open]") || menu.inert || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key==='ArrowDown' || event.key==='ArrowUp') {
    event.preventDefault();
    const options=menuOptions.filter(option=>!option.hidden);
    const index=Math.max(0,options.indexOf(document.activeElement));
    const offset=event.key==='ArrowDown' ? 1 : -1;
    options[(index+offset+options.length)%options.length].focus();
  } else if (event.key==='Enter' && document.activeElement===document.body) {
    (resumeButton.hidden ? start : resumeButton).click();
  }
});
start.onclick = async () => {
  if (menu.inert) return;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    menu.inert = true;
    const origin = location.hash;
    await Promise.all(Array.from({length: 7}, async (_, i) => {
      const seed = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      seed.classList.add('seed');
      seed.setAttribute('viewBox','0 0 24 24');
      seed.innerHTML = '<path d="M4 23 Q12 17 13 9 L4 6 M13 9 L8 2 M13 9 V0 M13 9 L18 2 M13 9 L23 6"/>';
      menu.append(seed);
      const flight = seed.animate([
        {left:'5%', top:'33%', opacity:0},
        {left:'33%', top:15+i+'%', opacity:1, transform:'rotate(24deg)', offset:.37},
        {left:'65%', top:3+i*1.6+'%', opacity:1, transform:'rotate(-15deg)', offset:.7},
        {left:'91%', top:17+i*3+'%', opacity:0, transform:'scale(.25) rotate(110deg)'}
      ], {duration:720, delay:i*33, fill:'both', easing:'ease-in-out'});
      await flight.finished;
      seed.remove();
    }));
    menu.inert = false;
    if (location.hash !== origin) return;
  }
  // A new document also clears scene timers, animations and in-memory puzzles.
  // Leave audio preferences and unrelated applications on this origin alone.
  try {
    for (const key of Object.keys(localStorage)) {
      if (/^bkw\.(?:inventory$|lastRoom$|(?:chapter|visited|done)\.)/.test(key)) {
        localStorage.removeItem(key);
      }
    }
  } catch { /* With storage disabled the game only has in-memory state. */ }
  history.replaceState(null,'','#markt');
  location.reload();
};

function openWindowPrologue() {
  menu.hidden = true;
  scene.hidden = false;
  ready = false;
  line.textContent = 'Tanya: „Seit wann hat mein Fenster Klettergriffe? Ciri, siehst du das auch?“';
  scene.querySelector('.cat').focus({preventScroll: true});
}
scene.querySelector('.cat').onclick = () => {
  line.textContent = 'Ciri stupst das Einhorn an. Dann folgt ihr Blick dem Licht über Tanyas Schulter.';
};
scene.querySelector('.moth').onclick = () => {
  ready = true;
  line.textContent = 'Die Motte landet auf dem rosa Griff. Zum ersten Mal spüre ich rauen Stein unter den Fingern.';
};
scene.querySelector('.hold').onclick = () => {
  if (ready) location.hash = 'markt';
  else line.textContent = 'Meine Hand greift ins Leere. Nur ein kleiner heller Fleck tanzt auf der Scheibe.';
};
function returnToMenu() {
  scene.hidden = true;
  menu.hidden = false;
  start.focus();
}
document.querySelector('#back').onclick = returnToMenu;
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !scene.hidden) returnToMenu();
});
