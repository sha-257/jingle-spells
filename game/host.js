const $ = id => document.getElementById(id);
const DEFAULTS = {
  phase: "setup", players: [], rounds: 5, seconds: 30, points: [50, 100, 200, 400, 1], cost: 100, voice: true, music: true, vol: 60,
  round: 1, turn: 0, sab: {}, nextId: 1,
};
let S = { ...DEFAULTS, ...(loadState() || {}) };
let WORDS = null, note = "", armed = null, armTimer, run = 0, lastSec = null;
let past = JSON.parse(localStorage.getItem("bee.past") || "[]").map(upgrade);
let used = JSON.parse(localStorage.getItem("bee.used") || "{}");

// Every player gets a different playing piece.
const freePieces = () => TOKENS.map((_, i) => i).filter(i => !S.players.some(p => p.token === i));
for (const p of S.players) p.token ??= freePieces()[0];

// A refresh mid-word: never lose the turn, just stop the clock.
if (S.phase === "announce") S.phase = "preview";
if (S.phase === "running") { S.left = msLeft(S); S.phase = S.left ? "paused" : "timeup"; }

function save() { localStorage.setItem(STATE_KEY, JSON.stringify(S)); }
function set(patch) { Object.assign(S, patch); save(); render(); }
function snapshot() {
  const c = JSON.parse(JSON.stringify(S));
  if (c.phase === "running") { c.left = msLeft(S); c.phase = c.left ? "paused" : "timeup"; }
  past = [...past, c].slice(-40);
  localStorage.setItem("bee.past", JSON.stringify(past));
}
function clearPast() { past = []; localStorage.setItem("bee.past", "[]"); }

// ---------- words ----------
async function loadWords() {
  const text = await (await fetch("words.txt", { cache: "no-store" })).text();
  const out = Object.fromEntries(LEVELS.map(l => [l.id, []]));
  let sec = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim(), head = line.match(/^\[(\w+)\]$/);
    if (head) { sec = out[head[1]] || null; continue; }
    if (!sec || !line || line[0] === "#") continue;
    const [w, pos = "", def = "", say = ""] = line.split("|").map(x => x.trim());
    sec.push({ w, pos, def, say });
  }
  WORDS = out;
}
const freshWords = id => WORDS[id].filter(x => !(used[id] || []).includes(x.w));
function draw(level) {
  const id = LEVELS[level].id;
  let pool = freshWords(id);
  if (!pool.length) { used[id] = []; pool = WORDS[id].filter(x => x.w !== S.word?.w); }
  const word = pool[Math.floor(Math.random() * pool.length)];
  used[id] = [...(used[id] || []), word.w];
  localStorage.setItem("bee.used", JSON.stringify(used));
  return word;
}

