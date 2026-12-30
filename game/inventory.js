const inventory = (() => {
  const catalog = {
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
    dandelion: {
      name:'Löwenzahn', description:'Am Weg zur Nervenheilanstalt gepflückt.',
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
    action.textContent = ring ? 'Ring → Hank ×' : 'Glubschi → Baum ×';
    action.setAttribute('aria-label',catalog[id].name+' abwählen');
    document.querySelector(ring ? '#hank' : '#hollow').focus({preventScroll:true});
  }
  action.onclick = () => {
    select(null);
    canvas.focus({preventScroll:true});
  };
  const notice = document.querySelector('#found');
  const storage = 'bkw.inventory';
  const items = new Set();
  let given = false;
  let pickedFlowerX = null;
  try {
    const saved = JSON.parse(localStorage.getItem(storage));
    // Older games stored just the item list.
    const list = Array.isArray(saved) ? saved : saved?.items;
    if (Array.isArray(list)) for (const id of list) if (Object.hasOwn(catalog,id)) items.add(id);
    if (items.has('dandelion')) pickedFlowerX = saved.pickedFlowerX;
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
    try { localStorage.setItem(storage, JSON.stringify({items:[...items],ringGiven:given,pickedFlowerX})); } catch {}
    sync();
  }
  function giveRing() {
    if (!items.delete('annualRing')) return false;
    given = true;
    save();
    return true;
  }
  function add(id, message) {
    if (id==='annualRing' && given) return;
    if (!Object.hasOwn(catalog,id) || items.has(id)) return;
    items.add(id);
    save();
    notify(message ?? catalog[id].name + ' eingesteckt!');
  }
  function pickDandelion(x) {
    if (items.has('dandelion')) return;
    pickedFlowerX = x;
    add('dandelion','Löwenzahn gepflückt!');
  }
  function takeSpider() {
    if (room !== 'wald' || items.has('glubschi')) return;
    pointer = null;
    add('glubschi');
    babyTalk();
    canvas.focus({preventScroll:true});
  }
  function open() {
    if (hollow.busy()) return;
    select(null);
    keys.clear();
    pointer = null;
    list.replaceChildren();
    if (!items.size) list.textContent = 'Deine Tasche ist noch leer.';
    for (const id of items) {
      const item = catalog[id];
      const use = id==='annualRing' && room!=='wald' ? null : item.use;
      const row = document.createElement(use ? 'button' : 'div');
      let description = item.description;
      if (id==='glubschi' && room==='wald') description = 'Auswählen und dann den Baum anklicken.';
      if (id==='annualRing' && use) description += ' Auswählen und Hank anklicken.';
      row.innerHTML = '<svg aria-hidden="true" viewBox="0 0 48 48">' + item.icon + '</svg>' +
        '<span><strong>' + item.name + '</strong><br>' + description + '</span>';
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
    pickDandelion, pickedFlowerX:()=>pickedFlowerX,
    giveRing, ringFound:()=>given || items.has('annualRing'),
    deselect:()=>select(null),
    leave() {
      select(null);
      if (bag.open) close();
      clearTimeout(timer);
      notice.hidden = pickup.hidden = true;
    },
  };
})();
