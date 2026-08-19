import { defaultPreferences } from "../data/settings.js";
import { mockStudent } from "../data/mockStudent.js";

const key = "kalvi-kal-state-v1";

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    return {
      role: saved.role || null,
      student: { ...mockStudent, ...(saved.student || {}) },
      preferences: { ...defaultPreferences, ...(saved.preferences || {}) },
    };
  } catch {
    return {
      role: null,
      student: mockStudent,
      preferences: defaultPreferences,
    };
  }
}

export function saveState(state) {
  localStorage.setItem(key, JSON.stringify(state));
}
