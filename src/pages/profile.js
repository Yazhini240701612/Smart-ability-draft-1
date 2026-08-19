import { appHeader, pageHeader, primaryButton, profileCard, progressBar } from "../components/ui.js";

export function ProfilePage({ t, state }) {
  const student = state.student;
  return `
    <div class="app-shell">
      ${appHeader(t, state)}
      ${pageHeader(t("profile.title"), "", "/student/dashboard", t("back"))}
      <section class="profile-layout">
        <div class="profile-identity">
          <div class="avatar" aria-label="${student.name} profile placeholder">${student.name.slice(0, 1)}</div>
          <h2>${student.name}</h2>
          <p>${student.group}</p>
          ${primaryButton(t("profile.edit"), "", "profile-placeholder")}
        </div>
        <div class="profile-details">
          ${profileCard(t("profile.age"), student.age)}
          ${profileCard(t("profile.group"), student.group)}
          ${profileCard(t("profile.language"), student.preferredLanguage)}
          ${profileCard(t("profile.access"), student.accessibilityPreference)}
          ${profileCard(t("profile.learning"), student.learningPreference)}
          <section class="summary-block">
            <h2>${t("profile.summary")}</h2>
            ${progressBar(t("dashboard.progress"), student.progress.weeklyCompletion)}
          </section>
        </div>
      </section>
    </div>
  `;
}
