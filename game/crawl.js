// Source coordinates in the 1254px atlas. Each drawing has its own floor,
// grip and centre. Keep the two discarded hand-swaps out of the cycle.
const crawlPose=(()=>{
  const floor=582, stride=174, scale=.63;
  const frames=[
    [55,20,600,315,309,324,240,250],
    [670,20,1210,315,308,939,845,251],
    [8,336,623,625,612,318,247,563],
    [647,336,1246,625,612,941,847,563],
    [36,675,610,920,906,317,251,852],
    [650,646,1240,920,906,938,855,852]
  ];
  let distance=0,stopped=0,previous=-1;
  const active=id=>id==='schacht';
  const limit=x=>clamp(x,230,1442);
  function advance(dx){distance+=dx;}

  const sounds=['vent','cloth','creak','plush'];
  function silence(){
    for(const name of sounds)effects.get('duct-'+name)?.pause();
    previous=-1;distance=0;stopped=0;
  }
  window.addEventListener('hashchange',silence);
  window.addEventListener('pagehide',silence);
  document.addEventListener('visibilitychange',silence);
  function sound(index,catching){
    if(document.hidden||market.inert||navigator.userActivation?.hasBeenActive===false)return;
    const vent=getClip('duct-vent');
    if(vent.paused){
      vent.loop=true;
      audioContext?.resume();
      vent.play().catch(()=>{});
    }
    if(index===previous||index<0)return;
    const cycle=Math.floor(distance/stride);
    if(index===1)playClip('duct-cloth',.83+.06*(cycle%4));
    if(index===3&&cycle%2===0)playClip('duct-creak',.78+.07*(cycle%3));
    if(index===5&&catching)playClip('duct-plush',.88);
  }
  const eyes=[[121,155,113],[740,774,113],[113,148,430],[718,752,429],[99,134,775],[725,760,732]];
  function expression(frame,look,blink){
    const [left,right,y]=eyes[frame];
    for(const x of [left,right]){
      const rx=x===left?8:15;
      ctx.fillStyle='#fffcf8';
      ctx.beginPath();ctx.ellipse(x,y+2,rx,11,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#110d11';
      ctx.beginPath();ctx.arc(x-3+look*4,y+1+look*7,5.3,0,Math.PI*2);ctx.fill();
      if(blink>0){
        ctx.save();
        ctx.beginPath();ctx.ellipse(x,y+1,rx+2,15,0,0,Math.PI*2);ctx.clip();
        ctx.fillStyle='#ffdfbf';ctx.strokeStyle='#160f10';ctx.lineWidth=3;
        const h=y-14+blink*17;
        ctx.fillRect(x-22,y-16,44,16+h-y);
        ctx.fillRect(x-22,y+16-13*blink,44,16);
        ctx.beginPath();ctx.moveTo(x-rx-2,h);ctx.quadraticCurveTo(x,h+4,x+rx+2,h);ctx.stroke();
        ctx.restore();
      }
    }
  }
  function draw(now,walking){
    const sheet=picture('kriechen.webp');
    if(!sheet.naturalWidth)return;
    if(walking)stopped=0;
    else if(!stopped)stopped=now;
    const idle=walking?0:now-stopped;
    const index=walking?Math.floor(distance%stride*6/stride):-1;
    const catching=Math.floor(distance/stride)%4===2;
    sound(index,catching);previous=index;
    const frame=walking?index:3;
    const [l,t,r,b,ground,center,gx,gy]=frames[frame];
    const beat=distance/stride*Math.PI*2;
    const lag=walking&&catching&&index===4;
    const pull=walking?Math.sin(beat-1.6)*.045+(lag ? .105 : 0):0;
    const time=idle%10500;
    const pulse=(at,width)=>Math.max(0,Math.min(1,(width-Math.abs(time-at))/240));
    const look=pulse(2600,900)-pulse(8050,1200);
    ctx.save();ctx.translate(player.x,floor);ctx.scale(-player.face*scale,scale);
    // Hold back for a seam, then catch up without changing the controls.
    const step=distance%stride*6/stride;
    const delay=walking&&catching?Math.max(0,1-Math.abs(step-5))*31:0;
    ctx.translate(-center+delay,-ground);
    ctx.lineJoin='round';ctx.lineCap='round';
    const drawCell=()=>ctx.drawImage(sheet,l,t,r-l,b-t,l,t,r-l,b-t);
    // Pivot the soft body just below the fingers. Keep the sleeve intact.
    const bottom=gy+17;
    const tail=gx+88;
    const toy=new Path2D();
    toy.moveTo(gx-77,gy-7);toy.lineTo(gx-32,gy-7);
    toy.lineTo(gx-16,bottom);toy.lineTo(gx+26,bottom);
    toy.lineTo(tail,ground-26);toy.lineTo(tail,b);toy.lineTo(gx-77,b);toy.closePath();
    if(walking){
      const outside=new Path2D(toy);outside.rect(l,t,r-l,b-t);
      ctx.save();ctx.clip(outside,'evenodd');drawCell();ctx.restore();
      ctx.save();ctx.translate(gx,bottom);ctx.rotate(pull);ctx.translate(-gx,-bottom);
      ctx.clip(toy);drawCell();ctx.restore();
    }else drawCell();
    const blink=Math.max(0,1-Math.abs(time-1420)/110,1-Math.abs(time-4820)/110,1-Math.abs(time-9300)/115);
    expression(frame,look,blink);
    // A loose lock settles just after the shoulders stop.
    const [left,,eyeY]=eyes[frame];
    const sway=walking?Math.sin(beat-.8)*8:Math.exp(-idle/320)*Math.sin(idle*.016)*8;
    ctx.beginPath();ctx.moveTo(left-13,eyeY-25);
    ctx.bezierCurveTo(left-26,eyeY-7,left-19+sway,eyeY+18,left-28+sway,eyeY+34);
    ctx.quadraticCurveTo(left-12+sway,eyeY+17,left-13,eyeY-25);
    ctx.fillStyle='#201a1e';ctx.strokeStyle='#0c090a';ctx.lineWidth=2;ctx.fill();ctx.stroke();
    ctx.restore();drawHitFeedback(now);
  }
  return {active,limit,floor,advance,draw};
})();
