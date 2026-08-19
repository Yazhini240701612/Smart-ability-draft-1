import { games } from "../data/games.js";
import { rewardForGame } from "../data/rewards.js";
import { demoStudents } from "../data/users.js";
import { completionPercent, progressFor } from "./progress.js";
import { loadDailyProgress, loadReminderCompletion, remindersForDay } from "./routine.js";

const seeded = {
  aarav: { gameId: "paramapadham", percent: 60, quizScore: 2, quizTotal: 3, badge: "" },
  nila: { gameId: "kabaddi", percent: 40, quizScore: 1, quizTotal: 3, badge: "" },
};

export function progressForStudent(studentId = "arjun") {
  if (studentId !== "arjun") {
    const seed = seeded[studentId] || seeded.aarav;
    const game = games.find((item) => item.id === seed.gameId) || games[0];
    return {
      studentId,
      game,
      percent: seed.percent,
      videoCompleted: seed.percent >= 20,
      arCompleted: seed.percent >= 40,
      quizCompleted: seed.percent >= 60,
      quizScore: seed.quizScore,
      quizTotal: seed.quizTotal,
      memoryCompleted: seed.percent >= 80,
      puzzleCompleted: seed.percent >= 100,
      reward: seed.badge,
      dailyCompleted: 12,
      routineCompleted: 18,
      routineTotal: 31,
    };
  }

  const active = games
    .map((game) => ({ game, progress: progressFor(game.id), percent: completionPercent(progressFor(game.id)) }))
    .sort((a, b) => b.percent - a.percent)[0];
  const reward = rewardForGame(active.game.id);
  const dailyCompleted = Object.values(loadDailyProgress()).filter((item) => item.learningCompleted).length;
  const routineCompleted = Object.values(loadReminderCompletion()).filter((item) => item.completed).length;
  return {
    studentId,
    game: active.game,
    percent: active.percent,
    videoCompleted: active.progress.videoCompleted,
    arCompleted: active.progress.arCompleted || active.progress.visualCompleted,
    quizCompleted: active.progress.quizCompleted,
    quizScore: active.progress.quizScore,
    quizTotal: active.progress.quizTotal,
    memoryCompleted: active.progress.memoryCompleted,
    puzzleCompleted: active.progress.puzzleCompleted,
    reward: active.progress.badges?.includes(reward.id) ? reward.name : "",
    dailyCompleted,
    routineCompleted,
    routineTotal: Math.max(1, remindersForDay().length),
  };
}

export function staffSummary() {
  const students = demoStudents;
  const progress = students.map((student) => progressForStudent(student.id));
  const average = Math.round(progress.reduce((sum, item) => sum + item.percent, 0) / progress.length);
  return {
    totalStudents: students.length,
    activeStudents: students.filter((student) => student.status === "Active").length,
    activitiesCompleted: progress.filter((item) => item.percent === 100).length,
    averageProgress: average,
    routineCompletion: Math.round(
      (progress.reduce((sum, item) => sum + item.routineCompleted / Math.max(1, item.routineTotal), 0) / progress.length) * 100,
    ),
    recent: progress.map((item) => ({
      student: students.find((student) => student.id === item.studentId)?.name || "Student",
      activity: `${item.game.name} Quiz`,
      date: "Today",
      status: item.quizCompleted ? "Completed" : "In Progress",
    })),
  };
}
