import { languages } from "../translations/index.js";

export function logo() {
  return `
    <a href="/" data-link class="brand" aria-label="Kalvi Kal home">
      <span class="brand-mark" aria-hidden="true">KK</span>
      <span>Kalvi Kal</span>
    </a>
  `;
}

export function appHeader(t, state) {
  return `
    <header class="app-header">
      ${logo()}
      <div class="header-actions">
        ${languageSelector(t, state.preferences.language)}
        <button class="icon-button" data-link-to="/student/settings" aria-label="${t("nav.settings")}">
          <span aria-hidden="true">SET</span><span>${t("nav.settings")}</span>
        </button>
      </div>
    </header>
  `;
}

export function pageHeader(title, subtitle = "", backTo = "", backLabel = "Back") {
  return `
    <section class="page-header">
      <div>
        ${backTo ? backButton(backTo, backLabel) : ""}
        <h1>${title}</h1>
        ${subtitle ? `<p>${subtitle}</p>` : ""}
      </div>
    </section>
  `;
}

export function backButton(to, label = "Back") {
  return `<button class="back-button" data-link-to="${to}"><span aria-hidden="true">&lt;</span> ${label}</button>`;
}

export function primaryButton(label, to = "", action = "") {
  const attrs = to ? `data-link-to="${to}"` : `data-action="${action}"`;
  return `<button class="button primary" ${attrs}>${label}</button>`;
}

export function secondaryButton(label, to = "", action = "") {
  const attrs = to ? `data-link-to="${to}"` : `data-action="${action}"`;
  return `<button class="button secondary" ${attrs}>${label}</button>`;
}

export function accessibleCard({ icon, title, description, button, to, action = "" }) {
  return `
    <article class="accessible-card">
      <div class="card-icon" aria-hidden="true">${icon}</div>
      <div class="card-copy">
        <h2>${title}</h2>
        <p>${description}</p>
      </div>
      ${button ? primaryButton(button, to, action) : ""}
    </article>
  `;
}

export function roleCard({ role, label, description, accent }) {
  return `
    <button class="role-card ${accent}" data-role="${role}">
      <span class="role-icon" aria-hidden="true">${label.slice(0, 2).toUpperCase()}</span>
      <span class="role-title">${label}</span>
      <span class="role-desc">${description}</span>
    </button>
  `;
}

export function profileCard(label, value) {
  return `
    <div class="profile-row">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}

export function settingRow(label, control) {
  return `
    <div class="setting-row">
      <div class="setting-label">${label}</div>
      <div class="setting-control">${control}</div>
    </div>
  `;
}

export function toggle(name, checked, labelOn, labelOff) {
  return `
    <button class="toggle ${checked ? "is-on" : ""}" role="switch" aria-checked="${checked}" data-toggle="${name}">
      <span class="toggle-track" aria-hidden="true"><span></span></span>
      <span>${checked ? labelOn : labelOff}</span>
    </button>
  `;
}

export function segmented(name, options, active) {
  return `
    <div class="segmented" role="group">
      ${options
        .map(
          (option) => `
            <button class="${option.value === active ? "active" : ""}" data-setting="${name}" data-value="${option.value}">
              ${option.label}
            </button>
          `,
        )
        .join("")}
    </div>
  `;
}

export function slider(name, options, active) {
  const index = Math.max(0, options.findIndex((option) => option.value === active));
  return `
    <div class="slider-wrap">
      <input type="range" min="0" max="${options.length - 1}" value="${index}" data-slider="${name}" aria-label="${name}" />
      <div class="slider-labels">
        ${options.map((option) => `<span>${option.label}</span>`).join("")}
      </div>
    </div>
  `;
}

export function progressBar(label, value) {
  return `
    <div class="progress-block">
      <div><span>${label}</span><strong>${value}%</strong></div>
      <div class="progress-track" aria-label="${label}: ${value}%">
        <span style="width:${value}%"></span>
      </div>
    </div>
  `;
}

export function statusBadge(type, text) {
  const icon = type === "success" ? "OK" : type === "warning" ? "!" : "X";
  return `<span class="status ${type}"><span aria-hidden="true">${icon}</span>${text}</span>`;
}

export function languageSelector(t, locale) {
  return `
    <label class="language-select">
      <span>${t("settings.language")}</span>
      <select data-language>
        ${languages
          .map(
            (language) =>
              `<option value="${language.code}" ${language.code === locale ? "selected" : ""}>${language.nativeLabel}</option>`,
          )
          .join("")}
      </select>
    </label>
  `;
}

export function emptyState(title, description) {
  return `
    <section class="empty-state">
      <span class="empty-icon" aria-hidden="true">...</span>
      <h2>${title}</h2>
      <p>${description}</p>
    </section>
  `;
}

export function modal() {
  return `
    <div class="modal-backdrop" data-modal hidden>
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <h2 id="modal-title">Kalvi Kal</h2>
        <p data-modal-message></p>
        <button class="button primary" data-action="close-modal">OK</button>
      </section>
    </div>
  `;
}

export function loadingState(label = "Loading") {
  return `<div class="loading-state" role="status">${label}</div>`;
}
