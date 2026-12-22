const RESET_MS = 2000;
const resets = new WeakMap<Element, number>();

function select(node: Node) {
  const selection = getSelection();
  selection?.removeAllRanges();
  const range = document.createRange();
  range.selectNodeContents(node);
  selection?.addRange(range);
}

document.addEventListener('click', async (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-copy]');
  const code = button?.previousElementSibling;
  const label = button?.querySelector('span');
  if (!button || !code || !label) return;
  try {
    await navigator.clipboard.writeText((code.textContent ?? '').trimEnd());
    button.dataset['copy'] = 'done';
    label.textContent = 'copied';
  } catch {
    // The browser can refuse. Selecting the code leaves one keystroke to copy it.
    select(code);
    label.textContent = 'code selected';
  }
  clearTimeout(resets.get(button));
  const reset = () => {
    button.dataset['copy'] = '';
    label.textContent = 'copy code';
  };
  resets.set(button, window.setTimeout(reset, RESET_MS));
});
