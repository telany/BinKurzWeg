// Box 23, qualifying, race weekend and the next morning's sports page.
const motorsport = (() => {
  const link=document.querySelector('#pit-link');
  const button=document.querySelector('#punch');
  const help=document.querySelector('.controls span');
  const pink='#ee126e', ink='#10152a';
  const jobs=[
    [135,803,'Schlagschrauber','Tanya','Lany, wo sind die Radmuttern?'],
    [864,705,'Reifen sichern','Lany','Ach, die gehören dazu?'],
    [685,528,'Platz tauschen','Lany','Na gut. Aber die Hupe bleibt auf meiner Seite!'],
    [998,586,'Reifen wählen'],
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
  let tanya;
  const taunts=[
    'P1 steht für „Probier’s noch mal“.','Deine Faust ist gerade Zweite geworden.',
    'War das der Schlag oder die Einführungsrunde?','Bei dir hat sogar die Luft gewonnen.',
    'Ich hab nicht mal den zweiten Fuß gebraucht.','Boxenstopp heißt nicht, dass du boxen sollst.',
    'Schlag doch da hin, wo ich gleich nicht bin.','Soll ich kurz die Handbremse anziehen?',
    'Mein Rückspiegel sagt, du bist gleich da.','Gurr mal, wer immer noch Erster ist!',
    'Fotofinish! Warte, du bist gar nicht mit drauf.','Du hast da was getroffen. Eine Entscheidung.'
  ];
  let lines=[],lastLine,miss;
  function quip(){
    if(!lines.length){
      lines=taunts.slice();
      for(let i=lines.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [lines[i],lines[j]]=[lines[j],lines[i]];
      }
      if(lines.at(-1)===lastLine)lines.reverse();
    }
    lastLine=lines.pop();
    say('Charlie',lastLine);
    sfx('pigeon',1.08+Math.random()*.22);
  }
  function challenge(){
    if(miss || tanya.path?.challenge)return;
    if(step===3){
      say('Charlie','Jetzt sitzt du im Auto. Das ist schon mal schneller.');
      sfx('pigeon');return;
    }
    tanya.path={x:1320,y:873,challenge:true};
  }
  // Separate the far arm from the running pose at the sleeve.
  const sleeve=new Path2D('M283 168 L292 172 L306 177 L329 177 L346 159 H389 V215 H275 L278 198 Z');
  const stance=new Path2D('M0 0 H512 V512 H0 Z');
  stance.addPath(sleeve);
  function swing(age){
    const punch=Math.sin(Math.PI*Math.min(1,Math.max(0,(age-.10)/.32)));
    const windup=Math.sin(Math.PI*Math.min(1,age/.14));
    const suit=picture('pit-tanya');
    ctx.save();
    ctx.translate(36*punch-9*windup,-4*punch);
    ctx.translate(-242,-487);
    ctx.save();
    ctx.translate(271,189);ctx.rotate(.38*windup-.21*punch);ctx.scale(1.09+.22*punch,1);
    ctx.translate(-278,-189);
    ctx.beginPath();ctx.rect(275,168,108,44);ctx.clip();
    ctx.drawImage(suit,512,0,512,512,0,0,512,512);
    ctx.restore();
    oval(279,189,10,14,'#211d26',.12,false);
    ctx.clip(stance,'evenodd');
    ctx.drawImage(suit,512,0,512,512,0,0,512,512);
    ctx.restore();
  }

  const pitArt=['gt23-garage','pit-tanya','pit-walk','charlie','gt23-ready'];
  link.onclick=()=>{
    if (room==='box' && phase!=='pit') {
      stop();
      pointer=null;
      prepare();
      return;
    }
    location.hash='lieferhof';
  };
  function controls(label,hint) {
    button.hidden=phase==='pit' && step<3;
    button.textContent=label;
    help.textContent=hint;
    canvas.setAttribute('aria-label',rooms.box.name+'. '+hint+'. Leertaste: '+label);
  }
  function prepare() {
    link.hidden=room!=='box';
    if (room!=='box') return;
    link.querySelector('strong').textContent='Lieferhof';
    pitArt.forEach(name=>picture(name));
    picture('pit-radio');picture('podium');picture('gt23');picture('racer');picture('circuit');picture('press');
    phase='pit';step=0;time=0;message=miss=null;
    tanya={x:440,y:834,face:1,path:null,stride:0,kneel:0};
    controls('Tipp','Zum Laufen klicken · Aufgabe anklicken oder E · Charlie anklicken oder in der Nähe Leertaste');
  }
  function stop() {
    motor?.stop();
    motor=null;
  }
  document.addEventListener('visibilitychange',()=>{
    if (room!=='box') return;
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
  const lap=championship.length;
  let qualifying,grid,qualTime,tyre,wear,wet,yellow,slip,draft,passAt,brakeAt;
  let hazards,laps,serviceTime,nuts,misses,passes,spills,lapStart,finish,lastAttempt;
  function setup(){
    stop();
    phase='setup';time=0;message=null;tyre=0;
    link.querySelector('strong').textContent='Box 23';
    controls('Qualifying','Reifen anklicken · E startet die Zeitrunde');
  }
  function startRace(solo) {
    if (!['circuit','racer','gt23','pit-radio','podium'].every(n=>picture(n).naturalWidth)) {
      say('Lany','Moment, die Strecke wird noch aufgebaut …');
      return;
    }
    qualifying=solo;
    finish=lap*(solo?1:3);
    phase='count';time=0;message=null;
    position=solo?0:grid%2?-.43:.43;
    speed=distance=bumps=brakes=elapsed=wear=slip=passes=spills=lapStart=0;
    wet=yellow=draft=false;
    collision=brakeButton=passAt=brakeAt=-10;
    hazards=solo?[]:championship.obstacles();
    cars=solo?[]:championship.field(grid);
    laps=[];nuts=misses=serviceTime=0;
    controls('Bremsen','A/D oder ziehen · W Gas · S bremsen');
    engine();
  }
  function tighten(){
    if(time-lastAttempt<.3)return;
    lastAttempt=time;
    const hit=Math.abs(Math.sin(time*4))<.42;
    if(!hit)misses++;
    else {nuts++;sfx('tin',1.25+nuts*.12)}
    if(nuts===4)leaveService();
  }
  function leaveService(){
    serviceTime=time+misses*.5+(4-nuts)*1.5;
    // Apply missed-wheel penalties in small steps, just like running race time.
    for(let i=0;i<Math.round((serviceTime-time)*50);i++)championship.advance(cars,.02,false,false);
    elapsed+=serviceTime-time;
    phase='count';time=0;speed=wear=slip=position=0;
    collision=passAt=brakeAt=brakeButton=-10;
    message=null;wet=yellow=draft=false;tyre=0;
    controls('Bremsen','A/D oder ziehen · W Gas · S bremsen');
    engine();
  }
  function action() {
    if (phase==='pit') {
      if(step<3 && (tanya.x>=1220 || tanya.path?.challenge)){challenge();return;}
      if (step===3) setup();
      else say('Box 23',['Hol den Schlagschrauber links unten.','Jetzt die Radmuttern am Vorderrad festziehen.','Sag Lany, wer hier fährt.'][step]);
    } else if (phase==='setup') startRace(true);
    else if (phase==='grid') startRace(false);
    else if (phase==='service') tighten();
    else if (phase==='race') brakeButton=time+.45;
    else if (phase==='podium') {
      phase='paper';
      controls('Revanche','Zeitung anklicken für Box 23');
    } else if (phase==='paper') setup();
  }
  function beltAvailable() {
    return !chapters.tractorOpen() && !inventory.has('driveBelt');
  }
  function takeBelt() {
    inventory.add('driveBelt');
    say('Tanya','Der passt doch auf den Traktor im Obstgarten!');
  }
  // Match the two tyre stacks in the painted garage and cockpit views.
  const beltMasks=[
    new Path2D('M130 350H248V537Q219 528 173 530Q177 526 176 510V479Q176 468 163 465Q168 462 167 450V411Q167 391 130 390Z'),
    new Path2D('M130 350H248V387Q179 381 143 390H130Z'),
  ];
  function beltMask() {
    return beltMasks[step===3 && picture('gt23-ready').naturalWidth ? 1 : 0];
  }
  function drawBelt() {
    ctx.save();
    ctx.clip(beltMask());
    ctx.translate(185,376);
    const metal=ctx.createLinearGradient(-7,-5,6,6);
    for(const [p,c] of [[0,'#2c2330'],[.26,'#c7af9c'],[.45,'#52434a'],[.8,'#251d29'],[1,'#ffd9a1']]) metal.addColorStop(p,c);
    ctx.strokeStyle='#120e18';ctx.lineWidth=1.6;
    oval(2,1,9,10,metal);
    if (beltAvailable()) {
      const loop=new Path2D('M-3 -8 C-18 -9 -41 73 -41 109 C-43 189 38 191 38 110 C38 71 14 -8 -3 -8Z');
      const rubber=ctx.createLinearGradient(-38,72,48,50);
      for(const [p,c] of [[0,'#15141c'],[.48,'#29222b'],[.76,'#63534e'],[.9,'#362e36'],[1,'#957566']]) rubber.addColorStop(p,c);
      const stroke=(width,color)=>{
        ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(loop);
      };
      ctx.shadowColor='#130817bf';ctx.shadowBlur=6;ctx.shadowOffsetX=-5;ctx.shadowOffsetY=5;
      stroke(16,'#100d15');
      ctx.shadowColor='transparent';
      stroke(13,rubber);
      ctx.translate(-2,1);
      stroke(8,'#140f19');
      ctx.setLineDash([2,3]);
      stroke(6,'#413943');
      ctx.setLineDash([]);
      ctx.translate(2,-1);
      ctx.lineWidth=1.35;ctx.strokeStyle='#e6b48a';
      ctx.stroke(new Path2D('M2 -12 Q13 -8 19 14 M23 24 Q29 40 33 60 M41 94 L42 107'));
      ctx.save();
      ctx.translate(35,82);ctx.rotate(-.16);
      const paper=ctx.createLinearGradient(-8,0,8,0);
      paper.addColorStop(0,'#733619');paper.addColorStop(.4,'#db8737');
      paper.addColorStop(.8,'#ffcb71');paper.addColorStop(1,'#fff1c8');
      ctx.fillStyle=paper;ctx.strokeStyle='#291823';
      ctx.fillRect(-8,-13,16,26);ctx.strokeRect(-8,-13,16,26);
      ctx.fillStyle='#422630';
      for(const y of [-10,-8,8,10])ctx.fillRect(-8,y,16,1);
      ctx.rotate(Math.PI/2);ctx.font='900 9px Arial';ctx.textAlign='center';
      ctx.fillText('23',0,3);
      ctx.restore();
    }
    // A steel pin stays on the wall after pickup.
    ctx.lineWidth=1.5;ctx.strokeStyle='#130e17';
    oval(-3,1,5,5,metal);
    oval(-2,-2,2.4,1,'#fff6d2',-.23,false);
    ctx.restore();
  }
  function interact() {
    if (phase==='pit' && step<3 && tanya.x<290 && tanya.y<870 && beltAvailable()) {
      tanya.path=null;
      takeBelt();
      return;
    }
    if (phase==='pit') click(jobs[step][0],jobs[step][1]);
    else action();
  }
  const yardExit={x:267,y:194,w:151,h:42};
  function drawYardExit() {
    const {x,y,w,h}=yardExit;
    ctx.save();
    ctx.translate(x,y);
    ctx.transform(1,0,-.12,1,0,0);
    box(-2,-2,w+4,h+4,'#fff5ed',7);
    box(0,0,w,h,ink,6);
    box(0,0,41,h,pink,6);
    text('←',21,30,29,'white','center');
    text('Lieferhof',95,29,21,'white','center');
    ctx.restore();
  }
  function click(x,y) {
    if(phase==='setup'||phase==='grid'){
      if(y>=440 && y<=599 && x>=352 && x<=1320)tyre=x<836?0:1;
      else if(y>630)action();
      return false;
    }
    if(phase==='service'||phase==='podium'){action();return false}
    if (phase==='race') return true;
    if (phase==='paper') { prepare();return false; }
    if (phase!=='pit') return false;
    const exit=yardExit;
    if (x>=exit.x-6 && x<=exit.x+exit.w && y>=exit.y && y<=exit.y+exit.h) {
      location.hash='lieferhof';
      return false;
    }
    if (beltAvailable() && x>146 && x<237 && y>358 && ctx.isPointInPath(beltMask(),x,y)) {
      if (step===3) takeBelt();
      else tanya.path={x:258,y:774,pickup:true};
      return false;
    }
    if (x>1485 && y>(miss?130:325) && y<750) {
      challenge();
      return false;
    }
    if (step===3 && x>420 && x<1520 && y>309 && y<850) {
      setup();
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
      const {face,pickup,challenge}=t.path;
      t.path=null;
      if(challenge){
        t.face=1;miss={start:time,spoken:false};
        return false;
      }
      if (pickup) { t.face=-1; takeBelt(); return false; }
      if (face) {
        t.face=face;
        const job=jobs[step++];
        say(job[3],job[4]);
        t.kneel=time+.68;
        if (step===2) sfx('tin',1.6);
        if (step===3) controls('Reifenwahl','Wagen anklicken oder Leertaste');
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
    if(miss && time-miss.start<.43){swing(time-miss.start);ctx.restore();return;}
    const sx=pose%3*512,sy=pose<3?0:512;
    ctx.drawImage(picture(moving?'pit-walk':'pit-tanya'),sx,sy,512,512,sx-cx,sy-feet,512,512);
    ctx.restore();
  }
  function drawCharlie() {
    const cycle=time%9, back=cycle>=4.5, beat=cycle%4.5;
    const progress=Math.min(1,beat/1.1);
    const x=back?1536+54*progress:1590-54*progress;
    const age=miss?time-miss.start:0;
    const leap=Math.sin(Math.PI*Math.min(1,Math.max(0,(age-.014)/.65)));
    const frame=leap>0?(age<.345?2:1):progress===1?0:[1,0,2,0][Math.floor(progress*8)%4];
    ctx.save();
    ctx.translate(x,539+(x-1560)*.05-Math.abs(Math.sin(progress*Math.PI*4))*4);
    ctx.translate((1575-x)*leap,-225*leap);
    ctx.rotate(.26*leap*Math.cos(age*7));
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
    ctx.drawImage(picture(seated?'gt23-ready':'gt23-garage'),0,0,1672,941);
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
    if(miss){
      const age=time-miss.start;
      if(age>.29&&!miss.spoken){miss.spoken=true;quip();}
      if(age>.76)miss=null;
    }
    const moving=step<3 && !miss && walk(dt,dx,dy);
    const seated=step===3 && picture('gt23-ready').naturalWidth;
    garage(seated);
    drawBelt();
    // The cockpit illustration still contains the original stationary bird.
    if (seated) ctx.drawImage(picture('gt23-garage'),1480,332,192,218,1480,332,192,218);
    drawCharlie();
    if (!seated) watchDriver();
    for (const [i,[x,y]] of jobs.entries()) {
      if (seated && i<3) continue;
      if (i>step && i===3) continue;
      const active=i===step;
      if (active) oval(x,y,38+5*Math.sin(time*5),38+5*Math.sin(time*5),'#ff158059',0,false);
      oval(x,y,26,26,'#fff',0,false);
      oval(x,y,22,22,i<step?'#087860':active?pink:ink,0,false);
      text(i<step?'✓':'+',x,y+11,34,'white','center');
    }
    if(!miss){
      oval(1565,552,24,24,ink,0,false);
      text('+',1565,563,34,'white','center');
    }
    drawYardExit();
    if (!seated) drawDriver(moving);
    const panel=seated ? 519 : tanya.x>836 ? 38 : 1000;
    box(panel,846,634,72,'#0b1026eb');
    text(step===3?'BEREIT':step+' / 3',panel+33,893,29,'#ff82b8');
    text(jobs[step][2],panel+187,893,32);
    dialogue(seated?254:45);
  }

  // Distances in metres, lateral coordinates in fractions of the road half-width.
  function update(dt,dx,dy) {
    if (phase==='count') {
      if (time<3) return;
      phase='race';time=0;
    }
    if (phase!=='race') return;
    elapsed+=dt;
    const prev=distance, before=place();
    const braking=dy>0 || time<brakeButton;
    if (braking) {brakes+=dt;if(speed>47)brakeAt=time}
    const curve=championship.bend(distance);
    wet=!qualifying && distance>lap+85 && distance<lap*2;
    yellow=wet && distance>lap+555 && distance<lap+800;
    const grip=(wet?(tyre? .96:.67):(tyre? .91:1))*(1-wear*.3);
    draft=!yellow && cars.some(c=>!c.delay && c.at-distance>5 && c.at-distance<36 && Math.abs(c.lane-position)<.24);
    const off=Math.abs(position)>.88;
    const cap=off?22:yellow?28:(dy<0?69:53)+(draft?9:0)-(tyre?3:0)-wear*6;
    speed=clamp(speed+dt*(braking?-46*grip:speed>cap?-31:18+(draft?8:0)),0,78);
    const steer=pointer ? clamp((pointer.x-836-position*740)/180,-1,1) : dx;
    const excess=Math.max(0,Math.abs(curve)*speed*speed/(1900*grip)-1);
    slip+=dt*(curve*excess*3.8-slip*3.6);
    position=clamp(position+dt*(steer*1.65*grip-curve*speed*speed/3700-slip),-1.01,1.01);
    wear=Math.min(1,wear+dt*(speed/6500+excess*.027+(off? .04:0)));
    if(excess>.55 && !off)speed=Math.max(0,speed-dt*18*excess);
    if(off)slip*=.85;
    distance+=dt*speed;
    championship.advance(cars,dt,wet,yellow);
    for(const car of cars){
      if(car.delay>0 || car.at>=finish)continue;
      if(elapsed-car.contact>1.3 && Math.abs(car.at-distance)<4 && Math.abs(car.lane-position)<.34){
        car.contact=elapsed;bumps++;collision=time;speed*=.66;
        wear=Math.min(1,wear+.13);
        position=clamp(position+(position>car.lane? .31:-.31),-1,1);
        sfx('tin',.82);say('Lany','Das war doch schon vorher so!',1.55);
      }
    }
    if(place()<before){passes+=before-place();passAt=time}
    for(const h of hazards){
      if(prev>=h.at || distance<h.at)continue;
      if(h.type==='Charlie'){sfx('pigeon');say('Lany','Er geht zu Fuß. Und liegt trotzdem vorne!',2);continue}
      if(Math.abs(position-h.lane)>.34)continue;
      spills++;collision=time;
      if(h.type==='Öl'){slip=position>0?2.9:-2.9;speed*=.8}
      else {wear=Math.min(1,wear+.24);speed*=.64;sfx('tin')}
      say('Lany',h.type==='Öl'?'Das war die Rutschbahn!':'Wir brauchen die Reifen noch!',1.6);
    }
    for (const [at,line] of radio) if (prev<at && distance>=at && time-collision>1) say('Lany',line,2);
    if (motor) motor.frequency.setTargetAtTime(54+speed*1.6+(speed%14)*4,motor.context.currentTime,.065);
    if(distance<(laps.length+1)*lap)return;
    laps.push(elapsed-lapStart);lapStart=elapsed;
    if(distance>=finish){
      stop();time=0;message=null;
      if(qualifying){
        qualTime=elapsed;grid=championship.grid(qualTime);phase='grid';
        controls('Rennstart','Drei Runden · Regen in Runde 2 · E zum Start');
      }else{
        phase='finish';collision=brakeAt=passAt=-10;sfx('pigeon');
      }
    }else if(laps.length===2){
      stop();phase='service';time=lastAttempt=0;message=null;
      controls('Festziehen','Im grünen Feld klicken oder E drücken');
    }else say('Lany','Regen im Anflug. Die Scheibenwischer sind Deko.',2.6);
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
    rivalSprites ??= [230,70,160,300,120,190,40,260,90,0].map(sprite);
    const bend=championship.bend(distance+46);
    const shift=bend*455;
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
    const remaining=phase==='finish'?0:lap-distance%lap;
    if (remaining<230) {
      const p=12/(12+Math.max(-2,remaining));
      for(let j=0;j<3;j++) for(let i=0;i<22;i++) {
        band(p+j*.039,p+(j+1)*.039,-748+i*68,-680+i*68,(i+j)%2?'#111':'white');
      }
    }
    for(const h of hazards){
      const z=h.at-distance;
      if(z<0 || z>180)continue;
      const p=24/(24+z),y=horizon+500*p;
      const x=center(p)+(h.type==='Charlie'?clamp(z/42-1,-1,1):h.lane)*740*p;
      if(h.type==='Charlie'){
        const frame=Math.floor(time*6)%3;
        ctx.drawImage(picture('charlie'),frame*724,0,724,724,x-138*p,y-260*p,270*p,270*p);
      }else if(h.type==='Öl'){
        oval(x,y,175*p,49*p,'#161126',0,false);
        oval(x-19*p,y,110*p,19*p,'#724c95',-.1,false);
        oval(x,y,93*p,16*p,'#243248',-.1,false);
      }else{
        for(let i=-1;i<=1;i++){
          oval(x+90*i*p,y-20*p,45*p,39*p,ink,0,false);
          oval(x+90*i*p,y-20*p,22*p,22*p,'#9297a3',0,false);
        }
      }
    }
    if(yellow){
      const p=.38,x=center(p),y=horizon+500*p;
      carAt(x,y,296*p,0);
      box(x-32,y-80,64,10,Math.floor(time*6)%2?'#ffbf00':'white',3);
      text('SC',x,y-34,22,'white','center');
    }
    for(const car of cars.slice().sort((a,b)=>b.at-a.at)){
      if(car.delay>0 || car.at>=finish)continue;
      const z=car.at-distance;
      if (z< -2 || z>220) continue;
      const p=12/(12+z);
      carAt(center(p)+car.lane*740*p,horizon+500*p,296*p,car.paint);
    }
    const shake=phase==='race' && time-collision<.32 ? Math.sin(time*94)*12 : 0;
    ctx.save();ctx.translate(836+position*740+shake,850+Math.sin(distance)*1.4);
    ctx.rotate(clamp(slip*.13,-.27,.27));carAt(0,0,308,9);ctx.restore();
  }
  function place() {
    return championship.rank(cars.filter(c=>c.at>=finish || c.at>distance).length);
  }
  function seconds(n){return n.toFixed(2).replace('.',',')+' s'}
  function radioFace(frame,x,y,size){
    const art=picture('pit-radio'), w=art.naturalWidth/2,h=art.naturalHeight/2;
    ctx.drawImage(art,frame%2*w,Math.floor(frame/2)*h,w,h,x,y+3*Math.sin(time*5),size,size);
  }
  function raceHud() {
    if(wet){
      ctx.fillStyle='#15335d38';ctx.fillRect(0,0,1672,941);
      ctx.strokeStyle='#c2eaff8c';ctx.lineWidth=2;ctx.beginPath();
      for(let i=0;i<145;i++){
        const x=(i*317+time*320)%1710,y=(i*113+time*1220)%970;
        ctx.moveTo(x,y);ctx.lineTo(x-9,y-29);
      }
      ctx.stroke();
    }
    const turn=championship.advice(distance), remaining=phase==='finish'?0:lap-distance%lap;
    const alert=hazards.find(h=>h.at>distance && h.at-distance<155);
    const target=turn?Math.round(turn[3]*(wet&&!tyre?2.95:3.6)):0;
    const fast=turn && speed*3.6>target+8;
    box(30,26,408,135,'#080e20ec');
    text(qualifying?'QUALI':'P'+place(),52,85,42,'#ff79b4');
    text(Math.round(speed*3.6)+' km/h',414,84,38,'white','right');
    text(tyre?'INTER':'SLICK',54,132,22);
    box(146,116,260,14,'#52596c',6);
    box(146,116,260*(1-wear),14,wear>.7?'#ff785f':'#52e4bc',6);
    box(1238,26,404,134,'#080e20ec');
    text(qualifying?'ZEITRUNDE':'RUNDE '+Math.min(3,laps.length+1)+' / 3',1260,73,28,'#ff8cbe');
    text(seconds(elapsed),1618,73,27,'white','right');
    text(wet?'REGEN':'TROCKEN',1260,130,23,wet?'#86cdff':'white');
    text(Math.ceil(remaining)+' m',1618,130,26,'white','right');
    box(465,26,742,74,'#080e20ec');
    const info=phase==='finish'?'CHARLIE  ·  P1 IM TIEFFLUG':
      yellow?'GELB   ·   SAFETY CAR   ·   100 km/h':
      alert?alert.type.toUpperCase()+'   '+(alert.type==='Charlie'?'AUF DER STRECKE':alert.lane<-.2?'LINKS':alert.lane>.2?'RECHTS':'MITTE')+'   ·   '+Math.ceil(alert.at-distance)+' m':
      turn?(turn[2]>0?'RECHTS  ↗':'LINKS  ↖')+'    '+target+' km/h'+(fast?'    BREMSEN':''):
      draft?'WINDSCHATTEN   +32 km/h':!qualifying&&laps.length===1&&remaining<190?'BOXENSTOPP   ·   '+Math.ceil(remaining)+' m':'VOLLGAS   ·   W';
    text(info,836,76,34,yellow||alert?'#ffcf45':fast?'#ff748a':'white','center',695);
    box(465,108,742,9,'#17192a',4);
    box(465,108,742*(1-remaining/lap),9,pink,4);
    for(const car of cars){
      const progress=car.at/lap-Math.floor(distance/lap);
      if(progress>=0 && progress<=1)oval(465+742*progress,112,6,6,'#aabadd',0,false);
    }
    oval(465+742*(1-remaining/lap),112,9,9,'white',0,false);
    if(draft && turn)text('WINDSCHATTEN',836,157,24,'#92ffec','center');
    if(phase==='count'||phase==='finish'){
      box(465,166,742,114,'#101327ec');
      const title=phase==='finish'?'ZIEL  ·  P'+place():qualifying?'QUALIFYING':laps.length?'FINALE':'RENNSTART';
      text(title+(phase==='count'?'   ·   '+Math.ceil(3-time):''),836,241,51,'white','center');
    }else dialogue(177);
    const face=phase==='finish'?2:time-collision<1.4?1:time-brakeAt<.85?2:time-passAt<1.3?3:0;
    box(32,173,165,159,'#080e20b8',22);
    radioFace(face,32,165,165);
  }
  function weekend(dt){
    if(phase==='podium'){
      ctx.drawImage(picture('podium'),0,0,1672,941);
      const x=1365;
      text('TELANY MOTORSPORT',x,175,29,'#ff94bf','center');
      text('P'+place(),x,318,132,'white','center');
      text(place()===2?'Sieg auf vier Rädern!':place()===3?'Bronze für Box 23!':'Charlie war schon da.',x,380,35,'white','center');
      laps.forEach((v,i)=>text('Runde '+(i+1)+'     '+seconds(v),x,465+i*50,30,'white','center'));
      text('Gesamt   '+seconds(elapsed),x,650,38,'#ff94bf','center');
      text('Boxenstopp   '+seconds(serviceTime),x,701,26,'white','center');
      text('Zur Zeitung   →',x,834,34,'white','center');
      return;
    }
    garage(true);
    ctx.fillStyle='#060b1980';ctx.fillRect(0,0,1672,941);
    box(260,138,1152,656,'#080e20f5',26);
    text('TELANY MOTORSPORT     /     BOX 23',836,216,25,'#ff85b4','center');
    if(phase==='service'){
      elapsed+=dt;championship.advance(cars,dt,false,false);
      text('Reifenwechsel',836,319,66,'white','center');
      text('Vier Treffer im grünen Bereich. Jeder Fehler kostet 0,5 s.',836,395,31,'white','center');
      box(400,464,872,28,'#464d65');
      box(836-436*.42,464,872*.42,28,'#36d9a1');
      box(829+436*Math.sin(time*4),443,14,70,'white',5);
      for(let i=0;i<4;i++)oval(686+i*100,590,29,29,i<nuts?'#36d9a1':'#4a5067',0,false);
      text('Fehler '+misses+'    ·    Noch '+Math.max(0,Math.ceil(10-time))+' s',836,710,34,'white','center');
      if(time>=10)leaveService();
      return;
    }
    const setupMode=phase==='setup';
    text(setupMode?'Reifenwahl':'Startplatz P'+championship.rank(grid-1)+' / 11',836,316,68,'white','center');
    text(setupMode?'Eine Zeitrunde, dann drei Rennrunden. Regen in Runde zwei.':'Qualifying   '+seconds(qualTime)+'     ·     Charlie auf P1     ·     Stopp nach Runde 2',836,391,31,'white','center');
    ['Slicks','Intermediates'].forEach((label,i)=>{
      const x=352+i*500;
      box(x,440,468,159,tyre===i?'#bd1458':'#273149');
      text((tyre===i?'✓  ':'')+label,x+234,506,40,'white','center');
      text(i?'Mehr Grip im Regen':'Schneller im Trockenen',x+234,556,26,'white','center');
    });
    text(setupMode?'Qualifying starten   →':'Rennen starten   →',836,710,38,'#ff96c1','center');
    dialogue(822);
  }
  const stories={
    pileup:[
      ['Lackaustausch auf der Ideallinie!', 'Die anderen sind jetzt auch ein bisschen pink.'],
      ['Neun Gegner, ein Gruppenfoto', 'Ich hab doch gesagt, alle mal zusammenrücken.'],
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
      ['Kein Auto vor ihr. Nur eine Taube.', 'Der hat nicht mal einen Führerschein!'],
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
    const category=bumps>=2 ? 'pileup' : place()===2 ? 'silver' : brakes>4 ? 'braking' :
      bumps===1 ? 'contact' : 'field';
    [headline,quote]=drawFrom(stories[category]);
    report=spills ? ['Start von Platz '+championship.rank(grid-1)+'. Die Crew zählte',spills+(spills===1?' Kontakt':' Kontakte')+' mit Öl oder Trümmern.', 'Der Reifenwechsel dauerte '+seconds(serviceTime)+'.','Charlie brauchte keine Reifen.'] :
      issue%2===0 ? reports[category] : drawFrom(extraReports);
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
    ctx.drawImage(picture('gt23-ready'),435,307,965,468,45,327,607,294);
    text('Nr. 23   /   Tanya und Lany vor dem Start in Box 23.',45,653,23,black,'left',608,'Georgia');
    stamp('RENNBERICHT',681,327,201,red);
    text('P'+place()+'   ·   '+elapsed.toFixed(2).replace('.',',')+' Sekunden',1197,357,30,blue,'right',300);
    for(let i=0;i<report.length;i++) text(report[i],681,407+i*34,29,black,'left',512,'Georgia');
    rule(681,530,515);
    text('Lany: „'+quote+'“',681,575,30,red,'left',515,'Georgia');
    text('Überholmanöver: '+passes+'     Kontakte: '+bumps,681,643,28,black,'left',515);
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
    else if (['setup','grid','service','podium'].includes(phase)) {
      if(dx && (phase==='setup'||phase==='grid'))tyre=dx<0?0:1;
      weekend(dt);
    }
    else {
      update(dt,dx,dy);
      if(phase==='grid'||phase==='service')weekend(0);
      else {track();raceHud()}
      if (phase==='finish' && time>1.5) {
        printIssue();
        phase='podium';
        controls('Zeitung','Siegerehrung · Weiter mit Klick oder E');
      }
    }
    ctx.restore();
  }
  return {prepare,stop,draw,click,action,interact};
})();
