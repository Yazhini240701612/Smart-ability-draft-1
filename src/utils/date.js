export function todayLabel(locale) {
  const formatterLocale = locale === "ta" ? "ta-IN" : "en-IN";
  const now = new Date();
  return {
    date: new Intl.DateTimeFormat(formatterLocale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now),
    day: new Intl.DateTimeFormat(formatterLocale, { weekday: "long" }).format(now),
  };
}
