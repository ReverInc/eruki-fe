// Design tokens as a Tailwind v4 @theme block, shared by the three pages.
// Loaded before the Tailwind browser build so every token becomes a utility (bg-surface-2, text-display, rounded-card).
document.head.insertAdjacentHTML('beforeend', `<style type="text/tailwindcss">
@theme {
  --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, monospace;

  --color-canvas: #0b0c0e;
  --color-surface-1: #111316;
  --color-surface-2: #171a1e;
  --color-surface-3: #1f2328;
  --color-surface-4: #292e35;
  --color-line: rgb(255 255 255 / 0.07);
  --color-line-strong: rgb(255 255 255 / 0.13);
  --color-ink: #eceef1;
  --color-ink-2: #b4b9c1;
  --color-ink-3: #8f949d;
  --color-accent: #61d1b3;
  --color-accent-hover: #80dcc3;
  --color-accent-ink: #062019;
  --color-accent-soft: rgb(97 209 179 / 0.12);
  --color-player: #07080a;

  --text-display: 3.5rem;   --text-display--line-height: 1.04; --text-display--letter-spacing: -0.035em;
  --text-title: 2.5rem;     --text-title--line-height: 1.08;   --text-title--letter-spacing: -0.03em;
  --text-heading: 1.25rem;  --text-heading--line-height: 1.3;  --text-heading--letter-spacing: -0.015em;
  --text-body: 0.9375rem;   --text-body--line-height: 1.6;
  --text-meta: 0.8125rem;   --text-meta--line-height: 1.4;
  --text-micro: 0.6875rem;  --text-micro--line-height: 1.3;    --text-micro--letter-spacing: 0.04em;

  --radius-panel: 1.25rem;
  --radius-card: 0.875rem;
  --radius-ctl: 0.625rem;

  --shadow-raised: inset 0 1px 0 rgb(255 255 255 / 0.04), 0 12px 32px -20px rgb(0 0 0 / 0.9);
  --shadow-float: 0 32px 80px -24px rgb(0 0 0 / 0.85), 0 0 0 1px rgb(255 255 255 / 0.09);

  --ease-soft: cubic-bezier(0.22, 1, 0.36, 1);
  --breakpoint-3xl: 100rem;
}
</style>`);
