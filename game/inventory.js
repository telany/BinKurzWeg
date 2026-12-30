const inventory = (() => {
  const catalog = {
    glubschi: {
      name:'Glubschi', description:'Einmal antippen, bitte.',
      icon:'<path d="M17 23 9 11 3 33m15-7L8 21 5 39m26-16 8-12 6 22M30 26l10-5 3 18"/><circle cx="24" cy="23" r="13" fill="#faf6eb"/><circle cx="24" cy="24" r="7" fill="#191523"/><circle cx="22" cy="21" r="2" fill="white" stroke="none"/>',
      use:babyTalk,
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
  const notice = document.querySelector('#found');
  const storage = 'bkw.inventory';
  const items = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(storage));
    if (Array.isArray(saved)) {
      for (const id of saved) if (Object.hasOwn(catalog,id)) items.add(id);
    }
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
  function add(id) {
    if (!Object.hasOwn(catalog,id) || items.has(id)) return;
    items.add(id);
    try { localStorage.setItem(storage, JSON.stringify([...items])); } catch {}
    sync();
    notify(catalog[id].name + ' eingesteckt!');
  }
  function takeSpider() {
    if (room !== 'wald' || items.has('glubschi')) return;
    pointer = null;
    add('glubschi');
    babyTalk();
    canvas.focus({preventScroll:true});
  }
  function open() {
    keys.clear();
    pointer = null;
    list.replaceChildren();
    if (!items.size) list.textContent = 'Deine Tasche ist noch leer.';
    for (const id of items) {
      const item = catalog[id];
      const row = document.createElement(item.use ? 'button' : 'div');
      row.innerHTML = '<svg aria-hidden="true" viewBox="0 0 48 48">' + item.icon + '</svg>' +
        '<span><strong>' + item.name + '</strong><br>' + item.description + '</span>';
      if (item.use) row.onclick = item.use;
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
    leave() {
      if (bag.open) close();
      clearTimeout(timer);
      notice.hidden = pickup.hidden = true;
    },
  };
})();
