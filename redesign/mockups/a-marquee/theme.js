// Marquee tokens. Injected as a text/tailwindcss block so every page shares one @theme.
document.head.insertAdjacentHTML('beforeend', `<style type="text/tailwindcss">
@theme static {
  --color-canvas: #13110f;
  --color-surface-1: #1c1916;
  --color-surface-2: #26221e;
  --color-surface-3: #342f29;
  --color-line: rgb(255 236 214 / 0.09);
  --color-line-strong: rgb(255 236 214 / 0.16);
  --color-ink: #f3ede6;
  --color-ink-2: #bfb5aa;
  --color-ink-3: #a79e94;
  --color-accent: #c8432a;
  --color-accent-hover: #b93d26;
  --color-accent-press: #a8361f;
  --color-accent-ink: #f2896b;
  --color-live: #8fcf9a;

  --font-display: "Bricolage Grotesque", "Instrument Sans", system-ui, sans-serif;
  --font-sans: "Instrument Sans", system-ui, "Noto Sans JP", sans-serif;
  --font-jp: "Noto Sans JP", "Hiragino Sans", sans-serif;

  --text-display-xl: clamp(2.25rem, 1.1rem + 3.1vw, 4.25rem);
  --text-display-xl--line-height: 0.96;
  --text-display-xl--letter-spacing: -0.035em;
  --text-display: clamp(2rem, 1.2rem + 2.2vw, 3.5rem);
  --text-display--line-height: 1;
  --text-display--letter-spacing: -0.03em;
  --text-title: clamp(1.5rem, 1.05rem + 1.1vw, 2.25rem);
  --text-title--line-height: 1.05;
  --text-title--letter-spacing: -0.025em;
  --text-heading: 1.25rem;
  --text-heading--line-height: 1.2;
  --text-heading--letter-spacing: -0.01em;
  --text-body: 1rem;
  --text-body--line-height: 1.55;
  --text-small: 0.875rem;
  --text-small--line-height: 1.4;
  --text-label: 0.75rem;
  --text-label--line-height: 1.2;
  --text-label--letter-spacing: 0.08em;

  --radius-md: 10px;
  --radius-lg: 16px;

  --shadow-lift: 0 14px 30px -12px rgb(6 4 2 / 0.7);
  --shadow-float: 0 28px 70px -16px rgb(6 4 2 / 0.85), 0 0 0 1px rgb(255 236 214 / 0.08);

  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --duration-fast: 160ms;
  --duration-base: 280ms;
  --duration-slow: 700ms;
}
</style>`);
