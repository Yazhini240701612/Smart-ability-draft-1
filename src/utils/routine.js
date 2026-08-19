import { defaultRoutine } from "../data/routines.js";

const remindersKey = "kalvi-kal-weekly-reminders-v1";
const completionKey = "kalvi-kal-reminder-completion-v1";
const dailyKey = "kalvi-kal-daily-progress-v1";
const festivalKey = "kalvi-kal-festival-progress-v1";

export const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export function daySlug(date = new Date()) {
  return days[(date.getDay() + 6) % 7];
}

export function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function loadWeeklyReminders() {
  try {
    const saved = JSON.parse(localStorage.getItem(remindersKey) || "null");
    if (saved) return saved;
  } catch {
    // fall through
  }
  return defaultRoutine.map((item) => ({ ...item, repeat: "weekly", completed: false }));
}

export function saveWeeklyReminders(reminders) {
  localStorage.setItem(remindersKey, JSON.stringify(reminders));
}

export function remindersForDay(day = daySlug()) {
  return loadWeeklyReminders()
    .filter((item) => item.enabled && item.days.includes(day))
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function addReminder(reminder) {
  const reminders = loadWeeklyReminders();
  const next = [...reminders, reminder];
  saveWeeklyReminders(next);
  return next;
}

export function deleteReminder(id) {
  saveWeeklyReminders(loadWeeklyReminders().filter((item) => item.id !== id));
}

export function loadReminderCompletion() {
  try {
    return JSON.parse(localStorage.getItem(completionKey) || "{}");
  } catch {
    return {};
  }
}

export function completeReminder(reminderId, date = dateKey()) {
  const completion = loadReminderCompletion();
  completion[`${date}:${reminderId}`] = {
    studentId: "arjun",
    date,
    reminderId,
    completed: true,
    completedAt: new Date().toISOString(),
  };
  localStorage.setItem(completionKey, JSON.stringify(completion));
}

export function isReminderCompleted(reminderId, date = dateKey()) {
  return Boolean(loadReminderCompletion()[`${date}:${reminderId}`]?.completed);
}

export function loadDailyProgress() {
  try {
    return JSON.parse(localStorage.getItem(dailyKey) || "{}");
  } catch {
    return {};
  }
}

export function saveDailyProgress(id, patch) {
  const all = loadDailyProgress();
  all[id] = { ...(all[id] || {}), ...patch };
  localStorage.setItem(dailyKey, JSON.stringify(all));
  return all[id];
}

export function loadFestivalProgress() {
  try {
    return JSON.parse(localStorage.getItem(festivalKey) || "{}");
  } catch {
    return {};
  }
}

export function saveFestivalProgress(eventId, patch) {
  const all = loadFestivalProgress();
  all[eventId] = { ...(all[eventId] || {}), ...patch };
  localStorage.setItem(festivalKey, JSON.stringify(all));
  return all[eventId];
}
