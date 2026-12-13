// ----- Data -----
// Each question has: base word, sentence, right answer, word type,
// how the word is built, a short reason, and three wrong answers.
var QUESTIONS = [
  { base: "happy", sentence: "Her ___ made everyone smile.", answer: "happiness", cat: "noun",
    parts: ["happy", "-ness"], note: "The y changes to i.",
    why: "The gap comes after 'Her', so we need a noun.",
    wrong: [["happily","adverb"],["happier","adjective"],["unhappy","adjective"]] },

  { base: "quick", sentence: "He ran ___ to catch the bus.", answer: "quickly", cat: "adverb",
    parts: ["quick", "-ly"], note: "",
    why: "The word tells us how he ran, so we need an adverb.",
    wrong: [["quick","adjective"],["quickness","noun"],["quicken","verb"]] },

  { base: "kind", sentence: "It was ___ to laugh at her.", answer: "unkind", cat: "adjective",
    parts: ["un-", "kind"], note: "The prefix un- gives the opposite meaning.",
    why: "After 'was' we need an adjective.",
    wrong: [["kindness","noun"],["kindly","adverb"],["unkindly","adverb"]] },

  { base: "teach", sentence: "My ___ gives us homework every day.", answer: "teacher", cat: "noun",
    parts: ["teach", "-er"], note: "The suffix -er makes a word for a person.",
    why: "The gap needs a noun for a person.",
    wrong: [["teach","verb"],["teachable","adjective"],["taught","verb"]] },

  { base: "appear", sentence: "The sun will ___ behind the clouds.", answer: "disappear", cat: "verb",
    parts: ["dis-", "appear"], note: "The prefix dis- means the opposite.",
    why: "After 'will' we need a verb.",
    wrong: [["disappearance","noun"],["appearance","noun"],["disappeared","verb","It is a verb, but it is in the past. After 'will' we use the base form."]] },

  { base: "care", sentence: "Be ___ when you cross the road.", answer: "careful", cat: "adjective",
    parts: ["care", "-ful"], note: "The suffix -ful means 'full of'.",
    why: "After 'Be' we need an adjective.",
    wrong: [["carefully","adverb"],["carefulness","noun"],["caring","adjective","It is an adjective, but 'caring' means 'kind to other people'. The meaning is wrong here."]] },

  { base: "write", sentence: "Please ___ your answer. It is not clear.", answer: "rewrite", cat: "verb",
    parts: ["re-", "write"], note: "The prefix re- means 'again'.",
    why: "After 'Please' we need a verb.",
    wrong: [["writer","noun"],["writing","noun"],["written","verb","It is a verb, but it is a past form. After 'Please' we use the base form."]] },

  { base: "possible", sentence: "It is ___ to finish this today.", answer: "impossible", cat: "adjective",
    parts: ["im-", "possible"], note: "We use im- before the letter p.",
    why: "After 'is' we need an adjective.",
    wrong: [["possibility","noun"],["possibly","adverb"],["impossibly","adverb"]] },

  { base: "easy", sentence: "She solved the problem ___.", answer: "easily", cat: "adverb",
    parts: ["easy", "-ly"], note: "The y changes to i.",
    why: "The word tells us how she solved it, so we need an adverb.",
    wrong: [["easy","adjective"],["easier","adjective"],["ease","noun"]] },

  { base: "decide", sentence: "It was a hard ___ for me.", answer: "decision", cat: "noun",
    parts: ["decide", "-ion"], note: "The end of the word changes a little.",
    why: "After 'a hard' we need a noun.",
    wrong: [["decide","verb"],["decisive","adjective"],["decisively","adverb"]] },

  { base: "short", sentence: "Can you ___ this video? It is too long.", answer: "shorten", cat: "verb",
    parts: ["short", "-en"], note: "The suffix -en can make a verb.",
    why: "After 'Can you' we need a verb.",
    wrong: [["shortly","adverb"],["shortness","noun"],["shorter","adjective"]] },

  { base: "beauty", sentence: "This is a ___ beach.", answer: "beautiful", cat: "adjective",
    parts: ["beauty", "-ful"], note: "The y changes to i.",
    why: "Before the noun 'beach' we need an adjective.",
    wrong: [["beautifully","adverb"],["beautify","verb"],["beauty","noun"]] },

  { base: "friend", sentence: "We have a long ___.", answer: "friendship", cat: "noun",
    parts: ["friend", "-ship"], note: "",
    why: "After 'a long' we need a noun.",
    wrong: [["friendly","adjective"],["friendlier","adjective"],["befriend","verb"]] },

  { base: "honest", sentence: "Lying makes you a ___ person.", answer: "dishonest", cat: "adjective",
    parts: ["dis-", "honest"], note: "The prefix dis- means 'not'.",
    why: "Before the noun 'person' we need an adjective.",
    wrong: [["honesty","noun"],["dishonesty","noun"],["honestly","adverb"]] },

  { base: "clear", sentence: "I can see the mountains ___ today.", answer: "clearly", cat: "adverb",
    parts: ["clear", "-ly"], note: "",
    why: "The word tells us how I can see, so we need an adverb.",
    wrong: [["unclear","adjective"],["clarity","noun"],["clarify","verb"]] },

  { base: "large", sentence: "We want to ___ this photo.", answer: "enlarge", cat: "verb",
    parts: ["en-", "large"], note: "The prefix en- can make a verb.",
    why: "After 'to' we need a verb.",
    wrong: [["largely","adverb"],["enlargement","noun"],["larger","adjective"]] }
];

