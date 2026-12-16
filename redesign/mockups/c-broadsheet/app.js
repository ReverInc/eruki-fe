// Shell and helpers shared by the three Broadsheet pages.
(() => {
  const E = window.ERUKI;
  const { esc } = E;
  const NOW = E.now / 1000;
  const TZ = 'Asia/Jakarta';

  const day = (t) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(t * 1000);
  const time = (t) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).format(t * 1000);
  const dayKey = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(t * 1000);
  const until = (t) => {
    const m = Math.round((t - NOW) / 60);
    if (m < 60) return `in ${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `in ${h}h ${m % 60}m`;
    return `in ${Math.floor(h / 24)}d ${h % 24}h`;
  };
  const minsLeft = (h) => Math.max(1, Math.round((h.duration - h.position) / 60));
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (f) => ({ TV: 'TV', MOVIE: 'Film', OVA: 'OVA', ONA: 'ONA' })[f] || 'TV';
  const season = (a) => `${a.season[0]}${a.season.slice(1).toLowerCase()} ${a.seasonYear}`;
  const aired = (iso) => day(Date.parse(iso) / 1000);

  // Latest aired episode per releasing title, newest first.
  const latest = E.trending
    .filter((a) => a.next)
    .map((a) => ({ anime: a, episode: a.next.episode - 1, at: a.next.airingAt - 7 * 86400 }))
    .filter((x) => x.at <= NOW && x.episode > 0)
    .sort((x, y) => y.at - x.at);

  const NAV = [
    ['home', 'Home', 'home.html', 'ph-house'],
    ['seasonal', 'Seasonal', '#', 'ph-calendar-blank'],
    ['schedule', 'Schedule', '#', 'ph-clock'],
    ['history', 'History', '#', 'ph-clock-counter-clockwise'],
  ];

  const header = (active) => `
  <a class="skip" href="#main">Skip to content</a>
  <header class="sticky top-0 z-40 border-b border-rule bg-ink/92 backdrop-blur-md">
    <div class="wrap flex h-14 items-center gap-6 lg:h-16">
      <a href="home.html" class="press flex items-baseline gap-2.5" aria-label="Eruki home">
        <span class="font-display text-[1.875rem] leading-none italic tracking-tight">Eruki</span>
        <span class="kicker hidden text-paper-3 xl:inline">Wed 16 Dec 2026</span>
      </a>
      <nav aria-label="Main" class="ml-4 hidden items-center gap-1 md:flex">
        ${NAV.map(([k, label, href]) => `<a href="${href}" ${k === active ? 'aria-current="page"' : ''}
          class="press relative px-3 py-2 text-[0.9375rem] ${k === active ? 'text-paper after:absolute after:inset-x-3 after:-bottom-[17px] after:h-0.5 after:bg-signal' : 'text-paper-2 hover:text-paper'}">${label}</a>`).join('')}
      </nav>
      <div class="relative ml-auto hidden w-[min(34vw,440px)] md:block" data-search>
        <label class="group flex h-10 items-center gap-2.5 border-b border-rule-2 text-paper-2 transition-colors focus-within:border-paper hover:border-paper-3">
          <i class="ph ph-magnifying-glass text-lg" aria-hidden="true"></i>
          <span class="sr-only">Search titles</span>
          <input type="search" placeholder="Search titles, romaji or 日本語" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="suggest"
            class="h-full min-w-0 flex-1 bg-transparent text-[0.9375rem] text-paper outline-none placeholder:text-paper-3">
          <kbd class="kicker rounded-xs border border-rule-2 px-1.5 py-0.5 text-[0.6875rem] text-paper-3">/</kbd>
        </label>
        <div id="suggest" role="listbox" class="suggest absolute right-0 top-[calc(100%+12px)] hidden w-[min(560px,90vw)] rounded-sm bg-ink-2 shadow-pop"></div>
      </div>
      <span class="kicker ml-auto text-paper-3 md:hidden">Fall 2026</span>
    </div>
  </header>`;

  const botnav = (active) => `
  <nav aria-label="Main" class="botnav fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
    <ul class="grid grid-cols-4">
      ${[['home', 'Home', 'home.html', 'ph-house'], ['search', 'Search', '#', 'ph-magnifying-glass'], ['schedule', 'Schedule', '#', 'ph-clock'], ['history', 'History', '#', 'ph-clock-counter-clockwise']]
        .map(([k, label, href, icon]) => `<li><a href="${href}" ${k === active ? 'aria-current="page"' : ''}
          class="press relative flex min-h-14 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium tracking-wide text-paper-3">
          <i class="ph${k === active ? '-fill' : ''} ${icon} text-[1.375rem]" aria-hidden="true"></i>${label}</a></li>`).join('')}
    </ul>
  </nav>`;

  const footer = () => `
  <footer class="wrap mt-24 mb-24 flex flex-wrap items-baseline justify-between gap-4 border-t border-rule pt-6 text-sm text-paper-3 md:mb-10">
    <span><span class="font-display text-xl italic text-paper-2">Eruki</span> &nbsp;Data from AniList. Times in WIB (UTC+7).</span>
    <span class="kicker">Mockup · direction C · Broadsheet</span>
  </footer>`;

  // Section heading: serif title, a count or note, a link at the far end of a hairline.
  const sectionHead = (title, note = '', link = '') => `
    <div class="mb-5 flex items-end gap-4 border-t border-rule pt-4">
      <h2 class="font-display text-[1.875rem] leading-none sm:text-d2">${title}</h2>
      ${note ? `<span class="kicker hidden pb-1 text-paper-3 sm:inline">${note}</span>` : ''}
      ${link ? `<a href="#" class="press group ml-auto flex items-center gap-1.5 pb-1 text-sm text-paper-2 hover:text-paper">${link}<i class="ph ph-arrow-right nudge" aria-hidden="true"></i></a>` : ''}
    </div>`;

  // Search: instant suggestions with poster, title, year, format and score.
  const suggest = (q) => {
    const n = q.trim().toLowerCase();
    if (!n) return '';
    const hits = E.trending.filter((a) => `${a.title} ${a.romaji} ${a.native}`.toLowerCase().includes(n)).slice(0, 6);
    const hl = (s) => esc(s).replace(new RegExp(`(${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>');
    return `
      <div class="flex items-center justify-between border-b border-rule px-4 py-3"><span class="kicker text-paper-3">Titles</span><span class="kicker text-paper-3">${hits.length} match${hits.length === 1 ? '' : 'es'}</span></div>
      <ul class="p-1.5">${hits.map((a, i) => `
        <li><a href="info.html" role="option" ${i === 0 ? 'aria-selected="true"' : ''} class="press flex items-center gap-4 rounded-xs px-2.5 py-2 ${i === 0 ? 'bg-ink-3' : 'hover:bg-ink-3'}">
          ${E.img(a.cover, a.title, a.coverColor, 'xs h-14 w-10 flex-none rounded-xs')}
          <span class="min-w-0 flex-1">
            <span class="block truncate text-[0.9375rem] text-paper">${hl(a.title)}</span>
            <span class="mt-0.5 block truncate text-[0.8125rem] text-paper-3">${a.seasonYear} · ${fmt(a.format)} · ${a.episodes ? `${a.episodes} eps` : 'Ongoing'} · <span class="jp">${esc(a.native)}</span></span>
          </span>
          <span class="num text-[1.75rem] text-paper">${a.meanScore}</span>
        </a></li>`).join('') || '<li class="px-3 py-6 text-paper-3">No titles match.</li>'}</ul>
      <div class="flex gap-5 border-t border-rule px-4 py-2.5 text-[0.75rem] text-paper-3">
        <span><kbd class="font-mono">↑↓</kbd> move</span><span><kbd class="font-mono">↵</kbd> open</span><span><kbd class="font-mono">esc</kbd> close</span>
        <a href="#" class="ml-auto text-paper-2 hover:text-paper">All results for “${esc(q)}”</a>
      </div>`;
  };

  const wireSearch = () => {
    const box = document.querySelector('[data-search]');
    if (!box) return;
    const input = box.querySelector('input');
    const panel = box.querySelector('#suggest');
    const open = (on) => { panel.classList.toggle('hidden', !on); input.setAttribute('aria-expanded', String(on)); };
    const update = () => { panel.innerHTML = suggest(input.value); open(!!input.value.trim()); };
    input.addEventListener('input', update);
    input.addEventListener('focus', update);
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
      if (e.key === 'Escape') { open(false); input.blur(); }
    });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) open(false); });
    if (location.hash === '#search') { input.value = 'season'; update(); }
  };

  const shell = (active) => {
    document.getElementById('top').innerHTML = header(active);
    document.getElementById('bottom').innerHTML = footer() + botnav(active);
    wireSearch();
  };

  // Remove buttons on Continue watching drop the card (the real app deletes the local entry).
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove]');
    if (!b) return;
    const card = b.closest('li');
    card.style.transition = 'opacity .2s, transform .25s var(--ease-out)';
    card.style.opacity = '0'; card.style.transform = 'scale(.96)';
    setTimeout(() => card.remove(), 220);
  });

  // Pressable toggles (auto-next, auto-skip) flip aria-checked.
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[role="switch"]');
    if (t) t.setAttribute('aria-checked', String(t.getAttribute('aria-checked') !== 'true'));
  });

  // Center a row inside its scroll list once Tailwind has sized the list (it compiles after first paint).
  // Only the list scrolls, never the page.
  const centerIn = (list, row, tries = 40) => {
    if (list.scrollHeight > list.clientHeight || !tries) { list.scrollTop = row.offsetTop - list.clientHeight / 2 + row.offsetHeight / 2; return; }
    requestAnimationFrame(() => centerIn(list, row, tries - 1));
  };

  window.BS = { centerIn, day, time, dayKey, until, minsLeft, pad, fmt, season, aired, latest, sectionHead, shell, NOW };
})();
