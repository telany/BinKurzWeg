function dreamSound(name,rate=1) {
  if(soundSlider.valueAsNumber && !document.hidden)playClip('dream-'+name,rate);
}

// The last lake ledge is also the first resting place on the long trail.
function dreamTrail(banks,glow,seed) {
  const regions=[
    ['Blütenhain','#f5b5ff',['„Er lässt im Herbst alles fallen.“','„Nur Hank nicht.“'],
      [-590,-490,-360,-405,-540,-675,-620,-480,-350,-260,-135,-80,-170,-285,-410,-345,-220,-100,30]],
    ['Gläserne Tiefe','#80fcff',['„Wie lange hält er ihn wohl schon?“','„Ob er manchmal daran denkt, loszulassen?“'],
      [160,280,350,240,120,0,-140,-65,65,215,335,390,300,160,20,-90,-205,-340,-490]],
    ['Bernsteinwipfel','#ffb04c',['„Ich glaub, ich würd auch gern mal so gehalten werden.“'],
      [-610,-760,-895,-1020,-935,-830,-705,-750,-860,-990,-1100,-1200,-1300,-1175,-1050,-930,-995,-1110,-1200]],
    ['Polarlichtsee','#9cffe6',['„Manchmal wär ich einfach gerne ein bisschen weg.“','„Nur für einen Moment.“'],
      [-1080,-930,-780,-650,-510,-380,-250,-170,-228,-360,-435,-310,-185,-70,70,165,300,350,240]],
    ['Stiller Wald','#c6b7f9',['„Hank hat doch bestimmt noch ein bisschen Platz neben sich.“'],
      [145,30,-100,-240,-345,-435,-370,-245,-100,30,-85,-205,-320,-450,-610,-750,-620,-495,-365]],
    ['Morgenlicht','#ffdc80',[],
      [-250,-145,-20,85,125,35,-75,-185,-245,-380,-510,-620,-780,-710,-625,-495,-360,-275,-245]]
  ];
  const first=banks.length;
  const points=[0,first-1],items=[],enemies=[],zones=[],gusts=[];
  // Introduce jumpers before the first ranged jellyfish.
  const perches=[3,8,14,5,11,2,12,6,15,4,10,7,13];
  let edge=banks.at(-1)[1];
  regions.forEach(([name,color,line,heights],z)=>{
    const start=edge;
    const base=banks.length;
    points.push(base);
    heights.forEach((y,j)=>{
      const i=banks.length;
      const gap=[185,235,125,290,155,205,250,130,210][(j+z*2)%9];
      const width=j===0||j===18?465:[230,170,325,195,245,290,185][(j*3+z)%7];
      const left=edge+gap;
      edge=left+width;
      banks.push([left,edge,y]);
      const x=(left+edge)/2;
      if ((z===0 && j===9) || (z===2 && [5,9,12].includes(j)) || (z===3 && j===13))
        gusts.push({x,y,z});
      if ([1,4,7,10,13,16].includes(j)) items.push({x,y:y-73,i,z});
      if (j===9) items.push({x,y:y-340,i,z,rare:true});
      const rank=perches.indexOf(j);
      if (rank>=0 && rank<3+2*z) {
        const kind=rank%3===1?'hedgehog':rank%3===2 && z>0?'jelly':'moth';
        enemies.push({x,y:y-75,i,z,kind,wing:kind==='moth' && rank>0});
      }
    });
    zones.push({name,color,line,start,end:edge,base,art:'dream-vale-'+z});
  });
  const key='bkw.dream.trail.1';
  let saved={};
  try {saved=JSON.parse(localStorage.getItem(key))||{}} catch {}
  const found=new Set(Array.isArray(saved.found)?saved.found:[]);
  const freed=new Set();
  const visited=new Set(Array.isArray(saved.visited)?saved.visited:[0]);
  visited.add(0);
  const maxHealth=5,maxLives=7;
  // Travel destinations persist across runs, life rewards only within one run.
  const reached=new Set();
  let restored=-Infinity;
  let health=maxHealth,lives=maxLives,hit=-Infinity,healed=-Infinity;
  let pulse=-Infinity,seen=-1,notice,thought;
  let sparks=[],shots=[],home=0,selection=null;
  let awakened=-Infinity,beacon=null;
  const zoneAt=x=>zones.findLastIndex(z=>x>=z.start);
  const mid=i=>(banks[i][0]+banks[i][1])/2;
  const saves=()=>points.filter(i=>visited.has(i));
  const riding=(x,y)=>gusts.some(g=>Math.abs(g.x-x)<112 && y<=g.y+10 && y>g.y-330);
  function save() {
    try {localStorage.setItem(key,JSON.stringify({found:[...found],visited:[...visited]}))} catch {}
  }
  function startRun() {
    freed.clear();
    reset(0,true);
  }
  function reset(i,replenish=false) {
    for(const e of enemies) {
      e.nextShot=0;
      e.charging=false;
    }
    if(replenish) {
      reached.clear();
      lives=maxLives;
      health=maxHealth;
    }
    reached.add(i);
    restored=hit=healed=pulse=-Infinity;
    sparks=[];shots=[];notice=null;selection=null;
    home=i;
    awakened=-Infinity;beacon=null;
    seen=-1;
    thought=null;
  }
  function scatter(x,y,color,now) {
    for(let i=0;i<32;i++) sparks.push({x,y,color,time:now,a:i*2.4,r:42+i*3});
  }
  function announce(text,now) {notice={text,time:now}}
  function loseLife(now) {
    restored=-Infinity;
    dreamSound('wisp',.52);
    lives--;
    hit=now;
    health=lives ? maxHealth : 0;
    shots=[];
    if(lives) announce(lives===1?'Noch ein Leben.':'Noch '+lives+' Leben.',now);
  }
  function heart(now,lake) {
    if(beacon && now-beacon.time<450)return;
    let goal=null,best=Infinity;
    for(const item of items) {
      if(found.has(item.i))continue;
      const distance=Math.hypot(item.x-player.x,item.y-player.y+70);
      if(distance<best){best=distance;goal=item;}
    }
    if(lake)goal={x:572,y:501};
    if(!goal){announce('Alle Lichtkörner leuchten.',now);return;}
    beacon={goal,time:now};
    dreamSound('chime',1.14);
  }
  function heartPath(now,lakeActive) {
    if(!beacon || selection!==null)return;
    const {goal,time}=beacon,age=now-time;
    if(age>=3000 || (goal.i===undefined ? !lakeActive : found.has(goal.i))){beacon=null;return;}
    const x=player.x,y=player.y-70,dx=goal.x-x,dy=goal.y-y;
    const length=Math.hypot(dx,dy),reach=Math.min(1,270/Math.max(1,length));
    const pink='#ff99cd';
    ctx.save();
    ctx.globalAlpha*=Math.min(1,age/160,(3000-age)/520);
    for(let i=0;i<9;i++){
      const u=(i+age/135)%9/9;
      const px=x+dx*reach*u,py=y+dy*reach*u-30*Math.sin(u*Math.PI);
      glow(px,py,14,.62,pink);
      oval(px,py,2+u,2+u,'#fff6ee',0,false);
    }
    ctx.translate(x+dx*reach,y+dy*reach);
    const beat=1+.13*Math.sin(age/115);
    ctx.scale(beat,beat);
    glow(0,0,45,.85,pink);
    ctx.fillStyle='#fff0fc';
    ctx.beginPath();ctx.moveTo(0,14);
    ctx.bezierCurveTo(-36,-9,-9,-23,0,-10);
    ctx.bezierCurveTo(9,-23,36,-9,0,14);
    ctx.fill();ctx.restore();
  }
  function cast(now) {
    if(now-pulse<650)return;
    dreamSound('wisp',.84);
    pulse=now;
    scatter(player.x,player.y-70,'#adffff',now);
  }
  function update(now,dt,bank,landed,dashing,fell) {
    const x=player.x,y=player.y-70;
    if(fell) {
      loseLife(now);
      return lives===0 ? home : null;
    }
    const z=zoneAt(x);
    if(z!==seen) {
      seen=z;
      if(z>=0) {
        const point=zones[z].base;
        if(!visited.has(point)){visited.add(point);save()}
        thought={lines:zones[z].line,time:now};
        announce(zones[z].name,now);
      }
    }
    // A long leap can skip the first ledge of a region.
    const checkpoint=bank<first && bank!==first-1 ? home : points.findLast(i=>i<=bank);
    if(landed && home!==checkpoint) {
      home=checkpoint;
      awakened=now;
      if(!reached.has(home) && lives<maxLives) {
        lives++;
        restored=now;
      }
      reached.add(home);
      if(home>=first)dreamSound('star',.94);
      if(!visited.has(home)) {
        visited.add(home);save();
        scatter(x,y,'#ffe993',now);
      }
    }
    for(const item of items) {
      if(found.has(item.i)||Math.hypot(x-item.x,y-item.y)>80)continue;
      found.add(item.i);save();
      dreamSound('chime',.95+item.i%4*.055);
      if(item.rare)dreamSound('star');
      scatter(item.x,item.y,'#ffe7a0',now);
      if(found.size===items.length) announce('„Hank, jetzt leuchten sie alle.“',now);
      else if(item.rare) announce('Eine Erinnerung an Seastian.',now);
      else if(found.size===1) announce('Ein Lichtkorn heilt ein Fünftel deiner Gesundheit.',now);
      if(health<maxHealth) {
        health++;
        healed=now;
      }
    }
    function harm() {
      if(now-hit<1550 || dashing || now-pulse<430)return;
      hit=now;
      if(--health===0)loseLife(now);
      else dreamSound('wisp',.64);
      scatter(x,y,'#ff7b99',now);
    }
    for (const e of enemies) {
      if(freed.has(e.i)||Math.abs(e.x-x)>950)continue;
      const {x:ex,y:ey}=dreamFoePose(e,now);
      const distance=Math.hypot(ex-x,ey-y);
      if((distance<335 && now-pulse<410) || (dashing && distance<140)) {
        freed.add(e.i);scatter(ex,ey,'#ffce87',now);
        dreamSound('chime',.78);
        if(freed.size===1) announce('„Du hast dich ja bloß im Dunkeln verirrt.“',now);
      } else if (distance<73) harm();
      else if(e.wing || e.kind==='jelly') {
        if(distance>=620) {e.charging=false;continue;}
        if(now<e.nextShot)continue;
        if(!e.charging) {
          e.charging=true;
          e.nextShot=now+(e.wing?480:900);
          continue;
        }
        e.charging=false;
        e.nextShot=now+2350-170*e.z;
        shots.push(...dreamVolley(e,ex,ey,x,y,now));
      }
    }
    shots=shots.filter(s=>{
      s.x+=s.vx*dt;s.y+=s.vy*dt;
      const d=Math.hypot(s.x-x,s.y-y);
      if(now-pulse<420 && d<335)return false;
      if(d<48)harm();
      return d>=48 && now-s.time<3200;
    });
    sparks=sparks.filter(p=>now-p.time<950);
    if(!lives)return home;
    return null;
  }

  // River banks traced on the 540 × 304 composition grid: y, left, right.
  // Only painted water refracts. Platforms and characters stay on dry land.
  const rivers={
    'dream-vale-1':[[209,332,349],[222,310,333],[239,339,364],[251,308,348],[272,263,301],[296,325,379]],
    'dream-vale-3':[[151,369,389],[161,380,405],[174,354,380],[194,382,404],[208,341,385],[226,304,360],[250,265,330],[273,300,378],[300,361,401]],
    'dream-vale-5':[[200,199,427],[211,85,530],[226,102,526],[247,130,495],[267,157,476],[282,192,437]]
  };
  function waterLight(bg,course,now) {
    ctx.save();
    ctx.scale(2672/540,1504/304);
    const sx=bg.naturalWidth/540,sy=bg.naturalHeight/304;
    const alpha=ctx.globalAlpha;
    for(let i=1;i<course.length;i++) {
      const [y0,l0,r0]=course[i-1], [y1,l1,r1]=course[i];
      for(let y=y0;y<y1;y+=.5) {
        const u=(y-y0)/(y1-y0);
        const left=l0+(l1-l0)*u,width=r0+(r1-r0)*u-left;
        const depth=(y-course[0][0])/(course.at(-1)[0]-course[0][0]);
        const wave=Math.sin(y*1.35+now/630)+.6*Math.sin(y*2.7-now/450);
        const offset=wave*(.22+depth*.65);
        ctx.globalAlpha=alpha*.78*Math.sin(depth*Math.PI);
        ctx.drawImage(bg,(left+offset)*sx,y*sy,width*sx,.5*sy,left,y,width,.5);
        if(y%3===0) {
          const x=left+width*(.5+.32*Math.sin(y*12.7+now/7200));
          ctx.globalAlpha*=Math.max(0,wave)*.62;
          oval(x,y,Math.min(width*.12,3+depth*4),.16,'#fffae5',0,false);
        }
      }
    }
    ctx.restore();
  }
  function backdrop(camera,now) {
    const x=camera.x+836/camera.zoom;
    for (const z of zones) {
      if(x<z.start-2100 || x>z.end+1150)continue;
      const bg=picture(z.art);
      if(!bg.naturalWidth)continue;
      const t=clamp((x-z.start+800)/1600,0,1);
      const progress=clamp((x-z.start+850)/(z.end-z.start+1700),0,1);
      const a=t*t*(3-2*t);
      if(!a)continue;
      ctx.save();
      ctx.globalAlpha=a;
      const offset=clamp(340+camera.y*.20,0,520);
      ctx.translate(-progress*1000,-offset);
      ctx.drawImage(bg,0,0,2672,1504);
      if(rivers[z.art])waterLight(bg,rivers[z.art],now);
      ctx.restore();
    }
  }

  function memoryArch(x,y,i,color,now) {
    const art=picture('dream-arch');
    const active=home===i;
    const age=active?(now-awakened)/1000:Infinity;
    const wave=age<2.6?Math.sin(Math.PI*age/2.6):0;
    const t=now/1000;
    const gold='#ffc568';
    ctx.save();
    ctx.translate(x,y);

    // Keep the opening translucent so the distant landscape remains visible.
    const veil=ctx.createRadialGradient(0,-146,0,0,-146,186);
    veil.addColorStop(0,'#04132cb0');
    veil.addColorStop(1,'#04132c00');
    ctx.fillStyle=veil;ctx.fillRect(-190,-335,380,375);
    glow(0,-138,202,.24+.07*Math.sin(t*2)+wave*.35,color);
    if(art.naturalWidth)ctx.drawImage(art,-205,-333,410,362);

    // Ribbons of pollen climb the roots and meet at the crown.
    for(const side of [-1,1]) {
      for(let k=0;k<23;k++) {
        const f=(t*.15+k*.618+side*.17+1)%1;
        const a=f*Math.PI/2;
        const px=side*(136*Math.cos(a)+14*Math.sin(k*7+t*2));
        const py=-8-288*Math.sin(a)+12*Math.cos(k*11+t);
        const b=Math.sin(Math.PI*f)*(.6+.4*Math.cos(k+t*3));
        glow(px,py,12+9*b,b*.67,active?gold:color);
        oval(px,py,1.9*b,3*b,'#fffada',side*a,false);
      }
    }
    ctx.save();
    ctx.scale(1,.15);
    glow(0,0,170,.45+wave*.5,active?gold:color);
    ctx.restore();

    if(age<2.6) {
      // A single upward gust carries petals out over the next jump.
      for(let k=0;k<52;k++) {
        const f=clamp((age-k%9*.06)/2,0,1);
        if(!f || f===1)continue;
        const a=k*2.4+f*3.6;
        const px=Math.cos(a)*(66+f*210)+f*74;
        const py=-18-(1-(1-f)**2)*(174+k%8*42)+f*f*84;
        const size=Math.sin(Math.PI*f);
        glow(px,py,20,.55*size,k%2?gold:color);
        oval(px,py,2.4*size,(k%3?6:11)*size,k%2?'#fff1c1':color,a*2,false);
      }
    }

    // One seed waits above Tanya's ears, then leaves a star behind.
    const lift=clamp((age-.18)/2,0,1);
    const sx=9*Math.sin(t*1.6),sy=-187+7*Math.cos(t*2);
    if(!active || lift<1) {
      ctx.save();
      const f=active?lift:0;
      ctx.globalAlpha=Math.min(1,(1-f)*4);
      ctx.translate(sx+f*(75+45*Math.sin(f*7)),sy-295*f*f);
      ctx.rotate(.24*Math.sin(t*2+f*5));
      glow(0,0,65,.66,gold);
      ctx.strokeStyle='#fff9de';ctx.lineWidth=1.35;
      ctx.beginPath();
      ctx.moveTo(0,0);ctx.quadraticCurveTo(-5,17,0,34);
      for(let n=-16;n<=16;n++) {
        const a=n*.085,r=24+3*Math.sin(n*5);
        ctx.moveTo(0,0);ctx.quadraticCurveTo(9*Math.sin(a),-9,r*Math.sin(a),-r*Math.cos(a));
      }
      ctx.stroke();
      oval(0,35,2.4,6,'#ffe19b',-.22,false);
      ctx.restore();
    }
    if(active) {
      ctx.globalAlpha=lift;
      const r=14+3*Math.sin(t*2)+wave*19;
      glow(0,-185,88+wave*64,.7,gold);
      oval(0,-185,2,r,'#fffde1',0,false);
      oval(0,-185,r*.64,2,'#fffde1',0,false);
      oval(0,-185,5,5,'#ffffff',0,false);
    }
    ctx.restore();
  }

  function terrain(i,now) {
    if(i<first)return false;
    const [l,r,y]=banks[i],x=mid(i);
    const z=zoneAt(x),j=i-zones[z].base;
    const {color}=zones[z];
    const isCliff=j===0||j===18||j===6||j===12;
    const art=picture(isCliff?'dream-bank':'dream-root');
    if(!art.naturalWidth)return false;
    const w=r-l+(isCliff?48:70);
    ctx.save();
    ctx.translate(x,y);
    if(i%2)ctx.scale(-1,1);
    if(isCliff) ctx.drawImage(art,-w/2,-80,w,1010);
    else ctx.drawImage(art,-w/2,-145,w,325);
    if(z===1 || z===3) {
      for(let k=0;k<11;k++) {
        const px=(k-5)*w/15;
        const len=(35+30*Math.cos(k*11+i))*(z===1?2:1);
        const ice=ctx.createLinearGradient(px,15,px+4,35+len);
        ice.addColorStop(0,'#1c497900');ice.addColorStop(1,color+'ce');
        ctx.fillStyle=ice;
        ctx.beginPath();ctx.moveTo(px-13,15);ctx.lineTo(px,35+len);ctx.lineTo(px+9,15);ctx.fill();
      }
    }
    ctx.scale(1,.24);
    glow(0,0,w*.54,.47,color);
    ctx.restore();
    // Luminous plant silhouettes identify the local trail even in shadow.
    for(let n=0;n<6;n++) {
      const px=l+13+n*8,h=12+15*Math.sin(n*2+i)**2;
      ctx.strokeStyle=color+'98';
      ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(px,y);ctx.quadraticCurveTo(px-9,y-h,px+4,y-h);ctx.stroke();
      oval(px+4,y-h,3,6,color,now/920+n,false);
      if(z===0||z===5) for(let k=0;k<5;k++) {
        const a=k*Math.PI*.4;
        oval(px+4+5*Math.cos(a),y-h+5*Math.sin(a),4,2,color,a,false);
      }
    }
    if(j===0)memoryArch(x,y,i,color,now);
    return true;
  }
  function atmosphere(now,camera) {
    const z=zoneAt(player.x);
    if(z<0)return;
    const color=zones[z].color;
    const snow=z===3,leaves=z===0||z===2;
    ctx.save();
    for(let i=0;i<115;i++){
      const t=now/(snow?8700:leaves?12500:16000);
      const x=((i*197+60*Math.sin(t*7+i)-camera.x*.32)%1900+1900)%1900-100;
      const y=((i*97+(snow||leaves?1:-1)*t*980-camera.y*.24)%980+980)%980-20;
      const a=.5+.46*Math.sin(i+now/550);
      ctx.globalAlpha=a;
      if(i%4===0)glow(x,y,18,.4,color);
      oval(x,y,leaves?3:1.75,leaves?6:1.75,color,i+now/890,false);
      if(!leaves && i%5===0)oval(x,y,1,7*a,'#ffffff',0,false);
    }
    ctx.restore();
  }

  function objects(now,camera) {
    const visible=x=>x>camera.x-220 && x<camera.x+2150;
    for(const g of gusts) {
      if(!visible(g.x))continue;
      ctx.save();
      for(let i=0;i<36;i++) {
        const f=(now/2300+i*.273)%1;
        const x=g.x+Math.sin(7*f+i)*96,y=g.y-420*f;
        ctx.globalAlpha=Math.sin(Math.PI*f);
        oval(x,y,3,8,zones[g.z].color,Math.cos(7*f+i),false);
        if(i%4===0)glow(x,y,22,.55,zones[g.z].color);
      }
      ctx.restore();
    }
    for(const item of items) {
      if(!visible(item.x)||found.has(item.i))continue;
      const x=item.x,y=item.y+11*Math.sin(now/480+item.i);
      glow(x,y,64,.72,'#ffb74b');
      glow(x,y,22,.86,'#fff39c');
      if(item.rare){
        seed(x,y,Math.sin(now/600)*.5);
        for(let i=0;i<12;i++){
          const a=now/760+i*Math.PI/6;
          oval(x+29*Math.cos(a),y+29*Math.sin(a),1.6,3,'#fff6b8',a,false);
        }
      } else {
        oval(x,y,6,13,'#fff7c0',.47,false);
        oval(x,y,17,1,'#ffef9d',0,false);
      }
    }
    for(const e of enemies) {
      if(!visible(e.x))continue;
      if(freed.has(e.i)) {
        const x=e.x+22*Math.cos(now/770+e.i),y=e.y+15*Math.sin(now/490+e.i);
        glow(x,y,55,.73,'#ffd262');
        for(const s of [-1,1]) oval(x+s*9,y,5,11,'#fff9ac',s*Math.sin(now/80),false);
        continue;
      }
      drawDreamFoe(e,now,glow);
    }
    for(const s of shots)drawDreamShot(s,now,glow);
    for(const p of sparks){
      // Movement can pause while the rendering clock keeps ticking.
      const t=clamp((now-p.time)/950,0,1);
      if(t===1)continue;
      const x=p.x+p.r*Math.cos(p.a)*t,y=p.y+p.r*Math.sin(p.a)*t-50*t;
      glow(x,y,14,1-t,p.color);
      oval(x,y,2*(1-t),4*(1-t),p.color,p.a,false);
    }
    const radius=clamp((now-pulse)/480,0,1);
    if(radius<1) {
      ctx.save();ctx.globalAlpha=1-radius;
      ctx.strokeStyle='#c9ffff';ctx.lineWidth=5;
      ctx.beginPath();ctx.arc(player.x,player.y-70,335*radius,0,Math.PI*2);ctx.stroke();
      glow(player.x,player.y-70,340*radius+.1,.44);ctx.restore();
    }
    const end=banks.length-1;
    if(visible(mid(end))) {
      const x=mid(end),y=banks[end][2]-148;
      ctx.strokeStyle='#c6dc7c';ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(x,y+148);ctx.quadraticCurveTo(x-25,y+80,x,y);ctx.stroke();
      glow(x,y,185,.66,'#ffbc68');
      let n=0;
      for(const id of found) {
        const a=n++*2.4+now/3800;
        const r=95+id%7*17;
        const px=x+r*Math.cos(a),py=y+r*.55*Math.sin(a);
        glow(px,py,22,.61,'#ffdc77');
        oval(px,py,2,4,'#fffada',a,false);
      }
      for(let i=0;i<46;i++){
        const a=i*2.4;
        seed(x+Math.cos(a)*43,y+Math.sin(a)*43,a+Math.PI/2);
      }
    }
  }

  function hud(now) {
    const z=zoneAt(player.x);
    ctx.save();
    ctx.textAlign='left';ctx.font='24px Georgia';
    const art=picture('dream-twig');
    const shade=ctx.createRadialGradient(170,60,35,170,60,310);
    shade.addColorStop(0,'#030d25dc');shade.addColorStop(1,'#030d2500');
    ctx.fillStyle=shade;ctx.fillRect(0,0,490,380);
    ctx.shadowColor='#03081c';ctx.shadowBlur=6;
    ctx.fillStyle='#ffefd2';ctx.font='italic 29px Georgia';
    ctx.fillText(zones[z]?.name??(player.x<1850?'Glühwürmchensee':'Wasserfälle'),30,39);
    ctx.font='23px Georgia';ctx.fillStyle='#ffe2a4';ctx.fillText('✦ '+found.size+'/'+items.length,311,39);
    ctx.shadowBlur=0;
    const painted=art.naturalWidth>0;
    ctx.save();
    ctx.translate(0,13);
    if(painted)ctx.drawImage(art,0,0,1536,345,-22,43,470,89);
    const tint=now-healed<480?'#faffb8':health===1?'#ff8e9d':'#80f4ec';
    for(let i=0;i<maxHealth;i++) {
      const x=17+i*68,y=[86,96,103,92,107][i];
      const active=i<health;
      const bloom=active && i===health-1 ? Math.max(0,1-(now-healed)/600) : 0;
      if(active)glow(x+37,y-22,48,.23+bloom*.55,tint);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(.035*Math.sin(now/740+i)-bloom*.2);
      ctx.globalAlpha=active?1:.27;
      if(painted)ctx.drawImage(art,0,360,956,664,-6,-53,86,59);
      else oval(36,-21,29,10,tint,-.5,false);
      ctx.restore();
    }
    for(let i=0;i<maxLives;i++) {
      const x=33+i*49,y=[85,94,105,95,91,105,103][i];
      const active=i<lives;
      if(i===lives-1 && now-restored<2100) {
        const f=clamp((now-restored)/2100,0,1);
        glow(x,y+30,70,.85*(1-f),'#ffcc52');
        ctx.save();
        ctx.globalAlpha=Math.min(1,4*(1-f));
        ctx.fillStyle='#ffedaf';ctx.font='bold 26px Georgia';
        ctx.shadowColor='#160f20';ctx.shadowBlur=6;
        ctx.fillText('+1 Leben',Math.max(14,x-49),y+99-20*f);
        ctx.restore();
      }
      if(active)glow(x,y+30,22,.35+.14*Math.sin(i+now/540),'#ffb239');
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(.045*Math.sin(now/630+i*.43));
      ctx.globalAlpha=active?1:.24;
      if(painted)ctx.drawImage(art,974,357,480,667,-19,-2,38,53);
      else oval(0,32,8,13,'#ffe5ac',0,false);
      ctx.restore();
    }
    ctx.restore();
    ctx.textAlign='center';ctx.shadowColor='#03081c';ctx.shadowBlur=6;
    let message=notice && now-notice.time<3400 ? notice.text : '';
    if(thought && z>=0) {
      const line=thought.lines[Math.floor((now-thought.time-3500)/4600)];
      if(line)message=line;
    }
    if (now-hit<370) {
      ctx.fillStyle='rgba(255,60,127,'+(.18*(1-(now-hit)/370))+')';
      ctx.fillRect(0,0,1672,941);
    }
    if(message) {
      ctx.font='italic 35px Georgia';ctx.fillStyle='#fff9dc';
      ctx.fillText(message,836,852);
    }
    if(selection!==null) {
      ctx.fillStyle='#021326ed';ctx.fillRect(0,0,1672,941);
      ctx.fillStyle='#fff8dc';ctx.font='44px Georgia';ctx.fillText('Orte der Erinnerung',836,128);
      ctx.font='25px system-ui';ctx.fillText('↑  ↓   Auswählen       E   Reisen       M   Schließen',836,838);
      ctx.fillText('S halten zum Gleiten   ·   Shift für Lichtsprung   ·   F befreit Waldwesen',836,887);
      const list=saves();
      list.forEach((i,j)=>{
        const zone=zones.find(g=>g.base===i);
        ctx.fillStyle=j===selection?'#ffd998':'#abdeee';
        ctx.font='32px Georgia';
        const title=zone?.name || (i===0?'Glühwürmchensee':'Wasserfälle');
        ctx.fillText((j===selection?'✦    ':'')+title+(zone?'     '+items.filter(it=>it.z===zones.indexOf(zone)&&found.has(it.i)).length+'/7':''),836,228+j*72);
      });
    }
    ctx.restore();
    return !!message || selection!==null;
  }
  function menu(code) {
    if(code==='KeyM'||code==='Escape') {selection=selection===null?0:null;return null}
    const list=saves();
    if(['ArrowDown','KeyS','ArrowUp','KeyW'].includes(code))
      selection=(selection+(['ArrowDown','KeyS'].includes(code)?1:-1)+list.length)%list.length;
    if(code==='KeyE'||code==='Enter')return list[selection];
    return null;
  }
  function dim() {
    const {start,end}=zones[4];
    const strength=clamp(Math.min(player.x-start,end-player.x)/1100,0,1);
    if(!strength)return;
    ctx.save();
    ctx.resetTransform();
    ctx.globalCompositeOperation='saturation';
    ctx.globalAlpha=strength*.9;
    ctx.fillStyle='#777';
    ctx.fillRect(0,0,1672,941);
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#08072055';
    ctx.fillRect(0,0,1672,941);
    ctx.restore();
  }
  return {startRun,reset,heart,heartPath,cast,update,objects,hud,terrain,backdrop,atmosphere,menu,dim,
    paused:()=>selection!==null,end:edge,mid,riding};
}
