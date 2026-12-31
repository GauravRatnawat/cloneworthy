// Lesson words and 3D scene data. Pure data, no DOM.
// buildScene(lessonId, params) recomputes a scene from slider values.
// It is deterministic: same lesson and same params give the same scene.

const STREET_SENTENCE = {
  text: "The animal did not cross the street because it was tired.",
  tokens: ["The", " animal", " did", " not", " cross", " the", " street", " because", " it", " was", " tired", "."],
};

export const LESSONS = [
  {
    id: "examples",
    num: 1,
    title: "A machine that learns from examples",
    bigIdea: "AI finds patterns in examples, like learning cats from photos.",
    why: "The model learns from labelled photos. Check what it learned by comparing its guesses with the labels on photos it never trained on.",
    myth: "The app already knows what a cat is. It does not. It only knows the examples people showed it.",
    remember: "Train on one set of photos. Test on new ones.",
    words: [
      { term: "pattern", plain: "a repeat shape in the data, like colour and ear shape in cat photos" },
      { term: "example", plain: "one photo plus its label, such as this photo is a cat" },
      { term: "model", plain: "the trained system that makes guesses from patterns" },
    ],
    scene: { kind: "points" },
    sliders: [
      { id: "examplesCount", label: "How many examples", min: 20, max: 200, step: 10, value: 80, unit: "photos", help: "More examples usually make the two groups clearer." },
    ],
  },
  {
    id: "embeddings",
    num: 2,
    title: "Words become numbers",
    bigIdea: "Words become numbers, and words with close meanings get close numbers.",
    why: "A computer cannot read a word the way you do. It turns each word into numbers, so words that mean similar things end up near each other.",
    myth: "The numbers capture every meaning of a word. They do not. They capture how the word was used in the training text.",
    remember: "Similar words sit near each other in number space.",
    words: [
      { term: "embedding", plain: "the set of numbers that stands for one word" },
      { term: "space", plain: "the map where every word sits at its numbers" },
      { term: "similar", plain: "used in similar ways in text, so placed close together" },
    ],
    scene: { kind: "words" },
    sliders: [
      { id: "stretch", label: "Stretch space", min: 0.5, max: 2, step: 0.1, value: 1, unit: "x", help: "Stretching moves every word away from the centre. Neighbours stay neighbours." },
    ],
  },
  {
    id: "layers",
    num: 3,
    title: "A brain made of layers",
    bigIdea: "Many simple dots in layers pass a signal on, and the last layer guesses.",
    why: "One dot can only do a tiny job. Stack dots in layers and each layer builds on the last one, so the guess at the end can be much smarter.",
    myth: "The dots think like a human brain. They do not. They only pass numbers on and add them up.",
    remember: "Each layer passes a better signal to the next layer.",
    words: [
      { term: "layer", plain: "one row of dots at the same stage of the work" },
      { term: "node", plain: "one dot that receives numbers and passes a signal on" },
      { term: "signal", plain: "the number a node sends to the next layer" },
    ],
    scene: { kind: "layers" },
    sliders: [
      { id: "signal", label: "Signal strength", min: 0, max: 1, step: 0.05, value: 0.6, unit: "", help: "Weak signals fade before the last layer. Strong signals light every layer." },
    ],
  },
  {
    id: "training",
    num: 4,
    title: "Training means getting less wrong",
    bigIdea: "Training rolls a ball downhill, so mistakes get smaller step by step.",
    why: "Every guess has a mistake score. Training nudges the guess downhill, step by step, until the score stops going down.",
    myth: "Training runs once and then the app is perfect. Training runs in many rounds, and the score rarely reaches zero.",
    remember: "Training means getting less wrong, step by step.",
    words: [
      { term: "training", plain: "rounds of practice where the app fixes its guesses" },
      { term: "learning rate", plain: "how big each downhill step is" },
      { term: "loss", plain: "a score for how wrong a guess is. Lower is better" },
    ],
    scene: { kind: "bowl" },
    sliders: [
      { id: "learningRate", label: "Learning rate", min: 0.05, max: 0.9, step: 0.05, value: 0.3, unit: "", help: "Small steps crawl downhill. Big steps arrive fast here. In real apps big steps can bounce past the bottom." },
    ],
  },
  {
    id: "tokens",
    num: 5,
    title: "AI reads in chunks called tokens",
    bigIdea: "AI reads text in chunks called tokens, not word by word.",
    why: "Long words would need endless word lists. Chunks work for any word, rare words included, because rare words split into familiar chunks.",
    myth: "One token always equals one word. A token can be a whole word, part of a word, or just punctuation.",
    remember: "Tokens are the bites the app takes out of your text.",
    words: [
      { term: "token", plain: "one chunk of text, word, part word, or punctuation" },
      { term: "chunk", plain: "the bite sized piece the app reads at one time" },
      { term: "vocabulary", plain: "the full list of tokens the app knows" },
    ],
    scene: { kind: "tokens" },
    sliders: [
      { id: "sentence", label: "Text length", min: 1, max: 3, step: 1, value: 1, unit: "", help: "Pick a short, medium, or long sentence and watch the token count grow." },
    ],
  },
  {
    id: "prediction",
    num: 6,
    title: "It guesses the next token",
    bigIdea: "It guesses the next token, then guesses again from the new text.",
    why: "Writing is guessing one chunk at a time. After each guess the app reads its own guess as part of the text and guesses the next chunk.",
    myth: "The app looks up the one right next word. It scores every choice it knows and picks by those scores, so the same prompt can get different answers.",
    remember: "Every answer is a chain of token guesses.",
    words: [
      { term: "probability", plain: "how likely a choice is, from 0 to 100 percent" },
      { term: "temperature", plain: "a knob that flattens or sharpens those chances" },
      { term: "next token", plain: "the chunk the app guesses after the text so far" },
    ],
    scene: {
      kind: "predict",
      prompt: "The pet that purrs is",
      candidates: [
        { word: "cat", logit: 3.2 },
        { word: "the", logit: 2.1 },
        { word: "a", logit: 1.7 },
        { word: "dog", logit: 0.6 },
        { word: "bird", logit: -0.2 },
        { word: "elephant", logit: -1.1 },
      ],
    },
    sliders: [
      { id: "temperature", label: "Temperature", min: 0.2, max: 2, step: 0.1, value: 1, unit: "", help: "Low temperature backs the favourite hard. High temperature flattens the chances, so odd guesses appear." },
    ],
  },
  {
    id: "bias",
    num: 7,
    title: "When examples tell lies",
    bigIdea: "Bad examples teach wrong patterns, even from lots of data.",
    why: "The app trusts the examples people hand over. If many answers are wrong, the app learns the wrong rule with confidence.",
    myth: "More examples always fix the problem. They do not help if many examples carry wrong answers.",
    remember: "Wrong answers in the examples teach a wrong pattern.",
    words: [
      { term: "wrong label", plain: "a photo given the wrong name, called a wrong label" },
      { term: "bias", plain: "a steady tilt toward the wrong answer, called bias" },
      { term: "pattern", plain: "a repeat shape the app trusts, called a pattern" },
    ],
    scene: { kind: "bias" },
    sliders: [
      { id: "wrongShare", label: "Photos with wrong answers", min: 0, max: 50, step: 5, value: 20, unit: "%", help: "Share of photos with wrong answers" },
    ],
  },
  {
    id: "attention",
    num: 8,
    title: "Attention: looking back at the sentence",
    bigIdea: "Each token looks back at earlier tokens to decide what matters.",
    why: "A later token often depends on an earlier one. Looking back helps the app decide what the later token means.",
    myth: "Attention is not human concentration. It is only links between tokens.",
    remember: "Later words make sense by looking back at earlier words.",
    words: [
      { term: "attention", plain: "links back to earlier tokens that guide a guess, called attention" },
      { term: "link", plain: "a line joining two tokens, called a link" },
      { term: "look back", plain: "a later token checking earlier tokens, called looking back" },
    ],
    scene: {
      kind: "attention",
      sentence: STREET_SENTENCE.text,
      tokens: STREET_SENTENCE.tokens.map((token) => token.trim()),
    },
    sliders: [
      { id: "topLinks", label: "Look back links shown", min: 1, max: 4, step: 1, value: 2, unit: "", help: "How many look back links to draw" },
    ],
  },
  {
    id: "transformer",
    num: 9,
    title: "Transformer: many layers stacked",
    bigIdea: "A transformer stacks layers that update the numbers representing each token.",
    why: "Each layer can use attention to bring in context from earlier tokens. The model uses the final numbers to score what might come next.",
    myth: "A transformer is not one giant layer. It is many small layers stacked in a row.",
    remember: "Stack layers to mix context, then score the next token.",
    words: [
      { term: "transformer", plain: "many layers stacked one after another, called a transformer" },
      { term: "stack", plain: "layers placed in a row, called a stack" },
      { term: "signal", plain: "numbers passed from one layer to the next, called a signal" },
    ],
    scene: { kind: "transformer" },
    sliders: [
      { id: "layers", label: "Layers stacked", min: 2, max: 12, step: 1, value: 6, unit: "", help: "More layers means more steps before the final guess." },
    ],
  },
  {
    id: "hallucination",
    num: 10,
    title: "Hallucination: when guessing sounds sure",
    bigIdea: "With no solid example behind it, the app can invent an answer and sound sure.",
    why: "A chat model can generate a plausible answer even when it has no reliable facts for the question.",
    myth: "If the app sounds sure, the answer must be true. Sure sounding words can still be a made up guess.",
    remember: "Ask for the source, open it, and check the exact claim.",
    words: [
      { term: "hallucination", plain: "a made up answer said with confidence, called a hallucination" },
      { term: "fact", plain: "a thing known to be true, called a fact" },
      { term: "invented answer", plain: "an answer made up on the spot, called an invented answer" },
    ],
    scene: {
      kind: "hallucination",
      prompt: "What colour is the mayor's cat?",
      candidates: [
        { word: "ginger", percent: 45 },
        { word: "grey", percent: 30 },
        { word: "black", percent: 15 },
        { word: "no one knows", percent: 10 },
      ],
    },
    sliders: [
      { id: "context", label: "Facts given in the prompt", min: 0, max: 100, step: 10, value: 0, unit: "%", help: "Share of real facts handed over first" },
    ],
  },
  {
    id: "rag",
    num: 11,
    title: "Documents first: chat with your own files",
    bigIdea: "Give the app your documents first, so answers come from your pages.",
    why: "Training cannot know your private pages. Handing pages over at chat time lets the app answer from your own text.",
    myth: "The app did not memorise your files during training. Your pages are handed over at chat time.",
    remember: "Hand over your pages first, then answers come from those pages.",
    words: [
      { term: "document", plain: "your own file made of text, called a document" },
      { term: "source", plain: "where an answer came from, called a source" },
      { term: "page", plain: "one sheet of your text inside a file, called a page" },
    ],
    scene: { kind: "rag" },
    sliders: [
      { id: "docs", label: "Documents handed over", min: 3, max: 20, step: 1, value: 8, unit: "", help: "How many of your pages the app gets first." },
    ],
  },
  {
    id: "agents",
    num: 12,
    title: "Agents: AI that uses tools step by step",
    bigIdea: "An agent thinks, uses a tool, sees the result, then thinks again.",
    why: "Some jobs need more than one guess. The app can check each tool result before choosing the next step.",
    myth: "An agent does not know the whole job ahead of time. It acts, checks the result, then chooses again.",
    remember: "Think, use a tool, check the result, then think again.",
    words: [
      { term: "agent", plain: "an app that acts step by step, called an agent" },
      { term: "tool", plain: "something the app can use to do a job, called a tool" },
      { term: "loop", plain: "think, act, check, then repeat, called a loop" },
    ],
    scene: { kind: "agents" },
    sliders: [
      { id: "rounds", label: "Loop rounds", min: 1, max: 6, step: 1, value: 2, unit: "", help: "How many think-tool cycles run" },
    ],
  },
];

