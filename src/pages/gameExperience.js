import { appHeader, emptyState, pageHeader, primaryButton, profileCard, progressBar, secondaryButton, statusBadge } from "../components/ui.js";
import { findGame, games } from "../data/games.js";
import { findMonth } from "../data/months.js";
import { rewardForGame } from "../data/rewards.js";
import { completionPercent, loadActivityProgress, progressFor, studentProgressRecord } from "../utils/progress.js";

function missingGame(t, state) {
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("activity.gameOverview"), "", "/student/calendar", t("back"))}
      ${emptyState(t("activity.gameMissing"), t("activity.gameMissingDesc"))}
    </div>
  `;
}

function progressChecklist(t, progress) {
  return `
    <section class="activity-progress-strip" aria-label="${t("activity.progress")}">
      ${statusBadge(progress.videoCompleted ? "success" : "warning", `${t("activity.video")} ${progress.videoCompleted ? t("status.completed") : t("status.pending")}`)}
      ${statusBadge(progress.arCompleted || progress.visualCompleted ? "success" : "warning", `AR ${progress.arCompleted || progress.visualCompleted ? t("status.completed") : t("status.pending")}`)}
      ${statusBadge(progress.quizCompleted ? "success" : "warning", `${t("activity.quiz")} ${progress.quizCompleted ? `${progress.quizScore}/${progress.quizTotal}` : t("status.pending")}`)}
      ${statusBadge(progress.memoryCompleted ? "success" : "warning", `${t("activity.memory")} ${progress.memoryCompleted ? t("status.completed") : t("status.pending")}`)}
      ${statusBadge(progress.puzzleCompleted ? "success" : "warning", `${t("activity.puzzle")} ${progress.puzzleCompleted ? t("status.completed") : t("status.pending")}`)}
    </section>
  `;
}

export function GameOverviewPage({ t, state, params }) {
  const game = findGame(params.gameId);
  if (!game) return missingGame(t, state);
  const progress = progressFor(game.id);
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("activity.gameOverview"), "", `/student/monthly/${game.month}`, t("back"))}
      <section class="game-page">
        <img src="${game.image}" alt="${game.imageAlt}" />
        <div>
          <p class="eyebrow">${t("activity.startActivity")}</p>
          <h1>${game.name}</h1>
          <p>${game.description}</p>
          ${progressBar(t("activity.progress"), completionPercent(progress))}
        </div>
      </section>
      ${progressChecklist(t, progress)}
      <section class="settings-list">
        ${profileCard(t("activity.whyMatters"), game.benefits.map((item) => `${t("activity.practised")} ${item}`).join(", "))}
        ${profileCard(t("activity.benefits"), game.benefits.join(", "))}
        ${profileCard(t("activity.gameRules"), game.rules.join(" "))}
      </section>
      <section class="step-list">
        <h2>${t("activity.howToPlay")}</h2>
        ${game.steps.map((step, index) => `<article><strong>${index + 1}</strong><p>${step}</p></article>`).join("")}
      </section>
      <section class="action-row">
        ${primaryButton(t("activity.watchVideo"), `/student/activities/game/${game.id}/video`)}
        ${secondaryButton(t("activity.startAr"), `/student/activities/game/${game.id}/ar`)}
      </section>
    </div>
  `;
}

