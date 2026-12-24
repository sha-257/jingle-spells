// JINGLE_SPELLS: helpers used by both the host page and the TV page.
const STATE_KEY = "bee.state";
const LEVELS = [
  { id: "easy", name: "Easy" },
  { id: "medium", name: "Medium" },
  { id: "hard", name: "Hard" },
  { id: "impossible", name: "Impossible" },
  { id: "dirty", name: "Dirty" },
];
const TOP = 3, DIRTY = 4; // coal is one of these two, chosen by whoever gives it
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const slug = w => w.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); // same as record_words.py
const pts = n => (n < 0 ? "-" : "") + Math.abs(n).toLocaleString("en-US");
const signed = n => (n < 0 ? "-" : "+") + Math.abs(n).toLocaleString("en-US");
const plural = n => `${pts(n)} point${Math.abs(n) === 1 ? "" : "s"}`;
function upgrade(s) { // games saved before Easy and Dirty existed
  if (s?.points?.length === 3) { s.points = [50, ...s.points, 1]; if (s.level != null) s.level++; }
  for (const id in s?.sab) if (typeof s.sab[id] === "number") s.sab[id] = { by: s.sab[id], level: TOP };
  return s;
}
const loadState = () => { try { return upgrade(JSON.parse(localStorage.getItem(STATE_KEY))); } catch { return null; } };
const byId = (s, id) => s.players.find(p => p.id === id);
const current = s => s.players[s.turn];
const msLeft = s => s.phase === "running" ? Math.max(0, s.deadline - Date.now()) : Math.max(0, s.left ?? s.seconds * 1000);
function ranked(s) {
  const list = [...s.players].sort((a, b) => b.score - a.score);
  return list.map(p => ({ ...p, rank: 1 + list.filter(q => q.score > p.score).length }));
}
