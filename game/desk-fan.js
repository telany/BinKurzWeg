// Guard room. The metal grille stays fixed while the rotor spins behind it.
const deskFan=(()=>{
  let running,angle,speed,last,started;
  let sound;
  function silence(){
    if(!sound)return;
    const {gain,hum,air}=sound,t=gain.context.currentTime;
    gain.gain.setTargetAtTime(0,t,.02);
    hum.stop(t+.12);
    air.stop(t+.12);
    sound=null;
  }
  window.addEventListener('pagehide',silence);
  window.addEventListener('hashchange',silence);
  document.addEventListener('visibilitychange',silence);

  function motor(){
    if(!speed || document.hidden || !soundSlider.valueAsNumber)return silence();
    if(!sound){
      const bus=gameAudio.sound(),ac=bus.context;
      const gain=ac.createGain(),hum=ac.createOscillator(),air=ac.createBufferSource();
      const filter=ac.createBiquadFilter(),trim=ac.createGain();
      const noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      air.buffer=noise;
      air.loop=true;
      filter.type='lowpass';
      filter.Q.value=-4;
      trim.gain.value=.12;
      gain.gain.value=0;
      air.connect(filter).connect(gain);
      hum.connect(trim).connect(gain);
      gain.connect(bus);
      hum.start();
      air.start();
      sound={gain,filter,hum,air};
    }
    const {gain,filter,hum}=sound,t=gain.context.currentTime;
    const rpm=speed/13;
    hum.frequency.setTargetAtTime(57+62*rpm,t,.04);
    filter.frequency.setTargetAtTime(260+700*rpm,t,.04);
    gain.gain.setTargetAtTime(.071*rpm*(1+.045*Math.cos(4*angle)),t,.025);
  }
  function reset(){
    silence();
    running=false;
    angle=speed=last=0;
    started=-Infinity;
  }
  reset();
  function hit(x,y){
    return ((x-536)/72)**2+((y-455)/68)**2<1 ||
      (x>=463 && x<=555 && y>=486 && y<=565);
  }
  function toggle(){
    player.face=player.x<516 ? 1 : -1;
    running=!running;
    if(running)started=performance.now();
    return true;
  }
  const blade=new Path2D('M-6 4 Q-34 -43 -12 -51 Q8 -60 22 -45 Q28 -37 6 3Z');
  function rotor(){
    ctx.save();
    ctx.translate(553,455);
    ctx.scale(.73,1);
    const shade=ctx.createRadialGradient(-16,-23,3,0,0,59);
    shade.addColorStop(0,'#614a36');shade.addColorStop(1,'#211b1e');
    ctx.fillStyle=shade;
    ctx.beginPath();ctx.arc(0,0,57,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.rotate(angle);
    const brass=ctx.createLinearGradient(-18,-45,15,-8);
    brass.addColorStop(0,'#f3d09a');brass.addColorStop(.5,'#b58759');brass.addColorStop(1,'#805237');
    ctx.fillStyle=brass;ctx.lineWidth=2;ctx.strokeStyle='#170f12';
    for(let i=0;i<4;i++){
      ctx.fill(blade);ctx.stroke(blade);
      ctx.rotate(Math.PI/2);
    }
    ctx.restore();
    for(let i=0;i<12;i++){
      ctx.rotate(Math.PI/6);ctx.beginPath();
      ctx.moveTo(0,0);ctx.lineTo(0,58);
      ctx.strokeStyle='#241819';ctx.lineWidth=1.5;ctx.stroke();
    }
    for(const r of [12,22,32,42,52,57]){
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);
      ctx.lineWidth=r===57?4:1.6;ctx.strokeStyle='#180f11';ctx.stroke();
      ctx.beginPath();ctx.arc(0,0,r-1,3.3,5.3);
      ctx.lineWidth=1;ctx.strokeStyle='#e2bf8a';ctx.stroke();
    }
    ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);
    ctx.fillStyle='#be8953';ctx.fill();
    ctx.beginPath();ctx.arc(0,0,6,0,Math.PI*2);
    ctx.fillStyle='#302120';ctx.fill();
    ctx.restore();
    ctx.fillStyle=running?'#ffe481':'#412c20';
    ctx.fillRect(531,549,5,4);
  }
  function sheet(i,t){
    if(t<=0||t>=1)return;
    const u=t*t*(3-2*t), lift=Math.sin(t*Math.PI);
    const flutter=Math.sin(t*13+i);
    const x=635+(93+i*48)*u+15*flutter*lift;
    const y=532+18*u-(134-i*26+16*flutter)*lift;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.05+(flutter*.6-.18)*lift);
    ctx.scale(.92,.26+lift*(.54+.19*Math.cos(t*18)));
    const curl=18*flutter*lift;
    ctx.beginPath();ctx.moveTo(-41,-22);
    ctx.quadraticCurveTo(-3,-22+curl,40,-23);
    ctx.lineTo(42,21);ctx.quadraticCurveTo(2,20+curl,-39,22);ctx.closePath();
    ctx.fillStyle=['#ffe9be','#f5d4aa','#fff2ce'][i];ctx.fill();
    ctx.strokeStyle='#38211b';ctx.lineWidth=2.6;ctx.stroke();
    ctx.strokeStyle='#b79877';ctx.lineWidth=1;
    for(let j=-12;j<=6;j+=6){
      ctx.beginPath();ctx.moveTo(-30,j);ctx.quadraticCurveTo(0,j+curl,25,j);ctx.stroke();
    }
    ctx.restore();
  }
  function draw(now){
    const dt=clamp((now-last)/1000,0,.08);
    last=now;
    speed+=((running?13:0)-speed)*(1-Math.exp(-dt*(running?4:2.7)));
    if(speed<.015)speed=0;
    angle=(angle+dt*speed)%(2*Math.PI);
    motor();
    rotor();
    for(let i=0;i<3;i++)sheet(i,(now-started-170-i*215)/(1440+i*120));
  }
  return {hit,toggle,reset,draw};
})();
