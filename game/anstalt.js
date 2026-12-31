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
    westflur:['Westflur','bibliothek aufenthalt galerie'],
    bibliothek:['Bibliothek'],
    aufenthalt:['Aufenthaltsraum'],
    galerie:['Porträtgang','therapie veranda hinterflur'],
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
    schlafsaal:['Schlafsaal','waesche'],
    waesche:['Wäschekammer','lift waschraum'],
    lift:['Wäschelift'],
    telefon:['Telefonecke','fernsehen malzimmer'],
    fernsehen:['Fernsehzimmer','spielrunde bar'],
    spielrunde:['Rollenspielrunde','zelt'],
    zelt:['Königszelt'],
    bar:['Saftbar'],
    malzimmer:['Malzimmer'],
    gitter:['Vor dem Gitter','wache zellenflur'],
    wache:['Wachraum','waschraum'],
    waschraum:['Waschraum'],
    zellenflur:['Zellenflur','behandlung isolation gummizelle schluessel kammer'],
    gummizelle:['Gummizelle'],
    isolation:['Isolierzimmer'],
    schluessel:['Schlüsselzimmer'],
    behandlung:['Behandlungsraum','gedenken'],
    gedenken:['Gedenkzimmer']
  });
  floor(3,{
    dachflur:['Dachflur','personal direktor turmflur'],
    personal:['Personalflur','ueberwachung teekueche wc'],
    ueberwachung:['Überwachung'],
    teekueche:['Wärterküche'],
    wc:['Personal-WC'],
    direktor:['Direktion','schacht kuppel'],
    schacht:['Lüftungsschacht','gummizelle'],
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
    galerie:[133,466,1520,1180],therapie:[138],
    ostflur:[481,167,1513,1192],speisesaal:[116,1553],kueche:[148,431,1547],
    vorrat:[178],hinterflur:[137,421,1248,1537],pforte:[163,1495],
    kellerflur:[144,498,1186,1522],waschkueche:[143,1538],lager:[178,1474],
    heizung:[188,488,1505],werkstatt:[182,1515],wartung:[126,1543],
    station:[146,438,1275,1532],patienten:[145,427,1266,1530],zimmer1:[211],
    zimmer2:[190],badflur:[152,429,1242,1510],bad:[166,1490],
    partybad:[180],schlafsaal:[182,1513],waesche:[173,491,1523],
    lift:[204,516,1496],telefon:[197,530,1504],fernsehen:[134,387,1518],
    spielrunde:[128,1510],zelt:[179],bar:[174],
    malzimmer:[197],gitter:[175,473,1484],wache:[192,1485],
    waschraum:[184,1478],zellenflur:[142,373,641,1026,1291,1517],isolation:[246],
    schluessel:[190],behandlung:[148,1523],gedenken:[178],
    dachflur:[185,454,1247,1516],personal:[172,438,1245,1519],ueberwachung:[201],
    teekueche:[247],wc:[210],direktor:[153,473,1510],
    schacht:[226,1437],gummizelle:[1454,238],kammer:[180,1498],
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
      Object.assign(door,{foot,cx,cy,left,top,right,bottom});
      if(id==='zellenflur'){
        const cell=['isolation','gummizelle'].includes(door.to);
        const half=cell?113:98;
        Object.assign(door,{left:x-half,right:x+half,top:cell?470:337,bottom:787,cy:cell?413:283});
      }
      if(id==='gummizelle'&&door.to==='schacht')Object.assign(door,{cy:310,left:151,right:324,top:359,bottom:481});
      if(id==='kamin'&&door.to==='dach')door.top=40;
      if(id==='turmtreppe'&&door.to==='wachstube')door.top=64;
      entries[door.to]=[foot,843,foot<836?1:-1];
    });
    // Leave room between signs even when two exits share a narrow wall.
    for(const door of doors){
      const gaps=doors.filter(d=>d!==door&&Math.abs(d.cy-door.cy)<66).map(d=>Math.abs(d.cx-door.cx));
      door.width=Math.min(272,...gaps.map(gap=>gap-10));
    }
    rooms[id]={name,entries,start:[id==='treppenhaus'?815:doors[0].foot,852,1],exits:[]};
    rooms[id].art=id==='treppenhaus'?id:id+'.webp';
  }
  rooms.gummizelle.start=rooms.gummizelle.entries.schacht=[410,843,1];
  rooms.gummizelle.entries.zellenflur=[1260,843,-1];
  flowerSpots.treppenhaus=[[545,767,1.25,4]];
  const has=id=>Object.hasOwn(plan,id);
  const outside=id=>id==='eingang'||plan[id]?.level>=5;
  // The tour link allows testing both sides of the garden doors on a fresh save.
  const tour=new URLSearchParams(location.search).get('rundgang')==='1';
  function go({to}){
    pointer=null;
    if(outside(room)&&!outside(to)&&!brokenPane()&&!tour){
      courtyardSay('Tanya: Von außen zu. Wir müssen erst vorne durchs Fenster.');
      return;
    }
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
    if(room==='gummizelle'&&cellVisit.use())return;
    const d=nearest();
    if(d)return go(d);
    if(room==='zimmer1'&&roommates.use())return;
    if(!pickDandelion()) courtyardSay('Lany: Stell dich mal vor einen der Durchgänge.');
  }
  function click(x,y){
    if(room==='gummizelle'&&cellVisit.click(x,y))return true;
    if(room==='zimmer1'&&roommates.click(x,y))return true;
    const {doors}=plan[room];
    // Labels take priority where they overlap the painted staircase.
    let d=doors.find(d=>Math.abs(x-d.cx)<=d.width/2&&Math.abs(y-d.cy)<=34)
      ||doors.find(d=>(room!=='treppenhaus'||d.to!=='station')&&x>=d.left&&x<=d.right&&y>=d.top&&y<=d.bottom)
      ||doors.find(d=>room==='treppenhaus'&&d.to==='station'&&x>=d.left&&x<=d.right&&y>=Math.max(d.top,775-x*.61)&&y<=d.bottom);
    if(!d && room==='turmtreppe' && x>380 && x<1390 && y>675-.35*x && y<856-.31*x){
      d=doors.find(d=>d.to==='wachstube');
    }
    if(!d)return false;
    if(d.to==='empfang' && y>=846){go(d);return true;}
    return approach(d.foot,843,()=>go(d),85);
  }
  function draw(now,walking){
    const scene=plan[room];
    const bg=picture(rooms[room].art);
    if(!bg.naturalWidth||!roomDoors.draw(room,bg)){ctx.clearRect(0,0,1672,941);return;}
    if(room==='gummizelle'&&cellVisit.draw(now,bg,walking))return;
    if(room==='zimmer1')roommates.draw(now,bg,walking);
    drawDandelions();
    drawDuo(now,walking?[0,1,0,2][Math.floor(now/115)%4]:0);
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
    for(const d of scene.doors){
      const next=plan[d.to];
      const arrow=next&&scene.level<5&&next.level<5&&scene.level!==next.level?
        (next.level>scene.level?'↑ ':'↓ '):'';
      sign(d.cx,d.cy,arrow+rooms[d.to].name,d===near,d.width);
    }
    ctx.restore();
  }
  return {has,ids,draw,click,use,tour};
})();
