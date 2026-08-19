import { findEvent } from "./festivals.js";
import { monthSlugs } from "./months.js";

const categories = [
  ["nature", "Nature Observation", "Notice one leaf, cloud or shadow. What shape do you see?"],
  ["goodHabit", "Good Habit", "Practise one small habit slowly and proudly today."],
  ["science", "Simple Science", "Look for a pattern around you and describe it in your own words."],
  ["culture", "Indian Culture", "Learn one respectful greeting, custom or family tradition."],
  ["inclusion", "Social Inclusion", "Invite someone to join, share or take a turn with you."],
  ["safety", "Safety Awareness", "Name one safe choice you can make at home, school or outside."],
  ["emotion", "Emotional Learning", "Choose a feeling word for today and share it with someone you trust."],
];

export function dailyContentFor(month, date, year = new Date().getFullYear(), eventId = "") {
  const monthIndex = monthSlugs.indexOf(month);
  const day = Number(date);
  const event = eventId ? findEvent(eventId) : null;
  const selected = categories[(monthIndex * 31 + day) % categories.length];
  const iso = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  if (event) {
    return {
      date: iso,
      month,
      day,
      title: event.title,
      category: event.type,
      image: event.image,
      description: event.description,
      audio: event.audio,
      learningPoint: event.learning,
      activity: "Share one thing you learned about this special day.",
      personality: null,
      specialEvent: event.id,
    };
  }

  return {
    date: iso,
    month,
    day,
    title: selected[1],
    category: selected[0],
    image: "/src/assets/traditional-game-learning.png",
    description: selected[2],
    audio: { en: "", ta: "" },
    learningPoint: "Every day can become a calm learning moment.",
    activity: "Complete this short activity and mark today's learning done.",
    personality: null,
    specialEvent: null,
  };
}