// Seeded random numbers. Same seed always gives the same sequence.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Chances from scores. Higher temperature flattens the chances.
export function softmax(logits, temp) {
  const t = Math.max(0.05, temp === undefined ? 1 : temp);
  const top = Math.max(...logits);
  const weights = logits.map((value) => Math.exp((value - top) / t));
  const sum = weights.reduce((acc, value) => acc + value, 0) || 1;
  return weights.map((value) => value / sum);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function mixTowardGrey(hex, grey, amount) {
  const parse = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = parse(hex);
  const b = parse(grey);
  const mixed = a.map((value, i) => Math.round(value + (b[i] - value) * amount));
  return "#" + mixed.map((value) => value.toString(16).padStart(2, "0")).join("");
}

function defaultsFor(lesson) {
  const params = {};
  for (const slider of lesson.sliders) params[slider.id] = slider.value;
  return params;
}

function labelsOf(points) {
  return points.filter((p) => p.label).map((p) => String(p.label));
}

// Lesson 1: two clouds of example dots split by a flat wall.
function scenePoints(lesson, params) {
  const count = Math.round(clamp(Number(params.examplesCount) || 80, 20, 200));
  const cats = Math.ceil(count / 2);
  const dogs = count - cats;
  const rng = mulberry32(1234);
  const spread = () => (rng() + rng() + rng() - 1.5) * 0.85;
  const points = [];
  for (let i = 0; i < cats; i += 1) {
    points.push({ x: -1.15 + spread(), y: 0.25 + spread() * 0.8, z: -0.2 + spread(), color: "#d93b4b", r: 5 });
  }
  for (let i = 0; i < dogs; i += 1) {
    points.push({ x: 1.15 + spread(), y: -0.15 + spread() * 0.8, z: 0.25 + spread(), color: "#4a90d9", r: 5 });
  }
  const corners = [
    { x: 0, y: -1.4, z: -1.4 },
    { x: 0, y: -1.4, z: 1.4 },
    { x: 0, y: 1.4, z: 1.4 },
    { x: 0, y: 1.4, z: -1.4 },
  ];
  for (const corner of corners) points.push({ ...corner, color: "#f5f4f9", r: 2.5 });
  const segments = [
    { a: corners[0], b: corners[1], color: "#f5f4f9", width: 2 },
    { a: corners[1], b: corners[2], color: "#f5f4f9", width: 2 },
    { a: corners[2], b: corners[3], color: "#f5f4f9", width: 2 },
    { a: corners[3], b: corners[0], color: "#f5f4f9", width: 2 },
  ];
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "Each dot is one example. Red dots are cat photos, blue dots are dog photos. Drag to turn the groups around.",
    facts: [
      cats + " red dots are cat photos. " + dogs + " blue dots are dog photos.",
      "That is " + count + " examples in total.",
      "The white wall is a simple rule that keeps the two groups apart.",
      count >= 150 ? "With this many examples the two groups are easy to tell apart." : "Add more examples with the slider and watch the groups fill in.",
    ],
  };
}

