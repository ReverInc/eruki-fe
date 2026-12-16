// Shelf shell: sidebar, top bar, phone bottom nav and the command palette, plus formatting helpers.
(() => {
  const E = window.ERUKI;
  const { esc, img } = E;
  const page = document.body.dataset.page;

  const TZ = 'Asia/Jakarta';
  const fmt = (ts, opts) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...opts }).format(new Date(ts * 1000));
  const wib = {
    day: (ts) => fmt(ts, { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', ''),
    time: (ts) => fmt(ts, { hour: '2-digit', minute: '2-digit', hour12: false }),
    weekday: (ts) => fmt(ts, { weekday: 'short' }),
    date: (iso) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short' }).format(new Date(iso)),
  };
  const until = (ts) => {
    const m = Math.max(0, Math.round((ts * 1000 - E.now) / 60000));
    const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
    return d ? `${d}d ${h}h` : h ? `${h}h ${m % 60}m` : `${m}m`;
  };
  const left = (h) => `${Math.ceil((h.duration - h.position) / 60)} min left`;
  const pct = (h) => (h.position / h.duration).toFixed(3);
  const art = (a) => a.banner || a.cover;

  // Each .shelf shows only the cards that fit in data-rows rows at its current width.
  const fitShelves = () => {
    const desk = innerWidth >= 768;
    document.querySelectorAll('.shelf[data-rows]').forEach((s) => {
      const cols = desk ? getComputedStyle(s).gridTemplateColumns.split(' ').length : Infinity;
      const n = s.children.length;
      const show = n <= cols ? n : Math.min(cols * Number(s.dataset.rows), Math.floor(n / cols) * cols);
      [...s.children].forEach((c, i) => { c.hidden = i >= show; });
    });
  };
  addEventListener('resize', fitShelves);

  window.SHELF = { wib, until, left, pct, art, fitShelves };

  // Sidebar state: open at 1360px and up, icon rail below. The watch page opens as a rail to give the player room.
  const root = document.documentElement;
  const wide = matchMedia('(min-width: 1360px)');
  const saved = sessionStorage.getItem('shelf-sb');
  const initial = document.body.dataset.sb || saved || (wide.matches ? 'open' : 'rail');
  root.dataset.sb = initial;
  const setSb = (v) => { root.dataset.sb = v; sessionStorage.setItem('shelf-sb', v); syncToggle(); };

  const NAV = [
    { id: 'home', label: 'Home', icon: 'house', href: 'home.html' },
    { id: 'search', label: 'Search', icon: 'magnifying-glass', href: '#search', kbd: true },
    { id: 'seasonal', label: 'Seasonal', icon: 'leaf', href: '#' },
    { id: 'schedule', label: 'Schedule', icon: 'calendar-dots', href: '#' },
    { id: 'history', label: 'History', icon: 'clock-counter-clockwise', href: '#' },
  ];
  const activeNav = page === 'home' ? 'home' : null;

  const mark = `<svg viewBox="0 0 24 24" class="size-[18px]" aria-hidden="true"><rect x="3" y="4" width="18" height="4" rx="2" fill="#61d1b3"/><rect x="3" y="10" width="12" height="4" rx="2" fill="#61d1b3" opacity=".7"/><rect x="3" y="16" width="15" height="4" rx="2" fill="#61d1b3" opacity=".45"/></svg>`;

  const navItem = (n) => {
    const on = n.id === activeNav;
    return `<a href="${n.href}" ${n.id === 'search' ? 'data-open-palette' : ''} ${on ? 'aria-current="page"' : ''} title="${n.label}"
      class="sb-item press group flex h-10 items-center gap-3 rounded-ctl px-3 text-[14px] font-medium ${on ? 'bg-surface-3 text-ink shadow-raised' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'}">
      <i class="ph${on ? '-fill' : ''} ph-${n.icon} text-[19px] ${on ? 'text-accent' : 'text-ink-3 group-hover:text-ink-2'}" aria-hidden="true"></i>
      <span class="sb-label flex-1">${n.label}</span>
      ${n.kbd ? `<span class="sb-label flex gap-1"><span class="kbd">Ctrl</span><span class="kbd">K</span></span>` : ''}
    </a>`;
  };

  const miniItem = (h, i) => `<li style="--i:${i}" data-hist="${h.anime.id}">
    <a href="watch.html" title="${esc(h.anime.title)}, episode ${h.episode}" class="sb-item press group flex items-center gap-3 rounded-ctl p-1.5 pr-2 hover:bg-surface-2">
      ${img(h.anime.cover, h.anime.title, h.anime.coverColor, 'nolabel h-11 w-8 shrink-0 rounded-md ring-1 ring-line')}
      <span class="sb-label min-w-0 flex-1">
        <span class="block truncate text-[13px] font-medium text-ink group-hover:text-ink">${esc(h.anime.title)}</span>
        <span class="mt-0.5 block text-[12px] text-ink-3 tnum">Ep ${h.episode} · ${left(h).replace(' min left', 'm left')}</span>
        <span class="bar mt-1.5 !h-[2px]"><i style="--p:${pct(h)}"></i></span>
      </span>
    </a></li>`;

  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.innerHTML = `
    <div class="flex h-[60px] items-center gap-2.5 px-4">
      <a href="home.html" class="flex items-center gap-2.5 rounded-ctl" aria-label="Eruki home">
        <span class="grid size-8 place-items-center rounded-[9px] bg-accent-soft ring-1 ring-accent/20">${mark}</span>
        <span class="sb-label text-[17px] font-semibold tracking-[-0.02em]">Eruki</span>
      </a>
      <button type="button" data-sb-toggle class="sb-only-open press ml-auto grid size-8 place-items-center rounded-ctl text-ink-3 hover:bg-surface-2 hover:text-ink" aria-label="Collapse sidebar">
        <i class="ph ph-sidebar-simple text-[18px]" aria-hidden="true"></i>
      </button>
    </div>
    <nav aria-label="Primary" class="flex flex-col gap-0.5 px-3 pt-2">${NAV.map(navItem).join('')}</nav>
    <div class="mt-6 flex min-h-0 flex-1 flex-col px-3">
      <div class="sb-label flex items-center justify-between px-3 pb-2 text-micro font-medium uppercase text-ink-3">
        <span>Continue</span><span class="normal-case tracking-normal">On this device</span>
      </div>
      <div class="sb-only-rail mx-auto mb-2 h-px w-6 bg-line-strong"></div>
      <ul class="rise thin-scroll -mx-1 flex flex-col gap-0.5 overflow-y-auto px-1" id="sb-continue" aria-label="Continue watching">${E.history.map(miniItem).join('')}</ul>
    </div>
    <div class="flex flex-col gap-0.5 border-t border-line px-3 py-3">
      <button type="button" data-sb-toggle class="sb-only-rail sb-item press flex h-10 items-center rounded-ctl text-ink-3 hover:bg-surface-2 hover:text-ink" aria-label="Expand sidebar" title="Expand sidebar">
        <i class="ph ph-sidebar-simple text-[19px]" aria-hidden="true"></i>
      </button>
      <button type="button" class="sb-item press flex h-10 items-center gap-3 rounded-ctl px-3 text-[14px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink" title="Settings">
        <i class="ph ph-gear-six text-[19px] text-ink-3" aria-hidden="true"></i><span class="sb-label">Settings</span>
      </button>
    </div>`;

  function syncToggle() {
    document.querySelectorAll('[data-sb-toggle]').forEach((b) => b.setAttribute('aria-expanded', String(root.dataset.sb === 'open')));
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-sb-toggle]')) setSb(root.dataset.sb === 'open' ? 'rail' : 'open');
  });
  syncToggle();

  // Top bar inside the stage panel: history arrows, breadcrumb, search trigger.
  const topbar = document.getElementById('topbar');
  if (topbar) {
    const crumbs = (topbar.dataset.crumbs || '').split('|').filter(Boolean);
    topbar.innerHTML = `
      <div class="flex h-[60px] items-center gap-2 px-3 md:px-5">
        <a href="home.html" class="flex items-center gap-2 md:hidden" aria-label="Eruki home">
          <span class="grid size-8 place-items-center rounded-[9px] bg-accent-soft ring-1 ring-accent/20">${mark}</span>
          <span class="text-[17px] font-semibold tracking-[-0.02em]">Eruki</span>
        </a>
        <div class="hidden items-center gap-1 md:flex">
          <button type="button" class="press grid size-8 place-items-center rounded-ctl text-ink-3 hover:bg-surface-3 hover:text-ink" aria-label="Back"><i class="ph ph-caret-left text-[16px]" aria-hidden="true"></i></button>
          <button type="button" class="press grid size-8 place-items-center rounded-ctl text-ink-3/60" aria-label="Forward" disabled><i class="ph ph-caret-right text-[16px]" aria-hidden="true"></i></button>
        </div>
        <nav aria-label="Breadcrumb" class="hidden min-w-0 items-center gap-1.5 text-[13px] text-ink-3 md:flex">
          ${crumbs.map((c, i) => `${i ? '<i class="ph ph-caret-right text-[11px] opacity-60" aria-hidden="true"></i>' : ''}<span class="${i === crumbs.length - 1 ? 'truncate font-medium text-ink-2' : 'shrink-0'}">${esc(c)}</span>`).join('')}
        </nav>
        <button type="button" data-open-palette class="press ml-auto hidden h-9 w-[min(420px,38vw)] items-center gap-2.5 rounded-ctl border border-line bg-surface-2 pl-3 pr-1.5 text-left text-[13.5px] text-ink-3 hover:border-line-strong hover:text-ink-2 md:flex">
          <i class="ph ph-magnifying-glass text-[16px]" aria-hidden="true"></i><span class="flex-1">Search titles</span>
          <span class="flex gap-1"><span class="kbd">Ctrl</span><span class="kbd">K</span></span>
        </button>
        <button type="button" class="press hidden size-9 place-items-center rounded-ctl text-ink-3 hover:bg-surface-3 hover:text-ink md:grid" aria-label="Random title" title="Random title"><i class="ph ph-shuffle text-[18px]" aria-hidden="true"></i></button>
        <button type="button" data-open-palette class="press ml-auto grid size-11 place-items-center rounded-ctl text-ink-2 hover:bg-surface-3 md:hidden" aria-label="Search"><i class="ph ph-magnifying-glass text-[21px]" aria-hidden="true"></i></button>
        <button type="button" class="press grid size-11 place-items-center rounded-ctl text-ink-2 hover:bg-surface-3 md:hidden" aria-label="Settings"><i class="ph ph-gear-six text-[21px]" aria-hidden="true"></i></button>
      </div>`;
  }

  // Phone bottom nav.
  const bn = document.getElementById('bottomnav');
  if (bn) {
    const items = NAV.filter((n) => n.id !== 'seasonal');
    bn.innerHTML = `<ul class="grid grid-cols-4 px-2 pt-1.5">${items.map((n) => {
      const on = n.id === activeNav;
      return `<li><a href="${n.href}" ${n.id === 'search' ? 'data-open-palette' : ''} ${on ? 'aria-current="page"' : ''} class="press flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-ctl text-[11px] font-medium ${on ? 'text-ink' : 'text-ink-3'}">
        <span class="grid h-7 w-14 place-items-center rounded-full ${on ? 'bg-accent-soft' : ''}"><i class="ph${on ? '-fill' : ''} ph-${n.icon} text-[21px] ${on ? 'text-accent' : ''}" aria-hidden="true"></i></span>${n.label}</a></li>`;
    }).join('')}</ul>`;
  }

  // Command palette.
  const pal = document.createElement('div');
  pal.className = 'palette';
  pal.hidden = true;
  pal.innerHTML = `
    <div class="scrim" data-close></div>
    <div class="sheet flex max-h-[min(620px,76vh)] flex-col overflow-hidden rounded-panel border border-line-strong bg-surface-2 shadow-float max-md:max-h-none" role="dialog" aria-modal="true" aria-label="Search titles">
      <div class="flex items-center gap-3 border-b border-line px-4">
        <i class="ph ph-magnifying-glass text-[20px] text-ink-3" aria-hidden="true"></i>
        <input id="pal-q" type="search" autocomplete="off" spellcheck="false" placeholder="Search titles, romaji or native"
          role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list"
          class="h-14 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-3">
        <button type="button" data-close class="press flex h-11 items-center gap-1.5 rounded-ctl px-1.5 text-[14px] text-ink-2 hover:bg-surface-3 md:h-8" aria-label="Close search"><span class="kbd max-md:hidden">Esc</span><span class="md:hidden">Cancel</span></button>
      </div>
      <div class="thin-scroll flex-1 overflow-y-auto p-2" id="pal-body"></div>
      <div class="flex items-center gap-4 border-t border-line bg-surface-1/60 px-4 py-2.5 text-[12px] text-ink-3 max-md:hidden">
        <span class="flex items-center gap-1.5"><span class="kbd">↑</span><span class="kbd">↓</span> Move</span>
        <span class="flex items-center gap-1.5"><span class="kbd">↵</span> Open title</span>
        <span class="flex items-center gap-1.5"><span class="kbd">/</span> Focus search</span>
        <span class="ml-auto">Results from AniList</span>
      </div>
    </div>`;
  document.body.appendChild(pal);
  const q = pal.querySelector('#pal-q');
  const body = pal.querySelector('#pal-body');
  let sel = 0, rows = [], lastFocus = null;

  const hi = (text, term) => {
    if (!term) return esc(text);
    const i = text.toLowerCase().indexOf(term.toLowerCase());
    return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + term.length)) + '</mark>' + esc(text.slice(i + term.length));
  };
  const row = (a, term, i) => `
    <li role="option" id="pal-o${i}" aria-selected="${i === sel}">
      <a href="info.html" data-row="${i}" class="flex items-center gap-3 rounded-card px-2.5 py-2 ${i === sel ? 'bg-surface-4/70' : 'hover:bg-surface-3'}">
        ${img(a.cover, a.title, a.coverColor, 'nolabel h-[60px] w-[42px] shrink-0 rounded-md ring-1 ring-line')}
        <span class="min-w-0 flex-1">
          <span class="block truncate text-[14.5px] font-medium text-ink">${hi(a.title, term)}</span>
          <span class="mt-0.5 block truncate text-[12.5px] text-ink-3">${hi(a.romaji, term)}</span>
          <span class="mt-1 flex items-center gap-2 text-[12px] text-ink-2 tnum">
            <span>${a.seasonYear}</span><span class="size-[3px] rounded-full bg-ink-3"></span><span>TV</span><span class="size-[3px] rounded-full bg-ink-3"></span><span>${a.episodes ? a.episodes + ' eps' : 'Ongoing'}</span>
          </span>
        </span>
        <span class="flex items-center gap-1 rounded-full bg-surface-3 px-2 py-0.5 text-[12px] font-medium text-ink-2 tnum"><i class="ph-fill ph-star text-[11px] text-accent" aria-hidden="true"></i>${a.meanScore}</span>
        <span class="kbd max-md:hidden ${i === sel ? '' : 'invisible'}" aria-hidden="true">↵</span>
      </a></li>`;

  function renderPalette() {
    const term = q.value.trim();
    let html = '';
    if (term) {
      const t = term.toLowerCase();
      rows = E.trending.filter((a) => [a.title, a.romaji, a.native].some((s) => s.toLowerCase().includes(t))).slice(0, 6);
      html = rows.length
        ? `<div class="px-2.5 pb-1 pt-2 text-micro font-medium uppercase text-ink-3">Titles · ${rows.length}</div><ul role="listbox" id="pal-list" aria-label="Titles">${rows.map((a, i) => row(a, term, i)).join('')}</ul>`
        : `<p class="px-4 py-10 text-center text-[14px] text-ink-3">No titles match “${esc(term)}”. Try the romaji name.</p>`;
    } else {
      const recent = E.history.map((h) => h.anime);
      rows = [...recent, ...E.trending.filter((a) => !recent.includes(a)).slice(0, 3)];
      html = `<div class="px-2.5 pb-1 pt-2 text-micro font-medium uppercase text-ink-3">Recently watched</div>
        <ul role="listbox" id="pal-list" aria-label="Suggestions">${rows.slice(0, recent.length).map((a, i) => row(a, '', i)).join('')}
        <li role="presentation" class="px-2.5 pb-1 pt-3 text-micro font-medium uppercase text-ink-3">Trending now</li>
        ${rows.slice(recent.length).map((a, i) => row(a, '', i + recent.length)).join('')}</ul>`;
    }
    body.innerHTML = html;
    q.setAttribute('aria-activedescendant', rows.length ? `pal-o${sel}` : '');
  }

  function openPalette(term = '') {
    lastFocus = document.activeElement;
    pal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('shell')?.setAttribute('inert', '');
    q.value = term; sel = 0; renderPalette();
    q.focus();
  }
  function closePalette() {
    pal.hidden = true;
    document.body.style.overflow = '';
    document.getElementById('shell')?.removeAttribute('inert');
    if (location.hash.startsWith('#search')) history.replaceState(null, '', location.pathname);
    lastFocus?.focus?.();
  }

  q.addEventListener('input', () => { sel = 0; renderPalette(); });
  pal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closePalette(); });
  pal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!rows.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
      renderPalette();
      body.querySelector(`[data-row="${sel}"]`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && document.activeElement === q && rows.length) {
      e.preventDefault(); location.href = 'info.html';
    } else if (e.key === 'Tab') {
      const f = [...pal.querySelectorAll('input, a[href], button')].filter((el) => el.offsetParent);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open-palette]');
    if (t) { e.preventDefault(); openPalette(); }
  });
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPalette() : closePalette(); }
    else if (e.key === '/' && !typing && pal.hidden) { e.preventDefault(); openPalette(); }
  });
  // home.html#search opens the palette empty; #search=bl opens it with a query, to show suggestions.
  const m = location.hash.match(/^#search(?:=(.*))?$/);
  if (m) openPalette(decodeURIComponent(m[1] || ''));

  // Removing a title from local history removes it everywhere on the page.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove]');
    if (!b) return;
    e.preventDefault();
    const id = b.dataset.remove;
    document.querySelectorAll(`[data-hist="${id}"]`).forEach((el) => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 260);
    });
  });
})();
