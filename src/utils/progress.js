const key = "kalvi-kal-activity-progress-v1";

const defaultProgress = {
  videoStarted: false,
  videoCompleted: false,
  arStarted: false,
  arCompleted: false,
  visualCompleted: false,
  quizScore: 0,
  quizTotal: 0,
  quizIndex: 0,
  quizCompleted: false,
  memoryCompleted: false,
  puzzleCompleted: false,
  badges: [],
};

export function loadActivityProgress() {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}

export function progressFor(gameId) {
  const all = loadActivityProgress();
  return { ...defaultProgress, ...(all[gameId] || {}) };
}

export function saveGameProgress(gameId, patch) {
  const all = loadActivityProgress();
  const next = { ...defaultProgress, ...(all[gameId] || {}), ...patch };
  all[gameId] = next;
  localStorage.setItem(key, JSON.stringify(all));
  return next;
}

export function completionPercent(progress) {
  const checks = [
    progress.videoCompleted,
    progress.arCompleted || progress.visualCompleted,
    progress.quizCompleted,
    progress.memoryCompleted,
    progress.puzzleCompleted,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function studentProgressRecord(student, month, game, progress) {
  return {
    studentId: student.name.toLowerCase(),
    month,
    gameId: game.id,
    videoCompleted: progress.videoCompleted,
    arCompleted: progress.arCompleted || progress.visualCompleted,
    quizScore: progress.quizScore,
    quizTotal: progress.quizTotal,
    memoryCompleted: progress.memoryCompleted,
    puzzleCompleted: progress.puzzleCompleted,
    totalProgress: completionPercent(progress),
    badges: progress.badges || [],
  };
}
