import type { Icon } from './wmo';

// 24×24 line icons for the postcard. Static strings from this file only.
const CLOUD = '<path d="M7.5 18.5h9.2a3.8 3.8 0 0 0 .5-7.6A5.6 5.6 0 0 0 6.4 12a3.3 3.3 0 0 0 1.1 6.5Z"/>';
const CLOUD_HIGH = '<path d="M7.5 14.5h9.2a3.8 3.8 0 0 0 .5-7.6A5.6 5.6 0 0 0 6.4 8a3.3 3.3 0 0 0 1.1 6.5Z"/>';
const SUN =
  '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>';
const MOON = '<path d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1Z"/>';
const SMALL_SUN = '<circle cx="8" cy="8" r="2.8"/><path d="M8 2v1.3M2 8h1.3M3.8 3.8l.9.9M12.2 3.8l-.9.9"/>';
const SMALL_MOON = '<path d="M11.5 9.6A4.6 4.6 0 0 1 5.4 3.5a4.6 4.6 0 1 0 6.1 6.1Z"/>';
const PARTLY_CLOUD = '<path d="M9.5 19.5h8.2a3.4 3.4 0 0 0 .4-6.8 5 5 0 0 0-9.6 1.3 3 3 0 0 0 1 5.5Z"/>';

const ICONS: Record<Icon, (night: boolean) => string> = {
  clear: (night) => (night ? MOON : SUN),
  partly: (night) => (night ? SMALL_MOON : SMALL_SUN) + PARTLY_CLOUD,
  cloudy: () => CLOUD,
  fog: () => CLOUD_HIGH + '<path d="M4 17.5h16M6 20.5h12"/>',
  drizzle: () => CLOUD_HIGH + '<path d="M8 17.5v.8M12 18v.8M16 17.5v.8M10 20.5v.8M14 20.5v.8"/>',
  rain: () => CLOUD_HIGH + '<path d="M8.5 17l-1 3M12.5 17l-1 3M16.5 17l-1 3"/>',
  snow: () => CLOUD_HIGH + '<path d="M8 18.5h.01M12 17.5h.01M16 18.5h.01M10 21h.01M14 21h.01" stroke-width="2.4"/>',
  thunder: () => CLOUD_HIGH + '<path d="M12.5 15l-2.5 4h3l-2 4"/>',
};

export function iconSvg(icon: Icon, night: boolean): string {
  const body = (ICONS[icon] ?? ICONS.partly)(night);
  return `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
