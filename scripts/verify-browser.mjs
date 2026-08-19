import { spawn } from "node:child_process";
import { randomBytes, createHash } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import net from "node:net";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const appUrl = "http://localhost:4173";
const debugPort = Number(process.env.DEBUG_PORT || 9223);
const useExternalBrowser = Boolean(process.env.DEBUG_PORT);
const userDataDir = join(process.cwd(), ".tmp-edge-profile");
const results = [];
const consoleProblems = [];

let browser = null;

if (!useExternalBrowser) {
  await rm(userDataDir, { recursive: true, force: true });
  await mkdir(userDataDir, { recursive: true });

  browser = spawn(edgePath, [
    "--headless=new",
    "--disable-gpu",
    "--disable-extensions",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    appUrl,
  ], { stdio: "ignore" });
}

async function getJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

async function waitForBrowser() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      return await getJson(`http://127.0.0.1:${debugPort}/json/version`);
    } catch {
      await wait(250);
    }
  }
  throw new Error("Browser did not expose DevTools endpoint");
}

function connect(url) {
  const target = new URL(url);
  const socket = net.createConnection(Number(target.port), target.hostname);
  let id = 0;
  let buffer = Buffer.alloc(0);
  let handshakeComplete = false;
  const callbacks = new Map();
  const eventHandlers = new Map();
  let resolveReady;
  let rejectReady;
  const ready = new Promise((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });

  function handleText(text) {
    const message = JSON.parse(text);
    if (message.id && callbacks.has(message.id)) {
      const { resolve, reject } = callbacks.get(message.id);
      callbacks.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result || {});
      return;
    }
    const handlers = eventHandlers.get(message.method) || [];
    handlers.forEach((handler) => handler(message.params || {}));
  }

  function writeFrame(text) {
    const payload = Buffer.from(text);
    const mask = randomBytes(4);
    let header;
    if (payload.length < 126) {
      header = Buffer.from([0x81, 0x80 | payload.length]);
    } else if (payload.length < 65536) {
      header = Buffer.alloc(4);
      header[0] = 0x81;
      header[1] = 0x80 | 126;
      header.writeUInt16BE(payload.length, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x81;
      header[1] = 0x80 | 127;
      header.writeBigUInt64BE(BigInt(payload.length), 2);
    }
    const masked = Buffer.alloc(payload.length);
    for (let index = 0; index < payload.length; index += 1) {
      masked[index] = payload[index] ^ mask[index % 4];
    }
    socket.write(Buffer.concat([header, mask, masked]));
  }

  function readFrames() {
    while (buffer.length >= 2) {
      const opcode = buffer[0] & 0x0f;
      const masked = Boolean(buffer[1] & 0x80);
      let length = buffer[1] & 0x7f;
      let offset = 2;
      if (length === 126) {
        if (buffer.length < 4) return;
        length = buffer.readUInt16BE(2);
        offset = 4;
      } else if (length === 127) {
        if (buffer.length < 10) return;
        length = Number(buffer.readBigUInt64BE(2));
        offset = 10;
      }
      const maskOffset = masked ? 4 : 0;
      if (buffer.length < offset + maskOffset + length) return;
      let payload = buffer.subarray(offset + maskOffset, offset + maskOffset + length);
      if (masked) {
        const mask = buffer.subarray(offset, offset + 4);
        payload = Buffer.from(payload.map((byte, index) => byte ^ mask[index % 4]));
      }
      buffer = buffer.subarray(offset + maskOffset + length);
      if (opcode === 0x1) handleText(payload.toString("utf8"));
      if (opcode === 0x8) socket.end();
    }
  }

  socket.on("connect", () => {
    const key = randomBytes(16).toString("base64");
    const expected = createHash("sha1")
      .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
      .digest("base64");
    socket.write(
      [
        `GET ${target.pathname}${target.search} HTTP/1.1`,
        `Host: ${target.host}`,
        "Upgrade: websocket",
        "Connection: Upgrade",
        `Sec-WebSocket-Key: ${key}`,
        "Sec-WebSocket-Version: 13",
        "",
        "",
      ].join("\r\n"),
    );
    socket.once("data", (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      const marker = buffer.indexOf("\r\n\r\n");
      if (marker === -1) return;
      const header = buffer.subarray(0, marker).toString("utf8");
      if (!header.includes("101") || !header.includes(expected)) {
        rejectReady(new Error("WebSocket handshake failed"));
        return;
      }
      handshakeComplete = true;
      buffer = buffer.subarray(marker + 4);
      resolveReady();
      readFrames();
      socket.on("data", (data) => {
        buffer = Buffer.concat([buffer, data]);
        readFrames();
      });
    });
  });

  socket.on("error", (error) => {
    if (!handshakeComplete) {
      rejectReady(error);
    }
    callbacks.forEach(({ reject }) => reject(error));
    callbacks.clear();
  });

  socket.on("close", () => {
    const error = new Error("WebSocket closed before DevTools command completed");
    callbacks.forEach(({ reject }) => reject(error));
    callbacks.clear();
  });

  return {
    ready,
    send(method, params = {}) {
      id += 1;
      return new Promise((resolve, reject) => {
        callbacks.set(id, { resolve, reject });
        writeFrame(JSON.stringify({ id, method, params }));
      });
    },
    on(method, handler) {
      eventHandlers.set(method, [...(eventHandlers.get(method) || []), handler]);
    },
    close() {
      socket.end();
    },
  };
}

