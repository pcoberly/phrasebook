"use strict";
// ---------- Learn: the phrases in small sets, most essential first, each set practiced until it's known ----------
// A set is about five phrases. First you meet each one (see it, hear it, read how to say it), then practice: a phrase is
// mastered after REPEAT right answers in a row, the questions getting harder as you go (hear it and pick the meaning,
// then see the meaning and pick the phrase, then say it yourself and check). A miss starts that phrase over. Mastering
// a set unlocks the next. Answers count towards the cards' progress too (grade() in app.js), so the same spaced
// repetition brings learned phrases back for review.
// This file is loaded before app.js and uses its functions (state, store, t, speak...) only once the app is running.

const REPEAT = 3; // right answers in a row that master a phrase in a practice round
// The order to learn in: the phrases that matter most on a trip first, a small first set to start. Phrases not listed
// here (new ones, as they are added) follow in sets of five, in the List's order.
const LEARN_SETS = [
  ["hello", "thank-you", "please", "excuse-me"],
  ["yes", "no", "goodbye", "youre-welcome", "dont-understand"],
  ["how-much", "toilet", "help", "speak-slowly", "speak-english"],
  ["one", "two", "three", "four", "five"],
  ["water", "coffee", "beer", "bill", "would-like"],
  ["six", "seven", "eight", "nine", "ten"],
  ["good-morning", "good-night", "how-are-you", "im-well", "my-name"],
  ["taxi", "left", "right", "airport", "where-train-station"],
  ["delicious", "menu", "recommend", "table-for-two", "cheers"],
  ["allergic", "vegetarian", "vegan", "chicken", "fish"],
  ["i-want", "do-you-have", "just-looking", "ill-take-it", "too-expensive"],
  ["reservation", "checkout-time", "breakfast", "wifi", "repeat"],
  ["need-doctor", "pharmacy", "leave-me-alone", "lets-go", "its-beautiful"],
];

// the sets for the language in use, as lists of its phrases
function learnSets() {
  const by = new Map(state.phrases.map((p) => [p.id, p]));
  const sets = LEARN_SETS.map((ids) => ids.map((id) => by.get(id)).filter(Boolean)).filter((s) => s.length);
  const placed = new Set(sets.flat().map((p) => p.id));
  const rest = state.phrases.filter((p) => !placed.has(p.id));
  for (let i = 0; i < rest.length; i += 5) sets.push(rest.slice(i, i + 5));
  return sets;
}
// where you are, per language: how many sets are done, and the right-in-a-row count of each phrase in the set under way
const learnKey = (code) => "phrasebook-learn-" + code;
function learnState() {
  const s = store.get(learnKey(state.lang.code), null);
  return s && typeof s.done === "number" ? { done: s.done, streak: s.streak || {} } : { done: 0, streak: {} };
}
const saveLearn = (s) => store.set(learnKey(state.lang.code), s);

// The writing, for a language not written in the Latin alphabet (Japanese, Thai, Arabic...): many learners only want to
// say and understand the phrases, not read them. Off by default: Learn then uses the sounds-like spelling (konnichiwa)
// and the audio, and the switch on the Learn page shows the writing too. Per language.
const otherScript = () => state.phrases.some((p) => /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(p.text));
const writingKey = (code) => "phrasebook-learn-writing-" + code;
const showWriting = () => !otherScript() || store.get(writingKey(state.lang.code), false);
// the phrase as Learn shows it: the writing, then how to say it; without the writing, the sounds-like spelling, big
const learnBig = (p) => (showWriting() || !p.say ? `<div class="big">${natFilled(p)}</div>${pron(p)}` : `<div class="big say">${esc(p.say)}</div>${pron({ ...p, say: "" })}`);
// a phrase as one of the choices
const learnChoice = (p) => (showWriting() || !p.say ? nat(p.text) : `<span class="say">${esc(p.say)}</span>`);

// The round on screen (not stored: closing the app keeps each phrase's count, and the round picks up from there)
let lesson = null; // { set, phrases, step: "meet" | "practice" | "done", meet, streak, last, again }

function renderLearn() {
  hint("");
  if (!lesson || lesson.lang !== state.lang.code) lesson = null;
  if (!lesson) return renderLearnHome();
  if (lesson.step === "meet") return renderMeet();
  if (lesson.step === "done") return renderSetDone();
  return renderPractice();
}

