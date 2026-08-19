import { modal } from "./components/ui.js";
import { findGame } from "./data/games.js";
import { rewardForGame } from "./data/rewards.js";
import { matchRoute } from "./router/routes.js";
import { saveRoleMessage } from "./pages/roleDashboards.js";
import { createTranslator } from "./translations/index.js";
import { progressFor, saveGameProgress } from "./utils/progress.js";
import { addReminder, completeReminder, dateKey, deleteReminder, saveDailyProgress, saveFestivalProgress, loadFestivalProgress } from "./utils/routine.js";
import { saveStudent } from "./utils/students.js";
import { loadState, saveState } from "./utils/storage.js";

const app = document.querySelector("#app");
const toastRoot = document.querySelector("#toast-root");
let state = loadState();

function applyPreferences() {
  const prefs = state.preferences;
  document.documentElement.lang = prefs.language === "ta" ? "ta" : "en";
  document.documentElement.dataset.textSize = prefs.textSize;
  document.documentElement.dataset.contrast = prefs.contrast;
  document.documentElement.dataset.spacing = prefs.spacing;
  document.documentElement.dataset.motion =
    prefs.reducedMotion || prefs.motion === "reduced" ? "reduced" : "standard";
  document.documentElement.dataset.focusMode = prefs.focusMode ? "on" : "off";
}

function navigate(path) {
  if (window.location.pathname !== path) {
    window.history.pushState({}, "", path);
  }
  render();
}

function render() {
  applyPreferences();
  const path = window.location.pathname;
  if (state.role && !allowedForRole(state.role, path)) {
    navigate(roleHome(state.role));
    return;
  }
  const t = createTranslator(state.preferences.language);
  const { route, params } = matchRoute(window.location.pathname);
  app.innerHTML = `${route.render({ t, state, params })}${modal()}`;
  app.focus({ preventScroll: true });
}

function roleHome(role) {
  return {
    student: "/student",
    staff: "/staff",
    caregiver: "/parent",
    admin: "/admin",
  }[role] || "/";
}

function allowedForRole(role, path) {
  if (path === "/" || path === "/login") return true;
  if (path === "/messages") return role === "staff" || role === "caregiver";
  if (path.startsWith("/staff")) return role === "staff";
  if (path.startsWith("/parent") || path.startsWith("/caregiver")) return role === "caregiver";
  if (path.startsWith("/admin")) return role === "admin";
  if (path.startsWith("/student")) return role === "student";
  return true;
}

function showToast(message) {
  toastRoot.innerHTML = `<div class="toast">${message}</div>`;
  window.setTimeout(() => {
    toastRoot.innerHTML = "";
  }, 2600);
}

function showModal(message) {
  const modalEl = document.querySelector("[data-modal]");
  const messageEl = document.querySelector("[data-modal-message]");
  if (!modalEl || !messageEl) return;
  messageEl.textContent = message;
  modalEl.hidden = false;
  modalEl.querySelector("button")?.focus();
}

function showFestivalIntro(title, target) {
  const modalEl = document.querySelector("[data-modal]");
  const messageEl = document.querySelector("[data-modal-message]");
  if (!modalEl || !messageEl) return navigate(target);
  modalEl.querySelector("h2").textContent = title;
  messageEl.textContent = "Explore today's story.";
  const button = modalEl.querySelector("button");
  button.textContent = "Continue";
  button.dataset.linkTo = target;
  button.removeAttribute("data-action");
  modalEl.hidden = false;
  button.focus();
}

function updatePreference(name, value) {
  state = {
    ...state,
    preferences: {
      ...state.preferences,
      [name]: value,
      ...(name === "motion" ? { reducedMotion: value === "reduced" } : {}),
      ...(name === "reducedMotion" ? { motion: value ? "reduced" : "standard" } : {}),
    },
  };
  saveState(state);
  render();
}

function handleRole(role) {
  const destinations = {
    student: "/student",
    staff: "/staff",
    caregiver: "/parent",
    admin: "/admin",
  };
  state = { ...state, role };
  saveState(state);
  navigate(destinations[role] || "/login");
}