function pass(name, details = "") {
  results.push({ name, status: "PASS", details });
}

function fail(name, details) {
  results.push({ name, status: "FAIL", details });
}

async function assertStep(name, fn) {
  try {
    const details = await fn();
    pass(name, details);
  } catch (error) {
    fail(name, error instanceof Error ? error.message : String(error));
  }
}

const version = await waitForBrowser();
const page = await getJson(`http://127.0.0.1:${debugPort}/json/new?${encodeURIComponent(appUrl)}`, {
  method: "PUT",
});
const cdp = connect(page.webSocketDebuggerUrl || version.webSocketDebuggerUrl);
await cdp.ready;

cdp.on("Runtime.exceptionThrown", (params) => {
  consoleProblems.push(params.exceptionDetails?.text || "Runtime exception");
});
cdp.on("Log.entryAdded", (params) => {
  if (["error", "warning"].includes(params.entry?.level)) {
    consoleProblems.push(params.entry.text);
  }
});
cdp.on("Runtime.consoleAPICalled", (params) => {
  if (["error", "warning"].includes(params.type)) {
    consoleProblems.push(params.args?.map((arg) => arg.value || arg.description).join(" "));
  }
});

await cdp.send("Runtime.enable");
await cdp.send("Page.enable");
await cdp.send("Log.enable");
await cdp.send("DOM.enable");

async function evaluate(expression) {
  const result = await cdp.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text || "Evaluation failed");
  }
  return result.result?.value;
}

async function navigate(path) {
  await cdp.send("Page.navigate", { url: `${appUrl}${path}` });
  await wait(350);
}

async function click(selector) {
  const ok = await evaluate(`
    (() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return false;
      el.click();
      return true;
    })()
  `);
  if (!ok) throw new Error(`Missing clickable selector ${selector}`);
  await wait(250);
}

async function expectPath(path) {
  const current = await evaluate("window.location.pathname");
  if (current !== path) throw new Error(`Expected ${path}, got ${current}`);
}

async function expectText(text) {
  const found = await evaluate(`document.body.innerText.includes(${JSON.stringify(text)})`);
  if (!found) throw new Error(`Missing visible text: ${text}`);
}

async function expectNoOverflow() {
  const report = await evaluate(`
    (() => {
      const doc = document.documentElement;
      const body = document.body;
      const horizontal = Math.max(doc.scrollWidth, body.scrollWidth) - window.innerWidth;
      const clipped = [...document.querySelectorAll('button, a, .accessible-card, .setting-row, .role-card')]
        .filter((el) => el.scrollWidth > el.clientWidth + 8)
        .map((el) => ({
          text: (el.innerText || el.getAttribute('aria-label') || el.className).trim().slice(0, 80),
          className: String(el.className),
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
        }));
      return { horizontal, clipped };
    })()
  `);
  if (report.horizontal > 2) throw new Error(`Horizontal overflow: ${report.horizontal}px`);
  if (report.clipped.length) throw new Error(`Potential clipped text: ${JSON.stringify(report.clipped)}`);
}

