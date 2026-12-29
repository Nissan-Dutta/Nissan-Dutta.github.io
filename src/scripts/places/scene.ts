// Renders the living sky behind the skylines: day/night gradients (CSS), sun,
// moon and stars, drifting clouds (canvas, behind the skyline) and rain, snow
// and lightning (canvas, in front). One requestAnimationFrame loop drives both
// canvases and stops whenever the hero is off-screen or the tab is hidden.

import type { WeatherLook } from './wmo';
import type { Phase } from './sun';

export interface SceneState {
  phase: Phase;
  look: WeatherLook;
  /** Wind speed in km/h. */
  wind: number;
  sun: { elevation: number; hourAngle: number };
  /** Moon phase, 0 = new, 0.5 = full. */
  moon: number;
}

interface Drop {
  x: number;
  y: number;
  v: number;
  len: number;
  r: number;
  sway: number;
  z: number;
}

interface Cloud {
  x: number;
  /** Top of the sprite, padding included. */
  y: number;
  w: number;
  /** Height of the sprite, padding included. */
  h: number;
  speed: number;
  sprite: HTMLCanvasElement;
}

type RGB = [number, number, number];

// Puffs reach up to 0.16 h above a cloud's body and down to its bottom edge.
const CLOUD_PAD_TOP = 0.2;
const CLOUD_PAD_BOTTOM = 0.04;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rgba = ([r, g, b]: RGB, a: number) => `rgba(${r},${g},${b},${a})`;

/** SVG path for the lit part of a unit-radius moon. Waxing moons are lit on the right. */
export function moonPath(phase: number): string {
  const k = Math.cos(2 * Math.PI * phase);
  const rx = Math.abs(k).toFixed(3);
  return phase < 0.5
    ? `M0 -1A1 1 0 0 1 0 1A${rx} 1 0 0 ${k > 0 ? 0 : 1} 0 -1Z`
    : `M0 -1A1 1 0 0 0 0 1A${rx} 1 0 0 ${k > 0 ? 1 : 0} 0 -1Z`;
}

export class Scene {
  private readonly root: HTMLElement;
  private readonly cloudCanvas: HTMLCanvasElement;
  private readonly fxCanvas: HTMLCanvasElement;
  private readonly starCanvas: HTMLCanvasElement;
  private readonly cloudCtx: CanvasRenderingContext2D;
  private readonly fxCtx: CanvasRenderingContext2D;
  private readonly starCtx: CanvasRenderingContext2D;
  private readonly moonLit: SVGPathElement | null;
  private readonly skylineBox: HTMLElement | null;
  private readonly reduced: boolean;

  private w = 0;
  private h = 0;
  private dpr = 1;
  private horizon = 76; // % of scene height where rooftops sit

  private state: SceneState | null = null;
  private drops: Drop[] = [];
  private clouds: Cloud[] = [];
  private slant = 0.15;
  private drift = 0;

  private running = false;
  private raf = 0;
  private last = 0;
  private t = 0;
  private nextBolt = 0;
  private bolt: { pts: [number, number][]; until: number } | null = null;
  private fadeTimer = 0;

  /**
   * `horizon` fixes where the ground sits, as a percentage of the scene's height,
   * for scenes without a skyline inside them (the full-page sky).
   */
  constructor(root: HTMLElement, opts: { reducedMotion: boolean; horizon?: number }) {
    this.root = root;
    this.reduced = opts.reducedMotion;
    if (opts.horizon !== undefined) this.horizon = opts.horizon;
    const q = <T extends Element>(sel: string) => root.querySelector(sel) as T;
    this.cloudCanvas = q<HTMLCanvasElement>('[data-clouds]');
    this.fxCanvas = q<HTMLCanvasElement>('[data-fx]');
    this.starCanvas = q<HTMLCanvasElement>('[data-stars]');
    this.cloudCtx = this.cloudCanvas.getContext('2d')!;
    this.fxCtx = this.fxCanvas.getContext('2d')!;
    this.starCtx = this.starCanvas.getContext('2d')!;
    this.moonLit = root.querySelector('[data-moon-lit]');
    this.skylineBox = root.querySelector('[data-skylines]');
    // The observer's first callback arrives after the browser's own layout, so
    // measuring there doesn't force an extra synchronous layout at startup.
    new ResizeObserver(() => this.resize()).observe(root);
  }

  // ---------------------------------------------------------------- sizing