export function GameVideoPage({ t, state, params }) {
  const game = findGame(params.gameId);
  if (!game) return missingGame(t, state);
  const src = game.video[state.preferences.language] || "";
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("activity.learnHow"), game.name, `/student/activities/game/${game.id}`, t("back"))}
      <section class="video-page">
        <div class="video-frame">
          ${
            src
              ? `<video controls preload="metadata" data-video-progress="${game.id}" aria-label="${game.videoTitle}"><source src="${src}" type="video/mp4" /></video>`
              : `<div class="video-placeholder" role="img" aria-label="${t("activity.videoUnavailable")}"><strong>${t("activity.videoUnavailable")}</strong><p>${t("activity.videoPrepared")}</p></div>`
          }
        </div>
        <div class="cc-row">
          <button class="button secondary" data-action="captions-placeholder">CC</button>
          <span>${t("activity.captionsPrepared")}</span>
        </div>
      </section>
      <section class="step-list">
        <h2>${t("activity.whatLearn")}</h2>
        ${game.steps.slice(0, 3).map((step, index) => `<article><strong>${index + 1}</strong><p>${step}</p></article>`).join("")}
      </section>
      <section class="action-row">
        ${primaryButton(t("activity.continueToAr"), "", `complete-video:${game.id}`)}
      </section>
    </div>
  `;
}

export function GameArPage({ t, state, params }) {
  const game = findGame(params.gameId);
  if (!game) return missingGame(t, state);
  const progress = progressFor(game.id);
  const stateLabel = progress.arStarted ? t("activity.cameraActive") : t("activity.arIntro");
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("activity.arExperience"), game.name, `/student/activities/game/${game.id}/video`, t("back"))}
      <section class="ar-stage">
        <p class="eyebrow">${stateLabel}</p>
        <h1>${t("activity.pointCamera")}</h1>
        <p>${game.arInstructions}</p>
        <div class="ar-marker-box" aria-label="${game.arMarker}">
          <span>${game.name}</span>
          <strong>${t("activity.marker")}</strong>
        </div>
        <div class="info-note">
          <strong>${t("activity.arArchitecture")}</strong>
          <p>${game.ar.provider}. ${t("activity.noFakeAr")}</p>
        </div>
      </section>
      <section class="action-row">
        ${primaryButton(progress.arStarted ? t("activity.requestAgain") : t("activity.startAr"), "", `start-ar:${game.id}`)}
        ${secondaryButton(t("activity.learnWithoutAr"), `/student/activities/game/${game.id}/visual`)}
        ${secondaryButton(t("activity.continueToQuiz"), `/student/activities/game/${game.id}/quiz`)}
      </section>
    </div>
  `;
}

export function VisualLearningPage({ t, state, params }) {
  const game = findGame(params.gameId);
  if (!game) return missingGame(t, state);
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("activity.visualLearning"), game.name, `/student/activities/game/${game.id}/ar`, t("back"))}
      <section class="game-page">
        <img src="${game.image}" alt="${game.imageAlt}" />
        <div>
          <h1>${game.name}</h1>
          <p>${t("activity.visualDesc")}</p>
          ${secondaryButton(t("activity.listen"), "", "audio-placeholder")}
        </div>
      </section>
      <section class="step-list">
        ${game.steps.map((step, index) => `<article><strong>${index + 1}</strong><p>${step}</p></article>`).join("")}
      </section>
      <section class="action-row">
        ${primaryButton(t("activity.continueToQuiz"), "", `complete-visual:${game.id}`)}
      </section>
    </div>
  `;
}

export function QuizPage({ t, state, params }) {
  const game = findGame(params.gameId);
  if (!game) return missingGame(t, state);
  const progress = progressFor(game.id);
  const index = Math.min(progress.quizIndex || 0, game.quiz.length);
  const complete = progress.quizCompleted || index >= game.quiz.length;
  const question = game.quiz[index];
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("activity.quiz"), game.name, `/student/activities/game/${game.id}/ar`, t("back"))}
      <section class="quiz-card">
        ${
          complete
            ? `<h1>${t("activity.greatWork")}</h1><p>${t("activity.score")}: ${progress.quizScore} / ${game.quiz.length}</p>${primaryButton(t("activity.continueMemory"), `/student/activities/game/${game.id}/memory`)}`
            : `<p class="eyebrow">${t("activity.question")} ${index + 1}</p><h1>${question.question}</h1><div class="answer-grid">${question.options
                .map((option, optionIndex) => `<button class="answer-button" data-quiz-answer="${game.id}:${index}:${optionIndex}" aria-label="${option}">${option}</button>`)
                .join("")}</div><p data-quiz-feedback aria-live="polite"></p><button class="button secondary" data-action="read-quiz">${t("activity.listen")}</button>`
        }
      </section>
    </div>
  `;
}

