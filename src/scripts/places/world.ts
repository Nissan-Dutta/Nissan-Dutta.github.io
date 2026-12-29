// Controller for the home page's world: the fixed sky shows the selected
// place's real time of day and live weather, the vistas between sections show
// its famous spots, and the switcher at the top changes the place. The choice
// is remembered on this device.

import { fetchWeather, type CurrentWeather } from './weather';
import { describeWeather } from './wmo';
import { moonPhase, phaseFor, sunPosition } from './sun';
import { localTime } from './format';
import { iconSvg } from './icons';
import { Scene } from './scene';

interface SpotMeta {
  id: string;
  name: string;
}

interface WorldPlace {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  tz: string;
  note?: string;
  spots: SpotMeta[];
}

interface WorldData {
  /** URL of a place's spot markup, with `{place}` standing for its id. */
  src: string;
  places: WorldPlace[];
}

const STORAGE_KEY = 'place';
const REFRESH_MS = 15 * 60_000;
const TICK_MS = 30_000;

type Status = 'loading' | 'ok' | 'failed';

const remember = (id: string): void => {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* storage unavailable (private mode): the choice lasts for this page only */
  }
};

const recall = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

/** Whole degrees in Celsius, as a short tag: "12°". Empty when unknown. */
const degrees = (c: number | null | undefined): string => (c == null || Number.isNaN(c) ? '' : `${Math.round(c) || 0}°C`);