// ---------- sound ----------
let clip, quietUntil = 0;
function tone(freq, dur = 0.16, type = "square", vol = 0.16, delay = 0) {
  Sound.init();
  const ctx = Sound.ctx;
  ctx.resume();
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.setValueAtTime(vol, t + dur * 0.6);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
const buzzer = () => { tone(150, 0.9, "sawtooth", 0.22); tone(157, 0.9, "sawtooth", 0.22); };
const FANFARE = 2.7; // seconds
function cheer() { // "level complete": a harmonized brass call, a climb, then a big held chord with sparkle
  Sound.init(); Sound.ctx.resume();
  const ctx = Sound.ctx, t0 = ctx.currentTime + 0.03, out = ctx.createGain();
  out.gain.value = 0.85; out.connect(ctx.destination);
  const play = (wave, m, at, dur, vol, decay) => Sound.voice(ctx, out, wave, hz(m), t0 + at, dur, vol, decay);
  // time, length, melody, harmony, bass
  [[0, .12, 67, 64, 48], [.13, .12, 67, 64, 48], [.26, .12, 67, 64, 48], [.39, .32, 72, 67, 48], [.73, .22, 68, 63, 44], [.96, .22, 70, 65, 46],
   [1.19, .11, 72, 67, 48], [1.31, .11, 70, 65, 46], [1.43, 1.2, 72, 67, 48]].forEach(([at, d, a, b, c], i) => {
    play(0.25, a + 12, at, d, 0.17, i === 8 ? 0.6 : 0.3); play(0.5, b + 12, at, d, 0.1, i === 8 ? 0.6 : 0.3); play("triangle", c, at, d, 0.3, 0.1);
    Sound.hit(ctx, out, t0 + at, 0.09, 0.14, "bandpass", 1800);
  });
  [84, 88, 91, 96, 91, 96, 100, 103].forEach((m, i) => play(0.125, m, 1.5 + i * 0.09, 0.09, 0.08, 0.4));
  Sound.hit(ctx, out, t0 + 1.43, 0.5, 0.16, "highpass", 5000);
}
function raspberry() { // for the Dirty words
  Sound.init(); Sound.ctx.resume();
  const ctx = Sound.ctx, t = ctx.currentTime + 0.02, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = "sawtooth"; f.type = "lowpass"; f.frequency.value = 700;
  for (let i = 0; i <= 30; i++) { // a stepped, wobbling slide down
    o.frequency.setValueAtTime(125 - i * 2.1 + (i % 2 ? 14 : -10) + Math.random() * 14, t + i * 0.025);
    g.gain.setValueAtTime(i === 30 ? 0 : (i % 3 ? 0.4 : 0.18) * (1 - i / 45), t + i * 0.025);
  }
  o.connect(f).connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.8);
}
const womp = () => [330, 311, 294, 277, 262, 131].forEach((f, i) => tone(f, i === 5 ? 0.5 : 0.12, "square", 0.14, i * 0.12));
// Carols between turns; a quiet filler tune while someone is spelling (or the host is reading the word aloud).
let was;
function syncMusic() {
  if (!S.music) return Sound.stop();
  const think = ["announce", "running", "paused", "timeup"].includes(S.phase) || (S.phase === "preview" && !S.voice);
  if (Sound.think !== think || (S.phase === "final" && was !== "final")) Sound.stop();
  was = S.phase;
  if (Sound.timer || !navigator.userActivation?.hasBeenActive) return; // browsers need one click or key first
  Sound.level = S.vol / 100; Sound.ducked = false;
  Sound.start(think ? 0 : Math.max(0, quietUntil - Date.now()) / 1000, { think, title: S.phase === "final" ? "We Wish You a Merry Christmas" : undefined });
}
Sound.onsong = () => showSong();
const showSong = () => { if ($("song")) $("song").textContent = Sound.song ? "Now playing: " + Sound.song.title : ""; };
const wait = ms => new Promise(r => setTimeout(r, ms));

function hush() { clip?.pause(); window.speechSynthesis?.cancel(); }
// Plays the recorded clip; a word with no clip yet falls back to the browser's own voice.
function speak(key, text) {
  hush();
  return new Promise(resolve => {
    const fallback = () => {
      if (!window.speechSynthesis) return resolve();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = 0.85; u.onend = u.onerror = resolve;
      speechSynthesis.speak(u);
    };
    clip = new Audio(`audio/${key}.mp3?v=3`);
    clip.onended = resolve; clip.onerror = fallback;
    clip.play().catch(() => {});
    setTimeout(resolve, 5000);
  });
}
async function sayWord() {
  Sound.setLevel(S.vol / 100, true);
  await speak(slug(S.word.w), "The word is " + S.word.w);
  Sound.setLevel(S.vol / 100, false);
}

// ---------- game ----------
const hasTurnLeft = (i, after) => S.round < S.rounds || i > after;
function refundStranded() { // a sabotage aimed at someone with no turns left is paid back
  S.players.forEach((p, i) => {
    if (S.sab[p.id] && (S.phase === "final" || !hasTurnLeft(i, S.turn - 1))) {
      byId(S, S.sab[p.id].by).score += S.cost;
      delete S.sab[p.id];
    }
  });
}
const targets = () => S.players.filter((p, i) => i !== S.turn && !S.sab[p.id] && hasTurnLeft(i, S.turn));
const canSabotage = () => S.phase === "result" && S.result.right && !S.sabotaged && current(S).score >= S.cost && targets().length > 0;
const clearWord = { word: null, level: null, bump: null, result: null, sabotaged: null, left: null, count: null };

