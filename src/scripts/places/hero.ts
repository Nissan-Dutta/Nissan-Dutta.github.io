// Controller for the Living Places hero: picks the place, combines live weather
// with the city's real sun position, updates the scene and the postcard, and
// runs an accessible auto-rotation (pausable, stops on hover/focus, off-screen,
// hidden tabs and for people who prefer reduced motion).

import type { Place } from '../../data/places';
import { fetchWeather, type CurrentWeather } from './weather';
import { describeWeather } from './wmo';
import { moonPhase, phaseFor, sunPosition, type Phase } from './sun';
import { localTime, temperatureLabel } from './format';
import { iconSvg } from './icons';
import { Scene } from './scene';

// Each place shows for 11.25 s (a quarter less than the original 15 s).
const ROTATE_MS = 11_250;
const REFRESH_MS = 15 * 60_000;

type Status = 'loading' | 'ok' | 'failed';

export function initPlacesHero(root: HTMLElement): void {
  const dataEl = root.querySelector('[data-places-json]');
  const sceneEl = root.querySelector<HTMLElement>('[data-scene]');
  const cardEl = root.querySelector<HTMLElement>('[data-postcard]');
  if (!dataEl || !sceneEl || !cardEl) return;
  const card: HTMLElement = cardEl;

  const places = JSON.parse(dataEl.textContent || '[]') as Place[];
  if (!places.length) return;

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = motionQuery.matches;
  const scene = new Scene(sceneEl, { reducedMotion: reduced });
  const skylines = Array.from(root.querySelectorAll<SVGSVGElement>('[data-skyline]'));
  const dots = Array.from(card.querySelectorAll<HTMLButtonElement>('[data-dot]'));
  const $ = <T extends HTMLElement>(sel: string) => card.querySelector<T>(sel)!;
  const ui = {
    name: $('[data-pc-name]'),
    country: $('[data-pc-country]'),
    weather: $('[data-pc-weather]'),
    time: $('[data-pc-time]'),
    note: $('[data-pc-note]'),
    icon: $('[data-pc-icon]'),
    count: $('[data-pc-count]'),
    live: $('[data-pc-live]'),
    toggle: $<HTMLButtonElement>('[data-pc-toggle]'),
    prev: $<HTMLButtonElement>('[data-pc-prev]'),
    next: $<HTMLButtonElement>('[data-pc-next]'),
    bar: $('[data-pc-bar]'),
  };

  let index = 0;
  let weather: Record<string, CurrentWeather> = {};
  let status: Status = 'loading';
  let playing = !reduced;
  let visible = true;
  let pageVisible = document.visibilityState !== 'hidden';
  let hovering = false;
  let focused = false;
  let lastSceneKey = '';

  // ------------------------------------------------------------ state per place

  function stateFor(place: Place, now: Date) {
    const w = weather[place.id];
    const look = describeWeather(w?.code ?? null, w?.cloudCover ?? null);
    if (!w) {
      // No data (yet): draw a calm, lightly clouded sky and say so honestly.
      look.label = status === 'loading' ? 'Loading weather…' : 'Weather unavailable';
      look.clouds = 0.25;
      look.icon = 'partly';
    }
    const sun = sunPosition(now, place.lat, place.lon);
    const phase: Phase = phaseFor(sun);
    return { look, sun, phase, wind: w?.windSpeed ?? 8, temp: w?.temperature ?? null, moon: moonPhase(now) };
  }

  function describe(place: Place, now: Date) {
    const st = stateFor(place, now);
    const time = localTime(now, place.tz);
    const weatherLine = [temperatureLabel(st.temp), st.look.label].filter(Boolean).join(' · ');
    const timeLine = time ? `${time} local time` : '';
    return { st, weatherLine, timeLine };
  }

  // ------------------------------------------------------------ skylines
  // The page carries the first skyline; the rest arrive in one file, fetched
  // when the browser is idle or as soon as someone moves to another place.

  let skylinesLoading: Promise<void> | null = null;

  function ensureSkylines(): Promise<void> {
    skylinesLoading ??= (async () => {
      const src = root.dataset.skylinesSrc;
      if (!src) return;
      try {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const markup = (await res.json()) as Record<string, string>;
        // One drawing per task, starting with the place on screen, so parsing them
        // never blocks the page for long.
        const missing = (svg: SVGSVGElement) => !svg.childElementCount && !!markup[svg.dataset.skyline ?? ''];
        for (;;) {
          const order = skylines.map((_, k) => skylines[(index + k) % skylines.length]);
          const svg = order.find(missing);
          if (!svg) break;
          svg.innerHTML = markup[svg.dataset.skyline ?? ''];
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      } catch {
        skylinesLoading = null; // try again next time a place is shown
      }
    })();
    return skylinesLoading;
  }

  // ------------------------------------------------------------ rendering

  function renderScene(force = false): void {
    const now = new Date();
    // Every skyline gets its own city's time of day, so fades never recolour.
    skylines.forEach((svg, i) => {
      const p = places[i];
      if (p) svg.dataset.phase = phaseFor(sunPosition(now, p.lat, p.lon));
      svg.classList.toggle('is-active', i === index);
    });
    const place = places[index];
    const { st } = describe(place, now);
    const key = `${index}|${st.phase}|${st.look.label}|${st.look.intensity}|${Math.round(st.sun.elevation)}`;
    if (!force && key === lastSceneKey) return;
    lastSceneKey = key;
    scene.set({ phase: st.phase, look: st.look, wind: st.wind, sun: st.sun, moon: st.moon });
  }

  function renderCard(announce: boolean): void {
    const now = new Date();
    const place = places[index];
    const { st, weatherLine, timeLine } = describe(place, now);
    ui.name.textContent = place.name;
    ui.country.textContent = place.country;
    ui.note.textContent = place.note ?? '';
    ui.note.hidden = !place.note;
    ui.weather.textContent = weatherLine;
    ui.time.textContent = timeLine || '\u00a0';
    ui.icon.innerHTML = iconSvg(st.look.icon, st.phase === 'night');
    ui.count.textContent = `${index + 1} / ${places.length}`;
    dots.forEach((d, i) => d.setAttribute('aria-current', i === index ? 'true' : 'false'));
    if (announce) ui.live.textContent = [`${place.name}, ${place.country}`, weatherLine, timeLine].filter(Boolean).join('. ');
  }

  // ------------------------------------------------------------ rotation timer

  let timer = 0;
  let startedAt = 0;
  let remaining = ROTATE_MS;
  let ticking = false;

  function restartBar(): void {
    const bar = ui.bar;
    if (!bar.classList.contains('is-running')) {
      bar.classList.add('is-running');
      return;
    }
    // Rewind the running animation. Re-adding the class would need a forced layout.
    const running = typeof bar.getAnimations === 'function' ? bar.getAnimations() : [];
    if (running.length) {
      for (const animation of running) animation.currentTime = 0;
    } else {
      bar.classList.remove('is-running');
      void bar.offsetWidth;
      bar.classList.add('is-running');
    }
  }

  function runTimer(): void {
    if (ticking) return;
    ticking = true;
    startedAt = performance.now();
    card.dataset.paused = 'false';
    timer = window.setTimeout(() => {
      ticking = false;
      go(index + 1, false);
    }, remaining);
  }

  function haltTimer(): void {
    card.dataset.paused = 'true';
    if (!ticking) return;
    ticking = false;
    window.clearTimeout(timer);
    remaining = Math.max(0, remaining - (performance.now() - startedAt));
  }

  function resetTimer(): void {
    window.clearTimeout(timer);
    ticking = false;
    remaining = ROTATE_MS;
    restartBar();
  }

  function sync(): void {
    const onScreen = visible && pageVisible;
    if (onScreen) scene.start();
    else scene.stop();
    if (playing && onScreen && !hovering && !focused) runTimer();
    else haltTimer();
  }

  function go(i: number, byUser: boolean): void {
    index = (i + places.length) % places.length;
    void ensureSkylines();
    renderScene();
    renderCard(byUser);
    resetTimer();
    sync();
  }

  function setPlaying(next: boolean): void {
    playing = next;
    card.dataset.playing = String(next);
    ui.toggle.setAttribute('aria-label', next ? 'Pause the rotation of places' : 'Play the rotation of places');
    // Announce changes only when the visitor is in control (WAI-ARIA carousel pattern).
    ui.live.setAttribute('aria-live', next ? 'off' : 'polite');
    if (next) resetTimer();
    sync();
  }

  // ------------------------------------------------------------ events

  ui.prev.addEventListener('click', () => {
    setPlaying(false);
    go(index - 1, true);
  });
  ui.next.addEventListener('click', () => {
    setPlaying(false);
    go(index + 1, true);
  });
  ui.toggle.addEventListener('click', () => setPlaying(!playing));
  dots.forEach((dot, i) =>
    dot.addEventListener('click', () => {
      setPlaying(false);
      go(i, true);
    }),
  );
  card.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      setPlaying(false);
      go(index + (e.key === 'ArrowLeft' ? -1 : 1), true);
    }
  });
  card.addEventListener('pointerenter', () => {
    hovering = true;
    sync();
  });
  card.addEventListener('pointerleave', () => {
    hovering = false;
    sync();
  });
  card.addEventListener('focusin', () => {
    focused = true;
    sync();
  });
  card.addEventListener('focusout', (e) => {
    if (!card.contains(e.relatedTarget as Node | null)) {
      focused = false;
      sync();
    }
  });

  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      sync();
    },
    { threshold: 0.05 },
  ).observe(root);

  document.addEventListener('visibilitychange', () => {
    pageVisible = document.visibilityState !== 'hidden';
    sync();
  });

  // Keep the clock and the sky current while the page stays open.
  window.setInterval(() => {
    if (!pageVisible) return;
    renderCard(false);
    renderScene();
  }, 30_000);

  async function loadWeather(): Promise<void> {
    const data = await fetchWeather(places);
    if (Object.keys(data).length) {
      weather = data;
      status = 'ok';
    } else if (status === 'loading') {
      status = 'failed';
    }
    renderScene(true);
    renderCard(false);
  }
  window.setInterval(() => {
    if (pageVisible) void loadWeather();
  }, REFRESH_MS);

  // ------------------------------------------------------------ start

  const whenIdle = (fn: () => void): void => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 4000 });
    else setTimeout(fn, 2000);
  };
  if (document.readyState === 'complete') whenIdle(() => void ensureSkylines());
  else window.addEventListener('load', () => whenIdle(() => void ensureSkylines()), { once: true });

  root.classList.add('is-live');
  setPlaying(playing);
  renderScene(true);
  renderCard(false);
  void loadWeather();
}
