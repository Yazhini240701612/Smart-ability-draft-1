import { monthSlugs } from "../data/months.js";

export function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function calendarCells(year, monthIndex) {
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const total = daysInMonth(year, monthIndex);
  const cells = [];

  for (let index = 0; index < firstWeekday; index += 1) {
    cells.push({ type: "empty", key: `empty-${index}` });
  }

  for (let day = 1; day <= total; day += 1) {
    cells.push({
      type: "day",
      key: `${monthSlugs[monthIndex]}-${day}`,
      day,
      weekday: new Date(year, monthIndex, day).toLocaleDateString("en-IN", { weekday: "long" }),
      date: new Date(year, monthIndex, day),
    });
  }

  return cells;
}

export function dateLabel(year, monthIndex, day, locale) {
  const formatterLocale = locale === "ta" ? "ta-IN" : "en-IN";
  return new Intl.DateTimeFormat(formatterLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, monthIndex, Number(day)));
}
