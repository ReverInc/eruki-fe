// Preview-only palette switcher: Graphite (default), Nord, Catppuccin Mocha with peach, blue, lavender or sapphire accents.
// Overrides the @theme variables from theme.js; not part of the design system.
(() => {
  const css = `
:root[data-palette="nord"] {
  --wash: 216 222 233;
  --color-canvas: #242933; --color-surface-1: #2e3440; --color-surface-2: #3b4252; --color-surface-3: #434c5e;
  --color-line: rgb(216 222 233 / .09); --color-line-strong: rgb(216 222 233 / .16);
  --color-ink: #eceff4; --color-ink-2: #d8dee9; --color-ink-3: #bcc4d2;
  --color-accent: #88c0d0; --color-accent-hover: #7ab3c4; --color-accent-press: #6ea6b8;
  --color-accent-ink: #88c0d0; --color-live: #a3be8c; --on-accent: #242933;
}
:root[data-palette^="mocha"] {
  --wash: 205 214 244;
  --color-canvas: #181825; --color-surface-1: #1e1e2e; --color-surface-2: #313244; --color-surface-3: #45475a;
  --color-line: rgb(205 214 244 / .09); --color-line-strong: rgb(205 214 244 / .16);
  --color-ink: #cdd6f4; --color-ink-2: #c6cfee; --color-ink-3: #bac2de;
  --color-accent: #fab387; --color-accent-hover: #f5a06e; --color-accent-press: #ee915a;
  --color-accent-ink: #fab387; --color-live: #a6e3a1; --on-accent: #1e1e2e;
}
.palette-pick { position: fixed; z-index: 90; left: 16px; bottom: 16px; display: flex; align-items: center; gap: 4px;
  padding: 4px; border-radius: 12px; background: var(--color-surface-2); box-shadow: 0 0 0 1px var(--color-line-strong), 0 12px 30px -10px rgb(0 0 0 / .6);
  font: 500 13px/1 "Instrument Sans", system-ui, sans-serif; color: var(--color-ink-2); }
.palette-pick span { padding: 0 8px; }
.palette-pick button { min-height: 36px; padding: 0 12px; border-radius: 8px; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.palette-pick button[aria-pressed="true"] { background: var(--color-surface-3); color: var(--color-ink); }
.palette-pick button:focus-visible { outline: 2px solid var(--color-accent-ink); outline-offset: 2px; }
:root[data-palette="mocha-blue"] { --color-accent: #89b4fa; --color-accent-hover: #7aa8f5; --color-accent-press: #6c9cf0; --color-accent-ink: #89b4fa; }
:root[data-palette="mocha-lavender"] { --color-accent: #b4befe; --color-accent-hover: #a6b0fb; --color-accent-press: #98a3f8; --color-accent-ink: #b4befe; }
:root[data-palette="mocha-sapphire"] { --color-accent: #74c7ec; --color-accent-hover: #63bbe4; --color-accent-press: #55afdc; --color-accent-ink: #74c7ec; }
.palette-pick select { min-height: 36px; padding: 0 28px 0 10px; border-radius: 8px; border: 0; background: var(--color-surface-3); color: var(--color-ink); font: inherit; font-size: 16px; cursor: pointer; }
.palette-pick select:focus-visible { outline: 2px solid var(--color-accent-ink); outline-offset: 2px; }
@media (max-width: 767px) { .palette-pick { bottom: 84px; left: 8px; } }`;
  const names = { graphite: 'Graphite', nord: 'Nord', mocha: 'Mocha · Peach', 'mocha-blue': 'Mocha · Blue', 'mocha-lavender': 'Mocha · Lavender', 'mocha-sapphire': 'Mocha · Sapphire' };
  const root = document.documentElement;
  let cur = 'graphite';
  try { cur = localStorage.getItem('eruki-palette') || cur; } catch {}
  if (!(cur in names)) cur = 'graphite';
  const set = (p) => {
    cur = p;
    if (p === 'graphite') delete root.dataset.palette; else root.dataset.palette = p;
    try { localStorage.setItem('eruki-palette', p); } catch {}
    const sel = document.querySelector('.palette-pick select'); if (sel) sel.value = p;
  };
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  set(cur);
  addEventListener('DOMContentLoaded', () => {
    const el = document.createElement('div');
    el.className = 'palette-pick';
    el.innerHTML = '<label for="palette-select"><span>Palette</span></label><select id="palette-select">' + Object.entries(names)
      .map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v}</option>`).join('') + '</select>';
    el.querySelector('select').addEventListener('change', (e) => set(e.target.value));
    document.body.append(el);
  });
})();
