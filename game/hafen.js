// Persistent shortcuts within chapter 3 and the North Sea rescue flight.
const storm=(()=>{
  const link=document.querySelector('#next-front');
  const goal=1000;
  const progress=new Set();
  // Older saves recorded the two visits but had no finish flag.
  try{
    if(localStorage.getItem('bkw.done.drive')===null){
      const travelled=['provence','kirchplatz'].every(id=>localStorage.getItem('bkw.visited.'+id)==='1');
      localStorage.setItem('bkw.done.drive',travelled?'1':'0');
    }
  }catch{}
  for(const key of ['drive','2042']){
    try{if(localStorage.getItem('bkw.done.'+key)==='1')progress.add(key)}catch{}
  }
  function save(key){
    progress.add(key);
    try{localStorage.setItem('bkw.done.'+key,'1')}catch{}
  }
  const unlocked=()=>progress.has('2042');
  function shortcuts(){
    const skip=room==='provence'&&progress.has('drive');
    link.hidden=!skip&&!(room==='kirchplatz'&&unlocked());
    link.textContent=skip?'Fahrt überspringen':'2042 →';
    link.onclick=()=>{location.hash=skip?'kirchplatz':'hafen'};
  }
  function finishSquare(){
    save('2042');shortcuts();
    document.querySelector('.controls span').textContent='2042 freigeschaltet!';
    link.animate([{background:'#68ffe8',color:'#112533'},{background:'transparent'}],{duration:1600});
  }
  const route=[[257,745],[574,555],[762,421],[1103,528],[1395,693]];
  const calls=[
    'Lany an Tanya! Mein Container schwimmt!',
    'Gut. Jetzt links am Feuer vorbei.',
    'Dein anderes Links!',
    'Ich sehe den Kran. Und sehr viel Wasser.',
    'Noch ein Stück. Ich halte die Luft an!',
    'Du wolltest Salz? Ich hab die ganze Nordsee mitgebracht.',
  ];
  let time,step,miss,art,intro;
  const mint='#61ffda',orange='#ffac55';
  function prepare(){
    shortcuts();
    if(room!=='hafen')return;
    intro=picture('hafen-intro');
    art=picture('hafen');
    time=-3.2;step=0;miss=-1;
    canvas.style.cursor='crosshair';
    canvas.setAttribute('aria-label','Sturmflut 2042. Klicke den Funkpunkt an, wenn sich die Kreise treffen.');
    document.querySelector('#punch').textContent='Zum Kirchplatz';
    document.querySelector('.controls span').textContent='Funkpunkt anklicken, wenn sich die Kreise treffen';
  }
  const radius=()=>36+68*(1+Math.cos(time*(2.5+.32*step)))/2;
  function select(x,y){
    if(time<0){time=0;return}
    if(step===route.length){step=0;time=0;miss=-1;return}
    const [tx,ty]=route[step];
    if(Math.hypot(tx-x,ty-y)>90)return;
    if(radius()>54){miss=time+.6;return}
    step++;miss=-1;
  }
  function text(str,x,y,size,color='#efffff'){
    ctx.fillStyle=color;ctx.font='bold '+size+'px system-ui';ctx.fillText(str,x,y);
  }
  function draw(dt){
    ctx.save();
    ctx.fillStyle='#061d25';ctx.fillRect(0,0,1672,941);
    if(!art.naturalWidth || (time<0 && !intro.complete)){ctx.restore();return}
    time+=dt;
    ctx.drawImage(time<0 && intro.naturalWidth ? intro : art,0,0,1672,941);
    ctx.strokeStyle='#c9ffff66';ctx.lineWidth=1.6;ctx.beginPath();
    for(let i=0;i<230;i++){
      const y=(i*127+time*830+4000)%1000-35;
      const x=(i*307-y*.39+1900)%1750;
      ctx.moveTo(x,y);ctx.lineTo(x-9,y+24);
    }
    ctx.stroke();
    ctx.textAlign='left';
    if(time<0){
      const fade=ctx.createRadialGradient(220,820,100,220,820,515);
      fade.addColorStop(0,'#00141ec9');fade.addColorStop(1,'transparent');
      ctx.fillStyle=fade;ctx.fillRect(0,300,740,641);
      text('2042   /   NORDSEE',62,655,30,mint);
      text('STURMFLUT',56,749,86);
      text('Drohneneinsatz · Rufzeichen LANY',62,800,29,mint);
      text('Klick zum Start',62,879,25);
      ctx.restore();return;
    }
    ctx.fillStyle='#031b24e8';ctx.fillRect(40,38,420,98);ctx.fillRect(40,815,1592,86);
    text('2042   /   FUNKVERBINDUNG',65,76,23,mint);
    text(step+' / '+route.length+'   Signale gesichert',65,115,29);
    text('LANY',68,869,30,mint);text(calls[step],195,869,31);
    ctx.lineWidth=4;ctx.strokeStyle=mint;ctx.beginPath();
    for(const [x,y] of route.slice(0,step))ctx.lineTo(x,y);
    ctx.stroke();
    for(const [x,y] of route.slice(0,step))oval(x,y,10,10,mint,0,false);
    ctx.textAlign='center';
    if(step===route.length){
      ctx.fillStyle='#031b24e8';ctx.fillRect(450,360,772,190);
      text('Lany an Bord!',836,450,58,mint);
      text('Klick für einen neuen Flug',836,507,29);
    }else{
      const [x,y]=route[step],r=radius(),ready=r<=54;
      const color=ready?mint:orange;
      ctx.lineWidth=5;ctx.strokeStyle=color;
      oval(x,y,45,45,'#011520cc');oval(x,y,r,r,'transparent');
      text('0'+(step+1),x,y+11,31,color);
      ctx.fillStyle='#031b24ed';ctx.fillRect(x-106,y-158,212,44);
      text(ready?'JETZT':miss>time?'NOCH MAL':'ANPEILEN',x,y-127,23,color);
    }
    ctx.restore();
  }
  return {goal,unlocked,finishDrive:()=>save('drive'),finishSquare,prepare,draw,select};
})();
