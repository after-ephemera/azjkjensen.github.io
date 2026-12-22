/** Fires on `document` after the theme or mode changes, so canvases can repaint. */
export const THEME_CHANGE = 'themechange';

const root = document.documentElement;

function sync() {
  const { theme, mode } = root.dataset;
  for (const button of document.querySelectorAll<HTMLElement>('[data-pick-theme]')) {
    button.setAttribute('aria-pressed', String(button.dataset['pickTheme'] === theme));
  }
  for (const button of document.querySelectorAll('[data-toggle-mode]')) {
    button.textContent = mode === 'light' ? 'dark mode' : 'light mode';
  }
  const paper = getComputedStyle(root).getPropertyValue('--paper');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', paper);
}

function set(key: 'theme' | 'mode', value: string) {
  if (root.dataset[key] === value) return;
  root.dataset[key] = value;
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked. The choice then lasts until the next page.
  }
  sync();
  document.dispatchEvent(new CustomEvent(THEME_CHANGE));
}

document.addEventListener('click', (event) => {
  const target = event.target as Element;
  const pick = target.closest<HTMLElement>('[data-pick-theme]')?.dataset['pickTheme'];
  if (pick) set('theme', pick);
  if (target.closest('[data-toggle-mode]')) set('mode', root.dataset['mode'] === 'light' ? 'dark' : 'light');
});
// A page restored by the back button keeps its old attributes.
addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  try {
    for (const key of ['theme', 'mode'] as const) {
      const saved = localStorage.getItem(key);
      if (saved) set(key, saved);
    }
  } catch {
    // Same as above.
  }
});
sync();