// The Learn tab's front page: how far you've got, the set to do next, and every set, done, next, or still to come
function renderLearnHome() {
  const sets = learnSets();
  const s = learnState();
  const done = Math.min(s.done, sets.length);
  const name = esc(langName(state.lang));
  const meanings = (set) => set.map((p) => esc(p.known)).join(" · ");
  const row = (set, i) => {
    const st = i < done ? "done" : i === done ? "next" : "later";
    return `<button class="lset ${st}" data-set="${i}"${st === "later" ? " disabled" : ""}>
      <span class="lnum">${st === "done" ? "✓" : st === "later" ? "🔒" : i + 1}</span>
      <span class="ltext"><b>${t("Set {n}", { n: i + 1 })}</b><span class="note">${st === "later" ? t("{n} phrases", { n: set.length }) : meanings(set)}</span></span>
    </button>`;
  };
  main.innerHTML = `
    <h2 class="group">${t("Learn {name}", { name })}</h2>
    <p class="note">${t("A few phrases at a time, the most useful first. Meet them, then practice until you know them, then go on to the next set.")}</p>
    ${otherScript() ? `<label class="check lwriting"><input type="checkbox" id="lwriting"${showWriting() ? " checked" : ""}> ${t("Show the {name} writing", { name })}</label>
    <p class="note">${showWriting() ? t("The phrases are shown in {name} writing, with how to say them.", { name }) : t("You learn to say and understand the phrases, from the sounds-like spelling and the audio.")}</p>` : ""}
    <div class="lprog lhead"><span class="bar"><span style="width:${Math.round((100 * done) / sets.length)}%"></span></span><span>${t("{done} of {all} sets", { done, all: sets.length })}</span></div>
    ${done < sets.length ? `
    <div class="card lnext">
      <div class="label">${t("Next: set {n}", { n: done + 1 })}</div>
      <p>${meanings(sets[done])}</p>
      <button class="act good" id="lstart">${Object.keys(s.streak).length ? t("Continue") : t("Start")}</button>
    </div>` : `<div class="card lnext"><div class="big">🎉</div><p>${t("You've learned every set. Practice any of them again below, or use Cards and the Quiz to keep them fresh.")}</p></div>`}
    <div class="lsets">${sets.map(row).join("")}</div>`;
  if ($("#lwriting")) $("#lwriting").onchange = (e) => { store.set(writingKey(state.lang.code), e.target.checked); renderLearn(); };
  if ($("#lstart")) $("#lstart").onclick = () => startSet(done, false);
  main.querySelectorAll(".lset.done").forEach((b) => b.onclick = () => startSet(+b.dataset.set, true));
}

// again: practicing a set already done, which leaves the progress through the sets as it was
function startSet(i, again) {
  const set = learnSets()[i];
  const s = learnState();
  const streak = again ? {} : s.streak;
  // a set already under way skips the introductions; a new one (or one practiced again) starts by meeting each phrase
  const started = !again && set.some((p) => streak[p.id]);
  lesson = { lang: state.lang.code, set: i, phrases: set, step: started ? "practice" : "meet", meet: 0, streak: { ...streak }, last: null, again };
  track("learn/start/" + state.lang.code);
  renderLearn();
  scrollTo(0, 0);
}

// Meet a phrase: what it means, how it's written and said, the note, and its sound, before any question about it
function renderMeet() {
  const p = lesson.phrases[lesson.meet];
  const last = lesson.meet === lesson.phrases.length - 1;
  main.innerHTML = `
    <div class="roundbar"><span>${t("Set {n}", { n: lesson.set + 1 })} · ${t("New phrase {n} of {total}", { n: lesson.meet + 1, total: lesson.phrases.length })}</span><button class="mini ghost" id="lquit">${t("Back")}</button></div>
    <div class="bar"><i style="width:${Math.round((100 * lesson.meet) / lesson.phrases.length)}%"></i></div>
    <div class="card meet">
      <div class="label">${own(p.known)}</div>
      ${learnBig(p)}
      <button class="speak" id="say" aria-label="${t("Play")}">🔊</button>
    </div>
    <div class="detail">${noteOf(p)}</div>
    <div class="row sticky"><button class="act good" id="lnext">${last ? t("Start practice") : t("Next")} →</button></div>`;
  $("#say").onclick = () => speak(p);
  autoSpeak(p);
  $("#lquit").onclick = leaveLesson;
  $("#lnext").onclick = () => {
    if (last) lesson.step = "practice"; else lesson.meet++;
    renderLearn();
  };
}