const routeExpectations = [
  ["/", "KALVI KAL"],
  ["/login", "Choose your role"],
  ["/student/dashboard", "Arjun"],
  ["/student/profile", "Student Profile"],
  ["/student/settings", "Settings"],
  ["/student/accessibility", "Choose one support area at a time."],
  ["/student/accessibility/vision", "Vision Support"],
  ["/student/accessibility/hearing", "Hearing Support"],
  ["/student/accessibility/speech", "Speech Support"],
  ["/staff", "Staff Dashboard"],
  ["/staff/dashboard", "Staff Dashboard"],
  ["/staff/students", "Students"],
  ["/staff/students/arjun", "Student Profile"],
  ["/staff/students/arjun/report", "Monthly Report"],
  ["/staff/routine", "Routine Monitoring"],
  ["/parent", "Parent / Caregiver Dashboard"],
  ["/parent/child", "Child Profile"],
  ["/parent/progress", "View Full Progress"],
  ["/parent/routine", "Routine"],
  ["/parent/reminders", "Weekly Routine"],
  ["/messages", "Messages"],
  ["/caregiver/dashboard", "Parent / Caregiver"],
  ["/admin/dashboard", "Admin"],
  ["/student/calendar", "Calendar"],
  ["/student/activities", "Activities"],
  ["/student/routine", "Routine"],
  ["/student/reminders", "Weekly Routine"],
  ["/student/reminders/add", "Add Reminder"],
  ["/student/progress", "Progress"],
  ["/student/calendar/january", "JANUARY"],
  ["/student/calendar/february", "FEBRUARY"],
  ["/student/calendar/march", "MARCH"],
  ["/student/calendar/april", "APRIL"],
  ["/student/calendar/may", "MAY"],
  ["/student/calendar/june", "JUNE"],
  ["/student/calendar/july", "JULY"],
  ["/student/calendar/august", "AUGUST"],
  ["/student/calendar/september", "SEPTEMBER"],
  ["/student/calendar/october", "OCTOBER"],
  ["/student/calendar/november", "NOVEMBER"],
  ["/student/calendar/december", "DECEMBER"],
  ["/student/personality/louis-braille", "Louis Braille"],
  ["/student/activities/game/pallanguzhi", "Pallanguzhi"],
  ["/student/activities/game/pallanguzhi/video", "Learn How to Play"],
  ["/student/activities/game/pallanguzhi/ar", "AR Experience"],
  ["/student/activities/game/pallanguzhi/visual", "Visual Learning"],
  ["/student/activities/game/pallanguzhi/quiz", "Quiz"],
  ["/student/activities/game/pallanguzhi/memory", "Memory Challenge"],
  ["/student/activities/game/pallanguzhi/puzzle", "Puzzle"],
  ["/student/rewards/pallanguzhi", "Rewards"],
  ["/student/reminders/monday", "Weekly Routine"],
  ["/student/calendar/january/26/event/republic-day", "Republic Day"],
  ["/student/calendar/august/15/event/independence-day", "Independence Day"],
  ["/student/calendar/october/2/event/gandhi-jayanti", "Gandhi Jayanti"],
  ["/student/calendar/january/5", "Daily Learning"],
  ["/student/monthly/january", "JANUARY"],
  ["/student/overall", "Overall Experience"],
];

await evaluate("localStorage.removeItem('kalvi-kal-state-v1')");
await evaluate("localStorage.removeItem('kalvi-kal-activity-progress-v1')");
await evaluate("localStorage.removeItem('kalvi-kal-weekly-reminders-v1')");
await evaluate("localStorage.removeItem('kalvi-kal-reminder-completion-v1')");
await evaluate("localStorage.removeItem('kalvi-kal-daily-progress-v1')");
await evaluate("localStorage.removeItem('kalvi-kal-festival-progress-v1')");
await evaluate("localStorage.removeItem('kalvi-kal-students-v1')");
await evaluate("localStorage.removeItem('kalvi-kal-messages-v1')");
async function setDesktopViewport() {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
}

