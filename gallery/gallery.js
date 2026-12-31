(() => {
  const $ = selector => document.querySelector(selector);
  const paths = {
    menu: 'M3 5h18M3 12h18M3 19h18',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    list: 'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
    all: 'M12 2 3 7v10l9 5 9-5V7l-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
    chips: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
    units: 'M4 4h10v10H4zM8 8h2v2H8zM8 18v2h12V8h-2M4 18h10m4-4V4',
    boards: 'M3 4h18v15H3zM7 8h6v6H7zM16 8h2m-2 3h2m-2 3h2M7 19v2m3-2v2m3-2v2m3-2v2',
    network: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4',
    cooling: 'M14 10c4-8-3-10-6-6-1 2 2 3 2 6m4 4c8 4 10-3 6-6-2-1-3 2-6 2m-4 4c-4 8 3 10 6 6 1-2-2-3-2-6m-4-4C2 6 0 13 4 16c2 1 3-2 6-2M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
    housing: 'M3 14h18v6H3zM3 14l3-10h12l3 10M6 17h.2m3 0h.2M8 8h8',
    systems: 'M4 3h16v18H4zM4 9h16M4 15h16M7 6h.5M7 12h.5M7 18h.5M15 6h2m-2 6h2m-2 6h2',
    star: 'm12 2 3.05 6.37 7 1.01-5.05 4.9 1.2 6.98L12 18l-6.2 3.26L7 14.28l-5.05-4.9 7-1.01L12 2Z',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
    close: 'm6 6 12 12M18 6 6 18',
    external: 'M5 19 19 5M6 5h13v13',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.4 9a2.75 2.75 0 1 1 4.4 2.2c-1.1.8-1.8 1.1-1.8 2.5M12 17h.01',
    expand: 'M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5m-3 3L4 20',
    minus: 'M5 12h14',
    plus: 'M5 12h14M12 5v14',
    reset: 'M3 4v6h6M3 10a9 9 0 1 1 1 7',
    rotate: 'm9 17 3 3-3 3M12 20C-2 19 0 11 5 10m14 0c4 1 5 6-2 9M7 5l5-3 5 3v7l-5 3-5-3V5l5 3 5-3m-5 3v7',
    layers: 'm12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
    pointer: 'M4 3 10 21l3-8 8-3zM13 13l7 7',
    move: 'M2 12h20M12 2v20M5 9l-3 3 3 3M9 5l3-3 3 3M19 9l3 3-3 3M9 19l3 3 3-3',
    mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
    eye: 'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    left: 'm15 6-6 6 6 6', right: 'm9 6 6 6-6 6',
    keyboard: 'M2 5h20v14H2zM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M9 15h6'
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));

  const sidebar = $('#sidebar'), search = $('#search'), exhibits = $('#exhibits');
  const detail = $('#detail'), iframe = $('iframe'), poster = $('#poster');
  const mobile = matchMedia('(max-width: 860px)');
  const labels = { all: '全部元件', ...categories, star: '我的收藏' };
  const favoritesKey = 'ascend-gallery-favorites';
  const favorites = new Set();
  try {
    const ids = JSON.parse(localStorage.getItem(favoritesKey) || '[]');
    catalog.forEach(item => { if (ids.includes(item.id)) favorites.add(item.id); });
  } catch { /* Favorites still work in memory when storage is unavailable. */ }
  let category = 'all', results, selected, sequence;

  const matches = (item, key) => key === 'all' || (key === 'star' ? favorites.has(item.id) : key === item.category);
  const preview = item => `gallery/previews/${item.id}.webp`;
  const pressed = (button, on) => button.setAttribute('aria-pressed', String(on));

  function updateFavorite(button, item) {
    const saved = favorites.has(item.id);
    pressed(button, saved);
    button.title = saved ? '取消收藏' : '收藏';
    button.setAttribute('aria-label', button.title + item.name);
  }

  function toggleFavorite(item) {
    if (favorites.has(item.id)) favorites.delete(item.id);
    else favorites.add(item.id);
    try { localStorage.setItem(favoritesKey, JSON.stringify([...favorites])); } catch { /* Session only. */ }
    $('[data-category="star"] .count').textContent = favorites.size;
    if (detail.open) updateFavorite($('#detail .favorite'), item);
    if (category === 'star') render();
    else updateFavorite($(`[data-id="${item.id}"] .favorite`), item);
  }

  function render() {
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    results = catalog.filter(item => {
      if (!matches(item, category)) return false;
      const text = [item.name, item.model, categories[item.category]].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    $('#title').textContent = labels[category];
    $('#total').textContent = `共 ${results.length} 件`;
    $('#clear').hidden = !search.value;
    $('.search kbd').hidden = !!search.value;
    exhibits.replaceChildren();
    for (const item of results) {
      const card = document.createElement('article');
      card.dataset.id = item.id;
      card.innerHTML = `
        <button class="card" aria-haspopup="dialog">
          <span class="preview"><img width="720" height="450" src="${preview(item)}" alt="" loading="lazy"></span>
          <span class="caption">
            <span class="text"><strong>${item.name}</strong><span class="meta">${categories[item.category]}<span>${item.model}</span></span></span>
            <span class="expand">${icon('expand')}</span>
          </span>
        </button>
        <button class="icon-button favorite">${icon('star')}</button>`;
      card.querySelector('.card').onclick = () => { sequence = results; show(item); };
      const favorite = card.querySelector('.favorite');
      updateFavorite(favorite, item);
      favorite.onclick = () => toggleFavorite(item);
      exhibits.append(card);
    }
    $('.empty').hidden = results.length > 0;
    if (!results.length) {
      const empty = category === 'star' && !favorites.size;
      $('.empty i').innerHTML = icon(empty ? 'star' : 'search');
      $('.empty h2').textContent = empty ? '还没有收藏' : '没有找到匹配的元件';
      $('.empty p').textContent = empty ? '点击元件右上角的星标，即可在这里找到它。' : '试试其他名称、型号或分类。';
    }
  }

  function filter(key) {
    category = key;
    if (mobile.matches) sidebar.close();
    for (const button of sidebar.querySelectorAll('[data-category]')) pressed(button, button.dataset.category === key);
    render();
    window.scrollTo(0, 0);
  }

  for (const [key, label] of Object.entries(labels)) {
    const button = document.createElement('button');
    button.dataset.category = key;
    button.innerHTML = icon(key) + label + `<span class="count">${catalog.filter(item => matches(item, key)).length}</span>`;
    button.onclick = () => filter(key);
    if (key === 'star') $('#categories').append(document.createElement('hr'));
    $('#categories').append(button);
  }
  function resizeMenu() {
    sidebar.close();
    if (!mobile.matches) sidebar.open = true;
  }
  resizeMenu();
  mobile.addEventListener('change', resizeMenu);
  $('.topbar .menu').onclick = () => sidebar.showModal();
  $('#guide').onclick = () => $('#help').showModal();
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('[data-dismiss]').onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
  $('.empty button').onclick = () => { search.value = ''; filter('all'); };
  $('#clear').onclick = () => { search.value = ''; filter(category); search.focus(); };
  search.oninput = () => filter(category);
  for (const button of document.querySelectorAll('[data-view]')) {
    button.onclick = () => {
      exhibits.className = button.dataset.view;
      for (const other of document.querySelectorAll('[data-view]')) pressed(other, other === button);
      window.scrollTo(0, 0);
    };
  }
  filter('all');

  // A single frame keeps the lab bundle and WebGL context warm between exhibits.
  const origin = window.origin;
  const controls = $('.controls');
  let ready = false, timeout, detailLabels;
  function send(type) {
    if (!ready) return;
    iframe.contentWindow.postMessage(
      { source: 'ascend-gallery', type, id: selected.id }, origin === 'null' ? '*' : origin
    );
  }
  function fallback() {
    clearTimeout(timeout);
    poster.hidden = false;
    $('#poster div').textContent = '当前为静态预览，请检查浏览器是否支持 WebGL 2。';
    controls.hidden = $('.hints').hidden = true;
  }
  function show(item) {
    selected = item;
    $('#category').innerHTML = icon(item.category) + categories[item.category];
    $('#name').textContent = item.name;
    $('#model').textContent = item.model;
    $('#description').textContent = item.description;
    $('#tip').textContent = item.tip;
    $('#position').textContent = `${sequence.indexOf(item) + 1} / ${sequence.length}`;
    for (const button of document.querySelectorAll('[data-step]')) button.disabled = sequence.length === 1;
    updateFavorite($('#detail .favorite'), item);
    controls.hidden = $('.hints').hidden = poster.hidden = false;
    controls.inert = true;
    $('[data-command="detail"]').hidden = true;
    pressed($('[data-command="spin"]'), false);
    pressed($('[data-command="detail"]'), false);
    $('#poster img').src = preview(item);
    $('#poster div').textContent = '正在加载 3D 模型…';
    if (!detail.open) detail.showModal();
    $('.copy').scrollTop = 0;
    clearTimeout(timeout);
    timeout = setTimeout(fallback, 15000);
    if (!iframe.hasAttribute('src')) iframe.src = 'index.html?exhibit';
    else send('show');
  }
  function step(by) {
    if (sequence.length > 1) show(sequence[(sequence.indexOf(selected) + by + sequence.length) % sequence.length]);
  }
  function keypress(key) {
    if (key === 'Escape') detail.close();
    if (key === 'ArrowLeft') step(-1);
    if (key === 'ArrowRight') step(1);
    if (key === 'r' || key === 'R') send('reset');
  }
  window.addEventListener('message', event => {
    if (event.source !== iframe.contentWindow || event.origin !== origin || event.data?.source !== 'ascend-viewer') return;
    const { type, id, detail: labels, key } = event.data;
    if (type === 'ready') {
      ready = true;
      if (detail.open) send('show');
      return;
    }
    if (!detail.open || (id && id !== selected.id)) return;
    if (type === 'key') keypress(key);
    if (type === 'unavailable') fallback();
    if (type === 'shown') {
      clearTimeout(timeout);
      detailLabels = labels;
      const toggle = $('[data-command="detail"]');
      toggle.hidden = !labels;
      if (labels) toggle.querySelector('b').textContent = labels[0];
      controls.inert = false;
      poster.hidden = true;
    }
  });
  detail.addEventListener('close', () => {
    clearTimeout(timeout);
    send('hide');
  });
  $('#detail .favorite').onclick = () => toggleFavorite(selected);
  for (const button of document.querySelectorAll('[data-step]')) button.onclick = () => step(Number(button.dataset.step));
  for (const button of controls.querySelectorAll('[data-command]')) {
    button.onclick = () => {
      const cmd = button.dataset.command;
      const on = button.getAttribute('aria-pressed') !== 'true';
      if (cmd === 'detail') button.querySelector('b').textContent = detailLabels[on ? 1 : 0];
      if (cmd === 'spin' || cmd === 'detail') pressed(button, on);
      send(cmd);
    };
  }
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (detail.open) {
      if (event.key !== 'Escape') keypress(event.key);
    } else if (event.key === '/' && event.target !== search && !document.querySelector('dialog:modal')) {
      event.preventDefault();
      search.focus();
    }
  });
})();