export function initWorld(): void {
  const sceneEl = document.querySelector<HTMLElement>('[data-world-scene]');
  const dataEl = document.querySelector('[data-world-json]');
  if (!sceneEl || !dataEl) return;

  const data = JSON.parse(dataEl.textContent || '{}') as WorldData;
  const places = data.places ?? [];
  if (!places.length) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = new Scene(sceneEl, { reducedMotion: reduced, horizon: 96 });
  const vistas = Array.from(document.querySelectorAll<HTMLElement>('[data-vista]'));

  const switcher = document.querySelector<HTMLElement>('[data-place-switch]');
  const toggle = switcher?.querySelector<HTMLButtonElement>('[data-ps-toggle]') ?? null;
  const panel = switcher?.querySelector<HTMLElement>('[data-ps-panel]') ?? null;
  const options = Array.from(switcher?.querySelectorAll<HTMLButtonElement>('[data-ps-option]') ?? []);
  const ui = {
    name: switcher?.querySelector<HTMLElement>('[data-ps-name]') ?? null,
    meta: switcher?.querySelector<HTMLElement>('[data-ps-meta]') ?? null,
    icon: switcher?.querySelector<HTMLElement>('[data-ps-icon]') ?? null,
    live: switcher?.querySelector<HTMLElement>('[data-ps-live]') ?? null,
  };

  const byId = (id: string | null | undefined) => places.find((p) => p.id === id);
  let place: WorldPlace = byId(recall()) ?? places[0];
  let weather: Record<string, CurrentWeather> = {};
  let status: Status = 'loading';
  let pageVisible = document.visibilityState !== 'hidden';

  // ------------------------------------------------------------ spot markup

  const markup = new Map<string, Record<string, string>>();
  const loading = new Map<string, Promise<Record<string, string> | null>>();

  function loadSpots(p: WorldPlace): Promise<Record<string, string> | null> {
    const cached = markup.get(p.id);
    if (cached) return Promise.resolve(cached);
    let pending = loading.get(p.id);
    if (!pending) {
      pending = fetch(data.src.replace('{place}', encodeURIComponent(p.id)))
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<Record<string, string>>;
        })
        .then((m) => {
          markup.set(p.id, m);
          return m;
        })
        .catch(() => {
          loading.delete(p.id); // try again next time
          return null;
        });
      loading.set(p.id, pending);
    }
    return pending;
  }

  // ------------------------------------------------------------ state

  function stateFor(p: WorldPlace, now: Date) {
    const w = weather[p.id];
    const look = describeWeather(w?.code ?? null, w?.cloudCover ?? null);
    if (!w) {
      look.label = status === 'loading' ? 'Loading weather…' : 'Weather unavailable';
      look.clouds = 0.25;
      look.icon = 'partly';
    }
    const sun = sunPosition(now, p.lat, p.lon);
    return { look, sun, phase: phaseFor(sun), wind: w?.windSpeed ?? 8, temp: w?.temperature ?? null };
  }

  /** "12°C · Light rain · 15:30" for a place. */
  function summary(p: WorldPlace, now: Date): string {
    const st = stateFor(p, now);
    // Until weather arrives, or when it can't be fetched, show only the local time.
    const showLabel = !!weather[p.id];
    return [degrees(st.temp), showLabel ? st.look.label : '', localTime(now, p.tz)].filter(Boolean).join(' · ');
  }

  // ------------------------------------------------------------ rendering

  let lastSceneKey = '';

  function renderScene(force = false): void {
    const now = new Date();
    const st = stateFor(place, now);
    for (const v of vistas) {
      const svg = v.querySelector<SVGSVGElement>('[data-vista-svg]');
      if (svg) svg.dataset.phase = st.phase;
    }
    const key = `${place.id}|${st.phase}|${st.look.label}|${st.look.intensity}|${Math.round(st.sun.elevation)}`;
    if (!force && key === lastSceneKey) return;
    lastSceneKey = key;
    scene.set({ phase: st.phase, look: st.look, wind: st.wind, sun: st.sun, moon: moonPhase(now) });
  }

  function renderSwitcher(): void {
    const now = new Date();
    const st = stateFor(place, now);
    if (ui.name) ui.name.textContent = place.name;
    if (ui.meta) ui.meta.textContent = summary(place, now);
    if (ui.icon) ui.icon.innerHTML = iconSvg(st.look.icon, st.phase === 'night');
    for (const o of options) {
      const p = byId(o.dataset.psOption);
      o.setAttribute('aria-pressed', String(p === place));
      const meta = o.querySelector<HTMLElement>('[data-ps-option-meta]');
      if (p && meta) meta.textContent = summary(p, now);
    }
  }

  /** Put the place's spots into the vistas, in order; vistas beyond its spots are hidden. */
  async function renderVistas(): Promise<void> {
    const p = place;
    vistas.forEach((v, i) => {
      const spot = p.spots[i];
      const name = v.querySelector<HTMLElement>('[data-vista-name]');
      const where = v.querySelector<HTMLElement>('[data-vista-place]');
      if (!spot) {
        // More vistas than this place has spots: take the extra one out entirely,
        // caption and drawing, so no stray "—" or old drawing is left behind.
        v.hidden = true;
        if (name) name.textContent = '';
        if (where) where.textContent = '';
        const svg = v.querySelector<SVGSVGElement>('[data-vista-svg]');
        if (svg && v.dataset.shown) svg.innerHTML = '';
        delete v.dataset.shown;
        return;
      }
      v.hidden = false;
      if (name) name.textContent = spot.name;
      if (where) where.textContent = p.name;
    });
    const key = (i: number) => `${p.id}/${p.spots[i].id}`;
    const needsFetch = vistas.some((v, i) => !!p.spots[i] && v.dataset.shown !== key(i));
    if (!needsFetch) return;
    const m = await loadSpots(p);
    if (!m || p !== place) return; // failed, or the visitor already chose another place
    // One drawing per task, nearest first, so parsing never blocks the page for long.
    for (const [i, v] of vistas.entries()) {
      const spot = p.spots[i];
      const svg = v.querySelector<SVGSVGElement>('[data-vista-svg]');
      if (!spot || !svg || v.dataset.shown === key(i)) continue;
      svg.innerHTML = m[spot.id] ?? '';
      svg.removeAttribute('data-inline');
      v.dataset.shown = key(i);
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (p !== place) return;
    }
  }

  function choose(p: WorldPlace, byUser: boolean): void {
    const changed = p !== place;
    place = p;
    document.documentElement.dataset.place = p.id;
    if (byUser) remember(p.id);
    if (changed) document.documentElement.classList.add('is-place-swapping');
    void renderVistas().finally(() => {
      requestAnimationFrame(() => document.documentElement.classList.remove('is-place-swapping'));
    });
    renderScene(true);
    renderSwitcher();
    if (byUser && ui.live) {
      ui.live.textContent = `Background now shows ${p.name}, ${p.country}. ${summary(p, new Date())}.`;
    }
  }

  // ------------------------------------------------------------ switcher

  function setOpen(open: boolean, focusToggle = false): void {
    if (!toggle || !panel) return;
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) {
      renderSwitcher();
      (options.find((o) => o.getAttribute('aria-pressed') === 'true') ?? options[0])?.focus();
    } else if (focusToggle) {
      toggle.focus();
    }
  }

  toggle?.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  options.forEach((o, i) => {
    o.addEventListener('click', () => {
      const p = byId(o.dataset.psOption);
      if (p) choose(p, true);
      setOpen(false, true);
    });
    o.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (step) {
        e.preventDefault();
        options[(i + step + options.length) % options.length].focus();
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        options[e.key === 'Home' ? 0 : options.length - 1].focus();
      }
    });
  });
  switcher?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
      e.preventDefault();
      setOpen(false, true);
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (switcher && toggle?.getAttribute('aria-expanded') === 'true' && !switcher.contains(e.target as Node)) setOpen(false);
  });
  switcher?.addEventListener('focusout', (e) => {
    if (!switcher.contains(e.relatedTarget as Node | null) && e.relatedTarget) setOpen(false);
  });

  // ------------------------------------------------------------ parallax
  // The drawings settle slowly into place as their vista scrolls past.

  if (!reduced) {
    const onScreen = new Set<HTMLElement>();
    let queued = false;
    const update = () => {
      queued = false;
      const vh = window.innerHeight || 1;
      for (const v of onScreen) {
        const r = v.getBoundingClientRect();
        // -1 when the vista enters at the bottom, 1 when it leaves at the top.
        const t = Math.max(-1, Math.min(1, 1 - ((r.top + r.height / 2) / vh) * 2));
        v.style.setProperty('--vista-t', t.toFixed(3));
      }
    };
    const queue = () => {
      if (!queued && onScreen.size) {
        queued = true;
        requestAnimationFrame(update);
      }
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) onScreen.add(el);
        else onScreen.delete(el);
      }
      queue();
    });
    vistas.forEach((v) => io.observe(v));
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
  }

  // ------------------------------------------------------------ lifecycle

  const sync = () => (pageVisible ? scene.start() : scene.stop());
  document.addEventListener('visibilitychange', () => {
    pageVisible = document.visibilityState !== 'hidden';
    sync();
  });

  window.setInterval(() => {
    if (!pageVisible) return;
    renderScene();
    renderSwitcher();
  }, TICK_MS);

  async function loadWeather(): Promise<void> {
    const got = await fetchWeather(places);
    if (Object.keys(got).length) {
      weather = got;
      status = 'ok';
    } else if (status === 'loading') {
      status = 'failed';
    }
    renderScene(true);
    renderSwitcher();
  }
  window.setInterval(() => {
    if (pageVisible) void loadWeather();
  }, REFRESH_MS);

  document.documentElement.classList.add('world-live');
  choose(place, false);
  sync();
  void loadWeather();
}
