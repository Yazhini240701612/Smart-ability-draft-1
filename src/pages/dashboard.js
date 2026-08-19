import { accessibleCard, appHeader, progressBar, statusBadge } from "../components/ui.js";
import { dailyContentFor } from "../data/dailyContent.js";
import { eventsForMonth } from "../data/festivals.js";
import { currentMonthSlug } from "../data/months.js";
import { todayLabel } from "../utils/date.js";
import { daySlug, remindersForDay } from "../utils/routine.js";

export function DashboardPage({ t, state }) {
  const today = todayLabel(state.preferences.language);
  const now = new Date();
  const month = currentMonthSlug();
  const event = eventsForMonth(month).find((item) => item.date === now.getDate());
  const content = dailyContentFor(month, now.getDate(), now.getFullYear(), event?.id);
  const nextRoutine = remindersForDay(daySlug(now)).find((item) => item.time >= now.toTimeString().slice(0, 5)) || remindersForDay(daySlug(now))[0];
  return `
    <div class="app-shell">
      ${appHeader(t, state)}
      <section class="student-top">
        <div>
          <p class="eyebrow">${t("dashboard.welcome")}</p>
          <h1>${state.student.name}</h1>
        </div>
        <div class="student-actions">
          <button class="icon-button" data-link-to="/student/profile" aria-label="${t("nav.profile")}">
            <span aria-hidden="true">PR</span><span>${t("nav.profile")}</span>
          </button>
          <button class="icon-button" data-link-to="/student/settings" aria-label="${t("nav.settings")}">
            <span aria-hidden="true">ST</span><span>${t("nav.settings")}</span>
          </button>
        </div>
      </section>
      <nav class="student-nav" aria-label="Student navigation">
        <a href="/student/dashboard" data-link>${t("nav.home")}</a>
        <a href="/student/calendar" data-link>${t("nav.calendar")}</a>
        <a href="/student/activities" data-link>${t("nav.activities")}</a>
        <a href="/student/routine" data-link>${t("nav.routine")}</a>
        <a href="/student/progress" data-link>${t("nav.progress")}</a>
        <a href="/student/profile" data-link>${t("nav.profile")}</a>
      </nav>
      <section class="today-panel">
        <div>
          <p class="eyebrow">${t("dashboard.today")}</p>
          <h2>${today.day}</h2>
          <p>${today.date}</p>
        </div>
        <div class="focus-note">
          <span>${t("daily.todaysLearning")}</span>
          <strong>${content.title}</strong>
          <small>${t("calendar.todayDate")}: ${today.date}</small>
          <small>${t("calendar.currentMonth")}: ${t(`months.${currentMonthSlug()}`)}</small>
          ${event ? `<small>${t("daily.specialDay")}: ${event.title}</small>` : ""}
          ${nextRoutine ? `<small>${t("daily.next")}: ${nextRoutine.time} - ${nextRoutine.title}</small>` : ""}
          <button class="button primary" data-link-to="/student/calendar/${month}/${now.getDate()}">${t("daily.openToday")}</button>
        </div>
      </section>
      <section class="dashboard-grid">
        ${accessibleCard({
          icon: "CA",
          title: t("dashboard.smartCalendar"),
          description: t("dashboard.smartCalendarDesc"),
          button: t("dashboard.openCalendar"),
          to: "/student/calendar",
        })}
        ${accessibleCard({
          icon: "RT",
          title: t("daily.myRoutine"),
          description: t("dashboard.routineDesc"),
          button: t("dashboard.viewRoutine"),
          to: "/student/routine",
        })}
        ${accessibleCard({
          icon: "RM",
          title: t("daily.myReminders"),
          description: t("daily.remindersDesc"),
          button: t("daily.weeklyReminder"),
          to: "/student/reminders",
        })}
        ${accessibleCard({
          icon: "PG",
          title: t("dashboard.progress"),
          description: t("dashboard.progressDesc"),
          button: t("dashboard.viewProgress"),
          to: "/student/progress",
        })}
        ${accessibleCard({
          icon: "AX",
          title: t("dashboard.accessibility"),
          description: t("dashboard.accessibilityDesc"),
          button: t("dashboard.accessibility"),
          to: "/student/accessibility",
        })}
        <article class="accessible-card quiet-card">
          <div class="card-icon" aria-hidden="true">RW</div>
          <div class="card-copy">
            <h2>${t("dashboard.rewards")}</h2>
            <p>${t("dashboard.rewardsDesc")}</p>
            ${statusBadge("warning", t("status.warning"))}
            ${progressBar(t("dashboard.progress"), state.student.progress.weeklyCompletion)}
          </div>
        </article>
      </section>
    </div>
  `;
}