await setDesktopViewport();

await assertStep("Landing page", async () => {
  await navigate("/");
  await expectText("KALVI KAL");
  await click('[data-action="monthly-placeholder"]');
  await expectNoOverflow();
  return "Landing copy and monthly placeholder work.";
});

await assertStep("Role selection", async () => {
  await navigate("/login");
  await expectText("Choose your role");
  await expectNoOverflow();
  return "All role buttons rendered.";
});

await assertStep("Student login", async () => {
  await click('[data-role="student"]');
  await expectPath("/student");
  await expectText("Arjun");
  return "Student role routes to dashboard.";
});

await assertStep("Student dashboard", async () => {
  await navigate("/student/dashboard");
  await click('[data-link-to="/student/calendar"]');
  await expectPath("/student/calendar");
  await expectText("365 Days of Learning");
  await navigate("/student/dashboard");
  await expectNoOverflow();
  return "Dashboard cards and primary navigation work.";
});

await assertStep("Smart 365 Calendar", async () => {
  await navigate("/student/calendar");
  await click('[data-action="show-months"]');
  await expectText("January");
  await click('[data-link-to="/student/calendar/january"]');
  await expectPath("/student/calendar/january");
  await expectText("JANUARY");
  await click('[data-link-to="/student/calendar/february"]');
  await expectPath("/student/calendar/february");
  await click('[data-link-to="/student/calendar/january"]');
  await expectPath("/student/calendar/january");
  await expectNoOverflow();
  return "Calendar landing, all months, previous and next month controls work.";
});

await assertStep("All 12 months", async () => {
  const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  for (const month of months) {
    await navigate(`/student/calendar/${month}`);
    await expectText(month.toUpperCase());
    await expectNoOverflow();
  }
  return "All month routes render reusable monthly calendar.";
});

await assertStep("Personality profile flow", async () => {
  await navigate("/student/calendar/january");
  await click('[data-link-to="/student/personality/louis-braille"]');
  await expectPath("/student/personality/louis-braille");
  await expectText("Louis Braille");
  await click('[data-action="audio-placeholder"]');
  await click('[data-action="video-placeholder"]');
  return "Personality icon routes to focused profile with media placeholders.";
});

await assertStep("Traditional game flow", async () => {
  await navigate("/student/calendar/january");
  await click('[data-link-to="/student/activities/game/pallanguzhi"]');
  await expectPath("/student/activities/game/pallanguzhi");
  await expectText("Pallanguzhi");
  await click('[data-link-to="/student/activities/game/pallanguzhi/video"]');
  await expectPath("/student/activities/game/pallanguzhi/video");
  await expectNoOverflow();
  return "Game card routes to focused game overview and video step.";
});

await assertStep("Special date flow", async () => {
  await navigate("/student/calendar/january");
  await click('[data-link-to="/student/calendar/january/26/event/republic-day"]');
  await expectPath("/student/calendar/january/26/event/republic-day");
  await expectText("Republic Day");
  await click('[data-action="complete-festival:republic-day"]');
  await expectNoOverflow();
  return "Special event routes to themed focused event page.";
});

await assertStep("Daily learning flow", async () => {
  await navigate("/student/calendar/january");
  await click('[data-link-to="/student/calendar/january/5"]');
  await expectPath("/student/calendar/january/5");
  await expectText("Daily Learning");
  await expectText("Today's Routine");
  await click('[data-action^="complete-daily:"]');
  await expectText("Completed");
  await click('[data-link-to="/student/calendar/january"]');
  await expectPath("/student/calendar/january");
  return "Normal date routes to daily learning page and back.";
});

