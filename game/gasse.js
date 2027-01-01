const streetCrew=(()=>{
  let sheet, scatter, flinch, duck, pending;
  const cleaner={lines:['Ich bin seit Dienstag an dieser Stelle!','Ich feg hier gleich einen raus.','Das war mein Feierabendhaufen!']};
  const worker={lines:['Hier unten war wenigstens Ruhe!','Ich bin im Tiefbau. Tiefer geht’s nicht.','Mach den Deckel von außen zu!']};
  const delivery={lines:['Biotonne! Ich sagte BIOTONNE!','Jetzt ist hier unten auch Herbst.','Das Rohr war gerade frei!']};
  function prepare(){
    sheet=picture('strassendienst');
    scatter=flinch=duck=-Infinity;
    pending=false;
  }
  // Bounds include the width of Tanya's head beside the cones and broom.
  const blocks=[
    [226,469,610,849], [399,541,779,859],
    [1057,1399,624,814], [1110,1336,562,668]
  ];
  function accessible(x,y){
    return y>=525&&!blocks.some(([l,r,t,b])=>x>l&&x<r&&y>t&&y<b);
  }
  const bends=blocks.flatMap(([l,r,t,b])=>
    [l-18,r+18].flatMap(x=>[t-18,b+18].map(y=>({x,y})))
  ).filter(p=>accessible(p.x,p.y));
  function clear(a,b){
    const steps=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6);
    for(let i=1;i<steps;i++){
      if(!accessible(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))return false;
    }
    return true;
  }
  // Choose the shortest clear path around the two groups for point-and-click.
  function route(goal){
    goal.y=clamp(goal.y,525,922);
    if(!accessible(goal.x,goal.y)){
      const edges=blocks.flatMap(([l,r,t,b])=>[
        {x:l-2,y:goal.y},{x:r+2,y:goal.y},{x:goal.x,y:t-2},{x:goal.x,y:b+2}
      ]).filter(p=>accessible(p.x,p.y));
      const distance=p=>Math.hypot(p.x-goal.x,p.y-goal.y);
      goal=edges.sort((a,b)=>distance(a)-distance(b))[0];
    }
    pointer=goal;
    if(clear(player,goal))return;
    const points=[player,...bends,goal], end=points.length-1;
    const cost=points.map(()=>Infinity), previous=[], done=new Set();
    cost[0]=0;
    while(true){
      let i=-1;
      for(let j=0;j<points.length;j++){
        if(!done.has(j)&&cost[j]<(i<0?Infinity:cost[i]))i=j;
      }
      if(i<0||i===end)break;
      done.add(i);
      const a=points[i];
      points.forEach((b,j)=>{
        const d=cost[i]+Math.hypot(b.x-a.x,b.y-a.y);
        if(!done.has(j)&&d<cost[j]&&clear(a,b)){
          cost[j]=d;previous[j]=i;
        }
      });
    }
    for(let i=previous[end];i>0;i=previous[i]){
      const next=pointer;
      pointer={...points[i],onArrival:()=>{pointer=next}};
    }
  }
  function click(x,y,probe=false){
    if(x>420&&x<523&&y>779&&y<851){
      if(probe)return true;
      route({x:567,y:825,face:-1,onArrival:punch});
    }else if(x>269&&x<451&&y>620&&y<833){
      if(probe)return true;
      route({x:196,y:800,face:1,onArrival:punch});
    }else if(x>1084&&x<1377&&y>577&&y<812){
      const left=player.x<1225;
      if(probe)return true;
      route({x:left?1023:1433,y:763,face:left?1:-1,onArrival:punch});
    }else return false;
    return true;
  }
  function say(person,now){
    const left=person===cleaner;
    speech={text:nextLine(person),x:left?373:1223,y:left?608:557,until:now+2350};
  }
  function hit(x,y,now){
    if(x>=1075&&x<=1380&&y>646&&y<865){
      duck=now;
      say(worker,now);
      flash={x:clamp(x,1110,1340),y:694,until:now+135};
      gameAudio.hit('tin',.84);
    }else if(x>=414&&x<549&&y>748&&y<902){
      if(now-scatter<3100){
        playClip('slap');
        return true;
      }
      scatter=now;
      pending=true;
      flash={x:476,y:818,until:now+115};
      gameAudio.hit('rustle',1.14);
    }else if(x>=249&&x<448&&y>=697&&y<888){
      flinch=now;
      say(cleaner,now);
      flash={x:360,y:697,until:now+130};
      gameAudio.hit('rustle',.84);
    }else return false;
    return true;
  }

  // Paths follow the original ink outlines in each 512px tile.
  const broom=new Path2D('M0 0H512V351H319L293 367L307 392L357 419L378 454L368 470L349 464L342 480L329 476L317 485L280 478L254 455L217 447L211 512H0Z');
  const head=new Path2D('M86 396L96 378Q70 335 121 312L132 289Q135 193 239 201Q306 203 326 296L361 309Q396 341 365 377L321 388L293 439L92 444Z');
  function tile(n){
    ctx.drawImage(sheet,n*512,0,512,512,0,0,512,512);
  }
  function sweep(now){
    const age=now-scatter;
    const recoil=clamp(1-(now-flinch)/460,0,1);
    const bend=Math.sin(now/366)*.023+recoil*.15;
    ctx.save();
    ctx.translate(252,579);ctx.scale(274/512,274/512);
    ctx.translate(135,463);ctx.rotate(-bend);ctx.translate(-135,-463);
    if(age<3100){ctx.clip(broom);tile(0);}
    else tile(0);
    ctx.restore();
  }
  function drain(now){
    const age=now-duck;
    ctx.save();
    ctx.translate(1075,514);ctx.scale(304/512,304/512);
    if(age>=1260)tile(1);
    else{
      // The hole stays put while the worker ducks below the rim.
      ctx.save();
      const surround=new Path2D();surround.rect(0,0,512,512);surround.addPath(head);
      ctx.clip(surround,'evenodd');tile(1);ctx.restore();
      ctx.save();
      ctx.fillStyle='#9a3426';ctx.strokeStyle='#191218';ctx.lineWidth=5;
      ctx.fillRect(130,236,205,15);ctx.strokeRect(130,236,205,15);
      oval(230,366,195,66,'#958b88',0,false);ctx.stroke();
      oval(230,366,174,49,'#312629',0,false);ctx.stroke();
      ctx.restore();
      const depth=Math.min(1,age/185,(1260-age)/420);
      ctx.save();
      const opening=new Path2D('M70 180H385V376Q340 444 99 434Z');
      ctx.clip(opening);
      ctx.translate(0,244*Math.sin(depth*Math.PI/2));
      ctx.clip(head);tile(1);
      ctx.restore();
      ctx.save();
      ctx.clip(new Path2D('M282 436Q310 381 439 382Q500 385 489 454Q452 506 300 482Q267 467 282 436Z'));
      tile(1);ctx.restore();
    }
    ctx.restore();
  }
  const leaves=[[1307,46,147,80],[1344,128,127,75],[1177,221,121,86],[1083,306,123,88]];
  function leaf(i,x,y,angle,size){
    const [sx,sy,w,h]=leaves[i%leaves.length];
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.drawImage(sheet,sx,sy,w,h,-size/2,-size/4,size,size/2);
    ctx.restore();
  }
  function autumn(now){
    const age=now-scatter;
    if(age>=3100)return;
    for(let i=0;i<22;i++){
      const t=clamp((age-i*17)/835,0,1);
      const start=452+(i*29)%61,end=1120+(i*83)%223;
      const x=start+(end-start)*t;
      const falls=end>1130&&end<1280;
      const ground=falls?741:784+i%5*7;
      const y=(828+(i*23)%14)*(1-t)+ground*t-4*t*(1-t)*(175+i%6*28);
      const settled=age-i*17-835;
      const fade=clamp(1-(settled-(falls?90:1080))/(falls?185:800),0,1);
      leaf(i,x,y+(falls?18*(1-fade):0),i*4+t*8,28*fade);
    }
    // Sweep nearby leaves along the pavement into a fresh pile.
    for(let i=0;i<13;i++){
      const t=clamp((age-1340-i*65)/920,0,1);
      if(!t)continue;
      const x=452+i*29%61+(i%2?1:-1)*95*(1-t);
      const y=828+i*23%14+(i%4-1)*23*(1-t);
      leaf(i,x,y,i+t*.65,32*Math.min(1,t*4));
    }
  }
  function draw(now,front){
    if(!sheet?.naturalWidth)return;
    if(!front){
      ctx.drawImage(sheet,1024,0,512,512,1295,764,139,139);
      ctx.drawImage(sheet,1280,25,246,214,178,758,66,57);
      oval(390,835,119,14,'#965d3433',0,false);
      oval(1300,790,62,11,'#965d3433',-.2,false);
      if(pending&&now-scatter>=875){
        pending=false;
        duck=now;
        say(delivery,now);
      }
      sweep(now);
      drain(now);
    }else autumn(now);
  }
  return {prepare,accessible,route,click,hit,draw};
})();
