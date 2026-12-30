const menu = document.querySelector('nav');
const scene = document.querySelector('#scene');
const line = scene.querySelector('p');
const start = document.querySelector('#start');
const settings = document.querySelector('dialog');
const hints = document.querySelector('#hints');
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
  diesel: -6, horn: -6,
  garden: -2, coo: -10, squeak: -11, snip: -3, sputter: -5,
  dada: -14, gugu: -12, pedro: -14,
  lettuce: -6, engine: -8, vendor: -6, baker: -9, pigeon: -9,
  water: -6, tin: -3, mail: -12, flower: -11, burst: -9,
};
const soundSlider = document.querySelector('#sound');
const voiceSlider = document.querySelector('#voice');
function effect(name, channel='sound') {
  const clip = new Audio(gameAsset('game/' + name + '.mp3'));
  const gain = 10 ** ((effectDb[name] ?? 0) / 20);
  // Local file previews cannot reliably route media through Web Audio.
  if (location.protocol === 'file:') {
    const slider = document.getElementById(channel);
    const sync = () => { clip.volume = gain * slider.valueAsNumber / 100; };
    slider.addEventListener('input', sync);
    sync();
  } else {
    const bus = gameAudio[channel]();
    const trim = bus.context.createGain();
    trim.gain.value = gain;
    bus.context.createMediaElementSource(clip).connect(trim).connect(bus);
  }
  return clip;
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
let activeReaction, reactionTimer;
function playClip(name, rate=1, channel='sound') {
  if (!effects.has(name)) effects.set(name, effect(name,channel));
  const clip = effects.get(name);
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
  if (dialogue && voiceSlider.valueAsNumber) {
    reactionTimer = setTimeout(() => speakLine(name,dialogue), 150);
  } else if (soundSlider.valueAsNumber) {
    reactionTimer = setTimeout(() => {
      activeReaction = playClip(name,rate);
    }, 100);
  }
}

const samples = ['lettuce','engine','vendor','baker','pigeon','water','tin','mail','flower','burst','meow','mower'];
let sampleIndex = 0;
document.querySelector('#test-hit').onclick = () => playHit(samples[sampleIndex++ % samples.length]);
function stopReaction() {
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

try {
  hints.checked = localStorage.getItem('bkw.hints') !== 'off';
} catch { /* Storage is optional. */ }
function showHints() {
  scene.classList.toggle('hints', hints.checked);
}
showHints();
hints.onchange = () => {
  showHints();
  try {
    localStorage.setItem('bkw.hints', hints.checked ? 'on' : 'off');
  } catch { /* Keep the setting for this session. */ }
};
const settingsButton=document.querySelector('#settings');
menu.style.setProperty('--title-art','url("'+document.querySelector('main > img').src+'")');
settingsButton.onclick = () => settings.showModal();
for (const option of [start,settingsButton]) {
  option.onpointerenter=()=>{ if (!settings.open) option.focus({preventScroll:true}); };
}
document.addEventListener('keydown', event => {
  if (menu.hidden || settings.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key==='ArrowDown' || event.key==='ArrowUp') {
    event.preventDefault();
    (event.key==='ArrowDown' ? settingsButton : start).focus();
  } else if (event.key==='Enter' && document.activeElement===document.body) {
    start.click();
  }
});
start.onclick = () => { location.hash = 'markt'; };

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
