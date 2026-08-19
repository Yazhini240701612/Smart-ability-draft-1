export function dailyLearningFor(month, date) {
  return {
    id: `${month}-${date}`,
    month,
    date: Number(date),
    title: "Daily Learning",
    focus: "Observe one useful pattern from today and share it with a teacher or caregiver.",
    activity: "Short activity placeholder for the future 365-day learning content engine.",
    status: "Not Completed",
  };
}
