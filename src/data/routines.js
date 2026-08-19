export const routineTypes = [
  "wake",
  "hygiene",
  "food",
  "school",
  "learning",
  "medicine",
  "activity",
  "game",
  "break",
  "sleep",
  "custom",
];

export const defaultRoutine = [
  { id: "wake-up", title: "Wake Up", time: "06:30", category: "wake", icon: "WU", description: "Start the day calmly.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], audio: { en: "", ta: "" } },
  { id: "brush-teeth", title: "Brush Teeth", time: "07:00", category: "hygiene", icon: "HY", description: "Personal hygiene reminder.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], audio: { en: "", ta: "" } },
  { id: "breakfast", title: "Breakfast", time: "07:30", category: "food", icon: "FO", description: "Eat breakfast and get ready.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], audio: { en: "", ta: "" } },
  { id: "school-learning", title: "School / Learning", time: "08:30", category: "school", icon: "SC", description: "School or guided learning time.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday"], audio: { en: "", ta: "" } },
  { id: "break", title: "Break", time: "10:30", category: "break", icon: "BR", description: "Rest and reset.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday"], audio: { en: "", ta: "" } },
  { id: "lunch", title: "Lunch", time: "13:00", category: "food", icon: "LU", description: "Lunch time.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], audio: { en: "", ta: "" } },
  { id: "activity", title: "Activity", time: "16:00", category: "activity", icon: "AC", description: "Learning game or movement activity.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"], audio: { en: "", ta: "" } },
  { id: "free-time", title: "Free Time", time: "18:00", category: "break", icon: "FT", description: "Choice and rest time.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], audio: { en: "", ta: "" } },
  { id: "dinner", title: "Dinner", time: "20:00", category: "food", icon: "DI", description: "Dinner with family or caregiver.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], audio: { en: "", ta: "" } },
  { id: "sleep", title: "Sleep", time: "21:00", category: "sleep", icon: "SL", description: "Prepare for sleep.", enabled: true, days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], audio: { en: "", ta: "" } },
];
