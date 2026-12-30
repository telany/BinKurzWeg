const livingRoom=(()=>{
  let lit=true,brokenAt=-Infinity,switchedAt=-Infinity,chair,furniture,empty;
  let startledAt=-Infinity,tableAt=-Infinity,table;
  const cup=new Path2D('M940 777C936 750 1037 749 1032 776C1060 757 1077 809 1022 823L1012 831Q1017 844 966 840L961 830Q945 820 940 777ZM1033 789L1027 806Q1054 783 1033 789Z');
  const reader={sound:'sessel',lines:[
    'Uff!', 'Och, mein Tee!', 'Ich sitz doch nur hier.', 'Bitte nicht die gute Tasse!',
    'Hab ich denn nie Feierabend?', 'Der Sessel hat auch zwei Arme.', 'Ich hab doch gerade erst gewischt!'
  ]};
  let tvOn=true,tvAt=-Infinity;
  const screen=new Path2D('M1151 345Q1152 331 1167 330Q1198 326 1237 331Q1250 333 1251 348L1251 398Q1250 413 1235 414Q1203 418 1165 414Q1151 412 1151 399Z');
  function prepare(){
    table=picture('teetisch');
    picture('staircase');
    chair=picture('lesesessel');
    furniture=picture('moebel');
    empty=picture('vasentisch');
  }
  function reset(){
    lit=true;tvOn=true;tvAt=-Infinity;
    brokenAt=switchedAt=startledAt=tableAt=-Infinity;
  }
  // Footprints only. The strip behind the seats is clear all the way across.
  const blocks=[[226,486,735,864],[514,817,716,812],[852,1370,829,950]];
  function accessible(x,y){
    return y>=(x<200?580:x<610?616:598) &&
      !blocks.some(([l,r,top,bottom])=>x>l&&x<r&&y>top&&y<bottom);
  }
  function click(x,y){
    const lamp=(x>496&&x<648&&y>210&&y<340)||(x>552&&x<610&&y>=340&&y<592);
    const vase=brokenAt===-Infinity&&((x>1310&&x<1399&&y>345&&y<521)||
      (x>1277&&x<1424&&y>248&&y<=345));
    const tv=x>1135&&x<1299&&y>310&&y<444;
    const seated=(x>263&&x<455&&y>551&&y<715)||(x>252&&x<425&&y>=715&&y<779)||
      (x>359&&x<503&&y>=779&&y<853);
    const tea=((x-662)/146)**2+((y-706)/53)**2<1 ||
      (x>681&&x<739&&y>636&&y<690) ||
      (y>726&&y<806&&((x>525&&x<569)||(x>755&&x<797)));
    if(!lamp&&!vase&&!tv&&!seated&&!tea)return false;
    const goal=tea?{x:635,y:708,face:1,onArrival:punch}:
      seated?{x:513,y:686,face:-1,onArrival:punch}:
      {x:lamp?642:tv?1149:1291,y:632,face:lamp?-1:1,onArrival:punch};
    // Approach via the open lane, even when starting below the coffee table.
    if(player.y>706){
      let turn=player.x;
      if(player.x>=226&&player.x<=486&&player.y>=864)turn=191;
      if(player.x>=514&&player.x<=817&&player.y>=812)turn=835;
      pointer={x:turn,y:player.y,onArrival:()=>{
        pointer={x:turn,y:656,onArrival:()=>{pointer=goal}};
      }};
    }else pointer=goal;
    return true;
  }
  function hit(now){
    const fist=player.x+player.face*65;
    if(fist>518&&fist<808&&player.y>695&&player.y<851){
      tableAt=now;
      flash={x:fist,y:722,until:now+120};
      gameAudio.hit('porzellan');
    }else if(fist>=227&&fist<=477&&player.y<=896){
      startledAt=now;
      flash={x:player.y>820?419:413,y:player.y>820?810:636,until:now+130};
      const text=nextLine(reader);
      speech={text,x:366,y:520,until:now+2400,recording:reader.sound+'-'+(reader.lines.indexOf(text)+1)};
      gameAudio.hit('rustle',1,speech);
    }else if(player.y<=695&&Math.abs(fist-577)<65){
      lit=!lit;
      switchedAt=now;
      flash={x:577,y:530,until:now+140};
      playClip('slap');
    }else if(player.y<=695&&Math.abs(fist-1214)<68){
      tvOn=!tvOn;
      tvAt=now;
      flash={x:1214,y:433,until:now+140};
      playClip('slap');
    }else if(player.y<=695&&Math.abs(fist-1356)<74&&brokenAt===-Infinity){
      brokenAt=now;
      flash={x:1356,y:490,until:now+135};
      speech={text:'Ich hatte mich gerade erst hingesetzt.',x:365,y:527,until:now+3000};
      gameAudio.hit('scherben',.87);
    }else tapHearth(now);
  }
  function lighting(now){
    ctx.save();
    const glow=ctx.createRadialGradient(576,306,25,576,315,277);
    if(lit){
      glow.addColorStop(0,'#fffa9475');
      glow.addColorStop(1,'#ffcb4200');
      ctx.globalCompositeOperation='screen';
    }else{
      glow.addColorStop(0,'#29173686');
      glow.addColorStop(1,'#29173600');
      ctx.fillStyle='#1e20441b';ctx.fillRect(0,0,1672,941);
    }
    ctx.fillStyle=glow;ctx.fillRect(286,30,580,570);
    ctx.restore();
    const age=now-switchedAt;
    if(age<520){
      ctx.save();ctx.translate(577,277);ctx.rotate(.2*Math.sin(age/53));
      ctx.strokeStyle='#352230';ctx.lineWidth=4;
      for(const x of [-91,91]){
        ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x*1.17,-10);ctx.stroke();
      }
      ctx.restore();
    }
  }
  function television(now){
    const age=now-tvAt;
    if(!tvOn&&age>=260)return;
    ctx.save();
    ctx.clip(screen);
    ctx.translate(1201,372);
    if(!tvOn){
      // The scan collapses to a line, then a single fading dot.
      ctx.fillStyle='#243338';
      ctx.fillRect(-53,-45,106,90);
      ctx.globalAlpha=clamp((260-age)/100,0,1);
      oval(0,0,Math.max(3,53-age*.31),Math.max(2,42-age*.55),'#eeffff',0,false);
    }else{
      ctx.fillStyle='#06282a';
      ctx.fillRect(-53,-45,106,90);
      const portrait=picture('staircase');
      if(portrait.naturalWidth)ctx.drawImage(portrait,-43,-45,86,86);
      ctx.fillStyle='#16253a24';
      for(let y=-44;y<45;y+=4)ctx.fillRect(-53,y,106,1);
      ctx.fillStyle='#100f15e8';ctx.fillRect(-52,28,104,17);
      ctx.font='bold 10px sans-serif';ctx.textAlign='center';
      ctx.fillStyle='#fff7e2';ctx.fillText('THE STAIRCASE',0,39);
      if(age<180){
        ctx.fillStyle='#ffffffaa';ctx.fillRect(-53,-45+age*.58,106,12);
      }
      oval(-37,-26,5,10,'#ffffff8c',.48,false);
    }
    ctx.restore();
  }
  function brokenVase(now){
    if(brokenAt===-Infinity||!empty.naturalWidth)return;
    const t=(now-brokenAt)/1000;
    ctx.save();
    const mask=new Path2D();mask.rect(1260,222,180,302);ctx.clip(mask);
    ctx.drawImage(empty,0,0,1672,941);ctx.restore();
    ctx.save();
    for(let i=0;i<27;i++){
      const side=Math.sin(i*12.7+1),u=Math.min(1,t/(.55+.02*(i%9)));
      const x=1353+side*(45+i*4)*u,ground=605+(i*19)%58;
      const y=434+(ground-434)*u*u-185*u*(1-u);
      ctx.save();ctx.translate(x,y);ctx.rotate((i+2)*u);
      ctx.lineWidth=2;ctx.strokeStyle='#322131';
      ctx.fillStyle=i%3?'#fff5dc':'#4271b2';
      ctx.scale(1,u===1 ? .6 : 1);
      const shard=new Path2D('M-10 -7L12 -3 4 9 -5 5Z');
      ctx.fill(shard);ctx.stroke(shard);ctx.restore();
    }
    for(let i=0;i<5;i++){
      const u=Math.min(1,t/(.79+i*.04));
      ctx.save();ctx.translate(1354+(i-2)*42*u,371+u*u*(250+i*5));
      ctx.rotate((i%2?-1:1)*u*1.45);
      ctx.strokeStyle='#352230';ctx.lineWidth=3;
      ctx.fillStyle='#659232';ctx.fillRect(-3,-80,6,80);
      oval(5,-41,6,19,'#9cc546',.45);
      oval(0,-81,13,16,i%2?'#ffcd54':'#f6777e');
      ctx.restore();
    }
    ctx.restore();
  }
  function teaTable(now){
    const age=now-tableAt;
    const shake=age<350?Math.sin(age/18)*3*(1-age/350):0;
    ctx.save();
    ctx.translate(shake,0);
    ctx.drawImage(table,510,632,304,182);
    // A small vertical bounce followed by two lower rebounds, with the rim level.
    let lift=0;
    for(const [start,duration,height] of [[0,185,13],[185,130,6],[315,85,2]]){
      const u=(age-start)/duration;
      if(u>=0&&u<=1)lift=4*height*u*(1-u);
    }
    ctx.translate(727,685-lift);
    ctx.scale(.45,.45);
    ctx.translate(-986,-837);
    ctx.clip(cup,'evenodd');
    ctx.drawImage(furniture,935,750,135,100,935,750,135,100);
    ctx.restore();
  }
  function furnitureLayer(front,now){
    ctx.save();
    if(front===(player.y<864)&&chair.naturalWidth){
      oval(350,848,161,19,'#6a362d52',0,false);
      const jump=Math.max(0,1-Math.abs(now-brokenAt-240)/145);
      const t=clamp((now-startledAt)/420,0,1);
      const recoil=Math.sin(t*Math.PI*3)*(1-t);
      ctx.save();
      ctx.translate(320,847-9*Math.abs(recoil));
      ctx.rotate(-.07*recoil);
      ctx.translate(-320,-847);
      ctx.drawImage(chair,190,518-13*jump,330,350);
      const blink=Math.abs(now%4050-2050)<80;
      if((blink||t<.42)&&!jump){
        oval(419,610,4,4,'#f5ac80',0,false);
        ctx.strokeStyle='#391f1c';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(414,611);ctx.lineTo(423,608);ctx.stroke();
      }
      ctx.restore();
    }
    if(front===(player.y<812)&&furniture.naturalWidth&&table.naturalWidth){
      oval(660,794,149,15,'#6a362d52',0,false);
      teaTable(now);
    }
    if(front&&furniture.naturalWidth){
      oval(1107,925,269,22,'#6a362d52',0,false);
      ctx.drawImage(furniture,90,54,1064,505,839,693,551,262);
    }
    ctx.restore();
  }
  function background(now){
    brokenVase(now);
    lighting(now);
    television(now);
    drawSoot(now);
    furnitureLayer(false,now);
  }
  return {reader,prepare,reset,accessible,click,hit,background,foreground:now=>furnitureLayer(true,now)};
})();
