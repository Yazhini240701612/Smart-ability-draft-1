import { appHeader, pageHeader, primaryButton, profileCard, progressBar, secondaryButton, statusBadge } from "../components/ui.js";
import { demoAccounts, findStudent, studentsForCaregiver, studentsForStaff } from "../data/users.js";
import { sendMessage, loadMessages, unreadCount } from "../utils/messages.js";
import { progressForStudent, staffSummary } from "../utils/sharedProgress.js";
import { daySlug, isReminderCompleted, remindersForDay } from "../utils/routine.js";
import { loadStudents } from "../utils/students.js";

function roleShell(t, state, title, subtitle, content, backTo = "/login") {
  return `
    <div class="app-shell role-shell">
      ${appHeader(t, state)}
      ${pageHeader(title, subtitle, backTo, t("back"))}
      ${content}
    </div>
  `;
}

function roleNav(t, role) {
  const base = role === "staff" ? "/staff" : "/parent";
  return `
    <nav class="role-nav" aria-label="${t("role.overview")}">
      <a href="${base}" data-link>${t("role.overview")}</a>
      <a href="${base === "/staff" ? "/staff/students" : "/parent/child"}" data-link>${base === "/staff" ? t("role.students") : t("role.childProfile")}</a>
      <a href="${base === "/staff" ? "/staff/routine" : "/parent/routine"}" data-link>${t("role.routine")}</a>
      <a href="/messages" data-link>${t("role.messages")} ${unreadCount(role) ? `<span class="unread">${unreadCount(role)}</span>` : ""}</a>
    </nav>
  `;
}

export function StaffDashboardPage({ t, state }) {
  const summary = staffSummary();
  return roleShell(
    t,
    state,
    t("role.staffDashboard"),
    t("role.staffSubtitle"),
    `
      ${roleNav(t, "staff")}
      <section class="metric-grid">
        ${metric(t("role.totalStudents"), summary.totalStudents)}
        ${metric(t("role.activeStudents"), summary.activeStudents)}
        ${metric(t("role.activitiesCompleted"), summary.activitiesCompleted)}
        ${metric(t("role.averageProgress"), `${summary.averageProgress}%`)}
        ${metric(t("role.routineCompletion"), `${summary.routineCompletion}%`)}
      </section>
      <section class="settings-list">
        <h2>${t("role.recentActivity")}</h2>
        ${summary.recent.map((item) => profileCard(item.student, `${item.activity} - ${item.date} - ${item.status}`)).join("")}
      </section>
      <section class="action-row">
        ${primaryButton(t("role.viewStudents"), "/staff/students")}
        ${secondaryButton(t("role.sendUpdate"), "/messages")}
      </section>
    `,
  );
}

function metric(label, value) {
  return `<article class="metric-card"><span>${label}</span><strong>${value}</strong></article>`;
}

export function StaffStudentsPage({ t, state }) {
  const students = loadStudents().filter((student) => student.staffId === "staff-uma");
  return roleShell(
    t,
    state,
    t("role.students"),
    t("role.studentManagement"),
    `
      ${roleNav(t, "staff")}
      <section class="student-list">
        ${students
          .map((student) => {
            const progress = progressForStudent(student.id);
            return `
              <article class="student-row">
                <span class="person-avatar" aria-hidden="true">${student.avatar}</span>
                <div>
                  <h2>${student.name}</h2>
                  <p>${t("profile.age")}: ${student.age} - ${student.group}</p>
                  <p>${t("role.assignedStaff")}: Meena Rao</p>
                </div>
                <div>${progressBar(t("role.progress"), progress.percent)}</div>
                ${statusBadge("success", student.status)}
                ${primaryButton(t("role.viewProfile"), `/staff/students/${student.id}`)}
              </article>
            `;
          })
          .join("")}
      </section>
      <section class="action-row">${primaryButton(t("role.addStudent"), "/staff/students/add")}</section>
    `,
  );
}

export function AddStudentPage({ t, state }) {
  return roleShell(
    t,
    state,
    t("role.addStudent"),
    t("role.demoOnly"),
    `
      <form class="settings-list reminder-form" data-add-student-form>
        ${field(t("role.studentName"), "name", "New Student")}
        ${field(t("profile.age"), "age", "10", "number")}
        ${field(t("profile.group"), "group", "Class 5 - Learning Group A")}
        ${field(t("entry.caregiver"), "caregiver", "Lakshmi Kumar")}
        ${field(t("settings.language"), "language", "English")}
        ${field(t("profile.access"), "accessibility", "General Accessibility")}
        <div class="action-row">
          <button class="button primary" type="submit">${t("role.addStudent")}</button>
          ${secondaryButton(t("daily.cancel"), "/staff/students")}
        </div>
      </form>
    `,
    "/staff/students",
  );
}

