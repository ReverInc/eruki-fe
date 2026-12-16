// Marquee: shell (header, search, tab bar) and small helpers shared by the three pages.
(() => {
  const E = window.ERUKI;
  const { esc } = E;
  const NOW = E.now / 1000;
  const TZ = 'Asia/Jakarta';

  const dayFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
  const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  const dayKey = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(t * 1000));

  const fmt = {
    day: (t) => dayFmt.format(new Date(t * 1000)).replace(',', ''),
    time: (t) => timeFmt.format(new Date(t * 1000)),
    // "Today", "Tomorrow" or "Fri 18 Dec", all in WIB.
    when: (t) => {
      const d = dayKey(t), today = dayKey(NOW), tomorrow = dayKey(NOW + 86400);
      return d === today ? 'Today' : d === tomorrow ? 'Tomorrow' : fmt.day(t);
    },
    ago: (t) => {
      const s = NOW - t;
      if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
      if (s < 86400) return `${Math.round(s / 3600)}h ago`;
      const d = Math.round(s / 86400);
      return d === 1 ? 'Yesterday' : `${d} days ago`;
    },
    left: (h) => `${Math.ceil((h.duration - h.position) / 60)} min left`,
  };

  // Latest aired episode per title, derived from the next airing (weekly shows only).
  const latest = () => E.trending
    .filter((a) => a.next && a.next.episode > 1)
    .map((a) => ({ anime: a, episode: a.next.episode - 1, airedAt: a.next.airingAt - 7 * 86400 }))
    .filter((x) => x.airedAt <= NOW)
    .sort((x, y) => y.airedAt - x.airedAt);

  const historyFor = (id) => E.history.find((h) => h.anime.id === id);

  // ---------- Shell ----------
  const NAV = [
    ['home', 'Home', 'home.html', 'ph-house'],
    ['seasonal', 'Seasonal', '#', 'ph-sparkle'],
    ['schedule', 'Schedule', '#', 'ph-calendar-blank'],
    ['history', 'History', '#', 'ph-clock-counter-clockwise'],
  ];
  const TABS = [
    ['home', 'Home', 'home.html', 'ph-house'],
    ['search', 'Search', '#search', 'ph-magnifying-glass'],
    ['schedule', 'Schedule', '#', 'ph-calendar-blank'],
    ['history', 'History', '#', 'ph-clock-counter-clockwise'],
  ];

  function shell({ active = null, solid = false, wide = false } = {}) {
    const header = `
<header class="site-header${solid ? ' is-solid' : ''}" ${solid ? 'data-always-solid' : ''}>
  <div class="${wide ? 'wrap-wide' : 'wrap'} flex h-16 items-center gap-6 lg:gap-10">
    <a href="home.html" class="wordmark" aria-label="Eruki home"><i aria-hidden="true"></i>eruki</a>
    <nav aria-label="Main" class="hidden md:flex items-center gap-7">
      ${NAV.map(([k, label, href]) => `<a class="nav-link" href="${href}" ${k === active ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
    <div class="ml-auto flex items-center gap-2">
      <div class="search hidden md:block" role="search">
        <i class="ph ph-magnifying-glass" aria-hidden="true"></i>
        <input id="q" type="search" placeholder="Search titles, romaji or 日本語" autocomplete="off"
          role="combobox" aria-expanded="false" aria-controls="suggest" aria-autocomplete="list" aria-label="Search anime">
        <kbd aria-hidden="true">/</kbd>
        <div class="suggest" id="suggest" role="listbox" aria-label="Suggestions"></div>
      </div>
      <button class="icon-btn" aria-label="Settings"><i class="ph ph-sliders-horizontal"></i></button>
    </div>
  </div>
</header>`;
    const tabs = `
<nav class="tabbar" aria-label="Main">
  ${TABS.map(([k, label, href, icon]) => `<a href="${href}" ${k === active ? 'aria-current="page"' : ''}><i class="ph${k === active ? '-fill' : ''} ${icon}" aria-hidden="true"></i>${label}</a>`).join('')}
</nav>`;
    document.body.insertAdjacentHTML('afterbegin', header);
    document.body.insertAdjacentHTML('beforeend', tabs);

    const h = document.querySelector('.site-header');
    if (!solid) {
      const onScroll = () => h.classList.toggle('is-solid', scrollY > 24);
      addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
    initSearch();
  }

  // ---------- Search suggestions ----------
  function initSearch() {
    const box = document.querySelector('.search');
    const input = box.querySelector('input');
    const list = box.querySelector('.suggest');
    let sel = 0;

    const mark = (text, q) => {
      const i = text.toLowerCase().indexOf(q.toLowerCase());
      return i < 0 ? esc(text) : `${esc(text.slice(0, i))}<mark>${esc(text.slice(i, i + q.length))}</mark>${esc(text.slice(i + q.length))}`;
    };
    const render = () => {
      const q = input.value.trim();
      if (!q) { close(); return; }
      const hits = E.trending.filter((a) => [a.title, a.romaji, a.native].some((t) => t && t.toLowerCase().includes(q.toLowerCase()))).slice(0, 5);
      list.innerHTML = hits.length ? hits.map((a, i) => `
        <a class="suggest-item" href="info.html" role="option" aria-selected="${i === sel}" id="sg-${i}">
          ${E.img(a.cover, a.title, a.coverColor, 'w-11 aspect-[2/3] rounded-md art-quiet')}
          <span class="min-w-0">
            <span class="block font-semibold text-[15px] leading-snug clamp-1">${mark(a.title, q)}</span>
            <span class="block text-small text-ink-3 clamp-1">${mark(a.romaji, q)}</span>
            <span class="block text-[13px] text-ink-2 mt-1 dot-sep num"><span>${a.season[0] + a.season.slice(1).toLowerCase()} ${a.seasonYear}</span><span>TV</span>${a.episodes ? `<span>${a.episodes} eps</span>` : ''}</span>
          </span>
          <span class="text-small font-semibold num text-ink-2 flex items-center gap-1"><i class="ph-fill ph-star text-accent-ink" aria-hidden="true"></i>${a.meanScore}</span>
        </a>`).join('') + `
        <div class="flex items-center justify-between gap-4 px-3 pt-3 pb-2 mt-1 border-t border-line text-[13px] text-ink-3">
          <a href="#" class="font-semibold text-ink-2 hover:text-ink">All results for “${esc(q)}”</a>
          <span class="flex items-center gap-1.5"><kbd>↑</kbd><kbd>↓</kbd> move <kbd>↵</kbd> open <kbd>esc</kbd> close</span>
        </div>`
        : `<p class="px-4 py-6 text-small text-ink-2">No titles match “${esc(q)}”. Try the romaji or Japanese title.</p>`;
      box.classList.add('is-open');
      input.setAttribute('aria-expanded', 'true');
      input.setAttribute('aria-activedescendant', hits.length ? `sg-${sel}` : '');
    };
    const close = () => { box.classList.remove('is-open'); input.setAttribute('aria-expanded', 'false'); };

    input.addEventListener('input', () => { sel = 0; render(); });
    input.addEventListener('focus', render);
    input.addEventListener('keydown', (e) => {
      const n = list.querySelectorAll('.suggest-item').length;
      if (e.key === 'ArrowDown' && n) { sel = (sel + 1) % n; render(); e.preventDefault(); }
      if (e.key === 'ArrowUp' && n) { sel = (sel - 1 + n) % n; render(); e.preventDefault(); }
      if (e.key === 'Escape') { close(); input.blur(); }
    });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
    });
    // Mockup aid: ?q=... opens the dropdown so the state can be reviewed.
    const q = new URLSearchParams(location.search).get('q');
    if (q && matchMedia('(min-width: 768px)').matches) { input.value = q; render(); }
  }

  // ---------- Motion + rails ----------
  function stagger(root = document) {
    root.querySelectorAll('[data-stagger]').forEach((el) => {
      [...el.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 8)));
      if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in');
    });
  }
  function railButtons(root = document) {
    root.querySelectorAll('[data-rail-prev],[data-rail-next]').forEach((b) => {
      const rail = document.getElementById(b.dataset.railPrev || b.dataset.railNext);
      const dir = b.dataset.railPrev ? -1 : 1;
      const sync = () => {
        const max = rail.scrollWidth - rail.clientWidth - 2;
        b.disabled = dir < 0 ? rail.scrollLeft <= 2 : rail.scrollLeft >= max;
      };
      b.addEventListener('click', () => rail.scrollBy({ left: dir * rail.clientWidth * 0.85, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
      rail.addEventListener('scroll', sync, { passive: true });
      sync();
    });
  }

  window.MQ = { fmt, latest, historyFor, shell, stagger, railButtons };
})();
