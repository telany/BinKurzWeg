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
  // A new visit through the front door gives the poor man time to clean up.
  let fall=null,complaint=0;
  function busy(){return !!fall && fall.age<1.53}
  function sootLayer(){
    const layer=document.createElement('canvas');
    layer.width=1672;layer.height=941;
    const c=layer.getContext('2d');
    function blot(x,y,r,ratio){
      c.save();c.translate(x,y);c.rotate(Math.random()*.6-.3);c.scale(1,ratio);
      const dust=c.createRadialGradient(0,0,0,0,0,r);
      dust.addColorStop(0,'#1b1621c4');dust.addColorStop(.55,'#231d2984');dust.addColorStop(1,'#30263600');
      c.fillStyle=dust;
      c.fillRect(-r,-r,r*2,r*2);
      c.fillStyle='#19151eca';
      for(let j=0;j<90;j++){
        const a=Math.random()*6.28,d=Math.random()**.65*r;
        const size=(1-d/r)*r*.13*Math.random()+1;
        c.beginPath();c.ellipse(Math.cos(a)*d,Math.sin(a)*d,size,size*.71,a,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    // A fan of ash follows the floor from the hearth to the armchair.
    const drift=new Path2D('M727 562 Q888 521 1018 563 Q1092 603 1241 637 Q1452 699 1308 769 Q1296 834 1105 821 Q976 891 770 833 Q528 898 390 812 Q158 760 312 689 Q351 624 532 631 Q639 615 727 562Z');
    c.save();
    c.fillStyle='#434246ed';c.fill(drift);
    for(let i=0;i<130;i++){
      const a=i*2.4,x=833+520*Math.cos(a),y=728+100*Math.sin(a);
      c.beginPath();c.ellipse(x,y,22+Math.random()*50,9+Math.random()*22,.13*Math.sin(2*a),0,Math.PI*2);c.fill();
    }
    c.clip(drift);
    for(let i=0;i<1800;i++){
      const x=210+Math.random()*1210,y=553+Math.random()*320;
      c.fillStyle=i%3?'#13131a45':'#bfb3a72d';
      c.fillRect(x,y,Math.random()*10+1,Math.random()*2+1);
    }
    c.restore();
    for(const [x,y,r,k] of [[864,582,365,.29],[927,673,184,.34],[813,279,120,.72],
      [1120,170,134,.8],[534,261,116,.71],[274,465,126,.64],[1326,404,138,.79],
      [1513,224,85,.86],[172,757,127,.36],[1102,810,162,.55],[701,709,89,.54],
      [1281,752,105,.56],[357,697,101,.84],[395,587,64,.55],[1440,824,113,.38]]){
      blot(x,y,r,k);
    }
    for(let i=0;i<170;i++){
      const x=Math.random()*1672,y=60+Math.random()*865;
      if(Math.hypot(x-408,y-610)<54)continue;
      blot(x,y,5+Math.random()**3*44,.45+Math.random()*.6);
    }
    return layer;
  }
  function chimney(now){
    if(!fall)return;
    if(fall.start===null){
      if(![chair,table,furniture,cast].every(img=>img.complete))return;
      fall.start=now;
      playClip('duct-cloth',.83);
    }
    const age=fall.age=Math.max(0,(now-fall.start)/1000);
    if(age>=.63 && !fall.impact){
      fall.impact=true;
      playClip('duct-plush',.75);
    }
    if(age>=.92 && !fall.shock){
      fall.shock=true;
      startledAt=tableAt=now;
      playClip('porzellan',.94);
    }
    if(age>=1.32 && !fall.spoken){
      fall.spoken=true;
      const line=[6,1,4,3][complaint++%4];
      speech={text:reader.lines[line],x:365,y:510,until:now+3200,recording:'sessel-'+(line+1)};
      speakLine('rustle',speech);
    }
  }
  function tumble(now){
    const t=fall.age;
    const drop=clamp((t-.18)/.45,0,1),jump=clamp((t-.63)/.77,0,1);
    const x=875+67*jump,y=306+258*drop*drop+127*jump-113*Math.sin(Math.PI*jump);
    ctx.save();
    if(t<.63){
      ctx.clip(new Path2D('M731 580V426Q735 346 875 350Q1009 346 1014 427V580Z'));
    }
    if(t>.42)oval(x,564+127*jump,40,9,'#23192766',0,false);
    ctx.translate(x,y-58);
    ctx.rotate((1-jump)*(-.75+drop*.68)+Math.sin(Math.PI*jump)*.88);
    const squash=1-.35*Math.max(0,1-Math.abs(t-.635)/.08)-.22*Math.max(0,1-Math.abs(t-1.4)/.09);
    ctx.scale(1.05/squash,squash);
    sprite(t<1.4?2:0,0,58,117,-1,.46);
    ctx.restore();
  }
  function stains(){
    if(!fall)return;
    const t=fall.age-.63;
    if(t<0)return;
    ctx.save();
    if(t<.85){
      ctx.beginPath();ctx.arc(875,555,120+1100*(1-(1-t/.85)**2),0,Math.PI*2);ctx.clip();
    }
    ctx.drawImage(fall.layer,0,0);
    ctx.restore();
  }
  function fallout(){
    if(!fall)return;
    const t=fall.age-.63;
    if(t<0||t>3.1)return;
    ctx.save();
    for(let i=0;i<70;i++){
      const u=clamp((t-i%7*.028)/(1.1+i%9*.105),0,1);
      if(!u||u===1)continue;
      const a=i*2.4,r=(1-(1-u)**3)*(215+i%19*50);
      const x=875+Math.cos(a)*r,y=548+Math.sin(a)*r*.52-u*124;
      const radius=48+u*133+i%7*9;
      ctx.globalAlpha=(1-u)*.86;
      const cloud=ctx.createRadialGradient(x,y,0,x,y,radius);
      cloud.addColorStop(0,'#201c26');cloud.addColorStop(.6,'#312a34d4');cloud.addColorStop(1,'#54475400');
      oval(x,y,radius,radius,cloud,0,false);
    }
    for(let i=0;i<160;i++){
      const u=t-i%10*.05;
      if(u<0)continue;
      const x=875+Math.sin(i*12.3)*u*810,y=550-(160+i%31*25)*u+490*u*u;
      if(y<940)oval(x,y,2+i%8,2+i%4,'#211d26',i+u*5,false);
    }
    ctx.restore();
  }
  function prepare(from){
    fall=from==='kamin'?{start:null,age:0,layer:sootLayer()}:null;
    table=picture('teetisch');
    picture('staircase');
    chair=picture('lesesessel');
    furniture=picture('moebel');
    empty=picture('vasentisch');
  }
  // Footprints only. The strip behind the seats is clear all the way across.
  const blocks=[[226,486,735,864],[514,817,716,812],[852,1370,829,950]];
  function accessible(x,y){
    return y>=(x<200?580:x<610?616:598) &&
      !blocks.some(([l,r,top,bottom])=>x>l&&x<r&&y>top&&y<bottom);
  }
  function click(x,y,probe=false){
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
    if(probe)return true;
    const goal=tea?{x:635,y:708,face:1,onArrival:punch}:
      seated?{x:513,y:686,face:-1,onArrival:punch}:
      {x:lamp?642:tv?1149:1291,y:632,face:lamp?-1:1,onArrival:punch};
    route(goal);
    return true;
  }
  function route(goal){
    // Approach via the open lane, even when starting below the coffee table.
    if(player.y>706){
      let turn=player.x;
      if(player.x>=226&&player.x<=486&&player.y>=864)turn=191;
      if(player.x>=514&&player.x<=817&&player.y>=812)turn=835;
      pointer={x:turn,y:player.y,onArrival:()=>{
        pointer={x:turn,y:656,onArrival:()=>{pointer=goal}};
      }};
    }else pointer=goal;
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
  // Keep the outlines, folds and expression readable beneath the charcoal.
  function blackenChair(){
    const sheet=document.createElement('canvas');
    sheet.width=660;sheet.height=700;
    const c=sheet.getContext('2d');
    c.scale(2,2);
    c.filter='saturate(.64) brightness(.77)';
    c.drawImage(chair,0,0,330,350);
    c.clip(new Path2D('M80 114L89 100 82 96 113 65 154 52 218 9 290 68 265 136 254 163 242 187 230 194 239 203 277 214 330 302 320 350 189 350 202 303 209 287 198 248 166 241 166 217 Q164 192 137 193 L98 190 85 184 64 189Z'));
    c.filter='grayscale(1) contrast(1.38) brightness(.3)';
    c.drawImage(chair,0,0,330,350);
    return sheet;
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
      const dirty=fall?.age>=.92;
      if(dirty)fall.chair??=blackenChair();
      ctx.drawImage(dirty?fall.chair:chair,190,518-13*jump,330,350);
      const blink=Math.abs(now%4050-2050)<80;
      if((blink||t<.42)&&!jump){
        oval(419,610,4,4,dirty?'#444349':'#f5ac80',0,false);
        ctx.strokeStyle=dirty?'#12121a':'#391f1c';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(414,611);ctx.lineTo(423,608);ctx.stroke();
      }
      ctx.restore();
    }
    if(front===(player.y<812)&&furniture.naturalWidth&&table.naturalWidth){
      oval(660,794,149,15,'#6a362d52',0,false);
      ctx.save();
      if(fall?.age>=.79)ctx.filter='grayscale(.94) brightness(.43)';
      teaTable(now);
      ctx.restore();
    }
    if(front&&furniture.naturalWidth){
      oval(1107,925,269,22,'#6a362d52',0,false);
      if(fall?.age>=.87)ctx.filter='saturate(.4) brightness(.65)';
      ctx.drawImage(furniture,90,54,1064,505,839,693,551,262);
    }
    ctx.restore();
  }
  function background(now){
    chimney(now);
    brokenVase(now);
    lighting(now);
    television(now);
    drawSoot(now);
    stains();
    furnitureLayer(false,now);
  }
  return {reader,prepare,accessible,route,click,hit,background,busy,tumble,
    foreground(now){furnitureLayer(true,now);fallout();}};
})();
