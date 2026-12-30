// Box 23, a short arcade race and the next morning's sports page.
const motorsport = (() => {
  const link=document.querySelector('#pit-link');
  const button=document.querySelector('#punch');
  const help=document.querySelector('.controls span');
  const finish=1680, pink='#ee126e', ink='#10152a';
  const jobs=[
    [135,803,'Schlagschrauber','Tanya','Lany, wo sind die Radmuttern?'],
    [864,705,'Reifen sichern','Lany','Ach, die gehören dazu?'],
    [685,528,'Platz tauschen','Lany','Na gut. Aber die Hupe bleibt auf meiner Seite!'],
    [998,586,'Rennen starten'],
  ];
  const radio=[
    [65,'Links! Also … mein Links.'],
    [355,'Die Karte ist falsch rum. Sag ich nur.'],
    [710,'Da vorne ist eine Abkürzung! Ach nee, Kiesbett.'],
    [1110,'Wenn du bremst, holt uns der Traktor ein!'],
    [1450,'Wie kann die Taube schon wieder vor uns sein?!'],
  ];
  let phase, step, time, message, position, speed, distance, cars, bumps, brakes, elapsed;
  let collision, motor, rivalSprites, brakeButton;
  let returnRoom='stadt';
  let tanya;
  const pitArt=['garage','pit-tanya','pit-walk','charlie','ready'];
  link.onclick=()=>{
    if (room==='motorsport' && phase!=='pit') {
      stop();
      pointer=null;
      prepare();
      return;
    }
    location.hash=room==='stadt'?'motorsport':returnRoom;
  };
  function controls(label,hint) {
    button.hidden=phase==='pit' && step<3;
    button.textContent=label;
    help.textContent=hint;
    canvas.setAttribute('aria-label',rooms.motorsport.name+'. '+hint+'. Leertaste: '+label);
  }
  function prepare(from) {
    if (room==='motorsport' && from!==undefined) returnRoom=from==='lieferhof'?'lieferhof':'stadt';
    link.hidden=room!=='stadt' && room!=='motorsport';
    link.querySelector('strong').textContent=room==='stadt'?'Box 23':returnRoom==='lieferhof'?'Lieferhof':'Kirchplatz';
    if (room!=='motorsport') return;
    pitArt.forEach(name=>picture(name));
    picture('gt23');picture('racer');picture('circuit');picture('press');
    phase='pit';step=0;time=0;message=null;
    tanya={x:340,y:880,face:1,path:null,stride:0,kneel:0};
    controls('Tipp','Zum Laufen klicken · Aufgabe anklicken oder E');
  }
  function stop() {
    motor?.stop();
    motor=null;
  }
  document.addEventListener('visibilitychange',()=>{
    if (room!=='motorsport') return;
    if (document.hidden) stop();
    else if (!motor && (phase==='race' || phase==='count')) engine();
  });
  // Motor pitch follows the gear, including a small drop on upshifts.
  function engine() {
    const bus=gameAudio.sound(), ac=bus.context;
    ac.resume();
    const source=ac.createOscillator(), gain=ac.createGain(), filter=ac.createBiquadFilter();
    source.type='sawtooth';
    filter.frequency.value=350;
    gain.gain.value=0.035;
    source.connect(filter).connect(gain).connect(bus);
    source.start();
    motor=source;
  }
  function sfx(name,rate=1) {
    if (!effects.has(name)) effects.set(name,effect(name));
    const clip=effects.get(name);
    audioContext?.resume();
    activeReaction?.pause();
    activeReaction=clip;
    clip.currentTime=0;clip.playbackRate=rate;
    clip.play().catch(()=>{});
  }
  function say(name,text,duration=3.4) {
    message={name,text,until:time+duration};
  }
  function startRace() {
    if (!['circuit','racer','gt23'].every(n=>picture(n).naturalWidth)) {
      say('Lany','Moment, die Strecke wird noch aufgebaut …');
      return;
    }
    phase='count';time=0;message=null;
    link.querySelector('strong').textContent='Box 23';
    position=speed=distance=bumps=brakes=elapsed=0;
    collision=brakeButton=-10;
    cars=[0,-.58,.48,.04,-.61,.62,0].map((lane,i)=>({
      lane,at:65+i*119,paint:i,hit:false,
    }));
    controls('Bremsen','A/D oder ziehen · W Gas · S bremsen');
    engine();
  }
  function action() {
    if (phase==='pit') {
      if (step===3) startRace();
      else say('Box 23',['Hol den Schlagschrauber links unten.','Jetzt die Radmuttern am Vorderrad festziehen.','Sag Lany, wer hier fährt.'][step]);
    } else if (phase==='race') brakeButton=time+.45;
    else if (phase==='paper') startRace();
  }
  function interact() {
    if (phase==='pit') click(jobs[step][0],jobs[step][1]);
    else action();
  }
  function click(x,y) {
    if (phase==='race') return true;
    if (phase==='paper') { prepare();return false; }
    if (phase!=='pit') return false;
    if (x>1485 && y>325 && y<750) {
      say('Tanya','Charlie hat P1. Wir fahren offenbar um Platz zwei.');
      sfx('pigeon');
      return false;
    }
    if (step===3 && x>420 && x<1520 && y>309 && y<850) {
      startRace();
      return false;
    }
    if (step===3) return false;
    const selected=x<220 && y>745 ? 0 : Math.hypot(x-864,y-705)<123 ? 1 :
      x>567 && x<851 && y>266 && y<553 ? 2 : x>448 && x<1510 && y>315 && y<850 ? 3 : -1;
    if (selected===step) {
      const [tx,ty,face]=[[398,926,-1],[545,905,1],[496,792,1]][step];
      tanya.path={x:tx,y:ty,face};
    } else if (selected===2) say('Lany','Ich hab einen Führerschein. Für Einkaufswagen.');
    else if (selected===0) say('Tanya','Den hab ich schon.');
    else tanya.path={x,y};
    return false;
  }
  // Keep the boots in front of the car, with extra depth beside the rear wing.
  function floorAt(x) {
    return Math.max(655,815-(x-150),Math.min(865,680+(x-360)*.38));
  }
  function walk(dt,dx,dy) {
    const t=tanya;
    if (dx || dy) t.path={x:t.x+dx*480*dt,y:t.y+dy*310*dt};
    if (!t.path) return false;
    const x=Math.max(150,Math.min(1520,t.path.x));
    const y=Math.max(floorAt(x),Math.min(926,t.path.y));
    const dist=Math.hypot(x-t.x,y-t.y);
    const fraction=Math.min(1,480*dt/(dist || 1));
    if (x!==t.x) t.face=Math.sign(x-t.x);
    t.x+=(x-t.x)*fraction;
    t.y=Math.max(floorAt(t.x),t.y+(y-t.y)*fraction);
    t.stride+=dist*fraction;
    if (fraction===1 || !dist) {
      const {face}=t.path;
      t.path=null;
      if (face) {
        t.face=face;
        const job=jobs[step++];
        say(job[3],job[4]);
        t.kneel=time+.68;
        if (step===2) sfx('tin',1.6);
        if (step===3) controls('Start','Wagen anklicken oder Leertaste');
        return false;
      }
    }
    return dist>0;
  }
  function drawDriver(moving) {
    const t=tanya, scale=(t.y-300)/410;
    const pose=moving?Math.floor(t.stride/79)%6:time<t.kneel?5:0;
    // Align each frame at the hips and the sole of the supporting boot.
    const cx=moving?[242,754,1268,242,754,1268][pose]:pose===5?1215:252;
    const feet=moving?(pose<3?487:1001):pose===5?999:494;
    ctx.save();
    ctx.translate(t.x,t.y);
    ctx.scale(scale*t.face,scale);
    oval(-12,-5,106,13,'#160d2880',0,false);
    const sx=pose%3*512,sy=pose<3?0:512;
    ctx.drawImage(picture(moving?'pit-walk':'pit-tanya'),sx,sy,512,512,sx-cx,sy-feet,512,512);
    ctx.restore();
  }
  function drawCharlie() {
    const cycle=time%9, back=cycle>=4.5, beat=cycle%4.5;
    const progress=Math.min(1,beat/1.1);
    const x=back?1536+54*progress:1590-54*progress;
    const frame=progress===1?0:[1,0,2,0][Math.floor(progress*8)%4];
    ctx.save();
    ctx.translate(x,539+(x-1560)*.05-Math.abs(Math.sin(progress*Math.PI*4))*4);
    ctx.scale(back?-1:1,1);
    const offset=[322,360,301][frame];
    ctx.drawImage(picture('charlie'),frame*724,0,724,724,-offset*.25,-175,181,181);
    if (frame!==2 && (time%5.3>4.76 || time%8.7>8.38)) {
      const eye=(frame?1032-724:356)-offset;
      ctx.drawImage(picture('charlie'),1696,115,91,64,eye*.25-12,-146,23,16);
    }
    ctx.restore();
  }
  function watchDriver() {
    const gaze=Math.tanh((tanya.x-710)/275);
    const up=time<tanya.kneel && !tanya.path?3:0;
    ctx.save();
    // Cover the open smile below the nostrils, keeping the blush at both sides.
    const muzzle=ctx.createRadialGradient(698,439,4,698,439,19);
    muzzle.addColorStop(0,'#fff2f7');
    muzzle.addColorStop(.72,'#fce5ee');
    muzzle.addColorStop(1,'#ffe0ed00');
    oval(698,439,20,19,muzzle,0,false);
    ctx.fillStyle='#ffedf4';
    ctx.fill(new Path2D('M688 423 Q698 427 710 425 L711 437 Q705 451 695 448 Q688 441 688 423'));
    ctx.lineCap='round';
    ctx.strokeStyle='#462039';ctx.lineWidth=2.3;
    ctx.stroke(new Path2D('M690 434 Q696 432 702 435 Q706 437 709 433'));
    ctx.translate(710,411);ctx.rotate(.29);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.translate(side*19,0);
      ctx.scale(side<0 ? .73 : 1,1);
      oval(0,0,13.8,13.5,'#ffecf1',0,false);
      const lid=side<0?'M-13 0 Q-3 -3 12 1':'M-13 -2 Q0 -10 13 -7';
      const eye=new Path2D(lid+' Q14 13 1 13 Q-12 13 -13 '+(side<0?0:-2));
      ctx.fillStyle='#fffafd';ctx.fill(eye);
      ctx.save();ctx.clip(eye);
      const x=gaze*5;
      oval(x,up,8.4,11,'#220d38',0,false);
      oval(x,up+4,7.3,6,'#8e35b4',0,false);
      oval(x,up,5.6,7,'#210c38',0,false);
      oval(x+2,up+1,2.7,2.8,'white',0,false);
      oval(x-2,up+7,1.4,1.2,'#ff9fea',0,false);
      ctx.restore();
      ctx.strokeStyle='#241129';ctx.lineWidth=2.6;
      ctx.stroke(new Path2D(lid));
      ctx.lineWidth=1.8;
      ctx.stroke(new Path2D(side<0?'M-11 -7 Q-4 -8 10 -4':'M-10 -10 Q1 -17 10 -12'));
      ctx.restore();
    }
    ctx.restore();
  }
  function box(x,y,w,h,color,r=14) {
    ctx.fillStyle=color;
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function text(str,x,y,size,color='#fff',align='left',max=1600,font='system-ui') {
    ctx.fillStyle=color;ctx.textAlign=align;
    ctx.font=(font.startsWith('Impact')?'':'bold ')+size+'px '+font;
    ctx.fillText(str,x,y,max);
  }
  function dialogue(y) {
    if (!message || time>message.until) return;
    const {name,text:line}=message;
    box(318,y,1036,84,'#091123ec');
    text(name,348,y+53,30,'#ff84be','left',145);
    text(line,510,y+53,30,'white','left',812);
  }
  function garage(seated=false) {
    ctx.drawImage(picture(seated?'ready':'garage'),0,0,1672,941);
    // Both views share the same angled fascia. Keep its lettering editable.
    ctx.save();
    ctx.fillStyle='#dc1065';
    ctx.fill(new Path2D('M322 70 L759 144 L742 173 L307 107Z'));
    ctx.transform(1,.16,-.26,1,533,122);
    ctx.fillStyle='#fff5f7';
    ctx.font='900 23px Arial, sans-serif';
    ctx.textAlign='center';
    ctx.fillText('WER SPÄTER BREMST, FÄHRT LÄNGER SCHNELL',0,8,399);
    ctx.restore();
  }
  function drawPit(dt,dx,dy) {
    const moving=step<3 && walk(dt,dx,dy);
    const seated=step===3 && picture('ready').naturalWidth;
    garage(seated);
    // The cockpit illustration still contains the original stationary bird.
    if (seated) ctx.drawImage(picture('garage'),1480,332,192,218,1480,332,192,218);
    drawCharlie();
    if (!seated) watchDriver();
    for (const [i,[x,y]] of jobs.entries()) {
      if (seated && i<3) continue;
      if (i>step && (i===3 || !hints.checked)) continue;
      const active=i===step;
      if (active) oval(x,y,38+5*Math.sin(time*5),38+5*Math.sin(time*5),'#ff158059',0,false);
      oval(x,y,26,26,'#fff',0,false);
      oval(x,y,22,22,i<step?'#087860':active?pink:ink,0,false);
      text(i<step?'✓':'+',x,y+11,34,'white','center');
    }
    if (hints.checked) {
      oval(1565,552,24,24,ink,0,false);
      text('+',1565,563,34,'white','center');
    }
    if (!seated) drawDriver(moving);
    const panel=seated ? 519 : tanya.x>836 ? 38 : 1000;
    box(panel,846,634,72,'#0b1026eb');
    text(step===3?'BEREIT':step+' / 3',panel+33,893,29,'#ff82b8');
    text(jobs[step][2],panel+187,893,32);
    dialogue(seated?191:45);
  }

  // Distances in metres, lateral coordinates in fractions of the road half-width.
  function update(dt,dx,dy) {
    if (phase==='count') {
      if (time<3) return;
      phase='race';time=0;
    }
    if (phase!=='race') return;
    elapsed+=dt;
    const braking=dy>0 || time<brakeButton;
    if (braking) brakes+=dt;
    const cap=Math.abs(position)>.89 ? 28 : dy<0 ? 69 : 55;
    speed=clamp(speed+dt*(braking?-48:speed>cap?-25:18),0,69);
    const previous=distance;
    distance+=dt*speed;
    const steer=pointer ? clamp((pointer.x-836-position*740)/180,-1,1) : dx;
    position=clamp(position+dt*(steer*1.52-speed*.006*Math.sin(distance/94)),-1.03,1.03);
    for (const car of cars) {
      car.at+=dt*25;
      if (!car.hit && Math.abs(car.at-distance)<4 && Math.abs(car.lane-position)<.35) {
        car.hit=true;bumps++;collision=time;speed*=.48;
        position=clamp(position+(position>car.lane ? .28 : -.28),-1,1);
        sfx('tin',.82);
        say('Lany','Das war doch schon vorher so!',1.8);
      }
    }
    for (const [at,line] of radio) if (previous<at && distance>=at) say('Lany',line);
    if (motor) motor.frequency.setTargetAtTime(54+speed*1.6+(speed%14)*4,motor.context.currentTime,.065);
    if (distance>=finish) {
      phase='finish';time=0;message=null;stop();
      sfx('pigeon');
    }
  }
  function sprite(tint,index) {
    const layer=document.createElement('canvas');
    layer.width=500;layer.height=340;
    const c=layer.getContext('2d');
    c.filter='hue-rotate('+tint+'deg)';
    c.drawImage(picture(tint?'racer':'gt23'),260,10,1150,920,0,0,500,340);
    if (tint) {
      c.filter='none';
      c.fillStyle=ink;c.fillRect(212,224,76,45);
      c.fillStyle='white';c.font='italic bold 31px system-ui';c.textAlign='center';
      c.fillText(String(31+index),250,257);
    }
    return layer;
  }
  function carAt(x,y,w,paint) {
    oval(x,y-5,w*.53,w*.059,'#090a18aa',0,false);
    ctx.drawImage(rivalSprites[paint],x-w/2,y-w*.68,w,w*.68);
  }
  function track() {
    rivalSprites ??= [230,70,160,300,120,190,40,0].map(sprite);
    const bend=Math.sin(distance/94);
    const shift=bend*265;
    ctx.drawImage(picture('circuit'),0,58,1672,650,-58+bend*55,0,1788,365);
    const horizon=350;
    function center(p) { return 836+shift*(1-p)**2; }
    function band(a,b,l,r,color) {
      ctx.fillStyle=color;ctx.beginPath();
      ctx.moveTo(center(a)+l*a,horizon+500*a);
      ctx.lineTo(center(a)+r*a,horizon+500*a);
      ctx.lineTo(center(b)+r*b,horizon+500*b);
      ctx.lineTo(center(b)+l*b,horizon+500*b);
      ctx.fill();
    }
    const asphalt=ctx.createLinearGradient(0,horizon,0,941);
    asphalt.addColorStop(0,'#737891');asphalt.addColorStop(1,'#2d3042');
    ctx.drawImage(picture('circuit'),0,680,1672,260,0,horizon,1672,591);
    // Project successive strips and overlap their edges to avoid hairline seams.
    for(let i=0;i<148;i++) {
      const p=i/124, q=(i+1.25)/124;
      const z=distance+12*(1/Math.max(.001,q)-1);
      const stripe=Math.floor(z/4)%2===0;
      band(p,q,-760,760,asphalt);
      if (stripe) band(p,q,-760,760,'#ffffff08');
      for(const side of [-1,1]) {
        if (stripe) band(p,q,785*side,180000*side,'#33551123');
        band(p,q,745*side,815*side,stripe?'#ec2364':'#fff9ec');
        band(p,q,725*side,745*side,'#fff');
        band(p,q,530*side,570*side,'#16183138');
        if (stripe) band(p,q,236*side,249*side,'#ece8dcab');
      }
    }
    for (let i=16;i>=0;i--) {
      const p=12/(12+i*16+15-distance%16);
      for(const side of [-1,1]) {
        const x=center(p)+side*905*p,y=horizon+p*500;
        ctx.fillStyle='#252337';ctx.fillRect(x-5*p,y-175*p,10*p,175*p);
        ctx.fillStyle=(i+Math.floor(distance/16))%2?pink:'#fff';
        ctx.fillRect(x,y-175*p,side*92*p,49*p);
      }
    }
    const remaining=finish-distance;
    if (remaining<230) {
      const p=12/(12+Math.max(-2,remaining));
      for(let j=0;j<3;j++) for(let i=0;i<22;i++) {
        band(p+j*.039,p+(j+1)*.039,-748+i*68,-680+i*68,(i+j)%2?'#111':'white');
      }
    }
    for(const car of cars.slice().reverse()) {
      const z=car.at-distance;
      if (z< -2 || z>220) continue;
      const p=12/(12+z);
      carAt(center(p)+car.lane*740*p,horizon+500*p,296*p,car.paint);
    }
    const shake=phase==='race' && time-collision<.32 ? Math.sin(time*94)*12 : 0;
    carAt(836+position*740+shake,850+Math.sin(distance)*1.4,308,7);
  }
  function place() { return 2+cars.filter(c=>c.at>distance).length; }
  function raceHud() {
    box(32,26,352,92,'#0c1026ea');
    text('P'+place(),58,88,49,'#ff79b4');
    text(Math.round(speed*3.6)+' km/h',353,86,33,'white','right');
    box(1238,26,402,92,'#0c1026ea');
    text('ZIEL',1264,68,24,'#ff79b4');
    text(Math.ceil(Math.max(0,finish-distance))+' m',1612,68,29,'white','right');
    box(1265,85,347,10,'#66627b',4);
    if (distance>0) box(1265,85,347*Math.min(1,distance/finish),10,pink,4);
    if (phase==='count' || phase==='finish') {
      box(544,174,584,115,'#101327ec');
      text(phase==='count'?'START IN '+Math.ceil(3-time):'ZIEL  ·  P'+place(),836,254,64,'white','center');
    } else dialogue(143);
  }
  const stories={
    pileup:[
      ['Lackaustausch auf der Ideallinie!', 'Die anderen sind jetzt auch ein bisschen pink.'],
      ['Sieben Gegner, ein Gruppenfoto', 'Ich hab doch gesagt, alle mal zusammenrücken.'],
      ['Tanya fährt auf Tuchfühlung', 'Ich kann jetzt drei Kennzeichen auswendig.'],
      ['Box 23 sucht dringend einen Spachtel', 'Der Kotflügel war vorher schon so. Fast.'],
    ],
    braking:[
      ['Tanya entdeckt das Bremspedal!', 'Ich dachte, das ist die Fußstütze.'],
      ['Bremslichter bei Tageslicht gesichtet', 'Ich hab ein Foto. Sonst glaubt uns das keiner.'],
      ['Traktor fordert Revanche', 'Der Bauer hat beim Überholen gewunken.'],
      ['Boxenfunk meldet ungeplante Bremsung', 'Ich hatte „Brezel“ gesagt.'],
    ],
    silver:[
      ['Tanya schlägt alle außer einer Taube!', 'Nächstes Mal nehmen wir die Abkürzung durch die Luft.'],
      ['Sieben überholt. Eine flog vorbei.', 'Der hat nicht mal einen Führerschein!'],
      ['Gold geht an den einzigen Zweibeiner mit Flügeln', 'Ich leg Protest ein. Der hat die Kurve geschnitten.'],
      ['Tanya gewinnt die Bodenwertung', 'Ich hab schon zwei Flügel für den Dachgepäckträger.'],
    ],
    contact:[
      ['Ein kleiner Datscher für die Statistik', 'War das der Blinker? Da liegt er ja.'],
      ['Tanya testet den Seitenairbag', 'Der Außenspiegel zeigt jetzt nach innen.'],
      ['Nur ein Kontakt. Aber was für einer!', 'Ich hab ihm meine Nummer gegeben. Die 23.'],
      ['Einmal angeklopft, keiner macht auf', 'Beim nächsten Mal nehmen wir die Hupe.'],
    ],
    field:[
      ['Spät gebremst, lange schnell!', 'Wir waren das schnellste Einhorn.'],
      ['Beifahrer liest Karte bis zum Schluss', 'Jetzt weiß ich, wo wir hätten abbiegen müssen.'],
      ['Box 23 fährt nach Gehör', 'Bei ‚rechts‘ hat der Motor so laut gebrüllt.'],
      ['Tanya fährt, Lany führt Protokoll', 'Hab leider mit dem Klemmbrett gewunken. Alles weg.'],
      ['Rennleitung rätselt über die Streckenwahl', 'Die grüne Spur war viel breiter.'],
    ],
  };
  const captions=['CHARLIE BLEIBT AUF P1','P1 FÜR CHARLIE · MAL WIEDER','CHARLIE HOLT P1 IM TIEFFLUG',
    'P1 · CHARLIE FORDERT KÖRNER','CHARLIE AUF P1 · DAS PODIUM GURRT'];
  const pools=new Map();
  let issue=22, headline, quote, caption;
  function drawFrom(lines) {
    if (!pools.has(lines)) pools.set(lines,{remaining:[]});
    const pool=pools.get(lines);
    if (!pool.remaining.length) pool.remaining=[...lines];
    const options=pool.remaining.filter(line=>line!==pool.last);
    pool.last=options[Math.floor(Math.random()*options.length)];
    pool.remaining.splice(pool.remaining.indexOf(pool.last),1);
    return pool.last;
  }
  const ads=[
    [
      [0,'LEICHENWAGEN EXPRESS','Sie waren zu schnell?','Wir fahren langsam.'],
      [8,'LETZTE KURVE BESTATTUNGEN','Wenn der Boxenstopp','endgültig ist.'],
      [0,'FAHRDIENST FRIEDHOF','Endlich mal hinten sitzen.','Ohne Ratschläge von Lany.'],
      [8,'SARGBAU SPOILER & SOHN','Jetzt auch in Carbon.','Jedes Kilo zählt.'],
      [0,'SCHWARZFAHRTEN GMBH','Letzte Runde im Kombi.','Die Rückfahrt sparen Sie sich.'],
    ],[
      [1,'ABSCHLEPP SCHNELL','Sie nehmen die Kurve.','Wir nehmen den Rest.'],
      [2,'FAHRSCHULE KIES','Intensivkurs Kurvenlage.','Mit direktem Feldzugang.'],
      [1,'BERGUNG & CO.','Wir holen Sie da raus.','Auch in mehreren Fahrten.'],
      [5,'REIFENHOTEL','Wir lagern Ihre Sorgen.','Vier Stück, völlig abgefahren.'],
      [1,'SCHROTTPLATZ POLE POSITION','Heute noch Rennwagen.','Morgen schon Getränkedose.'],
    ],[
      [6,'DR. BREMSMANN','Therapie für Spätbremser.','Freier Termin: gestern.'],
      [7,'DR. PARAGRAF & PARTNER','Sie haben Punkte?','Wir machen ein Komma draus.'],
      [4,'PIT-ESPRESSO','Erst rast das Herz.','Dann der Rest.'],
      [6,'VISIER KLAR','Wir entfernen Fliegen.','Und letzte Zweifel.'],
      [7,'KANZLEI VOLL & MACHT','Wir fechten alles an.','Außer Charlies P1.'],
    ],
  ];
  let classifieds,report,newsprint;
  const extraReports=[
    ['Auf die Frage nach der Strategie', 'zeigte Lany auf die Rückseite', 'der Karte. Dort stand in großen', 'Buchstaben „Halt dich fest“.'],
    ['Die Boxencrew sucht weiterhin', 'einen Schlagschrauber. Zuletzt', 'war er im Funk zu hören, als', 'Lany das Fenster öffnete.'],
    ['Charlie hat die Siegerehrung', 'kurz unterbrochen. Auf der', 'Haupttribüne war jemandem', 'eine Brezel runtergefallen.'],
  ];
  const reports={
    pileup:['Die Werkstatt hat durchgezählt.', 'Alle vier Räder sind noch da.', 'Zwei davon gehören allerdings', 'dem Team aus der Nachbarbox.'],
    braking:['Kurz vor der Kurve leuchtete', 'es rot am Heck der Nummer 23.', 'Die Crew prüft noch, ob das', 'so vorgesehen war.'],
    silver:['Kein Auto kam vor Tanya ins', 'Ziel. Für Platz eins fehlte ihr', 'laut Rennleitung lediglich die', 'Zulassung für den Luftraum.'],
    contact:['Nach einer kurzen Berührung', 'tauschten die Teams Lackproben', 'und Versicherungsnummern aus.', 'Die Reihenfolge ist umstritten.'],
    field:['Tanya fuhr die Nummer 23 ins', 'Ziel. Lany fand kurz darauf den', 'Streckenplan. Er steckte unter', 'der Karte vom Pizzaservice.'],
  };
  function printIssue() {
    const category=bumps>=2 ? 'pileup' : brakes>1 ? 'braking' : place()===2 ? 'silver' :
      bumps===1 ? 'contact' : 'field';
    [headline,quote]=drawFrom(stories[category]);
    report=issue%2===0 ? reports[category] : drawFrom(extraReports);
    caption=drawFrom(captions);
    classifieds=ads.map(drawFrom);
    issue++;
  }
  function engraving(index,x,y,size) {
    const sheet=picture('press');
    if (!sheet.naturalWidth) return;
    const cell=sheet.naturalWidth/3;
    ctx.save();
    ctx.globalCompositeOperation='multiply';
    ctx.drawImage(sheet,index%3*cell,Math.floor(index/3)*cell,cell,cell,x,y,size,size);
    ctx.restore();
  }
  function paper() {
    const black='#161923', red='#a31b19', blue='#13395a', cream='#f7f1e4';
    const condensed='Impact, "Arial Narrow", sans-serif';
    function rule(x,y,w,h=2,color=black) {
      ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
    }
    function stamp(label,x,y,w,color) {
      rule(x,y,w,38,color);
      text(label,x+w/2,y+28,25,cream,'center',w-16,condensed);
    }
    if (!newsprint) {
      const tile=document.createElement('canvas');
      tile.width=tile.height=160;
      const grain=tile.getContext('2d');
      for(let i=0;i<12000;i++) {
        grain.fillStyle=i%2?'#73411409':'#fff6';
        grain.fillRect(Math.random()*160,Math.random()*160,1.8,1.2);
      }
      newsprint=ctx.createPattern(tile,'repeat');
    }
    rule(0,0,1672,941,cream);
    rule(0,0,1672,941,newsprint);
    rule(0,0,1672,9,black);
    engraving(3,56,22,121);
    text('DIE BOXENGASSEN-ZEITUNG',836,111,101,black,'center',1240,'Georgia');
    text('LOKALE NACHRICHTEN FÜR BENZIN IM BLUT UND KAFFEE IM TANK',836,152,25,red,'center',1180);
    text('1,90 €',1537,68,43,red,'center',157,condensed);
    text('INKL. KAFFEE',1537,104,19,black,'center');
    rule(44,168,1584,5);
    text('AUSGABE '+issue+'   /   RENNTAG',46,203,22,black);
    text('UNABHÄNGIG, ÜBERPARTEILICH – ABER KLAR PRO ÜBERHOLMANÖVER',836,203,21,blue,'center',880);
    text('SPORT   ·   SEITE 1',1625,203,22,black,'right');
    rule(44,215,1584);
    rule(1224,231,2,438);
    text(headline,43,304,76,black,'left',1155,condensed);
    ctx.drawImage(picture('ready').naturalWidth?picture('ready'):picture('pit'),435,307,965,468,45,327,607,294);
    text('Nr. 23   /   Tanya und Lany vor dem Start in Box 23.',45,653,23,black,'left',608,'Georgia');
    stamp('RENNBERICHT',681,327,201,red);
    text('P'+place()+'   ·   '+elapsed.toFixed(2).replace('.',',')+' Sekunden',1197,357,30,blue,'right',300);
    for(let i=0;i<report.length;i++) text(report[i],681,407+i*34,29,black,'left',512,'Georgia');
    rule(681,530,515);
    text('Lany: „'+quote+'“',681,575,30,red,'left',515,'Georgia');
    text('Überholt: '+(cars.length+2-place())+' / '+cars.length+'     Kontakte: '+bumps,681,643,28,black,'left',515);
    stamp('TAUBENSPORT',1247,232,381,blue);
    ctx.drawImage(picture('pit'),1427,315,245,418,1248,286,186,318);
    text('P1',1532,405,109,red,'center',155,condensed);
    text('Preisgeld',1532,462,29,black,'center',165,'Georgia');
    text('3,6 kg',1532,511,41,blue,'center');
    text('Krümel',1532,551,30,black,'center',152,'Georgia');
    text(caption,1437,652,30,black,'center',383,condensed);
    rule(44,683,1584,4);
    text('KLEINANZEIGEN',45,718,26,red,'left',490,condensed);
    text('ANZEIGENSCHLUSS IST VOR DER ERSTEN KURVE',1625,716,20,black,'right');
    classifieds.forEach(([icon,title,line1,line2],i)=>{
      const x=45+i*531;
      ctx.strokeStyle=black;ctx.lineWidth=2;ctx.strokeRect(x,731,520,160);
      engraving(icon,x+6,740,141);
      text(title,x+153,777,31,i===1?blue:red,'left',354,condensed);
      text(line1,x+153,822,27,black,'left',354,'Georgia');
      text(line2,x+153,858,27,black,'left',354,'Georgia');
    });
    stamp('MORGEN IN DER BGZ    ·    WER HAT DEN TRAKTOR IN DER BOXENGASSE GEPARKT?',0,903,1672,red);
  }
  function draw(dt,dx,dy) {
    if (!picture('pit').naturalWidth || (phase==='pit' &&
        !pitArt.every(name=>picture(name).naturalWidth))) {
      ctx.fillStyle=ink;ctx.fillRect(0,0,1672,941);
      text('Box 23 …',836,470,40,'white','center');return;
    }
    time+=dt;
    ctx.save();
    if (phase==='pit') drawPit(dt,dx,dy);
    else if (phase==='paper') paper();
    else {
      update(dt,dx,dy);
      track();raceHud();
      if (phase==='finish' && time>1.5) {
        printIssue();
        phase='paper';
        controls('Revanche','Zeitung anklicken für Box 23');
      }
    }
    ctx.restore();
  }
  return {prepare,stop,draw,click,action,interact};
})();