function field(label, name, value, type = "text") {
  return `<label class="setting-row"><span class="setting-label">${label}</span><input name="${name}" type="${type}" value="${value}" /></label>`;
}

export function StaffStudentProfilePage({ t, state, params }) {
  const student = findStudent(params.studentId);
  const progress = progressForStudent(student.id);
  return roleShell(
    t,
    state,
    t("role.studentProfile"),
    student.name,
    `
      ${roleNav(t, "staff")}
      <section class="person-profile">
        <div class="person-portrait">${student.avatar}</div>
        <div>
          <h1>${student.name}</h1>
          <p>${student.group}</p>
          <p>${t("profile.language")}: ${student.preferredLanguage}</p>
          <p>${t("profile.access")}: ${student.accessibilityPreference}</p>
        </div>
      </section>
      <section class="settings-list">
        ${profileCard(t("role.parentCaregiver"), "Lakshmi Kumar")}
        ${profileCard(t("role.assignedStaff"), "Meena Rao")}
        ${profileCard(t("activity.game"), progress.game.name)}
        ${profileCard(t("activity.video"), progress.videoCompleted ? t("status.completed") : t("role.inProgress"))}
        ${profileCard("AR", progress.arCompleted ? t("status.completed") : t("role.inProgress"))}
        ${profileCard(t("activity.quiz"), progress.quizCompleted ? `${progress.quizScore}/${progress.quizTotal}` : t("daily.notCompletedYet"))}
        ${profileCard(t("activity.memory"), progress.memoryCompleted ? t("status.completed") : t("daily.notCompletedYet"))}
        ${profileCard(t("activity.puzzle"), progress.puzzleCompleted ? t("status.completed") : t("daily.notCompletedYet"))}
        ${profileCard(t("activity.rewards"), progress.reward || t("daily.notCompletedYet"))}
      </section>
      ${progressBar(t("role.progress"), progress.percent)}
      <section class="action-row">
        ${primaryButton(t("role.monthlyReport"), `/staff/students/${student.id}/report`)}
        ${secondaryButton(t("role.sendUpdate"), "/messages")}
      </section>
    `,
    "/staff/students",
  );
}

export function StaffReportPage({ t, state, params }) {
  const student = findStudent(params.studentId);
  const progress = progressForStudent(student.id);
  return roleShell(
    t,
    state,
    t("role.monthlyReport"),
    `${student.name} - ${progress.game.month.toUpperCase()}`,
    `
      <section class="settings-list report-sheet">
        ${profileCard(t("calendar.dailyLearning"), `${progress.dailyCompleted} / 31`)}
        ${profileCard(t("role.routine"), `${progress.routineCompleted} / ${progress.routineTotal}`)}
        ${profileCard(t("activity.game"), `${progress.game.name} - ${progress.percent === 100 ? t("status.completed") : t("role.inProgress")}`)}
        ${profileCard(t("activity.quiz"), `${progress.quizScore} / ${progress.quizTotal || 3}`)}
        ${profileCard(t("activity.memory"), progress.memoryCompleted ? t("status.completed") : t("daily.notCompletedYet"))}
        ${profileCard(t("activity.puzzle"), progress.puzzleCompleted ? t("status.completed") : t("daily.notCompletedYet"))}
        ${profileCard(t("activity.badge"), progress.reward || t("daily.notCompletedYet"))}
      </section>
      <section class="action-row">
        <button class="button primary" data-action="print-report">${t("role.printReport")}</button>
      </section>
    `,
    `/staff/students/${student.id}`,
  );
}

export function StaffRoutinePage({ t, state }) {
  return roleShell(t, state, t("role.routineMonitoring"), t("daily.todayRoutine"), routineList(t), "/staff");
}

function routineList(t) {
  const items = remindersForDay(daySlug());
  return `
    <section class="timeline">
      ${items.map((item) => `<article class="timeline-item"><div class="timeline-time">${item.time}</div><div class="timeline-dot">${item.icon}</div><div><h2>${item.title}</h2>${statusBadge(isReminderCompleted(item.id) ? "success" : "warning", isReminderCompleted(item.id) ? t("status.completed") : t("role.pending"))}</div></article>`).join("")}
    </section>
  `;
}

