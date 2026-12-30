const chapters=(()=>{
  // The first location is the chapter entrance. Stable room IDs double as save keys.
  const list=[
    {number:'0',title:'Thank God you’re here',tag:'Ein Schlag genügt. Fast.',art:'kapitel-0.webp',
      scenes:['markt','kruste','lieferhof','gasse','wohnzimmer','obstgarten']},
    {number:'1',title:'PRIM',tag:'Der Wald hält den Atem an.',art:'kapitel-1.webp',scenes:['wald'],sound:'coo'},
    {number:'2',title:'Edna',tag:'Den Schlüssel haben wir. Und jetzt?',art:'kapitel-2.webp',scenes:['einbruch','eingang'],sound:'rustle'},
    {number:'3',title:'Provence',tag:'Unternehmen Ackergold',art:'provence.png',scenes:['provence','stadt'],sound:'horn'},
    {number:'4',title:'Telany Motorsport',tag:'Wer später bremst, fährt länger schnell.',art:'kapitel-4.webp',scenes:['motorsport'],sound:'engine'}
  ];
  const find=id=>list.find(c=>c.scenes.includes(id));
  const library=document.querySelector('#library');
  const choices=document.querySelector('#choices');
  const interlude=document.querySelector('#interlude');
  const launch=document.querySelector('#enter-chapter');
  const entry=c=>c.scenes[0];
  const label=c=>'Kapitel '+c.number;
  const source=c=>gameAsset('game/'+c.art);
  const known=new Set(['markt']);
  function unlock(c){
    if(!c||known.has(entry(c)))return;
    known.add(entry(c));
    try{localStorage.setItem('bkw.chapter.'+entry(c),'1')}catch{}
  }
  for(const c of list){
    try{if(localStorage.getItem('bkw.chapter.'+entry(c))==='1')known.add(entry(c))}catch{}
  }
  unlock(find(lastRoom));

  function cover(c){
    const art=document.createElement('div');
    art.className='cover '+entry(c);
    art.innerHTML='<img alt=""><div><small></small><strong></strong><em></em></div>';
    art.querySelector('img').src=source(c);
    art.querySelector('small').textContent=label(c);
    art.querySelector('strong').textContent=c.title;
    art.querySelector('em').textContent=c.tag;
    return art;
  }
  let selected,finish;
  function select(c){
    selected=c;
    document.querySelector('#covers').replaceChildren(cover(c));
    document.querySelector('#destination').textContent='Einstieg · '+rooms[entry(c)].name;
    list.forEach((item,i)=>choices.children[i].setAttribute('aria-pressed',String(item===c)));
  }
  document.querySelector('#chapters').onclick=()=>{
    choices.replaceChildren();
    for(const c of list){
      const button=document.createElement('button');
      button.disabled=!known.has(entry(c));
      button.innerHTML='<img alt=""><small></small><b></b>';
      button.querySelector('img').src=source(c);
      button.querySelector('small').textContent=label(c);
      button.querySelector('b').textContent=c.title;
      if(button.disabled)button.setAttribute('aria-label',label(c)+' · Gesperrt');
      button.onclick=()=>select(c);
      choices.append(button);
    }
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
      const seed=document.createElementNS('http://www.w3.org/2000/svg','svg');
      seed.setAttribute('viewBox','0 0 24 24');
      seed.classList.add('seed');
      seed.style.cssText='left:'+(4+i*5)+'%;bottom:'+(6+i%3*6)+'%;animation-delay:'+i*95+'ms';
      seed.innerHTML='<path d="M4 23 Q12 17 13 9 L4 6 M13 9 L8 2 M13 9 V0 M13 9 L18 2 M13 9 L23 6"/>';
      art.append(seed);
    }
    interlude.replaceChildren(art);
    market.inert=true;
    interlude.hidden=false;
    const bg=rooms[id].art?picture(rooms[id].art):backdrop;
    const cue=c.sound&&soundSlider.valueAsNumber?playClip(c.sound):null;
    return new Promise(resolve=>{
      finish=proceed=>{
        finish=null;
        cue?.pause();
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
    if(from==='motorsport' && (to==='stadt' || to==='lieferhof'))return false;
    return find(from)!==find(to);
  }
  return {cancel,show,visit:id=>unlock(find(id)),needsIntro};
})();
