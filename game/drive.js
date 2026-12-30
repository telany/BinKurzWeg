// Side-scrolling Provence sequence. World distances use canvas pixels.
const roadTrip = (() => {
  const end=25200, wreck=16300, speed=360;
  const orchard=document.querySelector('#orchard');
  orchard.onclick=()=>{ location.hash='obstgarten'; };
  const cues=[
    [0,'Lany','Tanya! Da steckt noch der Schlüssel!'],
    [850,'Tanya','Wir sind mitten im Krieg.'],
    [2000,'Lany','Eben. Wer soll uns denn hier anhalten?'],
    [4100,'Lany','ÜBERHOL IHN!'],
    [5300,'Tanya','Das ist ein Panzer!'],
    [6400,'Lany','Und? Hat der Allrad?'],
    [8900,'Tanya','Wo müssen wir eigentlich hin?'],
    [10100,'Lany','Keine Ahnung. Aber wir sind gleich da.'],
    [12400,'Lany','Kannst du damit driften?'],
    [13600,'Lany','Das war keine rhetorische Frage.'],
    [14900,'Lany','Laster voraus! Unten durchs Feld!'],
    [17100,'Tanya','Du hältst die Karte verkehrt rum.'],
    [18400,'Lany','Dann sind wir jetzt auf dem Rückweg.'],
    [21600,'Lany','Da vorne! Zwischen die Panzer!'],
    [23300,'Tanya','Du meinst die Parklücke?'],
    [24300,'Lany','Ich hab sie extra für uns freigehalten.'],
  ];
  let distance,lane,velocity,elapsed,idle,cue,speechEnd,blast,beep,blocked;
  let engine,horn,foreground,front,tracks,impact;
  const convoyAudio={};
  // Road position, screen position and proximity of each strike.
  const strikes=[
    [780,1210,.84],[2780,745,.63],[4250,1290,1],[6280,580,.68],
    [8050,1150,.95],[9820,1370,.66],[11200,905,1],[13450,650,.73],
    [15000,1260,.91],[17300,890,.68],[19200,1330,1],[20600,630,.78],
    [22500,1130,.89],[24300,840,1],
  ];
  let strikeX,force;
  let clank,crash,crashSide,crashLane;
  // Sprite bounds in cargo.png and width on the road.
  const freight=[
    [98,73,498,520,98], [737,43,402,560,79],
    [69,722,540,451,112], [738,651,402,550,80],
  ];
  const cargo=[
    [1550,790],[3820,855],[5150,739],[7310,806],[8700,865],
    [10950,750],[11850,843],[14300,785],[17750,860],[19000,738],
    [21100,803],[22250,867],[23900,757],
  ].map(([x,y],i)=>({x,y,sprite:freight[i%freight.length],hit:null}));
  const potholes=[2420,5800,9530,12900,19800,22700];
  const helmet=new Path2D('M155 334 Q156 197 263 176 L282 173 L316 137 L337 144 L330 184 Q375 197 385 253 L349 234 Q246 233 166 345Z');
  document.addEventListener('visibilitychange',()=>{
    if (room!=='provence') return;
    if (document.hidden) stop();
    else startEngine();
  });
  function prepare() {
    const driving=room==='provence', town=room==='kirchplatz';
    orchard.hidden=!(driving || town);
    if (room==='obstgarten') {
      document.querySelector('.controls span').textContent='Rasenmäher oder Traktor anklicken · Doppelklick oder Leertaste zum Schlagen';
    }
    if (orchard.hidden) return;
    const hint=town ? 'Kirchplatz · Provence' : 'A/D fahren · W/S ausweichen · Ziehen zum Lenken';
    const help=document.querySelector('.controls span');
    const button=document.querySelector('#punch');
    if (town) {
      help.textContent=hint;
      button.textContent='Noch mal fahren';
    } else {
      help.innerHTML='<kbd>A</kbd><kbd>D</kbd><b>Fahren</b> <kbd>W</kbd><kbd>S</kbd><b>Ausweichen</b>';
      help.title=hint;
      button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 11h5l8-6v15l-8-5H3zM20 6l2-2m-2 8h3m-3 6 2 2M7 16l2 5H6l-2-5"/></svg>Hupen<kbd aria-label="Leertaste">␣</kbd>';
    }
    canvas.setAttribute('aria-label',town?'Kirchplatz in der Provence. Leertaste für eine neue Fahrt.':
      hint+'. Leertaste oder Doppelklick zum Hupen.');
    if (town) { square.prepare(); return; }
    provenceMusic.play('spitfires');
    picture('convoy'); picture('driver'); picture('flugzeuge'); picture('cargo');
    for (const item of cargo) item.hit=null;
    crash=-10; crashSide=1; crashLane=787; force=0;
    distance=velocity=elapsed=idle=cue=0;
    lane=787; speechEnd=4; blast=beep=-10; blocked=false;
    startEngine();
  }
  function stop() {
    for (const clip of [engine,horn,front,tracks,impact,clank]) clip?.pause();
  }
  function startEngine() {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    if (!engine) {
      engine=effect('diesel');
      engine.loop=true;
      engine.preservesPitch=false;
      engine.playbackRate=0.73;
      front=effect('front');
      tracks=effect('tracks','sound',convoyAudio);
      tracks.loop=front.loop=true;
      impact=effect('impact');
      clank=effect('tin');
      clank.preservesPitch=false;
      impact.preservesPitch=false;
    }
    if (audioContext?.state==='suspended') audioContext.resume();
    for (const clip of [engine,front,tracks]) {
      if (clip.paused) clip.play().catch(()=>{});
    }
  }
  function honk() {
    if (elapsed-beep<0.44) return;
    startEngine();
    beep=elapsed;
    idle=0;
    horn ??= effect('horn');
    horn.preservesPitch=false;
    horn.playbackRate=0.94+Math.random()*0.12;
    horn.currentTime=0;
    horn.play().catch(()=>{});
  }
  function collide(side,y) {
    crash=elapsed; crashSide=side; crashLane=y;
    velocity*=.22;
    if (clank && !document.hidden) {
      clank.currentTime=0;
      clank.playbackRate=.83+Math.random()*.22;
      clank.play().catch(()=>{});
    }
  }
  function move(dt,dx,dy) {
    elapsed+=dt;
    if (pointer && !dx && !dy) {
      dx=clamp((pointer.x-480)/230,-1,1);
      dy=clamp((pointer.y-lane)/45,-1,1);
    }
    const target=dx*(dx<0?245:speed);
    velocity+=clamp(target-velocity,-650*dt,570*dt);
    const inside=Math.abs(distance-wreck)<465;
    lane=clamp(lane+dy*170*dt,inside?842:705,882);
    const next=clamp(distance+velocity*dt,0,end);
    const atTruck=lane<842 && Math.abs(next-wreck)<465;
    if (atTruck && !blocked && elapsed-crash>.5) collide(Math.sign(velocity),785);
    blocked=atTruck;
    if (blocked || (next===0 && velocity<0)) velocity=0;
    const before=distance;
    if (!blocked) distance=next;
    for (const item of cargo) {
      const gap=item.x-distance;
      if (item.hit!==null || Math.abs(gap)>240 || Math.abs(item.y-lane)>52) continue;
      const side=gap<0?-1:1;
      item.hit={time:elapsed,side};
      collide(side,item.y);
    }
    idle=dx || dy ? 0 : idle+dt;
    if (engine) engine.playbackRate=0.73+Math.abs(velocity)/speed*0.52;
    if (cue+1<cues.length && distance>=cues[cue+1][0]) {
      cue++; speechEnd=elapsed+2.7;
    }
    const strike=strikes.find(([x])=>before<x && distance>=x);
    if (strike) {
      blast=elapsed;
      [,strikeX,force]=strike;
      if (impact && !document.hidden) {
        impact.currentTime=0;
        impact.playbackRate=1.18-force*.28+Math.random()*.08;
        impact.play().catch(()=>{});
      }
    }
    if (before<=end-3000 && distance>end-3000) square.preload();
    if (distance>=end) {
      storm.finishDrive();
      location.hash='kirchplatz';
    }
  }

  // Mirror adjoining strips so that the road never jumps at a tile boundary.
  function strip(bg,top,bottom,offset) {
    const tile=Math.floor(offset/1672);
    for(let i=tile;i<=tile+1;i++) {
      const x=Math.round(i*1672-offset);
      ctx.save();
      if (i%2) {ctx.translate(x+1672,0);ctx.scale(-1,1);}
      else ctx.translate(x,0);
      ctx.drawImage(bg,0,top,1672,bottom-top,0,top,1672,bottom-top);
      ctx.restore();
    }
  }
  function drawVerge(bg) {
    if (!foreground) {
      foreground=document.createElement('canvas');
      foreground.width=1672; foreground.height=941;
      const layer=foreground.getContext('2d');
      layer.drawImage(bg,0,0);
      layer.globalCompositeOperation='destination-in';
      const fade=layer.createLinearGradient(0,875,0,926);
      fade.addColorStop(0,'transparent');fade.addColorStop(1,'black');
      layer.fillStyle=fade;layer.fillRect(0,0,1672,941);
    }
    strip(foreground,875,941,distance*1.29);
  }
  function plume(x,y,size,time,color) {
    ctx.save();
    for(let i=0;i<16;i++) {
      const t=(time+i/16)%1;
      const r=size*(0.14+0.72*t);
      ctx.globalAlpha=0.34*(1-t);
      oval(x-size*(t*1.9+Math.sin(i*37)*0.28),y-size*t*2.7,r,r,color,0,false);
    }
    ctx.restore();
  }
  function sky() {
    const planes=picture('flugzeuge');
    const row=planes.naturalHeight/2;
    for(let i=2;row && i>=0;i--) {
      const far=i===2;
      const width=[138,108,76][i], height=width*row/planes.naturalWidth;
      const x=(elapsed*(far?104:188)+(far?1730:880-i*165))%2480-190;
      const phase=x/340+elapsed*.23+i*.45;
      ctx.save();
      ctx.translate(x,(far?106:158+i*39)+40*Math.sin(phase));
      ctx.rotate(.17*Math.cos(phase));
      ctx.globalAlpha=far ? .68 : .96;
      const trail=ctx.createLinearGradient(-width*2.6,0,-width*.45,0);
      trail.addColorStop(0,'transparent');trail.addColorStop(1,'#fffae99c');
      ctx.fillStyle=trail;
      ctx.beginPath();ctx.moveTo(-width*2.6,-5);ctx.lineTo(-width*.43,0);
      ctx.lineTo(-width*2.6,6);ctx.fill();
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(planes,0,(i%2)*row,planes.naturalWidth,row,-width/2,-height*.54,width,height);
      ctx.restore();
    }
    if (elapsed-blast<4.2) explosion(elapsed-blast);
    plume(996-distance*0.014,399,48,elapsed/5,'#635357');
  }
  function explosion(t) {
    ctx.save();
    ctx.translate(strikeX-t*41,430+force*65);
    ctx.scale(force,force);
    const spread=1-Math.exp(-7*t);
    // Keep each puff's angle and speed stable throughout the blast.
    for(let i=0;i<48;i++) {
      const a=i*2.4+strikeX;
      const x=Math.cos(a)*(42+i%9*13)*spread-t*t*9;
      const y=-(65+Math.sin(a)*55+i%5*21)*spread-t*44;
      const r=(24+i%7*6)*spread+t*14;
      const cloud=ctx.createRadialGradient(x,y-r*.35,0,x,y,r);
      cloud.addColorStop(0,i%3?'#64544c':'#97806b');
      cloud.addColorStop(.64,'#362f30');
      cloud.addColorStop(1,'#302c2900');
      ctx.globalAlpha=.94*Math.max(0,1-t/4.2);
      ctx.fillStyle=cloud;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    if (t<1.4) {
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<24;i++) {
        const heat=Math.max(0,1-t/(.48+i%6*.18));
        if (!heat) continue;
        const x=Math.sin(i*17)*114*spread;
        const y=-15-(i%7*21+Math.cos(i)*20)*spread-t*49;
        const r=(45+i%5*13)*heat;
        const fire=ctx.createRadialGradient(x,y,0,x,y,r);
        fire.addColorStop(0,'#ffec92');fire.addColorStop(.4,'#ff770d');
        fire.addColorStop(1,'#ed270000');
        ctx.globalAlpha=heat;
        ctx.fillStyle=fire;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      ctx.globalCompositeOperation='source-over';
      for(let i=0;i<62;i++) {
        const vx=Math.sin(i*43)*310, vy=110+i*10;
        const x=vx*t,y=t*(510*t-vy);
        if (y>0) continue;
        ctx.globalAlpha=1-t/1.4;
        ctx.strokeStyle=i%3?'#422a21':'#ffc150';ctx.lineWidth=2+i%5;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-vx*.036,y-(1020*t-vy)*.036);ctx.stroke();
      }
    }
    ctx.restore();
  }
  function mill(sheet,x) {
    const ground=570;
    ctx.save();
    ctx.translate(x-105,ground);
    ctx.drawImage(sheet,74,483,355,537,0,-300,210,318);
    ctx.restore();
    ctx.save();
    ctx.translate(x,ground-190);
    ctx.rotate(elapsed*0.63);
    for(let j=0;j<4;j++) {
      ctx.rotate(Math.PI/2);
      ctx.fillStyle='#f8e6bf';ctx.strokeStyle='#4b3024';ctx.lineWidth=3;
      ctx.fillRect(0,-153,33,118);ctx.strokeRect(0,-153,33,118);
      ctx.fillStyle='#4b3024';ctx.fillRect(-3,-160,6,162);
      for(let y=-141;y< -35;y+=14) ctx.fillRect(0,y,35,2);
    }
    oval(0,0,10,10,'#b67f47');
    ctx.restore();
  }
  function wheel(img,cx,cy,r,angle) {
    ctx.save();
    ctx.translate(cx,cy);ctx.rotate(angle);
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
    ctx.drawImage(img,cx-r,cy-r,r*2,r*2,-r,-r,r*2,r*2);
    ctx.restore();
  }
  function tank(sheet,x,y,scale) {
    if (x< -750 || x>1700) return;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    oval(358,0,340,19,'#46291877',0,false);
    ctx.translate(0,-453+Math.sin(elapsed*25)*2);
    // Let the turret follow the horizon while the chassis rides over the dirt.
    ctx.save();
    ctx.beginPath();ctx.rect(0,200,755,270);ctx.clip();
    ctx.drawImage(sheet,0,0,755,470,0,0,755,470);
    ctx.restore();
    ctx.save();
    ctx.translate(333,190);ctx.rotate(0.048*Math.sin(elapsed*0.88+scale*21));ctx.translate(-333,-190);
    ctx.drawImage(sheet,0,0,755,211,0,0,755,211);
    ctx.restore();
    for(const wx of [170,249,325,403,480,555]) wheel(sheet,wx,402,30,elapsed*6);
    for(let i=0;i<41;i++) {
      ctx.fillStyle='#201c1a';ctx.fillRect(148+(i*11+elapsed*180)%456,442,4,10);
    }
    plume(98,410,76,elapsed/1.5,'#d7ad74');
    ctx.restore();
  }
  function tractor(img) {
    const power=Math.abs(velocity)/speed;
    const size=0.335+(lane-780)*0.00036;
    const gap=Math.min(...potholes.map(x=>Math.abs(x-distance)));
    const hop=Math.max(0,1-gap/135)**2*power*clamp(1-Math.abs(lane-790)/80,0,1);
    const bump=Math.sin(distance/34)*power*2.7+Math.sin(elapsed*29)*0.85-hop*58;
    ctx.save();ctx.translate(480,lane);
    oval(0,0,710*size,21,'#46271366',0,false);
    const jolt=Math.max(0,1-(elapsed-crash)/.38);
    ctx.translate(-crashSide*15*jolt,-10*jolt);
    ctx.rotate(crashSide*.055*jolt*Math.cos((elapsed-crash)*19));
    ctx.scale(size,size);
    ctx.translate(-768,-1012+bump);
    ctx.rotate(Math.sin(distance/43)*power*0.003);
    if (hop>0.01) {
      // Lany's head stays put when the loose helmet pops up.
      oval(273,286,86,76,'#fff2dc',0,false);
      oval(265,259,76,45,'#634282',-0.32,false);
      ctx.save();
      const chassis=new Path2D(helmet);
      chassis.rect(0,0,1536,1024);
      ctx.clip(chassis,'evenodd');
      ctx.drawImage(img,0,0);
      ctx.restore();
      ctx.save();
      ctx.translate(-hop*22,-hop*63);
      ctx.clip(helmet);
      ctx.drawImage(img,0,0);
      ctx.restore();
    } else ctx.drawImage(img,0,0);
    wheel(img,329,767,245,distance/86);
    wheel(img,1330,825,178,distance/62);
    plume(1220,152,64+power*42,elapsed*1.25,'#4e4340');
    if (power>0 || idle>6) {
      ctx.lineWidth=5;
      ctx.lineCap='round';
      for (let i=0;i<5;i++) {
        const curl=Math.sin(elapsed*8+i*0.83)*15;
        ctx.strokeStyle=i%2?'#492620':'#29191c';
        ctx.beginPath();
        ctx.moveTo(500,72+i*12);
        ctx.bezierCurveTo(407,10+curl+i*18,380,148+i*8,246-i*11,83+curl+i*9);
        ctx.stroke();
      }
    }
    if (power>0.06) {
      ctx.globalAlpha=power*0.6;
      for(let i=0;i<42;i++) {
        const t=(elapsed*1.6+i/42)%1;
        const dust=i%4;
        oval(174-Math.sign(velocity)*t*(390+i*9),1004-(40+(i*29)%164)*4*t*(1-t),
          dust?4:26*t,dust?7:22*t,dust?'#7b4727':'#f1bc7d',t*9,false);
      }
    }
    ctx.restore();
    if (elapsed-beep<0.36 || (elapsed-beep>0.48 && elapsed-beep<1)) {
      ctx.save();ctx.translate(480+744*size,lane-498*size);
      ctx.strokeStyle='#ffec92'; ctx.lineWidth=6;
      for (const r of [20,38,56]) {
        ctx.beginPath();ctx.arc(0,0,r+(elapsed-beep)*35,-0.65,0.65);ctx.stroke();
      }
      ctx.restore();
    }
  }
  function bridge(sheet,x) {
    // Continue the parapet down both banks using the bridge's own stone courses.
    for (const side of [-1,1]) {
      ctx.save();
      ctx.translate(x+(side<0?51:887),418);
      ctx.scale(side,1);
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(329,158);ctx.lineTo(0,158);ctx.clip();
      for (let y=0;y<158;y+=16) {
        const start=(y%32)?-58:0;
        for(let u=start;u<330;u+=144)ctx.drawImage(sheet,548,704,166,17,u,y,145,17);
      }
      ctx.transform(1,.48,0,1,0,0);
      ctx.drawImage(sheet,535,692,184,39,0,0,330,30);
      ctx.restore();
    }
    ctx.drawImage(sheet,450,650,1086,265,x,383,940,229);
  }
  function landscape(bg,sheet) {
    const progress=distance/end;
    const zoom=1+progress*0.47;
    ctx.drawImage(bg,1672-1672/zoom,508-508/zoom,1672/zoom,536/zoom,0,0,1672,536);
    sky();
    const offset=Math.round(distance*.37);
    // Blend only the horizon. Always repaint the entire field from the source.
    ctx.save();
    for(let i=0;i<8;i++){
      ctx.globalAlpha=(i+.5)/8;
      strip(bg,494+i*5,499+i*5,offset);
    }
    ctx.restore();
    strip(bg,534,670,offset);
    const bridgeX=480+Math.round(18100*.37)-offset, millX=3450-offset;
    const nearBridge=bridgeX>-1200 && bridgeX<1935;
    const nearMill=millX>-180 && millX<1852;
    if (nearMill) mill(sheet,millX);
    if (nearBridge) bridge(sheet,bridgeX);
    // The nearest lavender row and stone wall hide the bases of both landmarks.
    if (nearBridge || nearMill) {
      ctx.save();
      ctx.beginPath();
      for(let x=0;x<=1672;x+=2) {
        const u=x+offset;
        ctx.lineTo(x,552+5*Math.sin(u*.045)+3*Math.sin(u*.3)+3*Math.sin(u*1.6));
      }
      ctx.lineTo(1672,670);ctx.lineTo(0,670);ctx.clip();
      strip(bg,538,670,offset);
      ctx.restore();
    }
    strip(bg,670,941,distance);
    for (const hole of potholes) {
      const x=480+hole-distance;
      if (x< -100 || x>1770) continue;
      oval(x,790,72,13,'#ffeaba98',0,false);
      oval(x,786,68,11,'#78432694',0,false);
      oval(x-10,783,54,8,'#49271767',0,false);
    }
    const travel=elapsed*326-distance*0.74;
    let weight=0,pan=0;
    for(let i=0;i<3;i++) {
      const x=((travel+1590+i*1540)%4620+4620)%4620-780;
      const scale=0.64+i*0.062;
      tank(sheet,x,675+i*8,scale);
      const center=x+358*scale;
      const level=Math.max(0,1-Math.abs(center-480)/1240)**2;
      weight+=level;
      pan+=level*clamp((center-836)/830,-1,1);
    }
    convoyAudio.move?.(.16+.84*weight, .78*pan/Math.max(.01,weight));
    const truckX=480+wreck-distance;
    if (truckX>-270 && truckX<1950) {
      oval(truckX,785,245,17,'#4a312455',0,false);
      ctx.drawImage(sheet,772,75,764,400,truckX-251,527,502,263);
      plume(truckX-145,592,42,elapsed/2,'#483942');
    }
    if (Math.abs(distance-wreck)<1400) {
      // The lower verge is the detour around the truck.
      for(let i=0;i<8;i++) {
        const x=truckX-730+i*185;
        ctx.save(); ctx.translate(x,873); ctx.strokeStyle='#ffe198';ctx.lineWidth=6;
        ctx.stroke(new Path2D('M-14 -10 L0 0 L-14 10')); ctx.restore();
      }
    }
  }

  function drawCargo(inFront) {
    for (const {x,y,sprite,hit} of cargo) {
      const t=hit?(elapsed-hit.time)/.72:0;
      const left=480+x-distance+(hit?hit.side*350*t:0);
      if (t>=1 || left< -90 || left>1762 || (y>lane)!==inFront) continue;
      ctx.save();ctx.translate(left,y);
      ctx.globalAlpha=Math.min(1,4*(1-t));
      const [sx,sy,sw,sh,width]=sprite;
      const w=width*(1+(y-790)*.0009),h=w*sh/sw;
      const lift=115*4*t*(1-t);
      oval(9,0,w*.63,10,'#542d1866',0,false);
      oval(1,0,w*.49,7,'#361c1299',0,false);
      ctx.translate(0,2-h/2-lift);
      if (hit) ctx.rotate(hit.side*t*5);
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(picture('cargo'),sx,sy,sw,sh,-w/2,-h/2,w,h);
      ctx.restore();
    }
  }
  function sparks() {
    const t=(elapsed-crash)/.38;
    if (t>=1) return;
    ctx.save();ctx.translate(480+crashSide*215,crashLane-47);
    ctx.globalAlpha=1-t;ctx.lineWidth=5;
    for(let i=0;i<12;i++) {
      ctx.rotate(Math.PI/6);
      ctx.strokeStyle=i%2?'#ff9b35':'#fff4af';
      const r=12+t*(65+i%3*25);
      ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r+23,0);ctx.stroke();
    }
    ctx.restore();
  }

  function overlay() {
    ctx.save();
    ctx.fillStyle='#192330d9';
    ctx.beginPath();ctx.roundRect(32,28,345,76,15);ctx.fill();
    ctx.font='bold 23px system-ui';ctx.textAlign='left';ctx.fillStyle='#fff3d4';
    const stage=distance<4200?'Lavendelfelder':distance<14600?'Windmühle':distance<20000?'Brücke':'Ortseinfahrt';
    ctx.fillText(stage,53,66);
    ctx.textAlign='right';ctx.fillText(Math.floor(distance/end*100)+' %',355,66);
    ctx.fillStyle='#827870';ctx.fillRect(54,81,300,5);
    ctx.fillStyle='#ffba4b';ctx.fillRect(54,81,300*distance/end,5);
    let line=elapsed<speechEnd?cues[cue]:null;
    if (idle>6 && (idle-6)%12<3) line=[0,'Lany','Ich schiebe bestimmt nicht.'];
    if (blocked || (distance>=wreck-820 && distance<=wreck-465 && lane<842))
      line=[0,'Lany','Nach unten! Mit S oder ↓ am Laster vorbei!'];
    if (line) {
      ctx.font='bold 30px system-ui';
      const w=ctx.measureText(line[2]).width+54;
      const x=1638-w;
      ctx.fillStyle='#192330e8';ctx.beginPath();ctx.roundRect(x,28,w,101,16);ctx.fill();
      ctx.fillStyle='#fff7e2';ctx.textAlign='left';ctx.fillText(line[2],x+26,109);
      ctx.font='bold 23px system-ui';ctx.fillStyle=line[1]==='Lany'?'#ffabd4':'#ffc36a';
      ctx.fillText(line[1],x+26,65);
    }
    ctx.restore();
  }

  function draw(dt,dx,dy) {
    const bg=picture(rooms[room].art);
    if (!bg.naturalWidth || !picture('convoy').naturalWidth || !picture('driver').naturalWidth || !picture('cargo').naturalWidth) {
      ctx.fillStyle='#192330';ctx.fillRect(0,0,1672,941);
      ctx.fillStyle='#fff3d4';ctx.font='bold 32px system-ui';ctx.textAlign='center';
      ctx.fillText('Provence …',836,480);
      return;
    }
    move(dt,dx,dy);
    ctx.save();
    const age=elapsed-blast;
    const shake=18*force*Math.max(0,1-age/.78)**2;
    if (shake) {
      ctx.translate(shake*(Math.sin(age*83)-1.8),shake*(Math.cos(age*113)-1));
      ctx.scale(1+shake/460,1+shake/460);
    }
    landscape(bg,picture('convoy'));
    drawCargo(false);
    tractor(picture('driver'));
    drawCargo(true);
    sparks();
    drawVerge(bg);
    ctx.restore();
    if (age<.16) {
      ctx.fillStyle=`rgba(255,222,158,${force*.36*(1-age/.16)})`;
      ctx.fillRect(0,0,1672,941);
    }
    overlay();
  }
  return {prepare,stop,startEngine,honk,draw};
})();
