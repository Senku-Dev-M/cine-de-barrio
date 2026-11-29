const cinemaTimeZone = "America/La_Paz";

const fullDate = new Intl.DateTimeFormat("es-BO", {
  weekday: "long", day: "numeric", month: "long", timeZone: cinemaTimeZone,
});

const compactDate = new Intl.DateTimeFormat("es-BO", {
  weekday: "short", day: "numeric", month: "short", timeZone: cinemaTimeZone,
});

const localTime = new Intl.DateTimeFormat("es-BO", {
  hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: cinemaTimeZone,
});

const localCalendar = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: cinemaTimeZone,
});

export function dateInLaPaz(date: Date) {
  return localCalendar.format(date);
}

export function formatShowDate(date: Date, compact = false) {
  return (compact ? compactDate : fullDate).format(date);
}

export function formatShowTime(date: Date) {
  return localTime.format(date);
}
