const hank = (() => {
  const opening = [
    ['Wovon träumt denn so ein Baum?', 2],
    ['Glubschi, guck mal, wer da hängt!', 4],
    ['Soll ich heute mal die Nachtwache übernehmen?', 6],
  ];
  const goodbye = ['Schlaf gut, Hank. Ich bin kurz weg.', 9];
  const lines = {
    1: ['Psst! Nicht so laut. Ich hab den Baum gerade erst zum Einschlafen gebracht.', opening],
    2: ['Er redet im Schlaf. Gestern hat er mir seinen ganzen Stammbaum aufgezählt.', [
      ['Den ganzen? Mit allen Zweigstellen?', 3],
      ['Dann bleib ich lieber wach. Soll ich dich ablösen?', 6],
    ]],
    3: ['Bis zur letzten Verästelung. Und dann kam der Frühling. Jetzt hat er wieder Nachwuchs.', [
      ['Astrein. Jetzt hast du einen ganzen Kindergarten.', 8],
      opening[1], goodbye,
    ]],
    4: ['Die Kleine da? Die hat mich vorhin angeblinzelt. Ich hab zurückgeblinzelt. Seitdem sind wir verlobt.', [
      ['Hank! Die hat doch nur was im Auge!', 5],
      ['Soll ich dich für die Hochzeitsreise ablösen?', 6],
    ]],
    5: ['Na hör mal! Ich hab sogar schon die Ringe. Der Baum hat ein paar Jahresringe übrig.', [
      ['Ich schmeiß mich weg. Glubschi im Brautkleid!', 8],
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
      ['Na gut. Aber diesmal erzählst du mir was vom Baum.', 2],
      opening[1], goodbye,
    ]],
    9: ['Bis bald, Tanja. Und wenn dich jemand fragt, ich bin kurz weg.', []],
  };

  const target = document.querySelector('#hank');
  const dialog = document.querySelector('#conversation');
  const speaker = dialog.querySelector('#speaker');
  const spoken = dialog.querySelector('#spoken');
  const replies = dialog.querySelector('#replies');
  const repeat = dialog.querySelector('#repeat-line');
  let voice;

  function stop() {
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
    replies.firstChild.focus({preventScroll:true});
    dialog.scrollTop = 0;
  }

  function speak(id) {
    const [line, options] = lines[id];
    const choices = options.map(([answer, next]) => [answer, () => {
      // Leave space for Tanja to deliver her own line live.
      show('Tanja', answer, [
        ['Hank antwortet →', () => speak(next)],
        ['Anders antworten', () => speak(id)],
      ]);
    }]);
    if (!choices.length) choices.push(['Zurück in den Wald', close]);
    show('Hank', line, choices);
    const play = () => { voice = playClip('hank-' + id, 1, 'voice'); };
    repeat.onclick = play;
    play();
  }

  function start() {
    keys.clear();
    pointer = null;
    babyClip?.pause();
    dialog.showModal();
    softenForestMusic(true);
    speak(1);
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
    if (/^[123]$/.test(e.key)) {
      e.preventDefault();
      replies.children[Number(e.key)-1]?.click();
    }
  };
  return {
    start, active: () => dialog.open,
    enter() {
      target.hidden = false;
      target.classList.toggle('marked', hints.checked);
    },
    leave() { close(); target.hidden = true; },
  };
})();
