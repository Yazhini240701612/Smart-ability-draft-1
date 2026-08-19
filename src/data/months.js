import { games } from "./games.js";
import { eventsForMonth } from "./festivals.js";
import { personalities } from "./personalities.js";
import { qrForMonth } from "./qr.js";

export const monthSlugs = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

export const months = monthSlugs.map((slug, index) => {
  const personality = personalities.find((person) => person.month === slug);
  const game = games.find((item) => item.month === slug);
  return {
    slug,
    index,
    year: new Date().getFullYear(),
    personalityId: personality?.id,
    gameId: game?.id,
    festivals: eventsForMonth(slug),
    specialDates: eventsForMonth(slug),
    dailyLearning: `${slug}-daily-learning`,
    qr: qrForMonth(slug),
    activities: [`${slug}-calendar`, `${slug}-game`, `${slug}-daily-learning`],
  };
});

export function currentMonthSlug() {
  return monthSlugs[new Date().getMonth()];
}

export function findMonth(slug) {
  return months.find((month) => month.slug === slug);
}

export function adjacentMonth(slug, direction) {
  const index = monthSlugs.indexOf(slug);
  const next = (index + direction + monthSlugs.length) % monthSlugs.length;
  return monthSlugs[next];
}
