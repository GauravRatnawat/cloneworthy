// Learn AI page. Builds one lesson at a time from curriculum.mjs.
// All text goes in through el() and textContent, never as HTML.
import { el } from "../tools.mjs";
import { Scene3D } from "./viz3d.mjs";
import { LESSONS, buildScene } from "./curriculum.mjs";

const DONE_KEY = "cloneworthy-learn-ai-done";
// Episode numbers. Training is lesson 4 but episode 3.
const EPISODE_BY_LESSON = { examples: 1, embeddings: 2, layers: 4, training: 3, tokens: 5, prediction: 6, bias: 7, attention: 8, transformer: 9, hallucination: 10, rag: 11, agents: 12 };
const HOSTS = ["dev", "ada", "pip"];
const SENTENCE_NAMES = ["", "Short", "Medium", "Long"];

const mainEl = document.getElementById("app");

function loadDone() {
  try {
    const raw = window.localStorage.getItem(DONE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return new Set();
    const valid = new Set(LESSONS.map((lesson) => lesson.id));
    return new Set(parsed.filter((id) => valid.has(id)));
  } catch {
    return new Set();
  }
}

function saveDone(done) {
  try {
    window.localStorage.setItem(DONE_KEY, JSON.stringify([...done]));
  } catch {
    // Storage can be off in private windows. Progress just will not save.
  }
}

const doneSet = loadDone();
const paramsByLesson = new Map();

function paramsFor(lesson) {
  if (!paramsByLesson.has(lesson.id)) {
    const params = {};
    for (const slider of lesson.sliders) params[slider.id] = slider.value;
    paramsByLesson.set(lesson.id, params);
  }
  return paramsByLesson.get(lesson.id);
}

function formatValue(slider, value) {
  if (slider.id === "sentence") {
    const name = SENTENCE_NAMES[Math.round(value)] || "";
    return value + ": " + name;
  }
  const stepText = String(slider.step);
  const decimals = stepText.includes(".") ? stepText.split(".")[1].length : 0;
  const numberText = Number(value).toFixed(decimals);
  if (!slider.unit) return numberText;
  if (slider.unit === "x") return numberText + "x";
  return numberText + " " + slider.unit;
}

function setHost(lesson) {
  const host = document.querySelector(".host");
  if (!host) return;
  const name = HOSTS[(lesson.num - 1) % HOSTS.length];
  host.setAttribute("src", "../hosts/" + name + "-wait.webp");
  host.classList.remove("turn");
  void host.offsetWidth;
  host.classList.add("turn");
}

let current = LESSONS[0];
let scene = null;
let refs = null;

function applySceneData(data) {
  if (!scene) return;
  scene.setPoints(data.points);
  scene.setSegments(data.segments);
  scene.render();
}

function refreshScene() {
  const lesson = current;
  const data = buildScene(lesson.id, paramsFor(lesson));
  applySceneData(data);
  if (!refs) return data;
  refs.caption.textContent = data.caption;
  refs.canvas.setAttribute(
    "aria-label",
    lesson.title + ". " + data.caption + " Drag or use arrow keys to rotate. Plus and minus keys zoom."
  );
  refs.facts.replaceChildren(...data.facts.map((fact) => el("li", {}, fact)));

  refs.probs.replaceChildren();
  if (Array.isArray(data.probs) && data.probs.length) {
    const rows = data.probs.map((entry) => {
      const fill = el("div", { class: "prob-fill", "aria-hidden": "true" });
      fill.style.width = Math.round(clamp01(entry.prob) * 100) + "%";
      const track = el("div", { class: "prob-bar", "aria-hidden": "true" }, fill);
      return el(
        "div",
        { class: "prob-row" },
        el("span", { class: "prob-name" }, entry.label),
        track,
        el("span", { class: "prob-value" }, Math.round(entry.prob * 100) + "%")
      );
    });
    refs.probs.append(el("h3", {}, "Chances for the next token"), ...rows);
  }

  refs.tokens.replaceChildren();
  if (Array.isArray(data.tokens) && data.tokens.length) {
    const chips = data.tokens.map((token) => el("li", {}, token));
    refs.tokens.append(el("h3", {}, "Tokens in this sentence"), el("ul", { class: "token-chips" }, ...chips));
  }

  for (const slider of lesson.sliders) {
    const out = refs.outputs.get(slider.id);
    if (out) out.textContent = formatValue(slider, paramsFor(lesson)[slider.id]);
  }
  return data;
}

function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

function progressText() {
  return doneSet.size + " of " + LESSONS.length + " lessons done";
}

function selectLesson(lessonId) {
  const lesson = LESSONS.find((entry) => entry.id === lessonId) || LESSONS[0];
  current = lesson;
  if (scene) {
    scene.stop();
    scene = null;
  }
  const params = paramsFor(lesson);

  const doneTagById = new Map();
  const pillButtons = LESSONS.map((entry) => {
    const tag = el("span", { class: "done-tag" }, doneSet.has(entry.id) ? " ✓" : "");
    doneTagById.set(entry.id, tag);
    const attrs = { type: "button", class: "lesson-pill plain" };
    if (entry.id === lesson.id) attrs["aria-current"] = "page";
    const button = el("button", attrs, entry.num + ". " + entry.title + " ", tag);
    button.addEventListener("click", () => selectLesson(entry.id));
    return button;
  });
  const lessonNav = el("nav", { class: "lesson-nav", "aria-label": "Lessons" }, ...pillButtons);
  const progressEl = el("p", { class: "progress-note" }, progressText());

  const canvas = el("canvas", {
    width: "780",
    height: "520",
    tabindex: "0",
    role: "img",
    "aria-label": lesson.title + ". Drag or use arrow keys to rotate.",
  });
  const captionEl = el("p", { class: "canvas-caption" }, "");
  const factsEl = el("ul", { class: "facts-list" });
  const probsEl = el("div", { class: "probs" });
  const tokensEl = el("div", { class: "tokens-box" });
  const outputs = new Map();

  const sliderRows = lesson.sliders.map((slider) => {
    const input = el("input", {
      type: "range",
      id: "slider-" + slider.id,
      min: String(slider.min),
      max: String(slider.max),
      step: String(slider.step),
      value: String(params[slider.id]),
    });
    const output = el("output", { for: "slider-" + slider.id }, formatValue(slider, params[slider.id]));
    outputs.set(slider.id, output);
    input.addEventListener("input", () => {
      params[slider.id] = Number(input.value);
      refreshScene();
    });
    return el(
      "div",
      { class: "slider-row" },
      el("label", { for: "slider-" + slider.id }, slider.label),
      input,
      output,
      el("p", { class: "slider-help" }, slider.help)
    );
  });

  const wordsList = el(
    "dl",
    { class: "words-list" },
    ...lesson.words.flatMap((word) => [el("dt", {}, word.term), el("dd", {}, word.plain)])
  );

  const isDone = doneSet.has(lesson.id);
  const doneButton = el(
    "button",
    { type: "button", class: "plain", "aria-pressed": String(isDone) },
    isDone ? "Done ✓" : "Mark this lesson done"
  );
  doneButton.addEventListener("click", () => {
    if (doneSet.has(lesson.id)) doneSet.delete(lesson.id);
    else doneSet.add(lesson.id);
    saveDone(doneSet);
    const nowDone = doneSet.has(lesson.id);
    doneButton.setAttribute("aria-pressed", String(nowDone));
    doneButton.textContent = nowDone ? "Done ✓" : "Mark this lesson done";
    progressEl.textContent = progressText();
    const tag = doneTagById.get(lesson.id);
    if (tag) tag.textContent = nowDone ? " ✓" : "";
  });

  const prevButton = el("button", { type: "button", class: "plain" }, "Previous lesson");
  if (lesson.num <= 1) prevButton.setAttribute("disabled", "");
  prevButton.addEventListener("click", () => {
    const prev = LESSONS.find((entry) => entry.num === lesson.num - 1);
    if (prev) selectLesson(prev.id);
  });

  const nextButton = el("button", { type: "button" }, "Next lesson");
  if (lesson.num >= LESSONS.length) nextButton.setAttribute("disabled", "");
  nextButton.addEventListener("click", () => {
    const next = LESSONS.find((entry) => entry.num === lesson.num + 1);
    if (next) selectLesson(next.id);
  });

  // Episode link sits right after the remember line.
  const episodeNum = EPISODE_BY_LESSON[lesson.id];
  const episodeEl = episodeNum
    ? el("p", { class: "episode-link" }, el("a", { href: "../../videos/#ep" + episodeNum }, "Watch episode " + episodeNum))
    : el("p", { class: "hint" }, "Episode coming after this lesson is solid.");

  const section = el(
    "section",
    {},
    el("h2", {}, lesson.num + ". " + lesson.title),
    el("p", { class: "big-idea" }, lesson.bigIdea),
    el("h3", {}, "Why it matters"),
    el("p", { class: "lesson-why" }, lesson.why),
    el("div", { class: "canvas-box" }, canvas),
    captionEl,
    el("p", { class: "hint" }, "Drag the picture to turn it. Click the picture first, then arrow keys turn it too."),
    ...sliderRows,
    el("h3", {}, "What am I seeing?"),
    factsEl,
    probsEl,
    tokensEl,
    el("h3", {}, "Words to know"),
    wordsList,
    el("div", { class: "myth-box" }, el("h3", {}, "Myth"), el("p", {}, lesson.myth)),
    el("p", { class: "remember" }, lesson.remember),
    episodeEl,
    el(
      "div",
      { class: "lesson-controls" },
      prevButton,
      doneButton,
      nextButton,
      el("span", { class: "controls-note" }, "Progress saves on this device only.")
    )
  );

  refs = { canvas, caption: captionEl, facts: factsEl, probs: probsEl, tokens: tokensEl, outputs };
  mainEl.replaceChildren(lessonNav, progressEl, section);

  scene = new Scene3D(canvas, { ground: false, showLabels: true });
  refreshScene();
  scene.start();
  setHost(lesson);

  try {
    window.history.replaceState(null, "", "?lesson=" + lesson.id);
  } catch {
    // History can be blocked when the page opens from a file. The lesson still shows.
  }
}

const startId = new URLSearchParams(window.location.search).get("lesson");
selectLesson(startId && LESSONS.some((lesson) => lesson.id === startId) ? startId : LESSONS[0].id);