  private resize(): void {
    const rect = this.root.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.w = rect.width;
    this.h = rect.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const c of [this.cloudCanvas, this.fxCanvas, this.starCanvas]) {
      c.width = Math.round(this.w * this.dpr);
      c.height = Math.round(this.h * this.dpr);
      c.getContext('2d')!.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    if (this.skylineBox) {
      const box = this.skylineBox.getBoundingClientRect();
      // Rooftops sit roughly halfway down the skyline drawing.
      this.horizon = clamp(((box.top - rect.top + box.height * 0.5) / this.h) * 100, 40, 92);
    }
    this.drawStars();
    if (this.state) {
      this.applyCss(this.state);
      this.configure(this.state);
      if (!this.running) this.drawFrame();
    }
  }

  // ---------------------------------------------------------------- state

  set(state: SceneState): void {
    const first = !this.state;
    this.state = state;
    this.applyCss(state);
    window.clearTimeout(this.fadeTimer);
    if (first || this.reduced) {
      this.configure(state);
      if (!this.running) this.drawFrame();
      return;
    }
    // Fade the canvases out, swap the weather, fade back in.
    this.root.classList.add('is-swapping');
    this.fadeTimer = window.setTimeout(() => {
      this.configure(state);
      if (!this.running) this.drawFrame();
      this.root.classList.remove('is-swapping');
    }, 420);
  }

  private applyCss(s: SceneState): void {
    const { look, phase, sun } = s;
    const style = this.root.style;
    this.root.dataset.phase = phase;

    // Grey veil over the sky for overcast, rain, snow, fog and storms.
    let veil = clamp((look.clouds - 0.35) / 0.65, 0, 1) * 0.7;
    if (look.precip !== 'none') veil += 0.12;
    if (look.fog) veil += 0.15;
    if (look.thunder) veil += 0.1;
    style.setProperty('--veil', clamp(veil, 0, 0.9).toFixed(3));

    const clear = 1 - clamp(look.clouds, 0, 1);
    const stars = phase === 'night' ? clear : phase === 'day' ? 0 : clear * 0.35;
    style.setProperty('--stars', stars.toFixed(3));

    // Sun: morning to the left, evening to the right; height from elevation.
    const x = 50 + clamp(sun.hourAngle / 110, -1, 1) * 40;
    const y = this.horizon - (clamp(sun.elevation, -12, 65) / 65) * (this.horizon - 9);
    const sunVisible = clamp((sun.elevation + 3) / 6, 0, 1) * (1 - 0.92 * clamp((look.clouds - 0.3) / 0.6, 0, 1));
    style.setProperty('--sun-x', `${x.toFixed(2)}%`);
    style.setProperty('--sun-y', `${y.toFixed(2)}%`);
    style.setProperty('--sun-o', sunVisible.toFixed(3));
    this.root.toggleAttribute('data-sun-low', sun.elevation < 10);

    const moonUp = phase === 'night' ? 1 : phase === 'day' ? 0 : sun.elevation < -2 ? 0.55 : 0;
    const lit = (1 - Math.cos(2 * Math.PI * s.moon)) / 2;
    style.setProperty('--moon-o', (moonUp * (lit < 0.03 ? 0 : 1) * (1 - 0.88 * clamp(look.clouds, 0, 1))).toFixed(3));
    this.moonLit?.setAttribute('d', moonPath(s.moon));

    style.setProperty('--fog', look.fog ? '1' : look.precip === 'snow' && look.intensity >= 3 ? '0.35' : '0');
  }

  // ---------------------------------------------------------------- particles & clouds

  private configure(s: SceneState): void {
    if (!this.w || !this.h) return; // not measured yet; resize() configures later
    const { look, wind } = s;
    const area = clamp((this.w * this.h) / (1440 * 860), 0.3, 1.6);
    const per: Record<string, number[]> = {
      rain: [0, 120, 230, 380],
      drizzle: [0, 80, 130, 180],
      snow: [0, 90, 170, 280],
      none: [0, 0, 0, 0],
    };
    const count = Math.round((per[look.precip] ?? per.none)[look.intensity] * area);
    this.slant = clamp(wind / 45, 0.04, 0.6);
    this.drift = clamp(wind, 0, 60) * 0.9;
    this.drops = Array.from({ length: count }, () => this.spawn(look, true));
    this.nextBolt = this.t + 1.5 + Math.random() * 3;
    this.bolt = null;
    this.buildClouds(s);
  }

