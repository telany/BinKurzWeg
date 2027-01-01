// The hatch is at (300,438)–(1270,725) in the trailer artwork.
const snackVan=(()=>{
  let started=null,closed=false,slapped,shut,fromX,fromY;
  const ink='#251423',pink='#ffab92',blue='#455482';
  const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  function reset(){
    picture('imbiss');
    started=null;
    closed=false;
    document.querySelector('.controls span').textContent='Brötchenwagen anklicken · Doppelklick oder Leertaste zum Schlagen';
  }
  function begin(){
    if(closed||started!==null)return;
    pointer=null;
    fromX=player.x;fromY=player.y;
    started=performance.now();
    slapped=shut=false;
  }
  function click(x,y,probe=false){
    if(started!==null)return !probe;
    if(closed||x<475||x>1195||y>620||y<(x>726&&x<960?128:260))return false;
    if(probe)return true;
    pointer={x:785,y:655,face:1,onArrival:begin};
    return true;
  }
  function punch(){
    if(started!==null)return true;
    if(pointer?.onArrival===begin)return true;
    if(closed||player.y>729||Math.abs(player.x-835)>248)return false;
    begin();
    return true;
  }
  function path(d,fill){
    const p=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    ctx.stroke(p);
  }
  function vendor(now,t){
    const turn=ease((t-1.42)/.26);
    const wobble=Math.sin((t-1)*32)*Math.exp(-Math.max(0,t-1)*6);
    ctx.save();
    ctx.translate(825,722);
    ctx.scale(1-.8*Math.sin(turn*Math.PI),1);
    if(turn<.5){
      ctx.translate(t>=1?34*wobble:0,5*Math.sin(now/395));
      path('M-144 -148 Q-181 -311 -65 -355 L105 -337 Q153 -275 142 -135Z','#fff2d6');
      path('M-168 -161 Q-121 -224 6 -194 Q148 -220 170 -147 L168 -99 L-163 -99Z',pink);
      path('M-168 -160 Q-3 -139 169 -157 Q234 -101 192 24 L-189 24 Q-233 -84 -168 -160Z',blue);
      path('M4 -147 Q-18 -107 1 -47 M-17 -148 L-14 -110 9 -110 13 -147');
      path('M50 -89 L141 -98 142 -38 102 -16 53 -33Z','#526596');
      ctx.lineWidth=3;ctx.strokeStyle='#e2b682';ctx.setLineDash([6,6]);
      path('M59 -78 L132 -85 132 -44 101 -27 62 -39Z');
      if(t>=1){
        ctx.setLineDash([]);ctx.globalAlpha=1-ease((t-1)/.5);
        oval(-126,-69,44,32,'#fd7468',-.25,false);
      }
    }else{
      const dip=21*(1-ease((t-1.55)/.2));
      ctx.translate(0,dip);
      path('M-165 34 Q-189 -101 -96 -124 L98 -124 Q172 -99 175 34Z','#fffbdf');
      path('M-108 -103 L-85 -113 -68 -53 71 -53 84 -114 111 -99 97 25 -92 25Z',blue);
      for(const side of [-1,1])oval(side*143,-142,25,30,pink);
      oval(0,-153,148,97,pink);
      for(const side of [-1,1]){
        oval(side*94,-126,24,16,'#f57874',0,false);
        oval(side*36,-161,32,28,'#fffced');
        oval(side*36-10,-151,7,10,ink,0,false);
      }
      path('M-111 -172 Q-81 -206 -6 -176 M11 -175 Q59 -204 102 -179');
      oval(-6,-133,23,16,'#f88771');
      path('M-7 -117 Q-45 -139 -75 -98 Q-26 -80 -7 -108 Q26 -80 62 -102 Q28 -138 -7 -117Z','#772f25');
      oval(-11,-81,14,9,'#631d2a');
      path('M-122 -213 Q-152 -265 -110 -279 L116 -274 110 -213 Q-2 -226 -122 -213Z','#fff4d6');
      path('M-121 -229 Q-5 -243 112 -232');
      const lift=ease((t-2.03)/.34);
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        ctx.translate(183,-14-lift*245);
        path('M-26 311 L-28 9 Q0 -13 26 6 L41 313Z','#fff4d6');
        oval(0,0,34,25,pink);
        path('M-13 -19 L-11 0 M3 -22 L4 -3');
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function shutter(t){
    const u=t-2.47;
    if(u<0)return;
    const drop=Math.min(1,(u/.31)**2);
    const bounce=u>.31?Math.abs(Math.sin((u-.31)*25))*Math.exp(-(u-.31)*9)*24:0;
    ctx.save();ctx.translate(0,295*drop-bounce);
    ctx.fillStyle='#c1d6ce';ctx.fillRect(294,111,990,316);
    ctx.lineWidth=4;
    for(let i=0;i<8;i++){
      const y=135+i*38;
      ctx.strokeStyle='#778b88';path('M300 '+y+'h970');
      ctx.strokeStyle='#f9fff3';path('M300 '+(y+5)+'h970');
    }
    ctx.strokeStyle=ink;ctx.lineWidth=7;
    path('M296 411H1273V426H296Z','#59807b');
    ctx.translate(790,156);
    ctx.rotate(.075+.38*Math.sin(u*13)*Math.exp(-u*2.35));
    path('M-150 89L0 0 150 89');
    oval(0,0,7,7,'#eee0a1');
    ctx.beginPath();ctx.roundRect(-218,72,436,153,15);
    ctx.fillStyle='#fff5cd';ctx.fill();ctx.strokeStyle='#bd3527';ctx.lineWidth=12;ctx.stroke();
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='900 45px system-ui';
    ctx.fillText('BACKENPAUSE!',0,134,402);
    ctx.fillText('GESCHLOSSEN',0,194,402);
    ctx.restore();
  }
  function pitGate(){
    ctx.save();
    ctx.translate(1330,452);
    ctx.lineJoin='round';
    ctx.strokeStyle=ink;
    ctx.lineWidth=4;
    // Fit the two iron leaves to the inside of the painted arch.
    ctx.clip(new Path2D('M-96 0V-130 A96 96 0 0 1 96 -130V0Z'));
    ctx.fillStyle='#28193445';
    ctx.fillRect(-96,-226,192,226);
    for(const side of [-1,1]){
      ctx.save();
      ctx.scale(side,1);
      for(let x=22;x<96;x+=23){
        const top=-125-Math.sqrt(94*94-x*x);
        path('M'+(x-4)+' 0 V'+(top+16)+' l-5 1 9 -17 9 17 -5 -1 V0Z',blue);
      }
      path('M0 0V-214H8V0Z',blue);
      path('M5 -186 Q55 -186 99 -145 V-130 Q55 -172 5 -172Z',blue);
      path('M4 -32H98V-17H4Z',blue);
      path('M5 -107H98V-91H5Z',blue);
      for(const y of [-99,-25])oval(82,y,4,4,'#ffcb64');
      ctx.restore();
    }
    ctx.lineWidth=6;
    path('M-18 -108 V-127 A18 18 0 0 1 18 -127 V-108','#d6d5dc');
    ctx.lineWidth=4;
    path('M-10 -108 V-127 A10 10 0 0 1 10 -127 V-108',ink);
    ctx.beginPath();ctx.roundRect(-32,-114,64,50,9);
    ctx.fillStyle='#ffda45';ctx.fill();ctx.stroke();
    ctx.fillStyle=ink;ctx.font='900 30px system-ui';ctx.textAlign='center';
    ctx.fillText('P1',0,-78);
    ctx.restore();
  }
  function draw(now,bg,pose){
    const van=picture('imbiss');
    const active=started!==null;
    const t=active?(now-started)/1000:closed?10:0;
    const zoom=ease(t/.65)*(1-ease((t-3.68)/.7));
    if(active&&t>=1&&!slapped){slapped=true;playClip('slap')}
    if(active&&t>=2.47&&!shut){shut=true;playClip('rollladen')}
    ctx.save();
    ctx.translate(836,470);
    ctx.scale(1+zoom*1.78,1+zoom*1.78);
    ctx.translate(-836,-470+zoom*61);
    ctx.drawImage(bg,0,0,1672,941);
    if(!chapters.pitOpen())pitGate();
    drawDandelions();
    oval(837,611,362,26,'#73393044',0,false);
    ctx.save();
    ctx.translate(440,118);ctx.scale(.5,.5);
    if(van.naturalWidth)ctx.drawImage(van,0,0);
    ctx.save();ctx.beginPath();ctx.rect(300,437,970,288);ctx.clip();
    ctx.strokeStyle=ink;ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';
    if(!closed)vendor(now,t);
    shutter(t);
    ctx.restore();
    // Bottles stand on the front ledge, outside the shutter.
    if(van.naturalWidth && t>2.47){
      ctx.save();
      ctx.clip(new Path2D('M1198 731V668L1205 661 1210 634H1227L1233 663 1241 658 1245 632H1260L1264 659 1270 662V732Z'));
      ctx.drawImage(van,0,0);
      ctx.restore();
    }
    ctx.restore();
    if(active){
      const up=ease(t/.6),down=ease((t-2.5)/.52);
      const x=fromX+(702-fromX)*up+40*ease((t-.58)/.39)+93*down;
      const y=fromY+(488-fromY)*up-91*Math.sin(up*Math.PI)+165*down-36*Math.sin(down*Math.PI);
      const kick=t>=.96&&t<1.17;
      oval(x,y,24,4,'#59213444',0,false);
      drawCartoonTanya(now,kick?3:0,x,y,76+down*33,1);
      if(t>=1&&t<1.17)sprite(5,783,484,70);
      if(t>=1.13&&t<2.45){
        ctx.fillStyle='#fff9dd';ctx.strokeStyle=ink;ctx.lineWidth=2;
        ctx.beginPath();ctx.roundRect(718,282,235,37,15);ctx.fill();ctx.stroke();
        ctx.fillStyle=ink;ctx.font='bold 17px system-ui';ctx.textAlign='center';
        ctx.fillText('Die sind noch warm!',835,307);
      }
      if(t>=4.38){
        closed=true;started=null;player.x=835;player.y=653;player.face=1;
      }
    }else{
      oval(player.x,player.y,46,9,'#55253b44',0,false);
      drawCartoonTanya(now,now<punchUntil?3:pose,player.x,player.y,100+(player.y-480)*.08,player.face);
    }
    ctx.restore();
    if(!active){
      drawExits();
      drawHitFeedback(now);
    }
  }
  return {reset,click,punch,draw,busy:()=>started!==null};
})();