await assertStep("Weekly reminders and routine", async () => {
  await navigate("/student/reminders/monday");
  await expectText("Weekly Routine");
  await click('[data-link-to="/student/reminders/add?day=monday"]');
  await expectPath("/student/reminders/add");
  await evaluate("document.querySelector('input[name=\"title\"]').value = 'Brush Teeth'");
  await evaluate("document.querySelector('input[name=\"time\"]').value = '08:00'");
  await evaluate("document.querySelector('[data-reminder-form]').requestSubmit()");
  await wait(350);
  await expectPath("/student/reminders/monday");
  await expectText("08:00 - Brush Teeth");
  await navigate("/student/routine");
  await expectText("Today's Routine");
  await expectNoOverflow();
  const saved = await evaluate("JSON.parse(localStorage.getItem('kalvi-kal-weekly-reminders-v1')).some((item) => item.title === 'Brush Teeth' && item.time === '08:00')");
  if (!saved) throw new Error("Reminder did not persist.");
  return "Reminder add/persist and routine page render work.";
});

await assertStep("Festival dates and quiz", async () => {
  await navigate("/student/calendar/january");
  await click('[data-festival-intro="/student/calendar/january/26/event/republic-day"]');
  await expectText("Explore today's story.");
  await click('[data-link-to="/student/calendar/january/26/event/republic-day"]');
  await expectPath("/student/calendar/january/26/event/republic-day");
  await expectText("Why We Celebrate");
  await click('[data-festival-answer="republic-day:0:0"]');
  await click('[data-festival-answer="republic-day:1:0"]');
  await expectText("Great learning!");
  await click('[data-action="complete-festival:republic-day"]');
  await navigate("/student/calendar/august/15/event/independence-day");
  await expectText("Independence Day");
  await navigate("/student/calendar/october/2/event/gandhi-jayanti");
  await expectText("Gandhi Jayanti");
  const festivalSaved = await evaluate("JSON.parse(localStorage.getItem('kalvi-kal-festival-progress-v1'))['republic-day'].festivalQuizCompleted");
  if (!festivalSaved) throw new Error("Festival quiz did not persist.");
  return "Fixed national days and festival quiz progress work.";
});

await assertStep("Monthly QR flow", async () => {
  await navigate("/student/calendar/january");
  await click('[data-link-to="/student/monthly/january"]');
  await expectPath("/student/monthly/january");
  await expectText("JANUARY");
  await click('[data-link-to="/student/calendar/january"]');
  await expectPath("/student/calendar/january");
  return "Monthly QR card routes to monthly experience.";
});

await assertStep("January game activity chain", async () => {
  await navigate("/student/monthly/january");
  await click('[data-link-to="/student/activities/game/pallanguzhi"]');
  await expectPath("/student/activities/game/pallanguzhi");
  await expectText("Why this game matters");
  await click('[data-link-to="/student/activities/game/pallanguzhi/video"]');
  await expectPath("/student/activities/game/pallanguzhi/video");
  await expectText("Game tutorial video will appear here.");
  await click('[data-action="complete-video:pallanguzhi"]');
  await expectPath("/student/activities/game/pallanguzhi/ar");
  await click('[data-link-to="/student/activities/game/pallanguzhi/visual"]');
  await expectPath("/student/activities/game/pallanguzhi/visual");
  await click('[data-action="complete-visual:pallanguzhi"]');
  await expectPath("/student/activities/game/pallanguzhi/quiz");
  for (let index = 0; index < 3; index += 1) {
    await click(`[data-quiz-answer="pallanguzhi:${index}:0"]`);
    await wait(450);
  }
  await expectText("Great work!");
  await click('[data-link-to="/student/activities/game/pallanguzhi/memory"]');
  await expectPath("/student/activities/game/pallanguzhi/memory");
  for (const key of ["skill", "turn", "game"]) {
    await evaluate(`document.querySelectorAll('[data-memory-card="${key}"]')[0].click()`);
    await wait(120);
    await evaluate(`document.querySelectorAll('[data-memory-card="${key}"]')[1].click()`);
    await wait(120);
  }
  await expectText("Memory Challenge Complete!");
  await click('[data-link-to="/student/activities/game/pallanguzhi/puzzle"]');
  await expectPath("/student/activities/game/pallanguzhi/puzzle");
  for (let piece = 1; piece <= 9; piece += 1) {
    await click(`[data-puzzle-piece="${piece}"]`);
  }
  await expectText("Puzzle Complete!");
  await click('[data-link-to="/student/rewards/pallanguzhi"]');
  await expectPath("/student/rewards/pallanguzhi");
  await expectText("Pallanguzhi Explorer");
  await click('[data-link-to="/student/progress"]');
  await expectPath("/student/progress");
  await expectText("Pallanguzhi");
  await expectText("100%");
  return "Monthly QR to reward to progress flow works and saves progress.";
});

