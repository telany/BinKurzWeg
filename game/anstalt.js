// Edna – room names and two-way passages. Each edge is declared once.
const anstalt=(()=>{
  const levels=['Keller','Erdgeschoss','Obergeschoss','Dachgeschoss','Türme & Dach','Garten','Nebengebäude'];
  const plan={};
  function floor(level,scenes){
    for(const [id,[name,links='']] of Object.entries(scenes)){
      plan[id]={level,name,links:links.split(' ').filter(Boolean),doors:[]};
    }
  }
  floor(1,{
    treppenhaus:['Treppenhaus','westflur station empfang kellerflur ostflur'],
    westflur:['Westflur','bibliothek fernsehen galerie'],
    bibliothek:['Bibliothek'],
    fernsehen:['Fernsehzimmer','aufenthalt spielrunde'],
    aufenthalt:['Aufenthaltsraum'],
    spielrunde:['Rollenspielrunde'],
    galerie:['Porträtgang','therapie veranda hinterflur malzimmer'],
    malzimmer:['Malzimmer'],
    therapie:['Gruppentherapie'],
    ostflur:['Ostflur','speisesaal kueche hinterflur'],
    speisesaal:['Speisesaal','kueche'],
    kueche:['Küche','vorrat'],
    vorrat:['Speisekammer'],
    hinterflur:['Hinterflur','pforte lift'],
    pforte:['Pforte','hof']
  });
  floor(0,{
    kellerflur:['Kellerflur','waschkueche heizung archiv'],
    waschkueche:['Waschküche','lager'],
    lager:['Wäschelager','lift'],
    heizung:['Heizungsraum','werkstatt kamin'],
    werkstatt:['Werkstatt','wartung'],
    wartung:['Wartungsraum','kanal'],
    archiv:['Aktenarchiv','tunnel'],
    tunnel:['Fluchttunnel','kanal'],
    kanal:['Kanalisation','brunnen']
  });
  floor(2,{
    station:['Stationsflur','patienten gitter dachflur'],
    patienten:['Patientenflur','zimmer1 zimmer2 badflur'],
    zimmer1:['Zimmer 101'],
    zimmer2:['Zimmer 102'],
    badflur:['Flur am Bad','bad schlafsaal telefon'],
    bad:['Badezimmer','partybad'],
    partybad:['Partybad'],
    schlafsaal:['Zimmer 104'],
    telefon:['Telefonecke','zelt waesche'],
    waesche:['Wäschekammer','lift'],
    lift:['Wäschelift'],
    zelt:['Zimmer 103'],
    gitter:['Wachflur','wache zellenflur'],
    wache:['Wachraum','wachwc'],
    wachwc:['Personaltoilette'],
    zellenflur:['Zellenflur','behandlung isolation gummizelle schluessel kammer'],
    gummizelle:['Gummizelle'],
    isolation:['Isolierzimmer'],
    schluessel:['Schlüsselzimmer'],
    behandlung:['Behandlungsraum','gedenken'],
    gedenken:['Gedenkzimmer','schacht'],
    schacht:['Lüftungsschacht','isolation gummizelle']
  });
  floor(3,{
    dachflur:['Dachflur','personal direktor turmflur'],
    personal:['Personalflur','ueberwachung teekueche wc'],
    ueberwachung:['Überwachung'],
    teekueche:['Wärterküche'],
    wc:['Personal-WC'],
    direktor:['Direktion','kuppel'],
    kammer:['Abstellkammer','turmflur'],
    turmflur:['Turmflur','uhrturm dach']
  });
  floor(4,{
    kuppel:['Glaskuppel','dach'],
    uhrturm:['Uhrturm'],
    dach:['Dach mit Antenne','kamin'],
    kamin:['Kaminschacht']
  });
  floor(5,{
    gartenweg:['Gartenweg','eingang rosen mauer zufahrt'],
    rosen:['Rosengarten','veranda gewaechshaus'],
    veranda:['Veranda','zen'],
    zen:['Zen-Garten','brunnen'],
    brunnen:['Alter Brunnen','hof'],
    hof:['Hinterhof','garagenhof'],
    garagenhof:['Garagenhof','garage mauer'],
    mauer:['Garten an der Mauer','pavillon'],
    pavillon:['Pavillon'],
    zufahrt:['Zufahrtsweg','parkplatz haupttor'],
    parkplatz:['Parkplatz','garagenhof'],
    haupttor:['Haupttor','turmtreppe']
  });
  floor(6,{
    garage:['Garage'],
    gewaechshaus:['Gewächshaus'],
    turmtreppe:['Turmtreppe','wachstube'],
    wachstube:['Wachstube']
  });

  const ids=Object.keys(plan);
  for(const id of ids){
    for(const to of plan[id].links){
      if(plan[to]) plan[to].doors.push({to:id});
      plan[id].doors.push({to});
    }
  }
  const stairs={
    // Walking position, sign centre and clickable bounds on the illustrated stairs.
    westflur:[105,139,297,0,323,235,792],
    station:[437,907,326,270,100,1550,775],
    empfang:[815,815,887,665,846,965,941],
    kellerflur:[1260,1230,541,1090,440,1480,800],
    ostflur:[1570,1535,345,1490,360,1672,801]
  };
  // Door centres in each painting, in the same order as the passages.
  const painted={
    westflur:[134,451,1214,1513],bibliothek:[96],aufenthalt:[177],
    galerie:[133,466,1520,1180,855],therapie:[138],
    ostflur:[481,167,1513,1192],speisesaal:[116,1553],kueche:[148,431,1547],
    vorrat:[178],hinterflur:[137,421,1248,1537],pforte:[163,1495],
    kellerflur:[144,498,1186,1522],waschkueche:[143,1538],lager:[178,1474],
    heizung:[188,488,1505],werkstatt:[182,1515],wartung:[126,1543],
    station:[146,438,1275,1532],patienten:[145,427,1266,1530],zimmer1:[211],
    zimmer2:[190],badflur:[152,429,1242,1510],bad:[166,1490],
    partybad:[180],schlafsaal:[155],waesche:[173,491],
    lift:[204,516,1496],telefon:[197,530,1504],fernsehen:[134,387,1518],
    spielrunde:[128],zelt:[179],
    malzimmer:[197],gitter:[175,473,1484],wache:[192,1485],
    wachwc:[204],zellenflur:[146,413,690,1000,1276,1529],isolation:[246,651],
    schluessel:[190],behandlung:[148,1523],gedenken:[178,1393],
    dachflur:[185,454,1247,1516],personal:[172,438,1245,1519],ueberwachung:[201],
    teekueche:[247],wc:[210],direktor:[153,1510],
    schacht:[265,834,1405],gummizelle:[1454,238],kammer:[180,1498],
    turmflur:[451,171,1204,1495],uhrturm:[209],gartenweg:[197,501,1159,1490],
    rosen:[150,472,1487],veranda:[129,420,1507],zen:[169,1466],
    brunnen:[223,546,1491],hof:[160,446,1500],garagenhof:[140,507,1245,1519],
    mauer:[169,522,1493],pavillon:[146],zufahrt:[153,464,1480],
    parkplatz:[157,1500],haupttor:[191,1467],garage:[205],
    gewaechshaus:[241],turmtreppe:[174,1488],wachstube:[140],
    kamin:[172,1480],dach:[165,609,1477],kuppel:[169,1499],
    archiv:[143,1522],tunnel:[184,1491],kanal:[176,835,1493],
  };
  for(const id of ids){
    const {name,doors}=plan[id], entries={};
    doors.forEach((door,i)=>{
      const x=painted[id]?.[i];
      const [foot,cx,cy,left,top,right,bottom]=id==='treppenhaus'?stairs[door.to]:
        [x,Math.max(145,Math.min(1527,x)),plan[id].level===5?308:162,x-128,190,x+128,762];
      Object.assign(door,{foot,cx,cy,left,top,right,bottom,vent:id==='schacht'||door.to==='schacht'});
      if(id==='zellenflur'){
        Object.assign(door,{left:x-114,right:x+114,top:254,bottom:770,cy:201});
      }
      if(door.to==='schacht'){
        const y=id==='gummizelle'?420:619;
        Object.assign(door,{cy:y-110,left:x-100,right:x+100,top:y-62,bottom:y+62});
      }
      if(id==='gedenken'&&door.to==='schacht')Object.assign(door,{left:1327,right:1459,top:661,bottom:790});
      if(id==='schacht')Object.assign(door,{cy:308,left:x-88,right:x+88,top:400,bottom:570});
      if(id==='kamin'&&door.to==='dach')door.top=40;
      if(id==='turmtreppe'&&door.to==='wachstube')door.top=64;
      // Step clear of low vents so the grille remains visible.
      const step=foot<836?1:-1;
      const offset=id==='schacht'?step*260:door.to==='schacht'?step*190:0;
      entries[door.to]=[foot+offset,id==='schacht'?crawlPose.floor:843,step];
    });
    // Leave room between signs even when two exits share a narrow wall.
    for(const door of doors){
      const gaps=doors.filter(d=>d!==door&&Math.abs(d.cy-door.cy)<66).map(d=>Math.abs(d.cx-door.cx));
      door.width=Math.min(272,...gaps.map(gap=>gap-10));
    }
    rooms[id]={name,entries,start:[id==='treppenhaus'?815:doors[0].foot,852,1],exits:[]};
    rooms[id].art=id==='treppenhaus'?id:id+'.webp';
  }
  rooms.zelt.start=rooms.zelt.entries.telefon=[410,843,1];
  rooms.schacht.start=rooms.schacht.entries.gedenken;
  rooms.gummizelle.start=rooms.gummizelle.entries.schacht=[410,843,1];
  rooms.gummizelle.entries.zellenflur=[1260,843,-1];
  flowerSpots.treppenhaus=[[545,767,1.25,4]];
  const has=id=>Object.hasOwn(plan,id);
  const outside=id=>id==='eingang'||plan[id]?.level>=5;
  // The tour link allows testing both sides of the garden doors on a fresh save.
  const tour=new URLSearchParams(location.search).get('rundgang')==='1';
  function go({to}){
    pointer=null;
    if(room==='zellenflur' && to==='gummizelle'){
      courtyardSay('Tanya: Abgeschlossen. Ich hör da jemanden …');
      return;
    }
    if(outside(room)&&!outside(to)&&!brokenPane()&&!tour){
      courtyardSay('Tanya: Von außen zu. Wir müssen erst vorne durchs Fenster.');
      return;
    }
    // Only the descent can go astray. Climbing back to the roof is reliable.
    if(room==='kamin' && to==='heizung' && Math.random()<1/3)to='wohnzimmer';
    location.hash=to;
  }
  function nearest(){
    let best,delta=149;
    for(const d of plan[room].doors){
      const distance=Math.abs(player.x-d.foot);
      if(distance<delta){best=d;delta=distance;}
    }
    return best;
  }
  function use(){
    if(room==='partybad'&&partyRadio.near())return partyRadio.start();
    if(room==='gummizelle'&&cellVisit.use())return;
    if(room==='telefon'&&player.x>=610&&player.x<=805)return guardTalk();
    if(room==='zelt'&&Math.abs(player.x-1210)<220)return audience();
    const d=nearest();
    if(d)return go(d);
    if(room==='zimmer1'&&roommates.use())return;
    if(!pickDandelion()) courtyardSay('Lany: Stell dich mal vor einen der Durchgänge.');
  }
  let guardTurn=0,guardAt=-Infinity;
  const guardLines=[
    'Tanya: Ich möchte zu König Adrian.',
    'Droggelbecher!',
    'Tanya: Warte. Ich kenn das Passwort. Alle meine E…',
    'DROGGELBECHER!',
    'Tanya: … schwimmen auf dem See.',
    'Lany: Das macht dann 500 Kanalpunkte.',
    'Droggelbecher.'
  ];
  function guardTalk(){
    guardAt=performance.now();
    const line=guardLines[guardTurn];
    effects.get('droggelbecher')?.pause();
    if(voiceSlider.valueAsNumber && /^droggelbecher[!.]$/i.test(line)){
      playClip('droggelbecher',1,'voice');
    }
    courtyardSay(line);
    guardTurn=(guardTurn+1)%guardLines.length;
    return true;
  }
  const king={lines:[
    'Adrian: Willkommen in meinem Reich. Schuhe aus.',
    'Adrian: Die Krone ist in der Spülmaschine.',
    'Adrian: Mein Leibwächter hat euch alles erklärt, nehme ich an?'
  ]};
  let speakingAt=-Infinity;
  function audience(){
    speakingAt=performance.now();
    courtyardSay(nextLine(king));
    return true;
  }
  function drawKing(now){
    const elapsed=now-speakingAt;
    const blink=Math.max(0,1-Math.abs(now%5130-2470)/96,1-Math.abs(now%7910-610)/88);
    const gaze=clamp((player.x-1190)/380,-1,1);
    ctx.save();
    ctx.lineWidth=1.2;
    ctx.strokeStyle='#25120c';
    for(const [x,y,rx,ry] of [[1195,406,7.3,9.3],[1217.3,407.4,8.3,10.8]]){
      ctx.fillStyle='#ffbb6c';
      ctx.beginPath();ctx.ellipse(x,y,rx+.8,ry+.8,.08,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff9ef';
      ctx.beginPath();ctx.ellipse(x,y,rx,ry*(1-blink),.08,0,Math.PI*2);ctx.fill();ctx.stroke();
      if(blink<.76){
        ctx.fillStyle='#211612';
        ctx.beginPath();ctx.ellipse(x+gaze*4.4,y+1,1.7,2.4*(1-blink),0,0,Math.PI*2);ctx.fill();
      }
    }
    if(elapsed>=0&&elapsed<2050&&speech.until>now){
      const open=Math.abs(Math.sin(elapsed*.018)*Math.cos(elapsed*.006));
      ctx.fillStyle='#381610';
      ctx.beginPath();ctx.ellipse(1197,437,5.3,1+3.4*open,0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function drawGuard(now){
    const guard=picture('droggelbecher.webp');
    if(!guard.complete||!guard.naturalWidth)return;
    const age=now-guardAt;
    const nod=age>=0&&age<440?Math.sin(age/440*Math.PI*2):0;
    ctx.save();
    ctx.translate(660,794);
    ctx.fillStyle='#28193465';
    ctx.beginPath();ctx.ellipse(0,0,82,10,0,0,2*Math.PI);ctx.fill();
    ctx.transform(1,0,.009*Math.sin(now/930)+nod*.035,1-nod*.03,0,0);
    ctx.drawImage(guard,-144,-533,360,540);
    ctx.restore();
  }
  const toilets={
    wachwc:{
      targets:[[790,604,961,798],[744,239,930,356],[919,264,966,545]],
      handle:[941,489,534],lid:[874,630,74,16]
    },
    bad:{
      targets:[[1114,557,1268,735],[1114,226,1291,350],[1282,260,1328,485]],
      handle:[1304,417,475],lid:[1191,577,64,14]
    }
  };
  function click(x,y){
    if(room==='partybad'&&partyRadio.hit(x,y))return approach(1256,843,partyRadio.start);
    if(room==='telefon'&&x>=605&&x<=800&&y>=275&&y<=798)return guardTalk();
    if(room==='zelt'&&x>=1090&&x<=1320&&y>=310&&y<=665)return audience();
    if(toilets[room]?.targets.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)){
      const now=performance.now();
      if(now-flushedAt>=5000){
        flushedAt=now;
        if(soundSlider.valueAsNumber)playClip('flush');
      }
      return true;
    }
    if(room==='gummizelle'&&cellVisit.click(x,y))return true;
    if(room==='zimmer1'&&roommates.click(x,y))return true;
    const {doors}=plan[room];
    // Labels take priority where they overlap the painted staircase.
    let d=doors.find(d=>!d.vent&&Math.abs(x-d.cx)<=d.width/2&&Math.abs(y-d.cy)<=34)
      ||doors.find(d=>(room!=='treppenhaus'||d.to!=='station')&&x>=d.left&&x<=d.right&&y>=d.top&&y<=d.bottom)
      ||doors.find(d=>room==='treppenhaus'&&d.to==='station'&&x>=d.left&&x<=d.right&&y>=Math.max(d.top,775-x*.61)&&y<=d.bottom);
    if(!d && room==='turmtreppe' && x>380 && x<1390 && y>675-.35*x && y<856-.31*x){
      d=doors.find(d=>d.to==='wachstube');
    }
    if(!d)return false;
    if(d.to==='empfang' && y>=846){go(d);return true;}
    return approach(d.foot,crawlPose.active(room)?crawlPose.floor:843,()=>go(d),85);
  }
  let flushedAt=-Infinity;
  function prepareFlush(from){
    if(toilets[room])getClip('flush');
    if(!toilets[from])return;
    flushedAt=-Infinity;
    effects.get('flush')?.pause();
  }
  function drawFlush(now,bg){
    const age=now-flushedAt;
    if(age<0||age>5000)return;
    if(age<540){
      // Extend the chain from above the handle, leaving the anchor fixed.
      const pull=Math.round(23*Math.sin(Math.PI*Math.pow(age/540,.62)));
      const [x,top,bottom]=toilets[room].handle;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x-15,top,30,bottom-top+pull);
      ctx.clip();
      ctx.drawImage(bg,0,pull);
      ctx.restore();
    }
    // The closed wooden lid rattles as the cistern empties.
    const lift=Math.max(0,Math.sin(age*.031))*3*Math.sin(Math.PI*age/5000);
    ctx.save();
    const [x,y,rx,ry]=toilets[room].lid;
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);
    ctx.clip();
    ctx.drawImage(bg,0,-lift);
    ctx.restore();
  }
  // A transformer and its overtones share the effects volume. Fade out on exit.
  let motor;
  function stopMotor(){
    if(!motor)return;
    const {gain,tones}=motor,t=gain.context.currentTime;
    gain.gain.setTargetAtTime(0,t,.024);
    for(const tone of tones)tone.stop(t+.14);
    motor=null;
  }
  window.addEventListener('hashchange',stopMotor);
  window.addEventListener('pagehide',stopMotor);
  document.addEventListener('visibilitychange',stopMotor);

  function motorSound(load){
    if(document.hidden||market.inert||navigator.userActivation?.hasBeenActive===false)return;
    if(!motor){
      const bus=gameAudio.sound(),ac=bus.context;
      const gain=ac.createGain();
      gain.gain.value=0;
      const pan=ac.createStereoPanner();
      pan.pan.value=.32;
      gain.connect(pan).connect(bus);
      const tones=[[100,1],[150,.32],[201.4,.22],[300,.08]].map(([hz,level])=>{
        const tone=ac.createOscillator(),trim=ac.createGain();
        tone.frequency.value=hz;
        trim.gain.value=level;
        tone.connect(trim).connect(gain);
        tone.start();
        return tone;
      });
      motor={gain,tones};
    }
    const proximity=Math.max(0,1-Math.abs(player.x-1220)/1050);
    const volume=(.012+.019*proximity)*(1+.18*load);
    motor.gain.gain.setTargetAtTime(volume,motor.gain.context.currentTime,.09);
  }
  function drawMachine(now){
    const t=now/1000,load=Math.sin(t*2.7+.55*Math.sin(t*1.3));
    motorSound(load);
    ctx.save();
    // Cover the painted needle inside the scale and pivot at the brass hub.
    ctx.lineWidth=2.7;ctx.strokeStyle='#eac288';
    ctx.beginPath();ctx.moveTo(1199,342);ctx.lineTo(1200,369);ctx.stroke();
    ctx.save();ctx.translate(1200,372);
    ctx.rotate(.34*load+.06*Math.sin(t*8)+.018*Math.sin(t*43));
    ctx.strokeStyle='#321e14';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(0,-33);ctx.stroke();ctx.restore();

    ctx.save();ctx.translate(1228,440);
    ctx.beginPath();ctx.arc(0,0,33,0,Math.PI*2);ctx.clip();
    const glass=ctx.createRadialGradient(-4,-6,1,0,0,34);
    glass.addColorStop(0,'#394930');glass.addColorStop(1,'#101914');
    ctx.fillStyle=glass;ctx.fillRect(-34,-34,68,68);
    ctx.strokeStyle='#e0ff98';ctx.shadowColor='#adff42';ctx.shadowBlur=5;
    ctx.lineWidth=1.8;ctx.beginPath();
    for(let x=-34;x<=34;x++){
      const u=(x-42*t)%54;
      const y=Math.sin(u*.35)*3+Math.sin(u*.7)*1.3+
        (11+3*load)*Math.sin(u*.52)*Math.pow(Math.cos(u*Math.PI/54),12);
      ctx.lineTo(x,y);
    }
    ctx.stroke();ctx.restore();
    for(const [x,y,r,power] of [[1233,265,54,.43+.15*load],[1292,418,16,.48+.4*load],
      [1291,442,16,.5-.42*load],[1290,466,16,.54+.4*Math.sin(t*5)]]){
      const glow=ctx.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,'#ffec72');glow.addColorStop(1,'rgba(255,117,6,0)');
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=power;
      ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    ctx.restore();
  }
  let lastDrip;
  function drawBathroomHall(now){
    ctx.save();
    // The tube, its image in the mirror and the wet floor share one ballast.
    const cycle=now%11700;
    const dip=(at,width)=>Math.max(0,1-Math.abs(cycle-at)/width);
    const dim=.76*dip(1850,90)+.42*dip(2050,65)+.6*dip(7610,145);
    function glow(x,y,w,h,angle,alpha){
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.scale(w,h);
      const halo=ctx.createRadialGradient(0,0,0,0,0,1);
      halo.addColorStop(0,'#ffec92');
      halo.addColorStop(1,'#ffdf7200');
      ctx.fillStyle=halo;
      ctx.globalAlpha=alpha;
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();
    }
    glow(874,119,229,79,-.12,(1-dim)*.32);
    glow(931,351,62,29,-.18,(1-dim)*.24);
    glow(880,730,56,85,0,(1-dim)*.22);
    if(dim){
      ctx.fillStyle='#18162c';
      ctx.globalAlpha=dim*.19;
      ctx.fillRect(0,0,1672,941);
      ctx.globalAlpha=dim;
      ctx.fill(new Path2D('M748 122 L986 94 L1002 112 L765 142 Z M880 355 L975 336 L962 351 L892 365 Z'));
    }

    // Water spills over the rim, gathers under the basin, then breaks free.
    const t=now%3160;
    const age=t<1430?t:t-1430;
    const fall=Math.min(1,age/335);
    // Trigger once on the splash frame. Never replay missed drops after a pause.
    const impact=Math.round(now-age+335);
    if(age>=335 && age<435 && impact!==lastDrip){
      lastDrip=impact;
      if(!document.hidden && soundSlider.valueAsNumber && !document.querySelector('dialog[open]')){
        playClip(t<1430?'drip-1':'drip-2');
      }
    }
    ctx.globalAlpha=1;
    ctx.strokeStyle='#fffbda';
    ctx.lineWidth=1.6;
    ctx.lineCap='round';
    const glint=535+(now%560)/560*57;
    ctx.beginPath();ctx.moveTo(895,glint);ctx.lineTo(895,glint+6);ctx.stroke();
    function bead(x,y,r,h){
      ctx.fillStyle='#bad8d9';
      ctx.strokeStyle='#342d29';
      ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fffce7';
      ctx.beginPath();ctx.ellipse(x-.6,y-1,.85,h*.5,0,0,Math.PI*2);ctx.fill();
    }
    if(age<335)bead(884,603+94*fall*fall,2.7,4+fall*3);
    const growth=Math.min(1,age/(t<1430?1430:1730));
    if(growth>.12)bead(884,599+4*growth,3*growth,4*growth);
    ctx.translate(884,700);
    for(const delay of [0,165]){
      const u=(age-335-delay)/850;
      if(u<0||u>=1)continue;
      ctx.globalAlpha=(1-u)*.9;
      ctx.strokeStyle='#ffefb0';
      ctx.beginPath();ctx.ellipse(0,0,5+53*u,1+6*u,0,0,Math.PI*2);ctx.stroke();
    }
    const splash=(age-335)/290;
    if(splash>=0&&splash<1){
      ctx.globalAlpha=1-splash*splash;
      for(const dx of [-17,-7,11,20]){
        const height=26-Math.abs(dx)*.8;
        bead(dx*splash,-4*height*splash*(1-splash),1.4,2.3);
      }
    }
    ctx.restore();
  }
  function draw(now,walking){
    const scene=plan[room];
    const bg=picture(rooms[room].art);
    // WebP dimensions can be available before the door layer can copy the painting.
    if(!bg.complete||!bg.naturalWidth||!roomDoors.draw(room,bg,scene.doors)){ctx.clearRect(0,0,1672,941);return;}
    if(room==='gummizelle'&&cellVisit.draw(now,bg,walking))return;
    if(room==='zimmer1')roommates.draw(now,bg,walking);
    if(room==='behandlung')drawMachine(now);
    if(room==='badflur')drawBathroomHall(now);
    if(toilets[room])drawFlush(now,bg);
    if(room==='telefon')drawGuard(now);
    if(room==='zelt')drawKing(now);
    drawDandelions();
    ctx.save();
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    function sign(x,y,title,active,width){
      ctx.font='bold 30px Georgia, serif';
      const w=Math.min(width,ctx.measureText(title).width+44);
      ctx.beginPath();ctx.roundRect(x-w/2,y-27,w,54,10);
      ctx.lineWidth=5;ctx.strokeStyle='#251928';ctx.fillStyle=active?'#ffcd61':'#ffedc8';
      ctx.fill();ctx.stroke();ctx.fillStyle='#2d1e2c';
      ctx.fillText(title,x,y+1,w-24);
    }
    if(speech.until<=now)sign(836,53,levels[scene.level]+'  ·  '+scene.name,false,750);
    const near=nearest();
    if(room==='partybad')sign(1256,409,'Radio · E',partyRadio.near(),270);
    for(const d of scene.doors){
      if(d.vent)continue;
      const next=plan[d.to];
      const arrow=next&&scene.level<5&&next.level<5&&scene.level!==next.level?
        (next.level>scene.level?'↑ ':'↓ '):'';
      sign(d.cx,d.cy,arrow+rooms[d.to].name,d===near,d.width);
    }
    ctx.restore();
    if(crawlPose.active(room))crawlPose.draw(now,walking);
    else drawDuo(now,walking?[0,1,0,2][Math.floor(now/115)%4]:0);
    if(room==='partybad')partyRadio.draw(now);
  }
  return {has,ids,draw,click,use,tour,prepareFlush};
})();
