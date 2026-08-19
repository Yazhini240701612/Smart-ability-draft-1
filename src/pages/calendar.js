import {
  accessibleCard,
  appHeader,
  emptyState,
  pageHeader,
  primaryButton,
  profileCard,
  secondaryButton,
  statusBadge,
} from "../components/ui.js";
import {
  activityList,
  allMonthsGrid,
  eventList,
  eventThemeStyle,
  gameCard,
  monthName,
  monthSwitcher,
  monthlyCalendar,
  personBadge,
  qrCard,
} from "../components/calendar.js";
import { dailyContentFor } from "../data/dailyContent.js";
import { dailyLearningFor } from "../data/dailyLearning.js";
import { findEvent } from "../data/festivals.js";
import { findGame } from "../data/games.js";
import { adjacentMonth, currentMonthSlug, findMonth, months } from "../data/months.js";
import { findPersonality } from "../data/personalities.js";
import { overallQr } from "../data/qr.js";
import { dateLabel } from "../utils/calendar.js";
import { isReminderCompleted, remindersForDay, loadDailyProgress, loadFestivalProgress } from "../utils/routine.js";

function monthContext(params = {}) {
  const slug = params.month || currentMonthSlug();
  const month = findMonth(slug) || findMonth(currentMonthSlug());
  const person = findPersonality(month.personalityId);
  const game = findGame(month.gameId);
  return { month, person, game, events: month.festivals };
}

export function CalendarLandingPage({ t, state }) {
  const { month, person, game, events } = monthContext();
  return `
    <div class="app-shell calendar-shell">
      ${appHeader(t, state)}
      ${pageHeader(t("calendar.smartCalendar"), t("calendar.supporting"), "/student/dashboard", t("back"))}
      <section class="calendar-hero">
        <div>
          <p class="eyebrow">${t("appName").toUpperCase()}</p>
          <h1>${t("calendar.title365")}</h1>
          <p>${t("calendar.supporting")}</p>
        </div>
        <div class="current-month-card">
          <span>${t("calendar.currentMonth")}</span>
          <strong>${monthName(t, month.slug)}</strong>
          ${primaryButton(t("calendar.viewAllMonths"), "", "show-months")}
        </div>
      </section>
      ${monthSwitcher(t, month, adjacentMonth(month.slug, -1), adjacentMonth(month.slug, 1))}
      <div class="month-hidden" data-months-list hidden>
        ${allMonthsGrid(t, months)}
      </div>
      ${MonthSection({ t, state, month, person, game, events })}
      <section class="action-row">
        ${secondaryButton(t("calendar.overallExperience"), overallQr.targetRoute)}
      </section>
    </div>
  `;
}

export function MonthCalendarPage({ t, state, params }) {
  const { month, person, game, events } = monthContext(params);
  return `
    <div class="app-shell calendar-shell">
      ${appHeader(t, state)}
      ${pageHeader(t("calendar.smartCalendar"), t("calendar.monthFocus"), "/student/calendar", t("back"))}
      ${monthSwitcher(t, month, adjacentMonth(month.slug, -1), adjacentMonth(month.slug, 1))}
      ${MonthSection({ t, state, month, person, game, events })}
    </div>
  `;
}

function MonthSection({ t, state, month, person, game, events }) {
  return `
    <section class="month-layout">
      <div class="month-main">
        <header class="month-heading">
          <h1>${monthName(t, month.slug).toUpperCase()}</h1>
          ${personBadge(person, t("calendar.viewProfile"), t)}
        </header>
        ${monthlyCalendar(t, state, month, events)}
      </div>
      <aside class="month-side">
        ${gameCard(t, game)}
        ${eventList(t, month, events)}
        ${qrCard(t, month.qr, monthName(t, month.slug))}
        ${activityList(t)}
      </aside>
    </section>
  `;
}