await assertStep("Other month game data", async () => {
  await navigate("/student/monthly/february");
  await expectText("Paramapadham");
  await click('[data-link-to="/student/activities/game/paramapadham"]');
  await expectPath("/student/activities/game/paramapadham");
  await navigate("/student/monthly/march");
  await expectText("Kabaddi");
  return "February and March use their own game data.";
});

await assertStep("Overall QR flow", async () => {
  await navigate("/student/calendar");
  await click('[data-link-to="/student/overall"]');
  await expectPath("/student/overall");
  await expectText("Overall Experience");
  await expectNoOverflow();
  return "Overall QR architecture page routes and renders.";
});

await assertStep("Student profile", async () => {
  await navigate("/student/profile");
  await expectText("Student Profile");
  await click('[data-action="profile-placeholder"]');
  await click('[data-action="close-modal"]');
  await click(".back-button");
  await expectPath("/student/dashboard");
  return "Profile opens, placeholder works, back works.";
});

await assertStep("Settings", async () => {
  await navigate("/student/settings");
  await click('[data-setting="textSize"][data-value="large"]');
  const size = await evaluate("document.documentElement.dataset.textSize");
  if (size !== "large") throw new Error(`Text size did not update: ${size}`);
  await click('[data-setting="contrast"][data-value="high"]');
  const contrast = await evaluate("document.documentElement.dataset.contrast");
  if (contrast !== "high") throw new Error(`Contrast did not update: ${contrast}`);
  await click('[data-setting="motion"][data-value="reduced"]');
  const motion = await evaluate("document.documentElement.dataset.motion");
  if (motion !== "reduced") throw new Error(`Motion did not update: ${motion}`);
  await expectNoOverflow();
  return "Settings controls update app state.";
});

await assertStep("Accessibility hub", async () => {
  await navigate("/student/accessibility");
  await click('[data-link-to="/student/accessibility/vision"]');
  await expectPath("/student/accessibility/vision");
  await navigate("/student/accessibility");
  await click('[data-link-to="/student/accessibility/hearing"]');
  await expectPath("/student/accessibility/hearing");
  await navigate("/student/accessibility");
  await click('[data-link-to="/student/accessibility/speech"]');
  await expectPath("/student/accessibility/speech");
  return "All support choices navigate.";
});

await assertStep("Vision Support", async () => {
  await navigate("/student/accessibility/vision");
  await evaluate("document.querySelector('[data-slider=\"textSize\"]').value = 3");
  await evaluate("document.querySelector('[data-slider=\"textSize\"]').dispatchEvent(new Event('change', { bubbles: true }))");
  if ((await evaluate("document.documentElement.dataset.textSize")) !== "extraLarge") {
    throw new Error("Vision text-size slider did not update.");
  }
  await click('[data-setting="spacing"][data-value="large"]');
  if ((await evaluate("document.documentElement.dataset.spacing")) !== "large") {
    throw new Error("Spacing did not update.");
  }
  await click('[data-toggle="reducedMotion"]');
  await click('[data-action="save-vision"]');
  await click('[data-link-to="/student/accessibility"]');
  await expectPath("/student/accessibility");
  return "Vision controls, save placeholder, and back link work.";
});

