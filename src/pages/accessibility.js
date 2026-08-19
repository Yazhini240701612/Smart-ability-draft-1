import {
  accessibleCard,
  appHeader,
  pageHeader,
  primaryButton,
  secondaryButton,
  segmented,
  settingRow,
  slider,
  toggle,
} from "../components/ui.js";

const textSizeOptions = (t) => [
  { value: "small", label: t("settings.small") },
  { value: "default", label: t("settings.default") },
  { value: "large", label: t("settings.large") },
  { value: "extraLarge", label: t("settings.extraLarge") },
];

export function AccessibilityPage({ t, state }) {
  return `
    <div class="app-shell">
      ${appHeader(t, state)}
      ${pageHeader(t("access.title"), t("access.intro"), "/student/dashboard", t("back"))}
      <section class="access-stack">
        ${accessibleCard({
          icon: "VI",
          title: t("access.vision"),
          description: t("access.visionDesc"),
          button: t("access.openVision"),
          to: "/student/accessibility/vision",
        })}
        ${accessibleCard({
          icon: "HE",
          title: t("access.hearing"),
          description: t("access.hearingDesc"),
          button: t("access.openHearing"),
          to: "/student/accessibility/hearing",
        })}
        ${accessibleCard({
          icon: "SP",
          title: t("access.speech"),
          description: t("access.speechDesc"),
          button: t("access.openSpeech"),
          to: "/student/accessibility/speech",
        })}
      </section>
    </div>
  `;
}

export function VisionSupportPage({ t, state }) {
  const prefs = state.preferences;
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("vision.title"), t("vision.sub"), "/student/accessibility", t("back"))}
      <section class="settings-list vision-list">
        ${settingRow(t("settings.textSize"), slider("textSize", textSizeOptions(t), prefs.textSize))}
        ${settingRow(
          t("vision.contrast"),
          segmented("contrast", [
            { value: "standard", label: t("settings.standard") },
            { value: "high", label: t("settings.highContrast") },
          ], prefs.contrast),
        )}
        ${settingRow(t("vision.focus"), toggle("focusMode", prefs.focusMode, t("on"), t("off")))}
        ${settingRow(
          t("vision.spacing"),
          segmented("spacing", [
            { value: "normal", label: t("vision.normal") },
            { value: "comfortable", label: t("vision.comfortable") },
            { value: "large", label: t("settings.large") },
          ], prefs.spacing),
        )}
        ${settingRow(t("vision.reduceMotion"), toggle("reducedMotion", prefs.reducedMotion, t("on"), t("off")))}
      </section>
      <section class="action-row">
        ${secondaryButton(t("vision.read"), "", "read-page")}
        ${primaryButton(t("vision.save"), "", "save-vision")}
        ${secondaryButton(t("vision.backHub"), "/student/accessibility")}
      </section>
    </div>
  `;
}

export function HearingSupportPage({ t, state }) {
  const prefs = state.preferences;
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("hearing.title"), t("hearing.sub"), "/student/accessibility", t("back"))}
      <section class="settings-list">
        ${settingRow(t("hearing.captions"), toggle("captions", prefs.captions, t("on"), t("off")))}
        ${settingRow(t("hearing.visualAlerts"), toggle("visualAlerts", prefs.visualAlerts, t("on"), t("off")))}
        ${settingRow(t("hearing.signLanguage"), secondaryButton(t("hearing.openSign"), "", "sign-placeholder"))}
        ${settingRow(t("hearing.visualInstructions"), toggle("visualInstructions", prefs.visualInstructions, t("on"), t("off")))}
        ${settingRow(t("hearing.videoCaptions"), toggle("videoCaptions", prefs.videoCaptions, t("on"), t("off")))}
      </section>
      <section class="info-note">
        <strong>${t("status.warning")}</strong>
        <p>${t("hearing.placeholder")}</p>
      </section>
    </div>
  `;
}

export function SpeechSupportPage({ t, state }) {
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("speech.title"), t("speech.sub"), "/student/accessibility", t("back"))}
      <section class="settings-list">
        ${settingRow(t("speech.stt"), primaryButton(t("start"), "", "speech-to-text"))}
        ${settingRow(t("speech.voice"), primaryButton(t("enable"), "", "voice-recognition"))}
        ${settingRow(t("speech.textCommunication"), secondaryButton(t("open"), "", "text-communication"))}
        ${settingRow(t("speech.iconCommunication"), secondaryButton(t("open"), "", "icon-communication"))}
        ${settingRow(t("speech.assistant"), secondaryButton(t("open"), "", "voice-assistant"))}
      </section>
    </div>
  `;
}
