const menu = document.querySelector('nav');
const scene = document.querySelector('#scene');
const line = scene.querySelector('p');
const start = document.querySelector('#start');
const settings = document.querySelector('dialog');
const hints = document.querySelector('#hints');
let ready = false;

// All future playback goes through one of these two Web Audio buses.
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
  music: volumeChannel('music'),
  hit: playHit,
};

// Local file previews cannot reliably route media through Web Audio.
const soundSlider = document.querySelector('#sound');
function effect(name) {
  const clip = new Audio(gameAsset('game/' + name + '.mp3'));
  if (location.protocol === 'file:') {
    const sync = () => { clip.volume = soundSlider.valueAsNumber / 100; };
    soundSlider.addEventListener('input', sync);
    sync();
  } else {
    const bus = gameAudio.sound();
    bus.context.createMediaElementSource(clip).connect(bus);
  }
  return clip;
}

let slap, reactions, lastReaction, reactionTimer;
function playHit() {
  if (!soundSlider.valueAsNumber) return;
  slap ??= effect('slap');
  reactions ??= ['giggle', 'chuckle', 'laugh'].map(effect);
  audioContext?.resume();
  slap.currentTime = 0;
  slap.play().catch(console.warn);
  if (reactionTimer || (lastReaction && !lastReaction.paused)) return;

  const choices = reactions.filter(clip => clip !== lastReaction);
  reactionTimer = setTimeout(() => {
    reactionTimer = null;
    if (!soundSlider.valueAsNumber) return;
    lastReaction = choices[Math.floor(Math.random() * choices.length)];
    lastReaction.currentTime = 0;
    lastReaction.play().catch(console.warn);
  }, 180 + Math.random() * 140);
}

document.querySelector('#test-hit').onclick = playHit;
settings.addEventListener('close', () => {
  clearTimeout(reactionTimer);
  reactionTimer = null;
  lastReaction?.pause();
});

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
document.querySelector('#settings').onclick = () => settings.showModal();
start.onclick = () => {
  menu.hidden = true;
  scene.hidden = false;
  ready = false;
  line.textContent = 'Tanya: „Seit wann hat mein Fenster Klettergriffe? Ciri, siehst du das auch?“';
  scene.querySelector('.cat').focus({preventScroll: true});
};
scene.querySelector('.cat').onclick = () => {
  line.textContent = 'Ciri stupst das Einhorn an. Dann folgt ihr Blick dem Licht über Tanyas Schulter.';
};
scene.querySelector('.moth').onclick = () => {
  ready = true;
  line.textContent = 'Die Motte landet auf dem rosa Griff. Zum ersten Mal spüre ich rauen Stein unter den Fingern.';
};
scene.querySelector('.hold').onclick = () => {
  if (ready) location.hash = 'wursthausen';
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