await assertStep("Hearing Support", async () => {
  await navigate("/student/accessibility/hearing");
  await click('[data-toggle="captions"]');
  await click('[data-action="sign-placeholder"]');
  await expectText("Accurate sign-language content");
  await expectNoOverflow();
  return "Hearing toggles and sign-language placeholder work.";
});

await assertStep("Speech Support", async () => {
  await navigate("/student/accessibility/speech");
  await click('[data-action="speech-to-text"]');
  await click('[data-action="voice-recognition"]');
  await click('[data-action="text-communication"]');
  await expectNoOverflow();
  return "Speech demo placeholders work.";
});

await assertStep("Staff dashboard", async () => {
  await navigate("/login");
  await click('[data-role="staff"]');
  await expectPath("/staff");
  await expectText("Staff Dashboard");
  await expectText("Total Students");
  await click('[data-link-to="/staff/students"]');
  await expectPath("/staff/students");
  await expectText("Arjun");
  await click('[data-link-to="/staff/students/arjun"]');
  await expectPath("/staff/students/arjun");
  await expectText("Student Profile");
  await click('[data-link-to="/staff/students/arjun/report"]');
  await expectPath("/staff/students/arjun/report");
  await expectText("Print Report");
  return "Staff dashboard, student list, profile and report work.";
});

await assertStep("Parent/Caregiver dashboard", async () => {
  await navigate("/login");
  await click('[data-role="caregiver"]');
  await expectPath("/parent");
  await expectText("Parent / Caregiver Dashboard");
  await click('[href="/parent/child"]');
  await expectPath("/parent/child");
  await expectText("Child Profile");
  await navigate("/parent/reminders/monday");
  await click('[data-link-to="/parent/reminders/add?day=monday"]');
  await evaluate("document.querySelector('input[name=\"title\"]').value = 'Parent Home Reading'");
  await evaluate("document.querySelector('input[name=\"time\"]').value = '18:30'");
  await evaluate("document.querySelector('[data-reminder-form]').requestSubmit()");
  await wait(350);
  await expectPath("/parent/reminders/monday");
  await expectText("Parent Home Reading");
  await evaluate(`(() => { const saved = JSON.parse(localStorage.getItem('kalvi-kal-state-v1')); saved.role = 'student'; localStorage.setItem('kalvi-kal-state-v1', JSON.stringify(saved)); })()`);
  await navigate("/student/reminders/monday");
  await expectText("Parent Home Reading");
  return "Caregiver dashboard, child profile and shared reminders work.";
});

await assertStep("Staff parent messages", async () => {
  await navigate("/login");
  await click('[data-role="staff"]');
  await navigate("/messages");
  await evaluate("document.querySelector('textarea[name=\"text\"]').value = 'Please encourage today\\'s routine.'");
  await evaluate("document.querySelector('[data-message-form]').requestSubmit()");
  await wait(350);
  await expectText("Please encourage today's routine.");
  await navigate("/login");
  await click('[data-role="caregiver"]');
  await navigate("/messages");
  await expectText("Unread");
  await expectText("Please encourage today's routine.");
  await evaluate("document.querySelector('textarea[name=\"text\"]').value = 'We completed today\\'s home routine.'");
  await evaluate("document.querySelector('[data-message-form]').requestSubmit()");
  await wait(350);
  await navigate("/login");
  await click('[data-role="staff"]');
  await navigate("/messages");
  await expectText("We completed today's home routine.");
  return "Staff to caregiver and caregiver to staff messages persist with unread state.";
});

await assertStep("Admin dashboard", async () => {
  await navigate("/login");
  await click('[data-role="admin"]');
  await expectPath("/admin");
  await expectText("Admin");
  return "Admin role routes.";
});

await assertStep("English/Tamil switching", async () => {
  await evaluate(`(() => { const saved = JSON.parse(localStorage.getItem('kalvi-kal-state-v1') || '{}'); saved.role = 'student'; localStorage.setItem('kalvi-kal-state-v1', JSON.stringify(saved)); })()`);
  await navigate("/student/settings");
  await click('[data-setting="language"][data-value="ta"]');
  await expectText("அமைப்புகள்");
  await navigate("/student/calendar/january");
  await expectText("ஜனவரி");
  await cdp.send("Page.reload");
  await wait(350);
  await expectText("ஜனவரி");
  const locale = await evaluate("JSON.parse(localStorage.getItem('kalvi-kal-state-v1')).preferences.language");
  if (locale !== "ta") throw new Error(`Language did not persist: ${locale}`);
  return "Tamil labels render and persist after reload.";
});