function endRound() {
  Object.assign(S, clearWord);
  if (S.round < S.rounds) Object.assign(S, { round: S.round + 1, turn: 0, phase: "break" });
  else S.phase = "final";
  refundStranded();
  if (S.phase === "final") { cheer(); quietUntil = Date.now() + FANFARE * 1000; }
  set({});
}
function advance() {
  if (S.turn + 1 >= S.players.length) return endRound();
  Object.assign(S, clearWord, { turn: S.turn + 1, phase: "ready" });
  refundStranded();
  set({});
}
async function announce() {
  const me = ++run, live = () => me === run;
  S.left = S.seconds * 1000;
  S.pic = ((S.pic ?? Math.floor(Math.random() * PICTURES.length)) + 1 + Math.floor(Math.random() * (PICTURES.length - 1))) % PICTURES.length; // never the same twice running
  set({ phase: "announce", count: null });
  if (S.voice) { await sayWord(); if (!live()) return; await wait(500); } else await wait(400);
  for (const [n, name] of [[3, "three"], [2, "two"], [1, "one"]]) {
    if (!live()) return;
    set({ count: n });
    if (S.voice) speak("_" + name, name); else tone(440, 0.2);
    await wait(1000);
  }
  if (!live()) return;
  tone(880, 0.35);
  lastSec = null;
  set({ phase: "running", count: null, deadline: Date.now() + S.seconds * 1000 });
}

const act = {
  // setup
  addPlayer() {
    const el = $("name"), name = el.value.trim();
    if (!name) return;
    if (S.players.length >= 12) note = "Twelve players is the limit.";
    else if (S.players.some(p => p.name.toLowerCase() === name.toLowerCase())) note = `${name} is already in. Add an initial to tell them apart.`;
    else { note = ""; S.players.push({ id: S.nextId++, name, token: freePieces()[0], score: 0, right: 0, wrong: 0 }); }
    const keep = note ? name : "";
    set({});
    $("name").value = keep; $("name").focus();
  },
  removePlayer(id) { set({ players: S.players.filter(p => p.id !== +id) }); },
  moveUp(id) {
    const i = S.players.findIndex(p => p.id === +id);
    if (i > 0) S.players.splice(i - 1, 0, S.players.splice(i, 1)[0]);
    set({});
  },
  piece(id) { // swap to the next piece nobody has
    const p = byId(S, +id), free = freePieces();
    if (free.length) p.token = free.find(i => i > p.token) ?? free[0];
    set({});
  },
  shuffle() {
    for (let i = S.players.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [S.players[i], S.players[j]] = [S.players[j], S.players[i]];
    }
    set({});
  },
  freshen() { used = {}; localStorage.setItem("bee.used", "{}"); render(); },
  startGame() {
    clearPast(); note = "";
    S.players.forEach(p => Object.assign(p, { score: 0, right: 0, wrong: 0 }));
    set({ ...clearWord, round: 1, turn: 0, sab: {}, phase: "break" });
  },
  // rounds
  startRound() { tone(660, 0.15); set({ phase: "ready", turn: 0 }); },
  endRound() { snapshot(); run++; hush(); endRound(); },
  endGame() { snapshot(); run++; hush(); Object.assign(S, clearWord, { phase: "final" }); refundStranded(); cheer(); quietUntil = Date.now() + FANFARE * 1000; set({}); },
  addRound() { snapshot(); set({ rounds: S.round + 1, round: S.round + 1, turn: 0, phase: "break" }); },
  newGame() { clearPast(); set({ ...clearWord, phase: "setup", sab: {} }); },
  // turn
  pick(n) {
    const p = current(S), given = S.sab[p.id];
    const level = given ? given.level : +n, bump = given ? { by: given.by } : null;
    delete S.sab[p.id];
    if (level === DIRTY) { raspberry(); quietUntil = Date.now() + 900; }
    set({ level, bump, word: draw(level), phase: "preview", left: null, plop: level === DIRTY ? Date.now() : null });
    if (level === DIRTY) turds();
  },
  skipTurn() { snapshot(); advance(); },
  swap() { run++; hush(); set({ word: draw(S.level), phase: "preview", left: null, count: null }); },
  hear() { sayWord(); },
  go() { announce(); },
  pause() { set({ left: msLeft(S), phase: "paused" }); },
  resume() { lastSec = null; set({ deadline: Date.now() + S.left, phase: "running" }); },
  right() { judge(true); },
  wrong() { judge(false); },
  sabotage(arg) {
    const [id, level] = arg.split(":").map(Number);
    snapshot();
    current(S).score -= S.cost;
    S.sab[id] = { by: current(S).id, level };
    [330, 311, 294, 220].forEach((f, i) => tone(f, 0.15, "square", 0.14, i * 0.12));
    set({ sabotaged: id });
  },
  next() { advance(); },
  // bar
  undo() { if (!past.length) return; run++; hush(); S = past.pop(); localStorage.setItem("bee.past", JSON.stringify(past)); set({}); },
  voice() { set({ voice: !S.voice }); },
  music() { set({ music: !S.music }); },
  openTV() { window.open("display.html?v=4", "beeTV", "popup,width=1100,height=650"); },
};
function judge(right) {
  snapshot(); hush();
  const p = current(S), delta = S.points[S.level] * (right ? 1 : -1), left = msLeft(S);
  p.score += delta; p[right ? "right" : "wrong"]++;
  right ? cheer() : womp();
  quietUntil = Date.now() + (right ? FANFARE * 1000 : 1300);
  set({ phase: "result", left, result: { right, delta } });
}