export function MemoryPage({ t, state, params }) {
  const game = findGame(params.gameId);
  if (!game) return missingGame(t, state);
  const cards = game.memoryChallenge.pairs.flatMap((pair) => [pair, pair]).map((pair, index) => ({ ...pair, instance: index }));
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("activity.memory"), game.name, `/student/activities/game/${game.id}/quiz`, t("back"))}
      <section class="memory-panel" data-memory-game="${game.id}">
        <div class="memory-stats"><span>${t("activity.moves")}: <strong data-memory-moves>0</strong></span><span>${t("activity.matches")}: <strong data-memory-matches>0</strong> / ${game.memoryChallenge.pairs.length}</span></div>
        <div class="memory-grid">
          ${cards.map((card) => `<button class="memory-card" data-memory-card="${card.id}" aria-label="${card.label}">${card.code}</button>`).join("")}
        </div>
        <p data-memory-feedback aria-live="polite"></p>
      </section>
      <section class="action-row">
        ${primaryButton(t("activity.continuePuzzle"), `/student/activities/game/${game.id}/puzzle`)}
      </section>
    </div>
  `;
}

export function PuzzlePage({ t, state, params }) {
  const game = findGame(params.gameId);
  if (!game) return missingGame(t, state);
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("activity.puzzle"), game.name, `/student/activities/game/${game.id}/memory`, t("back"))}
      <section class="puzzle-panel" data-puzzle-game="${game.id}">
        <img src="${game.image}" alt="${game.imageAlt}" />
        <div>
          <div class="memory-stats"><span>${t("activity.moves")}: <strong data-puzzle-moves>0</strong></span><button class="button secondary" data-action="reset-puzzle">${t("activity.reset")}</button></div>
          <div class="puzzle-grid">
            ${[2, 5, 1, 7, 3, 9, 4, 8, 6].map((number) => `<button class="puzzle-piece" data-puzzle-piece="${number}">${number}</button>`).join("")}
          </div>
          <p data-puzzle-feedback aria-live="polite">${t("activity.puzzleHint")}</p>
        </div>
      </section>
      <section class="action-row">
        ${primaryButton(t("activity.finishActivities"), `/student/rewards/${game.id}`)}
      </section>
    </div>
  `;
}

export function RewardPage({ t, state, params }) {
  const game = findGame(params.gameId) || games[0];
  const reward = rewardForGame(game.id);
  const progress = progressFor(game.id);
  const percent = completionPercent(progress);
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("activity.rewards"), game.name, `/student/activities/game/${game.id}/puzzle`, t("back"))}
      <section class="reward-page ${state.preferences.reducedMotion ? "reduced" : ""}">
        <div class="reward-badge" aria-hidden="true">${reward.icon}</div>
        <h1>${t("activity.wonderfulWork")}</h1>
        <p>${t("activity.completedAll").replace("{game}", game.name)}</p>
        <h2>${reward.name}</h2>
        <p>${reward.description}</p>
        ${progressBar(t("activity.progress"), percent)}
        <p><strong>${t("activity.skills")}:</strong> ${reward.skills.map((skill) => `${t("activity.practised")} ${skill}`).join(", ")}</p>
      </section>
      <section class="action-row">
        ${primaryButton(t("activity.viewProgress"), "/student/progress")}
      </section>
    </div>
  `;
}

export function ProgressDashboardPage({ t, state }) {
  const allProgress = loadActivityProgress();
  const progressedGame =
    games
      .map((item) => ({ game: item, percent: completionPercent(progressFor(item.id)), saved: allProgress[item.id] }))
      .filter((item) => item.saved)
      .sort((a, b) => b.percent - a.percent)[0]?.game || null;
  const game = progressedGame || games.find((item) => item.month === new Date().toLocaleString("en-US", { month: "long" }).toLowerCase()) || games[0];
  const month = findMonth(game.month);
  const progress = progressFor(game.id);
  const reward = rewardForGame(game.id);
  const record = studentProgressRecord(state.student, month.slug, game, progress);
  return `
    <div class="app-shell focus-page">
      ${appHeader(t, state)}
      ${pageHeader(t("nav.progress"), t("activity.currentMonthActivity"), "/student/dashboard", t("back"))}
      <section class="settings-list">
        ${profileCard(t("calendar.monthlyExperience"), month.slug.toUpperCase())}
        ${profileCard(t("activity.game"), game.name)}
        ${profileCard(t("activity.video"), progress.videoCompleted ? t("status.completed") : t("status.pending"))}
        ${profileCard("AR", progress.arCompleted || progress.visualCompleted ? t("status.completed") : t("status.pending"))}
        ${profileCard(t("activity.quiz"), progress.quizCompleted ? `${progress.quizScore}/${progress.quizTotal}` : t("status.pending"))}
        ${profileCard(t("activity.memory"), progress.memoryCompleted ? t("status.completed") : t("status.pending"))}
        ${profileCard(t("activity.puzzle"), progress.puzzleCompleted ? t("status.completed") : t("status.pending"))}
        ${profileCard(t("activity.badge"), progress.badges?.includes(reward.id) ? reward.name : t("status.pending"))}
      </section>
      ${progressBar(t("activity.progress"), record.totalProgress)}
      <section class="action-row">
        ${primaryButton(t("activity.startActivity"), `/student/activities/game/${game.id}`)}
      </section>
    </div>
  `;
}