export function PersonalityPage({ t, state, params }) {
  const person = findPersonality(params.personId);
  if (!person) {
    return MissingPage({ t, state, title: t("calendar.personality"), backTo: "/student/calendar" });
  }
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("calendar.personality"), "", `/student/calendar/${person.month}`, t("back"))}
      <section class="person-profile">
        <div class="person-portrait" aria-label="${person.name} portrait placeholder">${person.image}</div>
        <div>
          <p class="eyebrow">${person.birthDate}</p>
          <h1>${person.name}</h1>
          <p>${person.nativePlace}, ${person.country}</p>
        </div>
      </section>
      <section class="profile-details calendar-profile">
        ${profileCard(t("calendar.about"), person.description)}
        ${profileCard(t("calendar.journey"), person.journey)}
        ${profileCard(t("calendar.achievements"), person.achievement)}
        ${profileCard(t("calendar.inspiration"), person.inspiration)}
      </section>
      <section class="action-row">
        ${primaryButton(t("calendar.listenAudio"), "", "audio-placeholder")}
        ${secondaryButton(t("calendar.watchStory"), "", "video-placeholder")}
      </section>
    </div>
  `;
}

export function GamePage({ t, state, params }) {
  const game = findGame(params.gameId);
  if (!game) {
    return MissingPage({ t, state, title: t("calendar.game"), backTo: "/student/calendar" });
  }
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("calendar.game"), "", `/student/calendar/${game.month}`, t("back"))}
      <section class="game-page">
        <img src="${game.image}" alt="${game.imageAlt}" />
        <div>
          <p class="eyebrow">${monthName(t, game.month)}</p>
          <h1>${game.name}</h1>
          <p>${game.description}</p>
          ${statusBadge("warning", t("calendar.enginePlaceholder"))}
        </div>
      </section>
      <section class="settings-list">
        ${profileCard(t("calendar.benefits"), game.benefits)}
        ${profileCard(t("calendar.rules"), game.rules)}
        ${profileCard("AR", game.arExperience)}
        ${profileCard(t("calendar.quiz"), game.quiz)}
      </section>
      <section class="action-row">
        ${primaryButton(t("calendar.startPlaceholder"), "", "game-engine-placeholder")}
      </section>
    </div>
  `;
}

export function DailyLearningPage({ t, state, params }) {
  const month = findMonth(params.month);
  if (!month) {
    return MissingPage({ t, state, title: t("calendar.dailyLearning"), backTo: "/student/calendar" });
  }
  const day = Number(params.date);
  const event = month.festivals.find((item) => item.date === day);
  const content = dailyContentFor(month.slug, day, month.year, event?.id);
  const daily = dailyLearningFor(month.slug, day);
  const label = dateLabel(month.year, month.index, day, state.preferences.language);
  const reminders = remindersForDay(new Date(month.year, month.index, day).toLocaleDateString("en-US", { weekday: "long" }).toLowerCase());
  const dailyId = `${month.year}-${String(month.index + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const dailyProgress = loadDailyProgress()[dailyId] || {};
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("calendar.dailyLearning"), label, `/student/calendar/${month.slug}`, t("back"))}
      <section class="daily-card">
        <p class="eyebrow">${event ? t("daily.festivalPriority") : t("daily.todaysLearning")}</p>
        <img class="daily-image" src="${content.image}" alt="${content.title}" />
        <h1>${content.title}</h1>
        <p>${content.description}</p>
        <p><strong>${t("daily.learningPoint")}:</strong> ${content.learningPoint}</p>
        ${dailyProgress.learningCompleted ? statusBadge("success", t("status.completed")) : statusBadge("warning", t("daily.notCompletedYet"))}
        ${event ? primaryButton(t("daily.openSpecialEvent"), `/student/calendar/${month.slug}/${day}/event/${event.id}`) : ""}
        ${secondaryButton(t("activity.listen"), "", "audio-placeholder")}
        <div class="info-note">
          <strong>${t("calendar.dailyActivity")}</strong>
          <p>${content.activity || daily.activity}</p>
        </div>
        <section class="routine-mini">
          <h2>${t("daily.todayRoutine")}</h2>
          ${reminders.slice(0, 4).map((item) => `<div class="mini-row"><strong>${item.time}</strong><span>${item.title}</span>${statusBadge(isReminderCompleted(item.id, dailyId) ? "success" : "warning", isReminderCompleted(item.id, dailyId) ? t("status.completed") : t("daily.notCompletedYet"))}</div>`).join("")}
        </section>
        ${primaryButton(t("daily.completeLearning"), "", `complete-daily:${dailyId}`)}
        ${secondaryButton(t("calendar.backToCalendar"), `/student/calendar/${month.slug}`)}
      </section>
    </div>
  `;
}