  private spawn(look: WeatherLook, initial: boolean): Drop {
    const z = Math.random();
    if (look.precip === 'snow') {
      return {
        x: Math.random() * this.w,
        y: initial ? Math.random() * this.h : -6 - Math.random() * 40,
        v: 22 + z * 58,
        len: 0,
        r: 0.8 + z * 2.4,
        sway: Math.random() * Math.PI * 2,
        z,
      };
    }
    const drizzle = look.precip === 'drizzle' ? 0.6 : 1;
    return {
      x: Math.random() * (this.w + this.slant * this.h) - this.slant * this.h,
      y: initial ? Math.random() * this.h : -20 - Math.random() * this.h * 0.3,
      v: (680 + z * 520) * (drizzle < 1 ? 0.7 : 1),
      len: (10 + z * 16) * drizzle,
      r: 0,
      sway: 0,
      z,
    };
  }

  private cloudColors(s: SceneState): { body: RGB; shade: RGB; alpha: number } {
    const wet = s.look.precip !== 'none' || s.look.thunder;
    const heavy = s.look.clouds > 0.85;
    switch (s.phase) {
      case 'night':
        return { body: [72, 82, 112], shade: [22, 27, 42], alpha: 0.55 };
      case 'dawn':
        return wet ? { body: [180, 168, 178], shade: [92, 84, 104], alpha: 0.85 } : { body: [255, 226, 222], shade: [150, 118, 150], alpha: 0.85 };
      case 'dusk':
        return wet ? { body: [160, 140, 156], shade: [70, 58, 82], alpha: 0.85 } : { body: [255, 204, 188], shade: [112, 84, 122], alpha: 0.85 };
      default:
        if (wet) return { body: [196, 202, 210], shade: [104, 112, 126], alpha: 0.92 };
        if (heavy) return { body: [228, 231, 235], shade: [138, 146, 158], alpha: 0.9 };
        return { body: [255, 255, 255], shade: [158, 170, 186], alpha: 0.9 };
    }
  }

  private buildClouds(s: SceneState): void {
    const n = Math.round(clamp(s.look.clouds, 0, 1) * 10);
    const colors = this.cloudColors(s);
    const skyH = (this.horizon / 100) * this.h;
    this.clouds = [];
    for (let i = 0; i < n; i++) {
      const w = clamp(this.w * (0.2 + Math.random() * 0.24), 160, 620);
      const h = w * 0.36;
      const sprite = this.cloudSprite(w, h, colors);
      this.clouds.push({
        x: Math.random() * (this.w + w) - w,
        y: skyH * (0.04 + (i / Math.max(1, n)) * 0.55) + (Math.random() - 0.5) * skyH * 0.12 - h * 0.3 - h * CLOUD_PAD_TOP,
        w,
        h: h * (1 + CLOUD_PAD_TOP + CLOUD_PAD_BOTTOM),
        speed: (5 + clamp(s.wind, 0, 60) * 0.45) * (0.6 + Math.random() * 0.8),
        sprite,
      });
    }
  }

