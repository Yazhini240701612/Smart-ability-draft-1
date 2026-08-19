import { readFile } from "node:fs/promises";
import { matchRoute, routes } from "../src/router/routes.js";
import { translations } from "../src/translations/index.js";

const html = await readFile("index.html", "utf8");
const requiredRoutes = [
  "/",
  "/login",
  "/student/dashboard",
  "/student/calendar",
  "/student/activities",
  "/student/routine",
  "/student/reminders",
  "/student/reminders/add",
  "/student/progress",
  "/student/rewards",
  "/student/profile",
  "/student/settings",
  "/student/accessibility",
  "/student/accessibility/vision",
  "/student/accessibility/hearing",
  "/student/accessibility/speech",
  "/staff/dashboard",
  "/caregiver/dashboard",
  "/admin/dashboard",
];

const dynamicRoutes = [
  "/student/calendar/january",
  "/student/calendar/january/26",
  "/student/calendar/january/26/event/republic-day",
  "/student/personality/louis-braille",
  "/student/activities/game/pallanguzhi",
  "/student/activities/game/pallanguzhi/video",
  "/student/activities/game/pallanguzhi/ar",
  "/student/activities/game/pallanguzhi/visual",
  "/student/activities/game/pallanguzhi/quiz",
  "/student/activities/game/pallanguzhi/memory",
  "/student/activities/game/pallanguzhi/puzzle",
  "/student/rewards/pallanguzhi",
  "/student/reminders/monday",
  "/student/monthly/january",
  "/student/overall",
];

const missingRoutes = requiredRoutes.filter((path) => !routes.some((route) => route.path === path));

if (!html.includes('id="app"')) {
  throw new Error("index.html is missing app root");
}

if (missingRoutes.length) {
  throw new Error(`Missing routes: ${missingRoutes.join(", ")}`);
}

for (const path of dynamicRoutes) {
  if (matchRoute(path).route.path === "/") {
    throw new Error(`Dynamic route did not match: ${path}`);
  }
}

for (const locale of ["en", "ta"]) {
  if (!translations[locale]) {
    throw new Error(`Missing ${locale} translations`);
  }
}

console.log(`Smoke test passed with ${routes.length} routes and bilingual labels.`);