function readPageAloud() {
  const t = createTranslator(state.preferences.language);
  if (!("speechSynthesis" in window)) {
    showModal("Speech synthesis is not available in this browser.");
    return;
  }
  window.speechSynthesis.cancel();
  const text = [
    t("vision.title"),
    t("vision.sub"),
    t("settings.textSize"),
    t("vision.contrast"),
    t("vision.focus"),
    t("vision.spacing"),
    t("vision.reduceMotion"),
  ].join(". ");
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = state.preferences.language === "ta" ? "ta-IN" : "en-IN";
  window.speechSynthesis.speak(utterance);
}

function actionMessage(action) {
  const messages = {
    "monthly-placeholder": "Monthly QR experience placeholder is ready for the next module.",
    "profile-placeholder": "Profile editing will be connected in a later module.",
    "save-vision": "Vision preferences saved.",
    "sign-placeholder": "Sign-language content placeholder opened.",
    "speech-to-text": "Speech-to-text demo placeholder started.",
    "voice-recognition": "Voice recognition demo placeholder enabled.",
    "text-communication": "Text communication placeholder opened.",
    "icon-communication": "Icon communication placeholder opened.",
    "voice-assistant": "Voice assistant placeholder opened.",
    "audio-placeholder": "Audio narration placeholder is ready for a future media module.",
    "video-placeholder": "Story video placeholder is ready for a future media module.",
    "game-engine-placeholder": "Traditional game engine placeholder is ready for a later module.",
    "event-placeholder": "Festival experience placeholder is ready for a later module.",
    "captions-placeholder": "Captions are being prepared.",
    "read-quiz": "Audio narration placeholder is ready for this quiz.",
    "reminder-completed": "Reminder completed.",
    "daily-completed": "Daily learning completed.",
    "festival-completed": "Special day progress saved.",
    "edit-reminder": "Reminder editing will be expanded in a caregiver module.",
  };
  return messages[action] || "Feature placeholder is ready for the next module.";
}

async function startAr(gameId) {
  saveGameProgress(gameId, { arStarted: true });
  if (!navigator.mediaDevices?.getUserMedia) {
    showModal("AR is unavailable on this device. Continue with Visual Learning.");
    render();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    stream.getTracks().forEach((track) => track.stop());
    showToast("Camera permission granted. Marker tracking module is ready for integration.");
  } catch {
    showModal("Camera permission was denied or unavailable. Continue with Visual Learning.");
  }
  render();
}

function completeVideo(gameId) {
  saveGameProgress(gameId, { videoStarted: true, videoCompleted: true });
  navigate(`/student/activities/game/${gameId}/ar`);
}

function completeVisual(gameId) {
  saveGameProgress(gameId, { visualCompleted: true });
  navigate(`/student/activities/game/${gameId}/quiz`);
}

function finishReward(gameId) {
  const game = findGame(gameId);
  const reward = rewardForGame(gameId);
  const progress = progressFor(gameId);
  if (game && reward) {
    saveGameProgress(gameId, {
      ...progress,
      puzzleCompleted: true,
      badges: Array.from(new Set([...(progress.badges || []), reward.id])),
    });
  }
}

function handleQuizAnswer(payload) {
  const t = createTranslator(state.preferences.language);
  const [gameId, indexText, optionText] = payload.split(":");
  const game = findGame(gameId);
  if (!game) return;
  const index = Number(indexText);
  const option = Number(optionText);
  const question = game.quiz[index];
  const progress = progressFor(gameId);
  const correct = option === question.answer;
  const nextScore = progress.quizScore + (correct ? 1 : 0);
  const nextIndex = index + (correct ? 1 : 0);
  const feedback = document.querySelector("[data-quiz-feedback]");
  if (!correct) {
    if (feedback) feedback.textContent = t("activity.tryAgain");
    return;
  }
  const complete = nextIndex >= game.quiz.length;
  saveGameProgress(gameId, {
    quizScore: nextScore,
    quizTotal: game.quiz.length,
    quizIndex: nextIndex,
    quizCompleted: complete,
  });
  if (feedback) feedback.textContent = t("activity.correct");
  window.setTimeout(render, 350);
}

let memoryFirst = null;
let memoryMoves = 0;
let memoryMatches = new Set();