var WITH_ARTICLE = { noun: "a noun", verb: "a verb", adjective: "an adjective", adverb: "an adverb" };
var PLURAL = { noun: "Nouns", verb: "Verbs", adjective: "Adjectives", adverb: "Adverbs" };

// ----- State -----
var order = [];
var pos = 0;
var score = 0;
var answered = false;
var results = []; // one item for each answered question

// ----- Helpers -----
function $(id) { return document.getElementById(id); }

function shuffle(list) {
  var a = list.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

function make(tag, className, text) {
  var el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// Shows the word equation, for example: happy + -ness = happiness
function buildEquation(q) {
  var box = make("div", "equation");
  box.setAttribute("aria-label", q.parts.join(" plus ") + " makes " + q.answer);
  q.parts.forEach(function (p, i) {
    var isAffix = p.charAt(0) === "-" || p.charAt(p.length - 1) === "-";
    box.appendChild(make("span", isAffix ? "affix" : "piece", p));
    if (i === 0) box.appendChild(make("span", "op", "+"));
  });
  box.appendChild(make("span", "op", "="));
  box.appendChild(make("span", "result", q.answer));
  return box;
}

// ----- Views -----
function showView(name) {
  ["home", "learn", "practice", "results"].forEach(function (v) {
    $(v).hidden = (v !== name);
  });
  var navName = (name === "results") ? "practice" : name;
  var buttons = document.querySelectorAll("nav button");
  for (var i = 0; i < buttons.length; i++) {
    if (buttons[i].getAttribute("data-view") === navName) {
      buttons[i].setAttribute("aria-current", "page");
    } else {
      buttons[i].removeAttribute("aria-current");
    }
  }
  window.scrollTo(0, 0);
}

// ----- Practice -----
function startPractice() {
  var numbers = [];
  for (var i = 0; i < QUESTIONS.length; i++) numbers.push(i);
  order = shuffle(numbers);
  pos = 0;
  score = 0;
  results = [];
  showView("practice");
  showQuestion();
}

function updateStatus() {
  var total = QUESTIONS.length;
  $("qCount").textContent = "Question " + Math.min(pos + 1, total) + " of " + total;
  $("scoreText").textContent = "Score: " + score + " / " + total;
  var done = pos + (answered ? 1 : 0);
  var percent = Math.round((done / total) * 100);
  $("fill").style.width = percent + "%";
  $("track").setAttribute("aria-valuenow", String(percent));
}

function showQuestion() {
  var q = QUESTIONS[order[pos]];
  answered = false;
  updateStatus();
  $("baseWord").textContent = q.base;
  $("feedback").innerHTML = "";
  $("nextRow").hidden = true;

  // sentence with a gap
  var sentence = $("sentence");
  clear(sentence);
  var bits = q.sentence.split("___");
  sentence.appendChild(document.createTextNode(bits[0]));
  sentence.appendChild(make("span", "gap"));
  sentence.appendChild(document.createTextNode(bits[1]));

  // answer buttons (random order)
  var opts = [{ w: q.answer, cat: q.cat, right: true }];
  q.wrong.forEach(function (w) {
    opts.push({ w: w[0], cat: w[1], note: w[2], right: false });
  });
  opts = shuffle(opts);

  var box = $("options");
  clear(box);
  opts.forEach(function (o) {
    var b = make("button", "opt", o.w);
    b.type = "button";
    b.addEventListener("click", function () { chooseAnswer(o, q); });
    box.appendChild(b);
  });
}

function chooseAnswer(chosen, q) {
  if (answered) return;
  answered = true;
  if (chosen.right) score++;
  results.push({ q: q, correct: chosen.right, chosen: chosen.w });

  // colour the buttons
  var buttons = $("options").querySelectorAll("button");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].disabled = true;
    if (buttons[i].textContent === q.answer) buttons[i].classList.add("right");
    else if (buttons[i].textContent === chosen.w) buttons[i].classList.add("wrong");
  }

  // feedback
  var fb = $("feedback");
  clear(fb);
  var box = make("div", "feedback " + (chosen.right ? "ok" : "no"));
  box.appendChild(make("h3", "", chosen.right ? "Correct! Well done." : "Not correct."));

  if (!chosen.right) {
    var text;
    if (chosen.note) {
      text = "You chose '" + chosen.w + "'. " + chosen.note;
    } else {
      text = "You chose '" + chosen.w + "'. It is " + WITH_ARTICLE[chosen.cat] +
             ", but the gap needs " + WITH_ARTICLE[q.cat] + ".";
    }
    box.appendChild(make("p", "", text));
  }

  box.appendChild(make("p", "", "The right answer is '" + q.answer + "'. It is " + WITH_ARTICLE[q.cat] + ". " + q.why));
  box.appendChild(buildEquation(q));
  if (q.note) box.appendChild(make("p", "small", q.note));
  fb.appendChild(box);

  updateStatus();
  $("nextBtn").textContent = (pos === QUESTIONS.length - 1) ? "See my result" : "Next question";
  $("nextRow").hidden = false;
  $("nextBtn").focus();
}

