const hank = (() => {
  const opening = [
    ['Wovon träumt denn so ein Baum?', 2],
    ['Hank, kennst du Glubschi schon?', 4],
    ['Soll ich heute mal die Nachtwache übernehmen?', 6],
  ];
  const goodbye = ['Schlaf gut, Hank. Ich bin kurz weg.', 9];
  const keepRing = ['Warte, ich behalte ihn erst mal.', 15];
  const lines = {
    1: ['Psst! Nicht so laut. Ich hab den Baum gerade erst zum Einschlafen gebracht.', opening],
    2: ['Von seiner Familie! Gestern hat er mir im Schlaf den ganzen Stammbaum aufgezählt.', [
      ['Den ganzen? Mit allen Zweigstellen?', 3],
      ['Dann bleib ich lieber wach. Soll ich dich ablösen?', 6],
    ]],
    3: ['Bis zur letzten Verästelung. Und dann kam der Frühling. Jetzt hat er wieder Nachwuchs.', [
      ['Ein ganzer Kindergarten! Ich muss los, bevor alle wach werden.', 8],
      opening[1], goodbye,
    ]],
    4: ['Die Kleine da? Die hat mich vorhin angeblinzelt. Ich hab zurückgeblinzelt. Seitdem sind wir verlobt.', [
      ['Hank! Die hat doch nur was im Auge!', 5],
      ['Soll ich dich für die Hochzeitsreise ablösen?', 6],
    ]],
    5: ['Na hör mal! Ich hab sogar schon die Ringe. Der Baum hat ein paar Jahresringe übrig.', [
      ['Glubschi im Brautkleid! Ich muss weg, sonst lach ich den Baum wach.', 8],
      opening[0], goodbye,
    ]],
    6: ['Du willst mich ablösen? Lieb gemeint. Aber ich häng an dem alten Kerl.', [
      ['Wie lange kennt ihr euch eigentlich schon?', 7],
      opening[1], goodbye,
    ]],
    7: ['Als ich hier ankam, war das ein Zweig. Ich hab ihm jeden Abend was vorgelesen.', [
      ['Wenn du jetzt „Das Dschungelbuch“ sagst, geh ich.', 8],
      opening[0], goodbye,
    ]],
    8: ['Ach, bleib doch noch ein bisschen. Wenn du lachst, raschelt er immer so schön.', [
      ['Na gut. Und wovon träumt er jetzt?', 2],
      opening[1], goodbye,
    ]],
    9: ['Bis bald, Tanja. Und wenn dich jemand fragt, ich bin kurz weg.', []],
    10: ['Moment mal. Den Ring kenn ich doch! Steht da innen noch was drin?', [
      ['„Für immer und einen Herbst.“ Wieso ausgerechnet einen Herbst?', 11],
      ['Ja. Aber für wen ist er? Doch nicht für Glubschi?', 12],
      keepRing,
    ]],
    11: ['Na, im Herbst lässt er doch alles fallen. Mich hat er immer festgehalten.', [
      ['Ach, der Ring ist für ihn?', 12],
      keepRing,
    ]],
    12: ['Für den Baum natürlich! Der alte Angeber schenkt mir jedes Jahr einen. Jetzt bin ich mal dran.', [
      ['Hier, Hank. Steck ihn ihm an. Ich halt die Zweige.', 13],
      keepRing,
    ]],
    13: ['Danke, Tanja. Na, mein Alter? Gib mal den kleinen Ast her. Den da. Ja, genau.', [
      ['Und? Passt er oder müssen wir ihn umtopfen?', 14],
    ]],
    14: ['Er passt! Und guck mal, wie er mit den Blättern wackelt. Der freut sich.', [
      ['Dann lass ich euch beide mal allein.', 9],
    ]],
    15: ['Lass dir Zeit. Der läuft mir schon nicht weg. Hoff ich.', []],
  };

  const target = document.querySelector('#hank');
  const dialog = document.querySelector('#conversation');
  const speaker = dialog.querySelector('#speaker');
  const spoken = dialog.querySelector('#spoken');
  const replies = dialog.querySelector('#replies');
  const repeat = dialog.querySelector('#repeat-line');
  let voice, replyTimer;

  function stop() {
    clearTimeout(replyTimer);
    voice?.pause();
    voice = null;
  }

  function show(name, text, buttons) {
    stop();
    speaker.textContent = name;
    spoken.textContent = text;
    repeat.hidden = name !== 'Hank';
    replies.replaceChildren();
    for (const [label, action] of buttons) {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = action;
      replies.append(button);
    }
    (replies.firstChild ?? dialog).focus({preventScroll:true});
    dialog.scrollTop = 0;
  }

  function speak(id) {
    const [line, options] = lines[id];
    const answers = [...options];
    if (id===1 && inventory.has('annualRing')) answers.push(['Hank, schau mal, was Glubschi im Baum gefunden hat!', 10]);
    const choices = answers.map(([answer, next]) => [answer, () => {
      if (next===13 && !inventory.giveRing()) return close();
      show('Tanja', answer, []);
      // Allow reading time until Tanja's recordings supply the timing.
      const duration = Math.max(1400, 350 + answer.split(/\s+/).length * 300);
      replyTimer = setTimeout(() => speak(next), duration);
    }]);
    if (!choices.length) choices.push(['Zurück in den Wald', close]);
    show('Hank', line, choices);
    const play = () => { voice = playClip('hank-' + id, 1, 'voice'); };
    repeat.onclick = play;
    play();
  }

  function start() {
    const offer = inventory.selected()==='annualRing' && inventory.has('annualRing');
    inventory.deselect();
    keys.clear();
    pointer = null;
    babyClip?.pause();
    dialog.showModal();
    softenForestMusic(true);
    speak(offer ? 10 : 1);
  }
  function close() {
    if (!dialog.open) return;
    stop();
    softenForestMusic(false);
    dialog.close();
    if (room === 'wald') canvas.focus({preventScroll:true});
  }
  target.onclick = start;
  dialog.querySelector('#end-talk').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onkeydown = e => {
    if (e.repeat && ['Enter', 'Space'].includes(e.code)) e.preventDefault();
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (/^[1-4]$/.test(e.key)) {
      e.preventDefault();
      replies.children[Number(e.key)-1]?.click();
    }
  };
  return {
    start, active: () => dialog.open,
    enter() {
      target.hidden = false;
    },
    leave() { close(); target.hidden = true; },
  };
})();
