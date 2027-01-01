// Coordinates are shared by combat and drawing. The anchor is the vulnerable core.
function dreamFoePose(e,now) {
  const phase=now/1000+e.i*1.73;
  const charge=e.charging?clamp(1-(e.nextShot-now)/(e.wing?480:900),0,1):0;
  if(e.kind==='hedgehog') {
    const cycle=phase/(2.95-e.z*.12);
    const f=cycle%1,dir=Math.floor(cycle)%2?1:-1;
    const jump=clamp((f-.52)/.38,0,1);
    const height=4*jump*(1-jump);
    const crouch=f>.32 && f<.52?Math.sin((f-.32)*Math.PI*5):0;
    return {x:e.x+dir*(jump*2-1)*63,y:e.y+23-height*(140+e.z*14)+crouch*13,
      f,dir,jump,height,phase};
  }
  if(e.kind==='jelly') {
    const beat=Math.sin(phase*3.1);
    return {x:e.x+Math.sin(phase*1.35)*96,y:e.y-101+beat*26+Math.sin(phase)*24,phase,beat,charge};
  }
  return {x:e.x+Math.sin(phase*1.7)*68,y:e.y+(e.wing?Math.sin(phase*2.4)*52:10*Math.sin(phase*3)),phase,charge};
}

function dreamVolley(e,x,y,tx,ty,now) {
  const ice=e.kind==='jelly';
  const speed=(ice?158:210)+18*e.z;
  const aim=Math.atan2(ty-y,tx-x);
  return (ice?[-.32,0,.32]:[0]).map(offset=>({
    x,y,vx:Math.cos(aim+offset)*speed,vy:Math.sin(aim+offset)*speed,time:now,ice
  }));
}

function drawDreamShot(s,now,glow) {
  const color=s.ice?'#55eaff':'#ff4283';
  const age=Math.min(.23,(now-s.time)/1000);
  for(let i=1;i<=7;i++) {
    const t=age*i/7;
    oval(s.x-t*s.vx,s.y-t*s.vy,7-i*.8,7-i*.8,color+'99',0,false);
  }
  glow(s.x,s.y,43,.85,color);
  oval(s.x,s.y,9,9,color,0,false);
  oval(s.x,s.y,5,5,'#fffada',0,false);
}

function drawDreamFoe(e,now,glow) {
  const art=picture('dream-'+e.kind);
  if(!art.naturalWidth)return;
  const p=dreamFoePose(e,now);
  const {phase:t,charge}=p;
  ctx.save();
  ctx.translate(p.x,p.y);
  const color=e.kind==='hedgehog'?'#ff7b32':e.kind==='jelly'?'#4feaff':'#ff4194';
  glow(0,0,102,.4,color);
  for(let k=0;k<11;k++) {
    const f=(t*.71+k*.618)%1;
    const x=Math.sin(k*17+f*2)*77,y=40-108*f;
    const r=2.2*Math.sin(f*Math.PI);
    if(k%3===0)glow(x,y,10,.42,color);
    oval(x,y,r,r*1.6,color,k,false);
  }
  if(e.kind==='moth') {
    // Wings hinge on either side of the thorax. The face stays still.
    const beat=Math.sin(t*12+.5*Math.sin(t*3));
    ctx.rotate(.09*Math.cos(t*1.7));
    for(const side of [-1,1]) {
      ctx.save();
      ctx.translate(side*26,0);
      ctx.scale(side,1);
      ctx.transform(.79+.21*beat,-.22*beat,0,1,0,0);
      if(side<0)ctx.scale(-1,1);
      ctx.drawImage(art,side<0?0:816,0,438,1254,side<0?-61:0,-103,61,174);
      ctx.restore();
    }
    ctx.drawImage(art,438,0,378,1254,-26.5,-103,53,174);
    for(const side of [-1,1])glow(side*10,3,14+charge*21,.38+charge*.58,color);
  } else if(e.kind==='jelly') {
    // Align the eyes across the painted poses, then let the ribbons trail the bell.
    const frame=e.charging?3:p.beat<0?1:2;
    const mix=e.charging?clamp(charge*4,0,1):clamp((Math.abs(p.beat)-.47)*3.3,0,1);
    ctx.rotate(.1*Math.cos(t*1.35));
    for(const pose of [0,frame]) {
      const opacity=pose?mix:1-mix;
      if(!opacity)continue;
      const [sx,sy,ex,ey]=[[0,0,430,226],[627,0,932,239],[0,627,340,792],[627,627,925,862]][pose];
      const scale=[.32,.27,.33,.30][pose];
      ctx.save();
      ctx.globalAlpha=opacity;
      ctx.scale(scale*(1-.09*p.beat),scale*(1+.07*p.beat));
      const top=ey+64;
      ctx.drawImage(art,sx,sy,627,top-sy,sx-ex,sy-ey,627,top-sy);
      for(let y=top;y<sy+627;y+=18) {
        const h=Math.min(18,sy+627-y);
        const bend=(y-top)*.12*Math.sin(t*4-y*.012);
        ctx.drawImage(art,sx,y,627,h,sx-ex+bend,y-ey,627,h+.6);
      }
      ctx.restore();
    }
    if(charge>0)glow(0,-29,54,charge*.85,color);
  } else {
    const roll=p.jump>.27 && p.jump<.91;
    const frame=roll?3:p.height>0?2:p.f>.32 && p.f<.52?1:0;
    ctx.scale(-p.dir,1);
    if(roll)ctx.rotate(-Math.PI*2*(p.jump-.27)/.64);
    const sy=frame<2?0:627,sx=frame%2*627;
    const [center,base]=[[330,516],[950,504],[316,1105],[945,1120]][frame];
    const breath=1+.025*Math.sin(t*5);
    ctx.scale(.24,frame<2?.24*breath:.24);
    ctx.drawImage(art,sx,sy,627,627,sx-center,sy-base+218,627,627);
    if(frame===1)glow(-130,90,280,.72,color);
    if(roll) {
      for(let k=0;k<8;k++) {
        const a=k*Math.PI/4;
        glow(185*Math.cos(a),185*Math.sin(a),80,.6,color);
      }
    }
  }
  ctx.restore();
}