// Lesson 2: labelled words placed near words used in similar ways.
function sceneWords(lesson, params) {
  const stretch = clamp(Number(params.stretch) || 1, 0.5, 2);
  const base = [
    { label: "king", x: -1.2, y: 1.0, z: 0.2, color: "#f2c94c" },
    { label: "queen", x: -0.92, y: 0.82, z: 0.68, color: "#f2c94c" },
    { label: "man", x: -1.18, y: 0.0, z: -0.32, color: "#3ddc84" },
    { label: "woman", x: -0.88, y: 0.18, z: 0.28, color: "#3ddc84" },
    { label: "apple", x: 1.28, y: 0.9, z: -0.2, color: "#d93b4b" },
    { label: "banana", x: 1.56, y: 0.66, z: 0.34, color: "#d93b4b" },
  ];
  const grow = 1.3 * Math.pow(stretch, 0.75);
  const points = base.map((p) => ({ x: p.x * grow, y: (p.y - 0.45) * grow, z: p.z * grow, color: p.color, r: 7, label: p.label }));
  const pairs = [[0, 1], [2, 3], [4, 5], [0, 2], [1, 3]];
  const segments = pairs.map(([i, j]) => ({ a: points[i], b: points[j], color: "#8f8aa8" }));
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "Each dot is a word turned into numbers. Words used in similar ways sit close together.",
    facts: [
      "king sits close to queen. man sits close to woman. apple sits close to banana.",
      "Stretch is " + stretch.toFixed(1) + "x. Every word moved away from the centre, but neighbours stayed neighbours.",
      "Lines join close pairs. Short lines mean very similar use.",
    ],
  };
}

