import { appHeader, pageHeader, settingRow, segmented, toggle } from "../components/ui.js";

export function SettingsPage({ t, state }) {
  const prefs = state.preferences;
  return `
    <div class="app-shell">
      ${appHeader(t, state)}
      ${pageHeader(t("settings.title"), "", "/student/dashboard", t("back"))}
      <section class="settings-list">
        ${settingRow(
          t("settings.language"),
          segmented("language", [
            { value: "en", label: t("settings.english") },
            { value: "ta", label: t("settings.tamil") },
          ], prefs.language),
        )}
        ${settingRow(
          t("settings.textSize"),
          segmented("textSize", [
            { value: "small", label: t("settings.small") },
            { value: "default", label: t("settings.default") },
            { value: "large", label: t("settings.large") },
            { value: "extraLarge", label: t("settings.extraLarge") },
          ], prefs.textSize),
        )}
        ${settingRow(
          t("settings.display"),
          segmented("contrast", [
            { value: "standard", label: t("settings.standard") },
            { value: "high", label: t("settings.highContrast") },
          ], prefs.contrast),
        )}
        ${settingRow(
          t("settings.motion"),
          segmented("motion", [
            { value: "standard", label: t("settings.standardMotion") },
            { value: "reduced", label: t("settings.reducedMotion") },
          ], prefs.motion),
        )}
        ${settingRow(t("settings.audio"), toggle("audio", prefs.audio, t("on"), t("off")))}
        ${settingRow(t("settings.notifications"), toggle("notifications", prefs.notifications, t("on"), t("off")))}
      </section>
    </div>
  `;
}
