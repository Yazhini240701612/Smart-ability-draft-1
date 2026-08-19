import { findEvent } from "../data/festivals.js";
import { calendarCells } from "../utils/calendar.js";
import { loadDailyProgress } from "../utils/routine.js";
import { primaryButton, secondaryButton, statusBadge } from "./ui.js";

export function monthName(t, slug) {
  return t(`months.${slug}`);
}

export function personBadge(person, label, t) {
  return `
    <button class="month-person" data-link-to="/student/personality/${person.id}" aria-label="${label}: ${person.name}">
      <span class="person-avatar" aria-hidden="true">${person.image}</span>
      <span>
        <strong>${person.name}</strong>
        <small>${label}</small>
      </span>
      <span aria-hidden="true">-&gt;</span>
    </button>
  `;
}

export function monthSwitcher(t, month, previousSlug, nextSlug) {
  return `
    <div class="month-switcher">
      ${secondaryButton(t("calendar.previous"), `/student/calendar/${previousSlug}`)}
      <strong>${monthName(t, month.slug)} ${month.year}</strong>
      ${secondaryButton(t("calendar.next"), `/student/calendar/${nextSlug}`)}
    </div>
  `;
}

export function allMonthsGrid(t, months) {
  return `
    <section class="all-months" aria-label="${t("calendar.allMonths")}">
      ${months
        .map(
          (month) => `
            <button class="month-chip" data-link-to="/student/calendar/${month.slug}">
              <span>${monthName(t, month.slug)}</span>
              <small>${t("calendar.monthExperience")}</small>
            </button>
          `,
        )
        .join("")}
    </section>
  `;
}

export function monthlyCalendar(t, state, month, events) {
  const cells = calendarCells(month.year, month.index);
  const eventByDate = new Map(events.map((event) => [event.date, event]));
  const weekDays = t("calendar.weekdays").split("|");
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === month.year && today.getMonth() === month.index;
  const dailyProgress = loadDailyProgress();

  return `
    <section class="calendar-panel" aria-label="${monthName(t, month.slug)} ${month.year}">
      <div class="weekday-row">
        ${weekDays.map((day) => `<span>${day}</span>`).join("")}
      </div>
      <div class="date-grid">
        ${cells
          .map((cell) => {
            if (cell.type === "empty") {
              return `<span class="date-cell empty" aria-hidden="true"></span>`;
            }
            const event = eventByDate.get(cell.day);
            const dailyId = `${month.year}-${String(month.index + 1).padStart(2, "0")}-${String(cell.day).padStart(2, "0")}`;
            const completed = Boolean(dailyProgress[dailyId]?.learningCompleted);
            const isToday = isCurrentMonth && today.getDate() === cell.day;
            const label = event
              ? `${monthName(t, month.slug)} ${cell.day}, ${event.title}, ${t("calendar.specialDate")}${isToday ? `, ${t("daily.today")}` : ""}${completed ? `, ${t("status.completed")}` : ""}`
              : `${monthName(t, month.slug)} ${cell.day}, ${cell.weekday}, ${t("calendar.dailyLearning")}${isToday ? `, ${t("daily.today")}` : ""}${completed ? `, ${t("status.completed")}` : ""}`;
            const target = event
              ? `/student/calendar/${month.slug}/${cell.day}/event/${event.id}`
              : `/student/calendar/${month.slug}/${cell.day}`;
            return `
              <button class="date-cell ${event ? "special" : ""} ${isToday ? "today" : ""} ${completed ? "completed" : ""}" ${event ? `data-festival-intro="${target}" data-festival-title="${event.title}"` : `data-link-to="${target}"`} aria-label="${label}">
                <span class="date-number">${cell.day}</span>
                ${isToday ? `<span class="date-status">${t("daily.today")}</span>` : ""}
                ${completed ? `<span class="date-status">${t("status.completed")}</span>` : event ? `<span class="date-status">${event.title}</span>` : `<span class="date-status">${t("calendar.dayShort")}</span>`}
              </button>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

export function gameCard(t, game) {
  return `
    <article class="feature-card game-feature">
      <img src="${game.image}" alt="${game.imageAlt}" />
      <div>
        <p class="eyebrow">${t("calendar.game")}</p>
        <h2>${game.name}</h2>
        <p>${game.description}</p>
        ${primaryButton(t("calendar.exploreGame"), `/student/activities/game/${game.id}`)}
      </div>
    </article>
  `;
}

export function eventList(t, month, events) {
  return `
    <section class="event-list">
      <h2>${t("calendar.specialDates")}</h2>
      ${events
        .map(
          (event) => `
            <button class="event-row" data-link-to="/student/calendar/${month.slug}/${event.date}/event/${event.id}">
              ${statusBadge("warning", event.type)}
              <span>
                <strong>${event.date} - ${event.title}</strong>
                <small>${event.description}</small>
              </span>
              <span aria-hidden="true">-&gt;</span>
            </button>
          `,
        )
        .join("")}
    </section>
  `;
}

export function qrCard(t, qr, monthLabel) {
  return `
    <article class="qr-card">
      <div class="qr-box" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
      </div>
      <div>
        <p class="eyebrow">${t("calendar.monthlyQr")}</p>
        <h2>${monthLabel} ${t("calendar.monthlyExperience")}</h2>
        <p>${t("calendar.scanMonth").replace("{month}", monthLabel)}</p>
        ${primaryButton(t("calendar.openMonthlyExperience"), qr.targetRoute)}
      </div>
    </article>
  `;
}

export function activityList(t) {
  return `
    <section class="activity-list">
      <h2>${t("calendar.activities")}</h2>
      <div class="activity-stack">
        ${statusBadge("warning", t("calendar.enginePlaceholder"))}
        <p>${t("calendar.activitiesDesc")}</p>
      </div>
    </section>
  `;
}

export function eventThemeStyle(eventId) {
  const event = findEvent(eventId);
  if (!event?.theme) return "";
  return `style="--event-primary:${event.theme.primary};--event-secondary:${event.theme.secondary};--event-bg:${event.theme.background};--event-accent:${event.theme.accent};"`;
}
