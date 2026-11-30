/** Formatting helpers: Indian rupees, IST dates, plurals. */
const TZ = 'Asia/Kolkata';

export const inr = (n: number): string =>
  '₹' + Math.round(n).toLocaleString('en-IN');

export const plural = (n: number, one: string, many = one + 's'): string => `${n} ${n === 1 ? one : many}`;

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-IN', { timeZone: TZ, ...opts });

/** "Sat 5 Dec" */
export const day = (iso: string): string => fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso));
/** "10:00" (24 h) */
export const time = (iso: string): string => fmt({ hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));
/** "8 pm" / "10:30 am" (friendly copy) */
export const friendlyTime = (iso: string): string => {
  const s = fmt({ hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(iso)).toLowerCase().replace(/\s/g, ' ');
  return s.replace(':00', '');
};
/** "Sat 5 Dec, 10:00" */
export const dayTime = (iso: string): string => `${day(iso)}, ${time(iso)}`;

export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
export const ms = (iso: string): number => new Date(iso).getTime();
export const iso = (t: number): string => new Date(t).toISOString();
export const addHours = (isoStr: string, h: number): string => iso(ms(isoStr) + h * HOUR);

/** "in 2 h", "in 3 days", "2 h ago" relative to now */
export const relative = (target: string, now: string): string => {
  const diff = ms(target) - ms(now);
  const abs = Math.abs(diff);
  const unit = abs >= DAY ? plural(Math.round(abs / DAY), 'day') : abs >= HOUR ? `${Math.round(abs / HOUR)} h` : `${Math.max(1, Math.round(abs / 60000))} min`;
  return diff >= 0 ? `in ${unit}` : `${unit} ago`;
};

/** Hour of day in IST (0–23) */
export const istHour = (isoStr: string): number => Number(fmt({ hour: 'numeric', hour12: false }).format(new Date(isoStr)));
/** Day of week in IST, 0 = Sun */
export const istWeekday = (isoStr: string): number => {
  const w = fmt({ weekday: 'short' }).format(new Date(isoStr));
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(w);
};

/** "Sat 10:00" */
export const weekdayTime = (isoStr: string): string => `${fmt({ weekday: 'short' }).format(new Date(isoStr))} ${time(isoStr)}`;
/** "today at 8 pm", "tomorrow at 10 am", "Mon 7 Dec at 8 pm" (IST calendar days relative to now). */
export const whenPhrase = (target: string, now: string): string => {
  const k = (s: string) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(s));
  const d = Math.round((Date.parse(k(target)) - Date.parse(k(now))) / DAY);
  const dayPart = d === 0 ? 'today' : d === 1 ? 'tomorrow' : d === -1 ? 'yesterday' : day(target);
  return `${dayPart} at ${friendlyTime(target)}`;
};