function nextQuestion() {
  if (!answered) return;
  if (pos === QUESTIONS.length - 1) {
    showResults();
  } else {
    pos++;
    showQuestion();
  }
}

// ----- Results -----
function showResults() {
  var total = QUESTIONS.length;
  var percent = Math.round((score / total) * 100);
  $("finalScore").textContent = score + " / " + total + " (" + percent + "%)";

  var message;
  if (percent >= 90) message = "Excellent! You know word formation very well.";
  else if (percent >= 70) message = "Good job! Look at the words below and try again.";
  else if (percent >= 50) message = "Not bad. Read the Learn page and try again.";
  else message = "Keep going. Read the Learn page, then practise again.";
  $("finalMessage").textContent = message;

  // score for each word type
  var cats = ["noun", "verb", "adjective", "adverb"];
  var bars = $("catBars");
  clear(bars);
  cats.forEach(function (c) {
    var right = 0, count = 0;
    results.forEach(function (r) {
      if (r.q.cat === c) { count++; if (r.correct) right++; }
    });
    var row = make("div", "cat");
    row.appendChild(make("span", "", PLURAL[c]));
    var track = make("div", "track");
    var fill = make("div", "fill");
    fill.style.width = (count ? Math.round((right / count) * 100) : 0) + "%";
    track.appendChild(fill);
    row.appendChild(track);
    row.appendChild(make("span", "", right + "/" + count));
    bars.appendChild(row);
  });

  // words to review
  var list = $("reviewList");
  clear(list);
  var missed = results.filter(function (r) { return !r.correct; });
  if (missed.length === 0) {
    $("reviewCard").hidden = true;
  } else {
    $("reviewCard").hidden = false;
    missed.forEach(function (r) {
      var li = make("li", "", r.q.parts.join(" + ") + " = " + r.q.answer + " (" + r.q.cat + ")");
      list.appendChild(li);
    });
  }
  showView("results");
}

// ----- Buttons -----
document.addEventListener("click", function (e) {
  var target = e.target.closest("[data-view]");
  if (!target) return;
  var view = target.getAttribute("data-view");
  if (view === "practice") {
    // open practice: continue if it has started, if not start a new one
    if (results.length === 0 && order.length === 0) startPractice();
    else showView("practice");
  } else {
    showView(view);
  }
});
$("startBtn").addEventListener("click", startPractice);
$("startBtn2").addEventListener("click", startPractice);
$("restartBtn").addEventListener("click", startPractice);
$("againBtn").addEventListener("click", startPractice);
$("nextBtn").addEventListener("click", nextQuestion);

showView("home");