// Lesson 3: columns of nodes. The signal lights them layer by layer.
function sceneLayers(lesson, params) {
  const signal = clamp(Number(params.signal) || 0, 0, 1);
  const layerX = [-1.9, -0.65, 0.65, 1.9];
  const counts = [3, 5, 5, 2];
  const colors = ["#3ddc84", "#f5f4f9", "#f5f4f9", "#f2c94c"];
  const points = [];
  const layerPoints = [];
  counts.forEach((count, layer) => {
    const row = [];
    const lit = clamp(signal * 1.35 - layer * 0.28, 0.12, 1);
    const color = mixTowardGrey(colors[layer], "#4a455e", 1 - lit);
    for (let i = 0; i < count; i += 1) {
      const y = count === 1 ? 0 : (i - (count - 1) / 2) * 0.55;
      const point = {
        x: layerX[layer],
        y,
        z: i % 2 === 0 ? 0.18 : -0.18,
        color,
        r: layer === 3 ? 9 : 6,
      };
      if (layer === 3) point.label = i === 0 ? "cat" : "dog";
      points.push(point);
      row.push(point);
    }
    layerPoints.push(row);
  });
  const segments = [];
  for (let layer = 0; layer < 3; layer += 1) {
    for (const a of layerPoints[layer]) {
      for (const b of layerPoints[layer + 1]) {
        segments.push({ a, b, color: "#8f8aa8" });
      }
    }
  }
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "Dots in columns are layers. Lines show where the signal travels next.",
    facts: [
      "Signal strength is " + Math.round(signal * 100) + " percent.",
      "The signal lights the first layer, then each next layer in turn.",
      "Weak signals fade out before the end. Strong signals reach the guess layer.",
      "The last layer holds the final guess: cat or dog.",
    ],
  };
}

// Lesson 4: a bowl surface. A ball rolls downhill by fixed steps.
function bowlY(x, z) {
  return 0.32 * (x * x + z * z) - 1.5;
}

