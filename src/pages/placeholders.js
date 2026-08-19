import { appHeader, emptyState, pageHeader, primaryButton, statusBadge } from "../components/ui.js";

export function PlaceholderPage({ t, state }, key, titleKey) {
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t(titleKey), "", "/student/dashboard", t("back"))}
      ${emptyState(t("comingNext"), t(`placeholders.${key}`))}
      <section class="action-row">
        ${primaryButton(t("back"), "/student/dashboard")}
      </section>
    </div>
  `;
}

export function RolePlaceholderPage({ t, state }, key, roleKey) {
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t(roleKey), "", "/login", t("back"))}
      <section class="role-placeholder">
        ${statusBadge("warning", t("comingNext"))}
        <h1>${t(roleKey)}</h1>
        <p>${t(`placeholders.${key}`)}</p>
        ${primaryButton(t("back"), "/login")}
      </section>
    </div>
  `;
}
