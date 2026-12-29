const menu = document.querySelector('nav');
const scene = document.querySelector('#scene');
const line = scene.querySelector('p');
const start = document.querySelector('#start');
const settings = document.querySelector('dialog');
const hints = document.querySelector('#hints');
let ready = false;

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
  line.textContent = ready
    ? '„Bin kurz weg.“ Ich ziehe mich hoch. Unter mir heult ein Motor auf. — Ende des Prologs'
    : 'Meine Hand greift ins Leere. Nur ein kleiner heller Fleck tanzt auf der Scheibe.';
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