function handleMemoryCard(button) {
  const t = createTranslator(state.preferences.language);
  const panel = button.closest("[data-memory-game]");
  if (!panel || button.classList.contains("matched")) return;
  const gameId = panel.dataset.memoryGame;
  const card = button.dataset.memoryCard;
  button.classList.add("selected");
  if (!memoryFirst) {
    memoryFirst = button;
    return;
  }
  memoryMoves += 1;
  panel.querySelector("[data-memory-moves]").textContent = String(memoryMoves);
  if (memoryFirst !== button && memoryFirst.dataset.memoryCard === card) {
    memoryFirst.classList.add("matched");
    button.classList.add("matched");
    memoryMatches.add(card);
    panel.querySelector("[data-memory-matches]").textContent = String(memoryMatches.size);
    panel.querySelector("[data-memory-feedback]").textContent = t("activity.matchFound");
  } else {
    panel.querySelector("[data-memory-feedback]").textContent = t("activity.tryAnotherMatch");
    window.setTimeout(() => {
      memoryFirst?.classList.remove("selected");
      button.classList.remove("selected");
    }, 450);
  }
  memoryFirst = null;
  const game = findGame(gameId);
  if (game && memoryMatches.size >= game.memoryChallenge.pairs.length) {
    saveGameProgress(gameId, { memoryCompleted: true });
    panel.querySelector("[data-memory-feedback]").textContent = t("activity.memoryComplete");
  }
}

let puzzleExpected = 1;
let puzzleMoves = 0;

function handlePuzzlePiece(button) {
  const t = createTranslator(state.preferences.language);
  const panel = button.closest("[data-puzzle-game]");
  if (!panel || button.classList.contains("placed")) return;
  const gameId = panel.dataset.puzzleGame;
  const value = Number(button.dataset.puzzlePiece);
  puzzleMoves += 1;
  panel.querySelector("[data-puzzle-moves]").textContent = String(puzzleMoves);
  if (value !== puzzleExpected) {
    panel.querySelector("[data-puzzle-feedback]").textContent = t("activity.tryNextPiece");
    return;
  }
  button.classList.add("placed");
  puzzleExpected += 1;
  if (puzzleExpected > 9) {
    saveGameProgress(gameId, { puzzleCompleted: true });
    finishReward(gameId);
    panel.querySelector("[data-puzzle-feedback]").textContent = t("activity.puzzleComplete");
  } else {
    panel.querySelector("[data-puzzle-feedback]").textContent = t("activity.goodContinue");
  }
}

