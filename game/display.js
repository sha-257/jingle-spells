const $ = id => document.getElementById(id);
const stage = $("stage"), strip = $("strip"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let S = null, plopped = null;

// ---------- screens ----------
const card = p => `<div class="card">${token(p)}<b>${esc(p.name)}</b></div>`;
const list = () => `<ol class="board">${ranked(S).map(p =>
  `<li class="${p.rank === 1 ? "top" : ""}"><i>${p.rank}</i>${token(p)}<b>${esc(p.name)}</b><span>${pts(p.score)}</span></li>`).join("")}</ol>`;
const standings = () => `<div class="standings ${S.players.length > 8 ? "many" : ""}"><canvas id="track" class="px" width="200" height="142"></canvas>${list()}</div>`;
const who = () => `<p class="who">${S.level === DIRTY ? turd() + " " : ""}${esc(current(S).name)}: ${LEVELS[S.level].name} for ${pts(S.points[S.level])}</p>`;
const wordBig = () => `<div class="big" id="big"><span>${esc(S.word.w)}</span></div>`;
const name = id => esc(byId(S, id).name);

const views = {
  setup: () => `<h1 class="title logo"><span>Jingle</span> <span>Spells</span></h1>${S.players.length
    ? `<div class="crowd">${S.players.map(card).join("")}</div>` : `<p class="sub blink">Tell the host your name to join</p>`}`,
  break: () => `<h1 class="title">${S.round === S.rounds ? "Final round" : `Round ${S.round} of ${S.rounds}`}</h1>${standings()}`,
  ready() {
    const p = current(S), given = S.sab[p.id];
    return `${card(p)}${given ? `<p class="sub loud">${coal()} Coal from ${name(given.by)}!<br>No choice: it has to be</p>` : `<p class="sub">Pick your level</p>`}
    <div class="picks">${LEVELS.map((l, i) => given && i !== given.level ? "" : `<div class="lv${i}">${i === DIRTY ? turd() : ""}<b>${l.name}</b><span>${pts(S.points[i])}</span></div>`).join("")}</div>`;
  },
  preview: () => `${card(current(S))}<p class="tag">${S.level === DIRTY ? turd() + " " : ""}${LEVELS[S.level].name} for ${pts(S.points[S.level])}</p>
    <p class="sub loud">${!S.bump ? "Eyes on the sofa. No peeking!" : `${coal()} Coal from ${name(S.bump.by)}!<br>No peeking!`}</p>`,
  announce: () => `${who()}${wordBig()}<p class="num solo">${S.count ?? "&nbsp;"}</p>`,
  clocked: () => `${who()}${wordBig()}<div class="race"><p class="num" id="num"></p><canvas id="pic" class="px" width="122" height="94"></canvas></div>`,
  result() {
    const r = S.result, me = esc(current(S).name);
    const offer = r.right && !S.sabotaged && current(S).score >= S.cost &&
      S.players.some((p, i) => i !== S.turn && !S.sab[p.id] && (S.round < S.rounds || i > S.turn));
    return `<p class="who">${me} ${r.right ? "got it!" : "missed it"}</p>${wordBig()}<p class="num solo">${signed(r.delta)}</p>
    <p class="sub">${S.sabotaged ? `${coal()} ${me} gave ${name(S.sabotaged)} ${S.sab[S.sabotaged]?.level === DIRTY ? "a Dirty" : "an Impossible"} word!` : offer ? `${me}, pay ${pts(S.cost)} to give someone coal?` : esc(S.word.def)}</p>`;
  },
  final() {
    const top = ranked(S).filter(p => p.rank === 1);
    return `<h1 class="title">${top.length > 1 ? "It's a tie!" : esc(top[0].name) + " wins!"}</h1>${standings()}`;
  },
};
views.running = views.paused = views.timeup = views.clocked;

const snap8 = px => Math.max(16, Math.floor(px / 8) * 8); // whole multiples keep the pixel letters crisp
function fit() {
  const el = $("big");
  if (el) {
    el.style.fontSize = "100px";
    el.style.fontSize = snap8(Math.min(innerWidth * 0.93 / el.firstChild.offsetWidth * 100, innerHeight * 0.19)) + "px";
  }
  const title = stage.querySelector(".title:not(.logo)");
  if (title) title.style.fontSize = snap8(Math.min(innerHeight * 0.085, innerWidth * 0.92 / title.textContent.length)) + "px";
}

// ---------- the pencil, racing the clock ----------
function drawPicture(done) {
  const c = $("pic");
  if (!c) return;
  const g = c.getContext("2d"), strokes = PICTURES[S.pic ?? 0].slice(1), U = 2;
  const at = ([x, y]) => [x * U + 1, y * U + 1];
  g.clearRect(0, 0, c.width, c.height);
  let total = 0;
  const segs = [];
  for (const s of strokes) for (let i = 1; i < s.length; i++) {
    const a = at(s[i - 1]), b = at(s[i]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push([a, b, len]); total += len;
  }
  g.fillStyle = "#787878";
  for (const s of strokes) for (const p of s) { const [x, y] = at(p); g.fillRect(x - 1, y - 1, 2, 2); }
  let left = total * done, tip = segs[0][0];
  g.fillStyle = "#fcfcfc";
  for (const [a, b, len] of segs) {
    if (left <= 0) break;
    const f = Math.min(1, left / len), steps = Math.ceil(len * f);
    for (let i = 0; i <= steps; i++) {
      tip = [a[0] + (b[0] - a[0]) * f * i / (steps || 1), a[1] + (b[1] - a[1]) * f * i / (steps || 1)];
      g.fillRect(Math.round(tip[0]) - 1, Math.round(tip[1]) - 1, 2, 2);
    }
    left -= len;
  }
  if (done < 1) { // the pencil
    const [x, y] = tip.map(Math.round);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = i < 2 ? "#fcfcfc" : i < 4 ? "#e8a050" : i < 11 ? "#fcb800" : "#f878b8";
      const w = Math.min(4, 1 + i);
      g.fillRect(x + i, y - i - (w >> 1), w, w);
    }
  }
}

// ---------- the board: every square is worth points, coal pile for anyone below zero ----------
const RING = (() => { const r = []; for (let i = 6; i > 0; i--) r.push([i, 6]); for (let i = 6; i > 0; i--) r.push([0, i]); for (let i = 0; i < 6; i++) r.push([i, 0]); for (let i = 0; i < 6; i++) r.push([6, i]); return r; })();
const TILE = [["#e40000", "#880000"], ["#00a800", "#005800"], ["#3cbcfc", "#0058a8"], ["#fcb800", "#a86000"]];
const spots = {}; // where each piece is standing, so it can hop to its new square
function goal(p) {
  const top = Math.max(...S.players.map(q => q.score), 0), unit = Math.max(S.points[1], Math.ceil(top / 23));
  return p.score < 0 ? -1 : Math.min(23, Math.floor(p.score / unit));
}
function drawBoard() {
  const c = $("track");
  if (!c) return;
  const g = c.getContext("2d"), pos = ([i, j]) => [100 + (i - j) * 13, 34 + Math.round((i + j) * 6.5)];
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, 200, 142);
  RING.map((r, n) => [r, n]).sort((a, b) => a[0][0] + a[0][1] - b[0][0] - b[0][1]).forEach(([r, n]) => {
    const [x, y] = pos(r), [face, side] = TILE[n % 4];
    for (let k = 0; k < 6; k++) { const w = 12 - 2 * k; g.fillStyle = n === 0 ? "#fcfcfc" : face; if (w > 0) { g.fillRect(x - w, y - k, w * 2, 1); g.fillRect(x - w, y + k, w * 2, 1); } }
    g.fillStyle = n === 0 ? "#787878" : side;
    for (let k = 0; k < 12; k++) { const e = Math.floor((11 - k) / 2); g.fillRect(x - k - 1, y + e + 1, 1, 5); g.fillRect(x + k, y + e + 1, 1, 5); }
  });
  g.drawImage(SPRITES[1], 76, 42, 48, 48); // tree in the middle
  const below = S.players.some(p => (spots[p.id] ?? 0) < 0);
  if (below) { g.drawImage(COAL_SPRITE, 2, 106, 36, 36); g.drawImage(COAL_SPRITE, 26, 118, 24, 24); }
  const groups = {};
  for (const p of S.players) (groups[spots[p.id] ?? 0] ??= []).push(p);
  for (const [n, ps] of Object.entries(groups).sort((a, b) => (RING[a[0]]?.[1] ?? 9) + (RING[a[0]]?.[0] ?? 9) - (RING[b[0]]?.[1] ?? 9) - (RING[b[0]]?.[0] ?? 9))) {
    const [x, y] = +n < 0 ? [26, 116] : pos(RING[n]), per = Math.min(ps.length, 4);
    ps.forEach((p, k) => {
      const row = Math.floor(k / 4), inRow = Math.min(4, ps.length - row * 4);
      g.drawImage(SPRITES[p.token ?? 0], Math.round(x - 6 + (k % 4 - (inRow - 1) / 2) * 12), Math.round(y - 10 - row * 12), 12, 12);
    });
  }
}
setInterval(() => { // hop one square at a time
  if (!S) return;
  if (!$("track")) return;
  let moved = false;
  for (const p of S.players) { const to = goal(p), at = spots[p.id] ??= 0; if (at !== to) { spots[p.id] = calm ? to : at + Math.sign(to - at); moved = true; } }
  if (moved) drawBoard();
}, 170);