setInterval(() => {
  if (S.phase !== "running") return;
  const ms = msLeft(S), sec = Math.ceil(ms / 1000);
  if ($("clock")) $("clock").textContent = sec;
  if (ms <= 0) { buzzer(); return set({ phase: "timeup", left: 0 }); }
  if (sec !== lastSec) { if (sec <= 5) tone(1000 - sec * 60, 0.14, "square", 0.18); lastSec = sec; }
}, 50);

// ---------- drawing ----------
const btn = (a, label, o = {}) =>
  `<button data-act="${a}" ${o.arg != null ? `data-arg="${o.arg}"` : ""} class="${o.cls || ""}" ${o.off ? "disabled" : ""} ${o.arm ? "data-arm" : ""}>${armed === a ? "Click again to confirm" : label}${o.key ? `<kbd>${o.key}</kbd>` : ""}</button>`;

function wordCard() {
  const w = S.word;
  return `<section class="word lv${S.level}">
    <p class="meta">${S.level === DIRTY ? turd() + " " : ""}${LEVELS[S.level].name}, ${plural(S.points[S.level])}</p>
    <h1>${esc(w.w)}</h1>
    <p class="say">${esc(w.say)}</p>
    <p class="def"><i>${esc(w.pos)}</i> ${esc(w.def)}</p></section>`;
}
function bumpLine() {
  if (!S.bump) return "";
  const by = esc(byId(S, S.bump.by).name);
  return `<p class="alert">${coal()} Coal from ${by}, so this one is ${LEVELS[S.level].name}.</p>`;
}