function sceneBowl(lesson, params) {
  const rate = clamp(Number(params.learningRate) || 0.3, 0.05, 0.9);
  const steps = 10;
  const axis = [-1.7, -1.02, -0.34, 0.34, 1.02, 1.7];
  const points = [];
  const grid = [];
  for (let iz = 0; iz < axis.length; iz += 1) {
    grid.push([]);
    for (let ix = 0; ix < axis.length; ix += 1) {
      const x = axis[ix];
      const z = axis[iz];
      const point = { x, y: bowlY(x, z), z, color: "#8f8aa8", r: 3 };
      points.push(point);
      grid[iz].push(point);
    }
  }
  const segments = [];
  for (let iz = 0; iz < axis.length; iz += 1) {
    for (let ix = 0; ix < axis.length; ix += 1) {
      if (ix + 1 < axis.length) segments.push({ a: grid[iz][ix], b: grid[iz][ix + 1], color: "#5b566e" });
      if (iz + 1 < axis.length) segments.push({ a: grid[iz][ix], b: grid[iz + 1][ix], color: "#5b566e" });
    }
  }

  let x = -1.45;
  let z = -1.1;
  const start = { x, y: bowlY(x, z), z };
  const trail = [{ ...start }];
  for (let step = 0; step < steps; step += 1) {
    x -= rate * x;
    z -= rate * z;
    trail.push({ x, y: bowlY(x, z), z });
  }
  const end = trail[trail.length - 1];
  trail.forEach((pos, i) => {
    if (i === trail.length - 1) {
      points.push({ ...pos, color: "#f2c94c", r: 10, label: "ball" });
    } else if (i === 0) {
      points.push({ ...pos, color: "#f5f4f9", r: 6, label: "start" });
    } else {
      points.push({ ...pos, color: "#f2c94c", r: 4 });
    }
  });
  for (let i = 1; i < trail.length; i += 1) {
    segments.push({ a: trail[i - 1], b: trail[i], color: "#f2c94c", width: 2 });
  }
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "The bowl is the mistake score. The middle is the best score. The gold trail is the ball rolling downhill.",
    facts: [
      "Learning rate " + rate.toFixed(2) + ": the ball took " + steps + " steps.",
      "Height went from " + start.y.toFixed(2) + " to " + end.y.toFixed(2) + ". Lower is closer to the best point.",
      "The best point is the middle of the bowl.",
      rate >= 0.7 ? "Big steps got here fast in this bowl. In real apps big steps can jump past the bottom and bounce." : "Small steps crawl. Big steps move faster, up to a point.",
    ],
    ball: { steps, learningRate: rate, startY: start.y, endY: end.y, x: end.x, z: end.z },
  };
}

// Lesson 5: one sample sentence cut into tokens along a rising line.
const SENTENCES = [
  { text: "The cat sleeps.", tokens: ["The", " cat", " sleeps", "."] },
  STREET_SENTENCE,
  {
    text: "Tokenizing is how AI reads text one chunk at a time.",
    tokens: ["Token", "izing", " is", " how", " AI", " reads", " text", " one", " chunk", " at", " a", " time", "."],
  },
];

function sceneTokens(lesson, params) {
  const which = Math.round(clamp(Number(params.sentence) || 1, 1, 3));
  const sample = SENTENCES[which - 1];
  const colors = ["#3ddc84", "#f2c94c", "#4a90d9", "#f5f4f9"];
  const points = sample.tokens.map((token, i) => {
    const t = sample.tokens.length === 1 ? 0 : i / (sample.tokens.length - 1);
    return {
      x: -2 + 4 * t,
      y: -0.7 + 1.4 * t + (i % 2) * 0.12,
      z: 0.6 * Math.sin(i * 1.2),
      color: colors[i % colors.length],
      r: 6,
      label: token.trim(),
    };
  });
  const segments = [];
  for (let i = 1; i < points.length; i += 1) {
    segments.push({ a: points[i - 1], b: points[i], color: "#8f8aa8" });
  }
  const names = sample.tokens.map((token) => token.trim());
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "Each dot is one token, in reading order. The line climbs as the sentence goes on.",
    facts: [
      "Sentence: " + sample.text,
      sample.tokens.length + " tokens: " + names.join(" | "),
      "A token can be a whole word, part of a word, or punctuation.",
    ],
    tokens: names,
    sentenceText: sample.text,
  };
}

