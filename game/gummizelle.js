// The dialogue is staged on the same floor as the walkable cell.
const cellVisit=(()=>{
  const art='zellendialog.webp';
  const edna=[
    ['Tanya','Wie kommt man hier raus?'],
    ['Edna','Kommt drauf an. Was sagt dein Einhorn?'],
    ['Tanya','Ich versuche gerade, es nicht zu fragen.']
  ];
  const harvey=[
    ['Harvey','Moment. Du hast da was unterm Arm.'],
    ['Tanya','Das sagt er über dich auch.']
  ];
  const stare=[
    ['', '',1300],
    ['Harvey','Redet deine auch mit dir?'],
    ['Telany','Jaaaah. Abähr sie hört nich tzu.'],
    ['Tanya','Was?',1500]
  ];
  let lines,index,until,closeAt;
  function enter(){
    lines=null;
    picture(art);
  }
  function start(person){
    const x=person===edna?812:509;
    return approach(x,842,()=>{
      player.face=1;
      lines=person.concat(stare);
      index=0;
      until=0;
      closeAt=null;
    },45);
  }
  function advance(){
    if(!lines)return false;
    until=0;
    index++;
    return true;
  }
  function click(x,y,probe=false){
    if(probe ? lines : advance())return true;
    if(x>=890&&x<=1095&&y>=360&&y<=798)return probe || start(edna);
    if(x>=617&&x<=726&&y>=643&&y<=799)return probe || start(harvey);
    return false;
  }
  function use(){
    if(advance())return true;
    if(player.x>=798&&player.x<=1150)return start(edna);
    if(player.x>=405&&player.x<798)return start(harvey);
    return false;
  }
  // Anchors are in the original illustration. Both poses share one floor and scale.
  const ednaBody=new Path2D('M902 345 Q917 317 929 310 L910 309 Q914 293 951 301 Q964 285 989 287 L970 298 Q1011 296 1030 337 L1023 334 Q1041 412 1087 423 Q1076 436 1050 431 Q1085 449 1077 478 L1060 458 L1048 481 Q1117 562 1040 608 L1069 752 Q1066 766 1007 766 Q972 776 902 762 L932 594 Q885 569 920 507 L953 436 L958 409 Q921 405 920 373 L911 379Z');
  const feet=new Path2D('M917 759 L926 770 Q913 794 952 792 L979 789 L972 765 L1003 766 Q993 788 1048 792 Q1108 781 1041 757Z');
  const tanya=new Path2D('M270 462 L295 370 Q301 294 369 295 Q415 300 432 358 L422 354 Q426 380 414 397 L426 498 L409 539 L425 765 L396 772 L413 795 L319 803 L325 770 L288 767 L311 544 Q265 529 270 462Z');
  const harveyShape=new Path2D('M696 610 Q684 586 619 585 Q550 563 587 550 Q681 534 703 610 L708 611 C737 565 674 527 651 504 Q631 475 675 492 C724 522 749 587 706 625 Q725 657 699 671 C715 686 762 747 725 755 L719 754 L720 769 Q763 786 730 797 L650 796 Q632 778 666 768 L666 753 Q628 751 673 678 Q615 663 640 623 Q650 604 696 610Z');
  const telanyShape=new Path2D('M520 631 Q487 624 493 590 Q508 585 523 611 L530 598 Q525 588 535 557 Q544 550 556 591 L563 592 Q590 556 583 603 Q638 662 570 689 Q602 743 580 752 L588 788 Q578 805 531 797 L526 770 Q519 794 488 786 Q505 783 497 756 Q491 725 520 733 L541 687 Q501 671 510 628Z');
  function layer(shot,outline){
    ctx.save();
    ctx.clip(outline);
    ctx.drawImage(shot,0,0);
    ctx.restore();
  }
  function cast(shot,together,glance){
    if(!shot.naturalWidth)return;
    oval(990,789,90,10,'#16132166',0,false);
    ctx.save();
    ctx.translate(990,794);
    ctx.scale(.83,.83);
    ctx.translate(-990,-792);
    ctx.save();
    ctx.translate(990,790);
    ctx.scale(.79,.88);
    ctx.translate(-990,-790);
    layer(shot,feet);
    ctx.restore();
    layer(shot,ednaBody);
    ctx.restore();

    ctx.save();
    ctx.translate(655,798);
    ctx.scale(.44,.44);
    ctx.translate(-620,-798);
    oval(695,789,70,10,'#16132166',0,false);
    layer(shot,harveyShape);
    ctx.strokeStyle='#15141b';
    ctx.lineWidth=2.4;
    ctx.lineJoin='round';
    ctx.stroke(harveyShape);
    for(const [x,y,r] of [[648,633,11],[680,638,14]]){
      oval(x,y,r,r,'#f3ede4',0,false);
      const side=together||player.x<688?-1:1;
      oval(x+side*(r-4-3*glance),y+glance*7,2.2,2.8,'#191420',0,false);
    }
    if(!together){ctx.restore();return;}
    oval(555,789,64,10,'#16132166',0,false);
    layer(shot,telanyShape);
    ctx.stroke(telanyShape);
    oval(561,644,13,10,'#fff6ee',0,false);
    oval(569-glance*5,641+glance*6,5.8,6.6,'#42155e',0,false);
    oval(571-glance*5,639+glance*6,1.9,1.9,'#fff',0,false);
    oval(592,637,10,7,'#f8eee6',-.25,false);
    oval(598-glance*4,635+glance*4,4,5,'#42155e',0,false);
    oval(599-glance*4,633+glance*4,1.3,1.3,'#fff',0,false);
    ctx.restore();

    oval(367,796,67,10,'#16132166',0,false);
    ctx.save();
    ctx.translate(367,800);
    ctx.scale(.84,.84);
    ctx.translate(-367,-800);
    layer(shot,tanya);
    // Cover the baked-in pupils at the outlines before placing the gaze toward Edna.
    ctx.fillStyle='#e9e1da';
    ctx.fill(new Path2D('M378 363 Q383 363.6 387.6 363.9 Q389 368 386 374 L378 373Z M413 360 L415 358 Q418 360 420 363 L420 369 L414 369Z'));
    oval(380,369,3.8,4.2,'#141116',0,false);
    oval(414,367,3.2,3.6,'#141116',0,false);
    ctx.restore();
  }
  function draw(now,bg,walking){
    const shot=picture(art);
    if(!lines||walking||!shot.naturalWidth){
      if(lines&&(walking||shot.complete)){
        if(!walking&&!shot.naturalWidth)courtyardSay('Harvey: Psst. Wir planen gerade den Ausbruch.');
        else speech.until=0;
        lines=null;
      }
      cast(shot,false,0);
      return false;
    }
    if(until&&now>=until)index++;
    if(index>=lines.length){
      lines=null;
      cast(shot,false,0);
      speech.until=0;
      return false;
    }
    if(!until||now>=until){
      const [name,text,ms=2450]=lines[index];
      until=now+ms;
      if(!name)closeAt=now;
      const x={Tanya:395,Edna:987,Harvey:1090,Telany:557}[name];
      speech=name?{text:name+': '+text,x,y:167,until}:{until:0};
    }
    const age=closeAt===null?0:Math.max(0,now-closeAt);
    const zoom=Math.min(1,age/900,index===lines.length-1?(until-now)/600:1);
    const k=zoom*zoom*(3-2*zoom);
    ctx.save();
    ctx.translate(836,470.5);
    ctx.scale(1+2.85*k,1+2.85*k);
    ctx.translate(-836+181*k,-470.5-243*k);
    ctx.drawImage(bg,0,0);
    const glance=age<1200?Math.sin(Math.PI*age/1200):0;
    cast(shot,true,glance);
    ctx.restore();
    drawHitFeedback(now);
    return true;
  }
  return {enter,click,use,draw,art};
})();
