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
    waschkueche:['Waschküche','lift'],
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
    wachwc:['Personal-WC und Medikamentenzimmer'],
    zellenflur:['Zellenflur','behandlung isolation gummizelle schluessel kammer'],
    gummizelle:['Gummizelle'],
    isolation:['Isolierzimmer'],
    schluessel:['Schlüsselzimmer'],
    behandlung:['Behandlungsraum','gedenken'],
    gedenken:['Pathologie','schacht'],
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
    hof:['Hinterhof','garage'],
    mauer:['Garten an der Mauer','garage pavillon'],
    pavillon:['Pavillon'],
    zufahrt:['Zufahrtsweg','parkplatz haupttor'],
    parkplatz:['Parkplatz','garage'],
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
    station:[437,907,326,270,40,1570,775],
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
    kellerflur:[144,498,1186,1522],waschkueche:[143,1545],
    heizung:[188,488,1505],werkstatt:[182,1515],wartung:[126,1543],
    station:[146,438,1275,1532],patienten:[145,427,1266,1530],zimmer1:[211],
    zimmer2:[190],badflur:[152,429,1242,1510],bad:[166,1490],
    partybad:[188],schlafsaal:[155],waesche:[173,491],
    lift:[201,517,1452],telefon:[197,530,1504],fernsehen:[134,387,1518],
    spielrunde:[128],zelt:[179],
    malzimmer:[197],gitter:[175,473,1484],wache:[192,1485],
    wachwc:[204],zellenflur:[146,413,690,1000,1276,1529],isolation:[246,651],
    schluessel:[190],behandlung:[148,1523],gedenken:[130,1520],
    dachflur:[185,454,1247,1516],personal:[172,438,1245,1519],ueberwachung:[201],
    teekueche:[247],wc:[210],direktor:[153,1510],
    schacht:[265,834,1405],gummizelle:[1454,238],kammer:[180,1498],
    turmflur:[451,171,1204,1495],uhrturm:[209],gartenweg:[197,501,1159,1490],
    rosen:[150,472,1487],veranda:[129,420,1507],zen:[169,1466],
    brunnen:[223,546,1491],hof:[160,446,1500],
    mauer:[169,522,1493],pavillon:[146],zufahrt:[153,464,1480],
    parkplatz:[157,1500],haupttor:[191,1467],garage:[161,500,1474],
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
      if(id==='garage'){
        const [left,top,right,bottom]={
          hof:[35,205,296,626],mauer:[430,307,570,582],parkplatz:[1285,211,1652,612]
        }[door.to];
        Object.assign(door,{left,top,right,bottom,cy:door.to==='mauer'?249:157});
      }
      if(id==='hof'&&door.to==='garage')Object.assign(door,{left:1370,top:407,right:1659,bottom:730});
      if(id==='lift'){
        const cabin=door.to==='waesche';
        Object.assign(door,{left:x-111,right:x+(cabin?150:111),top:cabin?276:door.to==='hinterflur'?355:386,bottom:785});
      }
      if(id==='wachwc')Object.assign(door,{left:80,right:316,top:202,bottom:800});
      if(id==='partybad')Object.assign(door,{left:84,right:292,top:238,bottom:716});
      if(id==='zellenflur'){
        Object.assign(door,{left:x-114,right:x+114,top:254,bottom:770,cy:201});
      }
      if(door.to==='schacht'){
        const y=id==='gummizelle'?420:619;
        Object.assign(door,{cy:y-110,left:x-100,right:x+100,top:y-62,bottom:y+62});
      }
      if(id==='gedenken'&&door.to==='behandlung')Object.assign(door,{left:36,right:220,top:179,bottom:758});
      if(id==='gedenken'&&door.to==='schacht')Object.assign(door,{left:1390,right:1650,top:536,bottom:745});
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
  rooms.fernsehen.start=rooms.fernsehen.entries.westflur=[302,843,1];
  rooms.westflur.entries.fernsehen=[1040,843,-1];
  rooms.station.start=rooms.station.entries.treppenhaus=[286,843,1];
  rooms.aufenthalt.start=rooms.aufenthalt.entries.fernsehen=[420,843,1];
  rooms.fernsehen.entries.aufenthalt=[575,843,1];
  rooms.lift.start=[810,843,-1];
  rooms.kammer.start=rooms.kammer.entries.zellenflur=[395,843,1];
  rooms.zelt.start=rooms.zelt.entries.telefon=[410,843,1];
  rooms.gedenken.start=rooms.gedenken.entries.behandlung=[311,843,1];
  rooms.gedenken.entries.schacht=[1260,843,-1];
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
    if(room==='gitter' && to==='zellenflur' && !inventory.cellsUnlocked()){
      if(!inventory.unlockCells()){
        courtyardSay('Tanya: Abgeschlossen. Wer bewacht denn hier die Schlüssel?');
        return;
      }
      gateOpened=performance.now();
      courtyardSay('Tanya: Na bitte. Der Weg ist frei!');
      return;
    }
    if(((room==='zellenflur' && to==='isolation') || (room==='isolation' && to==='zellenflur')) && !inventory.isolationUnlocked()){
      if(!inventory.unlockIsolation()){
        courtyardSay('Tanya: Abgeschlossen. Der Schlüssel hängt bestimmt im Wachraum.');
        return;
      }
      courtyardSay('Tanya: Aufgeschlossen. So viel zum Thema Isolation.');
      return;
    }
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
  function takeDuck(){
    if(room!=='bad'||inventory.has('rubberDuck'))return;
    inventory.add('rubberDuck');
    courtyardSay('Tanya: Du kommst mit. Aber keinen Pieps!');
  }
  const treatmentChair={
    outline:new Path2D('M401 384H501V442L535 451L589 553L590 516L698 493V531L667 539V557L718 582L784 666L774 696L691 706L627 653V693L687 717V741H469V711L535 693L543 663L494 677L465 610L430 595L436 550L403 464L427 443L400 429Z'),
    lines:[
      'Einmal bitte eine Lobotomie. Danke.',
      'Ich wollte nur die Spitzen schneiden lassen.',
      'Telany, wenn ich gleich „Aaaah“ sage, ziehst du den Stecker.',
      'Oh, mit Fußstütze. Ist das schon privat?',
      'Kann ich die peinlichen Erinnerungen einzeln abwählen?'
    ]
  };
  function inspectChair(){
    player.face=player.x>585 ? -1 : 1;
    courtyardSay('Tanya: '+nextLine(treatmentChair));
    return true;
  }
  function use(){
    if(room==='behandlung'&&player.x>=980&&player.x<=1345)return toggleMachine();
    if(room==='behandlung'&&player.x>=399&&player.x<=791)return inspectChair();
    if(room==='wache'&&Math.abs(player.x-953)<75){
      const key=boardKeys.find(onBoard);
      if(key)return takeKey(key);
    }
    if(room==='wache'&&Math.abs(player.x-1110)<125)return cabinet.use();
    if(room==='wache'&&Math.abs(player.x-496)<104)return deskFan.toggle();
    if(room==='bad'&&!inventory.has('rubberDuck')&&Math.abs(player.x-805)<145)return takeDuck();
    if(room==='partybad'&&partyRadio.near())return partyRadio.start();
    if(room==='gummizelle'&&cellVisit.use())return;
    if(room==='telefon'&&player.x>=610&&player.x<=805)return guardTalk();
    if(room==='zelt'&&Math.abs(player.x-1210)<220)return audience();
    const d=nearest();
    if(d)return go(d);
    if(room==='zimmer1'&&roommates.use())return;
    if(!pickDandelion()) courtyardSay('Telany: Schtell dich mal vor einen der Durchgängähhh.');
  }
  let guardTurn=0,guardAt=-Infinity;
  const guardLines=[
    'Tanya: Ich möchte zu König Adrian.',
    'Droggelbecher!',
    'Tanya: Warte. Ich kenn das Passwort. Alle meine E…',
    'DROGGELBECHER!',
    'Tanya: … schwimmen auf dem See.',
    'Telany: Das macht dann 500 Kanahlpunktähhh.',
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
  function drawPoki(now){
    const sheet=picture('poki.webp');
    if(!sheet.naturalWidth)return;
    const t=now/1000;
    ctx.save();
    ctx.fillStyle='rgba(25,15,32,.34)';
    ctx.beginPath();ctx.ellipse(1164,709,66,11,0,0,Math.PI*2);ctx.fill();
    ctx.translate(1089,347);
    ctx.scale(.25,.25);
    // Keep his shoes and lap still. Pivot the head just above the collar.
    ctx.drawImage(sheet,0,264,512,504,0,528,1024,1008);
    ctx.translate(711,528);
    ctx.rotate(.014*Math.sin(t*1.6)+.025*Math.sin(t*.61));
    ctx.translate(-711,-528);
    ctx.drawImage(sheet,0,0,512,266,0,0,1024,532);
    // Keep his gaze on the screen.
    for(const [x,y,dy] of [[550,300,12],[619,315,15]]){
      ctx.fillStyle='#fffaf6';ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#170f12';ctx.beginPath();ctx.arc(x,y+dy,6,0,Math.PI*2);ctx.fill();
    }
    const blink=Math.max(0,1-Math.abs(now%5130-2130)/128,1-Math.abs(now%8970-4380)/105);
    if(blink>0){
      ctx.fillStyle='#edb78f';ctx.strokeStyle='#170f12';ctx.lineWidth=7;
      for(const [x,y,w,h] of [[559,311,21,27],[640,329,38,35]]){
        ctx.save();ctx.translate(x,y);
        ctx.beginPath();ctx.ellipse(0,0,w,h,0,0,Math.PI*2);ctx.clip();
        const lid=-h+(2*h-3)*blink;
        ctx.fillRect(-w,-h,2*w,lid+h);
        ctx.beginPath();ctx.moveTo(-w,lid);ctx.quadraticCurveTo(0,lid+5,w,lid);ctx.stroke();
        ctx.restore();
      }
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
      targets:[[728,623,876,798],[704,239,884,350],[872,260,910,541]],
      handle:[891,488,534],lid:[800,641,70,15]
    },
    bad:{
      targets:[[1114,557,1268,735],[1114,226,1291,350],[1282,260,1328,485]],
      handle:[1304,417,475],lid:[1191,577,64,14]
    }
  };
  const showers=[
    [506,312,448,525,'Hier kommt nur heiße Luft.'],
    [721,331,661,526,'Die hat wohl heute frei.'],
    [918,347,856,527,null],
    [1085,363,1022,529,'Ein Tropfen. Für uns beide?'],
    [1233,374,1176,532,'Die letzte Dusche macht das Licht aus. Oder auch nicht.']
  ];
  let sprayedAt=-Infinity,poppedAt=-Infinity;
  function turnShower([,,,,line]){
    player.face=-1;
    if(line)return courtyardSay('Tanya: '+line);
    sprayedAt=performance.now();
    player.stunnedUntil=sprayedAt+990;
    if(soundSlider.valueAsNumber)playClip('water',.85);
    courtyardSay('Tanya: Iiiih! Kalt, kalt, kalt!');
  }

  function popBalloon(){
    poppedAt=performance.now();
    if(!soundSlider.valueAsNumber)return;
    // A sharp tear followed by the short, falling resonance of the latex.
    const bus=gameAudio.sound(), ac=bus.context;
    ac.resume();
    const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.18),ac.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++){
      const t=i/ac.sampleRate;
      data[i]=.32*(Math.random()*2-1)*Math.exp(-95*t)
        +.36*Math.sin(2*Math.PI*(110*t+5*(1-Math.exp(-116*t))))*Math.exp(-38*t);
    }
    const source=ac.createBufferSource();
    source.buffer=buffer;
    source.connect(bus);
    source.start();
  }

  function drawBalloon(c,bg,now){
    if(!Number.isFinite(poppedAt))return;
    c.save();
    // Restore the wall and floor separately along their sloping joint.
    c.save();
    c.clip(new Path2D('M1088 612H1155V649L1088 651Z'));
    c.drawImage(bg,1027,614,67,42,1088,612,67,42);
    c.restore();
    c.save();
    c.clip(new Path2D('M1088 649L1158 647V680H1108L1103 673L1088 665Z'));
    c.drawImage(bg,1018,654,70,22,1088,647,70,33);
    c.restore();
    c.strokeStyle='#21161d';c.lineWidth=2;
    c.stroke(new Path2D('M1087 650L1159 648'));
    const t=Math.max(0,(now-poppedAt)/600);
    c.translate(1122,647);
    if(t<.24){
      c.beginPath();
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,r=(i%2?19:45)*(1+2*t);
        c.lineTo(r*Math.cos(a),r*Math.sin(a));
      }
      c.fillStyle='#fff4bf';c.fill();
    }
    for(let i=0;i<8;i++){
      const u=Math.min(1,t),a=i*2.4;
      c.save();
      c.translate(Math.cos(a)*(10+62*u),Math.min(29+8*Math.sin(a),-u*(75+65*Math.sin(a))+190*u*u));
      c.rotate(a+u*7);
      c.fillStyle=i%2?'#ff88a5':'#bd436c';c.strokeStyle='#33182a';c.lineWidth=1.6;
      const scrap=new Path2D('M-6 0Q-3 -5 5 -2L3 3Z');
      c.fill(scrap);c.stroke(scrap);c.restore();
    }
    c.restore();
  }

  function drawSpray(age,bg){
    const [,,vx,vy]=showers[2];
    ctx.save();
    ctx.translate(vx,vy);
    ctx.rotate(1.3*clamp(Math.min(age/150,(900-age)/190),0,1));
    ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.clip();
    ctx.drawImage(bg,vx-15,vy-15,30,30,-15,-15,30,30);
    ctx.restore();
    ctx.save();ctx.lineCap='round';
    for(let i=0;i<22;i++){
      const u=(i-10.5)/10.5;
      for(let k=0;k<6;k++){
        const elapsed=age-115-(i*47%79)-k*94;
        if(elapsed<0||elapsed>340)continue;
        const t=elapsed/340;
        ctx.strokeStyle=i%2?'#efffffdb':'#83d6f7bb';
        ctx.lineWidth=i%3?2:3;
        ctx.beginPath();
        ctx.moveTo(918+u*(24+55*t),346+430*t*t);
        ctx.lineTo(918+u*(25+55*t),352+430*t*t+30*t);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  const staffRemarks=[
    {left:1139,top:491,right:1223,bottom:605,stand:1034,line:'Abgeschlossen. Sogar das Schloss trägt einen Gürtel.'},
    {left:1351,top:390,right:1412,bottom:517,stand:1250,line:'Hier steht: „Schlüssel nach Gebrauch einschließen.“'},
    {left:952,top:187,right:1409,bottom:787,stand:1034,line:'Die ganze Apotheke auf dem Klo. Praktisch bei Nebenwirkungen.'},
    {left:328,top:353,right:431,bottom:446,line:'Die Mütze hat heute Sitzwache.'},
    {left:657,top:474,right:745,bottom:640,line:'Zwei Streifen. Schon wieder ein Vorgesetzter.'},
    {left:555,top:461,right:626,bottom:499,line:'Die Seife riecht nach Krankenhaus. Woher wohl?'},
    {left:860,top:563,right:930,bottom:628,line:'Das einzige Rezept hier, das man abreißen darf.'}
  ];
  const hallRemarks=[
    {left:728,top:439,right:792,bottom:613,line:'Das Handtuch hat zwei Streifen. Wer hat das denn befördert?'},
    {left:984,top:490,right:1046,bottom:535,line:'Die Seife ist noch originalverpackt. In Staub.'}
  ];
  const bathRemarks=[
    {left:328,top:451,right:413,bottom:612,line:'Das Handtuch kann man an die Wand lehnen.'},
    {left:392,top:368,right:442,bottom:414,line:'Die Seife hat schon mehr Löcher als mein Alibi.'},
    {left:1266,top:493,right:1354,bottom:592,line:'Zweilagig. Hier muss die Privatstation sein.'}
  ];
  const boardKeys=[
    {id:'cellKey',used:()=>inventory.cellsUnlocked(),x:1062,y:254,sx:0,angle:-.09,
      line:'„Zellenflur“. Gut, dass hier alles streng geheim ist.'},
    {id:'isolationKey',used:()=>inventory.isolationUnlocked(),x:974,y:259,sx:192,angle:.07,
      line:'„Isolierzimmer“. Für den Fall, dass ich mal meine Ruhe brauche.'}
  ];
  const onBoard=key=>!key.used()&&!inventory.has(key.id);
  function takeKey(key){
    if(!onBoard(key))return;
    player.face=player.x>key.x?-1:1;
    inventory.add(key.id);
    courtyardSay('Tanya: '+key.line);
  }
  function drawKeys(){
    const board=picture('schluesselbrett.webp');
    if(!board.naturalWidth)return;
    ctx.save();
    ctx.transform(1,-.059,.012,1,906,203);
    ctx.drawImage(board,0,0,224,186);
    ctx.restore();
    const sheet=picture('wachschluessel.webp');
    for(const key of boardKeys){
      const {x,y,sx,angle}=key;
      if(!onBoard(key)||!sheet.naturalWidth)continue;
      ctx.save();
      ctx.translate(x,y+6);ctx.rotate(angle);
      ctx.shadowColor='#1b0c09da';ctx.shadowOffsetX=2;ctx.shadowOffsetY=3;ctx.shadowBlur=2;
      ctx.drawImage(sheet,sx,0,192,384,-26,-21,52,104);
      ctx.restore();
    }
  }

  let gateOpened=-Infinity;
  function drawGate(now){
    const t=inventory.cellsUnlocked()?clamp((now-gateOpened)/750,0,1):0;
    if(t===1)return;
    ctx.save();
    ctx.translate(1361,0);
    ctx.scale(Math.cos(t*Math.PI/2),1);
    ctx.lineCap='round';
    function iron(x,y,u,v,width){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
      ctx.lineWidth=width;ctx.strokeStyle='#140f14';ctx.stroke();
      ctx.lineWidth=width-4;ctx.strokeStyle='#524945';ctx.stroke();
      ctx.save();ctx.translate(-1,-1);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
      ctx.strokeStyle='#a18b71';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
    }
    for(let i=0;i<=10;i++)iron(i*25,267-4*i,i*25,755+i,i===0||i===10?13:9);
    for(const [a,b] of [[267,227],[313,277],[487,465],[532,514],[708,715],[755,765]])
      iron(0,a,250,b,12);
    if(t<.12){
      ctx.translate(213,496);
      ctx.lineWidth=13;ctx.strokeStyle='#21161a';
      const loop=new Path2D('M-13 0V-21A13 13 0 0 1 13 -21V0');
      ctx.stroke(loop);ctx.strokeStyle='#ceac7e';ctx.lineWidth=7;ctx.stroke(loop);
      ctx.beginPath();ctx.roundRect(-26,-6,52,45,6);
      const brass=ctx.createLinearGradient(-24,0,24,0);
      brass.addColorStop(0,'#c28228');brass.addColorStop(.4,'#ffe085');brass.addColorStop(1,'#c5822b');
      ctx.fillStyle=brass;ctx.fill();ctx.strokeStyle='#221418';ctx.lineWidth=4;ctx.stroke();
      ctx.fillStyle='#24161b';ctx.fill(new Path2D('M-3 15A7 7 0 1 1 3 15L6 29H-6Z'));
    }
    ctx.restore();
  }

  // The second drawer slides towards the viewer. Only the folder survives a room change.
  const cabinet=(()=>{
    let open=false,changed=-Infinity;
    function reset(){open=false;changed=-Infinity;}
    function hit(x,y){
      return x>=1136 && x<=1327 && y>=325 && y<=716;
    }
    function use(){
      const now=performance.now();
      if(now-changed<460)return true;
      player.face=1;
      if(open&&!inventory.has('tanyaFile')){
        inventory.add('tanyaFile');
        courtyardSay('Tanya: Die nehme ich mit. Ist ja meine.');
      }else{
        open=!open;
        changed=now;
        if(open) courtyardSay(inventory.has('tanyaFile')
          ? 'Tanya: Meine Akte hab ich schon.' : 'Tanya: Moment mal. Da steht mein Name!');
      }
      return true;
    }
    function draw(now,bg){
      const phase=clamp((now-changed)/420,0,1);
      const amount=(1-Math.cos(Math.PI*(open?phase:1-phase)))/2;
      if(!amount)return;
      ctx.save();
      const dx=-24*amount,dy=60*amount;
      ctx.lineWidth=3;ctx.strokeStyle='#21171a';ctx.lineJoin='round';
      function panel(path,color){
        const shape=new Path2D(path);
        ctx.fillStyle=color;ctx.fill(shape);ctx.stroke(shape);
      }
      panel('M1143 423H1271V508H1143Z','#261c1b');
      panel(`M1271 423v83l${dx} ${dy}v-83Z`,'#50473d');
      ctx.save();
      ctx.beginPath();ctx.rect(1098,423,176,dy+2);ctx.clip();
      for(let i=0;i<6;i++){
        ctx.save();ctx.translate(1151+dx*i/6,429+dy*i/6);
        panel('M0 0h110v26H0Z',i%2?'#b18c60':'#d7bd85');
        ctx.restore();
      }
      ctx.restore();
      if(!inventory.has('tanyaFile')){
        ctx.save();ctx.translate(1150+dx*.7,423+dy-58*amount);
        ctx.scale(1,amount);
        panel('M0 65V6Q0 0 6 0H44L52 7H110V65Z','#f3be69');
        ctx.fillStyle='#ffefd2';ctx.fillRect(10,14,90,32);
        ctx.font='bold 23px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillStyle='#612436';ctx.fillText('Tanya',55,30);
        ctx.restore();
      }
      ctx.drawImage(bg,1143,422,130,86,1143+dx,422+dy,130,86);
      ctx.restore();
    }
    return {hit,use,draw,reset};
  })();

  const guardRemarks=[
    {left:918,top:499,right:979,bottom:562,line:'Der Kaffee ist so stark, der hat hier Schlüsselgewalt.'},
    {left:357,top:302,right:435,bottom:432,line:'„Kontrollgang durchführen.“ Hat jemand im Sitzen abgehakt.'},
    {left:980,top:516,right:1080,bottom:565,line:'Von gestern. Dann weiß ich ja, was heute passiert ist.'}
  ];
  const grilleRemarks=[
    {left:673,top:533,right:1048,bottom:754,line:'So viele Rippen und nicht mal ein Bauchnabel.'}
  ];
  const cartRemarks=[
    {left:846,top:470,right:902,bottom:541,lines:[
      'Wenn da Kekse drin sind, verzeih ich ihnen den Stuhl.',
      '„Steril“. Also wieder nur Watte.']},
    {left:903,top:487,right:932,bottom:523,lines:[
      'Dreimal täglich schütteln. Die Flasche oder mich?',
      'Braunes Glas. Damit man die Nebenwirkungen nicht sieht.']},
    {left:914,top:524,right:974,bottom:541,lines:[
      'Da leg ich nachher meine guten Vorsätze rein.',
      'Ein Aschenbecher für Nichtraucher. Schön sauber.']},
    {left:941,top:475,right:1009,bottom:523,lines:[
      'Vier Schnäpse. Und keiner traut sich anzustoßen.',
      'Telany, die Blumenvasen sind eingelaufen.']},
    {left:839,top:602,right:919,bottom:637,lines:[
      'Die Salatschüssel kenn ich aus der Kantine.',
      'Da ist mein Spiegelbild drin. Es will auch raus.']},
    {left:920,top:593,right:1006,bottom:638,lines:[
      'Ich werf das Handtuch. Die anderen zwei behalt ich.',
      'So ordentlich gefaltet. Die waren noch nie bei mir.']}
  ];
  const phoneNotes=[
    {left:881,top:302,right:942,bottom:400,lines:[
      '„Suche Fluchthelfer.“ Endlich mal ein Stellenangebot für mich.',
      '„Ausbruch am Freitag.“ Mist. Da hab ich schon frei.']},
    {left:943,top:365,right:983,bottom:435,lines:[
      '„Selbsthilfegruppe für Unentschlossene. Vielleicht Dienstag.“',
      '„Treffen der Anonymen.“ Darunter eine Namensliste.']},
    {left:866,top:405,right:923,bottom:450,lines:[
      '„Bitte abreißen.“ Hat sich wohl jemand nicht ganz getraut.',
      '„Vermisst: zweite Hälfte dieses Zettels.“']},
    {left:1154,top:345,right:1218,bottom:459,lines:[
      '„Tausche Fensterplatz gegen Fenstergriff.“',
      '„Biete Einzelzimmer. Tür nur von außen zu öffnen.“']}
  ];
  let busyTone;
  function stopBusyTone(){
    busyTone?.stop();
    busyTone=null;
  }
  function listenToPhone(){
    player.face=player.x>1012?-1:1;
    speech.until=0;
    stopBusyTone();
    if(!soundSlider.valueAsNumber)return;
    const bus=gameAudio.sound(),ac=bus.context;
    ac.resume();
    const tone=ac.createOscillator(),gain=ac.createGain();
    tone.frequency.value=425;
    tone.connect(gain).connect(bus);
    const start=ac.currentTime;
    for(let i=0;i<3;i++){
      const t=start+i*.96;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.052,t+.01);
      gain.gain.setValueAtTime(.052,t+.47);
      gain.gain.linearRampToValueAtTime(0,t+.48);
    }
    busyTone=tone;
    tone.onended=()=>{
      tone.disconnect();gain.disconnect();
      if(busyTone===tone)busyTone=null;
    };
    tone.start(start);tone.stop(start+2.4);
  }
﻿  const binNotes=[
    {left:678,top:563,right:818,bottom:736,stand:625,lines:[
      '„Restmüll“. Ach, hier kommen die guten Vorsätze hin.',
      'Ich klopf lieber erst. Die Wohnung nebenan ist ja auch belegt.']},
    {left:819,top:507,right:960,bottom:736,stand:746,lines:[
      'Einzimmerwohnung mit Dachterrasse. Schon vermietet.',
      'Vorsicht. Der Deckel hat Personal.']},
    {left:965,top:576,right:1094,bottom:737,stand:1170,lines:[
      'Die Delle war schon drin, als ich kam.',
      'Telany, da hat jemand versucht, den Müll von außen zu pressen.']}
  ];
  let meowedAt=-Infinity;
  function annoyCat(){
    player.face=player.x>900?-1:1;
    speech.until=0;
    meowedAt=performance.now();
    if(soundSlider.valueAsNumber)playClip('hofkatze');
  }
  function takePebble(){
    if(inventory.has('pebble'))return;
    player.face=-1;
    inventory.add('pebble');
    courtyardSay('Tanya: Dich nenn ich Kiesbert.');
  }
  const pebblePatch=new Path2D('M1104 720L1110 710L1114 693L1139 690L1147 716L1146 723L1104 725Z');
  function drawYard(now,bg){
    if(inventory.has('pebble')){
      ctx.save();
      ctx.clip(pebblePatch);
      ctx.drawImage(bg,1140,574,45,28,1103,690,45,28);
      const shade=ctx.createLinearGradient(1105,692,1109,718);
      shade.addColorStop(0,'#44203433');shade.addColorStop(1,'#29132aab');
      ctx.fillStyle=shade;ctx.fillRect(1103,690,45,29);
      ctx.drawImage(bg,1112,728,46,8,1103,718,46,8);
      ctx.strokeStyle='#281628';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(1104,720);ctx.lineTo(1146,717);ctx.stroke();
      ctx.restore();
    }
    const age=now-meowedAt;
    const blink=Math.max(0,1-Math.abs(now%4650-2400)/135);
    const squint=age>=0&&age<1100 ? .72*Math.sin(Math.PI*age/1100):0;
    const shut=Math.max(blink,squint);
    if(!shut)return;
    ctx.save();
    ctx.fillStyle='#dca482';ctx.strokeStyle='#1b1015';ctx.lineWidth=2;
    for(const [x,side] of [[889,1],[914,-1]]){
      ctx.save();ctx.translate(x,580);ctx.scale(side,1);
      const lid=new Path2D('M-9 -1L9 1Q1 '+(19*shut)+' -9 -1Z');
      ctx.fill(lid);ctx.stroke(lid);
      ctx.restore();
    }
    ctx.restore();
  }
  const remarksByRoom={hof:binNotes,telefon:phoneNotes,behandlung:cartRemarks,gitter:grilleRemarks,wache:guardRemarks,bad:bathRemarks,badflur:hallRemarks,wachwc:staffRemarks};
﻿  // Keep the walkable position intact while the cutscene moves her back to the seat.
  let bathroomStart=null,trickleStarted=false;
  const bathroomBusy=()=>bathroomStart!==null;
  const mosaic=document.createElement('canvas');
  mosaic.width=11;mosaic.height=15;
  function sitDown(){
    bathroomStart=performance.now();
    trickleStarted=false;
    player.face=-1;
    keys.clear();
    pointer=null;
    speech.until=0;
    clearHover();
  }
  function relaxedFace(){
    // Rebuild the cheek under the far eye before placing the closed lids.
    ctx.lineJoin=ctx.lineCap='round';
    ctx.fillStyle='#120e12';
    ctx.fill(new Path2D('M139 156L154 141L155 201Q137 183 139 156Z'));
    ctx.fillStyle='#ffdab5';
    ctx.fill(new Path2D('M150 148L169 132Q200 144 242 128L277 156L269 205L238 254L189 259Q149 219 150 148Z'));
    ctx.strokeStyle='#120e12';ctx.lineWidth=7;
    ctx.stroke(new Path2D('M151 150Q145 210 177 254'));
    ctx.stroke(new Path2D('M170 142Q181 135 193 140 M217 140Q231 132 246 139'));
    ctx.stroke(new Path2D('M166 170Q179 185 194 171 M218 168Q237 184 257 165'));
    ctx.stroke(new Path2D('M194 192L180 204Q187 212 201 210 M199 233Q220 244 237 225'));
    ctx.fillStyle='#ec977e80';
    ctx.beginPath();ctx.ellipse(250,198,17,8,-.15,0,Math.PI*2);ctx.fill();
  }
  function drawBathroomBreak(now){
    const age=now-bathroomStart;
    if(age>=4450){
      bathroomStart=null;
      lastAction=now;
      flush();
      drawDuo(now,0);
      return;
    }
    const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
    const edge=Math.min(age,4450-age);
    const step=ease(edge/520),sit=ease((edge-490)/410);
    const relief=ease((edge-860)/380);
    if(!trickleStarted&&age>=920&&age<3500){
      trickleStarted=true;
      if(soundSlider.valueAsNumber&&!document.hidden)playClip('trickle');
    }
    const x=player.x+(1194-player.x)*step;
    const floor=player.y+(755-player.y)*step;
    const scale=(385+.45*(floor-755))/955;
    const top=floor-995*scale+sit*46+relief*(5+2*Math.sin(age*.006));
    const sheet=picture('tanya-telany');
    oval(x-18*sit,floor,83,12,'#20173265',0,false);
    ctx.save();
    ctx.translate(x,top);ctx.scale(scale,scale);ctx.translate(-265,0);
    // Fold the skirt over bent knees, keeping both feet on the floor.
    if(sit){
      ctx.fillStyle='#373037';ctx.strokeStyle='#100f15';ctx.lineWidth=8;
      const skirt=new Path2D('M175 443Q-10 448 -27 516L-76 835Q50 879 153 850L287 581L336 445Z');
      ctx.fill(skirt);ctx.stroke(skirt);
    }
    ctx.drawImage(sheet,0,0,470,540,0,0,470,540);
    ctx.drawImage(sheet,0,540,470,455,-sit*159,539,470,456-(top+995*scale-floor)/scale);
    if(relief>0){
      ctx.globalAlpha=relief;
      relaxedFace();
    }
    ctx.restore();
    // Reduce the composited scene to color blocks below the chin, then enlarge without filtering.
    const left=Math.round(x-166),y=Math.round(top+278*scale);
    const h=Math.round(floor-y+22);
    const small=mosaic.getContext('2d');
    small.imageSmoothingQuality='high';
    small.drawImage(canvas,left,y,286,h,0,0,mosaic.width,mosaic.height);
    ctx.save();
    ctx.globalAlpha=ease(edge/230);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(mosaic,left,y,286,h);
    ctx.restore();
  }
  function flush(){
    const now=performance.now();
    if(now-flushedAt>=5000){
      flushedAt=now;
      if(soundSlider.valueAsNumber)playClip('flush');
    }
  }
  // Hover and clicks share the same hit tests. Probing never starts an action.
  function click(x,y,probe=false){
    if(room==='behandlung'&&ctx.isPointInPath(machineOutline,x,y))
      return probe || approach(1016,843,toggleMachine,35);
    if(room==='behandlung'&&ctx.isPointInPath(treatmentChair.outline,x,y)){
      if(probe)return true;
      const stand=clamp(player.x,422,766);
      return approach(stand,843,inspectChair,36);
    }
    if(room==='wache'){
      const key=boardKeys.find(k=>onBoard(k)&&Math.abs(x-k.x)<28&&y>=k.y-14&&y<=k.y+95);
      if(key)return probe || approach(953,843,()=>takeKey(key),36);
    }
    if(room==='wache'&&cabinet.hit(x,y))return probe || approach(1055,843,cabinet.use,45);
    if(room==='wache'&&deskFan.hit(x,y))return probe || approach(419,843,deskFan.toggle,45);
    if(room==='telefon'&&x>=981&&x<=1042&&y>=599&&y<=721)
      return probe || approach(player.x<1012?886:1138,843,listenToPhone,30);
    if(room==='hof'){
      if(x>=846&&x<=955&&y>=550&&y<=609)
        return probe || approach(player.x<900?746:1054,843,annoyCat,30);
      if(!inventory.has('pebble')&&x>=1102&&x<=1149&&y>=691&&y<=731)
        return probe || approach(1232,843,takePebble,25);
    }
    const remarks=remarksByRoom[room];
    if(remarks){
      const prop=remarks.find(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);
      if(prop){
        const center=(prop.left+prop.right)/2;
        return probe || approach(prop.stand??center,843,()=>{
          player.face=player.x>center ? -1 : 1;
          courtyardSay('Tanya: '+(prop.lines?nextLine(prop):prop.line));
        },105);
      }
      if(room==='bad'&&!inventory.has('rubberDuck')&&x>=761&&x<=847&&y>=456&&y<=530)
        return probe || approach(805,843,takeDuck,105);
    }
    if(room==='partybad'){
      if(!Number.isFinite(poppedAt)&&Math.hypot(x-1122,y-647)<39)
        return probe || approach(1032,843,popBalloon,40);
      if(partyRadio.hit(x,y))return probe || approach(1256,843,partyRadio.start,105);
      const shower=showers.find(([head,top,pipe,handle])=>
        (Math.abs(x-head)<48&&Math.abs(y-top)<39)||
        (Math.abs(x-pipe)<31&&y>top-49&&y<handle+32)||
        (x>=pipe-15&&x<=head+12&&y>=top-67&&y<=top-26));
      if(shower)return probe || approach(shower[0]+22,843,()=>turnShower(shower),15);
    }
    if(room==='telefon'&&x>=605&&x<=800&&y>=275&&y<=798)return probe || approach(704,843,guardTalk,105);
    if(room==='zelt'&&x>=1090&&x<=1320&&y>=310&&y<=665)return probe || approach(1170,843,audience,105);
    if(toilets[room]?.targets.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)){
      if(room==='bad'&&y>=557)return probe || approach(1135,843,sitDown,15);
      return probe || approach(toilets[room].lid[0],843,flush,105);
    }
    if(room==='gummizelle'&&cellVisit.click(x,y,probe))return true;
    if(room==='zimmer1'&&roommates.click(x,y,probe))return true;
    const {doors}=plan[room];
    // Labels take priority where they overlap the painted staircase.
    let d=doors.find(d=>!d.vent&&Math.abs(x-d.cx)<=d.width/2&&Math.abs(y-d.cy)<=34)
      ||doors.find(d=>(room!=='treppenhaus'||d.to!=='station')&&x>=d.left&&x<=d.right&&y>=d.top&&y<=d.bottom)
      ||doors.find(d=>room==='treppenhaus'&&d.to==='station'&&x>=d.left&&x<=d.right&&y>=Math.max(d.top,306-x*.17,775-x*.61)&&y<=d.bottom);
    if(!d && room==='turmtreppe' && x>380 && x<1390 && y>675-.35*x && y<856-.31*x){
      d=doors.find(d=>d.to==='wachstube');
    }
    if(!d)return false;
    if(probe)return true;
    if(d.to==='empfang' && y>=846){go(d);return true;}
    return approach(d.foot,crawlPose.active(room)?crawlPose.floor:843,()=>go(d),85);
  }
  let flushedAt=-Infinity;
  function prepareFlush(from){
    if(from==='hof'){
      effects.get('hofkatze')?.pause();
      meowedAt=-Infinity;
    }
    if(room==='hof')getClip('hofkatze');
    if(from==='telefon')stopBusyTone();
    if(from==='wache'){deskFan.reset();cabinet.reset();}
    if(from==='partybad'){
      sprayedAt=poppedAt=-Infinity;
      effects.get('water')?.pause();
    }
    if(from==='bad'){
      bathroomStart=null;
      effects.get('trickle')?.pause();
      showerSound?.pause();
    }
    if(room==='bad')getClip('trickle');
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
  const machineOutline=new Path2D('M1051 710V530L1073 491L1085 314L1141 305V180H1192V260H1202V205H1264V274H1280V157H1330V291L1354 309L1344 708L1300 726Z');
  let motor,machineOn=true;
  function toggleMachine(){
    player.face=player.x>1200 ? -1 : 1;
    machineOn=!machineOn;
    if(!machineOn)stopMotor();
    return true;
  }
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
  const filmFrame=new Path2D('M301 174L400 162L429 315L332 334Z');
  function drawFilm(){
    const film=picture('einhorn-mrt.webp');
    if(!film.complete||!film.naturalWidth)return;
    ctx.save();
    ctx.clip(filmFrame);
    // Fit the tilted wooden frame and keep the unicorn large enough to read.
    ctx.transform(.99,-.15,.19,1,301,174);
    ctx.drawImage(film,-1,-1,102,163);
    ctx.restore();
  }
  function drawMachine(now){
    const t=now/1000,load=Math.sin(t*2.7+.55*Math.sin(t*1.3));
    if(machineOn)motorSound(load);
    ctx.save();
    // Cover the painted needle inside the scale and pivot at the brass hub.
    ctx.lineWidth=2.7;ctx.strokeStyle='#eac288';
    ctx.beginPath();ctx.moveTo(1199,342);ctx.lineTo(1200,369);ctx.stroke();
    ctx.save();ctx.translate(1200,372);
    ctx.rotate(machineOn ? .34*load+.06*Math.sin(t*8)+.018*Math.sin(t*43) : -.85);
    ctx.strokeStyle='#321e14';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(0,-33);ctx.stroke();ctx.restore();

    if(!machineOn){
      // The room painting includes a live trace, a glowing tube and three lamps.
      const glass=ctx.createLinearGradient(1196,406,1256,474);
      glass.addColorStop(0,'#424b43');glass.addColorStop(.55,'#1c2523');glass.addColorStop(1,'#101415');
      ctx.fillStyle=glass;
      ctx.beginPath();ctx.arc(1228,440,34,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#839387';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(1228,440,28,3.54,4.35);ctx.stroke();
      ctx.fillStyle='#24232ae8';
      ctx.fill(new Path2D('M1206 299V243Q1206 221 1233 221Q1260 221 1260 243V295Z'));
      ctx.fillStyle='#a5a39988';
      ctx.fill(new Path2D('M1210 275V244Q1210 230 1226 227Q1215 235 1215 245V267Z'));
      for(const [x,y] of [[1292,418],[1291,442],[1290,466]]){
        ctx.fillStyle='#45362d';ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#937960';ctx.fillRect(x-4,y-4,4,2);
      }
      ctx.restore();
      return;
    }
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
  const duckShape=new Path2D('M777 505 Q775 486 789 498 L798 497 C784 473 816 462 823 482 Q838 480 828 493 L822 496 Q835 510 826 515 L783 513Z');
  let showerSound,lastSplash;
  function drawBath(now,bg){
    const t=now/1000;
    ctx.save();
    // Cover the baked-in duck with foam sampled from the same bank.
    ctx.save();
    ctx.clip(new Path2D('M772 508 Q764 490 787 488 Q788 464 818 469 Q840 475 837 502 L832 514 Q813 515 805 512 L780 513Z'));
    ctx.drawImage(bg,674,467,76,49,765,467,76,49);
    ctx.restore();
    if(!inventory.has('rubberDuck')){
      ctx.save();
      ctx.translate(804+3*Math.sin(t*1.6),495-2+2*Math.cos(t*2.7));
      ctx.rotate(.065*Math.sin(t*2.7));
      ctx.translate(-804,-495);
      ctx.clip(duckShape);
      ctx.drawImage(bg,772,465,70,53,772,465,70,53);
      ctx.restore();
    }
    // Clear the stationary drops between the shower and the foam.
    for(const [x,y,w,h] of [[846,257,10,53],[865,265,15,90]])
      ctx.drawImage(bg,x===865?881:833,y,w,h,x,y,w,h);
    ctx.lineWidth=1.5;
    const cycle=now%10800;
    for(const [start,x,y] of [[0,852,256],[4150,874,263],[6920,863,259]]){
      const age=cycle-start;
      if(age<0||age>960)continue;
      const fall=Math.max(0,(age-380)/405);
      const size=Math.min(1,age/380);
      ctx.save();
      if(fall<1){
        ctx.translate(x,y+193*fall*fall);
        ctx.scale(size,size);
        ctx.fillStyle='#cee6ee';ctx.strokeStyle='#352634';
        const drop=new Path2D('M0 0 Q-8 19 0 19 Q8 19 0 0Z');
        ctx.fill(drop);ctx.stroke(drop);
        ctx.fillStyle='white';ctx.fillRect(-2,10,1.5,5);
      }else{
        const id=Math.round(now-age);
        if(!bathroomBusy() && lastSplash!==id && age<880){
          lastSplash=id;
          if(!document.hidden && soundSlider.valueAsNumber && !document.querySelector('dialog[open]')){
            if(!showerSound){
              const position={level:.075};
              showerSound=effect('drip-1','sound',position);
              position.move(position.level,.04);
              showerSound.preservesPitch=false;
            }
            showerSound.playbackRate=x===874 ? .71 : .77;
            showerSound.currentTime=0;
            showerSound.play().catch(()=>{});
          }
        }
        const u=(age-785)/175;
        ctx.globalAlpha=1-u;
        ctx.fillStyle='#fff4f5';
        for(const s of [-1,0,1]){
          ctx.beginPath();ctx.arc(x+s*16*u,y+207-13*Math.sin(u*Math.PI),2.6,0,7);ctx.fill();
        }
      }
      ctx.restore();
    }
    // Small foam domes swell in waves along the tub edge.
    for(const [x,y,r] of [[632,507,9],[663,508,12],[699,493,9],[741,458,12],[762,484,8],[842,497,10],[881,478,12],[925,466,14],[968,489,11],[1019,492,9]]){
      const wave=Math.sin(t*2+x);
      ctx.beginPath();ctx.arc(x,y-2*wave,r+1.6*wave,Math.PI,2*Math.PI);
      const foam=ctx.createLinearGradient(x,y-r-2,x,y);
      foam.addColorStop(0,'#ffe4d9');foam.addColorStop(.55,'#e1bdd2');foam.addColorStop(1,'#cea5c000');
      ctx.fillStyle=foam;ctx.fill();
      ctx.strokeStyle='#986f8d';ctx.stroke();
      ctx.fillStyle='#fff4e8';ctx.beginPath();ctx.arc(x-4,y-r*.56-3*wave,2.4,0,7);ctx.fill();
    }
    for(let i=0;i<7;i++){
      const u=(t/(3.6+i%4*.53)+i*.381)%1;
      const x=678+(i*83)%344+13*Math.sin(5*u+i);
      const y=476-135*u-23*Math.sin(i);
      const r=(5+i%4*2)*Math.min(1,u*7);
      bubble(x,y,r,Math.min(1,u*8,(1-u)*7)*.8);
    }
    ctx.restore();
  }

  function bubble(x,y,r,alpha){
    ctx.globalAlpha=alpha;
    ctx.beginPath();ctx.arc(x,y,r,0,7);
    const sheen=ctx.createLinearGradient(x,y-r,x,y+r);
    sheen.addColorStop(0,'#ffb8ceac');sheen.addColorStop(.58,'#b4dce31c');sheen.addColorStop(1,'#f8aad5cc');
    ctx.fillStyle=sheen;ctx.fill();ctx.strokeStyle='#ffe2df';ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,r*.72,3.55,4.72);ctx.strokeStyle='white';ctx.stroke();
    ctx.globalAlpha=1;
  }
  const steamSources=[
    // x, base, height, drift, width
    [683,439,85,24,12],[825,439,58,8,11],[1020,439,52,15,9],[1100,439,112,26,13],
    [636,258,229,-32,23],[969,270,115,91,19],[1074,264,111,55,11]
  ];
  function steam(t,x,y,height,drift,width){
    // Offset each bend by height so it travels upwards from the vent.
    const ribbon=new Path2D();
    for(const side of [-1,1]){
      for(let j=0;j<=32;j++){
        const u=(side<0?j:32-j)/32;
        const phase=u*10-t*1.35+x;
        const bend=width*(.72*Math.sin(phase)+.35*Math.sin(phase*1.7+x))*Math.sin(u*2.6);
        const spread=width*(.26+u*.58)*(.87+.16*Math.cos(phase));
        ribbon.lineTo(x+drift*u+bend+side*spread,y-height*u);
      }
    }
    const mist=ctx.createLinearGradient(0,y,0,y-height);
    mist.addColorStop(0,'#ffefdf00');mist.addColorStop(.18,'#ffe5cf38');
    mist.addColorStop(.5,'#ffdac924');mist.addColorStop(1,'#ffede100');
    ctx.fillStyle=mist;ctx.fill(ribbon);
  }
  let drum;
  function drawDrum(t,bg){
    if(!drum){
      // Keep the foam spilling over the rim outside the turning drum.
      drum=document.createElement('canvas');
      drum.width=drum.height=104;
      const c=drum.getContext('2d');
      c.drawImage(bg,810,533,104,104,0,0,104,104);
      c.clip(new Path2D('M26 104Q30 92 44 96Q54 79 66 86Q72 69 84 73Q89 61 104 67V104Z'));
      c.drawImage(bg,819,580,62,40,25,61,79,43);
    }
    ctx.save();
    ctx.clip(new Path2D('M839 632Q843 625 854 629Q864 612 876 619Q882 602 894 606Q899 594 914 600V530H808V636Z'));
    ctx.translate(862,585);
    ctx.beginPath();ctx.arc(0,0,50.5,0,2*Math.PI);ctx.clip();
    ctx.rotate(.73*t-.23*Math.sin(t*1.6));
    ctx.drawImage(drum,-52,-52);
    ctx.restore();
    // A fixed reflection on the outer glass.
    ctx.beginPath();ctx.ellipse(831,552,8,2,-.68,0,Math.PI*2);
    ctx.fillStyle='#ffefd760';ctx.fill();
  }
  function drawLaundry(now,bg){
    const t=now/1000;
    ctx.save();
    for(const source of steamSources)steam(t,...source);
    drawDrum(t,bg);
    ctx.lineWidth=1.25;
    for(const [x,lip,run] of [[614,646,618],[889,642,889],[1118,648,1119]]){
      // The foam at the seal and the puddle below pulse at different rates.
      for(let i=0;i<12;i++){
        const floor=i>=6;
        const dx=(i%6-2.5)*(floor?12:7);
        const wave=Math.sin(t*(floor?1.6:2.3)+x+i*1.7);
        const y=(floor?749:lip)-Math.cos(dx*.05)*9+wave*3;
        const r=6+2*Math.cos(i+x)+1.5*wave;
        ctx.beginPath();ctx.arc(x+dx,y,r,Math.PI,2*Math.PI);
        const foam=ctx.createLinearGradient(0,y-r,0,y);
        foam.addColorStop(0,'#fff2e1');foam.addColorStop(1,'#f0c1b200');
        ctx.fillStyle=foam;ctx.fill();
        ctx.strokeStyle='#bc8f82a0';ctx.stroke();
      }
      for(let i=0;i<4;i++){
        const u=(t/2.7+x+i*.25)%1;
        bubble(run+3*Math.sin(u*7+x),lip+7+u*77,2.6+u*2,.68);
      }
      for(let i=0;i<6;i++){
        const u=(t/(3.5+i*.38)+x*.19+i*.382)%1;
        const bx=x+(i%3-1)*32+12*Math.sin(6*u+i);
        const by=(i<3?lip:745)-(94+19*(i%3))*u;
        const r=(5+i%4*1.7)*Math.min(1,u*9);
        if(u<.95)bubble(bx,by,r,.82);
        else{
          const burst=(u-.95)*20;
          ctx.fillStyle='#fff4e8';ctx.globalAlpha=1-burst;
          for(let j=0;j<5;j++){
            const angle=j*2*Math.PI/5,d=r+burst*7;
            ctx.beginPath();ctx.arc(bx+d*Math.cos(angle),by+d*Math.sin(angle),1.6,0,7);ctx.fill();
          }
          ctx.globalAlpha=1;
        }
      }
    }
    ctx.restore();
  }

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
    if(room==='behandlung'){drawFilm();drawMachine(now);}
    if(room==='wache'){deskFan.draw(now);cabinet.draw(now,bg);drawKeys();}
    if(room==='gitter')drawGate(now);
    if(room==='badflur')drawBathroomHall(now);
    if(room==='bad')drawBath(now,bg);
    if(room==='waschkueche')drawLaundry(now,bg);
    if(room==='partybad')drawBalloon(ctx,bg,now);
    if(toilets[room])drawFlush(now,bg);
    if(room==='hof')drawYard(now,bg);
    if(room==='fernsehen')drawPoki(now);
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
      sign(d.cx,d.cy,arrow+(d.to==='wachwc'?'Personal-WC':rooms[d.to].name),d===near,d.width);
    }
    ctx.restore();
    if(bathroomBusy())drawBathroomBreak(now);
    else if(crawlPose.active(room))crawlPose.draw(now,walking);
    else if(room==='partybad' && now-sprayedAt<990){
      const age=now-sprayedAt;
      const jump=Math.sin(Math.PI*clamp((age-195)/470,0,1));
      const reach=clamp(Math.min((age-535)/130,(990-age)/145),0,1);
      drawDuo(now,0,jump,reach);
      drawSpray(age,bg);
    }else drawDuo(now,walking?[0,1,0,2][Math.floor(now/115)%4]:0);
    if(room==='partybad')partyRadio.draw(now);
  }
  return {has,ids,draw,click,use,tour,bathroomBusy,prepareFlush,drawBalloon};
})();