function handleFestivalAnswer(payload) {
  const t = createTranslator(state.preferences.language);
  const [eventId, index, option] = payload.split(":");
  const progress = loadFestivalProgress()[eventId] || { correct: 0, answered: [] };
  if (progress.answered?.includes(Number(index))) return;
  const correct = Number(option) === 0;
  const answered = [...(progress.answered || []), Number(index)];
  const next = {
    correct: (progress.correct || 0) + (correct ? 1 : 0),
    answered,
    festivalQuizScore: (progress.correct || 0) + (correct ? 1 : 0),
    festivalQuizCompleted: answered.length >= 2,
  };
  saveFestivalProgress(eventId, next);
  const feedback = document.querySelector("[data-festival-feedback]");
  if (feedback) feedback.textContent = next.festivalQuizCompleted ? t("daily.greatLearning") : correct ? t("activity.correct") : t("activity.tryAgain");
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-link], [data-link-to]");
  const role = event.target.closest("[data-role]");
  const toggle = event.target.closest("[data-toggle]");
  const setting = event.target.closest("[data-setting]");
  const action = event.target.closest("[data-action]");
  const quizAnswer = event.target.closest("[data-quiz-answer]");
  const festivalAnswer = event.target.closest("[data-festival-answer]");
  const memoryCard = event.target.closest("[data-memory-card]");
  const puzzlePiece = event.target.closest("[data-puzzle-piece]");
  const festivalIntro = event.target.closest("[data-festival-intro]");

  if (festivalIntro) {
    showFestivalIntro(festivalIntro.dataset.festivalTitle, festivalIntro.dataset.festivalIntro);
    return;
  }

  if (festivalAnswer) {
    handleFestivalAnswer(festivalAnswer.dataset.festivalAnswer);
    return;
  }

  if (quizAnswer) {
    handleQuizAnswer(quizAnswer.dataset.quizAnswer);
    return;
  }

  if (memoryCard) {
    handleMemoryCard(memoryCard);
    return;
  }

  if (puzzlePiece) {
    handlePuzzlePiece(puzzlePiece);
    return;
  }

  if (link) {
    event.preventDefault();
    navigate(link.dataset.linkTo || link.getAttribute("href"));
    return;
  }

  if (role) {
    handleRole(role.dataset.role);
    return;
  }

  if (toggle) {
    const name = toggle.dataset.toggle;
    updatePreference(name, !state.preferences[name]);
    return;
  }

  if (setting) {
    updatePreference(setting.dataset.setting, setting.dataset.value);
    return;
  }

  if (action) {
    const name = action.dataset.action;
    if (name === "close-modal") {
      document.querySelector("[data-modal]").hidden = true;
    } else if (name === "read-page") {
      readPageAloud();
    } else if (name === "show-months") {
      const list = document.querySelector("[data-months-list]");
      if (list) list.hidden = !list.hidden;
    } else if (name.startsWith("complete-video:")) {
      completeVideo(name.split(":")[1]);
    } else if (name.startsWith("start-ar:")) {
      startAr(name.split(":")[1]);
    } else if (name.startsWith("complete-visual:")) {
      completeVisual(name.split(":")[1]);
    } else if (name === "reset-puzzle") {
      puzzleExpected = 1;
      puzzleMoves = 0;
      render();
    } else if (name.startsWith("complete-reminder:")) {
      completeReminder(name.split(":")[1], dateKey());
      showToast(actionMessage("reminder-completed"));
      render();
    } else if (name.startsWith("delete-reminder:")) {
      deleteReminder(name.split(":")[1]);
      render();
    } else if (name.startsWith("complete-daily:")) {
      saveDailyProgress(name.split(":")[1], { learningCompleted: true, completedAt: new Date().toISOString() });
      showToast(actionMessage("daily-completed"));
      render();
    } else if (name.startsWith("complete-festival:")) {
      saveFestivalProgress(name.split(":")[1], { completed: true, completedAt: new Date().toISOString() });
      showToast(actionMessage("festival-completed"));
      render();
    } else if (name === "print-report") {
      window.print();
    } else {
      showToast(actionMessage(name));
    }
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-reminder-form]");
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  const day = data.get("day");
  addReminder({
    id: `reminder-${Date.now()}`,
    title: String(data.get("title") || "Reminder"),
    time: String(data.get("time") || "09:00"),
    category: String(data.get("category") || "custom"),
    icon: "RM",
    description: String(data.get("description") || ""),
    enabled: true,
    days: [day],
    repeat: "weekly",
    audio: { en: "", ta: "" },
  });
  const base = window.location.pathname.startsWith("/parent") ? "/parent/reminders" : "/student/reminders";
  navigate(`${base}/${day}`);
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-add-student-form]");
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") || "New Student");
  saveStudent({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `student-${Date.now()}`,
    name,
    age: Number(data.get("age") || 10),
    group: String(data.get("group") || ""),
    preferredLanguage: String(data.get("language") || "English"),
    accessibilityPreference: String(data.get("accessibility") || "General Accessibility"),
    parentId: "parent-arjun",
    staffId: "staff-uma",
    avatar: name.slice(0, 2).toUpperCase(),
    currentMonth: "January",
    status: "Active",
  });
  showToast("Demo student added locally for this prototype.");
  navigate("/staff/students");
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-message-form]");
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  saveRoleMessage(form.dataset.messageForm, String(data.get("text") || ""));
  render();
});

document.addEventListener("change", (event) => {
  const language = event.target.closest("[data-language]");
  const slider = event.target.closest("[data-slider]");

  if (language) {
    updatePreference("language", language.value);
  }

  if (slider) {
    const options = ["small", "default", "large", "extraLarge"];
    updatePreference(slider.dataset.slider, options[Number(slider.value)] || "default");
  }
});

window.addEventListener("popstate", render);

render();