// ---------- snow and lights ----------
const sky = $("snow").getContext("2d"), flakes = [...Array(70)].map((_, i) => ({ x: Math.random() * 320, y: Math.random() * 180, v: 0.4 + (i % 3) * 0.35 }));
const stars = [...Array(40)].map(() => [Math.random() * 320 | 0, Math.random() * 90 | 0]);
let frame = 0;
function drawSky() {
  frame++;
  sky.fillStyle = "#000"; sky.fillRect(0, 0, 320, 180);
  sky.fillStyle = "#404068"; for (const [x, y] of stars) sky.fillRect(x, y, 1, 1);
  for (const f of flakes) {
    if (!calm) { f.y += f.v; f.x += Math.sin((frame + f.y) / 20) * 0.3; if (f.y > 180) { f.y = 0; f.x = Math.random() * 320; } }
    sky.fillStyle = f.v > 1 ? "#a8a8c0" : "#585878"; sky.fillRect(f.x | 0, f.y | 0, 1, 1);
  }
  // string of lights along the top; it turns red for the last five seconds
  const hurry = document.body.classList.contains("hurry"), colors = ["#e40000", "#00a800", "#fcb800", "#3cbcfc"], step = calm ? 0 : Math.floor(frame / 8);
  for (let x = 0; x < 320; x++) { sky.fillStyle = "#005800"; sky.fillRect(x, 3 + Math.round(Math.sin(x / 320 * Math.PI * 8) ** 2 * 3), 1, 1); }
  for (let n = 0; n < 32; n++) {
    const x = 5 + n * 10, y = 4 + Math.round(Math.sin(x / 320 * Math.PI * 8) ** 2 * 3), lit = (n + step) % 2 === 0;
    sky.globalAlpha = lit ? 1 : 0.4; sky.fillStyle = hurry ? "#e40000" : colors[n % 4]; sky.fillRect(x, y, 3, 4); sky.globalAlpha = 1;
  }
}
setInterval(drawSky, 80);