// Lesson 6: candidate next tokens sized by their chances.
function scenePredict(lesson, params) {
  const temp = clamp(Number(params.temperature) || 1, 0.2, 2);
  const candidates = lesson.scene.candidates || [];
  const raw = softmax(candidates.map((c) => c.logit), temp);
  const probs = candidates
    .map((c, i) => ({ label: c.word, prob: raw[i], logit: c.logit }))
    .sort((a, b) => b.prob - a.prob);
  const rng = mulberry32(77);
  const rankColors = ["#f2c94c", "#3ddc84", "#4a90d9", "#4a90d9", "#8f8aa8", "#8f8aa8"];
  const points = probs.map((entry, i) => {
    const angle = i * 2.1 + rng() * 0.4;
    const radius = Math.max(0.5, 2.6 - entry.prob * 1.8);
    return {
      x: Math.cos(angle) * radius,
      y: entry.prob * 2.2 - 0.8 + (rng() - 0.5) * 0.3,
      z: Math.sin(angle) * radius * 0.7,
      color: rankColors[i] || "#4a90d9",
      r: 6 + entry.prob * 20,
      label: entry.label,
    };
  });
  const tempFact =
    temp < 0.8
      ? "Low temperature makes the favourite much stronger."
      : temp > 1.3
        ? "High temperature flattens the choices, so surprises are more likely."
        : "Middle temperature keeps a clear favourite without locking it in.";
  return {
    points,
    segments: [],
    labels: labelsOf(points),
    caption: "Each dot is a possible next token. Bigger dot means higher chance. Drag to look around the cloud.",
    facts: [
      "Prompt: " + lesson.scene.prompt,
      ...probs.map((entry) => entry.label + ": " + Math.round(entry.prob * 100) + " percent"),
      "Temperature is " + temp.toFixed(1) + ". " + tempFact,
    ],
    probs,
    prompt: lesson.scene.prompt,
  };
}

// Lesson 7: two clouds. Some cats are marked as dogs, so wall lean into cat side.
function sceneBias(lesson, params) {
  const rawShare = Number(params.wrongShare);
  const wrongShare = clamp(Number.isFinite(rawShare) ? rawShare : 20, 0, 50);
  const total = 100;
  const cats = 50;
  const dogs = 50;
  const wrongTotal = Math.round((wrongShare / 100) * total);
  const rng = mulberry32(707);
  const spread = () => (rng() + rng() + rng() - 1.5) * 0.85;
  const catSpots = [];
  for (let i = 0; i < cats; i += 1) {
    const x = -1.15 + spread();
    const y = 0.25 + spread() * 0.8;
    const z = -0.2 + spread();
    catSpots.push({ x, y, z });
  }
  const points = [...catSpots]
    .sort((a, b) => b.z + b.x * 0.9 - (a.z + a.x * 0.9))
    .map((spot, i) => ({ ...spot, color: i < wrongTotal ? "#4a90d9" : "#d93b4b", r: 5 }));
  for (let i = 0; i < dogs; i += 1) {
    const x = 1.15 + spread();
    const y = -0.15 + spread() * 0.8;
    const z = 0.25 + spread();
    points.push({ x, y, z, color: "#4a90d9", r: 5 });
  }
  const front = -2.4 * clamp(wrongShare / 25, 0, 1);
  const back = -2.4 * clamp(wrongShare / 25 - 1, 0, 1);
  const corners = [
    { x: back, y: -1.4, z: -1.4 },
    { x: front, y: -1.4, z: 1.4 },
    { x: front, y: 1.4, z: 1.4 },
    { x: back, y: 1.4, z: -1.4 },
  ];
  for (const corner of corners) points.push({ ...corner, color: "#f5f4f9", r: 2.5 });
  const segments = [
    { a: corners[0], b: corners[1], color: "#f5f4f9", width: 2 },
    { a: corners[1], b: corners[2], color: "#f5f4f9", width: 2 },
    { a: corners[2], b: corners[3], color: "#f5f4f9", width: 2 },
    { a: corners[3], b: corners[0], color: "#f5f4f9", width: 2 },
  ];
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "Cats sit on the left and dogs sit on the right. " + wrongTotal + " of " + total + " photos carry the wrong answer: cats marked as dogs, in blue. Drag to turn the groups around.",
    facts: [
      "Cat photos are on the left. Dog photos are on the right. Red means the answer says cat, blue means it says dog.",
      wrongTotal + " of " + total + " photos carry the wrong answer.",
      wrongShare === 0 ? "The app learns from right answers only." : "The app learns the wrong pattern from those photos.",
      wrongShare === 0 ? "With no wrong answers, the two groups stay clean." : "Even a small wrong share can tilt the rule the app learns.",
    ],
    wrongShare,
    wrongCount: wrongTotal,
    total,
  };
}

