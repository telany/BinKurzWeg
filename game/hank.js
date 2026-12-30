const hank = (() => {
  const durationQuestion=['Wie lange hankst du da schon, Hank?', 28];
  const work=['Und was machst du den ganzen Tag? Nur rumhängen?', 19];
  const opening = [
    ['Wovon träumt denn so ein Baum?', 2],
    ['Hank, kennst du Glubschi schon?', 4],
    ['Soll ich heute mal die Nachtwache übernehmen?', 6],
  ];
  const goodbye = ['Mach’s gut, Hank. Lass dich nicht hängen!', 9];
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
    16: ['Tanja? Warte mal. Ich rieche … Löwenzahn. Und einen Hauch von Tulpe. Hast du unterwegs an einer Wiese geleckt?', [
      ['Ich? Frag mal den da. Der hat die ganze Zeit den Mund offen.', 17],
      durationQuestion, work, ['Willst du mich dem Baum vorstellen?', 1],
    ]],
    17: ['Na, dann muss es wohl der Baum sein. Der hat seit gestern einen ganz üblen Mundgeruch. Ich glaub, er hat was zwischen den Jahresringen.', [
      ['Dann braucht er eine Wurzelbehandlung. Hast du noch einen?', 25],
      work, durationQuestion, goodbye,
    ]],
    18: ['Gepflückt? Hier? Tanja, das ist der erste Löwenzahn, den ich hier sehe. Sonst wächst hier höchstens die Langeweile.', [
      ['Und du hängst hier einfach nur rum?', 19],
      durationQuestion, ['Jetzt aber Ruhe. Der Baum schläft doch.', 1],
    ]],
    19: ['Was heißt hier rumhängen? Ich arbeite! Ich bin der Außenstellenleiter.', [
      ['Wie viele Stellen hast du denn unter dir?', 20],
      ['Und wann lässt du mal die Seele baumeln?', 21],
      ['Wär ein Stellenwechsel nicht mal was?', 22],
      durationQuestion,
    ]],
    20: ['Eine einzige Stelle. Die hier außen. Früher war ich mal ein ganz hohes Tier. Dann hat der Ast nachgegeben.', [
      ['Klingt nach einem klassischen Karriereknick. Willst du kündigen?', 22],
      ['Dann hast du dir Urlaub verdient.', 21], opening[2], goodbye,
    ]],
    21: ['Urlaub? Letzten Sommer war ich zwei Wochen am Meer. Jedenfalls bei Flut.', [
      ['Bei Ebbe hängst du auf dem Trockenen. Warum kündigst du nicht?', 22],
      ['Wie lange seid ihr beiden schon so verwurzelt?', 24], goodbye,
    ]],
    22: ['Ich wollte ja kündigen. Aber jedes Mal, wenn ich sage, ich hau ab, fängt der Baum an zu zittern.', [
      ['Hat er schlechte Erfahrungen mit dem Personal gemacht?', 23],
      ['Du hängst wohl doch an ihm.', 24], goodbye,
    ]],
    23: ['Der hat mal einen Holzfäller eingestellt. Der ist gleich am ersten Tag mit der Axt ins Haus gefallen.', [
      ['Der ist bestimmt längst über alle Berge. Noch einen!', 25],
      ['Wie habt ihr zwei euch eigentlich kennengelernt?', 7], goodbye,
    ]],
    24: ['Seastian und ich? Wir sind zusammen aufgewachsen. Na ja, er ist gewachsen. Ich bin nur mit hochgezogen worden.', [
      ['Wie viele Stellen hast du denn da oben?', 20],
      ['Und wie war er als kleiner Setzling?', 7], goodbye,
    ]],
    25: ['Na schön, einen noch. Was sagt ein Baum beim Abschied? Nichts. Er winkt mit dem Zaunpfahl.', [
      ['Ha! Den muss ich mir merken.', 26],
      ['Der war so flach, da stolpert nicht mal eine Wurzel drüber.', 27],
    ]],
    26: ['Jetzt lachst du. Für ihn war das ein entfernter Verwandter.', [
      ['Oh. Mein Beileid. Ich schau morgen wieder rein.', 27], goodbye,
    ]],
    27: ['Du, Tanja? Bringst du mir morgen ein Buch mit? Aber bitte keins mit einem Cliffhanger. Ich hab genug von offenen Enden.', [goodbye]],
    28: ['Wie lange ich hier hanke? Na, seit ich denken kann. Und davor hab ich hier nur so rumgehangen.', [
      work, ['Und wie lange kennst du Seastian schon?', 24],
      ['Nicht, dass ich dich noch vom Schlafen abhalte.', 1], goodbye,
    ]],
  };

  const target = document.querySelector('#hank');
  const dialog = document.querySelector('#conversation');
  const speaker = dialog.querySelector('#speaker');
  const spoken = dialog.querySelector('#spoken');
  const replies = dialog.querySelector('#replies');
  const repeat = dialog.querySelector('#repeat-line');
  let voice, replyTimer;

  // Coordinates use a 2× detail of the painted figure, starting at (160,80).
  const head=new Path2D('M90 390 Q94 353 110 346 L99 334 L146 327 L158 316 L137 316 L146 303 L110 311 L116 291 L94 292 L104 276 L88 263 L101 261 L95 245 L159 286 L161 263 Q194 222 243 226 L278 271 Q322 270 305 294 L293 299 Q306 319 289 330 L321 338 L315 342 Q345 351 338 372 L281 351 L275 370 L216 386 L202 374 L191 363 L180 380 L176 368 L149 394 L146 382 L124 398 L121 381 L106 395 L109 372Z');
  const beard=new Path2D('M193 378 L213 357 L231 365 L277 359 Q322 378 333 457 L321 452 L327 482 L317 473 L321 511 L308 499 L305 539 L291 526 L293 551 Q250 526 226 484 L207 472 L207 447 L199 452 L193 409 L184 415Z');
  const upper=new Path2D('M146 445 Q164 433 176 459 L166 473 L155 554 Q174 579 145 580 Q125 576 142 553Z');
  const fore=new Path2D('M135 575 H162 L155 663 Q168 687 144 685 Q126 685 135 668Z');
  const hand=new Path2D('M134 681 L156 681 L170 698 L172 738 L163 737 L158 763 Q113 751 134 681Z');
  let lineId=0, meter, samples, mouth=0, lastFrame=0, entered=0, lift=0;
  const mask=new Path2D();
  for(const part of [head,beard,upper,fore,hand])mask.addPath(part);
  mask.addPath(new Path2D('M134 574 L163 574 L158 675 Q187 700 163 765 Q115 764 124 711 L133 676Z'));
  function draw(now,bg) {
    const dt=Math.min(.1,(now-lastFrame)/1000);
    lastFrame=now;
    const playing=voice && !voice.paused && !voice.ended;
    const t=playing ? voice.currentTime : 0;
    let level=0;
    if (playing && meter && voiceSlider.valueAsNumber) {
      meter.getFloatTimeDomainData(samples);
      let energy=0;
      for (const v of samples) energy+=v*v;
      level=clamp((Math.sqrt(energy/samples.length)*100/voiceSlider.valueAsNumber-.004)*15,0,1);
    } else if (playing) level=.45+.32*Math.sin(t*29);
    mouth+=(level-mouth)*(1-Math.exp(-dt*22));
    const idle=(now-entered)/1000;
    const phase=dialog.open ? (lineId===28 || lineId===20 || lineId===10 ? t-.4 : -1) : (idle+12)%19-16;
    const ease=x=>{const u=clamp(x,0,1);return u*u*(3-2*u)};
    const goal=ease(phase/.55)-ease((phase-1.85)/.62);
    lift+=clamp(goal-lift,-dt*2.7,dt*2.7);
    const scratch=goal*Math.sin(phase*18);
    const tilt=.17*lift+.014*Math.sin(idle*1.65)+mouth*.035;
    const blink=Math.abs((idle%4.7)-3.4)<.085 || (lineId===4 && t>3.1 && t<3.36);

    ctx.save();
    ctx.translate(160,80);ctx.scale(.5,.5);
    function piece(mask) {
      ctx.save();ctx.clip(mask);
      ctx.drawImage(bg,160,80,220,550,0,0,440,1100);
      ctx.restore();
    }
    // Clear just the moving silhouettes with nearby bark and mist.
    ctx.save();
    ctx.clip(mask);
    ctx.drawImage(bg,167,184,35,162,80,208,269,324);
    ctx.drawImage(bg,203,296,22,170,113,432,66,340);
    ctx.restore();
    ctx.fillStyle='#100f12';
    ctx.fillRect(188,352,56,77);
    ctx.save();
    ctx.translate(184,307);ctx.rotate(tilt);ctx.translate(-184,-307);
    ctx.save();
    ctx.translate(252,362+mouth*13);ctx.rotate(-tilt*.62+.018*Math.sin(idle*2.4));ctx.translate(-252,-362);
    piece(beard);
    ctx.restore();
    piece(head);
    if (mouth>.05) {
      oval(252,372,22,2+mouth*7,'#100e10',-.1,false);
      ctx.fillStyle='#eee';
      ctx.fillRect(242,368,8,4);ctx.fillRect(252,367,7,5);
    }
    if (blink) {
      oval(233,313,19,10,'#100f11',0,false);
      oval(274,313,16,10,'#100f11',0,false);
      ctx.strokeStyle='#b9b9b9';ctx.lineWidth=2;
      ctx.stroke(new Path2D('M217 312 Q235 319 249 312 M260 312 Q274 318 288 311'));
    }
    ctx.restore();
    // Rotate each bone around its own joint. The fingers lag the elbow.
    ctx.save();
    ctx.translate(160,456);ctx.rotate(lift*2.08);ctx.translate(-160,-456);
    piece(upper);
    ctx.translate(148,574);ctx.rotate(2.13*lift+.065*scratch);ctx.translate(-148,-574);
    piece(fore);
    ctx.translate(145,682);ctx.rotate(-.07*lift+.18*scratch);ctx.translate(-145,-682);
    piece(hand);
    ctx.restore();

    ctx.restore();
  }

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
    if (id===16 && inventory.pickedFlowerX()!=null)
      answers.splice(1,0,['Ich hab hier nur einen Löwenzahn gepflückt!',18]);
    if (id===1) answers.push(durationQuestion,work);
    if ((id===1 || id===16) && inventory.has('annualRing')) answers.push(['Hank, schau mal, was Glubschi im Baum gefunden hat!', 10]);
    const choices = answers.map(([answer, next]) => [answer, () => {
      if (next===13 && !inventory.giveRing()) return close();
      show('Tanja', answer, []);
      // Allow reading time until Tanja's recordings supply the timing.
      const duration = Math.max(1400, 350 + answer.split(/\s+/).length * 300);
      replyTimer = setTimeout(() => speak(next), duration);
    }]);
    if (!choices.length) choices.push(['Zurück in den Wald', close]);
    show('Hank', line, choices);
    const play = () => {
      lineId=id;
      voice=playClip('hank-' + id, 1, 'voice');
      if (!meter && location.protocol!=='file:') {
        const bus=gameAudio.voice();
        meter=bus.context.createAnalyser();
        meter.fftSize=1024;
        samples=new Float32Array(meter.fftSize);
        bus.connect(meter);
      }
    };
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
    speak(offer ? 10 : 16);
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
    if (/^[1-6]$/.test(e.key)) {
      e.preventDefault();
      replies.children[Number(e.key)-1]?.click();
    }
  };
  return {
    start, draw, active: () => dialog.open,
    enter() {
      lift=mouth=0;
      entered=performance.now();
      target.hidden = false;
    },
    leave() { close(); target.hidden = true; },
  };
})();