// the next phrase to ask about: one not yet mastered, not the one just asked if there is another
// Near the end of a set, with only one or two phrases still to master, the ones already known come back in between,
// so the last phrase isn't asked over and over and the others stay fresh (lesson.review marks such a question).
// Every EARLIER_EVERY-th question is a phrase from a set already done, so earlier sets don't fade while you learn
// new ones: the most overdue on the cards first (either direction), else the one that comes due soonest, never the
// same one twice in a round. It counts on the cards like any answer, and never holds up the set under way.
const EARLIER_EVERY = 4;
function earlierPhrase() {
  const earlier = learnSets().slice(0, Math.min(learnState().done, lesson.set)).flat();
  if (!earlier.length || (lesson.asked || 0) % EARLIER_EVERY !== EARLIER_EVERY - 1) return null;
  const seen = lesson.earlierSeen || (lesson.earlierSeen = []);
  const due = (p) => Math.min(...["to", "from"].map((d) => state.progress[keyOf(p, d)]?.due ?? 0));
  const pool = earlier.filter((p) => !seen.includes(p.id) && p.id !== lesson.last);
  if (!pool.length) return null;
  const p = pool.reduce((a, b) => (due(b) < due(a) ? b : a));
  seen.push(p.id);
  return p;
}
function nextPhrase() {
  const known = (p) => (lesson.streak[p.id] || 0) >= REPEAT;
  const open = lesson.phrases.filter((p) => !known(p));
  lesson.review = false;
  lesson.earlier = null;
  if (!open.length) return null;
  const old = earlierPhrase();
  if (old) {
    lesson.earlier = learnSets().findIndex((set) => set.some((x) => x.id === old.id)) + 1;
    return old;
  }
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const done = lesson.phrases.filter((p) => known(p) && p.id !== lesson.last);
  const justAskedOpen = open.some((p) => p.id === lesson.last);
  if (done.length && justAskedOpen && (open.length === 1 || (open.length === 2 && Math.random() < 0.5))) {
    lesson.review = true;
    return pick(done);
  }
  return pick(open.length > 1 ? open.filter((p) => p.id !== lesson.last) : open);
}
// right or wrong: counts towards the phrase's mastery here and the card's progress everywhere
function answered(p, dir, ok) {
  const was = (state.progress[keyOf(p, dir)]?.box || 0) >= LEARNED;
  grade(keyOf(p, dir), ok);
  // a known phrase asked again stays known when right; a miss means one more right answer to master it again;
  // a phrase from an earlier set counts only on the cards
  lesson.asked = (lesson.asked || 0) + 1;
  if (lesson.earlier) { /* nothing more */ }
  else if (lesson.review) lesson.streak[p.id] = ok ? REPEAT : REPEAT - 1;
  else lesson.streak[p.id] = ok ? (lesson.streak[p.id] || 0) + 1 : 0;
  lesson.last = p.id;
  if (!lesson.again) saveLearn({ ...learnState(), streak: lesson.streak });
  if (ok) cheer(!was && state.progress[keyOf(p, dir)].box >= LEARNED, ".card.q");
}