const views = {
  setup() {
    const stock = WORDS && LEVELS.map(l => `${freshWords(l.id).length} ${l.name.toLowerCase()}`).join(", ");
    return `<h2>Who's playing?</h2>
    <form id="add" class="row"><input id="name" maxlength="18" placeholder="Player name" aria-label="Player name" autocomplete="off">${btn("addPlayer", "Add player", { cls: "main" })}</form>
    <p class="alert" role="status">${esc(note)}</p>
    <ol class="roster">${S.players.map((p, i) => `<li><button data-act="piece" data-arg="${p.id}" class="piece" aria-label="Change ${esc(p.name)}'s piece" title="Change piece">${token(p)}</button><b>${esc(p.name)}</b>${btn("moveUp", "Move up", { arg: p.id, off: !i, cls: "quiet" })}${btn("removePlayer", "Remove", { arg: p.id, cls: "quiet" })}</li>`).join("")}</ol>
    ${S.players.length > 1 ? btn("shuffle", "Shuffle the order") : `<p class="hint">Add at least two players. They spell in this order. Click a piece to change it.</p>`}
    <h2>Rules</h2>
    <div class="fields">
      ${field("Rounds", "rounds", S.rounds, 1, 30)}${field("Seconds per word", "seconds", S.seconds, 10, 180)}
      ${LEVELS.map((l, i) => field(l.name + " points", "points." + i, S.points[i], 1, 10000)).join("")}
      ${field("Sabotage cost", "cost", S.cost, 0, 10000)}
    </div>
    <div class="row">${btn("startGame", "Start the game", { cls: "main big", off: S.players.length < 2 || !WORDS })}</div>
    <p class="hint">${WORDS ? `Words not yet used: ${stock}. ` : "Loading words… "}${Object.values(used).some(u => u.length) ? btn("freshen", "Put used words back", { cls: "quiet" }) : ""}</p>`;
  },
  break: () => `<h2>Round ${S.round} of ${S.rounds}</h2>
    <p class="lead">${S.round === 1 ? `${esc(S.players[0].name)} spells first.` : `Scores are on the TV. ${esc(S.players[0].name)} is up first.`}</p>
    <div class="row">${btn("startRound", `Start round ${S.round}`, { cls: "main big", key: "Space" })}</div>`,
  ready() {
    const p = current(S), given = S.sab[p.id];
    if (given) return `<h2>${esc(p.name)} is up</h2>
    <p class="lead">${coal()} ${esc(byId(S, given.by).name)} gave ${esc(p.name)} coal. No choice this time: it's ${given.level === DIRTY ? "a Dirty" : "an Impossible"} word for ${plural(S.points[given.level])}.</p>
    <div class="row">${btn("pick", `Get the ${LEVELS[given.level].name} word`, { arg: given.level, cls: "main big", key: "Space" })}</div>
    ${btn("skipTurn", "Skip this turn", { cls: "quiet", arm: true })}`;
    return `<h2>${esc(p.name)} is up</h2>
    <p class="lead">Which level does ${esc(p.name)} want?</p>
    <div class="levels">${LEVELS.map((l, i) => `<button data-act="pick" data-arg="${i}" class="lv${i}">${i === DIRTY ? turd() : ""}<b>${l.name}</b><span>${plural(S.points[i])}</span><kbd>${i + 1}</kbd></button>`).join("")}</div>
    ${btn("skipTurn", "Skip this turn", { cls: "quiet", arm: true })}`;
  },
  preview: () => `<h2>${esc(current(S).name)}'s word</h2>${bumpLine()}${wordCard()}
    <p class="hint">${S.voice ? "Not on the TV yet. Starting shows the word, says it, then counts 3-2-1." : "Voice is off. Read the word aloud, then start the 3-2-1 count."}</p>
    <div class="row">${btn("go", "Start", { cls: "main big", key: "Space" })}${btn("hear", "Hear it first", { key: "A" })}${btn("swap", "Different word")}</div>`,
  announce: () => `<h2>${esc(current(S).name)} is about to spell</h2>${wordCard()}
    <p class="clock">${S.count ?? "Listen…"}</p><div class="row">${btn("swap", "Stop, use another word")}</div>`,
  clocked() {
    const running = S.phase === "running", up = S.phase === "timeup";
    return `<h2>${esc(current(S).name)} is spelling</h2>${wordCard()}
    <p class="clock" ${up ? "" : 'id="clock"'}>${up ? "Time's up. Did they get it?" : Math.ceil(msLeft(S) / 1000)}</p>
    <div class="judge">${btn("right", "Right", { cls: "yes", key: "Y" })}${btn("wrong", "Wrong", { cls: "no", key: "N" })}</div>
    <div class="row">${up ? "" : running ? btn("pause", "Pause", { key: "Space" }) : btn("resume", "Resume the clock", { key: "Space" })}
    ${btn("hear", "Say it again", { key: "A" })}${btn("swap", "Stop, use another word", { arm: true })}</div>`;
  },
  result() {
    const p = current(S), r = S.result;
    return `<h2>${esc(p.name)} ${r.right ? "got it" : "missed it"}: ${signed(r.delta)}</h2>${wordCard()}
    ${canSabotage() ? `<section class="sab"><h3>${coal()} Sabotage someone?</h3>
      <p>${esc(p.name)} can pay ${pts(S.cost)} points to put coal in any player's stocking. That player gets no choice on their next word. Pick the kind of word and who gets it.</p>
      ${[TOP, DIRTY].map(l => `<h4>${l === DIRTY ? turd() + " " : ""}${LEVELS[l].name}, ${plural(S.points[l])} either way</h4><div class="row">${S.players.filter(t => t !== p).map(t => btn("sabotage", token(t) + esc(t.name) + (S.sab[t.id] ? " (has coal)" : targets().includes(t) ? "" : " (no turns left)"), { arg: t.id + ":" + l, off: !targets().includes(t), cls: "lv" + l })).join("")}</div>`).join("")}</section>` : ""}
    ${S.sabotaged ? `<p class="alert">${esc(p.name)} paid ${pts(S.cost)} to give ${esc(byId(S, S.sabotaged).name)} ${S.sab[S.sabotaged]?.level === DIRTY ? "a Dirty" : "an Impossible"} word.</p>` : ""}
    <div class="row">${btn("next", S.turn + 1 < S.players.length ? `Next: ${esc(S.players[S.turn + 1].name)}` : S.round < S.rounds ? "Finish the round" : "Show final scores", { cls: "main big", key: "Space" })}</div>`;
  },
  final() {
    const top = ranked(S).filter(p => p.rank === 1).map(p => esc(p.name));
    return `<h2>${top.length > 1 ? "It's a tie: " + top.join(" and ") : top[0] + " wins"}</h2>
    <p class="lead">${top.length > 1 ? "Add a round to settle it?" : "Final scores are on the TV."}</p>
    <div class="row">${btn("newGame", "New game, same players", { cls: "main big" })}${btn("addRound", "Play one more round")}</div>`;
  },
};
views.running = views.paused = views.timeup = views.clocked;
const field = (label, key, v, min, max) => `<label>${label}<input type="number" data-key="${key}" value="${v}" min="${min}" max="${max}"></label>`;

