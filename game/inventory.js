const inventory = (() => {
  const keyIcon=x=>`<svg viewBox="${x} 18 132 348" x="14" width="20" height="48"><image href="${gameAsset('game/wachschluessel.webp')}" width="384" height="384"/></svg>`;
  const catalog = {
    cellKey: {
      name:'Schlüssel zum Zellenflur', description:'Ein schwerer Messingschlüssel vom Brett im Wachraum.',
      icon:keyIcon(27),
    },
    isolationKey: {
      name:'Schlüssel zum Isolierzimmer', description:'Der silberne mit der Raute. Für das Isolierzimmer im Zellenflur.',
      icon:keyIcon(218),
    },
    tanyaFile: {
      name:'Tanyas Akte', description:'Auf dem Reiter steht mein Name.',
      icon:'<g stroke="#352033" stroke-width="2.5" stroke-linejoin="round"><path fill="#cd914b" d="M4 40V8H20L24 13H43V40Z"/><path fill="#fff3ce" d="M8 16L39 10L43 34L12 39Z"/><path fill="#efbb69" d="M4 41L2 20H45L42 41Z"/><path fill="#fff6da" d="M10 24H36V35H10Z"/></g><path stroke="#733747" stroke-width="2.4" d="M19 27H27M23 27V33"/>',
    },
    paperPlane: {
      name:'Papierflieger', description:'Einfacher Flug ab Zimmer 101. Fensterplatz garantiert.',
      icon:'<g stroke="#362033" stroke-width="2.3" stroke-linejoin="round"><path fill="#fff3d4" d="M3 16L45 8L24 40L17 29Z"/><path fill="#c59f81" d="M17 29L45 8L14 38Z"/><path fill="#f3d9b0" d="M14 38L22 34L19 28Z"/><path fill="#fff8df" d="M19 28L45 8L24 40Z"/></g>',
    },
    pebble: {
      name:'Stein aus dem Hinterhof', description:'Kiesbert. Stubenrein und ausgesprochen verschwiegen.',
      icon:'<path fill="#d78c75" stroke="#291828" stroke-width="3" d="M3 32Q8 14 21 10Q36 5 45 32Q44 40 14 39Q2 38 3 32Z"/><path fill="#835469" d="M5 32L12 20L20 31L24 28L32 36Q8 40 5 32Z"/><path stroke="#fdd098" stroke-width="3" fill="none" d="M16 17Q26 9 32 15"/><path stroke="#633945" stroke-width="3" d="M31 23l4 2M14 30l2 2"/>',
    },
    rubberDuck: {
      name:'Quietscheentchen', description:'Einziger Zeuge meines Schaumbads. Hat versprochen, dichtzuhalten.',
      icon:'<g stroke="#362033" stroke-width="2.4" stroke-linejoin="round"><path fill="#ffcc39" d="M25 25C12 21 9 31 4 22Q1 40 22 41Q44 41 36 27L33 23A10 10 0 1 0 25 25Z"/><path fill="#f58933" d="M35 17L45 16Q44 23 35 21Z"/><path fill="#f4a529" d="M11 30Q22 26 27 32Q20 39 11 30Z"/></g><circle cx="31" cy="14" r="2.5" fill="#24172b"/>',
    },
    townKey: {
      name:'Rathausschlüssel', description:'Vom Bürgermeister persönlich. In fünfzehn Raten.',
      icon:'<path stroke="#b87726" stroke-width="8" d="M21 21 41 41m-5-5 6-6m-12 0 5-5"/><path stroke="#ffda68" stroke-width="4" d="M21 21 41 41m-5-5 6-6m-12 0 5-5"/><path fill="#95c844" d="M5 18Q0 5 11 6Q19-2 23 9Q32 14 23 23Q12 30 5 18Z"/><circle cx="15" cy="15" r="5" fill="#ffe17a"/>',
    },
    driveBelt: {
      name:'Keilriemen', description:'Aus Box 23. Passt auf den roten Traktor im Obstgarten.',
      icon:'<ellipse cx="24" cy="24" rx="14" ry="19" transform="rotate(32 24 24)" stroke="#10121f" stroke-width="8" fill="none"/><ellipse cx="24" cy="24" rx="14" ry="19" transform="rotate(32 24 24)" stroke="#89909c" stroke-width="2" fill="none"/><path fill="#ffc641" stroke="#382637" d="M5 22l10 4-4 10-10-4z"/>',
    },
    grainBread: {
      name:'Körnerbrot', description:'Für Charlie mit dem P1-Abzeichen. Auf dem Markt anklicken oder bei ihm E drücken.',
      icon:'<path fill="#b86532" stroke="#572e24" d="M3 30Q3 12 24 11T45 30Q45 38 24 38T3 30Z"/><path stroke="#ffe199" stroke-width="3" d="M12 25l5-8m3 8 6-9m3 10 6-7M9 29l2 1m11 1 2-1m11 2 3-2"/>',
    },
    pear: {
      name:'Birne', description:'Die einzige aus dem Korb ohne Druckstelle.',
      icon:'<path d="M24 13Q23 6 29 3" stroke="#925329" stroke-width="3"/><path fill="#79ac39" d="M24 10Q12 12 10 3Q21 2 24 10Z"/><path fill="#d6de46" d="M24 11C15 11 19 19 12 25C3 35 12 45 24 44S44 35 36 25C29 18 33 11 24 11Z"/><path d="M15 34Q14 31 18 27" stroke="#fff7a4" stroke-width="3"/>',
    },
    glubschi: {
      name:'Glubschi', description:'Einmal antippen, bitte.',
      icon:'<path d="M17 23 9 11 3 33m15-7L8 21 5 39m26-16 8-12 6 22M30 26l10-5 3 18"/><circle cx="24" cy="23" r="13" fill="#faf6eb"/><circle cx="24" cy="24" r="7" fill="#191523"/><circle cx="22" cy="21" r="2" fill="white" stroke="none"/>',
      use() {
        babyTalk();
        if (room==='wald') {
          close();
          select('glubschi');
        }
      },
    },
    annualRing: {
      name:'Goldener Jahresring',
      description:'Von Glubschi aus dem Baum geholt. Innen steht „Für immer und einen Herbst“.',
      use() {
        close();
        select('annualRing');
      },
      icon:'<g stroke="#ffcb63"><circle cx="23" cy="26" r="15" stroke-width="6"/><circle cx="23" cy="26" r="15" stroke="#996127"/><path fill="#fff5c3" d="M35 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></g>',
    },
    brick: {
      use() { close(); select('brick'); },
      name:'Ziegelstein', description:'Ein loser Ziegel aus dem Waschhof.',
      icon:'<g stroke="#321d30" stroke-width="2"><path fill="#b95641" d="M3 21 32 23v15L3 36Z"/><path fill="#773649" d="M32 23 45 13v15L32 38Z"/><path fill="#eb9461" d="M3 21 16 11 45 13 32 23Z"/><path d="M15 22l-2 4 3 3-2 4M14 17l4-3m5 4 4-3m5 4 4-3"/></g>',
    },
    dandelion: {
      name:'Löwenzahn', description:'Der wächst wirklich überall.',
      icon:'<g stroke="#98bc48"><path d="M25 43Q29 28 23 16" stroke-width="4"/><path fill="#749533" d="M24 43 9 37l5-1-9-10 12 4-1-5zM26 43l7-15 1 5 10-9-4 12 4-1z"/></g><path fill="#ffda28" stroke="#f49b15" d="M9 15l5-2-4-6 8 3 1-7 5 6 5-6 1 7 8-3-4 7 5 1q-15 16-30 0Z"/>',
    },
    key: {
      name:'Schlüssel', description:'Aus der Waschmaschine im Hof.',
      icon:'<g stroke="#ffce6b" stroke-width="5"><circle cx="14" cy="15" r="9"/><path d="M21 22 40 41m-3-3 6-6m-12 0 5-5"/></g>',
    },
  };
  const button = document.querySelector('#bag-open');
  const bag = document.querySelector('#bag');
  const list = document.querySelector('#items');
  const pickup = document.querySelector('#take-spider');
  const action = document.querySelector('#item-action');
  let selected = null;
  function select(id) {
    selected = id;
    action.hidden = !id;
    const ring = id==='annualRing';
    document.querySelector('#hollow').setAttribute('aria-label',
      id==='glubschi' ? 'Glubschi in den Baum schicken' : 'Baum durchsuchen');
    document.querySelector('#hank').setAttribute('aria-label',
      ring ? 'Hank den Jahresring zeigen' : 'Mit Hank reden');
    if (!id) return;
    action.textContent = id==='brick' ? 'Ziegel → Fenster ×' : ring ? 'Ring → Hank ×' : 'Glubschi → Baum ×';
    action.setAttribute('aria-label',catalog[id].name+' abwählen');
    (id==='brick' ? canvas : document.querySelector(ring ? '#hank' : '#hollow')).focus({preventScroll:true});
  }
  action.onclick = () => {
    select(null);
    canvas.focus({preventScroll:true});
  };
  const notice = document.querySelector('#found');
  const storage = 'bkw.inventory';
  const items = new Set();
  let given = false;
  let courtyardUnlocked = false;
  let isolationUnlocked = false;
  let cellsUnlocked = false;
  let flowers = {};
  let brokenWindow = null;
  try {
    const saved = JSON.parse(localStorage.getItem(storage));
    // Older games stored just the item list.
    const list = Array.isArray(saved) ? saved : saved?.items;
    if (Array.isArray(list)) for (const id of list) if (Object.hasOwn(catalog,id)) items.add(id);
    if (items.has('dandelion')) {
      flowers = saved.flowers ?? {eingang:saved.pickedFlowerX ?? 472};
    }
    if (Number.isInteger(saved?.brokenWindow)) {
      // Earlier saves allowed all 34 panes. Keep the side of the entrance.
      const id = saved.brokenWindow;
      brokenWindow = (id<=5 || (id>=11 && id<=15) || (id>=21 && id<=26) || id===32) ? 15 : 16;
      items.delete('brick');
    }
    courtyardUnlocked = saved?.courtyardUnlocked === true;
    if (courtyardUnlocked) items.delete('key');
    cellsUnlocked = saved?.cellsUnlocked === true;
    if (cellsUnlocked) items.delete('cellKey');
    isolationUnlocked = saved?.isolationUnlocked === true;
    if (isolationUnlocked) items.delete('isolationKey');
    given = saved?.ringGiven === true;
    if (given) items.delete('annualRing');
  } catch { /* Continue with a session-only inventory. */ }

  let timer;
  function notify(message) {
    clearTimeout(timer);
    notice.textContent = message;
    notice.hidden = false;
    timer = setTimeout(() => { notice.hidden = true; }, 2500);
  }
  function sync() {
    button.querySelector('small').textContent = items.size || 'I';
    pickup.hidden = room !== 'wald' || items.has('glubschi');
  }
  function save() {
    try { localStorage.setItem(storage, JSON.stringify({items:[...items],ringGiven:given,flowers,brokenWindow,courtyardUnlocked,cellsUnlocked,isolationUnlocked})); } catch {}
    sync();
  }
  function unlockIsolation() {
    if (isolationUnlocked) return true;
    if (!items.delete('isolationKey')) return false;
    isolationUnlocked=true;
    save();
    return true;
  }
  function unlockCells() {
    if (cellsUnlocked) return true;
    if (!items.delete('cellKey')) return false;
    cellsUnlocked=true;
    save();
    return true;
  }
  function unlockCourtyard() {
    if (courtyardUnlocked) return true;
    if (!items.delete('key')) return false;
    courtyardUnlocked = true;
    save();
    return true;
  }
  function installBelt() {
    if (!items.has('driveBelt')) return chapters.tractorOpen();
    chapters.startTractor();
    items.delete('driveBelt');
    save();
    return true;
  }
  if (chapters.tractorOpen()) installBelt();
  function giveBread() {
    if (!items.delete('grainBread')) return false;
    save();
    return true;
  }
  function giveRing() {
    if (!items.delete('annualRing')) return false;
    given = true;
    save();
    return true;
  }
  function add(id, message) {
    if (id==='key' && courtyardUnlocked) return;
    if (id==='annualRing' && given) return;
    if (!Object.hasOwn(catalog,id) || items.has(id)) return;
    items.add(id);
    save();
    notify(message ?? catalog[id].name + ' eingesteckt!');
  }
  function pickDandelion(x) {
    if (Object.hasOwn(flowers,room)) return;
    flowers[room] = x;
    items.add('dandelion');
    save();
    const count = Object.keys(flowers).length;
    notify(count===1 ? 'Löwenzahn gepflückt!' : 'Schon wieder Löwenzahn! × '+count);
  }
  function breakWindow(index) {
    if (!items.delete('brick')) return;
    brokenWindow = index;
    select(null);
    save();
  }
  function takeSpider() {
    if (room !== 'wald' || items.has('glubschi')) return;
    canvas.focus({preventScroll:true});
    approach(spider.x,812,()=>{
      add('glubschi');
      babyTalk();
    });
  }
  function open() {
    if (anstalt.bathroomBusy() || hollow.busy() || (room==='eingang' && brickFlight)) return;
    select(null);
    keys.clear();
    pointer = null;
    list.replaceChildren();
    if (!items.size) list.textContent = 'Deine Tasche ist noch leer.';
    for (const id of items) {
      const item = catalog[id];
      const usable = (id!=='annualRing' || room==='wald') && (id!=='brick' || room==='eingang');
      const use = usable ? item.use : null;
      const row = document.createElement(use ? 'button' : 'div');
      let description = item.description;
      if (id==='brick' && use) description = 'Auswählen und ein Fenster direkt neben der Eingangstür anklicken.';
      if (id==='dandelion') description = Object.keys(flowers).map(id=>rooms[id]?.name).filter(Boolean).join(' · ');
      const name = id==='dandelion' ? item.name+' × '+Object.keys(flowers).length : item.name;
      if (id==='glubschi' && room==='wald') description = 'Auswählen und dann den Baum anklicken.';
      if (id==='annualRing' && use) description += ' Auswählen und Hank anklicken.';
      row.innerHTML = '<svg aria-hidden="true" viewBox="0 0 48 48">' + item.icon + '</svg>' +
        '<span><strong>' + name + '</strong><br>' + description + '</span>';
      if (use) row.onclick = use;
      list.append(row);
    }
    bag.showModal();
  }
  function close() {
    bag.close();
    canvas.focus({preventScroll:true});
  }
  pickup.onclick = takeSpider;
  button.onclick = open;
  bag.querySelector('header button').onclick = close;
  bag.oncancel = e => { e.preventDefault(); close(); };
  bag.onkeydown = e => {
    if (e.code==='KeyI' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.stopPropagation();
      close();
    }
  };
  return {
    add, has:id=>items.has(id), sync, open, takeSpider, notify,
    active:()=>bag.open,
    selected:()=>selected,
    pickDandelion, pickedFlowerX:()=>flowers[room],
    breakWindow, brokenWindow:()=>brokenWindow,
    brickFound:()=>brokenWindow!==null || items.has('brick'),
    unlockIsolation, isolationUnlocked:()=>isolationUnlocked,
    unlockCells, cellsUnlocked:()=>cellsUnlocked,
    unlockCourtyard, courtyardUnlocked:()=>courtyardUnlocked,
    installBelt, giveBread, giveRing, ringFound:()=>given || items.has('annualRing'),
    deselect:()=>select(null),
    leave() {
      select(null);
      if (bag.open) close();
      clearTimeout(timer);
      notice.hidden = pickup.hidden = true;
    },
  };
})();