// One practice question. The kind depends on how far the phrase has got: hear it and pick the meaning, then see the
// meaning and pick the phrase, then say it yourself and check against the answer.
function renderPractice() {
  const p = nextPhrase();
  if (!p) return finishSet();
  lesson.current = p.id;
  // a review can be any kind of question; otherwise the kind follows how far the phrase has got
  const level = lesson.review || lesson.earlier ? Math.floor(Math.random() * REPEAT) : Math.min(lesson.streak[p.id] || 0, REPEAT - 1);
  const total = lesson.phrases.length * REPEAT;
  const got = lesson.phrases.reduce((n, x) => n + Math.min(lesson.streak[x.id] || 0, REPEAT), 0);
  const head = `
    <div class="roundbar"><span>${t("Set {n}", { n: lesson.set + 1 })} · ${lesson.earlier ? t("Review from set {n}", { n: lesson.earlier }) : t("{n} of {total} phrases known", { n: lesson.phrases.filter((x) => (lesson.streak[x.id] || 0) >= REPEAT).length, total: lesson.phrases.length })}</span><button class="mini ghost" id="lquit">${t("Back")}</button></div>
    <div class="bar"><i style="width:${Math.round((100 * got) / total)}%"></i></div>`;
  const after = `<div class="reveal" id="reveal"></div><div class="row sticky hidden" id="nextrow"><button class="act next" id="next">${t("Next")} →</button></div>`;
  if (level < 2) {
    const hear = level === 0;
    const opts = shuffle([p, ...distractors(p)]);
    main.innerHTML = head + `
      <div class="card q">
        <div class="label">${hear ? t("What does it mean?") : t("Pick the {name}", { name: esc(langName(state.lang)) })}</div>
        <div class="big">${hear ? "🎧" : own(p.known)}</div>
        ${hear ? `<button class="speak" id="say" aria-label="${t("Play")}">🔊</button>` : ""}
      </div>
      <div id="choices"></div>` + after;
    if (hear) { $("#say").onclick = () => speak(p); autoSpeak(p); }
    const box = $("#choices");
    let done = false;
    opts.forEach((o) => {
      const div = document.createElement("div");
      div.className = "choice";
      div.dataset.id = o.id;
      div.innerHTML = `<button class="pick"${hear || !showWriting() ? "" : rtlAttr()}>${hear ? own(o.known) : learnChoice(o)}</button>`;
      div.querySelector(".pick").onclick = () => {
        if (done) return;
        done = true;
        const ok = o.id === p.id;
        answered(p, hear ? "from" : "to", ok);
        [...box.children].forEach((c, j) => { if (opts[j].id === p.id) c.querySelector(".pick").classList.add("right"); });
        if (!ok) div.querySelector(".pick").classList.add("wrong");
        if (!hear) autoSpeak(p);
        $("#reveal").innerHTML = hear ? learnBig(p) : showWriting() ? pron(p) : "";
        $("#nextrow").classList.remove("hidden");
      };
      box.appendChild(div);
    });
  } else {
    main.innerHTML = head + `
      <div class="card q">
        <div class="label">${t("Say it in {name}, then check", { name: esc(langName(state.lang)) })}</div>
        <div class="big">${own(p.known)}</div>
      </div>
      <div class="row" id="showrow"><button class="act" id="show">${t("Show the answer")}</button></div>
      <div class="reveal" id="reveal"></div>
      <div class="row sticky hidden" id="grades">
        <button class="act bad" id="again">${t("✗ Not yet")}</button>
        <button class="act good" id="got">${t("✓ I said it")}</button>
      </div>`;
    $("#show").onclick = () => {
      $("#showrow").remove();
      $("#reveal").innerHTML = `${learnBig(p)}<button class="speak" id="say" aria-label="${t("Play")}">🔊</button>`;
      $("#say").onclick = () => speak(p);
      autoSpeak(p);
      $("#grades").classList.remove("hidden");
    };
    $("#again").onclick = () => { answered(p, "to", false); renderLearn(); };
    $("#got").onclick = () => { answered(p, "to", true); renderLearn(); };
  }
  $("#lquit").onclick = leaveLesson;
  if ($("#next")) $("#next").onclick = renderLearn;
}

// Every phrase of the set mastered: the next set unlocks (unless this was a set done before, practiced again)
function finishSet() {
  if (!lesson.again) saveLearn({ done: Math.max(learnState().done, lesson.set + 1), streak: {} });
  track("learn/set/" + state.lang.code);
  lesson.step = "done";
  renderLearn();
}
function renderSetDone() {
  const sets = learnSets();
  const more = lesson.set + 1 < sets.length;
  main.innerHTML = `
    <div class="card q summary">
      <div class="big">🎉</div>
      <div class="label">${t("Set {n} learned", { n: lesson.set + 1 })}</div>
      <p class="hint">${t("These phrases are yours now. They'll come back on the cards now and then, so they stay fresh.")}</p>
    </div>
    ${lesson.phrases.map((p) => entryHtml(p, false, false)).join("")}
    <div class="row sticky">${more && !lesson.again ? `<button class="act good" id="lgo">${t("Next set")} →</button>` : `<button class="act good" id="lhome">${t("Done")}</button>`}</div>`;
  wireSpeakButtons();
  cheer(true, ".summary");
  if ($("#lgo")) $("#lgo").onclick = () => startSet(lesson.set + 1, false);
  if ($("#lhome")) $("#lhome").onclick = leaveLesson;
  scrollTo(0, 0);
}
function leaveLesson() {
  lesson = null;
  renderLearn();
  scrollTo(0, 0);
}