// ---------- keep in step with the host ----------
function render() {
  S = loadState();
  if (!S) return;
  const wordy = ["preview", "announce", "running", "paused", "timeup", "result"].includes(S.phase);
  document.body.className = `tv ${S.phase} ${wordy ? "lv" + S.level : ""} ${S.result ? (S.result.right ? "won" : "lost") : ""}`;
  stage.innerHTML = views[S.phase]();
  strip.className = S.players.length > 7 ? "many" : "";
  strip.innerHTML = wordy || S.phase === "ready" ? S.players.map((p, i) => `<div class="${i === S.turn ? "now" : ""}">${token(p)}<b>${esc(p.name)}</b><span>${pts(p.score)}</span></div>`).join("") : "";
  if (S.phase === "setup" || (S.phase === "break" && S.round === 1)) for (const k in spots) delete spots[k];
  fit(); drawBoard(); tick();
  if (S.plop && S.plop !== plopped && Date.now() - S.plop < 3000) turds();
  plopped = S.plop;
}
function tick() {
  if (!S) return;
  const ms = msLeft(S), live = ["running", "paused"].includes(S.phase), sec = Math.ceil(ms / 1000);
  document.body.classList.toggle("hurry", S.phase === "running" && sec <= 5);
  const num = $("num");
  if (!num) return;
  const t = S.phase === "timeup" ? "0" : String(sec);
  if (num.dataset.t !== t) { num.dataset.t = t; num.innerHTML = t + (S.phase === "paused" ? "<small>Paused</small>" : S.phase === "timeup" ? "<small>Time!</small>" : ""); }
  drawPicture(live ? 1 - ms / (S.seconds * 1000) : 1);
}
setInterval(tick, 50);
addEventListener("storage", e => { if (e.key === STATE_KEY) render(); });
addEventListener("resize", fit);
const goFull = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
$("fs").onclick = goFull;
addEventListener("keydown", e => { if (e.key.toLowerCase() === "f") goFull(); });
drawSky(); render();
document.fonts.ready.then(fit);