export function ParentDashboardPage({ t, state }) {
  const child = studentsForCaregiver()[0];
  const progress = progressForStudent(child.id);
  return roleShell(
    t,
    state,
    t("role.parentDashboard"),
    child.name,
    `
      ${roleNav(t, "caregiver")}
      <section class="settings-list">
        <h2>${t("role.todaysProgress")}</h2>
        ${profileCard(t("calendar.dailyLearning"), progress.dailyCompleted ? t("status.completed") : t("daily.notCompletedYet"))}
        ${profileCard(t("role.routine"), `${progress.routineCompleted} / ${progress.routineTotal}`)}
        ${profileCard(t("activity.game"), progress.percent === 100 ? t("status.completed") : t("role.inProgress"))}
        ${profileCard(t("activity.rewards"), progress.reward || t("daily.notCompletedYet"))}
      </section>
      ${progressBar(t("role.progress"), progress.percent)}
      <section class="action-row">
        ${primaryButton(t("role.viewFullProgress"), "/parent/progress")}
        ${secondaryButton(t("daily.myReminders"), "/parent/reminders")}
      </section>
    `,
  );
}

export function ParentChildPage({ t, state }) {
  const child = studentsForCaregiver()[0];
  const progress = progressForStudent(child.id);
  return roleShell(
    t,
    state,
    t("role.childProfile"),
    child.name,
    `
      ${roleNav(t, "caregiver")}
      <section class="person-profile"><div class="person-portrait">${child.avatar}</div><div><h1>${child.name}</h1><p>${child.group}</p><p>${t("profile.language")}: ${child.preferredLanguage}</p><p>${t("role.assignedStaff")}: Meena Rao</p></div></section>
      <section class="settings-list">
        ${profileCard(t("calendar.dailyLearning"), `${progress.dailyCompleted} / 31`)}
        ${profileCard(t("role.routine"), `${progress.routineCompleted} / ${progress.routineTotal}`)}
        ${profileCard(t("role.activityProgress"), `${progress.percent}%`)}
        ${profileCard(t("activity.rewards"), progress.reward || t("daily.notCompletedYet"))}
      </section>
    `,
    "/parent",
  );
}

export function ParentProgressPage({ t, state }) {
  const child = studentsForCaregiver()[0];
  const progress = progressForStudent(child.id);
  return roleShell(
    t,
    state,
    t("role.viewFullProgress"),
    child.name,
    `
      <section class="settings-list">
        ${profileCard(t("activity.video"), progress.videoCompleted ? t("status.completed") : t("daily.notCompletedYet"))}
        ${profileCard("AR", progress.arCompleted ? t("status.completed") : t("daily.notCompletedYet"))}
        ${profileCard(t("activity.quiz"), progress.quizCompleted ? `${progress.quizScore}/${progress.quizTotal}` : t("daily.notCompletedYet"))}
        ${profileCard(t("activity.memory"), progress.memoryCompleted ? t("status.completed") : t("daily.notCompletedYet"))}
        ${profileCard(t("activity.puzzle"), progress.puzzleCompleted ? t("status.completed") : t("daily.notCompletedYet"))}
        ${profileCard(t("activity.badge"), progress.reward || t("daily.notCompletedYet"))}
      </section>
      ${progressBar(t("role.progress"), progress.percent)}
    `,
    "/parent",
  );
}

export function ParentRoutinePage({ t, state }) {
  return roleShell(t, state, t("role.routine"), t("daily.todayRoutine"), `${roleNav(t, "caregiver")}${routineList(t)}<section class="action-row">${primaryButton(t("daily.myReminders"), "/parent/reminders")}</section>`, "/parent");
}

export function MessagesPage({ t, state }) {
  const role = state.role === "staff" ? "staff" : "caregiver";
  const messages = loadMessages();
  return roleShell(
    t,
    state,
    t("role.messages"),
    t("role.staffParentConversation"),
    `
      <section class="message-list">
        ${messages
          .map((message) => `<article class="message-bubble ${message.senderRole === role ? "mine" : ""}"><strong>${message.sender}</strong><p>${message.text}</p><small>${new Date(message.createdAt).toLocaleString()}</small>${!message.readBy?.includes(role) && message.recipientRole === role ? statusBadge("warning", t("role.unread")) : ""}</article>`)
          .join("")}
      </section>
      <form class="message-form" data-message-form="${role}">
        <label><span>${t("role.sendMessage")}</span><textarea name="text" required>${role === "staff" ? "Today the student completed a learning activity." : "We completed today's home routine."}</textarea></label>
        <button class="button primary" type="submit">${t("role.sendMessage")}</button>
      </form>
    `,
    role === "staff" ? "/staff" : "/parent",
  );
}

export function saveRoleMessage(role, text) {
  return sendMessage({
    senderRole: role,
    sender: role === "staff" ? "Meena Rao" : "Lakshmi Kumar",
    recipientRole: role === "staff" ? "caregiver" : "staff",
    recipient: role === "staff" ? "Lakshmi Kumar" : "Meena Rao",
    text,
  });
}