function render() {
  const inGame = !["setup", "final"].includes(S.phase);
  $("bar").innerHTML = `<strong>Jingle Spells</strong><span>${inGame ? `Round ${S.round} of ${S.rounds}` : ""}</span>
    ${btn("undo", "Undo", { off: !past.length, key: "U" })}${btn("voice", S.voice ? "Voice: on" : "Voice: off")}${btn("music", S.music ? "Music: on" : "Music: off", { key: "M" })}<input type="range" id="vol" min="0" max="100" value="${S.vol}" aria-label="Music volume" title="Music volume">
    ${inGame && S.phase !== "break" ? btn("endRound", "End round", { arm: true }) : ""}${inGame ? btn("endGame", "End game", { arm: true }) : ""}
    ${btn("openTV", "Open TV window", { cls: "main" })}`;
  $("main").innerHTML = views[S.phase]();
  const up = !["setup", "break", "final"].includes(S.phase);
  $("side").innerHTML = S.phase === "setup"
    ? `<h3>Getting set up</h3><ol class="steps"><li>Set the TV to extend your desktop, not mirror it.</li><li>Open the TV window, drag it to the TV, and click Full screen on it.</li><li>Send the laptop's sound to the TV so everyone hears the word.</li><li>Seat the speller facing away from the TV.</li></ol>`
    : `<h3>Scores</h3><ol class="scores">${S.players.map((p, i) => `<li class="${up && i === S.turn ? "now" : ""}">${token(p)}<b>${esc(p.name)}</b><span>${pts(p.score)}</span><small>${p.right} right, ${p.wrong} wrong${S.sab[p.id] ? `<br>${coal()} Next word is ${LEVELS[S.sab[p.id].level].name}` : ""}</small></li>`).join("")}</ol>`;
  $("side").innerHTML += `<p id="song" class="hint"></p>`;
  syncMusic(); showSong();
}

document.addEventListener("input", e => { if (e.target.id === "vol") { S.vol = +e.target.value; save(); Sound.setLevel(S.vol / 100); } });
// The first click or key press unlocks sound in the browser.
for (const type of ["click", "keyup"]) document.addEventListener(type, () => { syncMusic(); showSong(); });

function fire(name, arg, el) {
  if (el?.dataset.arm != null && armed !== name) { // risky buttons need a second click
    armed = name; clearTimeout(armTimer);
    armTimer = setTimeout(() => { armed = null; render(); }, 2500);
    return render();
  }
  armed = null; clearTimeout(armTimer);
  act[name](arg);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (!b || b.dataset.act === "addPlayer") return; // the form handles adding
  fire(b.dataset.act, b.dataset.arg, b);
});
document.addEventListener("submit", e => { e.preventDefault(); act.addPlayer(); });
document.addEventListener("change", e => {
  const key = e.target.dataset.key;
  if (!key) return;
  const v = Math.round(Math.min(+e.target.max, Math.max(+e.target.min, +e.target.value || +e.target.min)));
  e.target.value = v;
  const [k, i] = key.split(".");
  if (i != null) S[k][+i] = v; else S[k] = v;
  save(); // no redraw, so a click on the next control isn't lost
});
document.addEventListener("keydown", e => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.matches("input:not([type=range])")) return;
  if (e.key === " " && e.target.matches("button")) return;
  const clocked = ["running", "paused", "timeup"].includes(S.phase), k = e.key.toLowerCase();
  let a, arg;
  if (k === " ") a = { break: "startRound", ready: S.sab[current(S)?.id] ? "pick" : null, preview: "go", running: "pause", paused: "resume", result: "next" }[S.phase];
  else if (S.phase === "ready" && !S.sab[current(S).id] && "12345".includes(k)) { a = "pick"; arg = k - 1; }
  else if (clocked && k === "y") a = "right";
  else if (clocked && k === "n") a = "wrong";
  else if ((clocked || S.phase === "preview") && k === "a") a = "hear";
  else if (k === "u") a = "undo";
  else if (k === "m") a = "music";
  if (a) { e.preventDefault(); fire(a, arg); }
});

save(); render();
loadWords().then(render);