// Lesson 8: tokens in a line. Gold links look back to earlier tokens.
function sceneAttention(lesson, params) {
  const rawLinks = Number(params.topLinks);
  const topLinks = Math.round(clamp(Number.isFinite(rawLinks) ? rawLinks : 2, 1, 4));
  const tokens = lesson.scene.tokens || [];
  const sentence = lesson.scene.sentence || tokens.join(" ");
  const rng = mulberry32(808);
  const colors = ["#3ddc84", "#f2c94c", "#4a90d9", "#f5f4f9"];
  const points = tokens.map((token, i) => {
    const t = tokens.length === 1 ? 0 : i / (tokens.length - 1);
    const jitterY = (rng() - 0.5) * 0.08;
    const jitterZ = (rng() - 0.5) * 0.08;
    return {
      x: -2.4 + 4.8 * t,
      y: -0.7 + 1.4 * t + (i % 2) * 0.42 + jitterY,
      z: 0.6 * Math.sin(i * 1.2) + jitterZ,
      color: colors[i % colors.length],
      r: 6,
      label: token,
    };
  });
  const segments = [];
  for (let i = 1; i < points.length; i += 1) {
    segments.push({ a: points[i - 1], b: points[i], color: "#8f8aa8" });
  }
  const lookBackPairs = [[8, 1], [10, 8], [9, 8], [7, 6]];
  for (let i = 0; i < topLinks; i += 1) {
    const pair = lookBackPairs[i];
    if (pair && points[pair[0]] && points[pair[1]]) {
      segments.push({ a: points[pair[0]], b: points[pair[1]], color: "#f2c94c", width: 2 });
    }
  }
  if (points[8] && points[6]) {
    segments.push({ a: points[8], b: points[6], color: "#8f8aa8" });
  }
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "Each dot is one token, in reading order. Gold lines look back from later tokens to earlier ones.",
    facts: [
      "Sentence: " + sentence,
      topLinks + (topLinks === 1 ? " look back link is" : " look back links are") + " drawn in gold.",
      "In this illustration, the strongest link from it points to animal.",
      "The link from it to street is weak and grey.",
    ],
    tokens: tokens.slice(),
    sentenceText: sentence,
    lookBackLinks: topLinks,
  };
}

// Lesson 9: many columns of dots. Brightness grows toward the last layer.
function sceneTransformer(lesson, params) {
  const rawLayers = Number(params.layers);
  const layerCount = Math.round(clamp(Number.isFinite(rawLayers) ? rawLayers : 6, 2, 12));
  const points = [];
  const layerPoints = [];
  for (let layer = 0; layer < layerCount; layer += 1) {
    const isLast = layer === layerCount - 1;
    const t = layerCount === 1 ? 1 : layer / (layerCount - 1);
    const lit = 0.3 + 0.7 * t;
    const baseColor = isLast ? "#f2c94c" : "#f5f4f9";
    const color = mixTowardGrey(baseColor, "#4a455e", 1 - lit);
    const count = isLast ? 2 : 4;
    const x = -2 + 4 * t;
    const row = [];
    for (let i = 0; i < count; i += 1) {
      const y = count === 1 ? 0 : (i - (count - 1) / 2) * 0.55;
      const point = {
        x,
        y,
        z: i % 2 === 0 ? 0.18 : -0.18,
        color,
        r: isLast ? 9 : 6,
      };
      if (isLast) point.label = i === 0 ? "tired" : "lost";
      points.push(point);
      row.push(point);
    }
    layerPoints.push(row);
  }
  const segments = [];
  for (let layer = 0; layer < layerCount - 1; layer += 1) {
    for (const a of layerPoints[layer]) {
      for (const b of layerPoints[layer + 1]) {
        segments.push({ a, b, color: "#8f8aa8" });
      }
    }
  }
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "Each column is a layer. The model uses the final numbers to score what could follow “it was”.",
    facts: [
      layerCount + " layers stacked in a row.",
      "Each layer updates the numbers passed to the next layer.",
      "Example next tokens after “it was”: tired or lost.",
    ],
    layers: layerCount,
  };
}

// Lesson 10: candidate answers sized by percent. Facts shrink the invented one.
function sceneHallucination(lesson, params) {
  const rawContext = Number(params.context);
  const context = clamp(Number.isFinite(rawContext) ? rawContext : 0, 0, 100);
  const candidates = lesson.scene.candidates || [];
  const invented = Math.max(5, Math.round(45 - context * 0.4));
  const remaining = 100 - invented;
  const black = Math.round(15 - context * 0.12);
  const knows = Math.round(10 - context * 0.08);
  const grey = remaining - black - knows;
  const percents = [invented, grey, black, knows];
  const labels = candidates.map((entry) => entry.word);
  const colors = ["#d93b4b", "#3ddc84", "#4a90d9", "#f5f4f9"];
  const rng = mulberry32(1010);
  const points = candidates.map((entry, i) => {
    const percent = percents[i] || 0;
    const angle = i * 1.7 + rng() * 0.3;
    const radius = 1.5 - i * 0.15;
    return {
      x: Math.cos(angle) * radius,
      y: percent * 0.04 - 0.8 + (rng() - 0.5) * 0.2,
      z: Math.sin(angle) * radius * 0.7,
      color: colors[i] || "#4a90d9",
      r: 5 + percent * 0.35,
      label: entry.word + ": " + percent + "%",
    };
  });
  const probs = candidates.map((entry, i) => ({
    label: entry.word,
    prob: (percents[i] || 0) / 100,
    percent: percents[i] || 0,
  }));
  const contextFact =
    context === 0
      ? "No facts given. The app guesses anyway and sounds sure."
      : context >= 50
        ? "Facts given first. The invented answer drops and grey grows."
        : "Some facts given. The invented answer shrinks, but guessing stays.";
  return {
    points,
    segments: [],
    labels: labelsOf(points),
    caption: "Each dot is a possible answer. Bigger dot means higher percent. The invented answer sounds sure even with no facts.",
    facts: [
      "Prompt: " + (lesson.scene.prompt || ""),
      contextFact,
      ...probs.map((entry) => entry.label + ": " + entry.percent + " percent"),
      "A sure sounding answer can still be a made up guess.",
    ],
    probs,
    candidates: probs.slice(),
    inventedPercent: invented,
    candidateLabels: labels,
    context,
    prompt: lesson.scene.prompt || "",
  };
}

