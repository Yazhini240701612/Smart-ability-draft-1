import { accessibleCard, appHeader, logo, roleCard, secondaryButton } from "../components/ui.js";
import { demoAccounts } from "../data/users.js";

export function LandingPage({ t, state }) {
  return `
    <div class="app-shell entry-shell">
      ${appHeader(t, state)}
      <section class="hero-panel" aria-labelledby="hero-title">
        <div class="motif" aria-hidden="true"></div>
        <p class="eyebrow">${t("subtitle")}</p>
        <h1 id="hero-title">${t("appName").toUpperCase()}</h1>
        <p>${t("description")}</p>
      </section>
      <section class="entry-grid" aria-label="QR entry options">
        ${accessibleCard({
          icon: "QR",
          title: t("entry.overallTitle"),
          description: t("entry.overallDesc"),
          button: t("entry.overallButton"),
          to: "/login",
        })}
        ${accessibleCard({
          icon: "MO",
          title: t("entry.monthlyTitle"),
          description: t("entry.monthlyDesc"),
          button: t("entry.monthlyButton"),
          action: "monthly-placeholder",
        })}
      </section>
      <section class="login-strip">
        <h2>${t("entry.continue")}</h2>
        ${secondaryButton(t("entry.selectRole"), "/login")}
      </section>
    </div>
  `;
}

export function LoginPage({ t, state }) {
  return `
    <div class="app-shell">
      <header class="simple-top">${logo()}</header>
      <section class="page-header centered">
        <h1>${t("entry.continue")}</h1>
        <p>${t("entry.selectRole")}</p>
      </section>
      <section class="role-grid">
        ${roleCard({
          role: "student",
          label: t("entry.student"),
          description: "Personal learning space",
          accent: "blue",
        })}
        ${roleCard({
          role: "staff",
          label: t("entry.staff"),
          description: "Classroom support",
          accent: "teal",
        })}
        ${roleCard({
          role: "caregiver",
          label: t("entry.caregiver"),
          description: "Home learning view",
          accent: "amber",
        })}
        ${roleCard({
          role: "admin",
          label: t("entry.admin"),
          description: "Content management",
          accent: "navy",
        })}
      </section>
      <section class="settings-list demo-accounts">
        <h2>${t("role.demoAccounts")}</h2>
        ${demoAccounts.map((account) => `<div class="profile-row"><span>${account.label}</span><strong>${account.email}</strong></div>`).join("")}
      </section>
    </div>
  `;
}
