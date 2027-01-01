// Zimmer 101. All joints and hit areas use the painting's native 1672 x 941 coordinates.
const roommates=(()=>{
  const shy={x:655,stand:477,box:[565,393,740,769],lines:[
    ['Tanya','Was macht ihr da?'],
    ['Shy','Wir planen unsere Flucht.'],
    ['Suka','Shibuya Power!'],
    ['Tanya','Und wozu braucht ihr den Wecker?'],
    ['Shy','Damit wir nicht verschlafen.'],
    ['Telany','Ändlich mal Prohfis!']
  ]};
  const suka={x:1020,stand:1190,box:[909,338,1100,788],lines:[
    ['Suka','Myuroshi Glitzerschein!',2100],
    ['Shy','Myuroshi Glitzerschein!',2100],
    ['Shy','Shing!',950],
    ['Suka','Shing!',850],
    ['Tanya','SHIIING!',1650,'tanya-shing'],
    ['Telany','Oh neihhn. Jetzt sind’s dreihhh.']
  ]};
  const clock={x:841,stand:746,box:[777,446,908,587],lines:[
    ['Suka','Pssst! Der ist auf heimlich gestellt.'],
    ['Telany','Hat ihm das jemahnd gesahgt?']
  ]};
  const spider={x:1140,stand:1260,box:[1116,185,1164,242],lines:[
    ['Tanya','Guck mal, Glubschi! Ein Freund von dir!',3200]
  ]};
  const ceilingPlane={x:1048,stand:916,box:[983,272,1114,333],lines:[
    ['Tanya','Der erste Fluchtversuch ging wohl ins Netz.',3200]
  ]};
  const bedPlane={x:1289,stand:1440,box:[1248,596,1333,638],lines:[
    ['Tanya','Den nehm ich mit. Für den Rückflug.',3000]
  ]};
  const targets=[shy,suka,clock,spider,ceilingPlane,bedPlane];
  const available=target=>target!==bedPlane||!inventory.has('paperPlane');
  let start,alarm,nextAlarm,talk,line,until;
  function enter(){
    start=performance.now();
    alarm=-Infinity;
    nextAlarm=start+15800;
    talk=null;
  }
  function ring(now){
    // Pause the idle cycle during the startled glance, even on repeated rings.
    start+=Math.min(1350,now-alarm);
    alarm=now;
    nextAlarm=now+25500;
    if(soundSlider.valueAsNumber) playClip('desk-bell',1.32);
  }
  function interact(target){
    return approach(target.stand,850,()=>{
      if(!available(target))return;
      if(target===bedPlane)inventory.add('paperPlane');
      player.face=player.x>target.x?-1:1;
      const now=performance.now();
      if(target===clock&&target!==talk) ring(now);
      line=talk===target&&target.lines.length>1?line+1:0;
      talk=target;
      until=0;
    },45);
  }
  function click(x,y,probe=false){
    const target=targets.find(t=>{
      const [l,top,r,b]=t.box;
      return x>=l&&x<=r&&y>=top&&y<=b&&available(t);
    });
    return target ? probe || interact(target) : false;
  }
  function use(){
    const dist=t=>Math.min(Math.abs(player.x-t.x),Math.abs(player.x-t.stand));
    const target=targets.filter(available).reduce((a,b)=>dist(a)<dist(b)?a:b);
    return dist(target)<145&&interact(target);
  }
  function dialogue(now,walking){
    if(!talk)return;
    if(walking||line>=talk.lines.length){
      if(speech.recording)stopReaction();
      talk=null;
      speech.until=0;
      return;
    }
    if(now>=until){
      if(speech.recording)stopReaction();
      if(until)line++;
      if(line>=talk.lines.length){talk=null;return;}
      const [name,text,duration=2350,recording]=talk.lines[line];
      until=now+duration;
      const x=name==='Shy'?shy.x:name==='Suka'?suka.x:player.x;
      speech={text:name+': '+text,x,y:talk===spider||talk===ceilingPlane?129:260,until,recording};
      if(recording&&voiceSlider.valueAsNumber)activeReaction=playClip(recording,1,'voice');
    }
    return talk.lines[line][0];
  }

  function paint(path,fill,stroke='#1c1219',width=2){
    const p=new Path2D(path);
    ctx.fillStyle=fill;ctx.fill(p);
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p);}
  }
  function pivot(x,y,angle,draw){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);
    draw();ctx.restore();
  }
  function legs(bg,beat){
    // Continue the folded blanket behind the shoes, keeping both knees in place.
    ctx.save();
    ctx.clip(new Path2D('M653 676 L705 665 L712 701 Q735 716 727 740 L717 747 L707 747 L700 754 L669 754 L644 735Z'));
    ctx.drawImage(bg,486,668,94,105,642,660,94,105);
    ctx.restore();
    for(const [x,y,phase] of [[694,668,2.4],[668,672,0]]){
      ctx.save();ctx.translate(x,y);ctx.rotate(-.05+.19*Math.sin(beat+phase));
      paint('M-11 -5 Q-1 0 11 -5 L8 48 L-13 48Z','#fff2dd');
      paint('M-10 -3 L-6 -2 L-9 43 L-12 43Z','#cdbcb1',null);
      paint('M-13 37 Q-4 42 8 37 Q25 40 29 62 Q26 80 -2 73 Q-22 66 -13 37Z','#30282a','#140f12',3);
      paint('M-15 57 Q2 71 28 62 Q29 77 2 74 Q-12 71 -15 57Z','#171519');
      paint('M-7 43 Q9 34 15 53 L9 55 Q5 42 -6 49Z','#615555');
      ctx.restore();
    }
  }
  function paper(x,y,angle,fold){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    paint('M-35 -13 L42 0 L-30 14 L-20 1Z','#fff2da');
    paint('M-20 1 L42 0 L-15 17Z','#ba9376');
    paint('M-20 1 L42 0 L-31 '+fold+'Z','#ffebc9');
    ctx.restore();
  }
  // The stationary plane is painted into the blanket in front of the lower book.
  const blanketPatch=new Path2D('M1250 631Q1262 620 1276 598L1330 613L1330 624Q1290 633 1268 637Z');
  function uncoverBed(bg){
    ctx.save();
    ctx.clip(blanketPatch);
    ctx.drawImage(bg,1295,630,18,14,1249,597,84,41);
    paint('M1248 628Q1265 620 1298 617Q1280 619 1248 628Z','#726f59',null);
    paint('M1267 637Q1292 623 1328 620Q1289 622 1267 637Z','#65624d',null);
    paint('M1293 599L1339 605L1338 620L1293 613Z','#aa8364','#1d1215',2);
    paint('M1293 604L1325 610M1305 609L1333 614','transparent','#72523d',1);
    ctx.restore();
  }
  function draw(now,bg,walking){
    if(inventory.has('paperPlane'))uncoverBed(bg);
    const speaker=dialogue(now,walking);
    if(!talk&&now>=nextAlarm)ring(now);
    const age=now-alarm;
    const frozen=age<1350;
    const t=(now-start+Math.max(0,1350-age))/1000;
    const flight=(t%10)-3.4;
    const roll=flight>1&&flight<2.4?Math.sin((flight-1)*Math.PI/1.4):0;
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    legs(bg,t*4);
    // Erase the resting pin with a narrow strip of wall, pivot it at Suka's fingers.
    ctx.save();
    ctx.clip(new Path2D('M882 473 Q911 473 942 507 L937 516 Q916 491 882 484Z'));
    ctx.drawImage(bg,886,446,66,46,880,473,66,46);ctx.restore();
    pivot(944,519,-.20+.22*Math.cos(t*4),()=>{
      paint('M945 520 Q922 493 888 482 Q880 476 891 477 Q924 487 945 516Z','#d4cacc');
    });
    if(age<820){
      pivot(842,574,.052*Math.sin(age*.055),()=>{
        ctx.clip(new Path2D('M797 513 L788 496 L811 477 Q841 438 874 478 L889 504 L880 509 Q907 552 874 577 L810 577Z'));
        ctx.drawImage(bg,789,454,105,123,789,454,105,123);
      });
      paint('M782 499 Q767 482 786 466 M778 461 Q754 479 772 505 M894 465 Q909 477 906 490','transparent','#281b20',3);
    }
    // Eyes track the paper and glance across the room when the bell goes off.
    for(const x of [673,700]){
      oval(x,487,11.7,11.4,'#fff7ec',0,false);
      oval(x+(frozen?7:5),487-(flight>0&&flight<1?5:1),3,4,'#140f12',0,false);
    }
    for(const [x,y] of [[993,439],[1020,443]]){
      oval(x,y,8,4.6,'#fcf2e6',.18,false);
      oval(x-3+5*roll,y-1-2*roll,2.7,3,'#170f11',0,false);
    }
    if(speaker==='Shy'||speaker==='Suka'){
      const [x,y]=speaker==='Shy'?[683,518]:[1002,466];
      oval(x,y,5,3+2*Math.sin(now/54),'#391b24',0,false);
    }
    // A quick flick of the wrist as the plane leaves Shy's lap.
    if(flight>-.32&&flight<.32){
      const lift=.5+.5*Math.cos(flight*Math.PI/.32);
      paint('M628 601 L642 598 L650 592 L668 587 L678 598 L654 609 L634 617 L625 616Z','#f9e6d3',null);
      paint('M643 597 Q664 587 678 590 L661 601 L667 600 L638 615Z','#f9e6d3',null);
      paint('M636 616 L681 600 L654 622Z','#f8e2c5');
      pivot(627,607,-.63*lift,()=>{
        paint('M618 601 Q617 618 632 616 L661 609 Q684 611 675 599 Q665 587 653 599 L633 604 L632 599Z','#f4cba9');
        paint('M667 600 Q671 599 675 605 M662 604 L671 608','transparent','#452c27',1.5);
      });
    }
    if(flight>=0&&flight<1){
      const u=flight;
      paper(688+255*u,580-126*u-65*Math.sin(Math.PI*u),Math.atan2(-126-204*Math.cos(Math.PI*u),255),13);
    }else if(flight>=1&&flight<1.65){
      const u=(flight-1)/.65;
      ctx.globalAlpha=Math.min(1,6*(1-u));
      paper(943-65*u,454+325*u*u,.2+4*u,13);
    }else if(flight<0){
      const lift=Math.max(0,1+flight*3);
      paper(687,607-27*lift,-.12-.72*lift,6+10*Math.sin(t*5));
    }
    ctx.restore();
  }
  return {enter,click,use,draw};
})();