// Lesson 11: documents flow into a search point, then into an answer point.
function sceneRag(lesson, params) {
  const rawDocs = Number(params.docs);
  const docs = Math.round(clamp(Number.isFinite(rawDocs) ? rawDocs : 8, 3, 20));
  const rng = mulberry32(1111);
  const spread = () => (rng() + rng() + rng() - 1.5) * 0.85;
  const points = [];
  for (let i = 0; i < docs; i += 1) {
    points.push({ x: -1.8 + spread() * 0.7, y: spread() * 0.9, z: spread() * 0.9, color: "#f5f4f9", r: 5 });
  }
  const search = { x: 0, y: 0, z: 0, color: "#f2c94c", r: 9, label: "find pages" };
  const answer = { x: 1.8, y: 0.15, z: 0, color: "#3ddc84", r: 10, label: "answer" };
  points.push(search);
  points.push(answer);
  const segments = points.slice(0, docs).map((doc) => ({ a: doc, b: search, color: "#8f8aa8" }));
  segments.push({ a: search, b: answer, color: "#f2c94c", width: 2 });
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "Your documents sit on the left. Gold lines show pages found first, then the answer built from them.",
    facts: [
      "Your documents sit on the left: " + docs + " pages handed over.",
      "The app finds the closest pages first.",
      "Then it answers using those pages.",
    ],
    docsCount: docs,
  };
}

// Lesson 12: five steps in a loop. The big dot marks the current step.
function sceneAgents(lesson, params) {
  const rawRounds = Number(params.rounds);
  const rounds = Math.round(clamp(Number.isFinite(rawRounds) ? rawRounds : 2, 1, 6));
  const steps = [
    { label: "think", x: -1.6, y: 0.8, z: 0, color: "#f5f4f9" },
    { label: "tool", x: 0, y: 1.5, z: 0.15, color: "#4a90d9" },
    { label: "result", x: 1.6, y: 0.8, z: 0, color: "#3ddc84" },
    { label: "think", x: 1.2, y: -1.1, z: 0, color: "#f5f4f9" },
    { label: "answer", x: -1.2, y: -1.1, z: 0.2, color: "#f5f4f9" },
  ];
  const current = (rounds - 1) % steps.length;
  const points = steps.map((step, i) => ({
    x: step.x,
    y: step.y,
    z: step.z,
    color: i === current ? "#f2c94c" : step.color,
    r: i === current ? 14 : 8,
    label: step.label,
  }));
  const segments = [];
  for (let i = 0; i < points.length; i += 1) {
    segments.push({ a: points[i], b: points[(i + 1) % points.length], color: "#8f8aa8" });
  }
  return {
    points,
    segments,
    labels: labelsOf(points),
    caption: "Dots in a loop are the steps. The app thinks, uses a tool, sees the result, then thinks again.",
    facts: [
      rounds + (rounds === 1 ? " loop round runs." : " loop rounds run."),
      "Think, use tool, see result, think again.",
      "The big gold dot marks the current step.",
    ],
    rounds,
    currentStep: current,
  };
}

const BUILDERS = {
  points: scenePoints,
  words: sceneWords,
  layers: sceneLayers,
  bowl: sceneBowl,
  tokens: sceneTokens,
  predict: scenePredict,
  bias: sceneBias,
  attention: sceneAttention,
  transformer: sceneTransformer,
  hallucination: sceneHallucination,
  rag: sceneRag,
  agents: sceneAgents,
};

// Build one scene. Params override the slider defaults of that lesson.
export function buildScene(lessonId, params) {
  const lesson = LESSONS.find((entry) => entry.id === lessonId);
  if (!lesson) throw new Error("Unknown lesson: " + lessonId);
  const merged = { ...defaultsFor(lesson), ...(params || {}) };
  const build = BUILDERS[lesson.scene.kind];
  if (!build) throw new Error("No scene builder for kind: " + lesson.scene.kind);
  return build(lesson, merged);
}

export { SENTENCES };
