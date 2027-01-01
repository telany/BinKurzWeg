// The cutscene uses the same renderer as the standalone choreography viewer.
const partyRadio=(()=>{
  let active=false, track, layer, clip, performanceView, leaving, started, session=0;
  const near=()=>Math.abs(player.x-1256)<165;
  const hit=(x,y)=>(x>=1195&&x<=1320&&y>=480&&y<=615) ||
    (x>=1120&&x<=1390&&y>=374&&y<=444);

  const tracks=[
    {file:'game/party-radio.mp3',offset:12},
    {file:'game/trumpet.mp3',offset:0,routine:trumpetRoutine}
  ];
  let next=0;
  function enter(){
    next=Math.floor(Math.random()*tracks.length);
  }
  async function prepare(song){
    const layer=document.createElement('canvas');
    layer.width=1672;layer.height=941;
    const url=gameAsset(song.file);
    const performanceView=await createPartyDance(layer,picture('tanya-telany'),picture('partybad.webp'),roomDoors.background('partybad'),{...song.routine,props:anstalt.drawBalloon});
    let source=url;
    if(location.protocol!=='file:'){
      const response=await fetch(url);
      if(!response.ok)throw new Error('Radio unavailable');
      const blob=await response.blob();
      source=URL.createObjectURL(blob);
      performanceView.readAccents(blob).catch(()=>{});
    }
    const audio=new Audio(source);
    audio.onended=()=>{if(audio===clip)leave();};
    audio.onerror=()=>{if(active && audio===clip)fail();};
    return {layer,performanceView,clip:audio};
  }
  function finish(){
    if(!active)return;
    session++;
    active=false;
    clip?.pause();
    keys.clear(); pointer=null;
    lastAction=performance.now();
    market.querySelector('.controls').inert=false;
    market.querySelector('.controls').style.visibility='';
    if(room==='partybad')canvas.focus({preventScroll:true});
    syncMusic();
  }
  function leave(){
    if(!active||leaving)return;
    if(!started)return finish();
    leaving=performance.now();
  }
  function fail(){
    finish();
    track.ready=null;
    courtyardSay('Tanya: Kein Empfang. Versuch’s noch mal.');
  }
  async function start(){
    if(active||room!=='partybad')return;
    const id=++session;
    active=true;
    started=leaving=0;
    pointer=null; keys.clear(); speech.until=0;
    market.querySelector('.controls').inert=true;
    market.querySelector('.controls').style.visibility='hidden';
    syncMusic();
    try{
      track=tracks[next];
      clip=null;
      track.ready??=prepare(track);
      const view=await track.ready;
      if(session!==id)return;
      ({clip,layer,performanceView}=view);
      clip.volume=Number(document.querySelector('#music').value)/100*.4;
      clip.currentTime=track.offset;
      await clip.play();
      if(session===id){
        next=(next+1)%tracks.length;
        started=performance.now();
      }
    }catch{
      if(session===id)fail();
    }
  }
  function draw(now){
    if(!active)return;
    lastAction=now;
    const alpha=leaving?1-(now-leaving)/450:started?(now-started)/450:0;
    if(leaving&&alpha<=0){finish();return;}
    if(started){
      const time=Math.max(0,clip.currentTime-track.offset);
      if(time>=performanceView.silence)leave();
      if(time>=performanceView.finish){
        Object.assign(player,{x:1256,y:843,face:1});
        performanceView.returnToRadio(Math.min(time,performanceView.silence)-performanceView.finish);
      }else performanceView.draw(time);
      ctx.save();
      ctx.globalAlpha=clamp(alpha,0,1);
      ctx.drawImage(layer,0,0);
      ctx.restore();
      if(leaving)clip.volume=Math.min(clip.volume,.4*Math.max(0,alpha));
    }
    ctx.save();
    ctx.fillStyle='#221628cf';ctx.beginPath();ctx.roundRect(1330,862,315,56,22);ctx.fill();
    ctx.fillStyle='#fff0cc';ctx.font='bold 25px Georgia';ctx.textAlign='center';
    ctx.fillText(started?'Zurück zum Spiel · Esc':'Radio startet …',1488,899);
    ctx.restore();
  }
  window.addEventListener('keydown',e=>{
    if(!active)return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();leave();}
  },true);
  window.addEventListener('pointerdown',e=>{
    if(!active)return;
    e.stopImmediatePropagation();
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*canvas.width/box.width;
    const y=(e.clientY-box.top)*canvas.height/box.height;
    if(x>=1310&&y>=840)leave();
  },true);
  window.addEventListener('hashchange',finish);
  document.addEventListener('visibilitychange',()=>{
    if(!active||!started)return;
    if(document.hidden)clip.pause();
    else clip.play().catch(finish);
  });
  return {enter,start,draw,near,hit,active:()=>active};
})();