await assertStep("Back navigation", async () => {
  await navigate("/student/accessibility/vision");
  await click(".back-button");
  await expectPath("/student/accessibility");
  await cdp.send("Page.navigate", { url: `${appUrl}/student/profile` });
  await wait(250);
  await cdp.send("Page.navigate", { url: `${appUrl}/student/settings` });
  await wait(250);
  await cdp.send("Page.navigate", { url: `${appUrl}/student/profile` });
  await wait(250);
  return "Visible back controls work on focused pages.";
});

await assertStep("Responsive layout", async () => {
  try {
    await evaluate(`(() => { const saved = JSON.parse(localStorage.getItem('kalvi-kal-state-v1') || '{}'); saved.role = null; localStorage.setItem('kalvi-kal-state-v1', JSON.stringify(saved)); })()`);
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    for (const [path] of routeExpectations) {
      await navigate(path);
      await expectNoOverflow();
    }
  } finally {
    await setDesktopViewport();
  }
  return "Mobile width has no horizontal overflow or clipped controls.";
});

await assertStep("Keyboard focus", async () => {
  await navigate("/");
  await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  const focus = await evaluate(`
    (() => {
      const el = document.activeElement;
      const style = getComputedStyle(el);
      return { tag: el.tagName, text: el.innerText || el.getAttribute('aria-label') || '', outline: style.outlineStyle, width: style.outlineWidth };
    })()
  `);
  if (focus.tag === "BODY" || focus.outline === "none" || focus.width === "0px") {
    throw new Error(`Focus state was not visible: ${JSON.stringify(focus)}`);
  }
  return "Tab focus lands on a visible focused element.";
});

await assertStep("Buttons and links", async () => {
  await evaluate(`
    (() => {
      const key = 'kalvi-kal-state-v1';
      const saved = JSON.parse(localStorage.getItem(key) || '{}');
      saved.role = null;
      saved.preferences = { ...(saved.preferences || {}), language: 'en' };
      localStorage.setItem(key, JSON.stringify(saved));
    })()
  `);
  await cdp.send("Page.reload");
  await wait(350);
  for (const [path, text] of routeExpectations) {
    await navigate(path);
    await expectText(text);
  }
  return "All registered routes render expected content.";
});

await assertStep("localStorage persistence", async () => {
  await navigate("/student/settings");
  await click('[data-setting="language"][data-value="en"]');
  await click('[data-setting="textSize"][data-value="large"]');
  await click('[data-setting="contrast"][data-value="high"]');
  await cdp.send("Page.reload");
  await wait(350);
  const persisted = await evaluate("JSON.parse(localStorage.getItem('kalvi-kal-state-v1')).preferences");
  if (persisted.language !== "en" || persisted.textSize !== "large" || persisted.contrast !== "high") {
    throw new Error(`Unexpected persisted preferences: ${JSON.stringify(persisted)}`);
  }
  return "Preferences persist after reload.";
});

await assertStep("No console errors", async () => {
  const filtered = consoleProblems.filter(Boolean);
  if (filtered.length) throw new Error(filtered.join(" | "));
  return "No runtime console warnings or errors captured.";
});

await assertStep("No overlapping text", async () => {
  await navigate("/student/dashboard");
  await expectNoOverflow();
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await navigate("/student/settings");
  await expectNoOverflow();
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  return "No clipped text or horizontal overflow detected in sampled dense views.";
});

console.log(JSON.stringify(results, null, 2));

cdp.close();
if (browser) {
  browser.kill();
  await rm(userDataDir, { recursive: true, force: true });
}

if (results.some((result) => result.status === "FAIL")) {
  process.exitCode = 1;
}
