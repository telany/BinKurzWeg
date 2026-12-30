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
  const potholes=[2420,5800,9530,12900,19800,22700];
  const helmet=new Path2D('M155 334 Q156 197 263 176 L282 173 L316 137 L337 144 L330 184 Q375 197 385 253 L349 234 Q246 233 166 345Z');
  document.addEventListener('visibilitychange',()=>{
    if (room!=='provence') return;
    if (document.hidden) stop();
    else startEngine();
  });
  function prepare() {
    const driving=room==='provence', town=room==='stadt';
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
    picture('convoy'); picture('driver');
    distance=velocity=elapsed=idle=cue=0;
    lane=787; speechEnd=4; blast=beep=-10; blocked=false;
    startEngine();
  }
  function stop() {
    for (const clip of [engine,horn,front,tracks,impact]) clip?.pause();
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
    blocked=lane<842 && Math.abs(next-wreck)<465;
    if (blocked || (next===0 && velocity<0)) velocity=0;
    const before=distance;
    if (!blocked) distance=next;
    idle=dx || dy ? 0 : idle+dt;
    if (engine) engine.playbackRate=0.73+Math.abs(velocity)/speed*0.52;
    if (cue+1<cues.length && distance>=cues[cue+1][0]) {
      cue++; speechEnd=elapsed+2.7;
    }
    if ([3100,8020,13950,20500].some(x=>before<x && distance>=x)) {
      blast=elapsed;
      if (impact && !document.hidden) {
        impact.currentTime=0;
        impact.playbackRate=.76+Math.random()*.23;
        impact.play().catch(()=>{});
      }
    }
    if (before<=end-3000 && distance>end-3000) square.preload();
    if (distance>=end) location.hash='stadt';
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
    for(let i=0;i<3;i++) {
      ctx.save();
      ctx.translate((elapsed*122+650-i*112)%2100-120,136+i*30+34*Math.sin(elapsed/4+i));
      ctx.rotate(-0.15);
      const trail=ctx.createLinearGradient(-340,0,0,0);
      trail.addColorStop(0,'transparent');trail.addColorStop(1,'#fffae99c');
      ctx.fillStyle=trail;
      ctx.fill(new Path2D('M-340 -4 L-22 -1 L-22 0 L-340 5Z'));
      ctx.fillStyle='#414049';
      ctx.fill(new Path2D('M-34 -12 L-29 -12 L-22 -3 L-2 -4 L-12 -20 L-5 -20 L10 -5 Q30 -4 32 0 L12 4 L-9 13 L-14 12 L-5 4 L-32 1Z'));
      ctx.restore();
    }
    const age=elapsed-blast;
    const bx=1190-age*53;
    if (age<5) {
      plume(bx,483,80,age/3,'#493f40');
      for (let i=0;i<15 && age<1.6;i++) {
        const t=age/1.6;
        ctx.globalAlpha=1-t;
        oval(bx+Math.sin(i*4)*t*130,472-(70+i*11)*4*t*(1-t),16*(1-t)+2,19*(1-t)+2,i%2?'#ffac34':'#633b2e',0,false);
      }
      ctx.globalAlpha=1;
    }
    plume(996-distance*0.014,399,48,elapsed/5,'#635357');
  }
  // Sink masonry into the plants, leaving the edge of the field visible in front.
  function foundation(width,feet,radius) {
    for (const x of feet) {
      ctx.save();
      ctx.translate(x,-3);
      ctx.scale(radius,12);
      const shade=ctx.createRadialGradient(0,0,0,0,0,1);
      shade.addColorStop(0,'#241326e0');
      shade.addColorStop(1,'#24132600');
      ctx.fillStyle=shade;
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(0,-340);
    ctx.lineTo(width,-340);
    for(let i=width;i>=0;i-=2) ctx.lineTo(i,-4+2*Math.sin(i*0.12)+3*Math.sin(i*2.7));
    ctx.closePath();
    ctx.clip();
  }
  function mill(sheet) {
    const x=1360-distance*0.14;
    if (x< -230) return;
    const ground=530;
    ctx.save();
    ctx.translate(x-105,ground);
    foundation(210,[105],138);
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
  function landscape(bg,sheet) {
    const progress=distance/end;
    const zoom=1+progress*0.47;
    ctx.drawImage(bg,1672-1672/zoom,508-508/zoom,1672/zoom,508/zoom,0,0,1672,508);
    sky();
    strip(bg,508,670,distance*0.37);
    mill(sheet);
    strip(bg,670,941,distance);
    const bridgeX=480+(18100-distance)*0.37;
    if (bridgeX>-1260 && bridgeX<1680) {
      ctx.save();
      ctx.translate(bridgeX,669);
      foundation(1150,[65,385,748,1070],91);
      ctx.drawImage(sheet,450,650,1086,265,0,-231,1150,262);
      ctx.restore();
    }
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
    if (!bg.naturalWidth || !picture('convoy').naturalWidth || !picture('driver').naturalWidth) {
      ctx.fillStyle='#192330';ctx.fillRect(0,0,1672,941);
      ctx.fillStyle='#fff3d4';ctx.font='bold 32px system-ui';ctx.textAlign='center';
      ctx.fillText('Provence …',836,480);
      return;
    }
    move(dt,dx,dy);
    ctx.save();
    const shake=5*Math.max(0,1-(elapsed-blast)*1.8);
    if (shake) {
      ctx.translate(-5+shake*Math.sin(elapsed*80),-5+shake*Math.cos(elapsed*107));
      ctx.scale(1.012,1.012);
    }
    landscape(bg,picture('convoy'));
    tractor(picture('driver'));
    drawVerge(bg);
    ctx.restore();
    overlay();
  }
  return {prepare,stop,startEngine,honk,draw};
})();
