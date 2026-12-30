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

  function enter() {
    arrival=null;
    memory=-Infinity;
  }
  function touch() {
    pointer={x:805,y:735,face:1,onArrival(now){memory=now;}};
  }
  function click(x,y) {
    if (x<350 && y>490) pointer={x:140,y:733};
    else if (Math.hypot(x-877,y-618)<110) touch();
    else pointer={x,y:clamp(y,717,754)};
    return true;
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

  // Local coordinates face right, with both feet anchored at the origin.
  function spirit(now,reach,walking) {
    const time=now/1000;
    const stride=walking ? Math.sin(time*13.66) : 0;
    const breath=Math.sin(time*2.7);
    const ink='#21436b', white='#f6ffff', mint='#89faff', blue='#409fd2';
    ctx.lineJoin=ctx.lineCap='round';
    function shape(path,fill,edge=ink,width=2) {
      const p=new Path2D(path);
      if(fill) {ctx.fillStyle=fill;ctx.fill(p);}
      if(edge) {ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(p);}
    }
    function limb(path,color,width) {
      shape(path,null,ink,width+3);
      shape(path,null,color,width);
    }
    function fade(y,end,a,b) {
      const g=ctx.createLinearGradient(0,y,0,end);
      g.addColorStop(0,a);
      g.addColorStop(1,b);
      return g;
    }
    const lift=2*breath-5*Math.abs(stride);
    function leg(side,color) {
      const step=side*stride;
      const foot=side*8+step*20;
      const rise=walking ? 10*Math.max(0,side*Math.cos(time*13.66)) : 0;
      limb('M'+(side*5)+' '+(-40+lift)+' Q'+(foot*.6+9)+' '+(-23-rise)+' '+foot+' '+(-5-rise)+' l7 1',color,8);
    }
    leg(1,'#9bdefb');
    leg(-1,white);
    ctx.translate(0,lift);
    // A silk thread with a luminous seed at its tip.
    const tip=-59+breath*8;
    shape('M-8 -45 C-53 -21 -65 -12 -80 '+tip,null,mint,3);
    glow(-80,tip,23,.85);
    oval(-80,tip,4,8,white,-.4,false);
    limb('M7 -69 Q17 -58 18 -48 l'+(-stride*14)+' 4',mint,7);
    shape('M-10 -74 Q-4 -59 -15 -41 Q0 -31 14 -42 L10 -70Z',white);
    const silk=fade(-74,-28,'#fcffff','#54d9fb');
    shape('M-8 -76 Q-22 -62 -52 -49 Q-34 -40 -18 -49 Q-25 -37 -34 -31 Q-7 -26 1 -47 L9 -36 Q23 -44 9 -74Z',silk);
    shape('M-7 -72 Q-15 -51 -32 -44',null,white,2);
    ctx.save();
    ctx.translate(-7,-69);
    ctx.rotate(-1.48*reach+.52*stride*(1-reach));
    limb('M0 0 Q-6 15 1 25 L6 30',white,8);
    oval(6,30,5,6,white,0,false);
    ctx.restore();

    ctx.translate(0,-95+breath);
    ctx.rotate(.09*stride+.13*reach);
    const leaf=fade(-67,-9,white,'#8feeff');
    shape('M3 -15 C3 -38 23 -39 30 -62 Q44 -31 19 -11Z',leaf);
    shape('M13 -18 Q30 -37 29 -48 Q33 -26 13 -18','#80bfea',null);
    // Swept curls retain Tanya’s silhouette even when she turns.
    const hair=fade(-32,35,'#cfffff','#327ac4');
    ctx.save();
    ctx.rotate(.06*breath+.12*stride);
    shape('M13 -23 C-26 -45 -36 -16 -40 0 C-47 21 -70 -3 -59 -9 C-73 -6 -68 21 -45 15 C-72 47 -28 44 -39 25 C-31 45 -14 42 -8 19Z',hair);
    shape('M-13 2 C-26 10 -25 36 -46 32 C-61 27 -44 15 -44 25 M-15 -7 C-36 -15 -29 17 -54 8',null,white,3);
    ctx.restore();
    shape('M-23 -7 C-22 -38 20 -35 26 -11 Q27 -4 32 0 Q29 18 10 23 Q-21 26 -23 -7Z',fade(-16,25,white,'#c0f6ff'));
    shape('M-17 1 C-35 -5 -54 -29 -56 -57 C-44 -46 -12 -44 -10 -15Z',leaf);
    shape('M-21 -10 Q-39 -14 -48 -42 Q-25 -31 -21 -10','#6ecae9',null);
    shape('M-15 -2 C-22 -18 -9 -39 10 -31 Q31 -33 29 -18 Q26 -9 16 -14 Q25 -18 17 -22 C4 -26 6 -9 -15 -2Z',hair);
    shape('M-10 -16 Q-4 -26 6 -26',null,white,3);
    const blink=time%4.6<.15 || reach>.93;
    for(const [x,y,w] of [[5,1,7],[24,-1,4]]) {
      if(blink) shape('M'+(x-w)+' '+y+' q'+w+' 7 '+(2*w)+' 0',null,ink,3);
      else {
        oval(x,y,w,10,'#09223f',.09,false);
        oval(x+1,y-4,w*.42,3,white,0,false);
        oval(x,y+6,w*.55,1.8,mint,0,false);
      }
    }
    oval(-5,11,5,2.4,'#ffbcca',.1,false);
    shape('M12 14 Q15 16 18 13',null,ink,1.5);
  }

  function transform(now,age,pose,walking,reach) {
    const {x,y,face}=player;
    const f=unit((age-1.1)/1.45);
    const flash=Math.sin(Math.PI*f);
    oval(x,y,35,6,'#161c4866',0,false);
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
      spirit(now,reach,walking);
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

  function draw(now,pose,walking) {
    arrival??=now;
    const age=(now-arrival)/1000;
    const t=(now-memory)/1000;
    const {x,y,face}=player;
    ctx.save();
    for(let i=0;i<70;i++) {
      const px=35+i*173%1600+22*Math.sin(now/2200+i);
      const py=700-(i*139+now/53)%600;
      const brightness=.5+.46*Math.sin(i+now/540);
      glow(px,py,12,brightness,i%3?gold:'#73efff');
      oval(px,py,2,2,'rgba(255,255,215,'+brightness+')',0,false);
    }
    for(let i=0;i<20;i++) {
      const ripple=Math.sin(now/490+i*14);
      oval(693+i*71%224,619+i*17%60,14+9*ripple,1,'#e1ffff80',0,false);
    }
    const pulse=Math.sin(now/450);
    const reach=unit(t/1.5)*unit((12-t)/2);
    transform(now,age,pose,walking,reach);
    const lx=877+(x+face*34-877)*reach;
    const ly=618+12*pulse+(y-67-618)*reach;
    glow(lx,ly,68+10*pulse-24*reach,.84-.28*reach,gold);
    oval(lx,ly,13,13,'#fffada',0,false);
    ctx.strokeStyle='#fffbc0';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.arc(lx,ly,23+5*pulse,0,2*Math.PI);
    ctx.stroke();
    drawExits();
    if (age<2.1) {
      const f=unit(age/2.1);
      const shade=ctx.createRadialGradient(615,465,0,615,465,20+1550*f);
      shade.addColorStop(0,'rgba(2,5,21,'+(1-unit(f*3))+')');
      shade.addColorStop(1,'#020515');
      ctx.globalAlpha=1-f*f;
      ctx.fillStyle=shade;
      ctx.fillRect(0,0,1672,941);
      glow(615,465,225,1-f);
    }
    if(t<12) {
      say('„Im Herbst lässt er alles fallen. Nur Hank nicht.“',t-.6,4.7);
      say('„Ich glaub, ich würd auch gern mal so gehalten werden.“',t-5.7,5.8);
    } else if(age<7) say('„So träumt also ein Baum.“',age-2.4,4.4);
    ctx.restore();
  }
  return {ready,ring,dust,cross,glow,enter,click,touch,draw,reset(){called=false;}};
})();
