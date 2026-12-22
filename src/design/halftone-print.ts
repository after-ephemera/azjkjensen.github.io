import { THEME_CHANGE } from './theme-switch';

interface Tones {
  width: number;
  height: number;
  luminance: Uint8Array;
  alpha: Uint8Array;
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const SWEEP_MS = 620;
const SMALLEST_CELL = 4.6;
const COARSE_PRINT = 40;

const bytes = (base64: string) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

/**
 * A portrait drawn live in dots. Dots shrink under the pointer, and a theme change
 * reprints them in a sweep. The still image underneath shows until the first draw.
 */
class HalftonePrint extends HTMLElement {
  #canvas = document.createElement('canvas');
  #tones: Tones | undefined;
  /** x, y and radius of each dot, flattened. */
  #dots: number[] = [];
  #width = 0;
  #height = 0;
  #frame = 0;
  #sweepStart = 0;
  #pointer = { x: 0, y: 0, over: false, strength: 0 };
  #resize = new ResizeObserver(() => this.clientWidth !== this.#width && this.#layOut());
  #reprint = () => {
    if (calm.matches) return this.#draw(performance.now());
    this.#sweepStart = performance.now();
    this.#schedule();
  };

  async connectedCallback() {
    this.#canvas.ariaHidden = 'true';
    this.append(this.#canvas);
    this.addEventListener('pointermove', this.#onMove);
    this.addEventListener('pointerleave', this.#onLeave);
    document.addEventListener(THEME_CHANGE, this.#reprint);

    const response = await fetch(this.dataset['tones']!);
    if (!response.ok || !this.isConnected) return;
    const { w, h, l, a } = await response.json();
    this.#tones = { width: w, height: h, luminance: bytes(l), alpha: bytes(a) };
    this.#resize.observe(this);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this.#frame);
    this.#resize.disconnect();
    document.removeEventListener(THEME_CHANGE, this.#reprint);
  }

  #onMove = (event: PointerEvent) => {
    if (calm.matches) return;
    const box = this.getBoundingClientRect();
    Object.assign(this.#pointer, { x: event.clientX - box.left, y: event.clientY - box.top, over: true });
    this.#schedule();
  };

  #onLeave = () => {
    this.#pointer.over = false;
    this.#schedule();
  };

  #layOut() {
    const tones = this.#tones;
    const width = this.clientWidth;
    const height = this.clientHeight;
    if (!tones || !width || !height) return;
    const density = Math.min(2, devicePixelRatio);
    this.#canvas.width = width * density;
    this.#canvas.height = height * density;
    this.#canvas.getContext('2d')!.scale(density, density);
    this.#width = width;
    this.#height = height;

    const across = Number(this.dataset['dots']);
    const cell = Math.max(width / across, across < COARSE_PRINT ? 0 : SMALLEST_CELL);
    const reach = Math.ceil((width + height) / cell / 1.4) + 2;
    this.#dots = [];
    for (let u = -reach; u <= reach; u++) {
      for (let v = -reach; v <= reach; v++) {
        const x = (u - v) * Math.SQRT1_2 * cell + width / 2;
        const y = (u + v) * Math.SQRT1_2 * cell + height / 2;
        if (x < 0 || y < 0 || x > width || y > height + cell) continue;
        const column = Math.min(tones.width - 1, Math.floor((x / width) * tones.width));
        const row = Math.min(tones.height - 1, Math.floor((y / height) * tones.height));
        const i = row * tones.width + column;
        if (tones.alpha[i]! < 110) continue;
        const radius = cell * 0.74 * Math.sqrt(1 - tones.luminance[i]! / 255);
        if (radius > 0.3) this.#dots.push(x, y, radius);
      }
    }
    this.#draw(performance.now());
    this.dataset['live'] = '';
  }

  #draw(now: number) {
    const context = this.#canvas.getContext('2d')!;
    const { x: px, y: py, strength } = this.#pointer;
    const reach = Math.max(70, this.#width * 0.17);
    const sweep = this.#sweepStart ? (now - this.#sweepStart) / SWEEP_MS : 1;

    context.clearRect(0, 0, this.#width, this.#height);
    context.fillStyle = getComputedStyle(this).getPropertyValue('--dot');
    context.beginPath();
    for (let i = 0; i < this.#dots.length; i += 3) {
      const x = this.#dots[i]!;
      const y = this.#dots[i + 1]!;
      let r = this.#dots[i + 2]!;
      if (sweep < 1) {
        const grown = Math.min(1, Math.max(0, (sweep * 1.5 - (1 - x / this.#width)) * 2));
        r *= grown * (2 - grown);
      }
      if (strength > 0.01) {
        const near = 1 - Math.hypot(x - px, y - py) / reach;
        if (near > 0) r *= 1 - 0.75 * near * near * (3 - 2 * near) * strength;
      }
      if (r < 0.25) continue;
      context.moveTo(x + r, y);
      context.arc(x, y, r, 0, Math.PI * 2);
    }
    context.fill();
    if (sweep >= 1) this.#sweepStart = 0;
  }

  #schedule() {
    if (this.#frame || !this.#tones) return;
    this.#frame = requestAnimationFrame((now) => {
      this.#frame = 0;
      const pointer = this.#pointer;
      pointer.strength += ((pointer.over ? 1 : 0) - pointer.strength) * 0.16;
      const settled = Math.abs((pointer.over ? 1 : 0) - pointer.strength) < 0.01;
      if (settled) pointer.strength = pointer.over ? 1 : 0;
      this.#draw(now);
      if (this.#sweepStart || !settled) this.#schedule();
    });
  }
}

customElements.define('halftone-print', HalftonePrint);
