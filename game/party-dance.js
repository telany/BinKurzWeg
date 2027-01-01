'use strict';
async function createPartyDance(canvas,sheet,room,paintedRoom,routine={}) {
  const {fps=30,offset=12,bpm=121,downbeat=32.26,fadeAt=183,
    spins=[[37.35,37.60,37.82],[184.18,184.45,184.73]]}=routine;
  const ctx=canvas.getContext('2d');
  const ink = '#150f1a', skin = '#ffdbb6', cloth = '#433942';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mid = ([x,y],[u,v]) => [(x+u)/2,(y+v)/2];

  function shape(d, fill, width=3, edge=ink) {
    const path = new Path2D(d);
    if (fill) { ctx.fillStyle=fill; ctx.fill(path); }
    if (width) { ctx.strokeStyle=edge; ctx.lineWidth=width; ctx.stroke(path); }
  }
  function oval(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,Math.PI*2); ctx.fill();
  }
  function sprite(path,x,y,scale) {
    ctx.save(); ctx.scale(scale,scale); ctx.translate(-x,-y);
    ctx.clip(new Path2D(path)); ctx.drawImage(sheet,0,0); ctx.restore();
  }
  function stroke(points,color,width) {
    ctx.strokeStyle=color; ctx.lineWidth=width; ctx.beginPath();
    points.forEach(([x,y])=>ctx.lineTo(x,y)); ctx.stroke();
  }
  function gradient(y,end,colors) {
    const g=ctx.createLinearGradient(0,y,0,end);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }

  // Keep the title pose, with the flat fills and ink outlines of the room.
  function seatedTelany(time,hop=0) {
    ctx.save();ctx.translate(843,344);
    ctx.globalAlpha*=1-hop;
    oval(0,-1,30,3.8,'#25132170');
    oval(0,-1,23,2.2,'#170e20a8');
    ctx.restore();
    ctx.save();
    ctx.translate(843-133*hop,344+11*hop-102*hop*(1-hop));
    ctx.rotate(-.27*Math.sin(Math.PI*hop));
    ctx.scale(1-.22*hop,1-.22*hop);
    ctx.scale(.58,.58);ctx.translate(0,-64);
    const fur='#fffafa', hoof='#ff90ce';
    shape('M-21 12 Q-24 24 -34 39 L-29 59 Q0 66 29 59 L34 39 Q24 21 21 12Z',fur,3.5);
    shape('M-22 20 Q0 38 22 20 L19 12 H-18Z','#e7d9ec',0);
    for(const s of [-1,1]) {
      ctx.save();ctx.scale(s,1);
      shape('M18 45 C23 31 44 31 46 46 Q48 64 34 64 Q24 64 18 58Z',fur,3.5);
      shape('M24 50 C27 35 45 37 46 50 Q47 63 34 64 Q22 64 24 50Z',hoof,2.7);
      shape('M7 34 Q0 42 0 58 Q1 65 12 64 Q24 64 20 50 L20 31',fur,3);
      shape('M0 58 Q2 49 19 53 Q25 65 10 64 Q0 65 0 58Z',hoof,2.8);
      ctx.restore();
    }
    ctx.rotate(-.11);
    for(const s of [-1,1]) {
      ctx.save();ctx.scale(s,1);
      shape('M15 -29 Q33 -59 34 -31 Q34 -19 27 -16Z',fur,3.5);
      shape('M21 -26 L29 -34 L26 -20Z','#efb3cd',1.5);
      ctx.restore();
    }
    shape('M-31 -6 Q-30 -32 -3 -34 Q26 -36 31 -6 C42 35 -40 35 -31 -6Z',fur,3.6);
    const cycle=time%13;
    const blink=Math.min(...[1.4,5.9,9.3,9.62].map(at=>Math.abs(cycle-at)));
    for(const x of [-12,12]) {
      if(blink<.045) {
        shape(`M${x-8} -2 Q${x} 3 ${x+8} -2`,null,3.6);
        continue;
      }
      ctx.save();ctx.translate(x,-2);ctx.scale(1,clamp((blink-.03)/.085,.15,1));
      oval(0,0,10,10.5,ink); oval(0,0,7.6,8,'#56218a');
      oval(2,-3,3.6,3.6,'white');oval(-3,3,1.65,1.65,'white');
      ctx.restore();
    }
    shape('M-8 14 L-5 16 M5 16 L8 14',null,2.4);
    shape('M-39 -15 Q-31 -18 -27 -26 L-36 -24 Q-14 -48 9 -39 Q29 -38 21 -18 L17 -25 L6 -15 L8 -23 Q0 -17 -14 -18 Q-28 -11 -39 -15Z','#ffad25',3.3);
    shape('M-35 -16 Q-6 -44 8 -38 Q13 -25 -13 -19 Q-25 -14 -35 -16Z','#f4e535',0);
    shape('M-35 -16 Q-9 -42 4 -39 Q1 -19 -35 -16Z','#50dfba',0);
    shape('M-35 -16 Q-15 -39 1 -39 Q-14 -15 -35 -16Z','#40afff',0);
    shape('M-35 -17 L-22 -28 L-32 -26 Q-17 -41 0 -39Z','#dd54de',0);
    shape('M-16 -38 Q-18 -43 -14 -47 Q-16 -51 -12 -55 Q-6 -75 1 -55 Q6 -52 4 -47 Q10 -35 -6 -34 Q-15 -34 -16 -38Z',hoof,3);
    shape('M-14 -46 Q-1 -47 4 -52 M-12 -54 Q-5 -54 0 -58',null,2.4);
    ctx.restore();
  }

  function stage() {
    ctx.drawImage(paintedRoom||room,0,0,960,540);
    const layer=document.createElement('canvas');
    layer.width=canvas.width; layer.height=canvas.height;
    layer.getContext('2d').drawImage(canvas,0,0);
    return layer;
  }

  function arm(s,e,w,fingers,pointing) {
    const angle=Math.atan2(w[1]-e[1],w[0]-e[0]);
    stroke([s,e,w],ink,31); stroke([s,e,w],cloth,24);
    ctx.save(); ctx.translate(...w); ctx.rotate(angle);
    const dx=fingers[0]-w[0], dy=fingers[1]-w[1];
    const bend=Math.atan2(dy*Math.cos(angle)-dx*Math.sin(angle),dx*Math.cos(angle)+dy*Math.sin(angle));
    ctx.save();
    ctx.rotate(clamp(bend,-1.25,1.25)*clamp(Math.hypot(dx,dy)/19,0,1));
    if(pointing) {
      shape('M-3 -8 L10 -11 L36 -11 Q43 -7 36 -4 L22 -3 Q27 0 23 5 Q24 12 13 12 L-3 9Z',skin);
      shape('M11 -2 L21 -3 M15 5 L23 4',null,1.5,'#bb795e');
    } else {
      shape('M-3 -8 Q7 -11 13 -15 Q20 -16 16 -9 Q37 -9 36 -2 Q35 9 10 10 L-3 9Z',skin);
      shape('M16 -3 L32 -4 M16 3 L30 2',null,1.3,'#bb795e');
    }
    ctx.restore();
    shape('M-13 -13 L1 -15 Q-2 0 1 15 L-13 13',cloth,2);
    ctx.restore();
  }
  function leg(hip,knee,ankle,toe,heel,side) {
    const [x,y]=ankle;
    stroke([hip,knee,ankle],ink,31);
    stroke([hip,knee,ankle],skin,24);
    ctx.save();ctx.translate(x,y);
    const dx=toe[0]-heel[0], dy=toe[1]-heel[1];
    const direction=Math.abs(dx)>7?Math.sign(dx):side;
    const pitch=Math.atan2(dy-10,Math.max(20,Math.abs(dx)));
    ctx.scale(direction,1);
    const heelStand=clamp((22-(toe[1]-y))/8,0,1);
    ctx.rotate(clamp(pitch,-1.25,1.24)*Math.max(heelStand,clamp((541-y)/22,.16,1)));
    ctx.scale(.64+.36*clamp(Math.abs(dx)/36,0,1),1);
    shape('M-12 -8 L12 -8 Q14 1 28 4 L16 14 L-13 12Z',skin,0);
    shape('M-13 0 Q1 12 23 4 Q45 3 44 14 Q44 21 29 21 H-9 Q-19 20 -13 0Z','#352d35');
    shape('M24 8 Q36 6 39 13 L22 12Z','#645566',0);
    ctx.restore();
  }

  // Draw in the head sprite's coordinates, with the original fringe, ear and jaw.
  function expression(side,t) {
    const face='#ffdab3';
    shape('M151 147 L218 89 Q234 123 280 161 L284 187 L279 206 Q246 255 204 265 Q185 270 166 232 Q154 207 155 189Z',face,0);
    const shift=15*(1-side);
    const blink=1-Math.pow(Math.max(0,Math.cos(t*1.86+Math.sin(t*.84)+1.2)),150);
    for(const [x,r] of [[172+shift,21+4*(1-side)],[232+shift,28]]) {
      if(blink<.24) {
        shape(`M${x-r} 171 Q${x} 160 ${x+r} 171`,null,6);
        continue;
      }
      ctx.save();ctx.translate(x,169);
      ctx.scale(1,blink*.88);
      oval(0,0,r+4,32,ink);
      oval(0,0,r-3,25,'#fffdf9');
      const gaze=2-side*8;
      oval(gaze,0,9,10,ink);
      oval(gaze-3,-4,2,2,'white');
      ctx.restore();
    }
    ctx.save();ctx.translate(shift,0);
    shape('M153 141 Q166 134 181 137 M213 137 Q230 128 246 135',null,5);
    shape('M190 198 Q181 206 198 206',null,5);
    shape('M182 226 Q201 235 223 219',null,5);
    ctx.restore();
  }
  function hair(swing,lift) {
    const shade=gradient(-100,95,['#382e33','#211b20','#141016']);
    shape(`M-52 -78 Q-24 -145 44 -101 C75 -52 ${53+swing} 24 ${96+swing} ${96-lift}
      Q${65+swing} ${80-lift} 62 47 Q${69+swing} 92 ${52+swing} ${120-lift}
      Q${49+swing} 76 25 43 L-29 46 Q${-49+swing} 75 ${-58+swing} ${114-lift}
      Q${-72+swing} 79 -58 19 Q${-65+swing} 64 ${-86+swing} ${86-lift}
      C${-60+swing} 19 -66 -26 -52 -78Z`,shade,4);
    for(const sign of [-1,1]) {
      ctx.save();ctx.scale(sign,1);
      const tail=swing*sign;
      shape(`M49 -83 C65 -42 ${56+tail} 12 ${89+tail} ${80-lift}
        C${51+tail} 27 52 -17 49 -83Z`,'#483a41',1.8);
      shape(`M53 -53 Q${50+tail} 35 ${62+tail} ${85-lift}
        Q${41+tail} 22 53 -53Z`,'#0e0b0e',0);
      shape(`M56 -62 C64 -8 ${91+tail} 7 ${90+tail} ${56-lift}
        Q${88+tail} 25 65 -7Z`,'#241e24',2);
      ctx.restore();
    }
  }
  // Shoulder width alone cannot distinguish facing the camera from facing away.
  // Each spin passes through a back view between two profile frames.
  function rotation(p,time) {
    const offset=p[0][0]-(p[1][0]+p[2][0])/2;
    const width=Math.abs(p[1][0]-p[2][0]);
    const side=clamp((104-width)/65,0,1);
    for(const [start,center,end,direction=1] of spins) {
      if(time<start || time>end) continue;
      const phase=(time-center)/(time<center?center-start:end-center)*Math.PI/2;
      return {yaw:-direction*Math.sin(phase),back:Math.cos(phase),twist:direction*Math.sin(phase*2)};
    }
    // Use the stable facing channel until a turn is clearly visible.
    const facing=Math.abs(offset)>24?Math.sign(offset):p[0][1];
    return {yaw:facing*side,back:0,twist:0};
  }

  function profileHead(side,t) {
    // Local profile looks left. Move the cheek and ear as the head turns.
    shape('M-16 -57 Q-9 -32 -24 -8 Q-12 18 19 -6 Q9 -26 18 -59Z',skin,4);
    shape('M-52 -88 Q-55 -69 -53 -58 L-63 -48 L-53 -45 Q-50 -19 -34 -19 Q-3 -21 19 -55 L28 -101 L-8 -126Z',skin,4);
    shape('M-66 -80 Q-53 -145 0 -141 Q64 -139 60 -49 Q49 -8 75 29 Q36 10 23 -26 L17 -12 Q2 -43 4 -78 Q-19 -95 -28 -115 Q-50 -99 -66 -80Z',gradient(-145,-26,['#42383c','#18151b']),4);
    shape('M-59 -95 Q-39 -126 -11 -131 Q-40 -118 -59 -95 M-13 -121 Q4 -98 21 -94 Q-4 -99 -13 -121 M16 -125 Q51 -108 51 -60 Q42 -101 16 -125',ink,0);
    ctx.save();ctx.translate(12-9*side,-57);
    sprite('M281 189 Q292 148 320 157 Q348 172 317 204 Q300 223 280 209Z',306,185,.49);
    ctx.restore();
    const blink=1-Math.pow(Math.max(0,Math.cos(t*1.86+Math.sin(t*.84)+1.2)),150);
    const eye=-28-9*side;
    oval(eye,-69,16,Math.max(2,16*blink),ink);
    if(blink>.23) {
      oval(eye,-69,12,12*blink,'#fffdf9');
      oval(eye-6,-69,5,6*blink,ink);
    }
    shape('M-49 -86 Q-39 -93 -28 -88 M-50 -36 Q-41 -33 -33 -40',null,3);
  }

  function dancer(p,lag,t) {
    const [sx,sy]=mid(p[1],p[2]), [x,y]=mid(p[7],p[8]);
    const {yaw,back,twist}=rotation(p,t+offset);
    const turn=Math.abs(yaw)>.42?Math.sign(yaw):p[0][1], tilt=clamp((sx-x)/200,-.38,.38);
    const [lx,ly]=mid(lag[1],lag[2]);
    const drift=clamp((lx-sx)*.82+26*twist,-54,54);
    const angle=clamp(tilt*.35+p[19][1]*.008,-.46,.46);
    const profile=Math.abs(yaw);
    const left=Math.min(p[9][0],p[10][0]), right=Math.max(p[9][0],p[10][0]);
    // Let the planted foot anchor the skirt while the other knee lifts one side.
    const high=p[11][1]<p[12][1]?11:12;
    const rise=Math.min(155,Math.abs(p[11][1]-p[12][1]));
    const kick=clamp((p[high][0]+p[high-2][0]-2*x)/95,-1,1);
    const hem=Math.min(511,y+229,Math.max(p[11][1],p[12][1])-28);
    const sweep=drift*.48+(lag[7][0]+lag[8][0]-2*x)*.15;
    const width=1-.24*profile;
    const a=x+Math.min(-85+sweep,(left-x-34)/width,(Math.min(p[11][0],p[12][0])-x)*.93-14);
    const b=x+Math.max(85+sweep,(right-x+34)/width,(Math.max(p[11][0],p[12][0])-x)*.93+14);
    const knee=p[high-2];
    const raised=clamp((y+85-knee[1])/75,0,1);
    const liftLeft=raised*clamp((x-knee[0])/60,0,1);
    const liftRight=raised*clamp((knee[0]-x)/60,0,1);
    // When both feet leave the floor, let the hem fan out over both thighs.
    const split=routine.leaps ? clamp((538-Math.max(p[11][1],p[12][1])-32)/65,0,1)
      *clamp((Math.abs(p[11][0]-p[12][0])-150)/110,0,1) : 0;
    const flare=Math.max(y+70,p[high][1]-22);
    const drape=edge=>edge+(flare-edge)*split;
    // Lift the exit point for outward kicks so the shoe clears the fabric.
    const start=x+(a-x)*width, end=x+(b-x)*width;
    function exitHeight(edge,side,height) {
      for(const [u,v] of [p[11],p[12]]) {
        const reach=clamp((side*(u-edge)+34)/32,0,1);
        height-=Math.max(0,height-v+24)*reach;
      }
      return height;
    }
    const lo=exitHeight(start,-1,drape((hem-rise*(.55-.48*kick))*(1-liftLeft)+(knee[1]+32)*liftLeft));
    const hi=exitHeight(end,1,drape((hem-rise*(.55+.48*kick))*(1-liftRight)+(knee[1]+32)*liftRight));
    const belly=(hem+25-rise*.49)*(1-split)+(Math.max(lo,hi)+46)*split;
    // Let the fabric spread at thigh height when the knees move outwards.
    function sideControl(side,edge,lift) {
      const spread=clamp((side*(edge-x)-94)/68,0,1);
      const reach=80+(Math.abs(edge-x)-80)*spread*.52;
      return [x+side*reach,y+60-129*lift-spread*(24+28*split)];
    }
    const [ax,ay]=sideControl(-1,a,liftLeft);
    const [bx,by]=sideControl(1,b,liftRight);
    // Clip to the actual curved hem in stage coordinates, including profile scaling.
    oval(x,557,108,10,'#150e2c70');
    const order=p[11][1]>p[12][1] ? [0,1] : [1,0];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(start-800,lo-1600);
    ctx.lineTo(start,lo-32);
    ctx.lineTo(start,lo);
    ctx.quadraticCurveTo((start+end)/2,belly,end,hi);
    ctx.lineTo(end,hi-32);
    ctx.lineTo(end+800,hi-1600);
    ctx.lineTo(end+800,900);
    ctx.lineTo(start-800,900);
    ctx.closePath();
    ctx.clip();
    for(const i of order) {
      const [u,v]=p[11+i];
      oval(u,558,34,4,'rgba(24,12,30,'+clamp(.65-(538-v)/90,0,.65)+')');
      leg(p[7+i],p[9+i],p[11+i],p[13+i],p[17+i],i?-1:1);
    }
    ctx.restore();
    const far=yaw>0?0:1;
    function sleeve(i) {
      const shoulder=[p[1+i][0]+(i===far?1:-1)*yaw*6,p[1+i][1]];
      arm(shoulder,p[3+i],p[5+i],p[15+i],p.pointing===i);
    }
    const behind=i=>back>.65 || (profile>.38 && i===far);
    for(const i of [0,1]) if(behind(i)) sleeve(i);
    const swing=drift+angle*85;
    const lift=clamp(sy-ly+Math.abs(drift)*.3,-8,24);
    ctx.save();ctx.translate(sx,sy+3);ctx.rotate(angle);
    hair(swing,lift);
    ctx.restore();
    ctx.save();ctx.translate(x,0);ctx.scale(width,1);ctx.translate(-x,0);
    const suit=gradient(sy,hem,['#332d36','#50434a','#392f3d']);
    shape(`M${sx-52} ${sy+5} Q${sx} ${sy-33} ${sx+52} ${sy+5}
      C${sx+72} ${sy+60} ${x+24} ${y-75} ${x+51} ${y-59*liftRight}
      C${bx} ${by} ${b} ${hi-48-25*liftRight} ${b} ${hi}
      Q${(a+b)/2} ${belly} ${a} ${lo}
      C${a} ${lo-48-25*liftLeft} ${ax} ${ay} ${x-51} ${y-59*liftLeft}
      C${x-24} ${y-75} ${sx-72} ${sy+60} ${sx-52} ${sy+5}Z`,suit,4);
    ctx.fillStyle=suit;
    ctx.beginPath();ctx.ellipse(x,y-48,38,47,0,0,Math.PI*2);ctx.fill();
    for(const k of [-.72,-.34,.42,.76]) {
      const u=(a+b)/2+k*(b-a)/2;
      const end=(lo+hi)/2+k*(hi-lo)/2-8;
      if(end<y+90)continue;
      shape(`M${x+k*45} ${y-18} Q${x+k*55} ${y+65} ${u} ${end} Q${x+k*72} ${y+81} ${x+k*45} ${y-18}`,ink,0);
    }
    ctx.restore();
    for(const i of [0,1]) if(!behind(i)) sleeve(i);
    ctx.save();ctx.translate(sx,sy+3);ctx.rotate(angle);
    if(back>.44) {
      hair(swing,lift);
      shape(`M-62 -51 Q-69 -136 -6 -143 Q62 -148 63 -66
        Q64 5 ${73+swing} ${79-lift} Q${35+swing} 51 ${28+swing} 31
        L${38+swing} ${96-lift} Q${-17+swing} 82 ${-49+swing} ${99-lift}
        Q-64 45 -62 -51Z`,gradient(-143,80,['#453b40','#251e25','#151117']),4);
      for(const k of [-1,-.55,.55,1])
        shape(`M${k*24} -122 Q${k*60} -79 ${k*53+swing} 50 Q${k*46} -72 ${k*24} -122`,ink,0);
      ctx.restore();
      return;
    }
    ctx.scale(-turn,1);
    const gaze=(p[0][0]-sx)*turn;
    if(profile>.56 && (gaze>38 || back>0)) {
      profileHead(profile,t);
      ctx.restore();
      return;
    }
    sprite('M94 174 Q131 93 193 48 Q264 14 330 76 Q354 112 358 172 L337 214 L293 222 Q269 258 300 283 Q244 350 214 307 L220 270 L181 278 L143 216 L143 170 L110 201 L120 154Z',252,300,.56);
    ctx.scale(.56,.56);
    ctx.translate(-252,-300);
    expression(clamp((gaze-12)/32,0,1),t);
    ctx.restore();
  }
  function skeleton(p) {
    for(const ids of [[1,2,8,7,1],[1,3,5,15],[2,4,6,16],[7,9,11,17,13],[8,10,12,18,14]])
      stroke(ids.map(i=>p[i]),'#80ffff',5);
    const [x,y]=mid(p[1],p[2]);
    stroke([[x,y],[p[0][0],y-52]],'#80ffff',5);
    oval(p[0][0],y-52,16,16,'#80ffff');
    for(const [u,v] of p.slice(1,19)) oval(u,v,6,6,'#fff5b9');
  }

  // Analyse the local track once. Index by media time so seeking, muting and
  // playback rate do not change the choreography of the lights.
  let accents;
  async function readAccents(track) {
    const offline=new OfflineAudioContext(1,1,8000);
    const buffer=await offline.decodeAudioData(await track.arrayBuffer());
    const samples=buffer.getChannelData(0);
    const bins=new Float32Array(Math.ceil(samples.length/80)*2);
    let low=0,bass=0,prev=0;
    for(let i=0;i<samples.length;i++) {
      const j=2*Math.floor(i/80), x=samples[i];
      low+=.10*(x-low);
      bass+=.10*(low-bass);
      bins[j]+=bass*bass/80;
      bins[j+1]+=(x-prev)**2/80;
      prev=x;
    }
    for(let i=bins.length-1;i>=0;i--)
      bins[i]=Math.max(0,Math.sqrt(bins[i])-Math.sqrt(bins[i-8]||0));
    for(let i=2;i<bins.length;i++)
      bins[i]=Math.max(bins[i-2]*.94,Math.min(1,bins[i]*(i%2?7:3.6)));
    accents=bins;
  }

  function mirrorBall(angle,pulse) {
    ctx.save();ctx.translate(611,97);
    const radius=44;
    oval(0,0,45,45,ink);
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.clip();
    ctx.rotate(-.08);
    const step=Math.PI/14;
    const point=(lat,lon)=>[radius*Math.cos(lat)*Math.sin(lon),radius*Math.sin(lat)];
    for(let y=-7;y<7;y++) {
      const lat=y*step;
      for(let x=-8;x<7;x++) {
        const lon=x*step+angle%step;
        const left=Math.max(-Math.PI/2,lon),right=Math.min(Math.PI/2,lon+step);
        if(left>=right) continue;
        const id=x-Math.floor(angle/step);
        const shine=Math.sin(id*43+y*17)*.5+.5;
        const glare=Math.exp(-((lon+.52)**2+(lat+.31)**2)*6);
        const light=35+shine*24+glare*46+Math.sin(lat*3)*11+12*pulse*shine;
        const hue=lon<-.18 || y>2?333:222;
        ctx.beginPath();
        for(const [a,b] of [[lat,left],[lat,right],[lat+step,right],[lat+step,left]])
          ctx.lineTo(...point(a,b));
        ctx.closePath();
        ctx.fillStyle=`hsl(${hue} ${24+glare*54}% ${light}%)`;ctx.fill();
        ctx.lineWidth=.85;ctx.strokeStyle='#211327';ctx.stroke();
      }
    }
    ctx.restore();
  }

  function spot(x,y,w,h,color) {
    ctx.save();
    ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1.35);
    g.addColorStop(0,color);g.addColorStop(.52,color+'e0');
    g.addColorStop(1,color+'00');
    oval(0,0,1.35,1.35,g);
    ctx.restore();
  }

  function disco(time) {
    const beat=(time-downbeat)*bpm/60;
    const index=Math.max(0,Math.floor(time*100)*2);
    const bass=accents?.[index]??Math.exp(-5*(beat-Math.floor(beat)));
    const treble=accents?.[index+1]??bass*.6;
    const angle=(beat+64)*Math.PI/16+.028*Math.sin(2*Math.PI*beat);
    const fade=clamp((fadeAt-time)/2,0,1);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    for(let i=0;i<12;i++) {
      const a=angle+i*Math.PI/6;
      const pink=i%3!==0;
      const pulse=pink?bass:treble;
      const color=pink?'#ff3889':'#489aff';
      ctx.globalAlpha=(.28+.47*pulse)*fade;
      for(let ring=0;ring<3;ring++) {
        const r=115+ring*74+12*pulse;
        const x=611+r*Math.cos(a+.13*ring), y=49+.35*r*Math.sin(a+.13*ring);
        spot(x,y,9+ring*4,3+ring,color);
      }
      const x=490+455*Math.sin(a), y=245+99*Math.cos(a*2+.6);
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y-97,x-611));
      spot(0,0,16+pulse*7,6+pulse*3,color);
      ctx.restore();
      const fx=475+441*Math.cos(a+.32),fy=460+65*Math.sin(a+.32);
      ctx.save();ctx.translate(fx,fy);ctx.scale(1,.38);
      const glow=ctx.createRadialGradient(0,0,0,0,0,54);
      glow.addColorStop(0,color);glow.addColorStop(1,'#00000000');
      oval(0,0,54,54,glow);
      spot(0,0,13+7*pulse,9,color);
      ctx.restore();
    }
    ctx.restore();
    mirrorBall(angle,bass*fade);
    ctx.save();ctx.globalCompositeOperation='screen';
    const power=(.38+.62*Math.max(bass,treble))*fade;
    for(let i=0;i<5;i++) {
      const lon=angle+i*2*Math.PI/5;
      if(Math.cos(lon)<=0) continue;
      const x=611+37*Math.sin(lon),y=97+22*Math.sin(4*i+1);
      ctx.globalAlpha=power*Math.cos(lon);
      oval(x,y,1,7+8*treble,'#fff9f9');
      oval(x,y,7+8*treble,1,'#fff9f9');
    }
    const glint=ctx.createRadialGradient(590,81,1,590,81,50);
    glint.addColorStop(0,'#fff7ef');glint.addColorStop(.24,'#ff639baf');glint.addColorStop(1,'#ff347000');
    ctx.globalAlpha=power;oval(590,81,50,50,glint);
    oval(590,81,1.3,17*power,'white');oval(590,81,17*power,1.3,'white');
    ctx.restore();
  }

  const bytes=Uint8Array.from(atob(routine.motion ?? motion),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  const frames=new Int16Array(await new Response(stream).arrayBuffer());
  // Nose + facing, paired joints through toes, hands, heels, depth + head roll.
  const stride=40, last=frames.length/stride-1;
  for(let i=stride;i<frames.length;i++) frames[i]+=frames[i-stride];
  // Eight counts in place of the stocking adjustment. Keep the recorded
  // camera distance and blend back after both feet have landed.
  function discoBreak(p,time) {
    const beat=(time-130.46)*121/60;
    if(beat<=0 || beat>=8.25)return p;
    const mix=ease(beat/.82)*ease((8.25-beat)/.8);
    const sway=Math.cos(Math.PI*(beat-1)/2);
    const bounce=Math.sin(Math.PI*beat)**2;
    const x=-41+19*sway, y=276+15*bounce;
    const chest=x-30*sway, shoulder=y-149;
    const q=[[chest+9,1]];
    for(let i=0;i<2;i++) {
      const s=i?-1:1;
      const reach=ease(.5+.5*s*sway);
      const ax=chest+s*51, ay=shoulder-10*s*sway;
      q[1+i]=[ax,ay];
      // Sweep each upper arm outwards, then extend the forearm on the beat.
      const upper=1.02-1.82*reach;
      const lower=2.46-3.31*reach;
      const ex=ax+s*79*Math.cos(upper), ey=ay+79*Math.sin(upper);
      const wx=ex+s*78*Math.cos(lower), wy=ey+78*Math.sin(lower);
      q[3+i]=[ex,ey]; q[5+i]=[wx,wy];
      q[15+i]=[wx+s*28*Math.cos(lower),wy+28*Math.sin(lower)];
      const foot=-41+s*44, heel=11*bounce*(1-s*sway);
      q[7+i]=[x+s*29,y];
      q[9+i]=[(foot+x+s*29)/2+s*(8+13*bounce),406+5*bounce];
      q[11+i]=[foot,538-heel];
      q[13+i]=[foot+s*34,558];
      q[17+i]=[foot-s*6,551-heel];
    }
    q[19]=[p[19][0],-10*sway];
    const result=p.map(([x,y],i)=>[x+(q[i][0]-x)*mix,y+(q[i][1]-y)*mix]);
    if(mix>.65 && Math.abs(sway)>.5)result.pointing=sway>0?0:1;
    if(beat<.82) {
      const step=22*Math.sin(Math.PI*beat/.82)**2;
      for(const joint of [11,13,17])result[joint][1]-=step;
      result[9][1]-=step*.65;
    }
    return result;
  }
  function pose(t) {
    const f=clamp(t*fps,0,last), i=Math.min(Math.floor(f),last-1);
    function value(k) {
      const j=i*stride+k;
      return frames[j]+(frames[j+stride]-frames[j])*(f-i);
    }
    const p=Array.from({length:stride/2},(_,j)=>[value(2*j),j?value(2*j+1):frames[i*stride+1]]);
    return routine.raw ? p : discoBreak(p,t+offset);
  }
  await Promise.all([sheet.decode(),room.decode()]);
  ctx.scale(canvas.width/960,canvas.height/540);ctx.lineJoin='round';ctx.lineCap='round';
  const bg=stage();
  function drawStage(){
    ctx.drawImage(bg,0,0,960,540);
    if(routine.props){
      ctx.save();ctx.scale(960/1672,540/941);
      routine.props(ctx,room,performance.now());
      ctx.restore();
    }
  }
  const finish=routine.finish ?? 182.73-12, silence=finish+2.9;
  const finalPose=pose(finish);
  // Start at the exact floor contact and scale of the final recorded pose.
  function placement(p) {
    const height=465+2.4*p[19][0];
    return {scale:clamp(.56*height/435,.37,.67),floor:clamp(465+(height-435)*.29,410,510)};
  }
  const origin=placement(finalPose);
  const pivot=(finalPose[11][0]+finalPose[12][0])/2;
  const startX=472+pivot*origin.scale;
  const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x,0,1));

  // Six alternating footfalls. Plant each shoe in room coordinates until
  // its next swing, even as the character changes scale on the way back.
  function walk(seconds) {
    const settle=ease((seconds-.25)/.47);
    const step=clamp((seconds-.64)/.286,0,6);
    const progress=(step-.5*Math.sin(Math.PI*step/3))/6;
    const scale=origin.scale+(.443-origin.scale)*progress;
    const stride=(721-startX)/5, travel=5*stride*progress;
    const catchToy=ease((seconds-2.27)/.48);
    const bob=6*Math.sin(Math.PI*step)**2;
    const swing=Math.cos(Math.PI*step)*Math.min(1,step,6-step);
    const q=[[52-46*catchToy,1]];
    for(let i=0;i<2;i++) {
      const s=i?-1:1;
      const phase=Math.floor((step+i)/2)*2-i;
      const swingTime=clamp(step-phase,0,1);
      const mark=n=>clamp(n,0,5)*stride;
      const start=mark(phase-1), end=mark(phase+1);
      const foot=(start+(end-start)*ease(swingTime)-travel)/scale+s*12;
      const lift=38*Math.sin(Math.PI*swingTime);
      const armSwing=s*swing;
      q[1+i]=[s*(19+30*catchToy)+6,137-bob];
      q[3+i]=[s*29+armSwing*30,217-bob];
      q[5+i]=[s*22+armSwing*58+23,293-bob];
      q[15+i]=[q[5+i][0]+9,321-bob];
      q[7+i]=[s*12,282-bob];
      q[9+i]=[foot*.48+lift*.8,410-(lift+bob)*.5];
      q[11+i]=[foot,538-lift];
      q[13+i]=[foot+37,558-lift];
      q[17+i]=[foot-8,551-lift];
    }
    q[19]=[-7,3*swing];
    const p=finalPose.map(([x,y],i)=>[(x-pivot)*(1-settle)+q[i][0]*settle,y+(q[i][1]-y)*settle]);
    // Lower the raised hand in an arc, then reach out to catch Telany.
    p[5][0]+=65*Math.sin(Math.PI*settle);
    p[6][0]-=54*Math.sin(Math.PI*settle);
    const reach=80*Math.sin(Math.PI*catchToy);
    p[4][0]+=reach*.35-43*catchToy;
    p[4][1]+=20*catchToy;
    p[6]=[p[6][0]+reach,p[6][1]-52*catchToy-reach*.42];
    p[16]=[p[16][0]+reach+18*catchToy,p[16][1]-84*catchToy-reach*.42];
    p[0][1]=settle<.5?finalPose[0][1]:1;
    return {p,scale,travel,progress};
  }
  function returnToRadio(seconds,show=false) {
    const {p,scale,travel,progress}=walk(seconds);
    drawStage();
    ctx.save();ctx.globalAlpha=1-ease(seconds/1.3);
    disco(finish+offset+seconds);
    ctx.restore();
    ctx.save();ctx.translate(startX+travel,origin.floor+(484-origin.floor)*progress);
    ctx.scale(scale,scale);ctx.translate(0,-558);
    dancer(p,walk(seconds-.12).p,finish);
    if(show)skeleton(p);
    ctx.restore();
    const hop=clamp((seconds-2.23)/.54,0,1);
    seatedTelany(finish+seconds,hop);
    if(hop>.69) {
      ctx.save();ctx.translate(startX+travel,origin.floor+(484-origin.floor)*progress);
      ctx.scale(scale,scale);ctx.translate(0,-558);
      arm(p[2],p[4],p[6],p[16]);
      ctx.restore();
    }
  }
  function draw(t,show=false) {
    drawStage();
    seatedTelany(t);
    disco(t+offset);
    const p=pose(t);
    // Recover the smoothed shoulder-to-floor height measured in the 720p source.
    // Move the floor contact point with perspective, keeping jumps relative to it.
    const {scale,floor}=placement(p);
    ctx.save(); ctx.translate(472,floor); ctx.scale(scale,scale); ctx.translate(0,-558);
    dancer(p,pose(t-.12),t);
    if(show) skeleton(p);
    ctx.restore();
  }
  return {draw,returnToRadio,readAccents,duration:last/fps,finish,silence};
}
