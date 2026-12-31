const chapters=(()=>{
  // Old visits alone do not prove the prerequisite interactions happened.
  const gates={wald:'wald.bank',motorsport:'motorsport.bread',provence:'provence.belt'};
  const chapterKey=id=>'bkw.chapter.'+(gates[id]??id);
  const list=[
    {title:'Thank God you’re here',tag:'Ein Schlag genügt. Fast.',art:'kapitel-0.webp',
      scenes:['markt','rathaus','kruste','lieferhof','gasse','wohnzimmer','obstgarten']},
    {title:'PRIM',tag:'Der Wald hält den Atem an.',art:'kapitel-1.webp',scenes:['wald'],sound:'coo'},
    {title:'Edna',tag:'Den Schlüssel haben wir. Und jetzt?',art:'kapitel-2-telany.webp',scenes:['einbruch','eingang','empfang',...anstalt.ids],sound:'rustle'},
    {title:'Battlefield V',tag:'Provence · Unternehmen Ackergold',art:'kapitel-3.webp',scenes:['provence','kirchplatz','hafen'],sound:'horn'},
    {title:'Telany Motorsport',tag:'Wer später bremst, fährt länger schnell.',art:'kapitel-4.webp',scenes:['motorsport'],sound:'engine'},
    {title:'Seastians Traum',tag:'So träumt also ein Baum.',art:'dream.png',scenes:['traum']},
    {title:'ReCore',tag:'Sand im Getriebe',art:'recore.webp',scenes:['recore']}
  ];
  const find=id=>list.find(c=>c.scenes.includes(id));
  const library=document.querySelector('#library');
  const choices=document.querySelector('#choices');
  const interlude=document.querySelector('#interlude');
  const launch=document.querySelector('#enter-chapter');
  const entry=c=>c.scenes[0];
  const source=c=>gameAsset('game/'+c.art);
  const known=new Set(['markt']);
  const fresh=new Set();
  function unlock(c){
    if(!c||known.has(entry(c)))return;
    known.add(entry(c));
    fresh.add(entry(c));
    try{localStorage.setItem(chapterKey(entry(c)),'1')}catch{}
  }
  for(const c of list){
    try{if(localStorage.getItem(chapterKey(entry(c)))==='1')known.add(entry(c))}catch{}
  }


  function cover(c){
    const art=document.createElement('div');
    art.className='cover '+entry(c);
    art.innerHTML='<img alt=""><div><small></small><strong></strong><em></em></div>';
    art.querySelector('img').src=source(c);
    art.querySelector('small').textContent='Traumpfade';
    art.querySelector('strong').textContent=c.title;
    art.querySelector('em').textContent=c.tag;
    return art;
  }
  // The labels mark the actual junctions between worlds.
  const paths=[
    ['markt','recore','Bäckerei',397,195,'Schlag zweimal auf den rechten Mehlsack in der Bäckerei.','M300 190 L509 195'],
    ['wald','traum','Baumhöhle',154,210,'Gib Hank den Jahresring und schick Glubschi noch einmal in den Baum.','M102 82 C110 216 185 190 185 287 S235 356 300 356'],
    ['markt','wald','Obstgarten',210,72,'Hör den beiden Omas auf der Bank im Obstgarten zu.','M300 190 Q270 48 102 82'],
    ['markt','einbruch','Gasse',390,71,'Folge der Gasse nach rechts bis zum Waschhof.','M300 190 Q345 40 498 82'],
    ['markt','provence','Traktor',200,310,'Der rote Traktor im Obstgarten braucht einen Keilriemen aus Box 23.','M300 190 Q245 345 102 316'],
    ['markt','motorsport','Lieferhof',400,309,'Gib Charlie, der P1-Taube auf dem Markt, ein Körnerbrot aus der Bäckerei.','M300 190 Q365 345 498 316'],
  ];
  const places={traum:'Seastians Traum',markt:'Markt',wald:'Hanks Wald',einbruch:'Waschhof',provence:'Provence',motorsport:'Box 23'};
  const visited=new Set();
  places.recore='Far Eden';
  for(const id of list.flatMap(c=>c.scenes)){
    try{if(localStorage.getItem('bkw.visited.'+id)==='1')visited.add(id)}catch{}
  }
  const forestOpen=()=>known.has('wald');
  const tractorRoute=id=>find(id)?.scenes[0]==='provence';
  const tractorOpen=()=>known.has('provence');
  if(tractorRoute(lastRoom)&&!tractorOpen())lastRoom='obstgarten';
  const pitOpen=()=>known.has('motorsport');
  if(lastRoom==='motorsport'&&!pitOpen())lastRoom='lieferhof';
  if(lastRoom==='wald'&&!forestOpen())lastRoom='obstgarten';
  function visit(id){
    const c=find(id);
    if(!c)return;
    unlock(c);
    if(visited.has(id))return;
    visited.add(id);
    try{localStorage.setItem('bkw.visited.'+id,'1')}catch{}
  }
  // A legacy unlock proves that the world was reached before per-room tracking.
  for(const c of list){
    if(!gates[entry(c)]&&known.has(entry(c))&&entry(c)!=='markt'&&!c.scenes.some(id=>visited.has(id)))visit(entry(c));
  }
  visit(lastRoom);
  fresh.clear();
  const routesTo=c=>paths.filter(([,to])=>to===entry(c));
  const explored=c=>c.scenes.every(id=>visited.has(id));
  const info=document.querySelector('#destination');
  const preview=document.querySelector('#covers');
  let selected,finish;
  function select(c){
    selected=c;
    const open=known.has(entry(c));
    launch.hidden=!open;
    preview.replaceChildren(cover(c));
    preview.classList.toggle('locked',!open);
    info.replaceChildren();
    if(open){
      const total=c.scenes.filter(id=>visited.has(id)).length;
      info.textContent=explored(c)?'Alle Orte besucht':total+' von '+c.scenes.length+' Orten besucht';
      if(!total)info.textContent='Auf dem Markt beginnt deine Reise. Entdecke die Gasse, den Lieferhof und den Obstgarten.';
      if(c.scenes.length>1&&total){
        const trail=document.createElement('div');
        trail.className='places';
        const names=c.scenes.filter(id=>visited.has(id)).map(id=>places[id]||rooms[id].name);
        trail.textContent=names.slice(0,7).join('  ·  ')+(total>7?'  ·  +'+(total-7):'');
        info.append(trail);
      }
      launch.textContent='Eintauchen → '+places[entry(c)];
    }else{
      info.textContent='Noch nicht freigeschaltet';
      for(const route of routesTo(c)){
        const hint=document.createElement('div');
        hint.className='places';
        hint.textContent=route[5];
        info.append(hint);
      }
    }
    list.forEach((item,i)=>choices.children[i].setAttribute('aria-pressed',String(item===c)));
  }
  function makeSeed(){
    const seed=document.createElementNS('http://www.w3.org/2000/svg','svg');
    seed.setAttribute('viewBox','0 0 24 24');
    seed.classList.add('seed');
    seed.innerHTML='<path d="M4 23 Q12 17 13 9 L4 6 M13 9 L8 2 M13 9 V0 M13 9 L18 2 M13 9 L23 6"/>';
    return seed;
  }
  function map(){
    choices.replaceChildren();
    const flower=library.querySelector('.dandelion');
    flower.replaceChildren();
    for(let i=0;i<5;i++){
      const seed=makeSeed();
      seed.style.setProperty('--dx',(i%2?1:-1)*(13+i*3)+'cqw');
      seed.style.animationDelay=-i*1.6+'s';
      flower.append(seed);
    }
    const lines=document.querySelector('#paths');
    lines.replaceChildren();
    for(const [a,b,name,x,y,,curve] of paths){
      const linked=known.has(a)&&known.has(b);
      const path=document.createElementNS(lines.namespaceURI,'path');
      path.setAttribute('d',curve);
      if(linked)path.classList.add('linked');
      const label=document.createElementNS(lines.namespaceURI,'text');
      label.setAttribute('x',x);
      label.setAttribute('y',y);
      label.textContent=name;
      if(linked)label.classList.add('linked');
      lines.append(path,label);
    }
    list.forEach((c,i)=>{
      const open=known.has(entry(c));
      const button=document.createElement('button');
      button.className=open?'open':'locked';
      if(fresh.delete(entry(c)))button.classList.add('reveal');
      button.dataset.world=entry(c);
      button.style.setProperty('--pos',(i%3)*50+'% '+(i<3?0:100)+'%');
      button.innerHTML='<span></span><b></b>';
      button.querySelector('b').textContent=places[entry(c)];
      button.setAttribute('aria-label',places[entry(c)]+' · '+c.title+(open?'':' · Verschlossen'));
      if(open&&explored(c)){
        button.classList.add('bloom');
        button.title='Alle Orte besucht';
      }
      button.onclick=()=>select(c);
      choices.append(button);
    });
  }
  document.querySelector('#chapters').onclick=()=>{
    library.style.setProperty('--sky','url("'+new URL(gameAsset('game/traumhimmel.webp'),document.baseURI).href+'")');
    library.style.setProperty('--islands','url("'+new URL(gameAsset('game/inseln.webp'),document.baseURI).href+'")');
    map();
    select(find(lastRoom)||list[0]);
    library.showModal();
    choices.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  choices.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const available=[...choices.querySelectorAll('button:enabled')];
    const index=available.indexOf(document.activeElement);
    const next=available[(index+(e.key==='ArrowRight'?1:-1)+available.length)%available.length];
    next.focus();next.click();
  };
  document.querySelector('#close-library').onclick=()=>library.close();
  launch.onclick=()=>{library.close();location.hash=entry(selected)};

  function cancel(){
    if(library.open)library.close();
    finish?.(false);
  }
  function show(id){
    const c=find(id);
    const art=cover(c);
    const seedCount=entry(c)==='motorsport'?0:6;
    for(let i=0;i<seedCount;i++){
      const seed=makeSeed();
      seed.style.cssText='left:'+(4+i*5)+'%;bottom:'+(6+i%3*6)+'%;animation-delay:'+i*95+'ms';
      art.append(seed);
    }
    interlude.replaceChildren(art);
    market.inert=true;
    interlude.hidden=false;
    const bg=rooms[id].art?picture(rooms[id].art):backdrop;
    const cue=c.sound&&soundSlider.valueAsNumber?playClip(c.sound):null;
    if(entry(c)==='provence')provenceMusic.play('provence-intro');
    return new Promise(resolve=>{
      finish=proceed=>{
        finish=null;
        cue?.pause();
        if(entry(c)==='provence')provenceMusic.play(null);
        interlude.hidden=true;
        market.inert=false;
        resolve(proceed);
      };
      // Keep the illustration until the background is ready, even on a slow connection.
      const current=finish;
      Promise.all([bg.decode().catch(()=>{}),new Promise(done=>setTimeout(done,2100))])
        .then(()=>{if(finish===current)current(true)});
    });
  }
  interlude.onclick=()=>finish?.(true);
  window.addEventListener('keydown',e=>{
    if(!finish)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.code==='Escape')location.hash='';
    else if(!e.repeat&&['Enter','Space'].includes(e.code))finish(true);
  },true);
  function needsIntro(from,to){
    if(to==='traum'||(from==='traum'&&to==='wald'))return false;
    if(to==='hafen')return false;
    if(from==='motorsport' && to==='lieferhof')return false;
    return find(from)!==find(to);
  }
  return {cancel,show,visit,needsIntro,dreamOpen:()=>known.has('traum'),openDream:()=>unlock(find('traum')),ednaRoom:id=>find(id)===find('einbruch'),forestOpen,openForest:()=>unlock(find('wald')),
    tractorRoute,tractorOpen,startTractor:()=>unlock(find('provence')),
    pitOpen,openPit:()=>unlock(find('motorsport'))};
})();
