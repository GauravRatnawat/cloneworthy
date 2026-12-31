// Quick check for the Learn AI hub. Twelve questions, one per lesson.
// All text goes in through el() and textContent, never as HTML.
import { el } from "../tools.mjs";

export const QUESTIONS = [
  {
    lesson: "examples",
    q: "Which photos should you use to test the model?",
    options: ["Photos kept out of training", "Only photos it saw during training", "Only photos it already guessed correctly"],
    answer: 0,
  },
  {
    lesson: "embeddings",
    q: "Why do king and queen sit close?",
    options: ["They are the same word", "Writers use them in similar sentences", "They start with the same letter"],
    answer: 1,
  },
  {
    lesson: "layers",
    q: "What do the dots in layers do?",
    options: ["Think like a brain", "Pass numbers on and add them up", "Store photos"],
    answer: 1,
  },
  {
    lesson: "training",
    q: "Training moves the ball...",
    options: ["Uphill to bigger mistakes", "Downhill toward smaller mistakes", "In a circle forever"],
    answer: 1,
  },
  {
    lesson: "tokens",
    q: "One token is always...",
    options: ["One whole word", "A chunk: whole word, part word, or punctuation", "One letter only"],
    answer: 1,
  },
  {
    lesson: "prediction",
    q: "How does the app write the next chunk?",
    options: ["It looks up the one right word", "It scores the choices and picks by score", "It copies the last answer"],
    answer: 1,
  },
  {
    lesson: "bias",
    q: "More data with many wrong answers teaches...",
    options: ["The right pattern faster", "A wrong pattern confidently", "Nothing at all"],
    answer: 1,
  },
  {
    lesson: "attention",
    q: "In our sentence, why does “it” link back to “animal”?",
    options: ["“It” stands for the animal in that sentence", "“Street” is nearer", "“Animal” has a capital letter"],
    answer: 0,
  },
  {
    lesson: "transformer",
    q: "A transformer is...",
    options: ["One giant layer", "Many layers stacked", "No layers at all"],
    answer: 1,
  },
  {
    lesson: "hallucination",
    q: "An answer cites a source. What should you do?",
    options: ["Trust the claim if it sounds sure", "Check only the source title", "Open the source and check whether it supports the claim"],
    answer: 2,
  },
  {
    lesson: "rag",
    q: "With RAG, when does the app get your documents?",
    options: ["At training time months ago", "At chat time, before the answer", "Never, apps cannot read files"],
    answer: 1,
  },
  {
    lesson: "agents",
    q: "An agent loop is...",
    options: ["Think once, answer", "Think, use tool, see result, think again", "Guess until tired"],
    answer: 1,
  },
];

function findBox() {
  const box = document.getElementById("quiz-box");
  if (box) return box;
  const quiz = document.getElementById("quiz");
  if (!quiz) return null;
  if (quiz.tagName === "DIV") return quiz;
  return quiz.querySelector("div") || quiz;
}

function buildQuiz(box) {
  const feedbacks = [];
  const fieldsets = QUESTIONS.map((item, qi) => {
    const legend = el("legend", {}, item.q);
    const optionRows = item.options.map((text, oi) => {
      const input = el("input", {
        type: "radio",
        name: "quiz-q" + qi,
        value: String(oi),
        id: "quiz-q" + qi + "-o" + oi,
      });
      return el("label", { class: "quiz-option" }, input, el("span", {}, text));
    });
    const feedback = el("p", { class: "feedback" }, "");
    feedbacks.push(feedback);
    return el("fieldset", {}, legend, ...optionRows, feedback);
  });

  const result = el("p", { class: "quiz-result", "aria-live": "polite" }, "");
  const checkButton = el("button", { type: "submit" }, "Check answers");
  const resetButton = el("button", { type: "button", class: "plain" }, "Reset");

  const form = el(
    "form",
    { class: "quiz-form" },
    ...fieldsets,
    el("div", { class: "quiz-actions" }, checkButton, resetButton),
    result
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let score = 0;
    QUESTIONS.forEach((item, qi) => {
      const picked = form.querySelector("input[name=\"quiz-q" + qi + "\"]:checked");
      const feedback = feedbacks[qi];
      if (picked && Number(picked.value) === item.answer) {
        score += 1;
        feedback.textContent = "Correct.";
        feedback.className = "feedback right";
      } else if (picked) {
        feedback.textContent = "Incorrect. Try another choice.";
        feedback.className = "feedback wrong";
      } else {
        feedback.textContent = "Incorrect. No choice picked yet.";
        feedback.className = "feedback wrong";
      }
    });
    if (score === QUESTIONS.length) {
      result.textContent = "Score " + score + " of " + QUESTIONS.length + ". All right. You know these words.";
    } else {
      result.textContent =
        "Score " + score + " of " + QUESTIONS.length + ". Change a choice and check again. No marks lost.";
    }
  });

  resetButton.addEventListener("click", () => {
    form.reset();
    for (const feedback of feedbacks) {
      feedback.textContent = "";
      feedback.className = "feedback";
    }
    result.textContent = "";
  });

  box.replaceChildren(form);
}

if (typeof document !== "undefined") {
  const box = findBox();
  if (box) buildQuiz(box);
}
