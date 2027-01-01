const dream = (() => {
  const ready = () => inventory.ringFound() && !inventory.has('annualRing');
  const unit = n => clamp(n,0,1);
  const gold = '#ffbd45';
  let arrival, memory, called = false;

  function glow(x,y,r,alpha,color='#39eeff') {
    const light=ctx.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);
    light.addColorStop(1,color+'00');
    ctx.save();
    ctx.globalAlpha*=alpha;
    ctx.globalCompositeOperation='lighter';
    oval(x,y,r,r,light,0,false);
    ctx.restore();
  }

  function ring(now) {
    const pulse=.55+.35*Math.sin(now/460);
    glow(349,202,48,pulse);
    const f=(now%3200)/3200;
    glow(349+264*f,202+263*f*f,28,Math.sin(f*Math.PI)*.65);
    glow(615,465,94,chapters.dreamOpen() ? .8 : .35*pulse);
  }

  function dust(elapsed) {
    if (!called) {
      babyTalk();
      called=true;
    }
    for (let i=0;i<32;i++) {
      const t=unit((elapsed-2.6-i*.025)/1.3);
      glow(620+101*t+36*Math.sin(i*12)*t,475+215*t-55*Math.sin(t*3+i),14,Math.sin(t*3.14));
    }
  }

  function seed(x,y,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.strokeStyle='#fffee4';
    ctx.lineWidth=1.6;
    ctx.beginPath();
    ctx.moveTo(0,20);
    ctx.lineTo(0,0);
    for(let i=-3;i<=3;i++) {
      ctx.moveTo(0,0);
      ctx.lineTo(12*Math.sin(i*.42),-12*Math.cos(i*.42));
    }
    ctx.stroke();
    ctx.restore();
  }

  function cross(t) {
    const flower=inventory.pickedFlowerX()!=null;
    const fade=unit((t-1.6)/1.5);
    forestLevel.move?.(1-fade,0);
    ctx.save();
    ctx.fillStyle='rgba(2,5,21,'+fade+')';
    ctx.fillRect(0,0,1672,941);
    if (flower) {
      ctx.strokeStyle='#afffbf';
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.moveTo(711,677);
      ctx.quadraticCurveTo(700,628,677,612);
      ctx.stroke();
    }
    for(let i=0;i<22;i++) {
      const u=unit((t-i*.045-.4)/1.8);
      const x=677-62*u+(1-u)*(27*Math.cos(i*2.4)+95*Math.sin(4*u));
      const y=612-147*u+(1-u)*27*Math.sin(i*2.4);
      glow(x,y,17,.75);
      if(flower && u<1) seed(x,y,i*2.4+u*2);
    }
    glow(615,465,100+125*fade,.7);
    ctx.restore();
    if(t>=3.1 && picture('dream').naturalWidth) {
      chapters.openDream();
      location.hash='traum';
    }
  }

  // World coordinates, from the lake up to the waterfall overlook.
  const banks=[
    [180,455,566], [810,996,607], [1065,1180,585],
    [1238,1340,561], [1400,1490,519], [1490,1840,356],
    [2060,2340,316], [2470,2670,168], [2790,2970,14],
    [3040,3300,-152], [3490,3670,-232], [3740,3910,-407],
    [4040,4260,-572], [4470,4910,-675]
  ];
  const summit=banks.length-1;
  const trail=dreamTrail(banks,glow,seed);
  let dash=0,readyAt=0;
  let canopy=0;
  const camera={x:0,y:0,zoom:1,time:0};
  let vista=-Infinity;
  let bank,flight,target,bloom;
  let vx,vy,airborne,grace,queued,extra,splash,burst;
  const motes=[];
  let companion;
  const action=document.querySelector('#punch');
  const gameOver=document.querySelector('#dream-over');
  const unfocused=()=>document.hidden || !document.hasFocus();
  function syncFocus() {
    if(room!=='traum')return;
    if(unfocused()) {
      keys.clear();
      queued=0;
    } else if(!document.querySelector('dialog[open]') && document.activeElement===document.body) {
      canvas.focus({preventScroll:true});
    }
  }
  window.addEventListener('blur',syncFocus);
  window.addEventListener('focus',syncFocus);
  document.addEventListener('visibilitychange',syncFocus);
  let ending=null;
  const replay=document.querySelector('#dream-replay');
  const completionKey='bkw.dream.completed';
  let completed=false;
  try {completed=localStorage.getItem(completionKey)==='1'} catch {}
  replay.onclick=()=>{
    if(room==='traum' && !replay.hidden)command('KeyR');
    canvas.focus();
  };
  function finale(paused=false,time=0) {
    replay.hidden=true;
    keys.clear();
    target=null;
    action.hidden=true;
    const art=['dream-vale-5','dream-root','dream-spirit','dream-vale-4','dream-falls','dream','dream-hand','dream-canopy','dream-dawn'];
    ending={time,last:null,paused,images:art.map(name=>picture(name))};
    const help=document.querySelector('.controls span');
    help.textContent='Klick oder Leertaste · Pause / Weiter     Esc · Zum Abschluss     R · Noch einmal';
    canvas.setAttribute('aria-label','Seastians Traum. '+help.textContent);
  }
  let checkpoint=0;
  function resume(i) {
    gameOver.close();
    travel(i,true);
    canvas.focus();
  }
  document.querySelector('#dream-again').onclick=()=>resume(checkpoint);
  document.querySelector('#dream-lake').onclick=()=>resume(0);
  gameOver.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.repeat && ['Space','Enter'].includes(e.code))e.preventDefault();
    if(!e.repeat && e.code==='KeyE')resume(checkpoint);
  });
  gameOver.addEventListener('cancel',e=>{
    e.preventDefault();
    resume(checkpoint);
  });
  window.addEventListener('hashchange',()=>{
    gameOver.close();
    replay.hidden=true;
  });
  function ground(i,x) {
    if (i===0) return 566-Math.max(0,320-x)**2*.0018;
    if (i===5) return 356;
    if (i>5) return banks[i][2];
    const [l,r,y]=banks[i];
    return y+12*((2*x-l-r)/(r-l))**2;
  }
  function enter() {
    syncFocus();
    ending=null;
    arrival=null;
    memory=-Infinity;
    bloom=Infinity;
    bank=0;
    flight=target=null;
    vx=vy=grace=queued=0;
    airborne=extra=false;
    splash=burst=null;
    motes.length=0;
    companion=null;
    vista=-Infinity;
    dash=readyAt=0;
    canopy=0;
    trail.startRun();
    Object.assign(camera,{x:0,y:0,zoom:1,time:0});
    for (const art of ['dream-falls','dream-root','dream-ferns','dream-bank','dream-trunk']) picture(art);
    picture('dream-spirit');
    picture('dream-moth');
    picture('dream-hedgehog');
    picture('dream-jelly');
    picture('dream-twig');
    picture('dream-arch');
    picture('dream-canopy');
    hint();
  }
  function hint() {
    replay.hidden=!completed || bank!==0 || airborne || !!flight || trail.paused() || gameOver.open;
    const exit=!airborne && !flight && !bank && player.x<255;
    const label=exit?'Zu Hank · E':memory===-Infinity && player.x<950?'Licht berühren · E':'';
    if (action.textContent!==label) action.textContent=label;
    action.hidden=!label;
  }
  function touch() {
    if(ending)return command('Space');
    if (!airborne && !flight && !bank && player.x<255) location.hash='wald';
    else if (memory===-Infinity && player.x<950) target={i:0,x:426,light:true};
  }
  function click(x,y) {
    if(ending?.time>=dreamCredits && x>=435 && x<=785 && y>=802 && y<=884)return command('KeyR');
    if(ending)return command('Space');
    if(trail.paused())return true;
    x=camera.x+x/camera.zoom;
    y=camera.y+y/camera.zoom;
    if (Math.hypot(x-185,y-410)<86) target={i:0,x:180,exit:true};
    else if (memory===-Infinity && Math.hypot(x-572,y-501)<105) target={i:0,x:426,light:true};
    else {
      let best=Infinity;
      banks.forEach(([l,r],i)=>{
        const landing=clamp(x,l,r);
        const d=Math.hypot(x-landing,y-ground(i,landing));
        if (d<best) {
          best=d;
          target={i,x:landing};
        }
      });
    }
    return true;
  }
  function jump() {
    queued=.13;
  }
  function gliding() {
    return airborne && !dash && (keys.has('KeyS')||keys.has('ArrowDown'));
  }

  function travel(i,replenish=false) {
    bank=i;
    player.x=i===0?375:trail.mid(i);
    player.y=ground(i,player.x);
    flight=target=splash=burst=companion=null;
    motes.length=0;
    airborne=extra=false;
    dash=readyAt=queued=vx=vy=grace=0;
    canopy=0;
    keys.clear();
    trail.reset(i,replenish);
    camera.zoom=i===0?1:.87;
    camera.x=clamp(player.x-836/camera.zoom,0,trail.end+410-1672/camera.zoom);
    camera.y=i===0?0:Math.min(941-941/camera.zoom,player.y-590/camera.zoom);
    hint();
  }
  function command(code) {
    if(ending) {
      if(code==='KeyR')finale();
      else if(code==='Escape') {
        ending.time=dreamCredits;
        ending.paused=false;
      } else if(['Space','Enter','KeyE'].includes(code)) {
        if(ending.time>=dreamCredits)location.hash='wald';
        else ending.paused=!ending.paused;
      }
      return true;
    }
    // A fresh direction or dash overrides the grace period for a held key after falling.
    if(['KeyA','KeyD','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(code))splash=null;
    const now=performance.now();
    if(trail.paused() || code==='KeyM') {
      keys.clear();
      const i=trail.menu(code);
      if(i!==null)travel(i);
      hint();
    } else if(code==='KeyR' && !replay.hidden) {
      finale();
    } else if(code==='KeyH') trail.heart(now,memory===-Infinity && player.x<950);
    else if(code==='KeyF') trail.cast(now);
    else if(code==='ShiftLeft'||code==='ShiftRight') {
      if(now>=readyAt && !flight) {
        target=null;
        dash=.15;readyAt=now+800;
        dreamSound('wisp',1.3);
        burst={x:player.x,y:player.y-55,time:now};
      }
    } else return false;
    return true;
  }

  // Positions are in canvas pixels, velocities in pixels per second.
  function stepFree(now,dt,dx) {
    if (queued>0 && (!airborne || grace>0 || extra)) {
      const second=airborne && grace<=0;
      extra=!second;
      if (second) {
        burst={x:player.x,y:player.y,time:now};
        dreamSound('wisp',1.6);
      }
      vy=second?-735:-900;
      airborne=true;
      grace=queued=0;
    }
    queued=Math.max(0,queued-dt);
    grace=Math.max(0,grace-dt);
    const accel=(airborne?3900:5800)*dt;
    vx+=clamp(dx*525-vx,-accel,accel);
    if (dx) player.face=dx;
    if(dash>0) {
      dash=Math.max(0,dash-dt);
      player.x=clamp(player.x+player.face*dt*1240,180,trail.end);
      vy=0;
      airborne=true;
      return;
    }
    player.x=clamp(player.x+vx*dt,180,trail.end);
    const [l,r]=banks[bank];
    if (!airborne && player.x>=l && player.x<=r) {
      player.y=ground(bank,player.x);
      return;
    }
    if (!airborne) {
      airborne=extra=true;
      grace=.105;
    }
    if (!keys.has('Space') && !keys.has('KeyW') && !keys.has('ArrowUp')) vy=Math.max(-410,vy);
    const before=player.y;
    vy+=1900*dt;
    if(gliding()) {
      if(trail.riding(player.x,player.y))vy=Math.min(vy,-260);
      else vy=Math.min(vy,145);
    }
    player.y+=vy*dt;
    if (vy<0) return;
    // One-way ledges: only the feet crossing a top on descent can land.
    for (let i=banks.length-1;i>=0;i--) {
      const [left,right]=banks[i];
      if (player.x<left || player.x>right) continue;
      const y=ground(i,player.x);
      if (before>y+2 || player.y<y) continue;
      bank=i;
      player.y=y;
      airborne=false;
      grace=vy=0;
      return;
    }
    if (player.y>Math.min(685,banks[bank][2]+365)) {
      splash={x:player.x,y:player.y-10,time:now};
      companion=null;
      target=null;
      player.x=bank===0 ? 375 : (l+r)/2;
      player.y=ground(bank,player.x);
      vx=vy=queued=grace=0;
      airborne=false;
    }
  }
  function move(now,dt,dx) {
    if (unfocused() || ending || arrival==null || trail.paused() || gameOver.open) return false;
    // Let the player release a held direction after a missed landing.
    if (splash && now-splash.time<420 && !queued && !target) return false;
    if (splash && (queued || target)) splash=null;
    if (dx || queued) {
      target=null;
      if (flight) {
        const f=flight;
        vx=(f.end-f.x)/f.duration;
        vy=(ground(f.i,f.end)-f.y-4*f.height*(1-2*f.time/f.duration))/f.duration;
        flight=null;
        airborne=extra=true;
      }
    }
    let fell=false;
    if (airborne || !target && !flight) {
      // Short steps keep narrow islands reliable even at low frame rates.
      const steps=Math.ceil(dt*120);
      for (let i=0;i<steps;i++) {
        stepFree(now,dt/steps,dx);
        if(splash?.time===now) {fell=true;break;}
      }
    } else {
      vx=vy=0;
      guided(now,dt);
    }
    if (!flight && !airborne && bank===5 && memory!==-Infinity && bloom===Infinity) bloom=now;
    if (!flight && !airborne && bank===summit && vista===-Infinity) vista=now;
    if(!fell && !flight && !airborne && bank===banks.length-1) {
      finale();
      return false;
    }
    if(gliding()) {
      if(!canopy)dreamSound('wisp',1.08);
      canopy=unit(canopy+dt*4.5);
    } else canopy=airborne && !dash ? unit(canopy-dt*8) : 0;
    const respawn=trail.update(now,dt,bank,!flight&&!airborne,dash>0,fell);
    if(respawn!==null) {
      checkpoint=respawn;
      keys.clear();
      gameOver.showModal();
    }
    hint();
    return !!(flight || airborne || target || Math.abs(vx)>5);
  }
  function guided(now,dt) {
    if (flight) {
      const f=flight;
      f.time+=dt;
      const t=unit(f.time/f.duration);
      player.x=f.x+(f.end-f.x)*t;
      player.y=f.y+(ground(f.i,f.end)-f.y)*t-4*t*(1-t)*f.height;
      if (t===1) {
        bank=f.i;
        flight=null;
      }
      return;
    }
    const [l,r]=banks[bank];
    const dir=Math.sign(target.i-bank);
    const goal=dir ? (dir>0?r:l) : target.x;
    const step=clamp(goal-player.x,-320*dt,320*dt);
    if (step) player.face=Math.sign(step);
    player.x+=step;
    player.y=ground(bank,player.x);
    if (player.x===goal && dir) {
      const i=bank+dir;
      const end=i===target.i ? target.x : banks[i][dir>0?0:1]+dir*22;
      const distance=Math.abs(end-player.x);
      player.face=dir;
      flight={i,end,time:0,x:player.x,y:player.y,
        duration:.39+distance*.00094,height:108+distance*.14};
    } else if (player.x===goal && target) {
      if (target.light) {
        memory=now;
        dreamSound('star',.87);
        player.face=1;
      }
      if (target.exit) location.hash='wald';
      target=null;
    }
  }

  function say(line,t,duration) {
    ctx.save();
    ctx.globalAlpha=unit(Math.min(t,duration-t)*2);
    ctx.font='italic 38px Georgia, serif';
    ctx.textAlign='center';
    ctx.shadowColor='#03081c';
    ctx.shadowBlur=8;
    ctx.fillStyle='#fffae7';
    ctx.fillText(line,836,852);
    ctx.restore();
  }

  // Foot anchor and luminous tail tip within each 512 px cell.
  const anchors=[
    [288,382,72,237],[288,351,45,218],[280,381,60,209],
    [276,387,87,244],[271,421,69,214],[284,396,54,261]
  ];
  function spiritPose(now,reach,walking) {
    let frame=0;
    let lift=0;
    if (canopy) frame=4;
    else if (flight || airborne) {
      frame=(flight ? flight.time<flight.duration*.5 : vy<0) ? 3 : 4;
    } else if (walking) {
      frame=1+Math.floor(now/104)%2;
      lift=-8*Math.abs(Math.sin(now/104*Math.PI));
    } else if (reach>.28) frame=5;
    const [x,y,tx,ty]=anchors[frame];
    return {frame,x:-x*.54,y:lift-y*.54,tipX:(tx-x)*.54,tipY:lift+(ty-y)*.54};
  }

  function shimmer(x,y,t) {
    if (t<=0 || t>=1) return;
    const a=Math.sin(t*Math.PI)**2;
    glow(x,y,16,a*.6);
    oval(x,y,.95*a,7*a,'#fff',0,false);
    oval(x,y,4*a,.95*a,'#fff',0,false);
  }

  function spirit(now,pose) {
    const sheet=picture('dream-spirit');
    if (!sheet.naturalWidth) return;
    const {frame,x,y,tipX,tipY}=pose;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(sheet,frame%3*512,Math.floor(frame/3)*512,512,512,
      x,y,512*.54,512*.54);
    ctx.shadowBlur=0;
    const age=now-arrival;
    glow(tipX,tipY,24,.23+.14*Math.sin(age/510));
    shimmer(tipX,tipY,age%3200/850);
    if (frame!==0) return;
    const sweep=age%5600/1400;
    shimmer(27-78*sweep,-90-41*sweep,sweep);
    // The eyelid is local to the resting pose. Never shift the paws.
    const blink=age%12500;
    const closed=1-Math.min(...[4250,9380,9810].map(t=>Math.abs(blink-t)))/105;
    if (closed>0) {
      ctx.globalAlpha*=Math.min(1,closed*2);
      const lid=ctx.createRadialGradient(59,-82,4,59,-82,11);
      lid.addColorStop(0,'#e4f2ff');
      lid.addColorStop(.71,'#e1efff');
      lid.addColorStop(1,'#e1efff00');
      oval(59,-82,12,11,lid,0,false);
      ctx.beginPath();
      ctx.moveTo(53,-85);
      ctx.quadraticCurveTo(57,-76,65,-79);
      ctx.strokeStyle='#24345d';
      ctx.lineWidth=1.6;
      ctx.stroke();
    }
  }

  function tailDust(now,pose) {
    if ((airborne || flight || Math.abs(vx)>100) && now-arrival>2300 &&
        (!motes.length || now-motes.at(-1).time>=28)) {
      motes.push({time:now,x:player.x+player.face*pose.tipX,y:player.y+pose.tipY});
    }
    while (motes.length && now-motes[0].time>460) motes.shift();
    ctx.save();
    for (const p of motes) {
      const t=(now-p.time)/460;
      const y=p.y-t*(15+12*Math.sin(p.time));
      ctx.globalAlpha=(1-t)**2;
      glow(p.x,y,10,.5);
      oval(p.x,y,1.7,1.7,'#e0ffff',0,false);
    }
    ctx.restore();
  }

  function sparks(now,event,water) {
    if (!event) return;
    const t=(now-event.time)/570;
    if (t>=1) return;
    ctx.save();
    ctx.globalAlpha=1-t;
    glow(event.x,event.y,68,.65);
    for(let i=0;i<16;i++) {
      const a=i*2.4;
      const x=event.x+Math.sin(a)*106*t;
      const y=event.y+(water ? 180*t*t-160*t*Math.abs(Math.cos(a)) : 42*t*Math.cos(a));
      oval(x,y,2,4,'#affaff',a,false);
    }
    ctx.restore();
  }

  function transform(now,age,pose,spiritFrame) {
    const {x,y,face}=player;
    const f=unit((age-1.1)/1.45);
    const flash=Math.sin(Math.PI*f);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(face,1);
    ctx.shadowColor='#9afaff';
    ctx.shadowBlur=8;
    if(f<1) {
      const sheet=picture('tanya');
      ctx.save();
      ctx.scale(-1,1);
      ctx.globalAlpha=1-f;
      if(sheet.naturalWidth) ctx.drawImage(sheet,pose*724,0,724,724,-70,-151,155,155);
      ctx.restore();
    }
    if(f>0) {
      ctx.save();
      ctx.globalAlpha=f;
      ctx.shadowBlur=0;
      glow(-6,-86,104,.45);
      ctx.shadowColor='#65cfff';
      ctx.shadowBlur=9;
      spirit(now,spiritFrame);
      ctx.restore();
    }
    if(f>0 && f<1) {
      glow(0,-80,145,flash);
      for(let i=0;i<26;i++) {
        const a=i*2.4+f*7;
        const r=flash*(45+i%5*7);
        glow(r*Math.cos(a),-155*f+35*Math.sin(a)+i%4*6,16,flash);
      }
    }
    ctx.restore();
  }

  function water(now,pose) {
    const bg=picture('dream');
    for(let y=660;y<810;y+=3) {
      const shift=Math.sin(y*.38+now/640)*3+Math.sin(y*.1-now/850)*2;
      ctx.drawImage(bg,380,y,920,3,380+shift,y,920,3);
    }
    const surface=bank===0 ? 631 : player.y+40;
    const sheet=picture('dream-spirit');
    if (sheet.naturalWidth && now-arrival>2500 && !flight && !airborne && bank<4) {
      ctx.save();
      ctx.translate(player.x,Math.round(2*surface-player.y));
      ctx.scale(player.face,-1);
      // Draw in whole canvas rows so translucent strips meet without seams.
      const step=.54*.77;
      for (let depth=0;depth<144;depth+=2) {
        const row=(-depth-2-pose.y*.77)/step;
        if (row<0) break;
        const waterY=2*surface-player.y+depth;
        const shift=2*Math.sin(waterY*.38+now/640)+2*Math.sin(waterY*.1-now/850);
        ctx.globalAlpha=.24*(1-depth/144);
        ctx.drawImage(sheet,pose.frame%3*512,Math.floor(pose.frame/3)*512+row,512,2/step,
          pose.x+shift*player.face,-depth-2,512*.54,2);
      }
      ctx.restore();
    }
    for (let i=0;i<14;i++) {
      const f=(now/3000+i*.37)%1;
      ctx.globalAlpha=.35*Math.sin(f*Math.PI);
      oval(458+i*73%825,666+i*43%106,4+35*f,.85,'#adffff',0,false);
    }
    ctx.globalAlpha=1;
  }

  function lantern(now,t) {
    const pulse=Math.sin(now/450);
    const follow=memory===-Infinity ? 0 : unit(t/1.1);
    const fly=follow*unit((t-2)/1.2);
    const rise=unit((now-bloom)/2200);
    const aimX=572+(player.x+player.face*(95-174*fly)-572)*follow;
    const aimY=501+(player.y-60-118*fly-501)*follow+9*pulse;
    if (!companion) companion={x:aimX,y:aimY,time:now};
    const elapsed=now-companion.time;
    companion.x+=(aimX-companion.x)*(1-Math.exp(-elapsed/115));
    companion.y+=(aimY-companion.y)*(1-Math.exp(-elapsed/70));
    companion.time=now;
    const x=companion.x;
    // Keep only the rendered light inside the moving viewport, even above the lake.
    const drift=32*fly*unit(Math.abs(aimX-x)/150);
    const y=Math.max(camera.y+32/camera.zoom,companion.y-drift);
    glow(x,y,68+7*pulse,.8,gold);
    for(const side of [-1,1]) {
      oval(x+side*8,y-5,4,9,'#fff6b8',side*(.8+.45*Math.sin(now/43)),false);
    }
    oval(x,y,4,8,'#fff7ca',-.35,false);
    if (!follow) {
      glow(572,661,45,.54,gold);
      for(let j=0;j<9;j++) oval(572+6*Math.sin(j+now/330),647+j*4,4+j*2,1,'#ffde90',0,false);
      seed(572,636+pulse*3,0);
    }
    if (!rise) return;
    glow(1420,420,435,.32*rise,gold);
    for (let i=0;i<45;i++) {
      const f=unit((now-bloom-i*60)/3600);
      const sx=1540-f*(250+i*31%1170);
      const sy=390+160*Math.sin(i*31)*f-100*Math.sin(f*3+i);
      glow(sx,sy,17,.47*f,gold);
      oval(sx,sy,3*f,3*f,'#ffedab',0,false);
    }
  }

  function follow(now) {
    const dt=Math.min(80,now-camera.time);
    camera.time=now;
    const ease=1-Math.exp(-dt/185);
    const wide=unit((player.x-1640)/900);
    camera.zoom+=(1-.13*wide-camera.zoom)*ease;
    const width=1672/camera.zoom;
    const height=941/camera.zoom;
    const ahead=clamp(vx/525,-1,1)*90;
    const left=clamp(player.x-width*.5+ahead,0,trail.end+410-width);
    // Follow the landing surface, unless a high jump needs headroom.
    const feet=clamp(player.y,banks[bank][2]-70,banks[bank][2]+90);
    const top=Math.min(941-height,player.y-255-230*canopy,(feet-height*.63)*unit((player.x-1510)/680));
    camera.x+=(left-camera.x)*ease;
    camera.y=Math.min(941-height,camera.y+(top-camera.y)*ease);
  }

  // Feather the painted lake into the distant gorge only at its open edges.
  let lake,shore;
  function lakeLayer() {
    if (lake) return lake;
    lake=document.createElement('canvas');
    lake.width=1672;
    lake.height=941;
    const c=lake.getContext('2d');
    c.drawImage(picture('dream'),0,0,1672,941);
    c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(1520,0,1668,0);
    fade.addColorStop(0,'black');
    fade.addColorStop(1,'transparent');
    c.fillStyle=fade;
    c.fillRect(0,0,1672,941);
    shore=document.createElement('canvas');
    shore.width=1672;
    shore.height=155;
    shore.getContext('2d').drawImage(lake,0,0);
    const sky=c.createLinearGradient(0,155,0,0);
    sky.addColorStop(0,'black');
    sky.addColorStop(1,'transparent');
    c.fillStyle=sky;
    c.fillRect(0,0,1672,941);
    return lake;
  }

  function forest(now) {
    const falls=picture('dream-falls');
    ctx.fillStyle='#061d39';
    ctx.fillRect(0,0,1672,941);
    if (falls.naturalWidth && camera.x<5100) {
      ctx.save();
      ctx.translate(-camera.x*.4,-850-camera.y*.49);
      ctx.drawImage(falls,0,0,3200,1800);
      // Narrow streaks of spray follow the distant waterfall layer.
      for (let i=0;i<80;i++) {
        const t=(now/(1800+i%5*230)+i*.618)%1;
        const x=975+(i*137)%400;
        ctx.globalAlpha=.16*Math.sin(Math.PI*t);
        oval(x,745+820*t,1,18+29*t,'#cfffff',0,false);
      }
      ctx.restore();
    }
    trail.backdrop(camera,now);
    ctx.scale(camera.zoom,camera.zoom);
    ctx.translate(-camera.x,-camera.y);
    if (camera.x<1672) {
      const shade=ctx.createRadialGradient(950,0,120,950,0,825);
      shade.addColorStop(0,'#041429');
      shade.addColorStop(1,'#04142900');
      ctx.fillStyle=shade;
      ctx.fillRect(0,-830,1780,1660);
      ctx.drawImage(lakeLayer(),0,0);
      ctx.save();
      ctx.globalAlpha=unit(1-camera.x/680);
      ctx.drawImage(shore,0,0);
      ctx.restore();
    }
    const trunk=picture('dream-trunk');
    const cliff=picture('dream-bank');
    if(camera.x<2200 && trunk.naturalWidth)ctx.drawImage(trunk,1170,-640,995,1640);
    if(camera.x<1920 && cliff.naturalWidth)ctx.drawImage(cliff,1460,293,415,795);
    const root=picture('dream-root');
    if(camera.x<1550 && root.naturalWidth)ctx.drawImage(root,1364,433,180,210);
    for (let i=6;i<banks.length;i++) {
      const [left,right,y]=banks[i];
      if (right<camera.x-90 || left>camera.x+1672/camera.zoom+90) continue;
      if (trail.terrain(i,now)) continue;
      const width=right-left+80;
      const h=245+width*.29;
      ctx.save();
      ctx.translate((left+right)/2,y);
      if (i%2) ctx.scale(-1,1);
      if (root.naturalWidth) ctx.drawImage(root,-width/2,-h*.445,width,h);
      else {
        ctx.fillStyle='#296e81';
        ctx.fillRect(-width/2,0,width,14);
      }
      const pulse=.5+.3*Math.sin(now/530+i);
      glow(0,-6,32,pulse);
      oval(0,-5,2,4,'#d7ffff',.4,false);
      ctx.restore();
    }
    const light=unit((now-vista)/1500);
    const [left,right,y]=banks[summit];
    const x=(left+right)/2;
    glow(x,y-80,110+160*light,.45+light*.25,gold);
    for(let i=0;i<24;i++) {
      const a=i*2.4+now*.00025;
      const r=24+light*(58+i*4);
      seed(x+r*Math.cos(a),y-82+r*Math.sin(a)-light*96,a+Math.PI/2);
    }
    for(let i=0;i<118;i++) {
      const px=1640+i*271%3550+18*Math.sin(i+now/960);
      if (px<camera.x || px>camera.x+1970) continue;
      const py=640-(i*137+now/31)%2140;
      glow(px,py,12,.3+.25*Math.sin(now/450+i));
      oval(px,py,1.4,1.4,'#c7ffff',0,false);
    }
  }

  function foreground() {
    const leaves=picture('dream-ferns');
    if (!leaves.naturalWidth || camera.x<20) return;
    ctx.save();
    ctx.globalAlpha=.88*unit((camera.x-20)/560);
    const offset=-(camera.x*1.14)%1672;
    for (let i=0;i<2;i++) ctx.drawImage(leaves,offset+i*1672,350,1672,636);
    ctx.restore();
  }

  function drawCanopy(now,open) {
    const art=picture('dream-canopy');
    if(!art.naturalWidth)return;
    const wind=trail.riding(player.x,player.y);
    const t=now/1000;
    const unfurl=1-(1-open)**3;
    ctx.save();
    // In the falling pose the right paw holds the base of the curved stem.
    ctx.translate(player.x+player.face*75,player.y-98);
    ctx.scale(player.face,1);
    ctx.rotate(-.16-.17*vx*player.face/525+.065*Math.sin(t*3));
    ctx.scale(.16+.84*unfurl,.55+.45*unfurl);
    // Let the landscape show through the filaments, keeping the stem and seed bright.
    const crown=art.naturalHeight*200/292;
    ctx.globalAlpha=unfurl*.62;
    ctx.drawImage(art,0,0,art.naturalWidth,crown,-185,-286,384,200);
    ctx.globalAlpha=unfurl;
    ctx.drawImage(art,0,crown,art.naturalWidth,art.naturalHeight-crown,-185,-86,384,92);
    glow(3,-86,68,wind ? .85 : .42,gold);
    glow(0,0,20,.62,gold);
    if(wind)glow(0,-150,184,.32);
    for(let i=0;i<24;i++) {
      const f=(t*(wind?1.12:.64)+i*.618)%1;
      const side=i%2?1:-1;
      const x=side*(98+i%7*13+f*46)+11*Math.sin(t*4+i);
      const y=-135-i%5*11+(wind?-142:121)*f;
      const size=Math.sin(Math.PI*f);
      glow(x,y,13,.4*size,i%3?gold:'#73faff');
      oval(x,y,size*1.6,size*2.7,'#fffada',.24*side,false);
      if(i%4===0)shimmer(x,y,f);
    }
    ctx.restore();
  }

  function draw(now,pose,walking) {
    if(ending) {
      // The visible cinematic keeps playing while the chat has keyboard focus.
      if(!document.hidden && !ending.paused && ending.images.every(img=>img.complete)) {
        const before=ending.time;
        ending.time+=clamp(now-(ending.last??now),0,100)/1000;
        if(before<31 && ending.time>=31)dreamSound('star',.8);
        if(before<49 && ending.time>=49)dreamSound('chime',.72);
        // Only playback crosses this boundary. Escape jumps straight to it.
        if(!completed && before<dreamCredits && ending.time>=dreamCredits) {
          completed=true;
          try {localStorage.setItem(completionKey,'1')} catch {}
        }
      }
      ending.last=now;
      drawDreamEnding(ending.time,glow,ending.paused);
      return;
    }
    arrival??=now;
    const age=(now-arrival)/1000;
    const t=(now-memory)/1000;
    ctx.save();
    follow(now);
    ctx.save();
    forest(now);
    trail.objects(now,camera);
    const reach=unit(t)*unit(3-t)*(walking?0:1);
    const spiritFrame=spiritPose(now,reach,walking);
    if (camera.x<1360) water(now,spiritFrame);
    tailDust(now,spiritFrame);
    sparks(now,splash,true);
    sparks(now,burst,false);
    for(let i=0;i<54;i++) {
      const px=35+i*173%1600+22*Math.sin(now/2200+i);
      const py=589-(i*139+now/53)%495;
      const brightness=.35+.33*Math.sin(i+now/540);
      glow(px,py,8,brightness*.6);
      oval(px,py,1.5,1.5,'rgba(188,255,255,'+brightness+')',0,false);
    }
    transform(now,age,pose,spiritFrame);
    if(canopy)drawCanopy(now,canopy);
    trail.dim();
    lantern(now,t);
    trail.heartPath(now,memory===-Infinity);
    glow(185,410,62,.32+.14*Math.sin(now/600));
    ctx.restore();
    trail.atmosphere(now,camera);
    foreground();
    if (age<2.1) {
      const f=unit(age/2.1);
      const shade=ctx.createRadialGradient(375,490,0,375,490,20+1550*f);
      shade.addColorStop(0,'rgba(2,5,21,'+(1-unit(f*3))+')');
      shade.addColorStop(1,'#020515');
      ctx.globalAlpha=1-f*f;
      ctx.fillStyle=shade;
      ctx.fillRect(0,0,1672,941);
      glow(375,490,225,1-f);
    }
    if(unfocused() && !gameOver.open && !trail.paused()) {
      ctx.fillStyle='#06102488';
      ctx.fillRect(0,0,1672,941);
      say('Pause · Zurück ins Spielfenster wechseln',2,4);
      ctx.restore();
      return;
    }
    if(trail.hud(now)) {ctx.restore();return;}
    if(age<7) say('„So träumt also ein Baum.“',age-2.4,4.4);
    else if(age<12) say('„Ob Seastian eigentlich manchmal müde wird?“',age-7,4.8);
    ctx.restore();
  }
  return {ready,ring,dust,cross,glow,enter,click,touch,jump,move,draw,command,finale,reset(){called=false;}};
})();
