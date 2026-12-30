const square=(()=>{
const assets=['platz','posten','schuetzen','sani','sani-piks','pflaster','flugzeuge','platz-bluete'];
let town,guards,gunners,medic,syringe,pavement,planes,flower,ambient,seconds;
const bloom={x:567,y:864};
const sounds=new Map();
const lines=[
  'Nicht bewegen. Ich hab das im Chat gelesen.',
  'Auf drei. EINS!',
  'Keine Sorge. Ich hab beim Tierarzt zugeguckt.',
  'Jetzt kommt der Teil, wo du mir vertraust.',
  'Der Chat hat für die große Nadel gestimmt.',
  'Ich hab die Packungsbeilage überflogen!'
];
let lastLine='';
function preload(){assets.forEach(picture)}
function prepare(){
  [town,guards,gunners,medic,syringe,pavement,planes,flower]=assets.map(picture);
  canvas.style.cursor='crosshair';
  seconds=0;
  reset();
}
function stop(){
  canvas.style.cursor='';
  ambient?.pause();
  for(const clip of sounds.values())clip.pause();
}
function sound(name,rate=1){
  if(!soundSlider.valueAsNumber)return;
  if(!sounds.has(name))sounds.set(name,effect(name));
  const clip=sounds.get(name);
  clip.preservesPitch=false;clip.playbackRate=rate;clip.currentTime=0;
  clip.play().catch(()=>{});
}
function front(){
  ambient??=effect('front');
  ambient.loop=true;ambient.volume=.36;
  audioContext?.resume();
  ambient.play().catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{
  if(room!=='kirchplatz')return;
  if(document.hidden)ambient?.pause();
  else if(mode==='play')front();
});
// Painted silhouettes in the same 1672 by 941 coordinates as the town.
const pots=[
  [1618,603,22,'M1602 553H1636V610H1602Z'],
  [476,688,47,'M455 577L489 579 518 630 501 662 501 700 455 700Z'],
  [653,671,44,'M612 627L628 596 658 592 692 608 674 634 683 647 675 677 629 675Z'],
  [707,678,43,'M674 634L692 608 723 609 742 637 730 650 725 682 687 683 683 647Z'],
  [991,682,46,'M938 644L954 603 999 588 1023 605 1016 631 1025 646 1014 688 969 690Z'],
  [1050,673,47,'M1023 605L1049 583 1093 606 1088 642 1076 680 1030 680 1025 646 1016 631Z'],
  [1224,604,39,'M1195 544L1248 537 1256 566 1243 578 1236 609 1206 609 1202 574Z'],
  [954,571,33,'M930 535L957 519 978 536 968 573 941 575Z'],
  [978,575,18,'M971 541L987 538 989 577 969 577Z'],
  [916,550,19,'M901 510H929V554H907Z'],
  [1290,553,17,'M1273 526H1307V554H1273Z'],
  [1406,553,16,'M1390 526H1422V554H1390Z'],
  [1536,603,36,'M1496 530L1557 527 1557 610 1522 610 1518 593 1501 593 1501 563 1496 562Z']
].map(([x,y,r,path])=>({x,y,r,mask:new Path2D(path)}));
function smash(pot){
  sound('scherben',.9+Math.random()*.2);
  pot.at=t;
  pot.bits=Array.from({length:19},(_,i)=>({
    x:(Math.random()-.5)*pot.r*2.7, h:pot.r*(.5+Math.random()*1.7),
    size:pot.r*(.07+Math.random()*.12),spin:Math.random()*14,
    color:pick(i<13?['#c86c37','#8d4526','#f59b5a']:['#55762b','#d64664','#805398'])
  }));
}
function drawPots(){
  for(const p of pots){
    if(!p.bits)continue;
    c.save();c.clip(p.mask);
    c.drawImage(pavement,0,0);c.restore();
    for(const bit of p.bits){
      const u=Math.min(1,(t-p.at)*1.8);
      c.save();
      c.translate(p.x+bit.x*u,p.y-p.r*.55*(1-u)-4*bit.h*u*(1-u)+bit.x*.11);
      c.rotate(bit.spin*u);
      c.scale(bit.size,bit.size*(1-.46*u));
      c.fillStyle=bit.color;c.strokeStyle='#4e291c';c.lineWidth=.21;
      c.beginPath();c.moveTo(-1,-.8);c.lineTo(.9,-.3);c.lineTo(.35,1);c.closePath();c.fill();c.stroke();
      c.restore();
    }
  }
}
const spots=[
  [130,296,104],[1153,358,85],[548,463,74],[1494,350,98],
  [331,602,100],[1469,568,81],[1346,699,124],[454,363,97,1],
  [335,303,92],[1312,355,90],[131,605,107],[708,533,69],
  [725,725,139],[1203,699,129],[1046,485,86,-1],
  [1019,732,78],[239,719,124]
];
const hint=document.querySelector('.controls span');
const c=document.querySelector('#market canvas').getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let enemies,points,hp,ammo,rescues,t,mode,fx,help,flash,shield;
const pick=a=>a[Math.floor(Math.random()*a.length)];
function spawn(index,type,delay=0){
  const [x,y,w,side=0]=spots[index];
  return {index,type,x,y,w,side,born:t+delay,end:t+delay+3+Math.random()*2,down:null};
}
function reset(){
  provenceMusic.play('french-fog');
  for(const p of pots)p.bits=null;
  t=points=flash=shield=0;
  hp=100; ammo=12; rescues=2; help=null; mode='ready';fx=[];
  enemies=[3,0,1,5,4,0,2,2].map((type,i)=>spawn(i,type,-.4));
  hint.textContent=storm.unlocked()?'Erster Treffer startet die Runde.':storm.goal+' Punkte für 2042 · Erster Treffer startet die Runde.';
}

function label(str,x,y,size,color='#fff5df'){
  c.font='900 '+size+'px system-ui';
  c.textAlign='center';c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#191713';
  c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y);
}
function shot(e){
  e.down=t;
  sound('schuss',.7);flash=.25;hp-=25;
  fx.push({x:e.x+e.side*e.w*.42,y:e.y-e.w*.35,text:'✹',at:t});
  if(hp<=0){
    if(rescues===0){mode='lost';help=null;ambient?.pause();return}
    rescues--;
    lastLine=pick(lines.filter(line=>line!==lastLine));
    help={revive:true,start:t,duration:2.95};
  }
}
function update(dt){
  t+=dt;
  if(help&&!help.played&&t-help.start>=(help.revive?1.7:.77)){
    sound(help.revive?'piks':'magazin');help.played=true;
  }
  if(t>=45&&!help?.revive){t=45;help=null;mode='finished';ambient?.pause();return}
  if(help&&t-help.start>=help.duration){
    if(help.revive){hp=100;shield=t+2}
    ammo=12;help=null;
  }
  for(const [i,e] of enemies.entries()){
    if(e.down!==null){
      if(t-e.down>.28){
        const free=spots.map((_,j)=>j).filter(j=>!enemies.some(a=>a.index===j));
        enemies[i]=spawn(pick(free),Math.floor(Math.random()*6),.15+Math.random()*.55);
      }
    }else if(t>=e.end){
      if(e.type>=3&&!help?.revive&&t>=shield){
        shot(e);
        if(mode==='lost')return;
      }else e.down=t;
    }
  }
  flash=Math.max(0,flash-dt);
  fx=fx.filter(f=>t-f.at<.55);
}
function drawEnemy(e){
  const {x,y,w,side,type}=e;
  if(t<e.born)return;
  const progress=e.down===null?Math.min(1,(t-e.born)/.24):Math.max(0,1-(t-e.down)/.22);
  const img=type>=3?gunners:guards, sw=img.width/3;
  c.save();
  c.translate(x,y);
  c.beginPath();c.rect(side===1?0:side===-1?-w:-w/2,-w,w,w);c.clip();
  if(side){
    c.scale(side,1);c.translate((progress-.52)*w,-.52*w);c.rotate(1.02);
  }else c.translate(0,(.5-progress)*w);
  c.drawImage(img,type%3*sw,0,sw,img.height,-w/2,-w/2,w,w);
  c.restore();
  const left=e.end-t;
  if(type>=3&&e.down===null&&left<1.8&&!help?.revive&&t>=shield){
    const cx=x+side*w*.5;
    c.beginPath();c.arc(cx,y-w-19,18,-Math.PI/2,Math.PI*(2*left/1.8-.5));
    c.lineWidth=7;c.strokeStyle='#ff303e';c.stroke();
    label('!',cx,y-w-9,28);
  }
}
// Follow the original two streams of smoke and the fountain's painted arcs.
let skyPatch;
function paintSky(){
  if(skyPatch)return skyPatch;
  skyPatch=document.createElement('canvas');
  skyPatch.width=300;skyPatch.height=105;
  const brush=skyPatch.getContext('2d');
  const sky=brush.createLinearGradient(0,20,0,90);
  sky.addColorStop(0,'#7eb4f9');sky.addColorStop(1,'#a1c7fc');
  brush.fillStyle=sky;
  brush.filter='blur(7px)';
  brush.translate(-545,-60);
  const band=new Path2D('M565 130L680 87 746 77 817 96 815 118 735 137 688 129 606 150 564 145Z');
  for(let i=0;i<3;i++)brush.fill(band);
  return skyPatch;
}
function flyPast(c,s){
  if(!planes.naturalWidth)return;
  const slope=.027;
  const row=planes.naturalHeight/2;
  for(let i=1;i>=0;i--){
    const x=230+(s*94+470-i*96)%1370;
    const width=i ? 56 : 75;
    const height=width*row/planes.naturalWidth;
    c.save();
    c.translate(x,128+(x-450)*slope+i*11);
    c.rotate(Math.atan(slope));
    const tail=-width*.46;
    const trail=c.createLinearGradient(-width*2.35,0,tail,0);
    trail.addColorStop(0,'#ffffff00');
    trail.addColorStop(1,'#fffefad9');
    c.strokeStyle=trail;
    c.lineWidth=width*.028;
    c.beginPath();c.moveTo(-width*2.35,0);c.lineTo(tail,0);c.stroke();
    c.imageSmoothingQuality='high';
    c.drawImage(planes,0,i*row,planes.naturalWidth,row,-width/2,-height*.54,width,height);
    c.restore();
  }
}
const skyline=new Path2D(
  'M452 93H1320V120L1280 128 1228 150 1227 116 1208 103 1187 111 1189 165 '+
  '1175 146 1170 118 1158 158 1147 140 1138 173 1086 156 1085 72 1054 44 1023 72 1025 168 '+
  '1012 175 1012 133 955 100 884 134 894 144 894 195 880 167 870 195 856 174 848 200 '+
  '669 206 654 186 665 171 658 164 636 190 611 159 602 168 625 198 578 198 572 174 564 205 '+
  '550 187 538 152 524 179 509 170 500 190 494 187 494 129 478 120 460 130 460 163 452 160Z');
function landscape(c,s){
  c.drawImage(town,0,0);
  c.save();
  // Blend over the stationary silhouettes and trails with a soft band of sky.
  c.drawImage(paintSky(),545,60);
  // The roof, cypresses, mill and clock tower occlude the whole formation.
  c.clip(skyline);
  flyPast(c,s);
  c.restore();
  for(const [x,y,length] of [[704,218,82],[811,201,112],[1106,165,89]]){
    for(let i=0;i<24;i++){
      const u=(s*.22+i/24)%1;
      const px=x+u*length*.86+Math.sin(i*19+s*2)*4, py=y-u*length;
      const r=6+u*11;
      const g=c.createRadialGradient(px,py,0,px,py,r);
      g.addColorStop(0,i%2?'#38364b88':'#928e98aa');g.addColorStop(1,'#453f5500');
      c.globalAlpha=1-u;c.fillStyle=g;c.fillRect(px-r,py-r,2*r,2*r);
    }
    c.globalAlpha=1;
    for(let i=0;i<10;i++){
      const u=(s*1.6+i*.31)%1;
      c.fillStyle=i%2?'#ff8b38':'#fff296';c.globalAlpha=1-u;
      c.beginPath();c.ellipse(x+i*1.8-9+u*10,y-u*18,2,6*(1-u),.5,0,7);c.fill();
    }
    c.globalAlpha=1;
  }
  for(const side of [-1,1]){
    for(let i=0;i<6;i++){
      const x=843+side*(42+i*5);
      c.strokeStyle='#e7fcffab';c.lineWidth=1.6;
      c.setLineDash([6+i,5,2,8]);c.lineDashOffset=-s*(75+i*5)-i*13;
      c.beginPath();c.moveTo(843+side*(35+i*2),501);
      c.quadraticCurveTo(x,504,x+side*7,582);c.stroke();
    }
    c.setLineDash([]);
    for(let i=0;i<30;i++){
      const u=(i*.217+s*1.9)%1;
      c.fillStyle='#fffeeedd';c.fillRect(843+side*(43+i*1.4+5*u),582-9*Math.sin(u*Math.PI)+i%5,2,2);
    }
  }
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function reviveView(){
  const u=t-help.start;
  const tilt=smooth(u/.56)*(1-smooth((u-2.27)/.65));
  // Pitch toward the sky, then fall back to the original aim.
  const scale=1+tilt*1.25;
  c.translate(836,0);c.scale(scale,scale);c.translate(-836,0);
  if(!reduced.matches){
    c.translate(0,-18*tilt);c.rotate(-.05*tilt);
  }
}
function drawHelp(){
  const u=t-help.start;
  if(!help.revive){
    const peek=smooth(u/.27)*(1-smooth((u-.83)/.37));
    c.save();c.translate(92,950-164*peek);c.rotate(-.09+.13*Math.sin(u*5));
    c.drawImage(medic,-105,-12,215,215);c.restore();
    const p=smooth((u-.36)/.64);
    if(p>0&&p<1){
      c.save();c.translate(161+1335*p,854-190*Math.sin(Math.PI*p)+22*p);
      c.rotate(p*6.28);c.fillStyle='#384032';c.fillRect(-43,-25,86,50);
      label('+12',0,10,28,'#ffd57b');c.restore();
    }
    return;
  }
  const enter=smooth((u-.43)/.48),exit=smooth((u-2.12)/.5);
  const jab=smooth((u-1.6)/.14)*(1-smooth((u-1.81)/.33));
  const size=795+400*jab;
  c.save();
  c.translate(853+320*(1-enter)-55*jab,975-808*enter+845*exit+58*jab);
  c.rotate(.035-.10*jab);
  c.drawImage(syringe,-size*.52,0,size,size);
  c.restore();
  if(u>.47&&u<2.35)label(lastLine,836,115,44);
  if(u>1.7&&u<1.92){
    c.fillStyle='rgba(255,218,237,'+(.73*(1-(u-1.7)/.22))+')';
    c.fillRect(0,0,1672,941);
  }
}
function draw(dt){
  if(![town,guards,gunners,medic,syringe,pavement].every(img=>img.naturalWidth)){
    c.fillStyle='#192330';c.fillRect(0,0,1672,941);label('Kirchplatz …',836,472,40);return;
  }
  seconds+=dt;
  c.save();
  if(mode==='play'&&!document.hidden)update(dt);
  c.save();
  if(help?.revive)reviveView();
  landscape(c,seconds);
  drawPots();
  for(const e of enemies)drawEnemy(e);
  if(flower.naturalWidth && inventory.pickedFlowerX()==null){
    oval(bloom.x+3,bloom.y+32,23,5,'#40241666',-.08,false);
    c.drawImage(flower,bloom.x-27,bloom.y-11,54,54);
  }
  for(const f of fx)label(f.text,f.x,f.y-(t-f.at)*120,54,'#ffde65');
  c.restore();
  if(flash>0||help?.revive){
    const g=c.createRadialGradient(836,470,180,836,470,850);
    g.addColorStop(0,'transparent');g.addColorStop(1,'#a30000cf');
    c.fillStyle=g;c.fillRect(0,0,1672,941);
  }
  const left=help&&!help.revive?208:22;
  c.fillStyle='#111c1aeb';
  for(const [x,y,w] of [[22,20,280],[1390,20,260],[left,839,389],[1335,839,315]]){
    c.beginPath();c.roundRect(x,y,w,76,13);c.fill();
  }
  label(storm.unlocked()?points+' PKT':points+' / '+storm.goal,162,70,37,'#ffda82');
  label('00:'+String(Math.max(0,Math.ceil(45-t))).padStart(2,'0'),1520,73,43);
  label('♥ '+hp,left+95,892,42,hp<=25?'#ff6464':'#ff91ad');
  label('✚ × '+rescues,left+285,891,36,'#a5eac3');
  label(ammo+' / 12',1493,892,44,'#ffda82');
  if(help)drawHelp();
  if(mode==='lost'||mode==='finished'){
    c.fillStyle='#101414b8';c.fillRect(0,0,1672,941);
    label(mode==='lost'?'Game Over':'Kirchplatz gehalten!',836,443,62);
    label(points+' Punkte · Klick für eine neue Runde',836,525,39,'#ffda82');
    if(storm.unlocked())label('Weiter über „2042“',836,594,31,'#78fff0');
  }
  c.restore();
}
function fire(event){
  if(event.button!==0)return;
  if(mode==='lost'||mode==='finished'){reset();return}
  if(help||![town,guards,gunners,medic,syringe,pavement].every(img=>img.naturalWidth))return;
  const r=canvas.getBoundingClientRect();
  const x=(event.clientX-r.left)*1672/r.width,y=(event.clientY-r.top)*941/r.height;
  const target=enemies.find(e=>e.down===null&&t>=e.born&&Math.abs(x-e.x-e.side*e.w*.5)<e.w*.55&&y>e.y-e.w*1.05&&y<e.y+4);
  const pot=pots.find(p=>!p.bits&&c.isPointInPath(p.mask,x,y));
  const {x:cx,y:cy}=bloom;
  const hitFlower=flower.naturalWidth && inventory.pickedFlowerX()==null &&
    ((x-cx)/32)**2+((y-cy-13)/36)**2<=1;
  if(mode==='ready'){
    if(!target&&!pot&&!hitFlower)return;
    front();mode='play';hint.textContent='Rotes Ausrufezeichen? Gleich schießt er!';
  }
  sound('schuss',.97+.08*Math.random());
  ammo--;
  if(hitFlower){
    inventory.pickDandelion(cx);
    sound('flower');
    fx.push({x:cx,y:cy,text:'✿',at:t});
  }else if(pot)smash(pot);
  else if(target){
    target.down=t;
    const n=target.w<100?30:target.w<130?20:10;
    points+=n;
    if(points>=storm.goal&&points-n<storm.goal)provenceMusic.victory();
    if(points>=storm.goal&&!storm.unlocked())storm.finishSquare();
    fx.push({x,y,text:'+'+n,at:t});
  }else fx.push({x,y,text:'·',at:t});
  if(!ammo)help={revive:false,start:t,duration:1.25};
}
return {prepare,preload,stop,draw,fire};
})();
