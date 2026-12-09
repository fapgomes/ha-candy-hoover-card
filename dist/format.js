// How the card writes times and durations.

/** A time of day in the user's language, following their 12/24-hour choice. */
export function formatTime(date, locale) {
  const options = { hour: "2-digit", minute: "2-digit" };
  if (locale?.time_format === "12") options.hour12 = true;
  if (locale?.time_format === "24") options.hour12 = false;
  return new Intl.DateTimeFormat(locale?.language, options).format(date);
}

/** Minutes written as the manufacturer's app does: 0h30, 2h07. */
export function formatDuration(minutes) {
  const whole = Math.max(0, Math.round(minutes));
  return `${Math.floor(whole / 60)}h${String(whole % 60).padStart(2, "0")}`;
}

/** Hours with at most one decimal, in the user's language: 2,5 h. */
export function formatHours(hours, language) {
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(hours);
  return `${number} h`;
}

/** A short day and a time: "qua., 9/12 · 11:42". */
export function formatDayTime(date, locale) {
  const day = new Intl.DateTimeFormat(locale?.language, { weekday: "short", day: "numeric", month: "numeric" }).format(date);
  return `${day} · ${formatTime(date, locale)}`;
}
