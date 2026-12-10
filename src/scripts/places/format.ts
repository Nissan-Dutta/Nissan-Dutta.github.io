// Small display helpers for the postcard.

export function localTime(date: Date, tz: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(
      date,
    );
  } catch {
    return '';
  }
}

export function toFahrenheit(celsius: number): number {
  return celsius * 1.8 + 32;
}

/** "3°C / 37°F". Rounds to whole degrees and never prints "-0". */
export function temperatureLabel(celsius: number | null | undefined): string {
  if (celsius == null || Number.isNaN(celsius)) return '';
  const c = Math.round(celsius) || 0;
  const f = Math.round(toFahrenheit(celsius)) || 0;
  return `${c}°C / ${f}°F`;
}
