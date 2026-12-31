const eden=(()=>{
  const mack={};
  let last, stride, oldX, oldY;
  const prints=[];
  const floor=x=>620+Math.max(0,Math.min(155,(x-932)*.62),125-x*.5);
  const depth=y=>.74+(y-620)*.0014;

  function enter(){
    for(const name of ['eden-idle.webp','eden-tanya.webp','eden-mack.webp']) picture(name);
    oldX=player.x;
    oldY=player.y;
    Object.assign(mack,{x:oldX-212,y:oldY+31,face:1,stride:0,side:-1});
    last=performance.now();
    stride=0;
    prints.length=0;
  }

  function route(target){
    target.x=clamp(target.x,86,1560);
    target.y=clamp(target.y,floor(target.x)+6,891);
  }

  function follow(dt){
    // Keep a little lateral separation even on a purely vertical walk.
    const side=player.x<315?1:player.x>1350?-1:mack.side;
    const targetX=player.x+side*196*depth(player.y);
    const dx=targetX-mack.x;
    const dy=clamp(player.y+42,floor(targetX),901)-mack.y;
    const gap=Math.hypot(dx,dy);
    const step=Math.min(gap,dt*clamp(gap*5,155,545));
    if(gap<7){
      mack.face=Math.sign(player.x-mack.x)||mack.face;
      return false;
    }
    if(Math.abs(dx)>5) mack.face=Math.sign(dx);
    mack.x+=dx*step/gap;
    mack.y=Math.max(floor(mack.x),mack.y+dy*step/gap);
    mack.stride+=step/(212*depth(mack.y));
    return true;
  }

  // Source rectangles are anchored at the planted feet, not the flowing scarf.
  function actor(body,moving,now){
    const dog=body===mack;
    const scale=depth(body.y);
    const phase=dog?mack.stride:stride;
    const frame=Math.floor(phase*(dog?6:8))%(dog?6:8);
    const sheet=picture(!moving?'eden-idle.webp':dog?'eden-mack.webp':'eden-tanya.webp');
    if(!sheet.naturalWidth)return;
    let crop,anchor,feet,zoom;
    if(!moving){
      crop=dog?[640,500,600,600]:[0,0,620,1100];
      anchor=dog?298:385;
      feet=dog?579:1082;
      zoom=dog ? .354 : .34;
    }else if(dog){
      crop=[frame%3*591,frame<3?0:443,591,443];
      anchor=317;
      feet=[378,388,381,386,386,387][frame];
      zoom=.51;
    }else{
      crop=[frame%4*384+7,frame<4?0:512,frame%4===3?377:383,480];
      anchor=175;
      feet=[447,447,449,449,448,448,449,449][frame];
      zoom=.79;
    }
    ctx.save();
    ctx.translate(body.x,body.y);
    ctx.scale(scale,scale);
    oval(-44,2,dog?114:92,13,'#442d4c55',-.04,false);
    oval(0,0,dog?80:47,7,'#311e3666',0,false);
    ctx.scale(body.face*zoom,zoom);
    ctx.drawImage(sheet,...crop,-anchor,-feet,crop[2],crop[3]);
    if(dog&&!moving){
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=.24+.16*Math.sin(now*.004);
      oval(0,-225,36,32,'#37ddff',0,false);
    }
    ctx.restore();
  }

  function draw(now,walking){
    const dt=clamp((now-last)/1000,0,.04);
    last=now;
    const distance=Math.hypot(player.x-oldX,player.y-oldY);
    if(Math.abs(player.x-oldX)>.1)mack.side=-player.face;
    oldX=player.x;
    oldY=player.y;
    const foot=Math.floor(stride*2);
    stride+=distance/(348*depth(player.y));
    if(foot!==Math.floor(stride*2))prints.push({x:player.x,y:player.y+(foot%2?5:-5),time:now});
    const trot=follow(dt);
    const bg=picture('recore.webp');
    if(!bg.naturalWidth)return;
    ctx.drawImage(bg,0,0,1672,941);
    while(prints.length && now-prints[0].time>3800)prints.shift();
    ctx.save();
    for(const mark of prints){
      ctx.globalAlpha=.32*(1-(now-mark.time)/3800);
      oval(mark.x,mark.y,14,4,'#894128',0,false);
    }
    ctx.restore();
    if(mack.y<player.y)actor(mack,trot,now);
    actor(player,walking,now);
    if(mack.y>=player.y)actor(mack,trot,now);
    drawExits();
  }
  function call(){
    mack.side*=-1;
  }
  return {enter,draw,route,floor,call};
})();