export function EventPage({ t, state, params }) {
  const month = findMonth(params.month);
  const event = findEvent(params.eventId);
  if (!month || !event) {
    return MissingPage({ t, state, title: t("calendar.specialDate"), backTo: "/student/calendar" });
  }
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("calendar.specialDate"), dateLabel(month.year, month.index, event.date, state.preferences.language), `/student/calendar/${month.slug}`, t("back"))}
      <section class="event-page festival-animated" ${eventThemeStyle(event.id)}>
        <div class="event-image">
          <img src="${event.image}" alt="${event.title}" />
          <strong aria-hidden="true">${event.date}</strong>
          <span aria-hidden="true"></span>
        </div>
        <div>
          <p class="eyebrow">${event.type}</p>
          <h1>${event.title}</h1>
          <p>${event.description}</p>
          <p><strong>${t("daily.region")}:</strong> ${event.region}</p>
        </div>
      </section>
      <section class="settings-list">
        ${profileCard(t("daily.whyCelebrate"), event.learning)}
        ${profileCard(t("calendar.origin"), event.origin)}
        ${profileCard(t("calendar.whyImportant"), event.importance)}
      </section>
      <section class="quiz-card">
        <h2>${t("daily.festivalQuiz")}</h2>
        <p>${t("daily.festivalQuizIntro")}</p>
        ${event.quiz.map((question, index) => `<article class="festival-question"><h3>${question.question}</h3><div class="answer-grid">${question.options.map((option, optionIndex) => `<button class="answer-button" data-festival-answer="${event.id}:${index}:${optionIndex}">${option}</button>`).join("")}</div></article>`).join("")}
        <p data-festival-feedback aria-live="polite">${loadFestivalProgress()[event.id]?.festivalQuizCompleted ? t("daily.greatLearning") : ""}</p>
      </section>
      <section class="action-row">
        ${secondaryButton(t("activity.listen"), "", "audio-placeholder")}
        ${primaryButton(t("daily.completeSpecialDay"), "", `complete-festival:${event.id}`)}
      </section>
    </div>
  `;
}

export function MonthlyExperiencePage({ t, state, params }) {
  const { month, person, game, events } = monthContext(params);
  return `
    <div class="app-shell calendar-shell">
      ${appHeader(t, state)}
      ${pageHeader(t("calendar.monthlyExperience"), t("calendar.monthlyIntro"), `/student/calendar/${month.slug}`, t("back"))}
      <section class="monthly-experience">
        <h1>${monthName(t, month.slug).toUpperCase()}</h1>
        ${accessibleCard({ icon: person.image, title: person.name, description: person.description, button: t("calendar.viewProfile"), to: `/student/personality/${person.id}` })}
        ${accessibleCard({ icon: "GM", title: game.name, description: game.description, button: t("activity.startGameExperience"), to: `/student/activities/game/${game.id}` })}
        ${accessibleCard({ icon: "EV", title: t("calendar.festivals"), description: events.map((event) => event.title).join(", "), button: t("calendar.explore"), to: `/student/calendar/${month.slug}/${events[0].date}/event/${events[0].id}` })}
        ${accessibleCard({ icon: "CA", title: t("calendar.calendar"), description: t("calendar.monthFocus"), button: t("calendar.openCalendar"), to: `/student/calendar/${month.slug}` })}
        ${accessibleCard({ icon: "DL", title: t("calendar.dailyLearning"), description: t("calendar.dailyPlaceholder"), button: t("calendar.openToday"), to: `/student/calendar/${month.slug}/1` })}
        ${accessibleCard({ icon: "PG", title: t("nav.progress"), description: t("placeholders.progress"), button: t("dashboard.viewProgress"), to: "/student/progress" })}
      </section>
    </div>
  `;
}

export function OverallExperiencePage({ t, state }) {
  return `
    <div class="app-shell calendar-shell">
      ${appHeader(t, state)}
      ${pageHeader(t("calendar.overallExperience"), t("calendar.overallIntro"), "/student/calendar", t("back"))}
      <section class="monthly-experience">
        ${accessibleCard({ icon: "12", title: t("calendar.allMonths"), description: t("calendar.allMonthsDesc"), button: t("calendar.viewAllMonths"), to: "/student/calendar" })}
        ${accessibleCard({ icon: "CA", title: t("calendar.calendar"), description: t("calendar.supporting"), button: t("calendar.openCalendar"), to: "/student/calendar" })}
        ${accessibleCard({ icon: "GM", title: t("calendar.games"), description: t("calendar.gamesDesc"), button: t("calendar.explore"), to: "/student/activities" })}
        ${accessibleCard({ icon: "EX", title: t("activity.exploreActivities"), description: t("activity.exploreActivitiesDesc"), button: t("activity.startActivity"), to: `/student/monthly/${currentMonthSlug()}` })}
        ${accessibleCard({ icon: "DL", title: t("calendar.learning"), description: t("calendar.dailyPlaceholder"), button: t("calendar.openToday"), to: `/student/calendar/${currentMonthSlug()}/${new Date().getDate()}` })}
        ${accessibleCard({ icon: "EV", title: t("calendar.festivals"), description: t("calendar.festivalsDesc"), button: t("calendar.explore"), to: "/student/calendar" })}
        ${accessibleCard({ icon: "AX", title: t("nav.accessibility"), description: t("dashboard.accessibilityDesc"), button: t("dashboard.accessibility"), to: "/student/accessibility" })}
        ${accessibleCard({ icon: "PG", title: t("nav.progress"), description: t("placeholders.progress"), button: t("dashboard.viewProgress"), to: "/student/progress" })}
      </section>
    </div>
  `;
}

function MissingPage({ t, state, title, backTo }) {
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(title, "", backTo, t("back"))}
      ${emptyState(t("comingNext"), t("calendar.missing"))}
    </div>
  `;
}
