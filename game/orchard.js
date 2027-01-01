// The orchard scene runs on the game clock. Times are seconds relative to the first failed start.
const gardenScene=(()=>{
  const pink={x:390,y:710,color:'#ff91ba'};
  const ladies=[
    {x:157,lines:['Die ist bestimmt wieder aus dem Internet.','Meine Dauerwelle ist auf der Flucht!','Erna, halt mal kurz meine Haare!']},
    {x:261,lines:['Also früher hat man noch geklingelt.','Das schreib ich der Gemeinde!','Hilde, die kennt mich gar nicht!']}
  ];
  const gossip={lines:['Guck nicht hin, Hilde. Sie guckt schon.','Die war gestern auch schon so klein.','Wenn die an den Mäher geht, ruf ich den Heinz.']};
  const wig=new Path2D('M88 202L83 40L232 20L253 130L227 219L204 215L198 197L168 190L158 182L141 190L133 201Z');
  let bench,wigAt=-Infinity,near=false;
  let warning=null, landed=false;
  const busy=()=>mower.started!==null || warning!==null;
  function warn(now) {
    if (busy() || chapters.forestOpen()) return;
    warning=now;
    landed=false;
    keys.clear();
    pointer=null;
    player.face=-1;
    speech.until=0;
  }
  function benchClick(x,y,probe=false){
    if(x<85||x>343||y<261||y>473)return false;
    if(probe)return true;
    if(!chapters.forestOpen()){
      pointer={x:355,y:514,face:-1,onArrival:warn};
      return true;
    }
    const left=x<210;
    pointer={x:left?102:324,y:503,face:left?1:-1,onArrival:punch};
    return true;
  }
  function benchHit(now){
    const x=player.x+player.face*65;
    if(player.y>555||x<82||x>350)return false;
    const lady=ladies[x<210?0:1];
    wigAt=now;
    flash={x:lady.x,y:350,until:now+130};
    speech={text:nextLine(lady),x:325,y:126,until:now+2450};
    gameAudio.hit('rustle',1.25);
    return true;
  }
  function parkBench(now,active){
    if(!bench.naturalWidth)return;
    const age=now-wigAt;
    if(!active&&!near&&player.x<370&&player.y<575&&chapters.forestOpen()){
      near=true;
      if(speech.until<now&&age>3500)speech={text:nextLine(gossip),x:325,y:210,until:now+2700};
    }
    if(player.x>505)near=false;
    ctx.save();
    oval(210,467,137,12,'#484d2644',0,false);
    ctx.translate(72,205);ctx.scale(282/512,282/512);
    if(age<940){
      ctx.save();
      const cutout=new Path2D();cutout.rect(0,0,512,512);cutout.addPath(wig);
      ctx.clip(cutout,'evenodd');ctx.drawImage(bench,0,0);ctx.restore();
      ctx.save();ctx.clip(wig);
      ctx.strokeStyle='#19131b';ctx.lineWidth=6;
      oval(156,211,61,64,'#ffb380');
      ctx.restore();
      const u=age/940;
      ctx.save();ctx.translate(162+58*Math.sin(u*Math.PI),188-4*u*(1-u)*158);
      ctx.rotate(.44*Math.sin(2*Math.PI*u));ctx.translate(-162,-188);
      ctx.clip(wig);ctx.drawImage(bench,0,0);ctx.restore();
    }else ctx.drawImage(bench,0,0);
    const look=clamp((player.x-213)/80,-1,1);
    for(const [x,y] of [[154,212],[182,214],[300,212],[325,211]]){
      oval(x,y,10,6,'#fffaf1',0,false);
      oval(x+look*5,y+2,3.8,3.8,'#17101c',0,false);
    }
    ctx.restore();
  }
  const cut=4.9;
  const clips=new Map();
  let entered,previous,clock,spoken,pausedAt;
  const progress=(t,start,length)=>clamp((t-start)/length,0,1);
  function ease(t,start,length) {
    const s=progress(t,start,length);
    return s*s*(3-2*s);
  }
  function play(name,rate=1) {
    if (!clips.has(name)) clips.set(name,effect(name,'sound',name==='garden'?gardenLevel:null));
    const a=clips.get(name);
    if (!a.paused && name==='garden') return;
    a.loop=name==='garden';
    a.preservesPitch=false;
    a.playbackRate=rate;
    a.currentTime=0;
    audioContext?.resume();
    a.play().catch(()=>{});
  }
  const gardenLevel={level:1};
  function twilight(dusk) {
    canvas.style.filter=dusk?'grayscale('+dusk+') brightness('+(1-.52*dusk)+')':'';
    const level=1-dusk;
    for (const track of [marketLevel,gardenLevel]) {
      if (track.level===level) continue;
      track.level=level;
      track.move?.(level,0);
    }
  }
  function stop() {
    twilight(0);
    for (const clip of clips.values()) clip.pause();
    pausedAt=null;
  }
  function reset() {
    warning=null;
    bench=picture('parkbank');near=false;wigAt=-Infinity;
    Object.assign(mower,{x:1340,y:710,direction:-1,started:null});
    for (const f of flowers) f.hit=-Infinity;
    entered=performance.now();spoken=null;previous=-10;
    if (navigator.userActivation?.hasBeenActive) play('garden');
  }
  function start(now) {
    speech.until=0;
    activeReaction?.pause();
    clearTimeout(reactionTimer);
    play('slap');
    play('garden');
    // Let a player who goes straight for the mower hear the opening exchange too.
    mower.started=Math.max(now+250,entered+4650);
    previous=-10;
  }
  document.addEventListener('visibilitychange',()=>{
    if (room!=='obstgarten') return;
    if (document.hidden) {
      stop();
      pausedAt=performance.now();
    } else if (pausedAt!==null) {
      const dt=performance.now()-pausedAt;
      entered+=dt;
      if(warning!==null)warning+=dt;
      if (mower.started!==null) mower.started+=dt;
      if (mower.started===null || clock<4 || clock>8) play('garden');
      pausedAt=null;
    }
  });
  function dialogue(t,now) {
    if (t<0) {
      const s=(now-entered)/1000%15;
      if (s>.26 && s<2.4) return [1,'Ich würde für dich sterben.'];
      if (s>=2.55 && s<4.6) return [0,'Sag doch so was nicht.'];
    } else if (t>2 && t<3.65) return [1,'Wo waren wir?'];
    else if (t>=3.8 && t<cut) return [0,'Ich liebe di–'];
    else if (t>9.45 && t<11.85) return [1,'Du bist die Einzige für mich.'];
    else if (t>12.05 && t<14.4) return [0,'ACH JA?!'];
    return null;
  }
  function sound(t,line) {
    const crossing=s=>previous<s && t>=s;
    if (crossing(0)) play('sputter',.76);
    if (crossing(1)) play('sputter',1.08);
    if (crossing(4.12)) play('mower',1.28);
    if (crossing(cut)) {
      if (marketMusic) marketMusic.muted=true;
      for (const clip of clips.values()) clip.pause();
      play('snip',1.6);
    }
    if (crossing(7.85)) {
      if (marketMusic) marketMusic.muted=false;
      play('garden');play('squeak',1.23);
    }
    if (line && spoken!==line[1]) {
      if (line[1]==='ACH JA?!') play('squeak',.77);
      else play('coo',line[0]===1 ? .85 : 1.27);
    }
    spoken=line?.[1];
    previous=t;
  }
  function path(d,fill) {
    const p=new Path2D(d);
    if (fill) {ctx.fillStyle=fill;ctx.fill(p);}
    ctx.stroke(p);
  }
  function heart(x,y,k) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.lineWidth=2;
    path('M0 10 C-28 -7 -8 -20 0 -8 C8 -20 28 -7 0 10Z','#ff5580');
    ctx.restore();
  }
  function butterfly(now,x,y) {
    ctx.save();
    ctx.translate(x+105*Math.sin(now/1610),y+25*Math.sin(now/520));
    ctx.rotate(.4*Math.cos(now/860));
    ctx.lineWidth=2;
    const flap=.25+.75*Math.abs(Math.sin(now/78));
    for (const side of [-1,1]) {
      oval(side*9*flap,-6,9*flap,12,'#ffb149',side*.45);
      oval(side*7*flap,6,6*flap,7,'#ff7b78');
    }
    oval(0,0,3,10,'#482335');
    ctx.restore();
  }
  function bloom(f,id,t,now,line) {
    const orange=id===0, white=id===1;
    const growth=orange && t>=cut ? ease(t,11.38,.68) :
      id===2 ? ease(t,7.45,.95)*(1-ease(t,13.4,1)) : 1;
    if (id===2 && !growth) return;
    const shocked=white && t>=cut && t<8.38;
    const angry=orange && t>11.38 && t<14.65;
    const caught=white && t>12 && t<14.7;
    const nervous=t>=0 && t<1.88;
    const hit=now-f.hit<600;
    const talking=line?.[0]===id;
    const look=nervous || caught ? 1 : white ? 1-2*ease(t,8.05,1.05) : orange?-1:1;
    const tilt=shocked ? -.1 : look*(.16+.04*Math.sin(now/465+id));
    const bounce=hit ? Math.sin((now-f.hit)/60)*.28 : 0;
    ctx.save();
    ctx.translate(f.x,f.y);
    oval(0,0,45,8,'#44520d55',0,false);
    ctx.lineWidth=3.5;
    if (orange && t>=cut && growth<1) {
      path('M0 0 Q-6 -23 2 -39');
      oval(1,-38,6,3,'#bdf075');
    }
    if (!growth) {ctx.restore();return;}
    ctx.scale(1.13,growth*1.13);
    ctx.rotate(tilt+bounce);
    path('M0 0 Q-6 -40 0 -100');
    for (const side of [-1,1]) {
      const wave=side*look>0 && !shocked ? Math.sin(now/410)*.29 : 0;
      oval(side*20,-25,12,32,'#91ce5c',side*(.8+wave));
    }
    ctx.translate(0,-108+Math.sin(now/380+id)*3);
    if (angry) ctx.translate(Math.sin(now/23)*2,0);
    ctx.save();
    ctx.rotate(Math.sin(now/770)*.09);
    for(let i=0;i<11;i++) {
      ctx.rotate(Math.PI*2/11);
      oval(0,-45,15,27,f.color);
      ctx.lineWidth=2;path('M0 -34 Q-2 -42 1 -52');ctx.lineWidth=3.5;
    }
    ctx.restore();
    oval(0,0,39,37,'#ffe654');
    const wide=shocked || caught || nervous;
    const blink=(now+id*1100)%3500<120;
    for(const side of [-1,1]) {
      const x=side*12;
      if (!wide && !angry) oval(side*26,9,7,5,'#ff9065',0,false);
      if (blink || hit) path('M'+(x-10)+' -6 q10 6 20 0');
      else {
        oval(x,-7,11,wide?15:10,'white',side*.18);
        oval(x+look*(wide?3:5),shocked?0:-6,wide?2.4:4,wide?3:5,'#28162a',0,false);
        if (!wide) {
          ctx.save();ctx.translate(x,-12);ctx.rotate(side*(angry?-.52:.3));
          path('M-11 0 Q0 -3 11 0');
          ctx.restore();
        }
      }
      if (shocked || caught) oval(side*32,-24,3,6,'#a4edff',side*.42);
    }
    if (talking) oval(1,15,angry?15:8,5+Math.abs(Math.sin(now/71))*7,'#912f3d');
    else if (shocked) path('M-14 17 Q0 5 14 17 Q11 25 0 20 Q-12 25 -14 17Z','#fff');
    else if (wide || angry) oval(0,15,5,6,'#6d273d');
    else path('M-12 10 Q0 26 12 10 Q3 17 -12 10Z','#ff9398');
    ctx.restore();
  }
  function scatter(t) {
    if (t<cut || t>=12.1) return;
    ctx.save();ctx.lineWidth=3;
    ctx.globalAlpha=1-ease(t,11.38,.68);
    for(let i=0;i<11;i++) {
      const p=progress(t,cut,.78+i*.109);
      const x=970+Math.cos(i*13.9)*p*(90+12*i);
      const y=590+(124+i%4*10)*p-(430+24*i)*p*(1-p);
      oval(x,y,10,22,'#ffa45e',i+p*7);
    }
    // A single late petal drifts onto the survivor's head.
    const u=progress(t,cut,2.4), fall=ease(t,7.7,.76);
    oval(976-276*u+Math.sin(u*19)*19-72*fall,584-72*u-820*u*(1-u)+205*fall,
      10,21,'#ffa45e',u*7.7+fall*4);
    ctx.restore();
  }
  const fruit=new Path2D('M0 -24 C15 -25 9 -10 18 -1 C34 25 -32 26 -18 0 C-9 -12 -15 -23 0 -24Z');
  function pear(x,y,angle,shadow) {
    ctx.save();
    ctx.translate(x,y);
    if(shadow)ctx.scale(1.45,.72);
    ctx.rotate(angle);
    ctx.lineWidth=3;
    ctx.strokeStyle='#271e27';
    ctx.stroke(new Path2D('M0 -20 Q-4 -31 5 -36'));
    oval(9,-30,10,5,shadow?'#271e27':'#739c32',-.45);
    ctx.fillStyle=shadow?'#271e27':'#f3db32';
    ctx.fill(fruit);ctx.stroke(fruit);
    if(!shadow)oval(-9,0,3,6,'#fff8a0',.46,false);
    ctx.restore();
  }
  const basket={x:1417,y:474,hit:-Infinity,sound:'burst',
    lines:['Fallobst. Jetzt auch seitwärts.', 'Die waren schon reif für den Abschlag!', 'Das gibt Birnenmus.']};
  function basketClick(x,y,probe=false){
    if (Number.isFinite(basket.hit) || x<1368 || x>1470 || y<354 || y>458) return false;
    if(probe)return true;
    const face=player.x>basket.x?-1:1;
    pointer={x:basket.x-65*face,y:basket.y,face,onArrival:punch};
    return true;
  }
  function brokenBasket(now,bg){
    const age=now-basket.hit;
    if(!Number.isFinite(age))return;
    ctx.save();
    // Extend the shed planks and lawn behind the painted basket.
    ctx.save();
    ctx.clip(new Path2D('M1377 397V350H1459V395L1471 399V458L1369 462V427L1363 420V404Z'));
    ctx.drawImage(bg,1300,256,57,78,1376,350,88,78);
    ctx.drawImage(bg,1362,467,114,28,1362,426,114,39);
    ctx.strokeStyle='#27151d';ctx.lineWidth=4;
    ctx.stroke(new Path2D('M1374 426L1456 424L1457 350'));
    ctx.drawImage(bg,1472,398,21,47,1458,395,19,49);
    ctx.restore();
    const t=clamp(age/560,0,1);
    ctx.lineWidth=3;ctx.strokeStyle='#27151d';
    for(const side of [-1,1]){
      const x=1417+side*(23+11*t);
      oval(x,472,33,6,'#44262a44',0,false);
      ctx.save();
      ctx.translate(x,432+20*t-95*t*(1-t));ctx.rotate(side*t*.55);
      ctx.translate(-1417-side*23,-432);
      ctx.clip(new Path2D('M1417 414L1421 424L1413 432L1420 441L1416 458'+
        (side<0?'H1382L1376 451L1373 427L1367 416Z':'H1449L1459 450L1463 425L1466 414Z')));
      ctx.drawImage(bg,1366,414,102,45,1366,414,102,45);
      ctx.restore();
    }
    ctx.save();ctx.translate(1417+80*t,402+60*t-416*t*(1-t));ctx.rotate(2.8*t);
    const handle=new Path2D('M-32 4C-32 -57 31 -57 31 4');
    ctx.lineWidth=12;ctx.stroke(handle);ctx.lineWidth=6;ctx.strokeStyle='#eea250';ctx.stroke(handle);ctx.restore();
    for(const [i,dx,dy] of [[0,-151,517],[1,-41,534],[2,143,486]]){
      const u=clamp(age/(860+145*i),0,1);
      const x=1417+dx*u*(2-u),floor=450+(dy-450)*u;
      oval(x,floor,22,5,'#44262a44',0,false);
      pear(x,floor-22-29*(1-u)-Math.abs(Math.sin(u*3*Math.PI))*(1-u)**2*(120+i*29),dx*.05*u,false);
    }
    ctx.restore();
  }
  function forestPath(now) {
    if(warning===null&&!chapters.forestOpen())return;
    const t=warning===null?10:(now-warning)/1000;
    if(t<4.2){
      const first=t<2.5;
      const x=first?163:267;
      speech={text:first?'Hinter dem letzten Baum ist Schluss.':'Für die meisten.',x:335,y:232,until:now+50};
      path('M'+(x-12)+' 225 l12 31 l12 -31','#fffcf0');
    }
    const fall=progress(t,4.2,.64);
    const bounce=progress(t,4.84,.55);
    const roll=ease(t,5.55,1.65);
    const y=95+575*fall*fall-48*Math.abs(Math.sin(bounce*Math.PI*2))*(1-bounce);
    const x=52+163*ease(t,4.73,.65);
    if(t>=4.84&&!landed&&warning!==null){landed=true;play('rustle',.78);}
    ctx.save();
    ctx.globalAlpha=.22+.76*ease(t,4.6,1);
    pear(x-163*roll,699+11*roll,1.3-7*roll+.13*Math.sin(now/310),true);
    ctx.restore();
    pear(x,y,1.3*bounce,false);
    if(t>=7.2&&warning!==null){
      warning=null;
      chapters.openForest();
      picture('forest');
    }
    const dusk=roll*ease(420-player.x,0,365);
    twilight(dusk);
  }
  function draw(now,pose,bg) {
    if (pausedAt!==null) now=pausedAt;
    if (mower.started!==null && now-mower.started>15200) reset();
    const active=mower.started!==null;
    if(!active && !chapters.forestOpen() && warning===null){
      if(player.x>85 && player.x<345 && player.y<578)warn(now);
      else if(player.x<175&&!near){
        near=true;
        speech={text:'Psst! Komm mal her zu uns.',x:275,y:232,until:now+3000};
      }
    }
    const t=active?(now-mower.started)/1000:-100;
    clock=t;
    const line=speech.until>now||warning!==null?null:dialogue(t,now);
    sound(t,line);
    const zoom=ease(t,1.3,3.8)*(1-ease(t,13.4,1.7));
    const scale=1+zoom*.54;
    ctx.save();
    ctx.translate(836,470);
    ctx.scale(scale,scale);
    ctx.translate(-836+zoom*(28+ease(t,6.6,2.6)*116),-470-zoom*95);
    ctx.drawImage(bg,0,0,1672,941);
    brokenBasket(now,bg);
    drawDandelions();
    ctx.strokeStyle='#321627';ctx.lineCap='round';ctx.lineJoin='round';
    parkBench(now,active);
    if(!active)forestPath(now);
    butterfly(now,811,389);
    butterfly(now+1500,1112,480);
    const retry=t>=0 && t<1.6 && t%1<.52;
    const moving=t>=4.36 && t<5.96;
    const drive=progress(t,4.36,1.6);
    mower.x=1340-2200*drive*drive;
    if (t>=6) mower.x=1340+570*(1-ease(t,13.7,1.45));
    mower.y=710-218*ease(t,cut,.39)*(t<6?1:0);
    if (retry) mower.x+=Math.sin(now/19)*5;
    const drawPlayer=()=>{
      const {x,y,face}=player;
      oval(x,y,46,9,'#55253b44',0,false);
      drawCartoonTanya(now,now<punchUntil?3:pose,x,y,100+(y-480)*.08,face);
    };
    if (player.y<710) drawPlayer();
    if (t>=cut) drawMower(now,moving);
    bloom(flowers[0],0,t,now,line);
    bloom(flowers[1],1,t,now,line);
    bloom(pink,2,t,now,line);
    if (t<cut) drawMower(now,retry || moving);
    scatter(t);
    if (t<0 || (t>9.2 && t<11.9)) {
      const u=(now%1800)/1800;
      heart(t<0?847:544,577-u*68,Math.sin(u*Math.PI)*1.12);
    }
    if (player.y>=710) drawPlayer();
    if (line) {
      const x=flowers[line[0]].x, y=459;
      const angry=t>12;
      ctx.font='bold '+(angry?36:29)+'px system-ui';
      ctx.textAlign='center';ctx.lineWidth=3;
      const w=ctx.measureText(line[1]).width+42;
      ctx.fillStyle='#fffcf0';ctx.beginPath();ctx.roundRect(x-w/2,y-58,w,58,25);
      ctx.fill();ctx.stroke();
      path('M'+(x-10)+' '+(y-2)+' l10 15 l13 -15','#fffcf0');
      ctx.fillStyle=angry?'#bd2228':'#30162b';ctx.fillText(line[1],x,y-19);
    }
    drawHitFeedback(now);
    ctx.restore();
  }
  return {draw,reset,start,stop,busy,benchHit,benchClick,basket,basketClick};
})();
