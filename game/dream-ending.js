const dreamCredits=58;
// Seconds from the first close-up. Leave room for Hank to answer.
const dreamDialogue=[
  [1,3.2,'Tanya','Hank?'],
  [3.8,5.8,'Hank','Hm?'],
  [6,10.6,'Tanya','Darf ich eigentlich irgendwann mal mit dir abhängen?'],
  [12.4,15.8,'Hank','Du kannst mich jederzeit besuchen.'],
  [16,19.8,'Tanya','Auch wenn’s mir richtig beschissen geht?'],
  [20,22.6,'Hank','Gerade dann.'],
  [23,26,'Hank','Aber weißt du, Tanya …'],
  [26.2,30.8,'Hank','Du hattest schon immer eine andere Möglichkeit.']
];

function drawDreamEnding(t,glow,paused=false) {
  function ease(start,end,time=t) {
    const f=clamp((time-start)/(end-start),0,1);
    return f*f*(3-2*f);
  }
  function seedAt(time) {
    const close=ease(21,31,time),lift=ease(30,33,time),land=ease(45,49,time);
    const wind=lift*(1-land);
    return {
      x:960-124*close+wind*172*Math.sin((time-30)*1.03)+34*land,
      y:430+85*close-78*(1+.65*close)+wind*(18+92*Math.cos((time-30)*1.4))+209*land,
      lift,land,wind
    };
  }
  function glint(x,y,r,color) {
    glow(x,y,r*3,.64,color);
    oval(x,y,r*.33,r*.33,'#fffbea',0,false);
    if(r>4) {
      oval(x,y,r*.12,r*1.35,'#fffbea',.13,false);
      oval(x,y,r,r*.12,'#fffbea',.13,false);
    }
  }
  // Sample past positions, so pausing or replaying never changes the trail.
  function stardust() {
    if(t<=30 || t>=50.6)return;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const tick=Math.floor(t*60);
    for(let i=tick-95;i<=tick;i++) {
      const born=i/60;
      if(born<=30 || born>=49)continue;
      const {x,y,wind}=seedAt(born);
      const age=t-born,phase=i*2.4;
      const fade=1-age/1.6;
      const spread=6+age*29;
      const px=x+spread*Math.cos(phase)+age*12*Math.sin(phase*3);
      const py=y+spread*Math.sin(phase)+age*age*21;
      const pulse=.5+.5*Math.sin(phase+t*9);
      ctx.globalAlpha=wind*fade*(.25+.55*pulse)*ease(0,.22,age);
      glint(px,py,(i%7===0?10:4)*(.55+.45*pulse),i%4?'#ffb541':'#77eaff');
    }
    ctx.restore();
  }
  function layer(name,alpha,scale=1,x=0,y=0) {
    const art=picture(name);
    if(!art.naturalWidth || !alpha)return;
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.drawImage(art,x,y,1672*scale,941*scale);
    ctx.restore();
  }
  function text(line,y,font,color='#fffaed') {
    ctx.fillStyle=color;
    ctx.font=font;
    ctx.fillText(line,836,y);
  }
  function tuft(n,r) {
    ctx.beginPath();
    for(let i=-n;i<=n;i++) {
      const a=i*1.36/n,len=r*(1+.1*Math.sin(i*18));
      ctx.moveTo(0,0);
      ctx.quadraticCurveTo(len*.42*Math.sin(a),-len*.36,len*Math.sin(a),-len*Math.cos(a));
    }
    ctx.stroke();
  }
  ctx.save();
  ctx.textAlign='center';
  ctx.fillStyle='#02050c';
  ctx.fillRect(0,0,1672,941);
  const close=ease(21,31),zoom=1+close*.65;
  const cx=960-124*close,cy=430+85*close;
  if(t<33) {
    ctx.save();
    ctx.translate(cx,cy);
    ctx.scale(zoom,zoom);
    ctx.translate(-960,-430);
    layer('dream-vale-5',1);
    ctx.fillStyle='#15133266';
    ctx.fillRect(0,0,1672,941);
    const root=picture('dream-root'),spirit=picture('dream-spirit');
    if(root.naturalWidth)ctx.drawImage(root,-200,250,2100,980);
    glow(640,482,320,.29);
    if(spirit.naturalWidth)ctx.drawImage(spirit,0,0,512,512,310,241,589,589);
    ctx.strokeStyle='#c1ce81';ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(922,700);ctx.quadraticCurveTo(1002,562,960,430);ctx.stroke();
    ctx.translate(960,430);
    glow(0,0,170,.56,'#ffb64f');
    ctx.rotate(.032*Math.sin(t*1.5));
    ctx.lineWidth=1.1;
    for(let i=1;i<=88;i++) {
      ctx.save();
      ctx.rotate(i*2.4);
      const r=48+32*Math.sin(i*2.1);
      ctx.strokeStyle='#fff9db91';
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r);ctx.stroke();
      ctx.translate(0,-r);
      ctx.strokeStyle='#fffef1ce';
      tuft(5,14);
      ctx.restore();
    }
    ctx.restore();
  }
  // The same seed stays in frame while the landscape travels back to the lake.
  const drift=ease(30,37),falls=ease(35,40),hollow=ease(39,44);
  if(t>=31 && t<46) {
    layer('dream-vale-4',ease(31,33),1.26,-432+430*drift,-114);
    layer('dream-falls',ease(35,37),1.3,-500+498*falls,-235+225*falls);
    const scale=1+3.6*hollow;
    layer('dream',ease(39,41),scale,0,(405-410*scale)*hollow);
  }
  if(t>=43 && t<54)layer('dream-hand',ease(43,46));
  if(t<54) {
    const {x,y,lift,land,wind}=seedAt(t);
    for(let i=0;i<55;i++) {
      const px=(i*313+t*19)%1672,py=941-(i*137+t*24)%941;
      const light=.5+.46*Math.sin(i+t*2);
      glow(px,py,12,light*.55,'#ffba51');
      oval(px,py,light*2,light*2,'#fff5ba',0,false);
    }
    stardust();
    glow(x,y,135,.23+.1*lift,'#ffb946');
    glow(870,675,146,land*.42,'#ffbe53');
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(wind*.52*Math.sin(t*2));
    const size=.41+lift*.87;
    ctx.scale(size,size);
    const art=picture('dream-canopy');
    if(art.naturalWidth) {
      // The golden hub is the pivot. Keep the stalk tip fixed on the palm.
      ctx.globalAlpha=.78;
      ctx.drawImage(art,0,0,1536,704,-85,-85,174,85);
      ctx.globalAlpha=1;
      ctx.drawImage(art,0,704,1536,320,-85,0,174,78);
      for(let i=0;i<13;i++) {
        const a=i/6-1;
        const flash=Math.max(0,Math.sin(t*4.6+i*7.9))**6;
        if(flash>.04)glint(a*79,-80+49*a*a,flash*wind*7+.1,'#ffcf6a');
      }
      glint(0,0,5+wind*3,'#ffbd50');
    } else {
      ctx.strokeStyle='#fffce7';ctx.lineWidth=1.25;
      tuft(32,54);
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,77);ctx.stroke();
    }
    ctx.restore();
    const shade=ctx.createLinearGradient(0,560,0,941);
    shade.addColorStop(0,'#03061a00');shade.addColorStop(1,'#03061afa');
    ctx.fillStyle=shade;ctx.globalAlpha=1-ease(30,32);
    ctx.fillRect(0,560,1672,381);
    for(const [a,b,name,line] of dreamDialogue) if(t>=a && t<b) {
      ctx.globalAlpha=ease(a,a+.36)*(1-ease(b-.36,b));
      text(name,770,'32px Georgia',name==='Hank'?'#ffcf80':'#90faff');
      text('„'+line+'“',841,'italic 46px Georgia');
    }
    ctx.globalAlpha=1;
  }
  if(t>=49) {
    const dawn=ease(50,54);
    layer('dream-dawn',dawn);
    if(t<54) {
      const light=ease(49,51.5)*(1-ease(51.5,54));
      glow(870+293*dawn,680-171*dawn,180+940*light,light*.86,'#ffb762');
    }
    if(dawn) {
      ctx.save();
      ctx.globalAlpha=dawn;
      glow(1163,509,120,.27+.09*Math.sin(t*1.25),'#ffbc5a');
      glow(1430,534,80,.22+.1*Math.sin(t*1.25-1),'#ffa032');
      // Small flowers on the near bank bend in the breeze.
      for(let i=0;i<18;i++) {
        const x=1035+i*13,y=626+8*Math.sin(i*2.7);
        const sway=6*Math.sin(1.3*t+i*.34),h=11+14*Math.sin(i*17)**2;
        ctx.lineWidth=1.4;ctx.strokeStyle='#c9d574aa';
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x,y-h*.6,x+sway,y-h);ctx.stroke();
        oval(x+sway,y-h,2.4,4,i%3?'#ffe9a4':'#e5ccff',sway*.13,false);
      }
      for(let i=0;i<42;i++) {
        const x=i*347%1660+34*Math.sin(i+t*.45),y=621-i*103%415+23*Math.sin(t*.62+i*2);
        if(x<750 && y<515)continue;
        const a=.43+.42*Math.cos(t*1.7+i*2.7);
        glow(x,y,15,a*.65,'#ffac34');
        glow(x,y,4,a,'#fff59e');
        if(y>500 && x<750)glow(x,1260-y,8,a*.32,'#ffb239');
      }
      for(let i=0;i<48;i++) {
        const x=1165+42*Math.sin(i*21+t*.76),y=732+i*4;
        ctx.globalAlpha=dawn*(.24+.21*Math.sin(i+t*2));
        oval(x,y,21+17*Math.sin(i+t*2),1.25,'#ffe1a3',0,false);
      }
      // A new seed catches the wind every fourteen seconds.
      const f=((t-49)%14)/14;
      ctx.globalAlpha=dawn*Math.sin(Math.PI*f);
      ctx.translate(1163-440*f+25*Math.sin(f*13),505-342*f+32*Math.sin(f*10));
      ctx.rotate(-.43+.4*Math.sin(t*1.5));
      glow(0,0,26,.42,'#ffe1a3');
      ctx.strokeStyle='#fff5cf';ctx.lineWidth=1;
      tuft(10,15);
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,20);ctx.stroke();
      oval(0,21,1.5,4,'#ffce83',0,false);
      ctx.restore();
    }
    ctx.textAlign='left';
    ctx.shadowColor='#001424';ctx.shadowBlur=16;
    ctx.globalAlpha=ease(53,55);
    ctx.fillStyle='#ffe1a1';ctx.font='small-caps 37px Georgia';
    ctx.letterSpacing='3px';
    ctx.fillText('Seastians Traum · Ende',117,375);
    ctx.letterSpacing='0px';
    ctx.globalAlpha=ease(54,57);
    ctx.fillStyle='#fff4d8';ctx.font='italic 108px Georgia';
    ctx.fillText('Bin kurz weg.',110,504);
    ctx.globalAlpha=ease(57,dreamCredits);
    ctx.fillStyle='#ffe2a6';ctx.font='36px Georgia';
    ctx.fillText('Zurück zu Hank →',117,854);
    ctx.fillStyle='#e3ebe9';ctx.font='27px Georgia';
    ctx.fillText('R　 Noch einmal ansehen',460,854);
    ctx.textAlign='center';
  }
  if(paused) {
    ctx.globalAlpha=1;
    ctx.fillStyle='#051124eb';ctx.beginPath();ctx.roundRect(456,54,760,87,44);ctx.fill();
    text((t?'Weiter':'Finale ansehen')+'   ·   Klick oder Leertaste',110,'34px Georgia','#ffe8ac');
  }
  ctx.restore();
}