  // The body is w × h, but the middle puffs rise above it, so the canvas gets
  // headroom (and a little footroom) or their tops would be cut off flat.
  private cloudSprite(w: number, h: number, c: { body: RGB; shade: RGB; alpha: number }): HTMLCanvasElement {
    const top = h * CLOUD_PAD_TOP;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(w * this.dpr);
    canvas.height = Math.ceil(h * (1 + CLOUD_PAD_TOP + CLOUD_PAD_BOTTOM) * this.dpr);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(this.dpr, this.dpr);
    ctx.translate(0, top);
    const puffs = 6 + Math.floor(Math.random() * 5);
    for (let i = 0; i < puffs; i++) {
      const t = i / (puffs - 1);
      const px = w * (0.16 + 0.68 * t) + (Math.random() - 0.5) * w * 0.06;
      const bump = Math.sin(t * Math.PI) * h * 0.18;
      const py = h * 0.6 - bump + (Math.random() - 0.5) * h * 0.08;
      const pr = h * (0.26 + Math.sin(t * Math.PI) * 0.2 + Math.random() * 0.08);
      const g = ctx.createRadialGradient(px, py - pr * 0.25, pr * 0.1, px, py, pr);
      g.addColorStop(0, rgba(c.body, c.alpha));
      g.addColorStop(0.55, rgba(c.body, c.alpha * 0.8));
      g.addColorStop(1, rgba(c.body, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Shade the underside.
    ctx.globalCompositeOperation = 'source-atop';
    const shade = ctx.createLinearGradient(0, h * 0.35, 0, h);
    shade.addColorStop(0, rgba(c.shade, 0));
    shade.addColorStop(1, rgba(c.shade, 0.55));
    ctx.fillStyle = shade;
    ctx.fillRect(0, -top, w, h * (1 + CLOUD_PAD_TOP + CLOUD_PAD_BOTTOM));
    return canvas;
  }

  // ---------------------------------------------------------------- loop

  start(): void {
    if (this.running || this.reduced) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  get isRunning(): boolean {
    return this.running;
  }

  private frame = (now: number): void => {
    if (!this.running) return;
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.t += dt;
    this.step(dt);
    this.drawFrame();
    this.raf = requestAnimationFrame(this.frame);
  };

  private step(dt: number): void {
    const s = this.state;
    if (!s) return;
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > this.w + 20) c.x = -c.w - Math.random() * 120;
    }
    const snow = s.look.precip === 'snow';
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      d.y += d.v * dt;
      if (snow) {
        d.x += (Math.sin(this.t * 0.8 + d.sway) * 16 * (0.4 + d.z) + this.drift * (0.3 + d.z * 0.7)) * dt;
        if (d.x > this.w + 6) d.x -= this.w + 12;
        if (d.x < -6) d.x += this.w + 12;
        if (d.y > this.h + 6) this.drops[i] = this.spawn(s.look, false);
      } else {
        d.x += d.v * dt * this.slant;
        if (d.y - d.len > this.h || d.x - d.len * this.slant > this.w) this.drops[i] = this.spawn(s.look, false);
      }
    }
    if (s.look.thunder && this.t > this.nextBolt) {
      this.strike();
      this.nextBolt = this.t + 3 + Math.random() * 6;
    }
    if (this.bolt && this.t > this.bolt.until) this.bolt = null;
  }

  private strike(): void {
    const pts: [number, number][] = [];
    let x = this.w * (0.25 + Math.random() * 0.6);
    let y = 0;
    const end = this.h * ((this.horizon - 6) / 100);
    pts.push([x, y]);
    while (y < end) {
      y += this.h * (0.05 + Math.random() * 0.06);
      x += (Math.random() - 0.5) * 46;
      pts.push([x, Math.min(y, end)]);
    }
    this.bolt = { pts, until: this.t + 0.16 };
    this.root.classList.remove('is-flash');
    void this.root.offsetWidth; // restart the CSS flash animation
    this.root.classList.add('is-flash');
  }

  private drawFrame(): void {
    const s = this.state;
    if (!s) return;

    // Clouds (behind the skyline)
    const cc = this.cloudCtx;
    cc.clearRect(0, 0, this.w, this.h);
    for (const c of this.clouds) cc.drawImage(c.sprite, c.x, c.y, c.w, c.h);

    // Precipitation and lightning (in front)
    const fc = this.fxCtx;
    fc.clearRect(0, 0, this.w, this.h);
    const night = s.phase === 'night';
    if (s.look.precip === 'snow') {
      fc.fillStyle = night ? 'rgba(232,238,255,0.85)' : 'rgba(255,255,255,0.92)';
      fc.beginPath();
      for (const d of this.drops) {
        fc.moveTo(d.x + d.r, d.y);
        fc.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      }
      fc.fill();
    } else if (this.drops.length) {
      const drizzle = s.look.precip === 'drizzle';
      const base: RGB = night ? [176, 194, 228] : s.phase === 'day' ? [70, 86, 110] : [90, 84, 112];
      for (const [near, width, alpha] of [
        [false, drizzle ? 0.7 : 0.9, night ? 0.28 : 0.26],
        [true, drizzle ? 0.9 : 1.3, night ? 0.42 : 0.4],
      ] as const) {
        fc.strokeStyle = rgba(base, alpha);
        fc.lineWidth = width;
        fc.beginPath();
        for (const d of this.drops) {
          if (d.z > 0.6 !== near) continue;
          fc.moveTo(d.x, d.y);
          fc.lineTo(d.x - this.slant * d.len, d.y - d.len);
        }
        fc.stroke();
      }
    }
    if (this.bolt) {
      fc.save();
      fc.strokeStyle = 'rgba(255,255,255,0.95)';
      fc.lineWidth = 2.2;
      fc.shadowColor = 'rgba(190,210,255,0.9)';
      fc.shadowBlur = 14;
      fc.beginPath();
      this.bolt.pts.forEach(([x, y], i) => (i ? fc.lineTo(x, y) : fc.moveTo(x, y)));
      fc.stroke();
      fc.restore();
    }
  }

  private drawStars(): void {
    const ctx = this.starCtx;
    ctx.clearRect(0, 0, this.w, this.h);
    const n = Math.round(clamp((this.w * this.h) / 6500, 60, 260));
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < n; i++) {
      const x = rand() * this.w;
      const y = Math.pow(rand(), 1.4) * this.h * (this.horizon / 100) * 0.92;
      const r = 0.35 + rand() * 1.05;
      ctx.fillStyle = `rgba(255,255,245,${(0.35 + rand() * 0.6).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
