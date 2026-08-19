import { appHeader, pageHeader, primaryButton, secondaryButton, statusBadge } from "../components/ui.js";
import { routineTypes } from "../data/routines.js";
import { daySlug, isReminderCompleted, remindersForDay, loadWeeklyReminders } from "../utils/routine.js";

export function RoutinePage({ t, state }) {
  const today = daySlug();
  const reminders = remindersForDay(today);
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("daily.myRoutine"), t("daily.todayRoutine"), "/student/dashboard", t("back"))}
      <section class="timeline">
        ${reminders
          .map(
            (item) => `
              <article class="timeline-item">
                <div class="timeline-time">${item.time}</div>
                <div class="timeline-dot" aria-hidden="true">${item.icon}</div>
                <div>
                  <h2>${item.title}</h2>
                  <p>${item.description || t("daily.supportiveReminder")}</p>
                  ${statusBadge(isReminderCompleted(item.id) ? "success" : "warning", isReminderCompleted(item.id) ? t("status.completed") : t("daily.notCompletedYet"))}
                  <div class="action-row">
                    ${primaryButton(t("daily.complete"), "", `complete-reminder:${item.id}`)}
                    ${secondaryButton(t("activity.listen"), "", "audio-placeholder")}
                  </div>
                </div>
              </article>
            `,
          )
          .join("")}
      </section>
      <section class="action-row">
        ${secondaryButton(t("daily.myReminders"), "/student/reminders")}
      </section>
    </div>
  `;
}

export function RemindersPage({ t, state, params }) {
  const selectedDay = params.day || daySlug();
  const base = window.location.pathname.startsWith("/parent") ? "/parent/reminders" : "/student/reminders";
  const reminders = loadWeeklyReminders().filter((item) => item.days.includes(selectedDay));
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("daily.weeklyRoutine"), t("daily.myReminders"), base.startsWith("/parent") ? "/parent" : "/student/dashboard", t("back"))}
      <section class="day-tabs" aria-label="${t("daily.weeklyRoutine")}">
        ${["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
          .map((day) => `<button class="${day === selectedDay ? "active" : ""}" data-link-to="${base}/${day}">${t(`daysShort.${day}`)}</button>`)
          .join("")}
      </section>
      <section class="reminder-list">
        ${reminders
          .map(
            (item) => `
              <article class="reminder-row">
                <span class="card-icon" aria-hidden="true">${item.icon}</span>
                <div>
                  <strong>${item.time} - ${item.title}</strong>
                  <p>${item.description || t("daily.supportiveReminder")}</p>
                  ${statusBadge(isReminderCompleted(item.id) ? "success" : "warning", isReminderCompleted(item.id) ? t("status.completed") : t("daily.notCompletedYet"))}
                </div>
                <div class="action-row">
                  <button class="button secondary" data-action="edit-reminder">${t("daily.editReminder")}</button>
                  <button class="button secondary" data-action="delete-reminder:${item.id}">${t("daily.deleteReminder")}</button>
                </div>
              </article>
            `,
          )
          .join("")}
      </section>
      <section class="action-row">
        ${primaryButton(t("daily.addReminder"), `${base}/add?day=${selectedDay}`)}
      </section>
    </div>
  `;
}

export function AddReminderPage({ t, state }) {
  const day = new URLSearchParams(window.location.search).get("day") || daySlug();
  const base = window.location.pathname.startsWith("/parent") ? "/parent/reminders" : "/student/reminders";
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("daily.addReminder"), "", `${base}/${day}`, t("back"))}
      <form class="settings-list reminder-form" data-reminder-form>
        <label class="setting-row"><span class="setting-label">${t("daily.title")}</span><input name="title" required value="${t("daily.learningActivity")}" /></label>
        <label class="setting-row"><span class="setting-label">${t("daily.time")}</span><input name="time" type="time" required value="09:00" /></label>
        <label class="setting-row"><span class="setting-label">${t("daily.day")}</span><select name="day">${["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].map((item) => `<option value="${item}" ${item === day ? "selected" : ""}>${t(`days.${item}`)}</option>`).join("")}</select></label>
        <label class="setting-row"><span class="setting-label">${t("daily.type")}</span><select name="category">${routineTypes.map((type) => `<option value="${type}">${t(`routineTypes.${type}`)}</option>`).join("")}</select></label>
        <label class="setting-row"><span class="setting-label">${t("daily.description")}</span><input name="description" value="${t("daily.supportiveReminder")}" /></label>
        <div class="action-row">
          <button class="button primary" type="submit">${t("daily.saveReminder")}</button>
          ${secondaryButton(t("daily.cancel"), `${base}/${day}`)}
        </div>
      </form>
    </div>
  `;
}
