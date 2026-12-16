// Design tokens for the Broadsheet direction. Injected before the Tailwind
// browser build runs, so every token becomes a utility (bg-ink-2, text-paper-3,
// font-display, text-d1, rounded-sm, ease-out ...) on all three pages.
document.write(`<style type="text/tailwindcss">
@theme static {
  --color-ink: #11100e;
  --color-ink-2: #181715;
  --color-ink-3: #211f1c;
  --color-ink-4: #2a2824;
  --color-rule: #2e2b27;
  --color-rule-2: #48443d;
  --color-paper: #ede8df;
  --color-paper-2: #bcb5a9;
  --color-paper-3: #8f897e;
  --color-signal: #e8604a;
  --color-signal-2: #f07a66;

  --font-display: "Instrument Serif", ui-serif, serif;
  --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, monospace;
  --font-jp: "Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif;

  --text-kicker: 0.75rem;
  --text-kicker--line-height: 1rem;
  --text-kicker--letter-spacing: 0.08em;
  --text-d1: clamp(2.5rem, 3.4vw, 4.25rem);
  --text-d1--line-height: 0.95;
  --text-d1--letter-spacing: -0.015em;
  --text-d2: clamp(1.75rem, 2vw, 2.5rem);
  --text-d2--line-height: 1;
  --text-d2--letter-spacing: -0.01em;
  --text-d3: 1.625rem;
  --text-d3--line-height: 1.05;
  --text-num: clamp(2.75rem, 3.6vw, 4.5rem);
  --text-num--line-height: 0.85;

  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-md: 8px;

  --shadow-pop: 0 24px 48px -16px rgb(5 4 3 / 0.7), 0 0 0 1px #2e2b27;

  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --breakpoint-3xl: 1800px;
}
</style>`);
