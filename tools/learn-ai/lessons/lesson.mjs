// One lesson page player. Builds sliders, facts and the 3D picture for the
// lesson named by main[data-lesson]. All text goes in through el() and
// textContent, never as HTML.
import { el } from "../../tools.mjs";
import { Scene3D } from "../viz3d.mjs";
import { LESSONS, buildScene } from "../curriculum.mjs";

const DONE_KEY = "cloneworthy-learn-ai-done";
const SENTENCE_NAMES = ["", "Short", "Medium", "Long"];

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

function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

function init() {
  const mainEl = document.querySelector("[data-lesson]");
  if (!mainEl) return;
  const lessonId = mainEl.getAttribute("data-lesson");
  const lesson = LESSONS.find((entry) => entry.id === lessonId);
  if (!lesson) return;

  const canvas = document.getElementById("viz");
  const slidersEl = document.getElementById("sliders");
  const factsEl = document.getElementById("facts");
  const captionEl = document.getElementById("caption");
  const doneButton = document.getElementById("done-toggle");
  const probsEl = document.getElementById("probs");
  const tokensEl = document.getElementById("tokens");
  if (!canvas || !slidersEl || !factsEl || !captionEl) return;

  const params = {};
  for (const slider of lesson.sliders) params[slider.id] = slider.value;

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
      el("p", { class: "slider-help" }, slider.help || "")
    );
  });
  slidersEl.replaceChildren(...sliderRows);

  const doneSet = loadDone();
  function syncDoneButton() {
    if (!doneButton) return;
    const isDone = doneSet.has(lesson.id);
    doneButton.setAttribute("type", "button");
    doneButton.setAttribute("aria-pressed", String(isDone));
    doneButton.textContent = isDone ? "Done ✓" : "Mark this lesson done";
  }
  if (doneButton) {
    doneButton.addEventListener("click", () => {
      if (doneSet.has(lesson.id)) doneSet.delete(lesson.id);
      else doneSet.add(lesson.id);
      saveDone(doneSet);
      syncDoneButton();
    });
    syncDoneButton();
  }

  const scene = new Scene3D(canvas, { ground: false, showLabels: true });

  function refreshScene() {
    const data = buildScene(lesson.id, params);
    scene.setPoints(data.points);
    scene.setSegments(data.segments);
    scene.render();
    captionEl.textContent = data.caption;
    canvas.setAttribute(
      "aria-label",
      lesson.title + ". " + data.caption + " Drag or use arrow keys to rotate. Plus and minus keys zoom."
    );
    factsEl.replaceChildren(...data.facts.map((fact) => el("li", {}, fact)));

    if (probsEl) {
      probsEl.replaceChildren();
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
        probsEl.append(el("h3", {}, "Chances for the next token"), ...rows);
      }
    }

    if (tokensEl) {
      tokensEl.replaceChildren();
      if (Array.isArray(data.tokens) && data.tokens.length) {
        const chips = data.tokens.map((token) => el("li", {}, token));
        tokensEl.append(el("h3", {}, "Tokens in this sentence"), el("ul", { class: "token-chips" }, ...chips));
      }
    }

    for (const slider of lesson.sliders) {
      const out = outputs.get(slider.id);
      if (out) out.textContent = formatValue(slider, params[slider.id]);
    }
    return data;
  }

  refreshScene();
  scene.start();
}

init();
